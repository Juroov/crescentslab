"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./ui-icon";

const sections = [
  { label: "Home", href: "/#top", section: ".hero" },
  { label: "Perfumes", href: "/perfumes", section: "#perfumes" },
  { label: "About", href: "/#about", section: "#about" },
  { label: "Fragrance guide", href: "/#guide", section: "#guide" },
  { label: "Contact", href: "/#contact", section: "#contact" },
];

export function HeaderNav() {
  const isHome = usePathname() === "/";
  const [current, setCurrent] = useState("/#top");
  const [open, setOpen] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHome) return;
    const hrefs = new Map<Element, string>();
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting);
      const href = entry && hrefs.get(entry.target);
      if (href) setCurrent(href);
    }, { rootMargin: "-25% 0px -64% 0px" });
    for (const { section, href } of sections) {
      const element = document.querySelector(section);
      if (!element) continue;
      hrefs.set(element, href);
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !navigation.current?.contains(event.target)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    const desktop = matchMedia("(min-width: 721px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);

  return (
    <>
      <div className="header-navigation" ref={navigation}>
        <button className="menu-toggle" type="button" ref={trigger} aria-expanded={open} aria-controls="main-nav"
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><Icon name={open ? "close" : "menu"} /></button>
        <nav id="main-nav" className="main-nav" data-open={open} aria-label="Main navigation">
          {sections.map(({ label, href }) => {
            const active = isHome && current === href ? "location" : !isHome && href === "/perfumes" ? "page" : undefined;
            return <Link href={href} key={href} aria-current={active} onClick={() => setOpen(false)}>{label}</Link>;
          })}
        </nav>
      </div>
      <Link className="button button--secondary header-cta" href="/#contact" aria-current={isHome && current === "/#contact" ? "location" : undefined}>Contact <Icon name="arrow" /></Link>
    </>
  );
}
