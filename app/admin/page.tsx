'use client';
import {useEffect,useState} from 'react';
import {supabase} from '@/lib/supabase';
import {blankGuide,prepare,problem,safeUrl,slugify} from '@/lib/editor';
import {guideHref,type Guide} from '@/lib/processes';
import styles from './page.module.css';

type Draft={id:string;revision:number;content:Guide};
export default function Admin(){
 const [email,setEmail]=useState(''),[message,say]=useState(''),[busy,setBusy]=useState(false);
 const [drafts,list]=useState<Draft[]|null>(null),[current,select]=useState<Draft|null>(null);
 const [topic,describe]=useState(''),[guide,edit]=useState<Guide|null>(null),[review,preview]=useState(false),[published,success]=useState('');
 const db=supabase;
 useEffect(()=>{
  if(!db)return;
  let active=true;
  const {data}=db.auth.onAuthStateChange((event,session)=>{
   if(!session||session.user.is_anonymous){list(null);edit(null);return}
   if(event==='TOKEN_REFRESHED')return;
   setTimeout(async()=>{
    const check=await db.rpc('is_guide_editor');
    if(!active)return;
    if(!check.data){say('This account does not have editor access.');return}
    const result=await db.from('guide_drafts').select('*');
    if(active){if(result.error)say('Could not load drafts. Refresh to retry.');else{list(result.data);say('')}}
   },0);
  });
  return ()=>{active=false;data.subscription.unsubscribe()};
 },[db]);
 useEffect(()=>{
  if(!guide)return;
  const warn=(e:BeforeUnloadEvent)=>e.preventDefault();
  window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn);
 },[guide]);
 if(!db)return <main>Connect Supabase to use the editor.</main>;
 async function run(action:()=>Promise<void>){
  setBusy(true);say('');success('');
  try{await action()}catch(e){say(e instanceof Error?e.message:'Could not save. Your changes are still here.')}finally{setBusy(false)}
 }
 function open(d:Draft|null,g:Guide|null){select(d);edit(g);preview(false);say('');success('')}
 async function save(g:Guide){
  const request=current?db!.from('guide_drafts').update({content:g,revision:current.revision+1}).eq('id',current.id).eq('revision',current.revision):db!.from('guide_drafts').insert({content:g});
  const {data,error}=await request.select().single();
  if(error)throw Error('Save failed. Check your session or whether another editor changed this draft. Your edits are still here.');
  select(data);list(old=>[data,...(old??[]).filter(d=>d.id!==data.id)]);say('Draft saved privately.');return data as Draft;
 }
 const g=guide;
 const update=(patch:Partial<Guide>)=>{edit({...g!,...patch});say('')};
 const field=(label:string,value:string,set:(v:string)=>void,long=false)=><label key={label}>{label}{long?<textarea value={value} onChange={e=>set(e.target.value)}/>:<input value={value} onChange={e=>set(e.target.value)}/>}</label>;
 const link=(url:string)=>safeUrl(url)&&<a href={url} target="_blank" rel="noreferrer">{url} ↗</a>;
 return <main className={styles.page}>
 <a href="/">← FrictionMap</a>
 <h1>Guide studio</h1>
 <fieldset disabled={busy}>
 {drafts===null?<form onSubmit={e=>{e.preventDefault();void run(async()=>{
 const {error}=await db.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:location.origin+'/admin'}});
 say(error?'Could not send a link. Check your email address and try again later.':'Check your email for a sign-in link. Only approved editors can open drafts.');
 })}}><h2>Editor sign-in</h2><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button className="primary">Email me a sign-in link</button></form>:!g?<>
 <button onClick={()=>void db.auth.signOut({scope:'local'})}>Sign out</button>
 {published&&<p><a href={guideHref(published)}>View published guide ↗</a></p>}
 <section><h2>Start a guide</h2><label>Describe the problem and location<textarea maxLength={500} placeholder="How to report delayed baggage on a US flight" value={topic} onChange={e=>describe(e.target.value)}/></label>
 <p>Send only a public topic to AI web search. Verify each suggested source before publishing.</p>
 <button className="primary" disabled={!topic.trim()} onClick={()=>run(async()=>{
 const token=(await db.auth.getSession()).data.session?.access_token;
 const res=await fetch('/api/admin/draft',{method:'POST',headers:{Authorization:'Bearer '+token},body:topic});
 if(!res.ok)throw Error(res.status===503?'AI credentials are unavailable. Start a blank guide.':'Could not generate a sourced draft. Retry or start a blank guide.');
 const content=await res.json();open(null,content);await save(content);
 })}>Generate draft with AI</button><button onClick={()=>open(null,blankGuide)}>Start blank</button></section>
 <section><h2>Private drafts ({drafts.length})</h2>{drafts.map(d=><button key={d.id} onClick={()=>open(d,d.content)}>{d.content.name||'Untitled guide'} · Edit</button>)}</section></>:review?
 <form onSubmit={e=>{e.preventDefault();void run(async()=>{
 const {data,error}=await db.rpc('publish_guide',{draft_id:current!.id,expected_revision:current!.revision,reviewed:true});
 if(error)throw Error(error.code==='23505'?'That guide ID is already published. Choose another ID.':'Publishing failed. Reopen the saved draft to check for changes.');
 list(drafts.filter(d=>d.id!==current!.id));open(null,null);success(data);describe('');say('Published to the public library.');
 })}}>
 <h2>{g.title}</h2><p>{g.name} · {g.category} · {g.region} · /{g.id}</p><p>{g.intro}</p><p>{g.scope}</p><strong>{g.publisher}</strong> {link(g.source)}
 <h3>Prepare</h3>{g.checklist.map(c=><p key={c.id}>{c.label}</p>)}
 {g.steps.map((s,i)=><section key={i}><h3>{i+1}. {s.title}</h3><p>{s.detail}</p>{link(s.url!)}</section>)}
 <h3>Exceptions</h3><p>{g.exception}</p>{link(g.exceptionSource)}
 {g.accounts.map(a=><section key={a.id}><h3>Unverified public account · {a.step}</h3><strong>{a.title}</strong><p>{a.summary}</p><p>{a.outcome}</p>{a.publisher} · {a.sourceTitle} {link(a.url)}</section>)}
 <p>Search terms · {g.terms?.join(', ')}</p>
 <label><input type="checkbox" required/> I checked the linked sources and approve this guide for public use.</label>
 <button type="button" onClick={()=>preview(false)}>Back to editing</button><button className="primary">Publish guide</button></form>:
 <>
 <button onClick={()=>{if(current?.content===g||confirm('Leave without saving your latest edits?'))open(null,null)}}>← Drafts</button>
 <section><h2>Guide details</h2>
 {field('Guide name',g.name,name=>update({name,id:g.id===slugify(g.name)?slugify(name):g.id}))}
 {field('Guide ID',g.id,id=>update({id}))}
 {(['title','region','category','intro','scope','publisher','source','exception','exceptionSource'] as const).map((k,i)=>field(['Headline','Location','Category','Introduction','Who this covers','Official publisher','Official HTTPS link','Exceptions','Exception link (defaults to official link)'][i],g[k],v=>update({[k]:v}),['intro','scope','exception'].includes(k)))}
 {field('Search phrases, separated by commas',g.terms?.join(',')??'',v=>update({terms:v.split(',')}),true)}
 </section>
 <section><h2>Journey</h2>{g.steps.map((step,i)=><article key={i}>
 {(['title','detail','url'] as const).map((k,j)=>field(['Step '+(i+1),'Instructions','Source link (optional)'][j],step[k]??'',v=>update({steps:g.steps.map((s,n)=>i===n?{...s,[k]:v}:s)}),j===1))}
 <button onClick={()=>update({steps:g.steps.filter((_,n)=>n!==i)})}>Remove step</button></article>)}
 <button onClick={()=>update({steps:[...g.steps,{title:'',detail:''}]})}>+ Add step</button></section>
 <section>{field('Preparation checklist, one item per line',g.checklist.map(c=>c.label).join('\n'),v=>update({checklist:v.split('\n').map((label,i)=>({id:String(i),label}))}),true)}</section>
 <section><h2>Public accounts</h2><p>Optional. Add only attributed accounts you checked yourself.</p>
 {g.accounts.map((a,i)=><article key={a.id}>{(['title','summary','outcome','publisher','sourceTitle','url'] as const).map(k=>field(k,a[k],v=>update({accounts:g.accounts.map((b,n)=>i===n?{...b,[k]:v}:b)}),k==='summary'))}
 <label>Journey step<select value={a.step} onChange={e=>update({accounts:g.accounts.map((b,n)=>i===n?{...b,step:e.target.value}:b)})}><option value="">Choose a step</option>{g.steps.map((s,n)=><option key={n}>{s.title}</option>)}</select></label>
 <button onClick={()=>update({accounts:g.accounts.filter((_,n)=>i!==n)})}>Remove account</button></article>)}
 <button onClick={()=>update({accounts:[...g.accounts,{id:crypto.randomUUID(),kind:'external-account',title:'',summary:'',step:'',outcome:'',publisher:'',sourceTitle:'',url:''}]})}>+ Add public account</button></section>
 <button onClick={()=>run(async()=>{await save(g)})}>Save draft</button>
 <button className="primary" onClick={()=>run(async()=>{const ready=prepare(g);const issue=problem(ready);if(issue)throw Error(issue);await save(ready);edit(ready);preview(true);window.scrollTo(0,0)})}>Review guide →</button></>}
 </fieldset><p role="status">{busy?'Working…':message}</p>
 </main>
}
