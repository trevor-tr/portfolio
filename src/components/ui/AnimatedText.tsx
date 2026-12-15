import { useId, useMemo, type CSSProperties } from 'react';

type Props = {
  text: string;
  /** Seconds between each character starting. */
  stagger?: number;
  /** Seconds each character takes. */
  duration?: number;
  /** Seconds after the intro at which the font cycle starts. Omit for no cycling. */
  cycleAfter?: number;
};

/**
 * Display fonts the characters cycle through. `weight` avoids faux-bold on single-weight fonts.
 * Keep in sync with the Google Fonts <link> in index.html (which loads only the glyphs of the title).
 * The cycle keyframes in index.css step through exactly 12 fonts.
 */
const FONT_POOL = [
  { family: 'Playfair Display', weight: 700 },
  { family: 'Space Mono', weight: 700 },
  { family: 'Bebas Neue', weight: 400 },
  { family: 'Libre Baskerville', weight: 700 },
  { family: 'Roboto Slab', weight: 700 },
  { family: 'Oswald', weight: 700 },
  { family: 'Abril Fatface', weight: 400 },
  { family: 'Rubik Mono One', weight: 400 },
  { family: 'Archivo Black', weight: 400 },
  { family: 'DM Serif Display', weight: 400 },
  { family: 'Righteous', weight: 400 },
  { family: 'Special Elite', weight: 400 },
];

const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Random font schedule for n characters: schedule[step][char] is an index into FONT_POOL.
 * At every step the characters get different fonts, and no character keeps the font it had in the
 * previous step (including across the loop point), so every swap is visible.
 */
const buildSchedule = (n: number) => {
  const steps = FONT_POOL.length;
  const all = FONT_POOL.map((_, i) => i);
  const schedule: number[][] = [];
  for (let k = 0; k < steps; k++) {
    let pick = shuffle(all).slice(0, n);
    for (let tries = 0; tries < 50; tries++) {
      const prev = schedule[k - 1];
      const first = k === steps - 1 ? schedule[0] : undefined;
      if (!pick.some((f, i) => f === prev?.[i] || f === first?.[i])) break;
      pick = shuffle(all).slice(0, n);
    }
    schedule.push(pick);
  }
  return schedule;
};

const CYCLE_STEP = 3; // seconds per font; must match the 36s `cycle` animation in index.css
const SCATTER_HOLD = 0.8; // seconds between a font swap and the first snap back
const SNAP_STAGGER = 0.15; // seconds between characters snapping back
const SNAP_DURATION = 0.2;

/** Random value of magnitude 2-3 with a random sign: scatter offset (px) / tilt (deg). */
const jitter = () => (2 + Math.random()) * (Math.random() < 0.5 ? -1 : 1);

/** Seconds from the start of the intro until the last of n characters has finished rising. */
export const revealTime = (n: number, stagger = 0.06, duration = 0.7) =>
  (n - 1) * stagger + duration;

/**
 * Each character rises in (.rise) after the intro/loader delay, then, if `cycleAfter` is set,
 * every character steps through the font pool (.cycle). All of it is CSS; see index.css.
 */
export function AnimatedText({ text, stagger = 0.06, duration = 0.7, cycleAfter }: Props) {
  const chars = Array.from(text);
  const cycling = cycleAfter !== undefined;
  const schedule = useMemo(() => buildSchedule(chars.length), [chars.length]);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  // Right after every font swap the characters scatter, hold, then snap back one by one, before the
  // next swap. One keyframe loop per character spans the whole font cycle, with a fresh random pose
  // for each swap (a percentage-keyed loop can't express per-character timing in CSS).
  const scatterCss = useMemo(() => {
    const total = FONT_POOL.length * CYCLE_STEP;
    const pct = (t: number) => `${((t / total) * 100).toFixed(4)}%`;
    return chars
      .map((_, i) => {
        const frames = [`0% { transform: none; animation-timing-function: step-end; }`];
        for (let k = 0; k < FONT_POOL.length; k++) {
          const start = k * CYCLE_STEP;
          const snap = start + SCATTER_HOLD + i * SNAP_STAGGER;
          const pose = `translate(${jitter()}px, ${jitter()}px) rotate(${jitter()}deg)`;
          frames.push(
            `${pct(start)} { transform: ${pose}; animation-timing-function: step-end; }`,
            `${pct(snap)} { transform: ${pose}; animation-timing-function: cubic-bezier(0.2, 0.9, 0.3, 1); }`,
            `${pct(snap + SNAP_DURATION)} { transform: none; animation-timing-function: step-end; }`,
          );
        }
        frames.push('100% { transform: none; }');
        return `@keyframes scat-${uid}-${i} { ${frames.join(' ')} }`;
      })
      .join('\n');
  }, [chars.length, uid]);
  const scatterStyle = (i: number): CSSProperties => ({
    animation: `scat-${uid}-${i} ${FONT_POOL.length * CYCLE_STEP}s linear infinite calc(var(--intro) + ${cycleAfter ?? 0}s)`,
  });

  const cycleStyle = (i: number) => {
    const vars: Record<string, string> = {
      '--cycle-at': `${cycleAfter}s`,
    };
    schedule.forEach((pick, k) => {
      const f = FONT_POOL[pick[i % pick.length]];
      vars[`--f${k}`] = `"${f.family}", sans-serif`;
      vars[`--w${k}`] = String(f.weight);
    });
    return vars as CSSProperties;
  };

  return (
    <span aria-label={text}>
      {chars.map((char, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="rise inline-block leading-[0]"
          style={{
            animationDelay: `calc(var(--intro) + ${i * stagger}s)`,
            animationDuration: `${duration}s`,
          }}
        >
          <span
            className="scatter inline-block"
            style={cycling && char.trim() ? scatterStyle(i) : undefined}
          >
            <span
              className={cycling && char.trim() ? 'cycle' : undefined}
              style={cycling ? cycleStyle(i) : undefined}
            >
              {char === ' ' ? ' ' : char}
            </span>
          </span>
        </span>
      ))}
      {cycling && <style>{scatterCss}</style>}
      {cycling && (
        // Renders the text once in every font so they are downloaded before the first swap.
        <span aria-hidden="true" className="pointer-events-none fixed left-0 top-0 opacity-0">
          {FONT_POOL.map((f) => (
            <span key={f.family} style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight }}>
              {text}
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
