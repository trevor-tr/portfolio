/** Decorative redaction block. Width is in `ch`, height follows the surrounding text. */
export function Redacted({ width }: { width: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-[1.2em] bg-ink align-[-0.15em]"
      style={{ width: `${width}ch` }}
    />
  );
}

/** A translated sentence as parts: strings are text, numbers are redaction widths in `ch`. */
export type Part = string | number;

export function RedactedText({ parts }: { parts: Part[] }) {
  return <>{parts.map((p, i) => (typeof p === 'number' ? <Redacted key={i} width={p} /> : p))}</>;
}
