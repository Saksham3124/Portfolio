import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["experienceTitle"]||"Experience | Kumar Saksham",description:seo["experienceDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.experience)notFound()
 return <PortfolioView initial="experience"/>
}
