import Image from "next/image";
import type { Perfume } from "../featured-perfumes";
import { Crescent } from "./brand";

type BottleLabel = Pick<Perfume, "name" | "notes" | "size"> & Partial<Pick<Perfume, "tone">>;

export function Packshot({ perfume, eager = false, decorative = false }: {
  perfume: BottleLabel;
  eager?: boolean;
  decorative?: boolean;
}) {
  return (
    <span className={`packshot${perfume.tone ? ` packshot--${perfume.tone}` : ""}`} aria-hidden={decorative || undefined}>
      <Image src="/images/silver-bottle.webp" alt={decorative ? "" : `Crescents Lab ${perfume.name} bottle`} width={559} height={1320}
        loading={eager ? "eager" : "lazy"} unoptimized />
      <span className="packshot-liquid" aria-hidden="true" />
      <span className="packshot-label" aria-hidden="true">
        <span className="packshot-notes"><Crescent /><span>{perfume.notes.join(" · ")}</span></span>
        <span className="packshot-title">
          <span className="packshot-type">Inspired by</span>
          <span className="packshot-scent">{perfume.name}</span>
          <span className="packshot-type">Eau de parfum</span>
        </span>
        <span className="packshot-signature">Crescents Lab<small>{perfume.size}</small></span>
      </span>
    </span>
  );
}
