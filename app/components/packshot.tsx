import Image from "next/image";
import type { Perfume } from "../featured-perfumes";
import { Crescent } from "./brand";

type BottleLabel = Pick<Perfume, "name" | "notes" | "size"> & Partial<Pick<Perfume, "tone">>;

export function Packshot({ perfume, eager = false, decorative = false }: {
  perfume: BottleLabel;
  eager?: boolean;
  decorative?: boolean;
}) {
  const scent = perfume.name.toUpperCase();
  const notes = perfume.notes.join(" · ").toUpperCase();

  return (
    <span className={`packshot${perfume.tone ? ` packshot--${perfume.tone}` : ""}`} aria-hidden={decorative || undefined}>
      <Image src="/images/silver-bottle.webp" alt={decorative ? "" : `Crescents Lab ${perfume.name} bottle`} width={558} height={1320}
        loading={eager ? "eager" : "lazy"} unoptimized />
      <span className="packshot-liquid" aria-hidden="true" />
      <svg className="packshot-label" viewBox="0 0 558 1320" aria-hidden="true" focusable="false">
        <svg x="19" y="644" width="48" height="48"><Crescent /></svg>
        <text className="packshot-notes" x="79" y="675" fontSize={Math.min(22, 722 / notes.length)}>{notes}</text>
        <path d="M6 713H552" stroke="currentColor" strokeWidth="1.5" opacity=".3" />
        <g textAnchor="middle">
          <text className="packshot-type" x="279" y="759">INSPIRED BY</text>
          <text className="packshot-scent" x="279" y="815" fontSize={Math.min(41, 736 / scent.length)}>{scent}</text>
          <text className="packshot-type" x="279" y="856">EAU DE PARFUM</text>
          <text className="packshot-signature" x="279" y="947">Crescents Lab</text>
          <text className="packshot-notes" x="279" y="982" fontSize="22">{perfume.size}</text>
        </g>
      </svg>
    </span>
  );
}
