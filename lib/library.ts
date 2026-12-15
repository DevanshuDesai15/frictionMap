import {processes, type Guide} from './processes';
import terms from './library-demo.json';
import {sourceReviewDate} from './sourced-content';

export async function library(): Promise<Guide[]> {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url || !key) return processes.map((p,i)=>({...p,terms:terms[i],reviewed:sourceReviewDate}));
 const response=await fetch(url+'/rest/v1/process_library?select=id,content&published=eq.true&order=position.asc,id.asc',{
  headers:{apikey:key},cache:'no-store',signal:AbortSignal.timeout(8000)
 });
 if(!response.ok) throw new Error('Guide library unavailable');
 const rows:{id:string;content:Guide}[]=await response.json();
 return rows.map(({content,id})=>({...content,id}));
}
