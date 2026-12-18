'use client'
import {useState,useEffect,useMemo} from 'react'
import {Providers} from '@/components/Providers'
import {PortfolioView} from '@/components/PortfolioView'
import {projectData} from '@/lib/project'
export default function Preview({initial}){
 const [draft,set]=useState(initial)
 useEffect(()=>{
 const receive=e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.draft)set(e.data.draft)}
 window.addEventListener('message',receive)
 parent.postMessage('ready',location.origin)
 return ()=>window.removeEventListener('message',receive)
 },[])
 const data=useMemo(()=>projectData(draft,true),[draft])
 return <Providers initialData={data}><PortfolioView/></Providers>
}
