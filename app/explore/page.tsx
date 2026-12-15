import {library} from '@/lib/library';
import {notFound} from 'next/navigation';
import ProcessGuide from '@/components/process-guide';

export default async function ExplorePage({searchParams}:{searchParams:Promise<{process?:string|string[]}>}){
 const params=await searchParams;
 const processes=await library();
 const process=params.process===undefined?processes[0]:processes.find(p=>p.id===params.process);
 if(!process)notFound();
 return <ProcessGuide key={process.id} process={process} processes={processes}/>;
}
