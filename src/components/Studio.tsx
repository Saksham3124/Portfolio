import React,{useState,useEffect,useRef,createContext,useContext} from "react";
import {animate,useMotionValue,useInView} from "framer-motion";
import {ChevronLeft,ChevronRight,X} from "lucide-react";
import type {Project} from "@/data/portfolioData";
import {PropFlowMockPreview,AppExplorerMockPreview} from "./Projects";
export const Still=createContext(false);
export function Panel({children,close,label,kind=""}:{children:React.ReactNode,close:()=>void,label:string,kind?:string}){
 const ref=useRef<HTMLDialogElement>(null),progress=useMotionValue(0),off=useContext(Still);
 const exiting=useRef(false),onClose=useRef(close);
 onClose.current=close;
 useEffect(()=>{
 const d=ref.current!,trigger=document.activeElement as HTMLElement;
 const render=(n:number)=>d.style.setProperty("--open",String(n));
 const unsubscribe=progress.on("change",render);
 exiting.current=false;
 progress.set(0);render(0);d.showModal();d.querySelector("button")?.focus({preventScroll:true});
 if(off)progress.set(1);
 else animate(progress,1,{duration:.42,ease:[.22,.75,.2,1]});
 return ()=>{unsubscribe();progress.stop();d.close();
 if(document.querySelector(".passage"))return;
 const fallback=document.querySelector<HTMLElement>(".burger[aria-hidden=false], .topnav .mini");
 const target=trigger?.isConnected && trigger!==document.body ? trigger : fallback;
 target?.focus({preventScroll:true});
 if(document.activeElement===document.body)document.querySelector<HTMLElement>(".burger[aria-hidden=false]")?.focus({preventScroll:true})
 }
 },[off,progress]);
 function dismiss(){
 if(exiting.current)return;
 exiting.current=true;
 const finish=()=>onClose.current();
 if(off||progress.get()===0)return finish();
 animate(progress,0,{duration:.34*Math.sqrt(progress.get()),ease:[.46,0,.65,.42],onComplete:finish})
 }
 function contain(e:React.KeyboardEvent<HTMLDialogElement>){
 if(e.key!=="Tab")return;
 const focusable=Array.from(e.currentTarget.querySelectorAll<HTMLElement>("button:enabled,a[href],input:enabled,select:enabled,textarea:enabled"));
 const first=focusable[0],last=focusable[focusable.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
 return <dialog onKeyDown={contain} tabIndex={-1} className={"sheet "+kind} aria-label={label} ref={ref} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===ref.current)dismiss()}}>
 <div className="surface"><div className="paper"><button aria-label="Close" className="dismiss" onClick={dismiss}><X/></button>{children}</div></div></dialog>
}

export function useGallery(){
 const off=useContext(Still);
 useEffect(()=>{
 if(off)return;
 const id=setInterval(()=>{if(!document.hidden&&!document.querySelector(".frames:is(:hover,:focus-within,:active),dialog[open]:not(.story)"))window.dispatchEvent(new Event("advance"))},5500);
 return ()=>clearInterval(id)
 },[off])
}
function Clip({src,poster,play}:{src:string,poster?:string,play:boolean}){
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
 const v=ref.current!;
 function sync(){if(play&&!document.hidden&&(!document.querySelector("dialog[open]")||v.closest("dialog[open]")))v.play().catch(()=>{});else v.pause()}
 const observer=new MutationObserver(sync);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["open"]});sync();document.addEventListener("visibilitychange",sync);return ()=>{observer.disconnect();v.pause();document.removeEventListener("visibilitychange",sync)}
 },[play,src]);
 return <video muted loop playsInline preload="none" ref={ref} poster={poster} src={src}/>
}

export function Frames({p,interactive=false}:{p:Project,interactive?:boolean}){
 const off=useContext(Still),ref=useRef<HTMLDivElement>(null),visible=useInView(ref),start=useRef(0);
 const [slide,set]=useState(0);
 const media=p.preview,views=p.id==="propflow"?[{id:"portal",label:"Live portal",src:p.cover||"/projects/propflow.png",alt:"PropFlow proposal portal"},...media?.views||[]]:media?.views||[],n=views.length,index=slide%Math.max(1,n);
 const pay=media?.src==="/Payment%20Status%20Recovery%20Walkthrough.gif";
 useEffect(()=>{
 if(!visible||off||n<2)return;
 const advance=()=>{if(!ref.current?.closest("[inert]"))set(s=>(s+1)%n)};
 window.addEventListener("advance",advance);return ()=>window.removeEventListener("advance",advance)
 },[n,visible,off]);
 if(!media||media.type==="none")return p.cover?<div className="frames"><img src={p.cover} alt={p.title}/></div>:null;
 const step=(delta:number)=>set(i=>(i+n+delta)%n);
 return <div ref={ref} className="frames" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{if(!n||!interactive)return;const delta=start.current-e.changedTouches[0].clientX;if(Math.abs(delta)>44)step(Math.sign(delta))}}>
 <div className="stage">
 {pay||media.type==="video"?<Clip play={visible&&!off} src={pay?"/projects/upi.mp4":media.src!} poster={pay?"/payment.png":undefined}/>:n?views.map((v,i)=><div className="slide" key={v.id} aria-hidden={i!==index}>{v.src?<img loading="eager" src={v.src} alt={v.alt||v.label}/>:p.id==="propflow"?<PropFlowMockPreview viewId={v.id}/>:p.id==="composio-app-research"?<AppExplorerMockPreview viewId={v.id}/>:v.description}</div>):media.src&&<img loading="eager" src={media.src} alt={media.alt||p.title}/>}
 </div>
 {interactive&&n>1&&<div className="slides"><button aria-label="Previous slide" onClick={()=>step(-1)}><ChevronLeft/></button>{views.map((v,i)=><button key={v.id} aria-label={v.label} aria-pressed={index===i} onClick={()=>set(i)}><i/></button>)}<button aria-label="Next slide" onClick={()=>step(1)}><ChevronRight/></button><span>{views[index].label}</span></div>}
 </div>
}



