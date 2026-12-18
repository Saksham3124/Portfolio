import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["workTitle"]||"Projects | Kumar Saksham",description:seo["workDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.work)notFound()
 return <PortfolioView initial="work"/>
}
