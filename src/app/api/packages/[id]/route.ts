import { getPackage } from '@/lib/data';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){try{const p=await getPackage((await params).id);return p?Response.json(p):Response.json({error:'Unknown package.'},{status:404});}catch{return Response.json({error:'Package unavailable.'},{status:503});}}
