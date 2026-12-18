import {PortfolioView} from '@/components/PortfolioView'
import {published} from '@/server/store'
import {notFound} from 'next/navigation'
async function lookup(slug){
 const site=await published()
 const p=site.projects.find(x=>x.id===slug)
 if(!p)notFound()
 return p
}
export async function generateMetadata({params}){
 const p=await lookup(params.slug)
 return {title:(p.shortTitle||p.title)+" | Kumar Saksham",description:p.tagline||p.description,openGraph:{title:p.title,description:p.tagline,images:p.cover?[p.cover]:[]}}
}
export default async function Page({params}){
 const p=await lookup(params.slug)
 return <PortfolioView initial={'case/'+p.id}/>
}
