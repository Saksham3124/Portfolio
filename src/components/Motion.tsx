import {useSite} from "./Site";
import React,{useContext,useEffect,useLayoutEffect,useRef,useState} from "react";
import {ArrowDownRight} from "lucide-react";
import {Globe} from "./Kinetics";
import {Still} from "./Studio";
import {Photo} from "./Personal";
import {Project} from "@/data/portfolioData";

let heroEntrancePlayed=false;

export function Opening(){const hello=useSite().hero.words,step=980/Math.max(1,hello.length-2);
 return <div aria-hidden className="curtain">{hello.map((word,i)=><span key={i} lang={["en","hi","fr","es","it","ja","de","ko","en"][i]} style={{animationDelay:(i?850+step*(i-1):0)+"ms",animationDuration:(i===0?850:i===hello.length-1?630:step)+"ms"}}>{word}</span>)}</div>
}
export function Hero({name,children,time,social}:{social:React.ReactNode,time:React.ReactNode,name:string,children:React.ReactNode}){
 const {hero:h,motion:m,personalInfo}=useSite();
 const track=useRef<HTMLDivElement>(null),hero=useRef<HTMLElement>(null);
 const off=useContext(Still);
 const [phase,setPhase]=useState<"idle"|"wait"|"enter"|"done">(()=>(heroEntrancePlayed?"done":"idle"));
 useLayoutEffect(()=>{
  if(off||heroEntrancePlayed){heroEntrancePlayed=true;setPhase("done");return}
  let doneTimer=0,curtainTimer=0,started=false;
  const trigger=()=>{
   if(started)return;
   started=true;
   setPhase("enter");
   doneTimer=window.setTimeout(()=>{heroEntrancePlayed=true;setPhase("done")},1500);
  };
  const root=document.documentElement;
  if(root.hasAttribute("data-opening")){
   setPhase("wait");
   const onAnim=(e:AnimationEvent)=>{if(e.animationName==="curtain")trigger()};
   const mo=new MutationObserver(()=>{if(!root.hasAttribute("data-opening"))trigger()});
   mo.observe(root,{attributes:true,attributeFilter:["data-opening"]});
   window.addEventListener("animationstart",onAnim);
   curtainTimer=window.setTimeout(trigger,2320);
   return ()=>{clearTimeout(doneTimer);clearTimeout(curtainTimer);mo.disconnect();window.removeEventListener("animationstart",onAnim)};
  }
  trigger();
  return ()=>{clearTimeout(doneTimer);clearTimeout(curtainTimer)};
 },[off]);
 useEffect(()=>{
 if(off)return;
 const row=track.current!,box=hero.current!;
 let id=0,previous=0,y=scrollY,last=performance.now(),direction=-1,boost=0,baseSpeed=Math.max(52*1.4,innerWidth*.078)*m.marquee/112.32,speed=-baseSpeed,width=1,active=false;
 const measure=()=>{baseSpeed=Math.max(52*1.4,innerWidth*.078)*m.marquee/112.32;width=Math.max(1,row.firstElementChild!.getBoundingClientRect().width)};
 const observer=new ResizeObserver(measure);observer.observe(row);measure();
 let phase=Number(row.dataset.phase||.105);
 function frame(t:number){
 const dt=previous?Math.min(65,t-previous):0;previous=t;
 const target=direction*(baseSpeed+m.velocity*boost*Math.exp(-(performance.now()-last)/155));
 speed+=(target-speed)*(1-Math.exp(-dt/52));
 if(!document.documentElement.hasAttribute("data-opening")){
 phase=(phase+dt*.001*speed/width+1)%1;
 row.dataset.phase=String(phase);
 row.style.transform="translate3d("+(-phase*width)+"px,0,0)";
 }
 box.style.setProperty("--travel",Math.max(0,y)*.16*m.parallax/5.5+"px");
 id=requestAnimationFrame(frame)
 }
 function scroll(){
 const next=Math.max(0,scrollY),delta=next-y;
 if(Math.abs(delta)<3)return;
 const now=performance.now(),elapsed=now-last;
 direction=-Math.sign(delta);
 boost=Math.min(188,Math.max(boost*Math.exp(-elapsed/155),Math.abs(delta)*63/Math.max(8,Math.min(elapsed,90))));
 last=now;y=next;
 if(!active)speed=direction*baseSpeed
 }
 window.addEventListener("scroll",scroll,{passive:true});
 function update(){
 cancelAnimationFrame(id);previous=0;y=scrollY;
 if(active&&!document.hidden)id=requestAnimationFrame(frame)
 }
 const io=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;update()});
 io.observe(box);document.addEventListener("visibilitychange",update);
 return ()=>{io.disconnect();observer.disconnect();window.removeEventListener("scroll",scroll);document.removeEventListener("visibilitychange",update);cancelAnimationFrame(id)}
 },[off,m]);
 return <section className={"hero"+(phase==="wait"?" heroWait":phase==="enter"?" heroEnter":"")} id="home" data-anchor="home" tabIndex={-1} ref={hero}>
 <div className="heroPlane">
 <img className="subject hoodie" width={1086} height={1448} alt={h.portrait.alt||name} src={h.portrait.src} srcSet={h.portrait.src==="/images/personal/hoodie1086.webp"?"/images/personal/hoodie600.webp 600w, /images/personal/hoodie1086.webp 1086w":undefined} sizes="(max-width:600px) 95vw, 72vh" fetchPriority="high"/>
 {h.showLocation&&<button className="location" aria-label={h.locationLabel+" "+personalInfo.contact.location+", show local time"}><span><b>{h.locationLabel}<br/>{personalInfo.contact.location}</b><b>Local time<br/>{time}</b></span>{h.showGlobe&&<i><Globe/></i>}</button>}
 <div className="role"><ArrowDownRight strokeWidth={1.5}/>{h.description}{social}</div>
 <h1 aria-label={name}><div ref={track} aria-hidden>{[0,1,2].map(i=><span key={i}>{h.marqueeText||name}<b aria-hidden="true"/></span>)}</div></h1>
 </div>{children}</section>
}


export function Cover({p}:{p:Project}){
 const src=p.cover||p.media?.find(x=>x.kind==="image")?.src||p.preview?.views?.[0]?.src||p.preview?.src;
 const payment=p.id==="payment-status-recovery",audit=p.id==="ewaybill-data-reliability";
 return <div className="cover" data-kind={p.id} style={{backgroundColor:p.backgroundColor||undefined}}>
 {p.cover?<img src={p.cover} alt={p.title} loading="eager" decoding="async"/>:audit?<div className="pipeline">
 <header>Reliability report <span>● &nbsp; E-WAY BILL</span></header>
 <strong>{p.metrics[0]?.value}</strong> trusted records
 <div className="flow"><i>Ingest</i>→<i>Validate</i>→<i>Reconcile</i></div>
 <div className="results">{p.metrics.slice(1,4).map(m=><div key={m.label}><b>{m.value}</b>{m.label}</div>)}</div>
 <small>Concept preview</small></div>:payment?<div className="payDemo"><video poster="/payment.png" muted loop playsInline preload="auto" src="/projects/upi.mp4"/></div>:src?<img src={src} alt="" loading="eager" decoding="async"/>:<div className="summaryDemo"><small>{p.category}</small><strong>{p.metrics[0]?.value}</strong><span>{p.metrics[0]?.label}</span><div className="results">{p.metrics.slice(1,3).map(m=><div key={m.label}><b>{m.value}</b>{m.label}</div>)}</div><small>Concept preview</small></div>}
 </div>
}
function syncVideo(v:HTMLVideoElement,on:boolean){
 if(on&&!document.hidden&&!document.querySelector("dialog[open]")&&!document.querySelector(".paused"))v.play().catch(()=>{});
 else v.pause()
}
export function Gallery({items,open}:{items:Project[],open:(p:Project)=>void}){
 const ref=useRef<HTMLDivElement>(null),off=useContext(Still);
 useEffect(()=>{
 const root=ref.current!,videos=Array.from(root.querySelectorAll("video"));
 const visible=new Set<HTMLVideoElement>();
 const sync=()=>videos.forEach(v=>syncVideo(v,!off&&visible.has(v)));
 const io=new IntersectionObserver(entries=>{for(const e of entries){const v=e.target as HTMLVideoElement;if(e.isIntersecting)visible.add(v);else visible.delete(v)}sync()});
 const watch=new MutationObserver(sync);watch.observe(document.querySelector("main")!,{childList:true});
 videos.forEach(v=>io.observe(v));document.addEventListener("visibilitychange",sync);
 return ()=>{io.disconnect();watch.disconnect();document.removeEventListener("visibilitychange",sync);videos.forEach(v=>v.pause())}
 },[off,items]);
 return <div className="collection" ref={ref}>{items.map(p=><button data-view={p.id} key={p.id} onClick={()=>open(p)}><Cover p={p}/><strong>{p.shortTitle||p.title}</strong><small>{p.category}</small></button>)}</div>
}

export interface PreviewDoc{id:string;src:string;alt?:string}

// One tracker for all rows. The pointer, label and artwork have separate time constants.
export function Tracker({items,school,docs=[]}:{items:Project[],school:boolean,docs?:PreviewDoc[]}){
 const ref=useRef<HTMLDivElement>(null);
 const off=useContext(Still);
 useEffect(()=>{
 const root=ref.current!,board=root.querySelector<HTMLElement>(".board")!,dot=root.querySelector<HTMLElement>(".viewDot")!,label=root.querySelector<HTMLElement>(".viewLabel")!;
 const layers=Array.from(board.querySelectorAll<HTMLElement>(".cover"));
 const byId=new Map(layers.map((layer,index)=>[layer.dataset.kind,index]));
 const watch=new MutationObserver(()=>{if(document.querySelector("dialog[open],.passage"))clear();else scroll()});watch.observe(document.querySelector("main")!,{childList:true});const desktop=matchMedia("(hover:hover) and (pointer:fine) and (min-width:901px)");
 let offset=0,targetX=0,targetY=0,x=0,y=0,cx=0,cy=0,lx=0,ly=0,half=0,halfH=0,last=0,raf=0,hit=0,current=-1,shown=false;
 const resize=()=>{half=board.offsetWidth*.5;halfH=board.offsetHeight*.5||half};
 const ro=new ResizeObserver(resize);ro.observe(board);resize();
 function position(el:HTMLElement,x:number,y:number){el.style.transform="translate3d("+x+"px,"+y+"px,0)"}
 function tick(t:number){
 raf=0;const dt=Math.max(1,Math.min(t-last,48));last=t;
 const follow=(a:number,b:number,tau:number)=>off?b:a+(b-a)*(1-Math.exp(-dt/tau));
 cx=follow(cx,targetX,15);cy=follow(cy,targetY,15);
 lx=follow(lx,targetX,21);ly=follow(ly,targetY,21);
 const pad=12,minX=half+pad,maxX=Math.max(minX,innerWidth-half-pad),minY=halfH+pad,maxY=Math.max(minY,innerHeight-halfH-pad);
 const bx=Math.min(maxX,Math.max(minX,targetX+offset)),by=Math.min(maxY,Math.max(minY,targetY));
 x=follow(x,bx,43);y=follow(y,by,43);
 position(board,x,y);position(dot,cx,cy);position(label,lx,ly);
 if(shown&&Math.abs(x-bx)+Math.abs(y-by)+Math.abs(lx-targetX)+Math.abs(ly-targetY)>.1)raf=requestAnimationFrame(tick)
 }
 function media(){layers.forEach((l,i)=>{const video=l.querySelector("video");if(video)syncVideo(video,i===current&&shown&&!off)})}
 function clear(){
 if(!shown)return;
 shown=false;root.classList.remove("show");document.documentElement.removeAttribute("data-looking");cancelAnimationFrame(raf);raf=0;media()
 }
 function inspect(target:Element|null){
 if(!desktop.matches||document.hidden||document.querySelector("dialog[open],.passage")||!target||target.closest("dialog,.passage"))return clear();
 const docRow=target.closest<HTMLElement>("[data-doc]"),projRow=target.closest<HTMLElement>("[data-project]");
 const kind=docRow?.dataset.doc||projRow?.dataset.project,i=kind?(byId.get(kind)??-1):-1;
 const isDoc=Boolean(docRow?.dataset.doc&&i>=0),isDegree=!docRow&&projRow?.dataset.project==="degree";
 if(i<0&&!target.closest("[data-view]")){if(shown)clear();return}
 const entered=!shown;
 if(isDegree){
 const gap=half*.8+54;
 if(!offset||targetX<gap+half*.76)offset=gap;
 if(targetX>innerWidth-gap-half*.76)offset=-gap;
 }else offset=0;
 if(entered){
 resize();
 shown=true;cx=lx=targetX;cy=ly=targetY;
 const pad=12,minX=half+pad,maxX=Math.max(minX,innerWidth-half-pad),minY=halfH+pad,maxY=Math.max(minY,innerHeight-halfH-pad);
 x=Math.max(minX,Math.min(maxX,targetX+offset));y=Math.max(minY,Math.min(maxY,targetY));
 position(board,x,y);position(dot,cx,cy);position(label,lx,ly);last=performance.now();
 document.documentElement.dataset.looking="true";root.classList.add("show")
 }
 if(i!==current||entered){
 const previous=current;current=i;
 root.classList.toggle("withArt",i>=0);root.classList.toggle("academic",isDegree);root.classList.toggle("docPreview",isDoc);
 layers.forEach((l,k)=>{
 l.classList.toggle("current",k===i);
 l.style.zIndex=k===i?"2":k===previous?"1":"0";
 l.style.setProperty("--from",i>previous?"15%":"-15%");
 });
 media()
 }
 if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function focus(e:FocusEvent){
 const el=e.target as HTMLElement;
 if(el.dataset?.project!=="degree"||!el.matches(":focus-visible"))return;
 const r=el.getBoundingClientRect();targetX=r.right-60;targetY=r.top+r.height/2;inspect(el)
 }
 function blur(e:FocusEvent){if((e.target as HTMLElement).dataset?.project==="degree")clear()}
 document.addEventListener("focusin",focus);document.addEventListener("focusout",blur);
 function move(e:PointerEvent){if(e.pointerType!=="mouse")return clear();targetX=e.clientX;targetY=e.clientY;inspect(e.target as Element)}
 function scroll(){if(!desktop.matches||hit||(!shown&&!targetX&&!targetY))return;hit=requestAnimationFrame(()=>{hit=0;inspect(document.elementFromPoint(targetX,targetY))})}
 let warmed=false;
 const warm=()=>{
  if(warmed)return;warmed=true;
  board.querySelectorAll("img").forEach(im=>{if(im.complete)im.decode().catch(()=>{});else im.addEventListener("load",()=>im.decode().catch(()=>{}),{once:true})});
  const poster=new Image();poster.src="/payment.png";
  board.querySelectorAll("video").forEach(v=>{if(v.readyState<2)v.load()});
 };
 const preloadTimer=desktop.matches?window.setTimeout(warm,160):0;
 const approach=desktop.matches?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))warm()},{rootMargin:"650px 0px"}):null;
 if(approach)document.querySelectorAll(".certsList,.job,.leadershipBlock").forEach(el=>approach.observe(el));
 window.addEventListener("pointermove",move);window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("blur",clear);document.documentElement.addEventListener("pointerleave",clear);document.addEventListener("visibilitychange",clear);window.addEventListener("pointerdown",clear);
 return ()=>{document.removeEventListener("focusin",focus);document.removeEventListener("focusout",blur);clear();watch.disconnect();ro.disconnect();approach?.disconnect();clearTimeout(preloadTimer);cancelAnimationFrame(hit);window.removeEventListener("pointermove",move);window.removeEventListener("scroll",scroll);window.removeEventListener("blur",clear);document.documentElement.removeEventListener("pointerleave",clear);document.removeEventListener("visibilitychange",clear);window.removeEventListener("pointerdown",clear)}
 },[items,off,school,docs]);
 return <div ref={ref} className="tracking" aria-hidden><div className="board"><div>{items.map(p=><Cover key={p.id} p={p}/>)}{school&&<div className="cover" data-kind="degree"><Photo name="graduation" small/></div>}{docs.map(d=><div className="cover docCover" key={d.id} data-kind={d.id}><img src={d.src} alt={d.alt||""} loading="eager" decoding="async"/></div>)}</div></div><div className="viewDot"><i/></div><div className="viewLabel"><span>View</span></div></div>
}

