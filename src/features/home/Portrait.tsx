import { useRef } from 'react';

const NAME = 'portrait'; // view-transition-name shared by the thumbnail and the enlarged figure

/** Placeholder tile until a real image is passed in via `src`. */
function Tile({ src, label }: { src?: string; label: string }) {
  return src ? (
    <img src={src} alt={label} className="size-full object-cover object-top" />
  ) : (
    <div className="flex size-full items-end bg-[#6f9c8c] p-2.5 text-xs uppercase tracking-[0.08em] text-ink">
      {label}
    </div>
  );
}

/**
 * Grayscale thumbnail that enlarges from its own position on click. A native <dialog> provides the
 * modal behaviour (focus trap, Escape, backdrop); a View Transition animates the thumbnail into the
 * figure. Browsers without View Transitions open and close it instantly.
 */
export function Portrait({ src }: { src?: string }) {
  const label = 'Portrait';
  const thumbRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const toggle = (opening: boolean) => {
    const thumb = thumbRef.current!;
    const dialog = dialogRef.current!;
    const figure = figureRef.current!;
    if (busy.current) return;

    const from = opening ? thumb : figure;
    const to = opening ? figure : thumb;
    const swap = () => {
      from.style.viewTransitionName = '';
      to.style.viewTransitionName = NAME;
      thumb.style.visibility = opening ? 'hidden' : '';
      if (opening) dialog.showModal();
      else dialog.close();
    };

    if (!document.startViewTransition) {
      swap();
      to.style.viewTransitionName = '';
      return;
    }
    busy.current = true;
    from.style.viewTransitionName = NAME; // the "before" snapshot
    void document
      .startViewTransition(swap)
      .finished.catch(() => {})
      .then(() => {
        to.style.viewTransitionName = '';
        busy.current = false;
      });
  };

  return (
    <>
      <button
        ref={thumbRef}
        type="button"
        onClick={() => toggle(true)}
        aria-label="Enlarge portrait"
        className="float-right mb-4 ml-6 block h-[184px] w-[150px] cursor-zoom-in overflow-hidden grayscale transition-[filter] duration-300 hover:grayscale-0"
      >
        <Tile src={src} label={label} />
      </button>

      <dialog
        ref={dialogRef}
        aria-label={label}
        onClick={() => toggle(false)}
        onCancel={(e) => {
          e.preventDefault(); // Escape: close through the transition instead
          toggle(false);
        }}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/80"
      >
        <div
          ref={figureRef}
          className="relative aspect-[150/184] w-[min(90vw,calc(80dvh*0.815),590px)] cursor-zoom-out overflow-hidden"
        >
          <Tile src={src} label={label} />
        </div>
        <button
          type="button"
          className="fixed right-6 top-6 py-3.5 text-[13px] uppercase tracking-[0.08em] text-[#ededea] md:right-12"
        >
          Close
        </button>
      </dialog>
    </>
  );
}
