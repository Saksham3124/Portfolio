import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["aboutTitle"]||"About | Kumar Saksham",description:seo["aboutDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.about)notFound()
 return <PortfolioView initial="about"/>
}
