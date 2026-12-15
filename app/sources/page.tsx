import {library} from '@/lib/library';
import {notFound} from 'next/navigation';
import { guideHref } from '@/lib/processes';
import Link from 'next/link';

import styles from '../examples/page.module.css';

export const metadata = {title:'Sources & public experiences | FrictionMap',description:'Official process guidance and attributed public accounts, separate from FrictionMap submissions.'};
export default async function SourcesPage({searchParams}:{searchParams:Promise<{process?:string|string[]}>}){
 const params=await searchParams; const processes=await library();
 const process=params.process===undefined?processes[0]:processes.find(p=>p.id===params.process);
 if(!process)notFound();
 const officialGuidance=process.references; const publicAccounts=process.accounts;
 return <main className={styles.page}>
  <Link href={guideHref(process.id)} className={styles.back}>← Back to this live guide</Link>
  <div className={styles.label}>{process.name} · SOURCED REFERENCES</div>
  <nav className="problem-chooser" aria-label="Choose source collection">{processes.map(p=><Link key={p.id} href={`/sources?process=${p.id}`} aria-current={p.id===process.id?'page':undefined}>{p.name}</Link>)}</nav><h1>Check the guidance.<br/>Read others’ accounts.</h1>
  <p className={styles.intro}>Official-source summaries and public personal accounts, with a link beside every entry. Reviewed {process.reviewed}.</p>
  <aside className={styles.notice}><strong>Three different sources of information.</strong> Official guidance describes the rules. External accounts summarize public posts and are not independently verified. FrictionMap submissions are contributed directly in the live guide. None of the reference material below enters live report counts or statistics. <Link href="/examples">Fictional demos are separate too.</Link></aside>
  <section aria-labelledby="official-heading"><h2 id="official-heading">Official guidance</h2><p>Checked against the linked official sources on {process.reviewed}. Summaries are general information, not legal advice; the original source and your circumstances matter.</p>
   <div className={styles.grid}>{officialGuidance.map(item=><article className={styles.card} key={item.id}>
    <div className={styles.meta}><span>OFFICIAL SOURCE</span><span>{item.publisher}</span></div>
    <h3>{item.title}</h3><p className={styles.step}>Journey step: {item.step}</p><p>{item.summary}</p>
    <a href={item.url} target="_blank" rel="noreferrer">Read {item.reference} ↗</a>
   </article>)}</div>
  </section>
  <section aria-labelledby="accounts-heading" style={{marginTop:40}}><h2 id="accounts-heading">Publicly shared experiences</h2><p>Real public posts, not verified facts or FrictionMap submissions. These short editorial paraphrases reflect the authors’ accounts, not findings about any seller or landlord. Outcomes are limited to what the reviewed posts establish. We do not reproduce identities, private details, or advice from commenters.</p>
   <div className={styles.grid}>{publicAccounts.map(item=><article className={styles.card} key={item.id}>
    <div className={styles.meta}><span>EXTERNAL ACCOUNT · UNVERIFIED</span><span>{item.publisher}</span></div>
    <h3>{item.title}</h3><p className={styles.step}>Journey step: {item.step}</p><p>{item.summary}</p>
    <p><strong>Reported outcome:</strong> {item.outcome}</p>
    <p className={styles.step}>Source reviewed {process.reviewed}. Original posts may change or be removed.</p>
    <a href={item.url} target="_blank" rel="noreferrer">Original post: {item.sourceTitle} ↗</a>
   </article>)}</div>
  </section>
  <section className={styles.next}><h2>Have your own experience?</h2><p>Only reports submitted directly to FrictionMap contribute to its live community summaries.</p><Link href={guideHref(process.id)}>Return to the live guide →</Link></section>
 </main>;
}
