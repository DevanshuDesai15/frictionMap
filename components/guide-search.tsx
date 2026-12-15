'use client';
import {useState} from 'react';
import {Search} from 'lucide-react';
import {guideHref,type Guide} from '@/lib/processes';
import {searchGuides} from '@/lib/search';

export default function GuideSearch({guides,current}:{guides:Guide[];current?:string}){
 const [query,setQuery]=useState('');
 const results=searchGuides(guides,query);
 return <div className="guide-search">
  <label>What are you dealing with?
   <span><Search size={18} aria-hidden="true"/><input type="search" placeholder="My landlord won’t fix the heater" value={query} onChange={e=>setQuery(e.target.value)}/></span>
  </label>
  <div role="status">{query.trim()?(results.length?results.length+' matching guide'+(results.length===1?'':'s'):'No matching guide yet. Try a shorter description or clear your search.'):'Search stays on this device.'}</div>
  {(current||query.trim())&&<nav className="problem-chooser" aria-label="Choose a problem">{results.map(p=><a key={p.id} href={guideHref(p.id)} aria-current={p.id===current?'page':undefined}>{p.name}<small>{p.region}</small></a>)}</nav>}
 </div>;
}
