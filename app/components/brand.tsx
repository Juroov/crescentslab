import Link from "next/link";

export function Crescent({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M26 6a15 15 0 1 0 0 28a12 12 0 1 1 0-28z" />
      <path className="crescent-star" d="M33 7l1.7 4.3 4.3 1.7-4.3 1.7L33 19l-1.7-4.3L27 13l4.3-1.7z" />
    </svg>
  );
}

export function Wordmark() {
  return <Link className="wordmark" href="/#top"><Crescent />Crescents Lab</Link>;
}
