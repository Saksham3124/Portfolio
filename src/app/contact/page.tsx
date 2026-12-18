import { PortfolioView } from "@/components/PortfolioView"
import { published } from "@/server/store"
import { notFound } from "next/navigation"
export async function generateMetadata(){
 const {seo}=await published()
 return {title:seo["contactTitle"]||"Contact | Kumar Saksham",description:seo["contactDescription"]||seo.description}
}
export default async function Page(){
 const {pages}=await published()
 if(!pages.contact)notFound()
 return <PortfolioView initial="contact"/>
}
