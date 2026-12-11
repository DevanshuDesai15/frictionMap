import ProcessGuide from '@/components/process-guide';
import { getProcess } from '@/lib/processes';
export default async function ExplorePage({searchParams}:{searchParams:Promise<{process?:string|string[]}>}){
 const params=await searchParams;
 const process=getProcess(typeof params.process==='string'?params.process:undefined);
 return <ProcessGuide key={process.id} process={process}/>;
}
