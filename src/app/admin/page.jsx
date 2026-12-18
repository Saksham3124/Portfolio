import {owner} from '@/server/store'
import Admin from './Admin'
import './admin.css'
export const dynamic='force-dynamic'
export const metadata={title:'Dashboard | Kumar Saksham',robots:{index:false,follow:false}}
export default async function Page(){return <Admin signed={await owner()}/>}
