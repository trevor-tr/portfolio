import { useMemo, type CSSProperties } from 'react';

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
            className={cycling && char.trim() ? 'cycle' : undefined}
            style={cycling ? cycleStyle(i) : undefined}
          >
            {char === ' ' ? ' ' : char}
          </span>
        </span>
      ))}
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
