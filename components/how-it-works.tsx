'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ClipboardCheck, Compass, MessageCircle, Pause, Play, Route, ShieldCheck, type LucideIcon } from 'lucide-react';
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
            <li className={styles.stuck}>Wait for refund or itemized list<span>Example bottleneck: waiting for a response</span></li>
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

/* ---------- Isometric illustration (plain SVG, 2:1 projection like a printed map model) ---------- */

type V3 = [number, number, number];
const S = 16; // px per tile
/** Project a world point (x right-down, y left-down, z up) onto the page. */
export const iso = ([x, y, z]: V3): [number, number] => [(x - y) * S, ((x + y) * S) / 2 - z * S];
const pts = (...ps: V3[]) => ps.map(p => iso(p).map(n => +n.toFixed(2)).join(',')).join(' ');

/** Top, front-left and front-right faces of a box: the three a viewer sees. */
function Box({ at: [x, y, z], size: [w, d, h], tones }: { at: V3; size: V3; tones: [string, string, string] }) {
  return <g>
    <polygon points={pts([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} fill={tones[1]} />
    <polygon points={pts([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} fill={tones[2]} />
    <polygon points={pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={tones[0]} />
  </g>;
}

/** Gable roof with its ridge along x, sitting on a box top at height z. */
function Roof({ at: [x, y, z], size: [w, d], rise, tones }: { at: V3; size: [number, number]; rise: number; tones: [string, string, string] }) {
  const r = z + rise, m = y + d / 2;
  return <g>
    <polygon points={pts([x, y, z], [x + w, y, z], [x + w, m, r], [x, m, r])} fill={tones[0]} />
    <polygon points={pts([x, y + d, z], [x + w, y + d, z], [x + w, m, r], [x, m, r])} fill={tones[1]} />
    <polygon points={pts([x + w, y, z], [x + w, y + d, z], [x + w, m, r])} fill={tones[2]} />
  </g>;
}

function Tree({ x, y, h = 1 }: { x: number; y: number; h?: number }) {
  const [bx, by] = iso([x, y, 0]), [cx, cy] = iso([x, y, h]);
  return <g>
    <ellipse cx={bx} cy={by} rx={6} ry={3} fill="#21402f" opacity=".08" />
    <line x1={bx} y1={by} x2={cx} y2={cy + 4} stroke="#8a7a5c" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={7} fill="#8fb39a" />
    <path d={`M${cx - 7} ${cy}a7 7 0 0 0 14 0`} fill="#6f9a7f" />
  </g>;
}

const PLATE = { w: 12, d: 3.2 }, ROAD_Y = 1.6;
export const STATION_X = [1.75, 4.5, 7.25, 10];
const paper: [string, string, string] = ['#ffffff', '#e8eee2', '#d5dfcb'];
const forestRoof: [string, string, string] = ['#2f7560', '#215e4c', '#184637'];
const amberRoof: [string, string, string] = ['#e3b571', '#c3863d', '#a26c2d'];

function IsoJourney({ active }: { active: number }) {
  const [sx, sy] = iso([STATION_X[0], ROAD_Y, 0]), [ex, ey] = iso([STATION_X[3], ROAD_Y, 0]);
  const [mx, my] = iso([STATION_X[active], ROAD_Y, 0]);
  const bubble = iso([9.35, 2.65, 1.55]);
  const { w, d } = PLATE;
  return (
    <svg className={styles.scene} viewBox="-58 -22 256 156" aria-hidden="true" focusable="false">
      {/* plate, its shadow, and a faint survey grid */}
      <polygon points={pts([0, d, -0.5], [w, d, -0.5], [w, 0, -0.5])} transform="translate(0 7)" fill="#21402f" opacity=".07" />
      <Box at={[0, 0, -0.5]} size={[w, d, 0.5]} tones={['#f3f6ee', '#dfe7d6', '#ccd8c1']} />
      <g stroke="#e2e9da" strokeWidth=".6">
        {Array.from({ length: w - 1 }, (_, i) => <polyline key={`x${i}`} points={pts([i + 1, 0, 0], [i + 1, d, 0])} />)}
        {[1, 2, 3].map(j => <polyline key={`y${j}`} points={pts([0, j, 0], [w, j, 0])} />)}
      </g>

      {/* back row: Prepare documents, Navigate signpost, Resolve official building, Contribute notice board */}
      <Tree x={0.55} y={0.45} h={1.15} />
      <Box at={[1.15, 0.35, 0]} size={[1.1, 0.7, 0.14]} tones={paper} />
      <Box at={[1.25, 0.3, 0.14]} size={[1.0, 0.65, 0.14]} tones={['#fbf3e7', '#efe1c9', '#e2cfb1']} />
      <Box at={[1.2, 0.38, 0.28]} size={[1.05, 0.62, 0.14]} tones={paper} />
      <Tree x={3.15} y={0.5} />
      <Box at={[4.45, 0.55, 0]} size={[0.1, 0.1, 1.35]} tones={['#9a8a6a', '#8a7a5c', '#76684d']} />
      <Box at={[3.95, 0.66, 0.85]} size={[1.15, 0.06, 0.4]} tones={['#ffffff', '#215e4c', '#184637']} />
      <Box at={[6.45, 0.15, 0]} size={[1.6, 0.9, 1.25]} tones={paper} />
      {[0, 1, 2, 3].map(i => <polyline key={i} points={pts([6.65 + i * 0.4, 1.05, 0.12], [6.65 + i * 0.4, 1.05, 1.05])} stroke="#c9d4c0" strokeWidth="1.4" />)}
      <Roof at={[6.4, 0.1, 1.25]} size={[1.7, 1.0]} rise={0.55} tones={forestRoof} />
      <Box at={[9.55, 0.45, 0]} size={[0.08, 0.08, 0.75]} tones={['#9a8a6a', '#8a7a5c', '#76684d']} />
      <Box at={[10.6, 0.45, 0]} size={[0.08, 0.08, 0.75]} tones={['#9a8a6a', '#8a7a5c', '#76684d']} />
      <Box at={[9.45, 0.52, 0.55]} size={[1.35, 0.06, 0.75]} tones={paper} />
      {[[9.6, 0.62, '#e8def1'], [9.95, 0.95, '#fbf3e7'], [10.3, 0.7, '#e4f0e7']].map(([x, z, c]) =>
        <polygon key={x as number} points={pts([x as number, 0.58, z as number], [(x as number) + 0.28, 0.58, z as number], [(x as number) + 0.28, 0.58, (z as number) + 0.26], [x as number, 0.58, (z as number) + 0.26])} fill={c as string} />)}
      <Tree x={11.35} y={0.5} h={1.2} />

      {/* the road, travelled stretch, stations */}
      <polygon points={pts([0, ROAD_Y - 0.42, 0], [w, ROAD_Y - 0.42, 0], [w, ROAD_Y + 0.42, 0], [0, ROAD_Y + 0.42, 0])} fill="#e1e9d8" />
      <polyline points={pts([0.2, ROAD_Y, 0], [w - 0.2, ROAD_Y, 0])} stroke="#a9c4b1" strokeWidth="1.2" strokeDasharray="4 4" />
      <line className={styles.travelled} x1={sx} y1={sy} x2={ex} y2={ey} pathLength={3} strokeDashoffset={3 - active} />
      <polygon points={pts([5.85, ROAD_Y - 0.15, 0], [6.15, ROAD_Y - 0.15, 0], [6.15, ROAD_Y + 0.15, 0], [5.85, ROAD_Y + 0.15, 0])} fill="#21402f" opacity=".12" />
      <path d={(() => { const [cx, cy] = iso([6, ROAD_Y, 0]); return `M${cx - 5} ${cy}L${cx} ${cy - 14}L${cx + 5} ${cy}Z`; })()} fill="#d9822f" />
      <path d={(() => { const [cx, cy] = iso([6, ROAD_Y, 0]); return `M${cx - 3.2} ${cy - 5}h6.4l-.9 -3h-4.6z`; })()} fill="#fff" />
      {STATION_X.map((x, i) => {
        const [cx, cy] = iso([x, ROAD_Y, 0]);
        return <ellipse key={x} cx={cx} cy={cy} rx={8} ry={4}
          className={`${styles.station} ${i < active ? styles.visited : ''} ${i === active ? styles.current : ''}`} />;
      })}

      {/* front row: start home, community house with its (dashed) speech bubble, finish flag */}
      <Box at={[0.3, 2.35, 0]} size={[0.7, 0.6, 0.45]} tones={paper} />
      <Roof at={[0.25, 2.3, 0.45]} size={[0.8, 0.7]} rise={0.35} tones={forestRoof} />
      <Box at={[8.85, 2.3, 0]} size={[0.95, 0.75, 0.55]} tones={['#fffaf1', '#f3e6cf', '#e6d3b3']} />
      <Roof at={[8.8, 2.25, 0.55]} size={[1.05, 0.85]} rise={0.4} tones={amberRoof} />
      <g transform={`translate(${bubble[0]} ${bubble[1]})`}>
        <path d="M-10 -9h20a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-11l-4 4v-4h-5a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z" fill="#fffaf1" stroke="#c3863d" strokeWidth=".9" strokeDasharray="2 1.5" />
        <path d="M-6 -4h12M-6 -1h8" stroke="#c3863d" strokeWidth="1" strokeLinecap="round" />
      </g>
      <Tree x={6.25} y={2.75} h={0.9} />
      <Box at={[11.35, 2.45, 0]} size={[0.06, 0.06, 1.3]} tones={['#6e6d72', '#5d5c61', '#4b4a4f']} />
      <polygon points={pts([11.38, 2.48, 1.3], [11.38, 2.48, 0.95], [11.95, 2.48, 1.12])} fill="#215e4c" />

      {/* moving marker: a pin that glides between stations */}
      <g className={styles.marker} style={{ transform: `translate(${mx}px, ${my}px)` }}>
        <ellipse rx="4.5" ry="2" fill="#21402f" opacity=".18" />
        <path d="M0 0C-1 -4 -7 -8 -7 -13a7 7 0 0 1 14 0c0 5 -6 9 -7 13z" fill="#215e4c" />
        <circle cy="-13" r="2.6" fill="#fff" />
      </g>
    </svg>
  );
}

export default function HowItWorks({ initialStep = 0 }: { initialStep?: number }) {
  const uid = useId();
  const [active, setActive] = useState(initialStep);
  const [playing, setPlaying] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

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
    <section className={styles.how} aria-labelledby={`${uid}-h`}>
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
        <div role="tablist" aria-label="Walkthrough steps" aria-orientation="vertical" className={styles.tabs} onKeyDown={onKeyDown} onFocus={()=>setPlaying(false)}>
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
          <IsoJourney active={active} />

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
