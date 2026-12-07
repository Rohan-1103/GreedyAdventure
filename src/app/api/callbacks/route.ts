import { submit } from '@/lib/submission-route';
export async function POST(request:Request){return submit(request,'callback');}
