"use client";import {PortfolioLink} from "@/components/PortfolioLink";
import {useSite} from "./Site";

import React,{useEffect,useState} from "react";
import dynamic from "next/dynamic";

import {ArrowUpRight,ArrowDownLeft,Check,Copy,Plus} from "lucide-react";
import {usePortfolio} from "@/context/PortfolioContext";

import type {Project,CredentialCategory,CredentialItem,LeadershipItem} from "@/data/portfolioData";
import {Count,useReveals} from "./Polish";
import {Still,Panel,Frames,useGallery} from "./Studio";
import {Hero,Opening,Tracker,Gallery,type PreviewDoc} from "./Motion";
import {Globe,useEdge,useMagnets} from "./Kinetics";
import {List,LayoutGrid} from "lucide-react";
import {Controls,Photo,displayCopy} from "./Personal";
import "./signature.css";



import {Submit,ResumeDrawer,Metrics,Assets,Blocks} from "./Extras";
const IdCard=dynamic(()=>import("./IdCard"),{ssr:false,loading:()=><div className="idStage idPlaceholder" aria-hidden/>});
function Tags({items}:{items:string[]}){
 return <div className="tags">{items.map((item,i)=>{const {name:t,icon}=typeof item==="string"?{name:item,icon:""}:item as {name:string,icon:string};return <span key={i} style={{"--brand":/excel|django|supabase/i.test(t)?"#178450":/power bi|javascript/i.test(t)?"#dcad07":/aws|git|matlab/i.test(t)?"#dc632f":/react|tableau/i.test(t)?"#198bb4":/sql|typescript|python/i.test(t)?"#3279cb":"var(--accent)","--edge":/python/i.test(t)?"#ffcc41":/matlab/i.test(t)?"#5794ff":"var(--brand)"} as React.CSSProperties}>{icon&&<img width={14} src={icon} alt=""/>}{t}</span>})}</div>
}
function Fold({label,children}:{label:string,children:React.ReactNode}){
 const [open,toggle]=useState(false);
 return <div className="fold"><button aria-expanded={open} onClick={()=>toggle(!open)}>{label}<Plus size={18}/></button><div className="retract" aria-hidden={!open}><div>{children}</div></div></div>
}
function Case({p}:{p:Project}){
 return <><small>{p.category} {p.date}</small><h2>{p.title}</h2><p>{p.tagline}</p>
 <Frames p={p} interactive/>
 <div className="links project-actions">{[["GitHub",p.githubUrl],["Live demo",p.liveUrl],["Tableau",p.tableauUrl]].map(([name,url])=>url&&<PortfolioLink href={url} key={name}>{name}<ArrowUpRight size={18}/></PortfolioLink>)}
 {p.preview?.src&&<PortfolioLink href={p.preview.src}>Original asset <ArrowUpRight size={18}/></PortfolioLink>}</div>
 <p>{p.description}</p><Assets item={p} projectActions/>
 <div className="numbers">{p.metrics.map(m=><div key={m.label}><strong><Count value={m.value}/></strong>{m.label}</div>)}</div>
 <Tags items={p.tags}/>{p.architectureHighlights.map(h=><p key={h}>{h}</p>)}<Tags items={p.targetRoleRelevance||[]}/></>
}
function Statement({text}:{text:string}){
 const ref=React.useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
 const heading=ref.current!;
 const resize=new ResizeObserver(()=>{
 const words=Array.from(heading.children) as HTMLElement[];
 const tops=words.map(w=>w.offsetTop);
 const lines=Array.from(new Set(tops));
 words.forEach((w,i)=>w.style.setProperty("--line",lines.indexOf(tops[i])*82+"ms"))
 });
 resize.observe(heading);return ()=>resize.disconnect()
 },[]);
 return <h2 className="statement" ref={ref}>{text.split(" ").map((w,i)=><React.Fragment key={i}><span>{w}</span>{" "}</React.Fragment>)}</h2>
}
function Clock(){useGallery();return null}

function Biography({paragraphs}:{paragraphs:string[]}){
 const {bio,sectionNames:n}=useSite();return <section className="bio bound" data-anchor="about" tabIndex={-1}>
 <div className="lead"><h1>{bio.headline}</h1><div className="orb"><Globe/></div></div>
 <div className="photoPair"><div><ArrowDownLeft/>{paragraphs.map(p=><p key={p}>{p}</p>)}</div><IdCard/></div>
 <div className="traits"><h2>{n.capabilities}</h2><div>
 {bio.capabilities.map(({title,description:copy},i)=><article key={title}><small>0{i+1}</small><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
 <div className="journey"><h2>{n.journey}</h2><div className="columns"><div className="photo talk"><Photo name="presentation"/></div><div>{bio.journey.map((p,i)=><p key={i}>{p}</p>)}</div></div></div><Blocks/>
 </section>
}
function IndiaTime(){
 const [value,set]=useState("");
 useEffect(()=>{
 const f=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"});
 const tick=()=>set(f.format(new Date())+" IST");tick();
 const id=setInterval(tick,10000);return ()=>clearInterval(id)
 },[]);
 return <time>{value}</time>
}
type Page={key:string,y?:number,smooth?:boolean};
function readPage(){const path=location.pathname.slice(1);return location.hash.slice(1)||({projects:"work",credentials:"education",preview:"home"} as Record<string,string>)[path]||path.replace(/^projects\//,"case/")||"home"}
function route(key:string){return key==="home"?"/":key.startsWith("case/")?"/projects/"+key.slice(5):["about","contact","work","experience","skills","education"].includes(key)?"/"+key:"/#"+key}
function target(key:string){return location.pathname==="/preview"?"#"+key:route(key)}
const labels:Record<string,string>={home:"Home",work:"Work",about:"About",experience:"Experience",contact:"Contact",education:"Education",skills:"Skills"};
export function PortfolioView({initial="home"}:{initial?:string}){
 const site=useSite(),{pages,hero:h,sectionNames:n,motion:m}=site;
 const {data}=usePortfolio(),d=React.useMemo(()=>displayCopy(data),[data]),info=d.personalInfo,c=info.contact,a=d.about;
 const [panel,set]=useState(""),[cert,view]=useState<CredentialCategory["items"][number]>(),[copied,confirm]=useState("");
 const [filter,choose]=useState("All"),[layout,switchTo]=useState(""),[paused,pause]=useState(false),[system,reduce]=useState(false);
 const [page,update]=useState<Page>({key:initial}),[curtain,title]=useState("");
 const enabled=(k:string)=> (pages as Record<string,boolean>)[k]!==false&&(!["education","skills"].includes(k)||pages.about);const destination=enabled(page.key)?page.key:"home";
 const all=site.projects as unknown as Project[];const featured=d.featuredProjects;
 const project=all.find(p=>destination==="case/"+p.id);
 const contact=destination==="contact";
 const work=destination==="work",about=["about","skills","education"].includes(destination);
 const home=!project&&!contact&&!work&&!about;
 const grid=layout==="grid";
 const categories:Record<string,(p:Project)=>boolean>={
 All:()=>true,Product:p=>/product/i.test(p.category),
 Analytics:p=>/analytics|data quality/i.test(p.category),
 "AI & Automation":p=>/\bAI\b|pipeline|automated|machine learning|naive bayes/i.test([p.category,p.title,...p.tags,p.description].join(" ")),
 Research:p=>/research|audit|segmentation/i.test(p.id+" "+p.title)
 };
 const listing=all.filter((_,i)=>site.projects[i].workPage);for(const p of listing)if(p.category&&!Object.values(categories).slice(1).some(test=>test(p))&&!(p.category in categories))categories[p.category]=x=>x.category===p.category;
 const matches=listing.filter(categories[filter]||categories.All);
 const mode=work?destination+filter+layout:destination;
 useEdge(system||paused,mode);useMagnets(system||paused,mode);
 const off=system||paused;
 useReveals(off,mode);
 const timers=React.useRef<number[]>([]);
 const navigate=React.useCallback((next:Page,write=false)=>{
 timers.current.forEach(clearTimeout);
 set("");view(undefined);
 if(write){
 history.replaceState({...history.state,folioY:scrollY},"",location.href);
 history.pushState({folioY:undefined,folioFrom:readPage()},"",target(next.key))
 }
 const noMotion=matchMedia("(prefers-reduced-motion: reduce)").matches||document.querySelector(".paused");
 if(document.querySelector(".hero")&&["home","experience"].includes(next.key)){title("");update({...next,smooth:!noMotion&&write});return}
 const key=next.key.split("/")[1];
 const word=labels[next.key]||site.projects.find(p=>p.id===key)?.shortTitle||site.projects.find(p=>p.id===key)?.title||"Project";
 title(noMotion?"":word);
 const swap=()=>update(next);
 if(noMotion)swap();
 else timers.current.splice(0,timers.current.length,window.setTimeout(swap,m.transition*445/1120),window.setTimeout(()=>title(""),m.transition))
 },[site.projects,m.transition]);
 useEffect(()=>{
 if(matchMedia("(max-width:800px)").matches)switchTo("grid");
 const q=matchMedia("(prefers-reduced-motion: reduce)");
 const sync=()=>reduce(q.matches);sync();q.addEventListener("change",sync);
 const pending=timers.current;const previous=history.scrollRestoration;history.scrollRestoration="manual";
 if(location.hash||initial!=="home"&&location.pathname!=="/preview")update({key:readPage(),y:history.state?.folioY});
 function pop(){navigate({key:readPage(),y:history.state?.folioY})}
 window.addEventListener("popstate",pop);
 
 return ()=>{history.scrollRestoration=previous;q.removeEventListener("change",sync);window.removeEventListener("popstate",pop);pending.forEach(clearTimeout)}
 },[navigate,initial]);
 useEffect(()=>{
 const el=document.querySelector<HTMLElement>('[data-anchor="'+(labels[page.key]?page.key:"case")+'"]');
 if(page.key!=="home")el?.focus({preventScroll:true});
 const pos=page.y??(["experience","skills","education"].includes(page.key)&&el?el.getBoundingClientRect().top+scrollY:0);
 window.scrollTo({top:Math.max(0,pos),behavior:page.smooth?"smooth":"instant"})
 },[page]);
 function link(key:string,text?:string,css=""){
 if(!enabled(key))return null;if(/^(https?:\/\/|mailto:|tel:)/i.test(key))return <PortfolioLink key={key} href={key}>{text}</PortfolioLink>;
 return <PortfolioLink href={route(key)} key={key} className={css} aria-current={key===menuCurrent?"page":undefined} onClick={e=>{
 const href=e.currentTarget.getAttribute("href")||"";
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||/^(mailto:|tel:|https?:\/\/)/i.test(href))return;
 e.preventDefault();navigate({key},true)
 }}>{css==="circle pull"?<span className="touchFace"><span className="ink">{text}</span></span>:<span className="ink">{text||labels[key]}</span>}</PortfolioLink>
 }
 const resume=pages.resume&&site.navbar.some(x=>x.destination==="resume")&&<button className="pull" onClick={()=>set("resume")}><span className="ink">{site.navbar.find(x=>x.destination==="resume")?.label||"Résumé"}</span></button>;
 const socials=<div className="links"><PortfolioLink href={c.github}>GitHub</PortfolioLink><PortfolioLink href={c.linkedin}>LinkedIn</PortfolioLink>{[...site.extraSocial,...site.footerLinks].map((x:{url:string,label:string})=><PortfolioLink key={x.url} href={x.url}>{x.label}</PortfolioLink>)}{resume}</div>;
 const menuCurrent=project||work?"work":about?"about":contact?"contact":"home";
 const from=typeof window!=="undefined"?history.state?.folioFrom:undefined;
 const previous=project&&from==="home"?"home":project?"work":"home";
 function back(){
 if(from===previous)history.back();
 else {history.replaceState({},"",target(previous));navigate({key:previous})}
 }
 const school=site.educationList.find(e=>e.homepage);const menu=site.navbar.filter(x=>x.destination!=="experience"||site.sections.some(s=>s.key==="experience")).map(x=>x.destination==="resume"?<React.Fragment key="resume">{resume}</React.Fragment>:link(x.destination,x.label));
 const nav=<header className="topnav"><div className="identity"><PortfolioLink href="/" aria-label={info.name+", home"} onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();if(home)window.scrollTo({top:0,behavior:off?"instant":"smooth"});else navigate({key:"home"},true)}}}><b>©</b><span className="brandMask"><span>{h.branding}</span><span>{h.hoverBrand}</span></span></PortfolioLink></div><nav>{menu}</nav><button className="mini" onClick={()=>set("menu")}>Menu</button></header>;
 function section(i:number,name:string,body:React.ReactNode){
 return <section className="chapter bound" data-anchor={["","overview","experience","","skills","education"][i]} tabIndex={-1}><div className="kicker">{name}</div>{body}</section>
 }
 function rows(items:Project[]){return <div className="listing">{items.map(p=><article key={p.id}>
 {!work&&<div className="inlineMedia"><Frames p={p} interactive/></div>}
 <button className="rowLink" data-project={p.id} aria-label={p.title} onClick={()=>navigate({key:"case/"+p.id},true)}>
 <strong>{p.shortTitle||p.title}</strong><span>{p.category}</span>{work&&<span>{p.tags.slice(0,2).join(" · ")}</span>}</button></article>)}</div>}
 const emailAddress=c.email.trim(),gmailComposeUrl=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress).replace(/%40/gi,"@")}`;
 async function copy(){
 try{await navigator.clipboard.writeText(emailAddress);confirm("Copied")}catch{confirm("Select address to copy")}setTimeout(()=>confirm(""),2200)
 }
 useEffect(()=>{document.title=project?(project.shortTitle||project.title)+" | "+info.name:destination==="home"?info.name:((site.seo as Record<string,string>)[destination+"Title"]||((labels[destination]||destination)+" | "+info.name))},[destination,project,site.seo]);
 const primaryDocUrl=(t:CredentialItem)=>t.primaryAction==="document"?(t.documentUrl||t.verifyUrl||""):(t.verifyUrl||t.documentUrl||"");
 const docSlug=(prefix:string,label:string)=>prefix+"-"+label.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 const previewDocs:PreviewDoc[]=React.useMemo(()=>{
  const out:PreviewDoc[]=[],seen=new Set<string>();
  const add=(id:string,src?:string,alt?:string)=>{if(src&&!seen.has(id)){seen.add(id);out.push({id,src,alt})}};
  for(const e of site.experience||[]){
   (e.certificates||[]).forEach((c:Record<string,unknown>,ci:number)=>{
    if(c.hoverPreview!==false&&typeof c.thumbnail==="string"&&c.thumbnail)add(docSlug("exp-"+e.id,String(ci)),c.thumbnail,String(c.alt||c.label||""))
   });
  }
  for(const g of (d.certifications||[]) as CredentialCategory[]){
   g.items.forEach((t,ti)=>{
    if(t.hoverPreview===false)return;
    const docs=t.documents?.filter(doc=>doc?.url)||[];
    if(docs.length){
     docs.forEach((doc,di)=>add(docSlug("cert-"+g.category+"-"+ti,doc.label||String(di)),doc.thumbnail||t.thumbnail,doc.alt||t.alt||t.name));
    }else if(primaryDocUrl(t)&&t.thumbnail){
     add(docSlug("cert-"+g.category+"-"+ti,t.name),t.thumbnail,t.alt||t.name);
    }
   });
  }
  for(const l of ((site as Record<string,unknown>).leadership as LeadershipItem[]||[])){
   (l.certificates||[]).forEach((c,ci)=>{if(c.hoverPreview!==false&&c.thumbnail)add(docSlug("lead-"+l.id,String(ci)),c.thumbnail,c.alt||c.label)});
   (l.positions||[]).forEach((pos,pi)=>{(pos.certificates||[]).forEach((c,ci)=>{if(c.hoverPreview!==false&&c.thumbnail)add(docSlug("lead-"+l.id+"-p"+pi,String(ci)),c.thumbnail,c.alt||c.label)})});
  }
  return out;
 },[site,d.certifications]);
 const parts:Record<string,React.ReactNode>={skills:pages.skills&&<section className="bound home-skills"><div className="kicker">{n.skills}</div>{d.skillGroups.filter(g=>(g as {homepage?:boolean}).homepage!==false).map(g=><article className="skill" key={g.name}><h3>{g.name}</h3><Tags items={g.skills.filter(item=>(item as unknown as {homepage?:boolean}).homepage!==false)}/></article>)}{link("skills","View all skills ↗","extra pull")}</section>,about:<> {home&&<>
 <div className="aboutPage">{section(1,n.about,<>
 <div className="columns"><div><Statement text={info.coreNarrative.split(". ")[0]+"."}/><p>{info.heroSubtitle}</p>{link("about",n.moreAbout,"circle pull explore")}</div>
 <div><p>{a.narrativeParagraph1}</p><p>{a.narrativeParagraph2}</p>
 <Fold label={a.pillarsHeading||a.heading}>{a.pillars.map(p=><p key={p.title}><b>{p.title}</b> {p.description}</p>)}</Fold>
 <Fold label={n.domains}><Tags items={d.areasOfInterest}/></Fold></div></div>
 </>)}
 
</div>
</>}
</>,metrics:<div className="bound"><Metrics items={site.telemetry}/></div>,experience:pages.experience&&<> {(home||about)&&section(2,n.experience,site.experience.filter(e=>!home||e.homepage).map(e=><article className="job" key={e.id}>
 <div><small>{e.startDate?e.startDate+" – "+(e.current?"Present":e.endDate):e.period} · {e.location} {e.type}</small>{e.logo&&<img src={e.logo} width={54} alt=""/>}<h3>{e.organization}</h3><b>{e.role}</b><Tags items={e.tags}/></div>
 <div><p>{e.summary}</p><Metrics items={e.outcomes}/>
 {(e.certificates||[]).filter((c:{url?:string})=>c.url).length>0&&<div className="certInlineRow">{(e.certificates||[]).filter((c:{url?:string})=>c.url).map((c:{label?:string,url:string,thumbnail?:string,hoverPreview?:boolean},ci:number)=>{
  const id=docSlug("exp-"+e.id,String(ci)),hasPreview=Boolean(c.hoverPreview!==false&&c.thumbnail);
  return <PortfolioLink key={c.url+ci} href={c.url} target="_blank" rel="noopener noreferrer" className="inlineCertLink" data-doc={hasPreview?id:undefined} data-view={hasPreview?"":undefined}>{c.label||"View certificate"} <ArrowUpRight size={15}/></PortfolioLink>
 })}</div>}
 <Fold label={n.contributions}><small>{e.program}</small>{e.researchAreas.map(r=><p key={r.id}><b>{r.title}</b> {r.description}</p>)}{e.highlights.map(h=><p key={h}>{h}</p>)}<Tags items={e.skills}/><Assets item={e} omitCertificates/></Fold></div></article>))}
 
</>,projects:<> {home&&<section data-anchor="selected" tabIndex={-1} className="work"><div className="kicker">{n.projects}</div>
 {rows(featured)}
 {link("work",n.moreWork+" ("+listing.filter(p=>!featured.some(f=>f.id===p.id)).length+")","extra pull")}</section>}
</>,education:school&&pages.education&&<> {home&&<section className="campus bound"><div className="kicker">{n.education}</div>
 <PortfolioLink href="/education" data-project="degree" onClick={e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();navigate({key:"education"},true)}}}>
 <Photo name="graduation" small/><div><h3>{school.institution}</h3><p>{school.degree}</p><small>{school.location}</small></div><span>{school.period} <ArrowUpRight/></span></PortfolioLink></section>}
</>,contact:pages.contact&&<> <section className="contact" data-anchor="contact" tabIndex={-1}>
 <div className="endWrap">
 <div className="bound">
 {contact?<div className="columns"><div><h1>{site.contact.heading}</h1><p>{d.contactSection?.subheading}</p><div className="contactEmailRow"><PortfolioLink href={gmailComposeUrl}>{c.email}</PortfolioLink><button type="button" className="copy contactCopy" aria-label="Copy email" onClick={copy}>{copied?<><Check/><span>{copied}</span></>:<><Copy/><span>Copy email</span></>}</button></div><p>{c.location} · <IndiaTime/> {site.contact.availability}</p>{c.phone&&<PortfolioLink href={"tel:"+c.phone.replace(/\s/g,"")}>{c.phone}</PortfolioLink>}</div><Submit kind="contact"/></div>:<>
 <div className="closing"><h2><i style={{backgroundImage:"url("+site.contact.avatar.src+")",backgroundPosition:site.contact.avatar.focusX+"% "+site.contact.avatar.focusY+"%",backgroundSize:site.contact.avatar.crop===1?"cover":site.contact.avatar.crop*100+"%"}} role="img" aria-label={site.contact.avatar.alt}/>{site.contact.footer}</h2><ArrowDownLeft/><div>{link("contact",n.contact,"circle pull")}</div></div>
 <div className="reach"><div><PortfolioLink href={gmailComposeUrl}><span className="ink">{c.email}</span></PortfolioLink><button className="copy" aria-label="Copy email" title={copied||"Copy email"} onClick={copy}>{copied?<Check/>:<Copy/>}</button></div>{c.phone&&<PortfolioLink className="pull" href={"tel:"+c.phone.replace(/\s/g,"")}><span className="ink">{c.phone}</span></PortfolioLink>}</div></>}
 </div>
 <footer><div><small>Portfolio</small>© {info.name}</div><div><small>Local time</small><IndiaTime/></div><div><small>Connect</small>{socials}</div></footer>
 </div></section>
</>};
 return <Still.Provider value={off}><main style={{"--overscan":Math.max(6,m.parallax*1.16)+"%","--drift":-m.parallax+"%","--accent":m.accent,"--page":m.background,"--sky":m.heroBackground,"--mx":h.mobileX+"%","--dx":h.desktopX+"%","--my":h.mobileY+"%","--dy":h.desktopY+"%","--ms":h.mobileScale,"--ds":h.desktopScale,"--duration":m.transition+"ms","--reveal":m.reveal+"ms","--hover":m.hover+"ms",zoom:m.typeScale} as React.CSSProperties} className={"studio"+(off?" paused":"")+(contact?" night":"")}>
 {m.greeting&&<Opening/>}<Clock/>{m.cursor&&<Tracker school={home&&!!school&&pages.education} docs={about?previewDocs:home?previewDocs.filter(x=>x.id.startsWith("exp-")):[]} key={home?"home":destination} items={home?featured:work?all:[]}/>}
 {curtain&&<div className="passage" key={curtain}><span>{curtain}</span></div>}
 <Controls home={home} off={off} blocked={!!(panel||cert||curtain)} menu={()=>set("menu")} label={previous==="work"?"Back to Work":"Back Home"} back={back}/>
 {home?<Hero social={<div className="roleLinks">{[{label:"LinkedIn",url:c.linkedin},{label:"GitHub",url:c.github},{label:"Email",url:gmailComposeUrl},...site.extraSocial].map(x=><PortfolioLink key={x.label} className="pull" href={x.url}>{x.label} <span>↗</span></PortfolioLink>)}</div>} name={info.name} time={<IndiaTime/>}>{nav}</Hero>:nav}
 {home&&site.sections.map(x=><React.Fragment key={x.key}>{parts[x.key]}</React.Fragment>)}
 {about&&<Biography paragraphs={[info.coreNarrative,a.narrativeParagraph1,a.narrativeParagraph2]}/>}
 {about&&parts.experience}
 {work&&<section className="archive bound" tabIndex={-1} data-anchor="work">
 <div className="lead"><h1>{site.workHeading}</h1></div>
 <div className="tools"><div>{Object.keys(categories).map(k=><button key={k} aria-pressed={filter===k} onClick={()=>choose(k)}><span className="ink">{k} <sup>{all.filter(categories[k]).length}</sup></span></button>)}</div>
 <div>{["list","grid"].map((k,i)=><button key={k} aria-pressed={grid===!!i} aria-label={k+" view"} onClick={()=>switchTo(k)}><span className="ink">{i?<LayoutGrid/>:<List/>}</span></button>)}</div></div>
 <div className="swap" key={mode}>{grid?<Gallery items={matches} open={p=>navigate({key:"case/"+p.id},true)}/>:<><div className="headings"><small>Project</small><small>Domain</small><small>Focus</small></div>{rows(matches)}</>}</div>
 </section>}
 {about&&<>
{pages.skills&&section(4,n.skills,d.skillGroups.map(g=><article className="skill" key={g.name}><h3>{g.name}</h3><Tags items={g.skills}/></article>))}
 {section(5,n.credentials,<>
 <div className="columns"><div>{pages.education&&site.educationList.length>0&&<div className="photo graduate"><Photo name="graduation"/></div>}</div>
 <div>{pages.education&&site.educationList.map((e,i)=><article key={e.degree}><small>{e.period} · {e.location}</small><h3>{e.institution}</h3><b>{e.degree} {e.specialisation}</b>{i>0&&e.photograph&&<img src={e.photograph} alt={e.institution}/>}<Assets item={e}/><Tags items={e.awards}/>{e.showGrade&&<p>{e.grade}</p>}<p>{e.framing}</p><Fold label="Coursework"><Tags items={e.coursework}/>{e.focusAreas?.map(f=><p key={f.title}><strong>{f.title}.</strong> {f.desc}</p>)}</Fold></article>)}
 {pages.achievements&&site.achievements.map(h=><Fold label={h.title} key={h.id}><small>{h.badge} · {h.year}</small><p>{h.context}</p><p>{h.description}</p><Assets item={h}/>{h.impactMetrics}</Fold>)}</div>
 </div>
 {(pages as Record<string,boolean>).leadership!==false&&((site as Record<string,unknown>).leadership as LeadershipItem[]|undefined)?.length?(
 <div className="leadershipBlock" data-anchor="leadership" tabIndex={-1}>
  <div className="kicker">{(n as Record<string,string>).leadership||"Leadership & Campus Involvement."}</div>
  <div className="leadershipList">
   {((site as Record<string,unknown>).leadership as LeadershipItem[]).map(item=>(
    <article className="leadershipOrg" key={item.id}>
     <div className="leadershipHead">
      <h3>{[item.committee,item.institution].filter(Boolean).join(", ")}</h3>
      {item.duration&&<small className="leadershipPeriod">{item.duration}</small>}
     </div>
     {item.description&&<p className="leadershipDesc">{item.description}</p>}
     {item.positions&&item.positions.length>0&&(
      <div className="leadershipTimeline">
       <span className="timelineLine" aria-hidden="true"/>
       {item.positions.map((pos,pi)=>(
        <div className={"leadershipPos"+(pos.highlighted?" highlighted":"")} key={pos.id||pi}>
         <span className="timelineDot" aria-hidden="true"/>
         <div className="leadershipPosHead">
          <h4>{pos.role}</h4>
          {(pos.startDate||pos.endDate)&&<small className="leadershipPosDates">{[pos.startDate,pos.endDate].filter(Boolean).join("–")}</small>}
         </div>
         {pos.description&&<p className="leadershipPosDesc">{pos.description}</p>}
         {pos.responsibilities&&pos.responsibilities.length>0&&<ul className="leadershipBullets">{pos.responsibilities.map((r,i)=><li key={i}>{r}</li>)}</ul>}
         {pos.outcomesList&&pos.outcomesList.length>0&&<ul className="leadershipBullets">{pos.outcomesList.map((r,i)=><li key={i}>{r}</li>)}</ul>}
         {pos.tags&&pos.tags.length>0&&<Tags items={pos.tags}/>}
         {pos.certificates&&pos.certificates.filter(c=>c.url).length>0&&(
          <div className="certInlineRow">{pos.certificates.filter(c=>c.url).map((c,ci)=>{
           const id=docSlug("lead-"+item.id+"-p"+pi,String(ci)),hasPreview=Boolean(c.hoverPreview!==false&&c.thumbnail);
           return <PortfolioLink key={c.url+ci} href={c.url} target="_blank" rel="noopener noreferrer" className="inlineCertLink" data-doc={hasPreview?id:undefined} data-view={hasPreview?"":undefined}>{c.label||"View certificate"} <ArrowUpRight size={15}/></PortfolioLink>
          })}</div>
         )}
         {pos.photos?.length?<div className="leadershipAssets"><Assets item={pos} omitCertificates/></div>:null}
        </div>
       ))}
      </div>
     )}
     {item.tags&&item.tags.length>0&&<Tags items={item.tags}/>}
     {item.certificates&&item.certificates.filter(c=>c.url).length>0&&(
      <div className="certInlineRow">{item.certificates.filter(c=>c.url).map((c,ci)=>{
       const id=docSlug("lead-"+item.id,String(ci)),hasPreview=Boolean(c.hoverPreview!==false&&c.thumbnail);
       return <PortfolioLink key={c.url+ci} href={c.url} target="_blank" rel="noopener noreferrer" className="inlineCertLink" data-doc={hasPreview?id:undefined} data-view={hasPreview?"":undefined}>{c.label||"View certificate"} <ArrowUpRight size={15}/></PortfolioLink>
      })}</div>
     )}
     {(item.links?.length||item.photos?.length)?<div className="leadershipAssets"><Assets item={item} omitCertificates/></div>:null}
    </article>
   ))}
  </div>
 </div>
 ):null}
 {pages.achievements&&d.certifications.length>0&&<div className="certsSection" id="credentials"><div className="kicker">Certifications</div><div className="certsList">{(d.certifications as CredentialCategory[]).map(g=><article key={g.category}><small>{g.category}</small>{g.items.filter(t=>t.showOnAbout!==false).map((t,ti)=>{
  const docs=(t.documents||[]).filter(doc=>doc?.url);
  if(docs.length>0){
   return <div className="cert certGroup" key={t.name}><span>{t.name}<small>{t.issuer} · {t.year}</small></span><div className="certDocs">{docs.map((doc,di)=>{
    const id=docSlug("cert-"+g.category+"-"+ti,doc.label||String(di)),hasPreview=Boolean(t.hoverPreview!==false&&(doc.thumbnail||t.thumbnail));
    return <PortfolioLink key={doc.url+di} href={doc.url} target="_blank" rel="noopener noreferrer" className="certDocLink" data-doc={hasPreview?id:undefined} data-view={hasPreview?"":undefined}>{doc.label} <ArrowUpRight size={17}/></PortfolioLink>
   })}</div></div>
  }
  const url=primaryDocUrl(t);
  if(url){
   const id=docSlug("cert-"+g.category+"-"+ti,t.name),hasPreview=Boolean(t.hoverPreview!==false&&t.thumbnail);
   return <PortfolioLink key={t.name} href={url} target="_blank" rel="noopener noreferrer" className="cert" data-doc={hasPreview?id:undefined} data-view={hasPreview?"":undefined}><span>{t.name}<small>{t.issuer} · {t.year}</small></span><ArrowUpRight/></PortfolioLink>
  }
  return <button type="button" className="cert certDetailsBtn" key={t.name} onClick={()=>view(t)}><span>{t.name}<small>{t.issuer} · {t.year}</small></span><Plus size={18}/></button>
 })}</article>)}</div></div>}
 </>)}
 
</>}
 {project&&<section tabIndex={-1} className="story bound" data-anchor="case"><Case p={project}/>{link("work",n.workReturn,"extra pull")}</section>}
 {!home&&parts.contact}
 {panel==="menu"&&<Panel label="Navigation" kind="menu" close={()=>set("")}><small>Navigation</small><nav>{link("home")}{menu}</nav><small>Connect</small>{socials}{!system&&<button className="motion-menu" aria-pressed={paused} onClick={()=>pause(!paused)}>{paused?"Resume motion":"Pause motion"}</button>}</Panel>}
 {panel==="resume"&&<Panel label="Résumé" close={()=>set("")}><ResumeDrawer/></Panel>}
 {cert&&<Panel label="Credential" close={()=>view(undefined)}><small>{cert.issuer} · {cert.year}{cert.credentialType?" · "+cert.credentialType:""}</small><h2>{cert.name}</h2>{cert.issueDate&&<p><b>Issued:</b> {cert.issueDate}</p>}<p>{cert.highlight}</p>{cert.credentialId&&<p><b>Credential ID:</b> {cert.credentialId}</p>}<Assets item={cert}/></Panel>}
 </main></Still.Provider>
}






