import { PROFILE } from "@/content/site";

const LINKS = [
  ["GitHub", PROFILE.github],
  ["LinkedIn", PROFILE.linkedin],
  ["Hugging Face", PROFILE.huggingface],
  ["Credly", PROFILE.credly],
];

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-rule bg-ground">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 px-4 py-4 text-[0.95rem] sm:px-6">
        <a href={`mailto:${PROFILE.email}`} className="flex min-h-11 items-center hover:text-blue">{PROFILE.email}</a>
        {LINKS.map(([label, href]) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="flex min-h-11 items-center hover:text-blue">{label}</a>
        ))}
        <span className="text-muted sm:ml-auto">Last updated {PROFILE.updated}</span>
      </div>
    </footer>
  );
}
