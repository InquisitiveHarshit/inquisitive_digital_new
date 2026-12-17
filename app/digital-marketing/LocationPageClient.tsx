"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Header } from "@/components/layout/Header";
import {
  Breadcrumb,
  BrButton,
  CtaBlock,
  FaqItem,
  Reveal,
  TocAside,
  TocChips,
  useScrollSpy,
} from "./brutalist";
import { Analytics } from "@/lib/analytics";
import HeroAuditForm from "./HeroAuditForm";
import type { BlogLink, ChildLink, LocationDoc } from "./_lib/data";

const LEVEL_LABEL = { country: "Country", state: "State", city: "City" } as const;
const CHILD_LABEL = { country: "States", state: "Cities", city: "" } as const;

/** Server-rendered headline: visible on first paint (good LCP). Words settle in with CSS only, no JS and no opacity:0. */
function HeroWords({ text, accentFrom }: { text: string; accentFrom: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className={`dmh-w ${i >= accentFrom ? "dmh-accent" : ""}`} style={{ "--i": i } as React.CSSProperties}>{w}</span>
          {i < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </>
  );
}

const GRID: Record<string, string> = {
  "true-true": "lg:grid-cols-[200px_minmax(0,1fr)_210px]",
  "true-false": "lg:grid-cols-[260px_minmax(0,1fr)]",
  "false-true": "lg:grid-cols-[minmax(0,1fr)_210px]",
  "false-false": "",
};

const niceName = (n: string) => n.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

const toHtml = (text?: string) =>
  !text ? "" : text.includes("<") ? text : text.split("\n").filter((l) => l.trim()).map((l) => `<p>${l}</p>`).join("");

function Prose({ text, items }: { text?: string; items?: string[] }) {
  const html = toHtml(text);
  const list = (items || []).filter((i) => i.trim());
  const textHasList = /<(ul|ol)/i.test(text || "");
  return (
    <div className="br-prose">
      {html && <div dangerouslySetInnerHTML={{ __html: html }} />}
      {list.length > 0 && !textHasList && (
        <ul>
          {list.map((li, i) => <li key={i} dangerouslySetInnerHTML={{ __html: li }} />)}
        </ul>
      )}
    </div>
  );
}

export default function LocationPageClient({
  loc,
  ancestors,
  kids,
  blog,
}: {
  loc: LocationDoc;
  ancestors: { name: string; path: string }[];
  kids: ChildLink[];
  blog: BlogLink | null;
}) {
  const name = niceName(loc.name);
  const h1 = loc.title || `Digital Marketing Services in ${name}`;
  const sections = (loc.sections || []).filter((s) => s.heading || s.text || s.subsections?.length);
  const faqs = (loc.faqs || []).filter((f) => f.question && f.answer);

  const toc = useMemo(() => {
    const t: { id: string; label: string }[] = [];
    sections.filter((s) => s.heading).forEach((s, i) => t.push({ id: `s-${i}`, label: s.heading as string }));
    if (faqs.length) t.push({ id: "faq", label: "FAQs" });
    return t;
  }, [sections, faqs.length]);
  const active = useScrollSpy(toc.map((t) => t.id));

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Digital Marketing", href: "/digital-marketing" },
    ...ancestors.map((a) => ({ label: niceName(a.name), href: `/digital-marketing/${a.path}` })),
    { label: name },
  ];

  const introHtml = toHtml(loc.intro);

  return (
    <div className="dm">
      <Header />
      <main className="w-full bg-background pt-28 text-on-surface md:pt-32">
        {/* Hero */}
        <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
          <Breadcrumb items={crumbs} />
          <div className={`grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14`}>
            <div>
              <span className="br-tag dmh-in mb-5 inline-flex items-center gap-2">
                <MapPin size={12} strokeWidth={3} /> {LEVEL_LABEL[loc.level]} · Digital Marketing
              </span>
              <h1 className="font-display text-[2rem] font-black leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.35rem]">
                <HeroWords text={h1} accentFrom={Math.max(0, h1.split(" ").length - 2)} />
              </h1>
              {introHtml && (
                <div
                  className="dmh-in mt-5 max-w-xl text-[15px] leading-[1.7] text-on-surface-variant md:text-base [&_p]:mb-2.5 [&_p:last-child]:mb-0 line-clamp-6"
                  style={{ "--d": "160ms" } as React.CSSProperties}
                >
                  <div dangerouslySetInnerHTML={{ __html: introHtml }} />
                </div>
              )}
              <div className="dmh-in mt-7 flex flex-wrap gap-3" style={{ "--d": "240ms" } as React.CSSProperties}>
                <BrButton href="/contact-us" source={`dm_${loc.level}_hero`}>Get Free Consultation</BrButton>
                <BrButton href="/audit-form" ghost source={`dm_${loc.level}_hero`}>Free Website Audit</BrButton>
              </div>
            </div>
            <HeroAuditForm location={name} />
          </div>
        </div>

        <div className="mt-14 md:mt-20" />

        {toc.length > 0 && <TocChips items={toc} active={active} />}

        <div className={`mx-auto mt-14 grid w-full max-w-7xl gap-12 px-6 pb-24 md:px-10 lg:mt-20 ${GRID[`${toc.length > 0}-${kids.length > 0}`]}`}>
          {toc.length > 0 && <TocAside items={toc} active={active} />}

          <article className="min-w-0 space-y-16">
            {sections.map((s, i) => {
              const hasHeading = !!s.heading;
              const idx = sections.slice(0, i).filter((x) => x.heading).length;
              return (
                <section key={i} id={hasHeading ? `s-${idx}` : undefined} className="scroll-mt-28 border-t border-outline-variant pt-12 first:border-t-0 first:pt-0">
                  <Reveal>
                    {hasHeading && (
                      <div className="mb-6 flex items-start gap-4">
                        <span className="br-num text-5xl md:text-6xl">{String(i + 1).padStart(2, "0")}</span>
                        <h2 className="pt-1 font-display text-3xl font-black leading-[1.02] tracking-tight md:text-4xl">{s.heading}</h2>
                      </div>
                    )}
                    {s.subheading && <h3 className="mb-3 font-display text-xl font-bold tracking-tight">{s.subheading}</h3>}
                    <Prose text={s.text} items={s.listItems} />
                    {s.image?.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.image.url} alt={s.image.alt || s.heading || ""} className="br-card mt-4 w-full max-w-3xl object-cover" loading="lazy" />
                    )}
                  </Reveal>

                  {s.subsections && s.subsections.length > 0 && (
                    <div className="mt-8 grid gap-6 md:grid-cols-2">
                      {s.subsections.map((sub, k) => (
                        <Reveal key={k} delay={(k % 2) * 0.06}>
                          <div className="br-card br-card--hover h-full p-6">
                            {sub.subheading && <h3 className="mb-3 font-display text-lg font-bold text-brand-accent">{sub.subheading}</h3>}
                            <Prose text={sub.text} items={sub.listItems} />
                          </div>
                        </Reveal>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            {faqs.length > 0 && (
              <section id="faq" className="scroll-mt-28 border-t border-outline-variant pt-12">
                <Reveal>
                  <span className="br-tag mb-3 block">Answers</span>
                  <h2 className="font-display text-3xl font-black leading-[1.02] tracking-tight md:text-5xl">{loc.name} FAQs</h2>
                </Reveal>
                <div className="mt-9 space-y-4">
                  {faqs.map((f, i) => <FaqItem key={i} q={f.question} a={f.answer} html />)}
                </div>
              </section>
            )}

            <CtaBlock
              title={`Grow Your Business in ${loc.name}`}
              body={`Tell us about your goals and we will suggest practical next steps for your market in ${loc.name}, with no obligation.`}
            />

            <p className="text-sm text-on-surface-variant">
              <Link href="/digital-marketing" className="br-link font-bold" onClick={() => Analytics.trackNavigation({ link_text: "Back to digital marketing guide", link_url: "/digital-marketing", nav_location: "dm_back_link" })}>← Back to the complete digital marketing guide</Link>
            </p>
          </article>

          {kids.length > 0 && (
            <aside id="explore" className="scroll-mt-28">
              <nav aria-label={`${CHILD_LABEL[loc.level]} in ${loc.name}`} className="dm-kids br-card p-2.5 lg:sticky lg:top-28">
                <p className="br-tag px-2.5 pb-0.5 pt-1.5">Explore</p>
                <h2 className="px-2.5 pb-2 font-display text-sm font-black leading-tight tracking-tight">
                  {CHILD_LABEL[loc.level]} in {loc.name}
                </h2>
                <ul className="max-h-[60vh] space-y-0.5 overflow-y-auto">
                  {kids.map((k, i) => (
                    <li key={k.path} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                      <Link href={`/digital-marketing/${k.path}`} onClick={() => Analytics.trackNavigation({ link_text: k.name, link_url: `/digital-marketing/${k.path}`, nav_location: `dm_${loc.level}_children` })}>
                        <span>{k.name}</span>
                        <ArrowUpRight size={15} strokeWidth={3} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
