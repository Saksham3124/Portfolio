import {PortfolioLink} from "@/components/PortfolioLink";
import {useState} from 'react'
import {useSite} from './Site'
import {ArrowUpRight,Send} from 'lucide-react'
import {Count} from './Polish'
export function Metrics({items}){
 return <div className="numbers">{items.map((m,i)=><div key={i}><strong>{m.baseline&&<>{m.start}{m.suffix} → </>}{m.prefix}<Count metric fixed={!m.count} duration={m.duration} start={m.start} value={m.end.toLocaleString('en-US',{useGrouping:m.grouping,minimumFractionDigits:m.decimals,maximumFractionDigits:m.decimals})}/>{m.suffix}</strong>{m.label}{m.sub&&<small>{m.sub}</small>}</div>)}</div>
}
export function Submit({kind}){
 const config=useSite()[kind],resume=kind==='resume'
 const [note,set]=useState(''),[busy,wait]=useState(false)
 async function send(e){
 e.preventDefault()
 if(window!==window.top)return set('Submissions disabled in preview.')
 const form=e.currentTarget,values=Object.fromEntries(new FormData(form))
 wait(true)
 try{const r=await fetch('/api/cms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'submit',kind,values})})
 if(!r.ok)throw Error((await r.json()).error)
 form.reset();set(config.confirmation)
 }catch(e){set(e.message)}finally{wait(false)}
 }
 return <>{resume&&<><small>Résumé access</small><h2>{config.heading}</h2><p>{config.intro}</p></>}
 <form className="message" onSubmit={send}>{config.fields.map(f=>{
 const props={name:f.name,required:f.required,disabled:busy}
 return <label key={f.name}>{f.label}{f.kind==='textarea'?<textarea rows={resume?2:4} {...props}/>:f.kind==='select'?<select {...props}>{f.options.map(o=><option key={o}>{o}</option>)}</select>:<input type={f.kind} {...props}/>}</label>
 })}<button className={resume?'':'send'} disabled={busy}>{busy?'Sending…':config.button} {resume?<ArrowUpRight/>:<Send size={16}/>}</button><output aria-live="polite">{note}</output></form></>
}
export function Assets({item:p,projectActions=false,omitCertificates=false}){
 return <>{<div className={projectActions?"links project-actions project-resources":undefined} style={projectActions?undefined:{display:"contents"}}>{[p.documentUrl,p.verifyUrl,p.documentationUrl].map((url,i)=>url&&<PortfolioLink key={i} href={url} target="_blank" rel="noopener noreferrer">{['Document','Verify','Documentation'][i]} ↗ </PortfolioLink>)}
 {[...p.links||[],...(omitCertificates?[]:p.certificates||[])].filter(x=>x?.url).map((x,i)=><PortfolioLink key={i} href={x.url} target="_blank" rel="noopener noreferrer">{x.label||'Document'} ↗ </PortfolioLink>)}</div>}
 {['problem','solution','approach','research','findings','results','caseStudy'].map(k=>p[k]&&<article key={k}><h3>{k==='caseStudy'?'Case study':k[0].toUpperCase()+k.slice(1)}</h3><p>{p[k]}</p></article>)}
 {(p.photos||p.media||[]).map((x,i)=><figure key={i} style={{overflow:'hidden'}}>{x.kind==='video'?<video controls src={x.src}/>:<div style={{overflow:'hidden'}}><img src={x.src} alt={x.alt} style={{width:'100%',scale:x.crop,transformOrigin:x.focusX+'% '+x.focusY+'%'}}/></div>}<figcaption>{x.caption}</figcaption></figure>)}</>
}
export function Blocks(){
 const d=useSite()
 return <>{Object.entries(d.bio).map(([key,x])=>x.caption&&<small key={key}>{x.caption}</small>)}
 {d.bio.interests.map((x,i)=><p key={i}>{x}</p>)}{d.blocks.map((b,i)=>b.kind==='Accordion'?<details key={i}><summary>{b.heading}</summary>{b.text}</details>:<article key={i} className="customBlock">
 {b.heading&&<h2>{b.heading}</h2>}{b.src&&(b.kind==='Video'?<video controls src={b.src}/>:<img src={b.src} alt={b.alt}/>)}{b.caption&&<small>{b.caption}</small>}
 {b.kind==='Statistics'?<h3>{b.text}</h3>:b.kind==='Timeline'?<time>{b.text}</time>:<p>{b.text}</p>}
 {b.url&&<PortfolioLink href={b.url}>{b.label} ↗</PortfolioLink>}</article>)}</>
}
