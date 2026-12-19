'use client'
import {PortfolioLink} from "@/components/PortfolioLink";
import React,{useState,useRef,useEffect,useContext,createContext} from 'react'
import {sections,defaults,nameOf,limits,templates,blockKinds} from '@/lib/editor'
import {renderPdfFirstPageWebp} from '@/lib/pdfThumbnail'
const ctx=createContext(null)
const pathOf=id=>'/api/files?id='+id
const at=(d,p)=>p.split('.').reduce((o,k)=>o?.[k],d)
function assign(d,p,v){
 const parts=p.split('.'),key=parts.pop()
 const target=parts.reduce((x,k)=>x[k],d)
 target[key]=v
}
async function api(body){
 const res=await fetch('/api/cms',body?{method:'POST',...(body instanceof FormData?{body}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}:{cache:'no-store'})
 const r=await res.json()
 if(!res.ok)throw Error(r.error||'Request failed')
 return r
}
function download(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
const matches=(v,q)=>JSON.stringify(v).toLowerCase().includes(q.toLowerCase())
function fieldTitle(x,i){return (i+1)+'. '+String(x?.title||x?.organization||(x?.committee?x.committee+(x.institution?' · '+x.institution:''):null)||x?.role||x?.institution||x?.label||x?.name||x?.category||x?.key||x?.heading||x?.kind||x?.src||x?.value||'Entry').slice(0,70)}
function Field({path,value}){
 const {change,files,edit,q,task,refresh,draft}=useContext(ctx)
 if(path==="seo")value={workDescription:"",aboutDescription:"",contactDescription:"",...value}
 if((/^skillGroups\.\d+$/.test(path)||/^skillGroups\.\d+\.skills\.\d+$/.test(path))&&value&&typeof value==="object")value={homepage:true,...value};
 if(/^experience\.\d+\.researchAreas\.\d+$/.test(path)&&value&&typeof value==="object")value={hidden:false,...value};
 if(/^certifications\.\d+\.items\.\d+$/.test(path)&&value&&typeof value==="object")value={...templates.items,...value};
 if(/^(experience|leadership)\..*\.certificates\.\d+$/.test(path)&&value&&typeof value==="object")value={...templates.certificates,...value};
 if(/^leadership\.\d+$/.test(path)&&value&&typeof value==="object")value={...templates.leadership,...value};
 if(/^leadership\.\d+\.positions\.\d+$/.test(path)&&value&&typeof value==="object")value={...templates.positions,...value};
 if(/^certifications\.\d+\.items\.\d+\.documents\.\d+$/.test(path)&&value&&typeof value==="object")value={...templates.documents,...value};
 const key=path.split('.').pop(),label=nameOf(key),set=v=>change(path,v)
 if(Array.isArray(value)){
 const movable=key!=='sections'
 function move(i,j){
 if(i===j||j<0||j>=value.length)return
 const list=value.slice();list.splice(j,0,list.splice(i,1)[0]);set(list)
 }
 function add(i){
 const x=structuredClone(i===undefined?(templates[key]??''):value[i])
 if(typeof x==='object'){
 if('id' in x)x.id=crypto.randomUUID()
 if(key==='fields')x.name='field_'+crypto.randomUUID().slice(0,6)
 if(key==='projects')x.status='draft'
 }
 const list=value.slice();list.splice(i===undefined?list.length:i+1,0,x);set(list)
 }
 function remove(i){
 edit(d=>{const list=at(d,path);(d.trash??=[]).push({path,i,value:list.splice(i,1)[0]})})
 }
 return <section className="array"><div className="tools9"><b>{label} · {value.length}</b>{movable&&<button onClick={()=>add()}>+ Add</button>}</div>
 {value.map((x,i)=>q&&!matches(x,q)&&!matches(path,q)?null:<details key={i} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.stopPropagation();e.preventDefault();const [p,j]=e.dataTransfer.getData("text/plain").split(":");if(p===path&&Number.isInteger(+j))move(+j,i)}}>
 <summary draggable onDragStart={e=>{e.stopPropagation();e.dataTransfer.setData('text/plain',path+':'+i)}}>⠿ {typeof x==='string'?x.slice(0,65)||'New item':fieldTitle(x,i)} {x.hidden?' · hidden':''} {x.archived?' · archived':''} {x.status==='draft'?' · draft':''}</summary>
 <div className="tools9"><button disabled={!i} onClick={()=>move(i,i-1)}>↑</button><button disabled={i===value.length-1} onClick={()=>move(i,i+1)}>↓</button>
 {movable&&<><button onClick={()=>add(i)}>Duplicate</button>{['projects','items','certifications','leadership','experience','positions'].includes(key)&&<button onClick={()=>change(path+'.'+i+'.archived',!x.archived)}>{x.archived?'Restore':'Archive'}</button>}<button onClick={()=>{if(confirm("Move this entry to trash?"))remove(i)}}>Trash</button></>}</div>
 <Field path={path+'.'+i} value={x}/></details>)}</section>
 }
 if(value&&typeof value==='object'){
  const certMatch=path.match(/^certifications\.(\d+)\.items\.(\d+)$/);
  return <fieldset><legend>{isNaN(+key)?label:''}</legend>
   {certMatch&&draft.certifications?.length>1&&<label>Category<select value={Number(certMatch[1])} onChange={e=>{const fromCat=Number(certMatch[1]),fromIdx=Number(certMatch[2]),toCat=Number(e.target.value);if(fromCat!==toCat)edit(d=>{const [moved]=d.certifications[fromCat].items.splice(fromIdx,1);d.certifications[toCat].items.push(moved)})}}>{draft.certifications.map((c,ci)=><option key={c.category+ci} value={ci}>{c.category||('Category '+(ci+1))}</option>)}</select></label>}
   {Object.entries(value).map(([k,v])=>['archived','key'].includes(k)||k==='value'&&'end' in value?null:<Field key={k} path={path+'.'+k} value={v}/>)}
  </fieldset>
 }
 if(typeof value==='boolean')return <label className="check9"><input type="checkbox" checked={value} onChange={e=>set(e.target.checked)}/>{label}</label>
 const opts=key==='kind'?path.startsWith('blocks')?blockKinds:path.includes('.fields.')?['text','email','textarea','select','tel']:['image','video']:key==='status'?['published','draft']:key==='primaryAction'?['auto','verify','document']:null
 const range=limits[key],number=typeof value==='number',media=/^(src|logo|icon|photograph|cover|favicon|image|documentUrl|url|thumbnail)$/.test(key)
 const isPdfDocField=key==='documentUrl'||(key==='url'&&/\.(certificates|documents)\.\d+\.url$/.test(path))
 const isThumbField=key==='thumbnail'
 const siblingDocPath=isThumbField?(/\.(certificates|documents)\.\d+\.thumbnail$/.test(path)?path.replace(/\.thumbnail$/,'.url'):path.replace(/\.thumbnail$/,'.documentUrl')):''
 const siblingDocUrl=siblingDocPath?at(draft,siblingDocPath):''
 const props={value:value??'',onChange:e=>set(number?Number(e.target.value):e.target.value)}
 return <label>{isNaN(+key)?label:'Text'}
 {opts?<select {...props}>{opts.map(o=><option key={o}>{o}</option>)}</select>:number?<><input type="number" step="any" min={range?.[0]} max={range?.[1]} {...props}/>{range&&<input aria-label={label} type="range" min={range[0]} max={range[1]} step={['decimals','stagger','counter','duration'].includes(key)?1:.01} {...props}/>}</>:String(value).length>90||/text|summary|description|headline|footer|workHeading|highlight/i.test(key)?<textarea rows={4} {...props}/>:<input {...props}/>}
 {media&&typeof value==="string"&&<>
  {value&&/^(src|logo|icon|photograph|cover|favicon|image|thumbnail)$/.test(key)&&<img src={value} alt="Current media" style={{maxWidth:240,maxHeight:180,objectFit:"contain",background:"#f5f5f3",border:"1px solid var(--line)",borderRadius:8,padding:4}}/>}
  {value&&isPdfDocField&&<div className="tools9" style={{margin:"6px 0"}}><PortfolioLink href={value}>Preview document ↗</PortfolioLink><button type="button" onClick={()=>set('')}>Remove document</button></div>}
  {value&&isPdfDocField&&/(\.pdf|\/api\/files\?id=)/i.test(value)&&<details className="docPreview9"><summary>Inline document preview</summary><iframe loading="lazy" title="Document preview" src={value}/></details>}
  {value&&isThumbField&&<div className="tools9" style={{margin:"6px 0"}}><button type="button" onClick={()=>set('')}>Remove thumbnail</button></div>}
  {isThumbField&&siblingDocUrl&&/^(\/certificates\/|\/api\/files\?id=)/i.test(siblingDocUrl)&&<div className="tools9" style={{margin:"6px 0"}}><button type="button" onClick={()=>task(async()=>{const webp=await renderPdfFirstPageWebp(siblingDocUrl);const tf=new FormData();tf.set("file",webp);tf.set("private","false");const tr=await api(tf);set(pathOf(tr.id));await refresh()},'Thumbnail regenerated')}>Regenerate thumbnail from PDF</button></div>}
  <input type="file" accept={isPdfDocField?"application/pdf,image/*":isThumbField?"image/*":"image/*,video/mp4,application/pdf"} onChange={e=>{const file=e.target.files?.[0];if(file)task(async()=>{const form=new FormData();form.set("file",file);form.set("private","false");const result=await api(form);const uploadedUrl=pathOf(result.id);if(isPdfDocField&&file.type==="application/pdf"){try{const webp=await renderPdfFirstPageWebp(file);const tf=new FormData();tf.set("file",webp);tf.set("private","false");const tr=await api(tf);const thumbPath=path.replace(/\.(documentUrl|url)$/,'.thumbnail');edit(d=>{assign(d,path,uploadedUrl);assign(d,thumbPath,pathOf(tr.id))})}catch{set(uploadedUrl)}}else{set(uploadedUrl)}await refresh()},isPdfDocField&&file.type==="application/pdf"?'Uploaded & generated thumbnail':'Uploaded')}}/>
 </>}{media&&<select value="" onChange={e=>set(e.target.value)}><option disabled value="">Choose from media library</option>{files.filter(f=>!f.private&&!f.deleted&&!f.archived).map(f=><option key={f.id} value={pathOf(f.id)}>{f.name}</option>)}</select>}</label>
}
function references(d,url){
 const result=[]
 function scan(value,path){
 if(value===url)result.push(path)
 else if(value&&typeof value==='object')for(const [key,v] of Object.entries(value))if(key!=='trash')scan(v,path?path+'.'+key:key)
 }
 scan(d,'');return result
}
function Crop({url,name,upload}){
 const {task}=useContext(ctx)
 const [x,setX]=useState(50),[y,setY]=useState(50),[zoom,scale]=useState(1)
 const ref=useRef()
 async function crop(){
 const img=ref.current,w=Math.floor(img.naturalWidth/zoom),h=Math.floor(img.naturalHeight/zoom)
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 canvas.getContext('2d').drawImage(img,(img.naturalWidth-w)*x/100,(img.naturalHeight-h)*y/100,w,h,0,0,w,h)
 const blob=await new Promise(r=>canvas.toBlob(r,'image/png'))
 if(!blob)throw Error('Image could not be cropped')
 await upload([new File([blob],name+'.png',{type:'image/png'})],url)
 }
 return <details><summary>Crop a copy</summary>
 <div style={{overflow:'hidden'}}><img ref={ref} src={url} alt={name} style={{height:'auto',margin:0,transformOrigin:x+'% '+y+'%',transform:'scale('+zoom+')'}}/></div>
 <label>Zoom<input type="range" min="1" max="4" step=".05" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
 <label>Focus X<input type="range" value={x} onChange={e=>setX(+e.target.value)}/></label>
 <label>Focus Y<input type="range" value={y} onChange={e=>setY(+e.target.value)}/></label>
 <button onClick={()=>task(crop)}>Save copy and replace in draft</button></details>
}
function Library({restricted}){
 const {data,draft,edit,task,refresh,q,manage}=useContext(ctx)
 const [filter,select]=useState('')
 const [previewId,setPreviewId]=useState('')
 async function upload(files,old,replaceId){
 for(const file of files){
 const body=new FormData()
 body.set('file',file)
 body.set('private',String(restricted))
 body.set('category',restricted?'resume':'media')
 if(replaceId)body.set('replaceId',replaceId)
 const {id}=await api(body)
 if(old)edit(d=>references(d,old).forEach(p=>assign(d,p,pathOf(id))))
 }
 await refresh()
 }
 const isResumeFile=f=>Boolean(f.private||f.category==='resume')
 const files=data.files.filter(f=>(restricted?isResumeFile(f):!isResumeFile(f))&&!f.deleted&&matches(f.name,q)&&(!filter||filter==='archive'?f.archived===!!filter:!f.archived&&f.mime.includes(filter)))
 const activeResume=restricted&&data.files.find(f=>isResumeFile(f)&&f.active&&!f.archived&&!f.deleted)
 const originals=new Set()
 JSON.stringify(draft,(k,v)=>{if(typeof v==='string'&&/^\/(?!api\/).+\.(png|webp|gif|jpe?g|mp4|svg)$/i.test(v))originals.add(v);return v})
 return <>
 {restricted&&<article className="notice9">
  <b>Public résumé status</b>
  {activeResume
   ?<p>Public visitors currently see <b>{activeResume.name}</b> via <code>/api/resume</code>. All other uploaded versions remain private.</p>
   :<p>No uploaded résumé version is marked publicly active yet. Visitors currently see fallback file <code>{draft.resume?.publicFallbackUrl||'/resume/kumar-saksham-resume.pdf'}</code>. Upload a PDF and click <b>Set as public résumé</b> to switch without redeploying.</p>}
 </article>}
 <label className="drop9" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();task(()=>upload(e.dataTransfer.files))}}>Drop {restricted?'résumé PDFs':'images, GIFs, MP4s or PDFs'} here · 20 MB each<input type="file" accept={restricted?'.pdf,application/pdf':undefined} multiple onChange={e=>task(()=>upload(e.target.files))}/></label>
 <select value={filter} onChange={e=>select(e.target.value)}>{(restricted?['','pdf','archive']:['','image','video','pdf','archive']).map(k=><option key={k} value={k}>{k||'Current files'}</option>)}</select>
 <div className="assets9">{[...files,...(!restricted&&!filter?[...originals].filter(u=>matches(u,q)).map(url=>({url,name:url.split('/').pop(),mime:url.endsWith('mp4')?'video':'image'})):[])].map(f=>{
 const url=f.url||pathOf(f.id),paths=references(draft,url),live=references(data.live,url)
 const update=(key,value)=>manage('file',f.id,key,value)
 const showingPreview=previewId===f.id
 return <article key={url}>
 {!restricted&&(f.mime.startsWith('image')?<img src={url} alt={f.name}/>:f.mime.startsWith('video')?<video controls src={url}/>:<iframe loading="lazy" title={f.name} src={url}/>)}
 <div className="tools9">
  <PortfolioLink href={url} target="_blank" rel="noopener noreferrer">{f.name} ↗</PortfolioLink>
  {restricted&&<span className={f.active?'badge9 active':'badge9'}>{f.active?'Publicly active':f.archived?'Archived':'Private'}</span>}
 </div>
 <small>{f.created?new Date(f.created).toLocaleString():'Bundled asset'}{f.size?' · '+Math.max(1,Math.round(f.size/1024))+' KB':''}{f.active?' · Served on /api/resume':restricted?' · Private (owner only)':''}</small>
 {restricted&&showingPreview&&<div className="docPreview9"><iframe title={f.name} src={url}/></div>}
 {!restricted&&<><small>Live · {live.join(', ')||'Unused'}<br/>Draft · {paths.join(', ')||'Unused'}</small>
 {f.mime.startsWith("image")&&<Crop url={url} name={f.name} upload={upload}/>}<label>Replace everywhere in draft<input type="file" onChange={e=>task(()=>upload(e.target.files,url))}/></label>
 {paths.filter(p=>p.endsWith('.src')&&at(draft,p.slice(0,-4))?.crop).map(p=><details key={p}><summary>Crop, focus and caption · {p}</summary><Field path={p.slice(0,-4)} value={at(draft,p.slice(0,-4))}/></details>)}</>}
 {!f.url&&<div className="tools9">
  {restricted&&<button type="button" onClick={()=>setPreviewId(showingPreview?'':f.id)}>{showingPreview?'Hide preview':'Preview'}</button>}
  {restricted&&<a className="btn9" href={url+(url.includes('?')?'&':'?')+'download=1'} download>Download ↓</a>}
  {restricted&&<label className="btn9">Replace PDF<input type="file" hidden accept=".pdf,application/pdf" onChange={e=>task(()=>upload(e.target.files,undefined,f.id),'Replaced PDF')}/></label>}
  <button onClick={()=>{const n=prompt('File name',f.name);if(n)update('name',n)}}>Rename</button>
  {restricted&&!f.archived&&!f.active&&<button className="primary" onClick={()=>update('active',true)}>Set as public résumé</button>}
  {restricted&&f.active&&<button onClick={()=>update('active',false)}>Make private</button>}
  <button disabled={!!live.length||f.active} onClick={()=>update('archived',!f.archived)}>{f.archived?'Restore':'Archive'}</button>
  <button disabled={!!live.length||f.active} onClick={()=>update('deleted',true)}>Trash</button>
 </div>}</article>
 })}</div></>
}
function MailerStatusCard({mailer,draft,task,onRefresh}){
 if(!mailer)return null
 const recipient=draft?.resume?.notificationEmail?.trim()||mailer.adminEmail||'ADMIN_EMAIL'
 return <article className={mailer.configured?'notice9':'notice9 warn'}>
  <div className="tools9" style={{justifyContent:'space-between'}}>
   <div>
    <b>Email notifications: {mailer.configured?`Active (${mailer.provider.toUpperCase()}${mailer.port?` · port ${mailer.port}${mailer.secure?' · TLS':''}`:''})`:'Not configured'}</b>
    {mailer.configured
     ?<p style={{margin:'4px 0 0'}}>Sender: <code>{mailer.from}</code> → Recipient: <code>{recipient}</code></p>
     :<p style={{margin:'4px 0 0'}}>Submissions save to Postgres, but automated email delivery needs <code>SMTP_HOST</code> + <code>SMTP_USER</code> + <code>SMTP_PASS</code> + <code>ADMIN_EMAIL</code> (or <code>RESEND_API_KEY</code>) configured in environment variables.</p>}
   </div>
   {mailer.configured&&<button type="button" onClick={()=>task(async()=>{const r=await api({action:'test_email'});await onRefresh();return r},'Test email sent to '+recipient)}>Send test email</button>}
  </div>
 </article>
}
function Inbox({kind}){
 const {data,draft,q,manage,task,refresh}=useContext(ctx)
 const [filter,set]=useState('Inbox')
 const [selectedFiles,setSelectedFiles]=useState({})
 const isResume=kind==='resume'
 const resumeFiles=data.files.filter(f=>(f.private||f.category==='resume')&&!f.deleted&&f.mime==='application/pdf')
 const activeResume=resumeFiles.find(f=>f.active&&!f.archived)
 const rows=data.messages.filter(r=>r.kind===kind&&!r.deleted&&matches(r,q)&&(filter==='Archive'?r.archived:!r.archived&&(filter==='Inbox'||(filter==='Unread'?!r.seen:filter==='Read'?r.seen:(r.status||'pending')===filter.toLowerCase()))))
 function csv(){
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r.fields)))]
 const cell=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 download(kind+'.csv',[['Received','Read','Status','Owner Email Status',...keys],...rows.map(r=>[r.created,r.seen,r.status||'pending',r.owner_email_status||'pending',...keys.map(k=>r.fields[k])])].map(line=>line.map(cell).join(',')).join('\r\n'))
 }
 return <section><h2>{isResume?'Résumé requests':'Contact messages'}</h2>
 <MailerStatusCard mailer={data.mailer} draft={draft} task={task} onRefresh={refresh}/>
 <div className="tools9"><select value={filter} onChange={e=>set(e.target.value)}>{(isResume?['Inbox','Pending','Reviewed','Fulfilled','Unread','Read','Archive']:['Inbox','Unread','Read','Archive']).map(k=><option key={k}>{k}</option>)}</select><button onClick={csv}>Export CSV</button></div>
 {!rows.length&&<p>No matching submissions</p>}
 {rows.map(r=>{
  const reqStatus=r.status||'pending'
  const chosenFileId=selectedFiles[r.id]??r.shared_file_id??activeResume?.id??''
  const ackExpected=isResume&&draft?.resume?.sendAcknowledgement===true&&Boolean(r.fields?.email)
  const ownerSent=r.owner_email_status==='sent'
  const reqDone=!ackExpected||r.requester_email_status==='sent'
  const alreadyDelivered=ownerSent&&reqDone
  const selectedFile=resumeFiles.find(f=>f.id===chosenFileId)
  const ownerName=draft?.personalInfo?.name||'Kumar Saksham'
  const draftSubject=isResume
   ?`Tailored Résumé${r.fields?.role?' for '+r.fields.role:''} | ${ownerName}`
   :`Re: ${r.fields?.subject||'Portfolio Inquiry'}`
  const draftBody=isResume
   ?[
     `Hi ${r.fields?.name||'there'},`,
     '',
     `Thank you for reaching out${r.fields?.organization?' from '+r.fields.organization:''}. Please find attached my résumé${r.fields?.role?' tailored for '+r.fields.role:''}${selectedFile?' ('+selectedFile.name+')':''}.`,
     selectedFile?.active&&typeof window!=='undefined'?`Direct portfolio résumé link: ${window.location.origin}/api/resume`:'',
     '',
     'Best regards,',
     ownerName,
    ].filter(Boolean).join('\n')
   :`Hi ${r.fields?.name||'there'},\n\nThank you for reaching out.\n\nBest regards,\n${ownerName}`
  const gmailDraftHref=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(r.fields?.email||'')}&su=${encodeURIComponent(draftSubject)}&body=${encodeURIComponent(draftBody)}`
  return <article key={r.id}>
   <div className="tools9">
    <small>{new Date(r.created).toLocaleString()} · {r.seen?'Read':'Unread'}</small>
    {isResume&&<span className={'badge9 '+reqStatus}>{reqStatus}</span>}
   </div>
   {Object.entries(r.fields).map(([key,v])=><p key={key}><b>{key}</b> {v}</p>)}
   <div className="emailStatus9">
    <small>Owner notification: <b>{r.owner_email_status||'pending'}</b>{r.owner_email_sent_at?' · '+new Date(r.owner_email_sent_at).toLocaleString():''}{r.owner_email_error?' · '+r.owner_email_error:''}</small>
    {isResume&&<small>Requester acknowledgement: <b>{r.requester_email_status||'skipped'}</b>{r.requester_email_sent_at?' · '+new Date(r.requester_email_sent_at).toLocaleString():''}{r.requester_email_error?' · '+r.requester_email_error:''}</small>}
   </div>
   {isResume&&<div className="tools9">
    <select aria-label="Request status" value={reqStatus} onChange={e=>manage('message',r.id,'status',e.target.value)}>
     {['pending','reviewed','fulfilled'].map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}
    </select>
    <select aria-label="Résumé version to share" value={chosenFileId} onChange={e=>setSelectedFiles(s=>({...s,[r.id]:e.target.value}))}>
     <option value="">Select résumé version…</option>
     {resumeFiles.map(f=><option key={f.id} value={f.id}>{f.name}{f.active?' (Public)':''}</option>)}
    </select>
    {chosenFileId&&<a className="btn9" href={'/api/files?id='+chosenFileId+'&download=1'} download>Download PDF ↓</a>}
    {r.fields?.email&&<PortfolioLink className="btn9 primary" href={gmailDraftHref} target="_blank" rel="noopener noreferrer">Open Gmail draft ↗</PortfolioLink>}
    <button disabled={!chosenFileId} onClick={()=>task(async()=>{await api({action:'share_resume',id:r.id,fileId:chosenFileId});await refresh()},'Marked fulfilled')}>Save version & mark fulfilled</button>
   </div>}
   <div className="tools9">
    <button disabled={alreadyDelivered} onClick={()=>task(async()=>{const res=await api({action:'retry_notification',id:r.id});await refresh();return res},alreadyDelivered?'Already delivered':'Notification retry finished')}>{alreadyDelivered?'Notification delivered':'Retry notification'}</button>
    {['seen','archived','deleted'].map(k=><button key={k} onClick={()=>manage('message',r.id,k,!r[k])}>{k==='seen'?r.seen?'Mark unread':'Mark read':k==='archived'?r.archived?'Unarchive':'Archive':'Trash'}</button>)}
    {r.fields.email&&<PortfolioLink href={gmailDraftHref} target="_blank" rel="noopener noreferrer">Reply in Gmail ↗</PortfolioLink>}
   </div>
  </article>
 })}</section>
}
const groups={Overview:['Overview'],Content:['Homepage','About','Experience','Projects','Skills','Education','Certifications','Achievements','Contact'],Management:['Media library','Résumé manager','Résumé requests','Messages'],Customisation:['Navigation','Branding','Animations','SEO'],System:['Settings','History','Trash']}
export default function Admin({signed}){
 const [error,set]=useState('')
 async function sign(e){
 e.preventDefault()
 try{await api({action:'login',...Object.fromEntries(new FormData(e.target))});location.reload()}catch(e){set(e.message)}
 }
 if(!signed)return <main className="cms login9"><form onSubmit={sign}><small>Portfolio studio</small><h1>Owner sign in</h1>
 <label>Email<input type="email" name="mail" autoComplete="username" required/></label>
 <label>Password<input name="password" type="password" minLength={14} required autoComplete="current-password"/></label>
 <details><summary>First sign in</summary><label>One-time setup code<input name="code" type="password" autoComplete="off"/></label></details>
 <button className="primary">Sign in ↗</button><p role="alert">{error}</p></form></main>
 return <Manager/>
}
function Manager(){
 const [data,load]=useState(),[draft,set]=useState(),[tab,open]=useState('Overview'),[q,search]=useState(''),[collapsed,collapse]=useState(false),[note,say]=useState('Loading…'),[dirty,mark]=useState(false),[busy,lock]=useState(false),[preview,show]=useState('')
 const frame=useRef(),version=useRef(),revision=useRef(0),working=useRef(false)
 async function refresh(reset=false){
 const v=await api()
 load(v)
 if(reset){version.current=v.version;const content=v.draft;if(!content.sections.some(x=>x.key==="skills")){const i=content.sections.findIndex(x=>x.key==="education");content.sections.splice(i<0?content.sections.length:i,0,{key:"skills",hidden:false})}set(content);mark(false)}
 }
 async function task(fn,message='Updated'){
 if(working.current)return
 working.current=true;lock(true);say('Working…')
 try{await fn();say(message)}catch(e){say(e.message)}
 finally{lock(false);working.current=false}
 }
 useEffect(()=>{task(()=>refresh(true),'Ready')},[])
 useEffect(()=>{
 if(!dirty)return
 const warn=e=>{e.preventDefault();e.returnValue=true}
 window.addEventListener('beforeunload',warn)
 return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
 const post=()=>frame.current?.contentWindow?.postMessage({draft},location.origin)
 useEffect(()=>{
 if(!preview)return
 const ready=e=>{if(e.origin===location.origin&&e.data==='ready')frame.current?.contentWindow?.postMessage({draft},location.origin)}
 window.addEventListener('message',ready);ready({origin:location.origin,data:'ready'})
 return ()=>window.removeEventListener('message',ready)
 },[draft,preview])
 function edit(fn){revision.current++;set(old=>{const d=structuredClone(old);fn(d);return d});mark(true);say('Unsaved edits')}
 function change(path,v){edit(d=>{assign(d,path,v);if(/^projects\.\d+\.title$/.test(path))assign(d,path.replace(/title$/,"shortTitle"),v)})}
 function save(action,id){
 if(['discard','restore','publish'].includes(action)&&!confirm(action==='publish'?'Publish this draft to the local portfolio?':'Replace the current draft?'))return
 const rev=revision.current
 task(async()=>{
 const r=await api({action,id,body:draft,version:version.current})
 version.current=r.version
 if(rev===revision.current)mark(false)
 await refresh(['discard','restore'].includes(action)&&rev===revision.current)
 },action==='publish'?'Published':action==='autosave'?'Autosaved':'Draft updated')
 }
 const autosave=useRef()
 autosave.current=()=>save('autosave')
 useEffect(()=>{
 if(!dirty)return
 let id;const attempt=()=>{if(working.current)id=setTimeout(attempt,600);else autosave.current()};id=setTimeout(attempt,2400)
 return ()=>clearTimeout(id)
 },[dirty,draft])
 function manage(action,id,key,value){task(async()=>{await api({action,id,key,value});await refresh()})}
 function go(t){open(t);document.title=t==="Overview"?"Dashboard | Kumar Saksham":t+" | Dashboard";search('');window.scrollTo(0,0);if(innerWidth<800)collapse(true)}
 if(!data)return <main className="cms login9">{note}</main>
 const resume=tab==='Résumé manager'
 const stats={'Published projects':data.live.projects.filter(p=>p.status==='published'&&!p.archived).length,'Experiences':draft.experience.length,'Media files':data.files.filter(f=>!f.deleted&&!f.private&&f.category!=='resume').length,'Résumé versions':data.files.filter(f=>(f.private||f.category==='resume')&&!f.deleted).length,'Unread submissions':data.messages.filter(m=>!m.seen&&!m.deleted).length,'Revisions':data.history.length}
 const backup=()=>download('portfolio.json',JSON.stringify({draft,live:data.live},null,2))
 return <ctx.Provider value={{data,files:data.files,change,edit,q,draft,task,refresh,manage}}><main className={'cms '+(collapsed?'closed9 ':'')+(preview?'split9 ':'')}>
 <aside><b>Portfolio studio</b><PortfolioLink href="/">View website ↗</PortfolioLink>{Object.entries(groups).map(([group,tabs])=><details key={group} open><summary>{group}</summary>{tabs.map(t=><button key={t} aria-current={tab===t} onClick={()=>go(t)}>{t}</button>)}</details>)}
 <button onClick={()=>{if(!dirty||confirm('Sign out and lose unsaved edits?'))task(async()=>{await api({action:'logout'});mark(false);location.replace('/admin')})}}>Sign out</button></aside>
 <div className="desk9"><header><div className="tools9"><button aria-label="Toggle sidebar" onClick={()=>collapse(!collapsed)}>☰</button><b>Studio / {tab}</b><input type="search" value={q} placeholder="Search everything" onChange={e=>search(e.target.value)}/>
 <button onClick={()=>show(preview==='desktop'?'':'desktop')}>{preview==='desktop'?'Close':'Desktop'}</button><button onClick={()=>show(preview==='mobile'?'':'mobile')}>{preview==='mobile'?'Close':'Mobile'}</button>
 <button disabled={busy} onClick={()=>save('draft')}>Save draft</button><button className="primary" disabled={busy} onClick={()=>save('publish')}>Publish ↗</button></div>
 <small role="status">{dirty?'Unsaved · ':''}{note}</small></header>
 <div className="body9"><div className="content9" key={tab}>
 {q&&<article><b>Search results</b><div className="tools9">{Object.entries(sections).filter(([t,paths])=>matches(t,q)||paths.some(p=>matches(at(draft,p),q))).map(([t])=><button key={t} onClick={()=>go(t)}>{t}</button>)}{data.messages.some(m=>matches(m,q))&&<button onClick={()=>go('Messages')}>Messages</button>}{data.files.some(f=>matches(f,q))&&<button onClick={()=>go('Media library')}>Files</button>}</div></article>}
 <h1>{tab}</h1>
 {tab==='Overview'&&<><div className="stats9">{Object.entries(stats).map(([k,v])=><article key={k}><small>{k}</small><h1>{v}</h1></article>)}</div><h2>Recent revisions</h2>{data.history.slice(0,4).map(x=><p key={x.id}>{x.reason} · {new Date(x.created).toLocaleString()}</p>)}</>}
 {['Overview','History','Settings'].includes(tab)&&<div className="tools9"><button onClick={backup}>Export content</button><button onClick={()=>save('discard')}>Discard draft</button><button onClick={()=>task(()=>refresh())}>Refresh records</button></div>}
 {tab==='Animations'&&<button onClick={()=>change('motion',defaults)}>Reset to approved values</button>}
 {(tab==='Media library'||resume)&&<Library restricted={resume}/>}
 {resume&&<MailerStatusCard mailer={data.mailer} draft={draft} task={task} onRefresh={refresh}/>}
 {(tab==='Messages'||tab==='Résumé requests')&&<Inbox kind={tab==='Résumé requests'?'resume':'contact'}/>}
 {sections[tab]?.map(p=><Field key={p} path={p} value={at(draft,p)}/>)}
 {tab==='History'&&data.history.map(x=><article key={x.id}>{x.reason} · {new Date(x.created).toLocaleString()} <button onClick={()=>save('restore',x.id)}>Restore to draft</button></article>)}
 {tab==='Trash'&&<>{draft.trash?.map(({path,i,value},j)=><article key={j}>{path} · {fieldTitle(value,i)} <button disabled={!Array.isArray(at(draft,path))} onClick={()=>edit(d=>{at(d,path).splice(i,0,value);d.trash.splice(j,1)})}>Recover</button></article>)}
 {[...data.messages,...data.files].filter(x=>x.deleted).map(x=><article key={x.id}>{x.name||x.kind} · {x.created} <button onClick={()=>manage(x.fields?'message':'file',x.id,'deleted',false)}>Recover</button></article>)}</>}
 </div>
 {preview&&<div className={'preview9 '+preview}><iframe title="Private preview" src="/preview" ref={frame} onLoad={post}/></div>}</div></div></main></ctx.Provider>
}
