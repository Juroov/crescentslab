import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "./components/brand";
import { HeaderNav } from "./components/header-nav";
import { Icon } from "./components/ui-icon";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crescents Lab | Create scents with love",
  description: "Explore the Crescents Lab perfume collection and discover every scent from first spray to drydown.",
  icons: { icon: "/crescent.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body id="top">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <header className="header">
          <div className="container header-inner">
            <Wordmark />
            <HeaderNav />
          </div>
        </header>
        {children}
        <footer className="footer">
          <div className="container footer-inner">
            <Wordmark />
            <nav aria-label="Footer">
              <Link href="/perfumes">Perfumes</Link>
              <Link href="/#about">About</Link>
              <Link href="/#guide">Fragrance guide</Link>
              <Link href="/#contact">Inquiries</Link>
            </nav>
            <a className="back-to-top" href="#top">Back to top <Icon name="up" /></a>
          </div>
        </footer>
      </body>
    </html>
  );
}
