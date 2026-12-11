'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, Map, Plus, X, ShieldCheck, Radio, Route, ClipboardCheck, GitBranch, Search } from 'lucide-react';
import { aggregate, demo, Draft, Experience, source, steps, validateDraft, normalizeDraft, matchesProcess } from '@/lib/data';
import { createSnapshotGate } from '@/lib/report-refresh';
import { supabase } from '@/lib/supabase';
import { publicAccounts, sourceReviewDate } from '@/lib/sourced-content';
import { submissionError } from '@/lib/submission-error';
import PreparationChecklist from '@/components/preparation-checklist';
const tabs = ['Journey', 'Prepare', 'Resolve', 'Exceptions'] as const;
const blank: Draft = {step:2,days:NaN,obstacle:'',resolution:'',exception:'',outcome:'pending'};
export default function Home() {
 const [tab,setTab]=useState<typeof tabs[number]>('Journey');
 const [rows,setRows]=useState<Experience[]>(supabase?[]:demo);
 const [status,setStatus]=useState(supabase?'Connecting…':'Demo mode');
 const [loadError,setLoadError]=useState(''); const [formError,setFormError]=useState(''); const [notice,setNotice]=useState('');
 const [selected,setSelected]=useState(2); const [query,setQuery]=useState('');
 const [consent,setConsent]=useState(false);
 const [draft,setDraft]=useState<Draft>(blank); const [busy,setBusy]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const refreshGate=useRef(createSnapshotGate());
 useEffect(()=>{
  if(new URLSearchParams(window.location.search).get('share')==='1') dialog.current?.showModal();
 },[]);
 useEffect(()=>{
  if(!supabase) {
   const sync=()=>{try { const value=localStorage.getItem('frictionmap-demo'); if(value) setRows(JSON.parse(value)); } catch {setLoadError('Local demo storage is unavailable.');}};
   sync(); window.addEventListener('storage',sync); return ()=>window.removeEventListener('storage',sync);
  }
  const client=supabase; let active=true;
  let pending: ReturnType<typeof setTimeout> | undefined;
  const refresh=async()=>{
   const request=refreshGate.current.begin();
   try {
    const {data,error}=await client.from('experiences').select('id,step,days,obstacle,resolution,exception,outcome,created_at').eq('process_id','texas-security-deposit').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(1000);
    if(!active || !refreshGate.current.isCurrent(request))return;
    if(error)throw error;
    setRows(data as Experience[]);setLoadError('');
   } catch {if(active && refreshGate.current.isCurrent(request))setLoadError('Reports could not load. Retrying automatically.');}
  };
  // Coalesce bursts into at most one refresh per 500 ms; sustained events cannot starve updates.
  const scheduleRefresh=()=>{if(pending)return;pending=setTimeout(()=>{pending=undefined;void refresh();},500);};
  const channel=client.channel('frictionmap-reports').on('postgres_changes',{event:'*',schema:'public',table:'experiences',select:['id']},scheduleRefresh).subscribe(s=>{if(!active)return;setStatus(s==='SUBSCRIBED'?'Live updates':s==='CHANNEL_ERROR'||s==='TIMED_OUT'?'Reconnecting…':'Connecting…');if(s==='SUBSCRIBED')scheduleRefresh();});
  void refresh(); const timer=setInterval(scheduleRefresh,15000);
  return ()=>{active=false;refreshGate.current.invalidate();clearInterval(timer);clearTimeout(pending);void client.removeChannel(channel);};
 },[]);
 const stats=aggregate(rows); const relevant=rows.filter(r=>r.step===selected);
 const stepAccounts=publicAccounts.filter(account=>account.step===steps[selected].title);
 const matches=matchesProcess(query);
 async function submit(e: React.FormEvent) {
  e.preventDefault(); if(busy)return; if(!consent){setFormError('Please review your report and confirm that you want to publish it.');return;} const cleaned=normalizeDraft(draft); const invalid=validateDraft(cleaned); if(invalid){setFormError(invalid);return;} setBusy(true);setFormError('');
  try {
   if(supabase){
    const {data:session,error:sessionError}=await supabase.auth.getSession(); if(sessionError)throw sessionError;
    if(!session.session){const {error}=await supabase.auth.signInAnonymously();if(error)throw error;}
    const {data,error}=await supabase.from('experiences').insert(cleaned).select('id,step,days,obstacle,resolution,exception,outcome,created_at').single();if(error)throw error;
    refreshGate.current.invalidate();
    setRows(old=>[data as Experience,...old.filter(r=>r.id!==data.id)].slice(0,1000));
   }else{
    const entry={...cleaned,id:crypto.randomUUID(),created_at:new Date().toISOString(),is_demo:true};
    let current=rows;const stored=localStorage.getItem('frictionmap-demo');if(stored)current=JSON.parse(stored);
    const next=[entry,...current];localStorage.setItem('frictionmap-demo',JSON.stringify(next));setRows(next);
   }
   dialog.current?.close();setDraft(blank);setConsent(false);setNotice(supabase?'Experience published. Thank you for helping the next person.':'Demo experience saved on this browser.');
  } catch (error) {setFormError(submissionError(error));} finally{setBusy(false);}
 }
 function openForm(){setFormError('');dialog.current?.showModal();}
 function openStepForm(){if(!draft.obstacle && !draft.resolution && !draft.exception && Number.isNaN(draft.days))setDraft({...draft,step:selected});openForm();}
 return <>
 <header><a className="brand" href="/"><span className="brand-icon"><Route size={23}/></span>frictionmap<span className="brand-dot">.</span></a><span className="header-tag">A little foresight. A smoother journey.</span><button className="primary small" onClick={openForm}><Plus size={17}/> Share an experience</button></header>
 <main><div className="intro"><div><div className="eyebrow">COMMUNITY-POWERED WAYFINDING</div><h1>Life doesn’t come with a map.<br/><span>Let’s make one together.</span></h1><p>Know what to bring, where people get stuck, and what helped them move forward.</p></div><div className="intro-stamp"><Route size={38}/><span>BEEN THERE.<br/>HELP THE NEXT PERSON.</span></div></div>
 <div className="workspace"><aside className="sidebar"><div className="eyebrow">FIND YOUR PROCESS</div><label className="search"><Search size={16}/><input aria-label="Search processes" placeholder="Search life’s processes" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="sidebar-label">HOUSING & MOVING</div>{matches?<button className="process active" onClick={()=>setTab('Journey')}><span>Security deposit recovery</span><small>Texas, United States</small><ArrowRight size={16}/></button>:<p className="empty">No matching process yet. Try “deposit” or “Texas”.</p>}<div className="sidebar-note"><Map size={23}/><h3>One process. Every perspective.</h3><p>Official requirements show the route. Shared experiences show the road conditions.</p></div><div className="build-label">BUILDER DAY EDITION <span>01</span></div></aside>
 <section className="content"><div className="breadcrumb">Housing & moving <span>/</span> Texas</div><div className="title-row"><div><h2>Get your security deposit back.</h2><p>A clearer path from moving out to closing the loop.</p></div><span className={'live '+(!supabase?'demo':'')}><Radio size={14}/>{status}</span></div>
 <div className="example-invite"><div><strong>Guidance you can check. Public stories you can trace.</strong><p>Official references and attributed public accounts, excluded from live statistics.</p></div><a href="/sources">Read sources & public experiences →</a></div>
 <div className="example-invite"><div><strong>New here? See what an experience looks like.</strong><p>Six fictional scenarios, kept separate from real reports and statistics.</p></div><a href="/examples">Explore example experiences →</a></div>
 {!supabase&&<div className="demo-banner"><strong>Illustrative demo</strong> All reports and numbers below are fictional or locally entered test data. No real community statistics.</div>}
 {loadError&&<p className="error" role="alert">{loadError}</p>}{notice&&<p className="notice" role="status">{notice}</p>}
 <div className="stats"><div><strong>{stats.count}</strong><span>{supabase?'Community reports':'Demo reports'}</span></div><div><strong>{stats.median===null?'—':stats.median}<small>{stats.median!==null?' days':''}</small></strong><span>Median reported step time</span></div><div><strong>{stats.resolved}<small> / {stats.count}</small></strong><span>Reports marked resolved</span></div><div className="stats-note">{supabase?'Latest 1,000 reports':'Illustrative sample'}<br/>Self-reported, not a prediction.</div></div>
 <nav className="tabs" aria-label="Process views">{tabs.map((t,i)=>{const Icon=[Route,ClipboardCheck,ArrowUpRight,GitBranch][i];return <button key={t} aria-current={tab===t?'page':undefined} className={tab===t?'selected':''} onClick={()=>setTab(t)}><Icon size={17}/>{t}</button>})}</nav>
 {tab==='Journey'&&<div className="journey-grid"><section><div className="section-heading"><h3>Your route at a glance</h3><span>5 steps · select to explore</span></div><div className="route">{steps.map((s,i)=><button className={'route-step '+(selected===i?'current':'')} key={s.title} onClick={()=>setSelected(i)}><span className="station">{i+1}</span><span><strong>{s.title}</strong><small>{stats.byStep[i]?`${stats.byStep[i]} ${supabase?'community':'demo'} report${stats.byStep[i]===1?'':'s'}`:'No reports yet'}</small></span>{stats.byStep[i]>0&&<span className="friction" aria-label={`${stats.byStep[i]} reports at this step`}>{Array.from({length:Math.min(stats.byStep[i],8)},(_,j)=><i key={j}/>)}</span>}</button>)}</div><div className="map-caption"><span/> Report density shows where stories cluster, not the probability of a problem.</div></section><section className="step-detail"><div className="eyebrow">STEP {selected+1} / 5</div><h3>{steps[selected].title}</h3><p>{steps[selected].detail}</p><a className="source-link" href={source} target="_blank" rel="noreferrer"><ShieldCheck size={15}/> Official source <ArrowUpRight size={14}/></a><hr/><div className="section-heading"><h4>{supabase?'Submitted to FrictionMap':'Local demo reports'}</h4><span>{relevant.length} reports</span></div>{relevant.length?relevant.map(r=><article className="report" key={r.id}><div><span className={'outcome '+r.outcome}>{r.outcome}</span><small>{r.days} days at this step {r.is_demo?'· DEMO':''}</small></div><h4>{r.obstacle}</h4>{r.resolution&&<p>{r.resolution}</p>}</article>):<p className="empty">No experiences at this step yet. Be the first to share what happened.</p>}<button className="text-button" onClick={openStepForm}>Add your perspective <Plus size={15}/></button><section className="external-accounts" aria-labelledby="step-accounts-heading"><h4 id="step-accounts-heading">From public sources</h4><p className="external-note">External personal accounts · not independently verified. Separate from FrictionMap submissions and excluded from all live counts and statistics.</p>{stepAccounts.length?stepAccounts.map(account=><article className="external-account" key={account.id}><div className="eyebrow">EXTERNAL ACCOUNT · UNVERIFIED</div><h4>{account.title}</h4><p>{account.summary}</p><p><strong>Reported outcome:</strong> {account.outcome}</p><p className="external-meta">{account.publisher} · Reviewed {sourceReviewDate}</p><a href={account.url} target="_blank" rel="noreferrer">Original post: {account.sourceTitle} ↗</a></article>):<p className="empty">No public-source accounts curated for this step yet.</p>}</section></section></div>}
 {tab==='Prepare'&&<section className="panel"><div className="eyebrow">FIRSTTRIP / PREPARATION</div><h3>A little preparation goes a long way.</h3><PreparationChecklist processId="security-deposit" items={[
 {id:'lease',label:'Lease and deposit receipt'},
 {id:'photos',label:'Dated move-in and move-out photos'},
 {id:'surrender',label:'Record of surrendering the property'},
 {id:'address',label:'Written forwarding address'},
 ]}/><p className="muted">Practical preparation suggestions; review the official source for legal requirements.</p></section>}
 {tab==='Resolve'&&<section className="panel"><div className="eyebrow">RESOLUTIONROUTE</div><h3>What helped someone move forward?</h3><p>Community actions and outcomes are personal experiences, not guaranteed solutions.</p>{rows.filter(r=>r.resolution).map(r=><article className="pathway" key={r.id}><ArrowUpRight/><div><span className={'outcome '+r.outcome}>{r.outcome}{r.is_demo?' · demo':''}</span><h4>{r.obstacle}</h4><p>{r.resolution}</p></div></article>)}{!rows.some(r=>r.resolution)&&<p>No resolution reports yet. Share an action you tried.</p>}</section>}
 {tab==='Exceptions'&&<section className="panel"><div className="eyebrow">EXCEPTIONATLAS</div><h3>Different circumstances. Different turns.</h3><div className="official-note"><ShieldCheck size={20}/><p><strong>Official-source exception</strong><br/>The landlord’s refund obligation depends on receiving a written forwarding address. Not providing one does not forfeit your right to a refund.</p></div>{rows.filter(r=>r.exception).map(r=><article className="pathway" key={r.id}><GitBranch/><div><span className="eyebrow">{r.is_demo?'DEMO EXCEPTION':'COMMUNITY REPORTED'}</span><h4>{r.exception}</h4><p>{r.obstacle}</p></div></article>)}</section>}
 <footer className="source-footer"><ShieldCheck size={20}/><div><strong>Grounded in official guidance. Enriched by experience.</strong><p><a href={source} target="_blank" rel="noreferrer">Texas State Law Library <ArrowUpRight size={12}/></a> · Reviewed December 10, 2026. General information, not legal advice.</p></div></footer>
 </section></div><div className="page-footer"><span>frictionmap. <span>Find your way through.</span></span><span>Built with Supabase Postgres + Realtime</span></div></main>
 <dialog ref={dialog} aria-labelledby="experience-title" aria-describedby="experience-privacy" onCancel={e=>{if(busy)e.preventDefault();}}><form onSubmit={submit} aria-busy={busy}><fieldset className="experience-fields" disabled={busy}><div className="title-row"><div><div className="eyebrow">HELP THE NEXT PERSON</div><h2 id="experience-title">Share your experience</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button></div><p><strong>Texas rental security deposits</strong> · Share a rental move-out or deposit experience. Shopping returns and order refunds are outside this process.</p><p id="experience-privacy">{supabase?'This report will be public.':'Demo only: saved locally, never sent to a server.'} Leave out names, addresses, and private account details.</p><div className="form-grid"><label>Journey step<select value={draft.step} onChange={e=>setDraft({...draft,step:Number(e.target.value)})}>{steps.map((s,i)=><option key={s.title} value={i}>{s.title}</option>)}</select></label><label>Days spent at this step<input type="number" inputMode="numeric" step="1" aria-describedby="days-help" min="0" max="3650" required value={Number.isNaN(draft.days)?'':draft.days} onChange={e=>setDraft({...draft,days:e.target.value===''?NaN:Number(e.target.value)})}/><small id="days-help" className="field-help">Whole days so far; enter 0 for the same day.</small></label></div><label>What happened?<textarea required minLength={5} maxLength={500} placeholder="What went smoothly, or where did you get stuck?" value={draft.obstacle} onChange={e=>setDraft({...draft,obstacle:e.target.value})}/></label><label>What did you try? (optional)<textarea maxLength={500} placeholder="Describe the action you tried and what happened next." value={draft.resolution} onChange={e=>setDraft({...draft,resolution:e.target.value})}/></label><label>Unusual circumstances (optional)<input maxLength={300} value={draft.exception} onChange={e=>setDraft({...draft,exception:e.target.value})}/></label><label>Outcome<select value={draft.outcome} onChange={e=>setDraft({...draft,outcome:e.target.value as Draft['outcome']})}><option value="pending">Still in progress</option><option value="resolved">Resolved</option><option value="unresolved">Closed without resolution</option></select></label><label className="consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/>I reviewed this report and understand {supabase?'it will be public.':'it is demo data.'}</label>{formError&&<p role="alert" className="error">{formError}</p>}<button className="primary submit" disabled={busy}>{busy?'Saving…':supabase?'Publish experience':'Save demo experience'}<ArrowRight size={18}/></button></fieldset></form></dialog>
 </>;
}
