import {published} from '@/server/store'
export const dynamic='force-dynamic'
export async function GET(){return Response.json(await published())}
