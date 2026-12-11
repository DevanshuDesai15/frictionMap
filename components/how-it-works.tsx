'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ClipboardCheck, Compass, MessageCircle, Pause, Play, Route, ShieldCheck, type LucideIcon } from 'lucide-react';
import styles from './how-it-works.module.css';

type Step = { name: string; icon: LucideIcon; title: string; caption: string; tone: string };

export const steps: Step[] = [
  { name: 'Prepare', icon: ClipboardCheck, tone: 'green', title: 'Gather what you’ll need.', caption: 'Start with a checklist of the documents and details that get the first step ready.' },
  { name: 'Navigate', icon: Route, tone: 'orange', title: 'See where people get stuck.', caption: 'Follow the journey step by step, with markers where people report delays or confusion.' },
  { name: 'Resolve', icon: Compass, tone: 'blue', title: 'Compare guidance and experiences.', caption: 'Official guidance links to its source. Community experiences are personal accounts, kept clearly separate.' },
  { name: 'Contribute', icon: MessageCircle, tone: 'purple', title: 'Share what helped.', caption: 'Add where you got stuck, what you tried and how it went, so the next person has a clearer path.' },
];

export const AUTOPLAY_MS = 3800;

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

const EDGE = { stroke: '#21402f', strokeOpacity: 0.18, strokeWidth: 0.6, strokeLinejoin: 'round' as const };

/** Top, front-left and front-right faces of a box: the three a viewer sees. */
function Box({ at: [x, y, z], size: [w, d, h], tones }: { at: V3; size: V3; tones: [string, string, string] }) {
  return <g {...EDGE}>
    <polygon points={pts([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} fill={tones[1]} />
    <polygon points={pts([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} fill={tones[2]} />
    <polygon points={pts([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={tones[0]} />
  </g>;
}

/** Gable roof with its ridge along x, sitting on a box top at height z. */
function Roof({ at: [x, y, z], size: [w, d], rise, tones }: { at: V3; size: [number, number]; rise: number; tones: [string, string, string] }) {
  const r = z + rise, m = y + d / 2;
  return <g {...EDGE}>
    <polygon points={pts([x, y, z], [x + w, y, z], [x + w, m, r], [x, m, r])} fill={tones[0]} />
    <polygon points={pts([x, y + d, z], [x + w, y + d, z], [x + w, m, r], [x, m, r])} fill={tones[1]} />
    <polygon points={pts([x + w, y, z], [x + w, y + d, z], [x + w, m, r])} fill={tones[2]} />
  </g>;
}

function Tree({ x, y, h = 1.1 }: { x: number; y: number; h?: number }) {
  const [bx, by] = iso([x, y, 0]), [cx, cy] = iso([x, y, h]);
  return <g>
    <ellipse cx={bx + 3} cy={by + 1} rx={9} ry={4} fill="#21402f" opacity=".12" />
    <line x1={bx} y1={by} x2={cx} y2={cy + 5} stroke="#8a7a5c" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={9} fill="#7fa88c" />
    <path d={`M${cx - 9} ${cy}a9 9 0 0 0 18 0z`} fill="#5f8c70" />
    <circle cx={cx - 3} cy={cy - 3} r={3.2} fill="#a4c7af" />
  </g>;
}

/** Soft shadow on the ground beside a footprint (light comes from the upper left). */
const Shadow = ({ x, y, w, d }: { x: number; y: number; w: number; d: number }) =>
  <polygon points={pts([x + 0.15, y + 0.15, 0], [x + w + 0.45, y + 0.15, 0], [x + w + 0.45, y + d + 0.45, 0], [x + 0.15, y + d + 0.45, 0])} fill="#21402f" opacity=".1" />;

const PLATE = { w: 8, d: 7 };
/** Stations sit on the corners of a loop road, so the pin always travels along road. */
export const STATIONS: [number, number][] = [[1.5, 1.5], [6.5, 1.5], [6.5, 5.5], [1.5, 5.5]];
/** Road distance (in tiles) travelled once each station is reached; the line's pathLength is the last value. */
export const TRAVELLED = [0, 5, 9, 14];
const ROAD = [[0.9, 1.08, 6.92, 1.92], [6.08, 1.08, 6.92, 5.92], [0.9, 5.08, 6.92, 5.92]];
const paper: [string, string, string] = ['#ffffff', '#e4ebdb', '#c9d6bd'];
const forestRoof: [string, string, string] = ['#35806a', '#215e4c', '#174536'];
const amberRoof: [string, string, string] = ['#efc183', '#c3863d', '#9c6527'];
const wood: [string, string, string] = ['#b09c78', '#8a7a5c', '#6f6149'];

function IsoJourney({ active }: { active: number }) {
  const { w, d } = PLATE;
  const [mx, my] = iso([...STATIONS[active], 0]);
  const bubble = iso([7.55, 4.95, 1.45]);
  const path = pts(...STATIONS.map(([x, y]): V3 => [x, y, 0]));

  // Solid objects, drawn back to front by map depth (x + y of their centre).
  const solids: [number, ReactNode][] = [
    [2.7, <g key="home"><Shadow x={0.2} y={0.9} w={0.7} d={0.7} /><Box at={[0.2, 0.9, 0]} size={[0.7, 0.7, 0.5]} tones={paper} /><Roof at={[0.15, 0.85, 0.5]} size={[0.8, 0.8]} rise={0.4} tones={forestRoof} /></g>],
    [3.2, <Tree key="t1" x={2.6} y={0.5} h={1.2} />],
    [4.9, <g key="docs"><Shadow x={2.2} y={2.4} w={1.2} d={0.8} />
      <Box at={[2.2, 2.4, 0]} size={[1.2, 0.8, 0.16]} tones={paper} />
      <Box at={[2.3, 2.35, 0.16]} size={[1.1, 0.75, 0.16]} tones={['#fbf3e7', '#eedfc4', '#dcc9a6']} />
      <Box at={[2.25, 2.45, 0.32]} size={[1.15, 0.7, 0.16]} tones={paper} /></g>],
    [5.4, <g key="sign"><Box at={[5.0, 2.3, 0]} size={[0.1, 0.1, 1.45]} tones={wood} />
      <Box at={[4.45, 2.4, 0.9]} size={[1.25, 0.07, 0.45]} tones={['#ffffff', '#215e4c', '#174536']} /></g>],
    [8.2, <path key="cone" d={(() => { const [cx, cy] = iso([6.5, 3.6, 0]); return `M${cx - 6} ${cy}L${cx} ${cy - 17}L${cx + 6} ${cy}Z`; })()} fill="#e08a2e" {...EDGE} />],
    [8.25, <path key="cone-stripe" d={(() => { const [cx, cy] = iso([6.5, 3.6, 0]); return `M${cx - 3.6} ${cy - 6}h7.2l-1.4 -4.4h-4.4z`; })()} fill="#fff" />],
    [8.9, <g key="board"><Box at={[1.2, 4.3, 0]} size={[0.08, 0.08, 0.8]} tones={wood} /><Box at={[2.55, 4.3, 0]} size={[0.08, 0.08, 0.8]} tones={wood} />
      <Box at={[1.1, 4.3, 0.55]} size={[1.6, 0.07, 0.95]} tones={paper} />
      {[[1.3, 0.72, '#e8def1'], [1.85, 1.12, '#fbf3e7'], [2.15, 0.7, '#dcebdf']].map(([x, z, c]) =>
        <polygon key={x as number} points={pts([x as number, 4.38, z as number], [(x as number) + 0.34, 4.38, z as number], [(x as number) + 0.34, 4.38, (z as number) + 0.32], [x as number, 4.38, (z as number) + 0.32])} fill={c as string} />)}</g>],
    [9.2, <g key="official"><Shadow x={4.1} y={4.0} w={1.7} d={0.95} />
      <Box at={[4.1, 4.0, 0]} size={[1.7, 0.95, 1.2]} tones={paper} />
      {[0, 1, 2, 3, 4].map(i => <polyline key={i} points={pts([4.3 + i * 0.3, 4.95, 0.1], [4.3 + i * 0.3, 4.95, 1.0])} stroke="#bfcdb4" strokeWidth="1.6" />)}
      <Roof at={[4.05, 3.95, 1.2]} size={[1.8, 1.05]} rise={0.6} tones={forestRoof} /></g>],
    [11.1, <g key="community"><Shadow x={7.15} y={4.6} w={0.8} d={0.7} />
      <Box at={[7.15, 4.6, 0]} size={[0.8, 0.7, 0.55]} tones={['#fffaf1', '#f1e2c8', '#ddc79f']} />
      <Roof at={[7.1, 4.55, 0.55]} size={[0.9, 0.8]} rise={0.42} tones={amberRoof} /></g>],
    [8.8, <Tree key="t4" x={0.55} y={2.9} h={1} />],
    [10.2, <Tree key="t5" x={7.4} y={2.7} h={1.1} />],
    [8.7, <Tree key="t6" x={2.8} y={6.4} h={1.1} />],
    [11.9, <Tree key="t7" x={5.2} y={6.5} h={1.2} />],
    [7.0, <g key="flag"><Box at={[0.5, 5.45, 0]} size={[0.07, 0.07, 1.55]} tones={['#8a898e', '#6e6d72', '#4b4a4f']} />
      <polygon points={pts([0.53, 5.48, 1.55], [0.53, 5.48, 1.1], [1.1, 5.48, 1.32])} fill="#215e4c" /></g>],
  ];
  solids.sort((a, b) => a[0] - b[0]);

  return (
    <svg className={styles.scene} viewBox="-122 -28 258 172" aria-hidden="true" focusable="false">
      {/* plate: soft shadow, thick slab with three shaded faces, survey grid */}
      <polygon points={pts([0, d, -0.6], [w, d, -0.6], [w, 0, -0.6], [0, 0, -0.6])} transform="translate(2 9)" fill="#21402f" opacity=".1" />
      <Box at={[0, 0, -0.6]} size={[w, d, 0.6]} tones={['#f1f5ea', '#d6e0cb', '#bccab0']} />
      <g stroke="#dfe7d6" strokeWidth=".7">
        {Array.from({ length: w - 1 }, (_, i) => <polyline key={`x${i}`} points={pts([i + 1, 0, 0], [i + 1, d, 0])} />)}
        {Array.from({ length: d - 1 }, (_, j) => <polyline key={`y${j}`} points={pts([0, j + 1, 0], [w, j + 1, 0])} />)}
      </g>

      {/* loop road, centre line, travelled stretch, stations */}
      {ROAD.map(([x0, y0, x1, y1], i) => <polygon key={i} points={pts([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0])} fill="#cfdcc3" stroke="#b6c8a9" strokeWidth=".9" strokeLinejoin="round" />)}
      <polyline points={path} fill="none" stroke="#a9c4b1" strokeWidth="1.4" strokeDasharray="4 4" />
      <polyline className={styles.travelled} points={path} fill="none" pathLength={TRAVELLED[3]} strokeDashoffset={TRAVELLED[3] - TRAVELLED[active]} />
      {STATIONS.map(([x, y], i) => {
        const [cx, cy] = iso([x, y, 0]);
        return <ellipse key={i} cx={cx} cy={cy} rx={10} ry={5}
          className={`${styles.station} ${i < active ? styles.visited : ''} ${i === active ? styles.current : ''}`} />;
      })}

      {solids.map(([, node]) => node)}

      {/* moving marker: a pin that glides between stations */}
      <g className={styles.marker} style={{ transform: `translate(${mx}px, ${my}px)` }}>
        <ellipse rx="6" ry="2.6" fill="#21402f" opacity=".22" />
        <path d="M0 0C-1.5 -5 -9 -10 -9 -16.5a9 9 0 0 1 18 0c0 6.5 -7.5 11.5 -9 16.5z" fill="#215e4c" stroke="#fff" strokeWidth="1.2" />
        <circle cy="-16.5" r="3.4" fill="#fff" />
      </g>
      <g transform={`translate(${bubble[0]} ${bubble[1]})`}>
        <path d="M-12 -10h24a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1-3.5 3.5h-13l-4.5 4.5v-4.5h-6.5a3.5 3.5 0 0 1-3.5-3.5v-8a3.5 3.5 0 0 1 3.5-3.5z" fill="#fffaf1" stroke="#c3863d" strokeWidth="1" strokeDasharray="2.4 1.8" />
        <path d="M-7 -4.5h14M-7 -1h9" stroke="#c3863d" strokeWidth="1.2" strokeLinecap="round" />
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
