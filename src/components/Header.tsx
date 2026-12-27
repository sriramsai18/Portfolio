"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROFILE } from "@/content/site";

const LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/documents", label: "Documents" },
];

export default function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-ground">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-2 px-4 py-1 sm:px-6">
        <Link href="/" className="mr-auto flex min-h-11 items-center font-display text-lg font-extrabold">{PROFILE.name}</Link>
        <nav aria-label="Main" className="flex items-center text-[0.9rem] font-medium max-sm:-mx-1.5 sm:text-[0.95rem] max-sm:w-full max-sm:justify-between">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}
              className="flex min-h-11 items-center whitespace-nowrap px-1.5 text-muted hover:text-ink aria-[current]:text-ink aria-[current]:underline aria-[current]:underline-offset-8 sm:px-3">
              {l.label}
            </Link>
          ))}
          <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="flex min-h-11 items-center whitespace-nowrap px-1.5 text-muted hover:text-ink sm:px-3">Resume</a>
          <a href={`mailto:${PROFILE.email}`} className="flex min-h-11 items-center whitespace-nowrap px-1.5 text-blue hover:text-ink sm:px-3">Email me</a>
        </nav>
      </div>
    </header>
  );
}
