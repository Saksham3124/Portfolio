import {useSite} from "./Site";
import React,{useEffect,useRef,useState} from "react";
import {ArrowLeft,ArrowUp} from "lucide-react";

const images={
 navy:[560,1152,"Kumar Saksham in a navy jacket outside a historic building"],
 presentation:[640,1440,"Presenting a delivery orchestration solution"],
 graduation:[480,1086,"Kumar Saksham holding his degree folder at BIT Mesra"]
} as const;
export function Photo({name,small=false}:{name:keyof typeof images,small?:boolean}){
 const d=useSite(),pic=d.bio[name==="navy"?"portrait":name],src=name==="graduation"&&d.educationList[0]?.photograph||pic.src;
 const [lo,hi,alt]=images[name],base="/images/personal/"+name;
 return <img width={hi} height={name==="presentation"?1080:hi*4/3} src={src} style={{objectPosition:pic.focusX+"% "+pic.focusY+"%",scale:pic.crop,transformOrigin:pic.focusX+"% "+pic.focusY+"%"}} title={pic.caption} srcSet={src===base+hi+".webp"?base+lo+".webp "+lo+"w, "+base+hi+".webp "+hi+"w":undefined} sizes={small?"(max-width:900px) 90px, 340px":"(max-width:900px) 88vw, 37vw"} loading="eager" alt={pic.alt||alt}/>
}

// Apply punctuation to public copy only. Keep stored records, identifiers and links intact.
export function displayCopy<T>(source:T):T{
 return JSON.parse(JSON.stringify(source),(key,value)=>{
 if(typeof value!=="string"||!value.includes("\u2014")||/(url|src|id|href|path|email|slug)$/i.test(key))return value;
 return value.split(/(https?:\/\/\S+)/g).map(part=>part.startsWith("http")?part:part
 .replace(/\s*\u2014\s*([^\u2014.]+?)\s*\u2014\s*/g," ($1) ")
 .replace(/\s*\u2014\s*(?=[A-Z][a-z]+\s+(?:is|was|has|will|can)\b)/g,". ")
 .replace(/\s*\u2014\s*/g,", ")).join("")
 })
}

export function Controls({home,off,blocked,menu,back,label}:{home:boolean,off:boolean,blocked:boolean,menu:()=>void,back:()=>void,label:string}){
 const show=useSite().motion.backToTop;const ring=useRef<SVGCircleElement>(null);
 const [away,setAway]=useState(false),[deep,setDeep]=useState(false);
 useEffect(()=>{
 const nav=document.querySelector<HTMLElement>(".topnav")!,hero=document.querySelector(".hero");
 let boundary=0,limit=0,threshold=0,out=false,down=false;
 function sync(){
 const y=Math.max(0,scrollY);
 if(out?y<boundary-5:y>=boundary+1)setAway(out=!out);
 const next=limit>threshold&&y>=threshold;
 if(next!==down)setDeep(down=next);
 if(ring.current)ring.current.style.strokeDashoffset=String(100*(1-Math.min(1,y/Math.max(1,limit))))
 }
 function measure(){
 boundary=nav.offsetTop+nav.offsetHeight;
 limit=document.documentElement.scrollHeight-innerHeight;
 threshold=hero?hero.clientHeight:Math.max(boundary,Math.min(innerHeight*.55,limit*.6));
 sync()
 }
 setAway(false);setDeep(false);
 const ro=new ResizeObserver(measure);ro.observe(document.body);ro.observe(nav);if(hero)ro.observe(hero);
 window.addEventListener("resize",measure);window.addEventListener("scroll",sync,{passive:true});measure();
 return ()=>{ro.disconnect();window.removeEventListener("resize",measure);window.removeEventListener("scroll",sync)}
 },[home,label]);
 return <div className="controls" hidden={blocked}>
 <button className="burger pull" aria-label="Open navigation" aria-hidden={!away} tabIndex={away?0:-1} onClick={menu}><i/><i/></button>
 {!home&&<button className="floatBack pull" aria-hidden={!away} tabIndex={away?0:-1} aria-label={label} title={label} onClick={back}><ArrowLeft strokeWidth={1.5}/></button>}
 <button hidden={!show} className="toTop pull" aria-label="Back to top" aria-hidden={!deep} tabIndex={deep?0:-1} onClick={()=>{document.querySelector<HTMLElement>(".identity a")?.focus({preventScroll:true});window.scrollTo({top:0,behavior:off?"instant":"smooth"})}}>
 <svg aria-hidden className="meter" viewBox="0 0 54 54"><circle ref={ring} cx="27" cy="27" r="25" fill="none" stroke="#6783ff" strokeWidth="2.5" pathLength="100" strokeDasharray="100"/></svg><ArrowUp strokeWidth={1.6}/>
 </button></div>
}


