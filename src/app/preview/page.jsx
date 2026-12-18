import {owner,sql} from '@/server/store'
import {notFound} from 'next/navigation'
import Preview from './Preview'
export const dynamic='force-dynamic'
export const metadata={robots:{index:false,follow:false}}
export default async function Page(){
 if(!await owner())notFound()
 return <Preview initial={(await sql('select draft from folio.site where id=1')).rows[0].draft}/>
}
