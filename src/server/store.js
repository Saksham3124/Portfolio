import pg from "pg"
import {createHash,randomBytes,scrypt,timingSafeEqual} from "node:crypto"
import {promisify} from "node:util"
import {cookies} from "next/headers"
import seed from "./seed.json"
import {limits,templates} from "../lib/editor"
import {projectData,hydratePortfolioData} from '../lib/project'
import {mailerStatus} from './mailer'
const pool=globalThis.folioPool??=new pg.Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:10000})
export const sql=(query,args=[])=>pool.query(query,args)
let schemaReady
export async function ensureSchema(){
 if(!schemaReady){
  schemaReady=(async()=>{
   await sql("alter table folio.file add column if not exists category text not null default 'media'")
   await sql("update folio.file set category='resume' where category='media' and (private=true or active=true)")
   await sql("alter table folio.inbox add column if not exists status text not null default 'pending'")
   await sql("alter table folio.inbox add column if not exists shared_file_id uuid")
   await sql("alter table folio.inbox add column if not exists owner_email_status text not null default 'pending'")
   await sql("alter table folio.inbox add column if not exists owner_email_error text default ''")
   await sql("alter table folio.inbox add column if not exists owner_email_sent_at timestamptz")
   await sql("alter table folio.inbox add column if not exists requester_email_status text not null default 'pending'")
   await sql("alter table folio.inbox add column if not exists requester_email_error text default ''")
   await sql("alter table folio.inbox add column if not exists requester_email_sent_at timestamptz")
   await sql("alter table folio.inbox add column if not exists last_notification_attempt timestamptz")
   await sql("alter table folio.site add column if not exists ack_default_disabled boolean not null default false")
   await sql("update folio.site set live=jsonb_set(live,'{resume,sendAcknowledgement}','false'::jsonb,true),draft=jsonb_set(draft,'{resume,sendAcknowledgement}','false'::jsonb,true),ack_default_disabled=true where id=1 and ack_default_disabled=false")
   await sql("alter table folio.site add column if not exists edu_above_skills_migrated boolean not null default false")
   const mig=(await sql("select live,draft,edu_above_skills_migrated from folio.site where id=1")).rows[0]
   if(mig&&!mig.edu_above_skills_migrated){
    const reorder=s=>{
     if(!Array.isArray(s?.sections))return s
     const si=s.sections.findIndex(x=>x?.key==='skills'),ei=s.sections.findIndex(x=>x?.key==='education')
     if(si>-1&&ei>-1&&si<ei){
      const next=s.sections.slice(),[sk]=next.splice(si,1);next.splice(ei,0,sk);return {...s,sections:next}
     }
     return s
    }
    await sql("update folio.site set live=$1,draft=$2,edu_above_skills_migrated=true where id=1",[reorder(mig.live),reorder(mig.draft)])
   }
  })().catch(err=>{schemaReady=undefined;throw err})
 }
 return schemaReady
}
export async function transaction(fn){
 const db=await pool.connect()
 try{await db.query('begin');const result=await fn(db);await db.query('commit');return result}
 catch(e){await db.query('rollback');throw e}
 finally{db.release()}
}
export const hash=value=>createHash('sha256').update(value).digest('hex')
export function requireThat(ok,message='Invalid request',status=400){if(!ok)throw Object.assign(Error(message),{status})}
const email=()=>process.env.ADMIN_EMAIL?.toLowerCase()
const token=()=>hash(cookies().get('folio_session')?.value||'')
export async function owner(){
 if(!cookies().has('folio_session')||!email())return false
 try{return !!(await sql('select 1 from folio.session s, folio.owner o where s.hash=$1 and expires>now() and o.email=$2 and o.pass is not null',[token(),email()])).rowCount}
 catch{return false}
}
export async function rate(key,max){
 const result=await sql("insert into folio.rate values($1,1,now()+interval '10 minutes') on conflict(key) do update set attempts=case when folio.rate.expires<now() then 1 else folio.rate.attempts+1 end,expires=case when folio.rate.expires<now() then excluded.expires else folio.rate.expires end returning attempts",[key])
 requireThat(result.rows[0].attempts<=max,'Please wait ten minutes and try again.',429)
}
const derive=(value,salt)=>promisify(scrypt)(value,salt,64)
export async function login({password,code,mail,https}){
 requireThat(process.env.DATABASE_URL,'Deployment database is not configured (missing DATABASE_URL).',503)
 requireThat(process.env.ADMIN_EMAIL,'Deployment admin email is not configured (missing ADMIN_EMAIL).',503)
 await rate('login',10)
 const user=(await sql('select * from folio.owner where id=1')).rows[0]
 const reject='Invalid owner credentials or expired setup code.'
 requireThat(user&&user.email===email()&&mail?.toLowerCase()===email()&&typeof password==='string'&&password.length>=14&&password.length<=256,reject,401)
 if(!user.pass){
 requireThat(code&&user.activation===hash(code)&&user.until_at>Date.now(),reject,401)
 const salt=randomBytes(24).toString('hex')
 const pass=salt+':'+(await derive(password,salt)).toString('hex')
 requireThat((await sql('update folio.owner set pass=$1,activation=null,until_at=null where activation=$2 and pass is null',[pass,user.activation])).rowCount,reject,401)
 }else{
 const [salt,stored]=user.pass.split(':')
 requireThat(timingSafeEqual(await derive(password,salt),Buffer.from(stored,'hex')),reject,401)
 }
 const raw=randomBytes(32).toString('base64url')
 await sql("delete from folio.rate where key='login'")
 await sql("delete from folio.session where expires<=now()")
 await sql("insert into folio.session values ($1,now()+interval '8 hours')",[hash(raw)])
 cookies().set('folio_session',raw,{httpOnly:true,sameSite:'strict',secure:Boolean(https||process.env.VERCEL==='1'||process.env.SITE_URL?.startsWith('https:')),path:'/',maxAge:28800})
}
export async function logout(){await sql('delete from folio.session where hash=$1',[token()]);cookies().delete('folio_session')}
export function validate(body){
 requireThat(body&&typeof body==='object'&&Object.keys(seed).every(k=>k in body),'Incomplete portfolio')
 function check(value,k='',depth=0){
 requireThat(depth<18&&!['__proto__','constructor','prototype'].includes(k),'Invalid structure')
 if(typeof value==='object'&&value!==null){
 for(const [key,v] of Object.entries(value))check(v,key,depth+1)
 }else if(typeof value==='number'){
 requireThat(Number.isFinite(value)&&Math.abs(value)<1e15,'Invalid number')
 if(limits[k])requireThat(value>=limits[k][0]&&value<=limits[k][1],k+' is outside its range')
 if(k==='decimals')requireThat(Number.isInteger(value),'Decimals must be a whole number')
 }else if(typeof value==='string'){
 requireThat(value.length<=30000&&!/^\s*(javascript|vbscript|data)\s*:/i.test(value),'Unsafe or oversized text')
 if(value&&/(url$|^src$|^logo$|^linkedin$|^github$|^cover$|^photograph$|^favicon$|^image$|^icon$|^thumbnail$)/i.test(k))
 requireThat(/^(https?:\/\/[^/\s]|\/(?!\/))/.test(value)&&!/[\\<>"\x00-\x1f]/.test(value),'Use a web address or a local media path for '+k)
 if(value&&/^(accent|background|heroBackground|backgroundColor)$/.test(k))requireThat(/^#[a-f0-9]{6}$/i.test(value),'Use a six-digit colour')
 }
 }
 check(body)
 function shape(value,sample,path){
 if(sample==null)return
 if(Array.isArray(sample)){
 requireThat(Array.isArray(value),'Expected a list at '+path)
 const model=templates[path.split('.').pop()]??sample[0]
 if(model!==undefined)value.forEach(v=>shape(v,model,path+'.item'))
 }else if(typeof sample==='object'){
 requireThat(value&&typeof value==='object'&&!Array.isArray(value),'Invalid '+path)
 for(const [k,v] of Object.entries(sample))shape(value[k],v,path+'.'+k)
 }else requireThat(typeof value===typeof sample,'Check '+path)
 }
 for(const key of ['hero','bio','motion','pages','seo','projects','experience','telemetry','skillGroups','contact','resume','educationList','navbar','sections','blocks','extraSocial','footerLinks','personalInfo','about','sectionNames','achievements','certifications','leadership'])shape(body[key],seed[key],key)
 requireThat(body.sections.every(x=>seed.sections.some(y=>x.key===y.key)),'Invalid section')
 requireThat(body.navbar.every(x=>/^(home|about|work|contact|skills|education|experience|resume|case\/[a-z0-9_-]+|https?:\/\/[^\s]+)$/.test(x.destination)),'Use a page name, case/slug or https URL')
 for(const list of [body.projects,body.experience,body.achievements,body.leadership]){
 requireThat(new Set(list.map(p=>p.id)).size===list.length&&list.every(p=>/^[a-z0-9][a-z0-9_-]{0,119}$/.test(p.id)),'Provide unique lowercase slugs')
 }
 for(const form of [body.contact,body.resume]){
 requireThat(form.fields.every(f=>/^[\w-]{1,40}$/.test(f.name)&&!['constructor','__proto__','prototype'].includes(f.name))&&new Set(form.fields.map(f=>f.name)).size===form.fields.length,'Form field names must be unique and contain only letters, numbers, underscores or hyphens.')
 }
 requireThat(body.hero.words.length>0&&body.hero.words.every(w=>w.trim()),'Enter at least one greeting')
 requireThat(body.personalInfo.name.trim()&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.personalInfo.contact.email),'Check name and email')
 if(body.resume?.notificationEmail)requireThat(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.resume.notificationEmail.trim()),'Check notification email')
}
import {cache} from 'react'
let last
const dedupe=typeof cache==='function'?cache:fn=>fn
export const published=dedupe(async()=>{
 try{await ensureSchema();last=(await sql('select live from folio.site where id=1')).rows[0].live}
 catch{console.error('Portfolio storage unavailable, using published fallback')}
 return projectData(hydratePortfolioData(last||seed,seed))
})
export async function readAdmin(){
 await ensureSchema()
 const [s,history,files,messages]=await Promise.all([
 sql('select * from folio.site where id=1'),
 sql('select id,created,reason from folio.revision order by id desc'),
 sql('select id,name,mime,private,active,archived,deleted,category,created,octet_length(bytes) as size from folio.file order by created desc'),
 sql('select * from folio.inbox order by id desc')])
 const row=s.rows[0]
 return {...row,live:hydratePortfolioData(row.live,seed),draft:hydratePortfolioData(row.draft,seed),history:history.rows,files:files.rows,messages:messages.rows,mailer:mailerStatus()}
}
export async function save({action,version,body,id}){
 return transaction(async db=>{
 const s=(await db.query('select * from folio.site where id=1 for update')).rows[0]
 requireThat(s.version===version,'Changes were saved in another tab. Export your edits before reloading.',409)
 if(action==='discard')body=s.live
 if(action==='restore')body=(await db.query('select body from folio.revision where id=$1',[id])).rows[0]?.body
 validate(body)
 if(action==='publish'){
 requireThat(body.projects.every(p=>p.title.trim()||p.status!=='published'),'Published projects need titles')
 const ids=[...new Set(Array.from(JSON.stringify(projectData(body)).matchAll(/\/api\/files\?id=([a-f0-9-]{36})/g),m=>m[1]))]
 if(ids.length)requireThat((await db.query('select id from folio.file where id=any($1::uuid[]) and not private and not deleted',[ids])).rowCount===ids.length,'Restore missing media before publishing.')
 }
 if(action!=='autosave')await db.query('insert into folio.revision (body,reason) values ($1,$2)',[action==='publish'?s.live:s.draft,'Before '+action])
 await db.query('update folio.site set draft=$1,live=case when $2 then $1 else live end,version=version+1 where id=1',[body,action==='publish'])
 return {version:s.version+1}
 })
}
