import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["educationTitle"]||"Credentials | Kumar Saksham",description:seo["educationDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.education)notFound()
 return <PortfolioView initial="education"/>
}
