import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "PartParity POC",
  description: "Procurement cost intelligence for manufacturers. Synthetic POC dashboard.",
};

const nav = [
  ["Dashboard", "/"],
  ["Commodity", "/commodity"],
  ["Plant", "/plant"],
  ["Supplier", "/supplier"],
  ["Findings", "/findings"],
  ["Data", "/data"],
  ["Methodology", "/methodology"],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link className="brand" href="/">
            <span className="ascentt-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>
              <span className="brand-name">PartParity</span>
              <span className="brand-sub"> by Ascentt POC</span>
            </span>
          </Link>
          <nav className="nav" aria-label="Main navigation">
            {nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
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
