import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import AskPipeline from "@/components/AskPipeline";
import AskStill from "@/components/AskStill";
import Facts from "@/components/Facts";
import HeroPoster from "@/components/HeroPoster";
import ScrollStory from "@/components/ScrollStory";
import Still from "@/components/Still";
import Tags from "@/components/Tags";
import { CERTIFICATIONS, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, TOOLS } from "@/content/site";
import { getWork } from "@/lib/work";

export default async function Home() {
  const work = await getWork();

  return (
    <ScrollStory>
      <section data-stop className="hero relative flex min-h-[calc(100svh-6rem)] flex-col justify-end sm:min-h-[calc(100svh-3.3rem)] lg:justify-center">
        <div className="absolute inset-0 overflow-hidden"><HeroPoster /></div>
        {/* Keeps the words on solid ground, away from the moving slips. */}
        <div className="absolute inset-0 max-lg:hidden bg-gradient-to-r from-ground from-42% to-transparent to-62%" />
        <div className="relative h-[36svh] shrink-0 lg:hidden" />
        <div className="relative h-20 shrink-0 bg-gradient-to-t from-ground to-transparent lg:hidden" />
        <div className="relative max-lg:bg-ground">
          <div className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6 lg:pb-0">
          <div className="flex max-w-[34rem] flex-col items-start gap-5">
            <h1 className="text-[2.3rem] font-extrabold tracking-tight min-[380px]:text-[2.6rem] sm:text-6xl">{PROFILE.headline}</h1>
            <p className="text-lg text-muted">{PROFILE.bio}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#work" className="btn btn-main">View projects</a>
              <a href={PROFILE.resume} target="_blank" rel="noreferrer" className="btn">Open resume</a>
            </div>
          </div>
          </div>
        </div>
      </section>

      <div id="work">
        {work.map((w, i) => (
          <Fragment key={w.slug}>
          {/* The sample questions run through Redletter, so they stand right before it. */}
          {w.slug === "redletter" && (
            <section data-stop aria-label="How a question is answered" className="ask relative mx-auto max-w-[1200px] px-4 pb-24 pt-[42svh] sm:px-6 flex flex-col-reverse lg:min-h-svh lg:flex-row lg:items-center lg:gap-8 lg:py-24">
              <div className="shrink-0 lg:w-[33rem]"><AskPipeline /></div>
              <AskStill />
            </section>
          )}
          <section data-stop
            className={`mx-auto grid max-w-[1200px] px-4 pb-24 sm:px-6 lg:min-h-svh lg:grid-cols-2 lg:items-center lg:gap-12 lg:py-24`}>
            <div className={`slot h-[46svh] py-6 lg:h-[60svh] ${i % 2 ? "" : "lg:order-2"}`}><Still src={w.still} alt={w.stillAlt} /></div>
            <article className="sheet flex flex-col gap-5 p-5 sm:p-8">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{w.title}</h2>
                <p className="mt-3 text-lg">{w.summary}</p>
              </div>
              <Facts facts={w.facts} />
              <Tags items={w.tags} />
              <div className="flex flex-wrap gap-3">
                <Link href={`/work/${w.slug}`} className="btn btn-main" aria-label={`Read case study: ${w.title}`}>Read case study</Link>
                {w.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn" aria-label={`${l.label}: ${w.title}`}>{l.label}</a>
                ))}
              </div>
            </article>
          </section>
          </Fragment>
        ))}
      </div>

      <div data-stop data-cover className="bg-ground">
        <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
          <section className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
            <Image src={PROFILE.photo} alt={PROFILE.name} width={1024} height={1195} sizes="300px" className="aspect-[6/7] w-full max-w-[300px] object-cover object-top" />
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Tools I use</h2>
              <dl className="mt-5">
                {TOOLS.map((t) => (
                  <div key={t.group} className="border-t border-rule py-4 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="font-semibold">{t.group}</dt>
                    <dd className="text-muted">{t.items.join(", ")}</dd>
                  </div>
                ))}
              </dl>
              <h2 className="mt-10 text-2xl font-bold">Education</h2>
              <ul className="mt-3">
                {EDUCATION.map((e) => (
                  <li key={e.title} className="border-t border-rule py-4 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <span className="text-muted">{e.detail}</span>
                    <span><strong className="font-semibold">{e.title}</strong><br /><a className="link" href={e.href} target="_blank" rel="noreferrer">{e.place}</a></span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="mt-20 grid gap-14 lg:grid-cols-2 lg:gap-16">
            <section>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Experience</h2>
              <ul className="mt-5">
                {EXPERIENCE.map((e) => (
                  <li key={e.org} className="border-t border-rule py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <strong className="font-semibold">{e.role}, {e.org}</strong>
                      <span className="text-sm text-muted">{e.period}</span>
                    </div>
                    {e.note && <p className="text-muted">{e.note}</p>}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Certifications</h2>
              <ul className="mt-5">
                {CERTIFICATIONS.map((c) => (
                  <li key={c.href} className="border-t border-rule py-4">
                    <a className="link font-semibold" href={c.href} target="_blank" rel="noreferrer">{c.title}</a>
                    <p className="text-muted">{c.issuer}{c.date && `, ${c.date}`}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-14 flex flex-wrap gap-3">
            <Link href="/projects" className="btn">See all {work.length + PROJECTS.length} projects</Link>
            <Link href="/documents" className="btn">See my certificates and mark sheets</Link>
          </div>
        </div>
      </div>

      <section id="contact" data-stop className="ask mx-auto max-w-[1200px] px-4 pb-24 pt-[44svh] sm:px-6 lg:flex lg:min-h-[86svh] lg:items-center lg:py-24">
        <div className="sheet flex flex-col items-start gap-5 p-6 sm:p-10 lg:w-[30rem]">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Hiring interns? Write to me.</h2>
          <p className="text-lg text-muted">I'm looking for internships in AI engineering and data engineering.</p>
          <div className="flex flex-wrap gap-3">
            <a href={`mailto:${PROFILE.email}`} className="btn btn-main">Email me</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn">LinkedIn</a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn">GitHub</a>
          </div>
        </div>
      </section>
    </ScrollStory>
  );
}
