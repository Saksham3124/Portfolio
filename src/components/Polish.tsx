import {useSite} from "./Site";
import React,{useEffect} from "react";
import {animate} from "framer-motion";
export function Count({duration=0,value,fixed=false,start=0,metric=false}:{duration?:number,value:string,fixed?:boolean,start?:number,metric?:boolean}){
 if(!metric||fixed)return <span>{value}</span>
 return <span className="roll" data-duration={duration} data-start={start}><span>{value}</span><span aria-hidden="true">{value}</span></span>
}
function watchNumbers(counter:number){
 const played=new Set<Element>(),running=new Map<Element,()=>void>();
 const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
 const el=entry.target as HTMLElement;
 if(!entry.isIntersecting){
 if(entry.boundingClientRect.top>=innerHeight){played.delete(el)}
 running.get(el)?.();running.delete(el);continue
 }
 if(entry.intersectionRatio<.33||played.has(el))continue;
 played.add(el);
 const output=el.lastElementChild!,value=el.firstElementChild!.textContent!;
 const match=value.match(/[\d,]+(?:\.\d+)?/);
 if(!match)continue;
 const number=match[0],end=Number(number.replaceAll(",","")),start=Number(el.dataset.start);
 const decimals=number.split(".")[1]?.length||0;
 const fmt=new Intl.NumberFormat("en-US",{minimumFractionDigits:decimals,maximumFractionDigits:decimals,useGrouping:number.includes(",")});
 const render=(n:number)=>{const next=value.replace(number,fmt.format(n));if(output.textContent!==next)output.textContent=next};
 const siblings=Array.from(el.closest(".numbers")!.querySelectorAll(".roll"));
 render(start);
 const control=animate(start,end,{duration:(Number(el.dataset.duration)||counter)/1000,delay:siblings.indexOf(el)*.07,ease:[.18,.74,.26,1],onUpdate:render,onComplete:()=>{output.textContent=value;running.delete(el)}});
 running.set(el,()=>{control.stop();output.textContent=value})
 }
 },{threshold:[0,.33]});
 document.querySelectorAll(".roll").forEach(el=>observer.observe(el));
 // Jumping from below the metrics to the top can skip all their intersection boundaries.
 const hero=document.querySelector(".hero");
 const fresh=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)played.clear()},{threshold:.5});
 if(hero)fresh.observe(hero);
 return ()=>{fresh.disconnect();observer.disconnect();running.forEach(stop=>stop())}
}

export function useReveals(off:boolean,page:string){
 const {counter,stagger}=useSite().motion;
 useEffect(()=>{
 if(off)return;
 const stopNumbers=watchNumbers(counter);
 const active=new Map<HTMLElement,()=>void>();
 let y=scrollY,sign=1,last=performance.now(),fast=0;
 function direction(){if(Math.abs(scrollY-y)>2){const now=performance.now();if(Math.abs(scrollY-y)>Math.max(64,Math.min(70,now-last)*3)){fast=now+120;active.forEach((_,el)=>{if(el.matches(".numbers>div"))el.classList.remove("enter")})}last=now;sign=scrollY>y?1:-1;y=scrollY}}
 window.addEventListener("scroll",direction,{passive:true});
 const reset=new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting){
 const el=entry.target as HTMLElement;
 active.get(el)?.();active.delete(el)
 }
 },{rootMargin:"170px 0px"});
 const start=new IntersectionObserver(entries=>{
 direction();
 let index=0;
 for(const entry of entries.sort((a,b)=>sign*(a.boundingClientRect.top-b.boundingClientRect.top))){
 const el=entry.target as HTMLElement;
 if(!entry.isIntersecting||active.has(el))continue;
 const delay=Math.min(index++,3)*stagger;
 el.style.setProperty("--delay",delay+"ms");
 el.style.setProperty("--rise",sign*30+"px");
 if((performance.now()>fast||!el.matches(".numbers>div"))&&!el.matches(".rowLink:hover,:focus-visible"))el.classList.add("enter");
 const cleanup:Array<()=>void>=[];
 if(el.matches(".rowLink")){
 const finish=()=>el.classList.remove("enter");
 el.addEventListener("pointerenter",finish,{once:true});
 cleanup.push(()=>el.removeEventListener("pointerenter",finish))
 }
 active.set(el,()=>{cleanup.forEach(stop=>stop());el.classList.remove("enter")})
 }
 },{rootMargin:"40px 0px"});
 document.querySelectorAll(".photo,.lead h1,.bio p,.traits article,.journey p,.statement,.aboutPage .columns>div>p,.numbers>div,.job>div:first-child,.job>div>p,.rowLink,.skill,[data-anchor=education] article:not(:has(.cert)),.cert,.leadershipOrg,.leadershipTimeline,.leadershipPos,.message,.kicker,.contact h1").forEach(el=>{reset.observe(el);start.observe(el)});
 return ()=>{stopNumbers();window.removeEventListener("scroll",direction);start.disconnect();reset.disconnect();active.forEach(stop=>stop())}
 },[off,page,counter,stagger])
}
