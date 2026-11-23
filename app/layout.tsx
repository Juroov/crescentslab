import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crescents Lab | Create scents with love",
  description: "Small-batch eau de parfum from Crescents Lab. Clean notes, honest prices, made with love.",
  icons: { icon: "/crescent.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
