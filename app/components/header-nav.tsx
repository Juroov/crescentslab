"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHomeSection } from "./home-sections";
import { Icon } from "./ui-icon";

const sections = [
  { label: "Home", href: "/#top", section: "top" },
  { label: "Perfumes", href: "/perfumes", section: "perfumes" },
  { label: "About", href: "/#about", section: "about" },
  { label: "Fragrance guide", href: "/#guide", section: "guide" },
  { label: "Inquiries", href: "/#contact", section: "contact" },
];

export function HeaderNav() {
  const isHome = usePathname() === "/";
  const current = useHomeSection(isHome);
  const [open, setOpen] = useState(false);
  const navigation = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const enableSmoothAnchors = () => {
      // Let the browser restore the initial fragment or history position first.
      frame = requestAnimationFrame(() => {
        document.documentElement.setAttribute("data-scroll-ready", "");
      });
    };
    if (document.readyState === "complete") enableSmoothAnchors();
    else window.addEventListener("load", enableSmoothAnchors, { once: true });
    return () => {
      window.removeEventListener("load", enableSmoothAnchors);
      cancelAnimationFrame(frame);
      document.documentElement.removeAttribute("data-scroll-ready");
    };
  }, []);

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
          {sections.map(({ label, href, section }) => {
            const active = isHome && current === section ? "location" : !isHome && href === "/perfumes" ? "page" : undefined;
            return <Link href={href} key={href} aria-current={active} onClick={() => setOpen(false)}>{label}</Link>;
          })}
        </nav>
      </div>
      <Link className="button button--secondary header-cta" href="/#contact" aria-current={isHome && current === "contact" ? "location" : undefined}>Inquiries <Icon name="arrow" /></Link>
    </>
  );
}
