import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "PartParity POC",
  description: "Procurement cost intelligence for manufacturers. Synthetic POC dashboard.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">
            <span className="ascentt-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>
              <span className="brand-name">PartParity</span>
              <span className="brand-sub"> by Ascentt POC</span>
            </span>
          </Link>
          <SiteNav />
        </header>
        <main className="page">{children}</main>
        <footer className="footer">
          <span>PartParity POC. Right price. Every plant. Every supplier.</span>
          <span>Synthetic data only. Identified opportunity is not guaranteed savings.</span>
        </footer>
      </body>
    </html>
  );
}
