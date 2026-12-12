import { useEffect, useRef } from 'react';
import { AnimatedText, revealTime } from '@/components/ui/AnimatedText';
import { RedactedText, type Part } from '@/components/ui/Redacted';
import { Portrait } from '@/features/home/Portrait';

const summary: Part[] = [
  'Trev is the subject of this file. First logged in the city archive under the name ',
  8,
  ', the subject is described as quiet, observant, and rarely seen without a ',
  7,
  '. Records show that Trev ',
  14,
  ' after the incident at ',
  10,
  '.',
];
const background: Part[] = [
  'Very little is confirmed. Witnesses place the subject near the ',
  9,
  ' on the night of ',
  8,
  ', though no visit was ever recorded. The investigator assigned to the case ',
  12,
  ' and has not filed since.',
];
const restricted: Part[] = ['Further details are restricted. See case ', 6, '.'];
const pageOf: Part[] = ['Page 1 of ', 3];
const handledBy: Part[] = ['Handled by ', 8];

const TITLE = 'Trev';
const ARTICLE_DURATION = 0.75; // seconds
const CYCLE_DELAY = 1.75; // seconds between the article landing and the first font change

const headingClass = 'mb-2 uppercase tracking-[0.02em] underline underline-offset-[3px]';

export default function Home() {
  const articleRef = useRef<HTMLElement>(null);

  // The article starts translated 50px down, which would briefly create page scroll. index.html adds
  // `intro-lock` (overflow: hidden) to <html> before first paint; release it once the article lands.
  useEffect(() => {
    const article = articleRef.current;
    const root = document.documentElement;
    const unlock = () => root.classList.remove('intro-lock');
    // No animation (e.g. reduced motion) means no animationend, so release immediately.
    if (!article || getComputedStyle(article).animationName === 'none') {
      unlock();
      return;
    }
    article.addEventListener('animationend', unlock, { once: true });
    article.addEventListener('animationcancel', unlock, { once: true });
    return () => {
      article.removeEventListener('animationend', unlock);
      article.removeEventListener('animationcancel', unlock);
      unlock();
    };
  }, []);

  return (
    <section className="flex flex-1 flex-col gap-12 px-6 pb-10 pt-4 lg:flex-row lg:px-12 lg:pb-12">
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-12">
        <div>
          <div className="flex justify-between border-b border-line pb-4 text-[13px] uppercase tracking-[0.08em] text-muted">
            <span>(01) Case file</span>
            <span>No. 001</span>
          </div>
        </div>
        <div>
          <h1 className="h-[0.8em] whitespace-nowrap text-[clamp(64px,min(19vw,31dvh),280px)] font-bold leading-[0.8] tracking-[-0.05em]">
            <AnimatedText
              text={TITLE}
              cycleAfter={revealTime(TITLE.length) + ARTICLE_DURATION + CYCLE_DELAY}
            />
          </h1>
          <div className="mt-10 flex items-center gap-6 text-[13px] uppercase tracking-[0.08em]">
            <span className="text-muted">Episode 2026</span>
          </div>
        </div>
      </div>

      <article
        ref={articleRef}
        // Rises right after the heading finishes; the font cycle (see AnimatedText) starts once the article has landed.
        style={{
          animationDelay: `calc(var(--intro) + ${revealTime(TITLE.length)}s)`,
          animationDuration: `${ARTICLE_DURATION}s`,
        }}
        className="rise flex w-full flex-none flex-col justify-between gap-8 border border-line bg-paper p-6 text-[18px] leading-[1.45] text-ink lg:w-[640px] lg:p-10 dark:border-transparent"
      >
        <div>
          <Portrait src="/portrait.png" />
          <p className={headingClass}>Summary:</p>
          <p className="mb-6">
            <RedactedText parts={summary} />
          </p>
          <p className={headingClass}>Background:</p>
          <p className="mb-6">
            <RedactedText parts={background} />
          </p>
          <p>
            <RedactedText parts={restricted} />
          </p>
        </div>
        <div className="flex justify-between border-t border-[#b9b7af] pt-4 text-[13px] uppercase tracking-[0.08em] text-[#3d3c38]">
          <span>
            <RedactedText parts={pageOf} />
          </span>
          <span>
            <RedactedText parts={handledBy} />
          </span>
        </div>
      </article>
    </section>
  );
}
