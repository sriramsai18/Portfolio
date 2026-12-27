import type { Metadata } from "next";
import { DOCUMENTS, PROFILE } from "@/content/site";

export const metadata: Metadata = { title: "Documents", description: "Resume, degree documents and school certificates of Sriram Sai." };

const requestLink = (title: string) => `mailto:${PROFILE.email}?subject=${encodeURIComponent(`Document request: ${title}`)}`;

export default function DocumentsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-6">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">Documents</h1>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="max-w-[50ch] text-lg text-muted">My AI engineer resume covers experience, projects and skills.</p>
        <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="btn btn-main">Open resume</a>
      </div>

      {DOCUMENTS.map(({ group, items }) => (
        <section key={group} className="mt-12">
          <h2 className="mb-4 text-2xl font-bold">{group}</h2>
          <ul className="sheet px-5 sm:px-8">
            {items.map((d) => (
              <li key={d.title} className="flex flex-wrap items-center justify-between gap-3 border-t border-rule py-5 first:border-t-0">
                <div>
                  <h3 className="text-lg font-bold">{d.title}</h3>
                  <p className="text-muted">{d.detail}</p>
                </div>
                {d.href
                  ? <a href={d.href} target="_blank" rel="noreferrer" className="btn" aria-label={`Open PDF: ${d.title}`}>Open PDF</a>
                  : <a href={requestLink(d.title)} className="btn" aria-label={`Request by email: ${d.title}`}>Request by email</a>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
