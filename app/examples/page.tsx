import Link from 'next/link';
import { exampleExperiences } from '@/lib/example-experiences';
import styles from './page.module.css';

export default function ExamplesPage(){
 return <main className={styles.page}>
  <Link href="/explore" className={styles.back}>← Back to real community reports</Link>
  <div className={styles.label}>FICTIONAL EXAMPLES · NOT COMMUNITY REPORTS</div>
  <h1>Different experiences.<br/>Different next steps.</h1>
  <p className={styles.intro}>Explore six illustrative Texas rental security-deposit scenarios to see how FrictionMap organizes a journey, an action, and an outcome.</p>
  <aside className={styles.notice}><strong>Demo stories only.</strong> These people and events are fictional. They are never saved to the live database or included in community counts, time summaries, or resolution statistics. They are not legal advice or predictions.</aside>
  <div className={styles.grid}>{exampleExperiences.map(example=><article key={example.id} className={styles.card}>
   <div className={styles.meta}><span>DEMO EXAMPLE</span><span>{example.outcome}</span></div>
   <h2>{example.title}</h2><p className={styles.step}>Journey step: {example.step}</p>
   <h3>What happened</h3><p>{example.story}</p>
   <h3>What they tried</h3><p>{example.action}</p>
   <div className={styles.takeaway}><strong>What this illustrates</strong><p>{example.takeaway}</p></div>
  </article>)}</div>
  <section className={styles.next}><h2>Ready to explore the real guide?</h2><p>Official guidance and real community reports stay separate from these examples.</p><Link href="/explore">Open the live deposit guide →</Link></section>
 </main>;
}
