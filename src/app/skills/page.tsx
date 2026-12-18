import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["skillsTitle"]||"Skills | Kumar Saksham",description:seo["skillsDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.skills)notFound()
 return <PortfolioView initial="skills"/>
}
