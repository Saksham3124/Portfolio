import {projectData} from "@/lib/project"
import {owner,login,logout,save,readAdmin,sql,transaction,requireThat,rate,published,ensureSchema} from '@/server/store'
import {sendSubmissionNotifications,sendManualResumeShare,sendTestNotification} from '@/server/mailer'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {PDFDocument} from 'pdf-lib'
export const dynamic='force-dynamic'
export const runtime='nodejs'
const respond=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private,no-store'}})
const dbFail=e=>{
 const code=e?.code
 if(code==='ECONNREFUSED'||code==='ENOTFOUND'||code==='ETIMEDOUT')return 'Database unreachable from server. Ensure DATABASE_URL points to a cloud PostgreSQL instance (not localhost).'
 if(code==='42P01'||code==='3F000')return 'Portfolio database schema is not initialized. Run scripts/migrate.mjs --setup against your cloud DATABASE_URL.'
 if(code==='28P01'||code==='28000')return 'Database authentication failed. Check DATABASE_URL credentials.'
 if(/ssl|certificate/i.test(e?.message||''))return 'Database SSL connection failed. Verify sslmode in DATABASE_URL.'
 return 'Operation failed. Check storage or input.'
}
const fail=e=>respond({error:e.status?e.message:dbFail(e)},e.status||(e?.code?503:500))
export async function GET(){
 try{requireThat(await owner(),'Sign in',401);return respond(await readAdmin())}catch(e){return fail(e)}
}
function checkVideo(bytes){
 let i=0,video=false,media=false
 requireThat(bytes.toString('ascii',4,8)==='ftyp')
 while(i+8<=bytes.length){
 let size=bytes.readUInt32BE(i)
 const type=bytes.toString('ascii',i+4,i+8)
 if(size===1)size=Number(bytes.readBigUInt64BE(i+8))
 requireThat(size>=8&&i+size<=bytes.length)
 if(type==='moov')video=bytes.subarray(i+8,i+size).includes(Buffer.from('vide'))
 if(type==='mdat'&&size>8)media=true
 i+=size
 }
 requireThat(i===bytes.length&&video&&media)
}
async function upload(form){
 await ensureSchema()
 const file=form.get('file'),restricted=form.get('private')==='true',isResume=restricted||form.get('category')==='resume',replaceId=form.get('replaceId')
 requireThat(file?.size>0&&file.size<=20000000,'File limit is 20 MB')
 let bytes=Buffer.from(await file.arrayBuffer()),mime=file.type,name=file.name.slice(0,180)
 try{
 if(mime==='application/pdf'){
 requireThat(bytes.toString('ascii',0,5)==='%PDF-'&&!/\/(JavaScript|JS|Launch|EmbeddedFile)\b/.test(bytes.toString('latin1')))
 requireThat((await PDFDocument.load(bytes)).getPageCount()>0)
 }else{
 requireThat(!isResume)
 if(mime==='video/mp4')checkVideo(bytes)
 else{
 const img=sharp(bytes,{animated:true,limitInputPixels:60000000})
 const m=await img.metadata()
 requireThat(['jpeg','png','webp','gif'].includes(m.format)&&mime==='image/'+m.format)
 if(m.format==='gif')bytes=await img.gif().toBuffer()
 else{bytes=await img.rotate().resize({width:2400,withoutEnlargement:true}).webp({quality:88}).toBuffer();mime='image/webp';name=name.replace(/\.[^.]+$/,'')+'.webp'}
 }
 }
 }catch{requireThat(false,'Choose a valid PNG, JPEG, WebP, GIF, MP4 or PDF. Résumés require PDF.')}
 if(replaceId){
  requireThat(/^[a-f0-9-]{36}$/.test(String(replaceId)))
  const updated=await sql('update folio.file set name=$1,mime=$2,bytes=$3 where id=$4 and not deleted returning id',[name,mime,bytes,replaceId])
  requireThat(updated.rowCount)
  return {id:updated.rows[0].id}
 }
 const id=randomUUID(),category=isResume?'resume':'media'
 await sql('insert into folio.file(id,name,bytes,mime,private,category) values($1,$2,$3,$4,$5,$6)',[id,name,bytes,mime,isResume,category])
 return {id}
}
async function submit({kind,values}){
 requireThat(['resume','contact'].includes(kind)&&values)
 await ensureSchema()
 const [,site]=await Promise.all([rate('submit',60),published()])
 const fields={}
 requireThat(site.pages[kind])
 for(const f of site[kind].fields){
 const v=String(values[f.name]??'').trim()
 requireThat((v||!f.required)&&v.length<=5000&&(!v||f.kind!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))&&(!v||f.kind!=='select'||f.options.includes(v)),'Check '+f.label)
 fields[f.name]=v
 }
 const ackExpected=kind==='resume'&&site?.resume?.sendAcknowledgement===true&&Boolean(fields.email)
 const inserted=await sql('insert into folio.inbox(kind,fields,status,owner_email_status,requester_email_status) values($1,$2,$3,$4,$5) returning *',[kind,fields,'pending','pending',ackExpected?'pending':'skipped'])
 const row=inserted.rows[0]
 let notif={ownerStatus:'failed',ownerError:'Notification dispatch failed.',requesterStatus:ackExpected?'failed':'skipped',requesterError:''}
 try{
  notif=await sendSubmissionNotifications({row,site})
 }catch(err){
  notif.ownerError=String(err?.message||'Notification dispatch failed.').slice(0,500)
 }
 try{
  await sql("update folio.inbox set owner_email_status=$1,owner_email_error=$2,owner_email_sent_at=case when $1='sent' then now() else owner_email_sent_at end,requester_email_status=$3,requester_email_error=$4,requester_email_sent_at=case when $3='sent' then now() else requester_email_sent_at end,last_notification_attempt=now() where id=$5",[notif.ownerStatus,notif.ownerError,notif.requesterStatus,notif.requesterError,row.id])
 }catch{}
 return {ok:true,id:row.id,notification:{ownerStatus:notif.ownerStatus,ownerError:notif.ownerError,requesterStatus:notif.requesterStatus,requesterError:notif.requesterError}}
}
async function manage({action,id,key,value}){
 await ensureSchema()
 await transaction(async db=>{
 const file=action==='file'
 const site=(await db.query('select live from folio.site for update')).rows[0]
 requireThat(['deleted','archived',...(file?['active','name']:['seen','status','shared_file_id'])].includes(key))
 if(key==='name')requireThat(typeof value==='string'&&value.trim()&&value.length<200)
 else if(key==='status')requireThat(['pending','reviewed','fulfilled'].includes(value))
 else if(key==='shared_file_id')requireThat(value===null||value===''||/^[a-f0-9-]{36}$/.test(String(value)))
 else requireThat(typeof value==='boolean')
 if(file){
 const f=(await db.query('select private,active,archived,deleted,mime,category from folio.file where id=$1',[id])).rows[0]
 requireThat(f)
 if(value&&['deleted','archived'].includes(key))requireThat(!f.active&&!JSON.stringify(projectData(site.live)).includes(id),'Remove published references or change the active résumé first.')
 if(key==='active'){
  if(value){
   requireThat(f.mime==='application/pdf'&&!f.archived&&!f.deleted,'Select an active PDF résumé.')
   await db.query("update folio.file set active=false,private=true where active=true or category='resume'")
   await db.query("update folio.file set active=true,private=false,category='resume' where id=$1",[id])
   return
  }else{
   await db.query("update folio.file set active=false,private=true where id=$1",[id])
   return
  }
 }
 }
 const normalized=key==='shared_file_id'&&!value?null:value
 requireThat((await db.query('update folio.'+(file?'file':'inbox')+' set '+key+'=$1 where id=$2',[normalized,id])).rowCount)
 })
}
async function retryNotification({id,target}){
 await ensureSchema()
 const site=await published()
 const res=await sql('select * from folio.inbox where id=$1 and not deleted',[id])
 const row=res.rows[0]
 requireThat(row,'Request not found',404)
 const only=target==='owner'||target==='requester'?target:undefined
 const ackEnabled=row.kind==='resume'&&site?.resume?.sendAcknowledgement===true&&Boolean(row.fields?.email)
 const ownerAlready=row.owner_email_status==='sent'
 const reqAlready=!ackEnabled||row.requester_email_status==='sent'
 if((only==='owner'&&ownerAlready)||(only==='requester'&&reqAlready)||(!only&&ownerAlready&&reqAlready)){
  return {ok:true,alreadySent:true,message:'Notification already delivered.',notification:{ownerStatus:row.owner_email_status,ownerError:row.owner_email_error||'',requesterStatus:row.requester_email_status,requesterError:row.requester_email_error||''}}
 }
 const notif=await sendSubmissionNotifications({row,site,only})
 await sql("update folio.inbox set owner_email_status=$1,owner_email_error=$2,owner_email_sent_at=case when $1='sent' then now() else owner_email_sent_at end,requester_email_status=$3,requester_email_error=$4,requester_email_sent_at=case when $3='sent' then now() else requester_email_sent_at end,last_notification_attempt=now() where id=$5",[notif.ownerStatus,notif.ownerError,notif.requesterStatus,notif.requesterError,row.id])
 return {ok:true,notification:notif}
}
async function testEmail({to}){
 try{
  const result=await sendTestNotification({site:await published(),to})
  return result
 }catch(err){
  throw Object.assign(Error(String(err?.message||'Test email failed.')),{status:502})
 }
}
async function shareResume({id,fileId,note,sendEmail}){
 await ensureSchema()
 requireThat(/^[a-f0-9-]{36}$/.test(String(fileId)),'Select a résumé version.')
 const [site,msgRes,fileRes]=await Promise.all([
  published(),
  sql('select * from folio.inbox where id=$1 and not deleted',[id]),
  sql("select id,name,mime,bytes from folio.file where id=$1 and not deleted and mime='application/pdf'",[fileId])
 ])
 const row=msgRes.rows[0],file=fileRes.rows[0]
 requireThat(row,'Request not found',404)
 requireThat(file,'Selected résumé not found',404)
 let emailed=false,emailError=''
 if(sendEmail){
  try{
   await sendManualResumeShare({row,file,site,note})
   emailed=true
  }catch(err){
   emailError=String(err?.message||'Could not email selected résumé.').slice(0,500)
   await sql("update folio.inbox set shared_file_id=$1,status=$2,seen=true,requester_email_status='failed',requester_email_error=$3,last_notification_attempt=now() where id=$4",[fileId,'reviewed',emailError,id])
   throw Object.assign(Error(emailError),{status:502})
  }
 }
 if(emailed){
  await sql("update folio.inbox set shared_file_id=$1,status=$2,seen=true,requester_email_status='sent',requester_email_error='',requester_email_sent_at=now(),last_notification_attempt=now() where id=$3",[fileId,'fulfilled',id])
 }else{
  await sql('update folio.inbox set shared_file_id=$1,status=$2,seen=true where id=$3',[fileId,'fulfilled',id])
 }
 return {ok:true,emailed}
}
function sameOrigin(req){
 const origin=req.headers.get('origin')
 if(!origin)return false
 try{
  const o=new URL(origin).origin
  if(process.env.SITE_URL){
   for(const s of process.env.SITE_URL.split(',')){
    try{if(o===new URL(s.trim()).origin)return true}catch{}
   }
  }
  const host=req.headers.get('x-forwarded-host')?.split(',')[0]?.trim()||req.headers.get('host')
  const proto=req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()||(req.url.startsWith('https:')?'https':'http')
  if(host&&o===`${proto}://${host}`)return true
  try{if(o===new URL(req.url).origin)return true}catch{}
 }catch{}
 return false
}
export async function POST(req){
 try{
 requireThat(sameOrigin(req),'Invalid origin',403)
 const multipart=req.headers.get('content-type')?.startsWith('multipart/form-data')
 requireThat(Number(req.headers.get('content-length')||Infinity)<=(multipart?20100000:3000000),'Request too large',413)
 if(multipart){requireThat(await owner(),'Sign in',401);return respond(await upload(await req.formData()))}
 const b=await req.json(),a=b.action
 if(a==='login')await login({...b,https:req.headers.get('origin')?.startsWith('https:')})
 else if(a==='submit')return respond(await submit(b))
 else{
 requireThat(await owner(),'Sign in again',401)
 if(a==='logout')await logout()
 else if(['file','message'].includes(a))await manage(b)
 else if(a==='retry_notification')return respond(await retryNotification(b))
 else if(a==='test_email')return respond(await testEmail(b))
 else if(a==='share_resume')return respond(await shareResume(b))
 else{requireThat(['draft','autosave','publish','discard','restore'].includes(a));return respond(await save(b))}
 }
 return respond({ok:true})
 }catch(e){return fail(e)}
}
