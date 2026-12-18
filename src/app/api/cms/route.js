import {projectData} from "@/lib/project"
import {owner,login,logout,save,readAdmin,sql,transaction,requireThat,rate,published} from '@/server/store'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {PDFDocument} from 'pdf-lib'
export const dynamic='force-dynamic'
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
 const file=form.get('file'),restricted=form.get('private')==='true'
 requireThat(file?.size>0&&file.size<=20000000,'File limit is 20 MB')
 let bytes=Buffer.from(await file.arrayBuffer()),mime=file.type,name=file.name.slice(0,180)
 try{
 if(mime==='application/pdf'){
 requireThat(bytes.toString('ascii',0,5)==='%PDF-'&&!/\/(JavaScript|JS|Launch|EmbeddedFile)\b/.test(bytes.toString('latin1')))
 requireThat((await PDFDocument.load(bytes)).getPageCount()>0)
 }else{
 requireThat(!restricted)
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
 const id=randomUUID()
 await sql('insert into folio.file(id,name,bytes,mime,private) values($1,$2,$3,$4,$5)',[id,name,bytes,mime,restricted])
 return {id}
}
async function submit({kind,values}){
 requireThat(['resume','contact'].includes(kind)&&values)
 const [,site]=await Promise.all([rate('submit',60),published()])
 const fields={}
 requireThat(site.pages[kind])
 for(const f of site[kind].fields){
 const v=String(values[f.name]??'').trim()
 requireThat((v||!f.required)&&v.length<=5000&&(!v||f.kind!=='email'||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))&&(!v||f.kind!=='select'||f.options.includes(v)),'Check '+f.label)
 fields[f.name]=v
 }
 await sql('insert into folio.inbox(kind,fields) values($1,$2)',[kind,fields])
}
async function manage({action,id,key,value}){
 await transaction(async db=>{
 const file=action==='file'
 const site=(await db.query('select live from folio.site for update')).rows[0]
 requireThat(['deleted','archived',...(file?['active','name']:['seen'])].includes(key))
 requireThat(key==='name'?typeof value==='string'&&value.trim()&&value.length<200:typeof value==='boolean')
 if(file){
 const f=(await db.query('select private,active,archived,deleted from folio.file where id=$1',[id])).rows[0]
 requireThat(f)
 if(value&&['deleted','archived'].includes(key))requireThat(!f.active&&!JSON.stringify(projectData(site.live)).includes(id),'Remove published references or change the active résumé first.')
 if(key==='active'){
 requireThat(f.private&&!f.archived&&!f.deleted)
 await db.query('update folio.file set active=false where active')
 }
 }
 requireThat((await db.query('update folio.'+(file?'file':'inbox')+' set '+key+'=$1 where id=$2',[value,id])).rowCount)
 })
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
 else if(a==='submit')await submit(b)
 else{
 requireThat(await owner(),'Sign in again',401)
 if(a==='logout')await logout()
 else if(['file','message'].includes(a))await manage(b)
 else{requireThat(['draft','autosave','publish','discard','restore'].includes(a));return respond(await save(b))}
 }
 return respond({ok:true})
 }catch(e){return fail(e)}
}
