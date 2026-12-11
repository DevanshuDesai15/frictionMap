'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Check, ClipboardCheck, Compass, House, MapPin, MessageCircle, Pause, Play, Route, ShieldCheck, type LucideIcon } from 'lucide-react';
import styles from './how-it-works.module.css';

type Step = { name: string; icon: LucideIcon; title: string; caption: string; tone: string };

export const steps: Step[] = [
  { name: 'Prepare', icon: ClipboardCheck, tone: 'green', title: 'Gather what you’ll need.', caption: 'Start with a checklist of the documents and details that get the first step ready.' },
  { name: 'Navigate', icon: Route, tone: 'orange', title: 'See where people get stuck.', caption: 'Follow the journey step by step, with markers where people report delays or confusion.' },
  { name: 'Resolve', icon: Compass, tone: 'blue', title: 'Compare guidance and experiences.', caption: 'Official guidance links to its source. Community experiences are personal accounts, kept clearly separate.' },
  { name: 'Contribute', icon: MessageCircle, tone: 'purple', title: 'Share what helped.', caption: 'Add where you got stuck, what you tried and how it went, so the next person has a clearer path.' },
];

export const AUTOPLAY_MS = 6000;

/** Roving-focus target for tablist keys, or null for keys the tablist doesn't handle. */
export function stepForKey(key: string, current: number, count = steps.length): number | null {
  switch (key) {
    case 'ArrowRight': case 'ArrowDown': return (current + 1) % count;
    case 'ArrowLeft': case 'ArrowUp': return (current - 1 + count) % count;
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}

const Example = () => <span className={styles.example}>Example</span>;

/** Small illustrative scene per step. All community content is labelled "Example"; no figures are shown. */
function Scene({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <div className={styles.card}>
          <div className={styles.cardHead}><strong>Before you start</strong><Example /></div>
          <ul className={styles.mini}>
            <li><span className={styles.tick}><Check size={12} aria-hidden /></span>Lease and deposit receipt</li>
            <li><span className={styles.tick}><Check size={12} aria-hidden /></span>Dated move-out photos</li>
            <li><span className={styles.untick} aria-hidden />Written forwarding address</li>
          </ul>
        </div>
      );
    case 1:
      return (
        <div className={styles.card}>
          <div className={styles.cardHead}><strong>The journey</strong><Example /></div>
          <ol className={styles.journey}>
            <li>Move out and return keys</li>
            <li>Send forwarding address</li>
            <li className={styles.stuck}>Wait for refund or itemized list<span>Often reported as a sticking point</span></li>
          </ol>
        </div>
      );
    case 2:
      return (
        <div className={styles.split}>
          <div className={`${styles.card} ${styles.official}`}>
            <div className={styles.cardHead}><strong><ShieldCheck size={15} aria-hidden /> Official guidance</strong><span className={styles.sourceTag}>Source-linked</span></div>
            <p>What the rules require, linked to the official source so you can check the details.</p>
          </div>
          <div className={`${styles.card} ${styles.community}`}>
            <div className={styles.cardHead}><strong><MessageCircle size={15} aria-hidden /> Community experience</strong><Example /></div>
            <p>“A written follow-up got things moving for me.”</p>
            <small>Self-reported. Not a rule or a promise about your outcome.</small>
          </div>
        </div>
      );
    default:
      return (
        <div className={`${styles.card} ${styles.community}`}>
          <div className={styles.cardHead}><strong>Your experience</strong><Example /></div>
          <dl className={styles.share}>
            <div><dt>Stuck at</dt><dd>Waiting for the refund</dd></div>
            <div><dt>Tried</dt><dd>Sent a written follow-up</dd></div>
            <div><dt>Outcome</dt><dd>Received an itemized list</dd></div>
          </dl>
          <small>Keep names, addresses and account numbers private.</small>
        </div>
      );
  }
}

export default function HowItWorks({ initialStep = 0 }: { initialStep?: number }) {
  const uid = useId();
  const [active, setActive] = useState(initialStep);
  const [playing, setPlaying] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Autoplay only after hydration, and never when the user prefers reduced motion.
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, []);

  // Advance once through the sequence, then stop on the last step.
  useEffect(() => {
    if (!playing) return;
    if (active >= steps.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setActive(a => a + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [playing, active]);

  const choose = (i: number) => { setPlaying(false); setActive(i); };

  const onKeyDown = (e: KeyboardEvent) => {
    const next = stepForKey(e.key, active);
    if (next === null) return;
    e.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  };

  const togglePlay = () => {
    if (!playing && active === steps.length - 1) setActive(0); // replay from the start
    setPlaying(p => !p);
  };

  return (
    <section className={styles.how} aria-labelledby={`${uid}-h`} style={{ '--step': active } as CSSProperties}>
      <div className={styles.top}>
        <div>
          <div className={styles.eyebrow}>HOW FRICTIONMAP WORKS</div>
          <h2 id={`${uid}-h`} className={styles.heading}>Four steps, from first doubt to next person.</h2>
        </div>
        <button type="button" className={styles.play} onClick={togglePlay} aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}>
          {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          <span aria-hidden>{playing ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      <div className={styles.layout}>
        <div role="tablist" aria-label="Walkthrough steps" aria-orientation="vertical" className={styles.tabs} onKeyDown={onKeyDown}>
          {steps.map((s, i) => (
            <button
              key={s.name}
              ref={el => { tabs.current[i] = el; }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${uid}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              className={`${styles.tab} ${styles[s.tone]}`}
              onClick={() => choose(i)}
            >
              <span className={styles.num} aria-hidden>{i + 1}</span>
              <span className={styles.tabText}>
                <strong><span className={styles.srOnly}>Step {i + 1}: </span>{s.name}</strong>
                <span>{s.caption}</span>
              </span>
            </button>
          ))}
        </div>

        <div className={styles.stage}>
          <div className={styles.road} aria-hidden="true">
            <span className={`${styles.pin} ${styles.start}`}><House size={15} /></span>
            <span className={`${styles.pin} ${styles.end}`}><Check size={15} /></span>
            <div className={styles.track}>
              <span className={styles.fill} />
              {steps.map((s, i) => (
                <span key={s.name} className={`${styles.station} ${i < active ? styles.visited : ''} ${i === active ? styles.current : ''}`}>
                  <s.icon size={16} />
                </span>
              ))}
              <span className={styles.marker}><span><MapPin size={15} /></span></span>
            </div>
          </div>

          {steps.map((s, i) => (
            <div
              key={s.name}
              role="tabpanel"
              id={`${uid}-panel-${i}`}
              aria-labelledby={`${uid}-tab-${i}`}
              hidden={i !== active}
              className={styles.panel}
            >
              <div className={styles.panelEyebrow}>STEP {i + 1} OF {steps.length} · {s.name.toUpperCase()}</div>
              <h3 className={styles.panelTitle}>{s.title}</h3>
              <p className={styles.caption}>{s.caption}</p>
              <Scene index={i} />
            </div>
          ))}
          {/* Announce user-driven changes only; staying quiet while autoplaying avoids chatter. */}
          <p className={styles.srOnly} aria-live={playing ? 'off' : 'polite'}>Step {active + 1} of {steps.length}: {steps[active].name}</p>
        </div>
      </div>
      <p className={styles.footnote}>Items marked “Example” are illustrations, not real community reports.</p>
    </section>
  );
}
