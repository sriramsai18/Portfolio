import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Facts from "@/components/Facts";
import Tags from "@/components/Tags";
import { getSlugs, getStudy, getWork } from "@/lib/work";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = async () => (await getSlugs()).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { meta } = await getStudy((await params).slug);
  return { title: meta.title, description: meta.summary, openGraph: { title: meta.title, description: meta.summary } };
}

export default async function StudyPage({ params }: Props) {
  const { slug } = await params;
  const { Body, meta } = await getStudy(slug);
  const all = await getWork();
  const next = all[(all.findIndex((w) => w.slug === slug) + 1) % all.length];

  return (
    <article className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-6">
      <h1 className="max-w-[18ch] text-4xl font-extrabold tracking-tight sm:text-6xl">{meta.title}</h1>
      <p className="mt-5 max-w-[60ch] text-lg text-muted">{meta.summary}</p>

      <Image src={meta.still} alt={meta.stillAlt} width={1600} height={700} priority sizes="(min-width: 1200px) 1152px, 100vw"
        className="mt-8 aspect-[16/9] w-full object-cover sm:aspect-[16/7]" />

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
        <div className="study sheet p-6 sm:p-10"><Body /></div>
        <aside className="flex flex-col gap-7 lg:sticky lg:top-24 lg:self-start">
          <Facts facts={meta.facts} />
          <div className="flex flex-wrap gap-3">
            {meta.links.map((l, i) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${i ? "" : "btn-main"}`}>{l.label}</a>
            ))}
          </div>
          <div>
            <h2 className="mb-1 text-base font-bold">Built with</h2>
            <Tags items={meta.tags} />
          </div>
          <p className="text-sm text-muted">{meta.date}</p>
        </aside>
      </div>

      <Link href={`/work/${next.slug}`} className="group mt-16 block border-t border-rule pt-6">
        <span className="text-muted">Next project</span>
        <span className="block font-display text-2xl font-bold group-hover:text-blue">{next.title}</span>
      </Link>
    </article>
  );
}
