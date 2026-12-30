"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  ["Dashboard", "/"],
  ["Commodity", "/commodity"],
  ["Plant", "/plant"],
  ["Supplier", "/supplier"],
  ["Action Center", "/actions"],
] as const;

export default function SiteNav() {
  const pathname = usePathname();
  return (
    <nav className="nav" aria-label="Main navigation">
      {nav.map(([label, href]) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
