import {sql,owner,published,ensureSchema} from '@/server/store'
export const dynamic='force-dynamic'
export async function GET(req){
 const u=new URL(req.url),id=u.searchParams.get('id'),download=u.searchParams.get('download')==='1',missing=new Response(null,{status:404})
 if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))return missing
 let rows=[],admin=false
 try{
  await ensureSchema()
  const [res,isAdmin]=await Promise.all([sql('select name,mime,bytes,private,active,category from folio.file where id=$1 and not deleted',[id]),owner()])
  rows=res.rows;admin=isAdmin
 }catch{return missing}
 const f=rows[0]
 if(!f)return missing
 const isPrivateResume=f.private||(f.category==='resume'&&!f.active)
 if(isPrivateResume&&!admin)return missing
 if(!isPrivateResume&&!admin&&!f.active&&!JSON.stringify(await published()).includes('/api/files?id='+id))return missing
 const n=f.bytes.length,h={'Content-Type':f.mime,'Cache-Control':(f.private||f.category==='resume')?'private,no-store':'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'self'"}
 if(download)h['Content-Disposition']='attachment; filename="'+String(f.name||'document').replace(/[^a-zA-Z0-9._-]+/g,'_')+'"'
 const range=req.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/)
 if(range){
 const start=Number(range[1]),end=Math.min(n-1,Number(range[2]||n-1))
 if(start>end)return new Response(null,{status:416})
 return new Response(f.bytes.subarray(start,end+1),{status:206,headers:{...h,'Content-Range':'bytes '+start+'-'+end+'/'+n}})
 }
 return new Response(f.bytes,{headers:h})
}
