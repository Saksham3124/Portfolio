import {useSite} from "./Site";
import React,{useEffect,useRef,useContext} from "react";
import {Still} from "./Studio";

export function Globe(){
 const seconds=useSite().motion.globe;const ref=useRef<SVGSVGElement>(null),off=useContext(Still);
 useEffect(()=>{
 const svg=ref.current!,lines=Array.from(svg.querySelectorAll("path[data-meridian]"));
 let t=0,last=0,rate=1,id=0,visible=false;
 function draw(now:number){
 const dt=last?Math.min(60,now-last):0;last=now;
 rate+=((svg.closest(":hover.location,:focus.location,.orb:hover")?1.55:1)-rate)*(1-Math.exp(-dt/160));
 t+=dt*rate*Math.PI/(500*seconds);
 lines.forEach((line,i)=>{
 // Project the visible half of each meridian onto the tilted sphere.
 const angle=(t+i*Math.PI/4)%Math.PI-Math.PI/2;
 const rx=46*Math.sin(angle);
 line.setAttribute("d","M50 4 A"+Math.max(.01,Math.abs(rx))+" 46 0 0 "+(rx>0?1:0)+" 50 96")
 });
 if(visible&&!off&&!document.hidden)id=requestAnimationFrame(draw)
 }
 function sync(){cancelAnimationFrame(id);last=0;draw(0)}
 const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});watch.observe(svg);
 document.addEventListener("visibilitychange",sync);sync();
 return ()=>{watch.disconnect();cancelAnimationFrame(id);document.removeEventListener("visibilitychange",sync)}
 },[off,seconds]);
 return <svg ref={ref} aria-hidden viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
 <circle cx="50" cy="50" r="46"/>
 <g transform="rotate(23 50 50)">
 <path d="M4 50H96M10.16 27H89.84M10.16 73H89.84"/>
 {[0,1,2,3].map(i=><path key={i} data-meridian=""/>)}</g></svg>
}

// Scroll offsets are read once per layout change. The footer mask and controls share one progress value.
export function useEdge(off:boolean,page:string){
 useEffect(()=>{
 const root=document.querySelector<HTMLElement>(".studio:not(.night) .contact");if(!root||off)return;
 let top=0,span=1,raf=0,active=false;
 function paint(){
 raf=0;
 const p=Math.min(1,Math.max(0,(scrollY+innerHeight-top)/span));
 root!.style.setProperty("--remaining",String(1-p));
 root!.style.setProperty("--bend",String(Math.sin(Math.PI*p)));
 root!.style.setProperty("--under",-(1-p)*span*.46+"px")
 }
 function measure(){top=root!.getBoundingClientRect().top+scrollY;span=Math.min(innerHeight,root!.offsetHeight);paint()}
 function scroll(){if(active&&!raf)raf=requestAnimationFrame(paint)}
 const ro=new ResizeObserver(measure);ro.observe(document.body);ro.observe(root);
 const io=new IntersectionObserver(([e])=>{active=e.isIntersecting;measure()},{rootMargin:"100px"});io.observe(root);
 window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("resize",measure);measure();
 return ()=>{ro.disconnect();io.disconnect();cancelAnimationFrame(raf);window.removeEventListener("scroll",scroll);window.removeEventListener("resize",measure);for(const k of ["--remaining","--bend","--under"])root.style.removeProperty(k)}
 },[off,page])
}

const selector=".pull,.burger,.topnav a,.links a,.message button,.extra,.reach>div,.location i,.orb,.tools button";
type Target={el:HTMLElement,x:number,y:number,vx:number,vy:number,tx:number,ty:number,large:boolean};
export function useMagnets(off:boolean,page:string){
 const strength=useSite().motion.magnet;
 useEffect(()=>{
 if(off||!matchMedia("(hover:hover) and (pointer:fine)").matches)return;
 let x=-1000,y=-1000,last=0,raf=0,dirty=false;
 const nearby=new Set<HTMLElement>(),moving=new Map<HTMLElement,Target>();
 function queue(){dirty=true;if(!raf)raf=requestAnimationFrame(frame)}
 const io=new IntersectionObserver(entries=>{for(const e of entries){const el=e.target as HTMLElement;if(e.isIntersecting)nearby.add(el);else nearby.delete(el)}queue()},{rootMargin:"190px"});
 function attach(){document.querySelectorAll(selector).forEach(el=>io.observe(el))}
 attach();
 const mo=new MutationObserver(records=>{
 for(const record of records)for(const node of Array.from(record.removedNodes))if(node instanceof HTMLElement){
 for(const el of [node,...Array.from(node.querySelectorAll<HTMLElement>(selector))]){io.unobserve(el);nearby.delete(el);moving.delete(el)}
 }
 if(records.some(r=>Array.from(r.addedNodes).some(n=>n instanceof HTMLElement))){attach();queue()}
 });
 mo.observe(document.querySelector("main")!,{subtree:true,childList:true});
 function frame(t:number){
 raf=0;const dt=Math.min(.032,(t-last)/1000||.016);last=t;
 if(dirty){
 dirty=false;
 const modal=document.querySelector("dialog[open]");
 for(const a of Array.from(moving.values()))a.tx=a.ty=0;
 for(const el of Array.from(nearby)){
 if((modal&&!modal.contains(el))||el.getAttribute("aria-hidden")==="true")continue;
 const r=el.getBoundingClientRect(),a=moving.get(el);
 const anchored=el.matches(".closing .circle");
 const dx=x-(r.left+r.width/2-(anchored?0:a?.x||0)),dy=y-(r.top+r.height/2-(anchored?0:a?.y||0));
 const large=el.matches(".circle,.orb"),medium=el.matches(".burger,.extra,.send");
 const margin=large?73:medium?38:19;
 const distance=Math.hypot(dx/(r.width/2+margin),dy/(r.height/2+margin));
 if(distance>=1||!r.width)continue;
 const scale=strength*(large ? .44 : medium ? .28 : .16)*Math.min(1,(1-distance)*3);
 const item=a||{el,x:0,y:0,vx:0,vy:0,tx:0,ty:0,large};
 item.tx=dx*scale;item.ty=dy*scale;moving.set(el,item)
 }
 }
 for(const [el,a] of Array.from(moving)){
 const on=!!(a.tx||a.ty),k=on?42:13,damping=on?1:.69;
 const steps=Math.ceil(dt/.006),h=dt/steps;
 for(let n=0;n<steps;n++){
 a.vx+=((a.tx-a.x)*k*k-2*damping*k*a.vx)*h;
 a.vy+=((a.ty-a.y)*k*k-2*damping*k*a.vy)*h;
 a.x+=a.vx*h;a.y+=a.vy*h
 }
 const settled=Math.abs(a.x-a.tx)+Math.abs(a.y-a.ty)+.03*(Math.abs(a.vx)+Math.abs(a.vy))<.035;
 if(el.matches(".closing .circle"))el.style.setProperty("--magnet",a.x+"px "+a.y+"px");
 else el.style.translate=a.x+"px "+a.y+"px";
 el.style.setProperty("--inner",a.x*.27+"px "+a.y*.27+"px");
 el.classList.toggle("drawn",on);
 if(settled&&!on){el.style.removeProperty("translate");el.style.removeProperty("--inner");el.style.removeProperty("--magnet");moving.delete(el)}
 else if(!settled&&!raf)raf=requestAnimationFrame(frame)
 }
 }
 function move(e:PointerEvent){if(e.pointerType==="mouse"){x=e.clientX;y=e.clientY;queue()}}
 function clear(){x=y=-1000;queue()}
 window.addEventListener("pointermove",move);window.addEventListener("scroll",queue,{passive:true});window.addEventListener("blur",clear);document.documentElement.addEventListener("pointerleave",clear);
 return ()=>{io.disconnect();mo.disconnect();cancelAnimationFrame(raf);window.removeEventListener("pointermove",move);window.removeEventListener("scroll",queue);window.removeEventListener("blur",clear);document.documentElement.removeEventListener("pointerleave",clear);moving.forEach(({el})=>{el.style.removeProperty("translate");el.style.removeProperty("--inner");el.style.removeProperty("--magnet");el.classList.remove("drawn")})}
 },[off,page,strength])
}
