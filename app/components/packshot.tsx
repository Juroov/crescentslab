import Image from "next/image";
import type { Perfume } from "../featured-perfumes";
import { Crescent } from "./brand";

export function Packshot({ perfume, eager = false }: { perfume: Perfume; eager?: boolean }) {
  return (
    <span className={`packshot packshot--${perfume.tone}`}>
      <Image src="/images/silver-bottle.webp" alt={`Crescents Lab ${perfume.name} bottle`} width={559} height={1320}
        loading={eager ? "eager" : "lazy"} unoptimized />
      <span className="packshot-liquid" aria-hidden="true" />
      <span className="packshot-label" aria-hidden="true">
        <span className="packshot-notes"><Crescent />{perfume.notes.join(" · ")}</span>
        <span className="packshot-type">EAU DE PARFUM</span>
        <span className="packshot-name">Crescents Lab<small>{perfume.size}</small></span>
      </span>
    </span>
  );
}
