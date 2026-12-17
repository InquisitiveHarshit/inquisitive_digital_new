"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, MapPin, X } from "lucide-react";
import { Header } from "@/components/layout/Header";
import DMHero from "./DMHero";
import {
  CtaBlock,
  DataTable,
  FaqItem,
  P,
  Reveal,
  Section,
  TocAside,
  TocChips,
  useScrollSpy,
} from "./brutalist";
import {
  AGENCY,
  BENEFITS,
  CHANNELS,
  COMPARISON,
  FAQS,
  FUNNEL,
  GOAL_TABLE,
  INDUSTRIES,
  METRICS,
  MISTAKES,
  SEO_AI_NOTE,
  STRATEGY,
  TOC,
  TOOLS,
  TRENDS,
} from "./content";

export interface LocationHub {
  name: string;
  path: string;
  level: "country" | "state" | "city";
  parentPath?: string;
}

const TOC_IDS = TOC.map((t) => t.id);

export default function DigitalMarketingClient({ hubs = [] }: { hubs?: LocationHub[] }) {
  const active = useScrollSpy(TOC_IDS);
  const countries = hubs.filter((h) => h.level === "country");

  return (
    <div className="dm">
      <Header />
      <main className="w-full bg-background pt-28 text-on-surface md:pt-32">
        {/* ───────── Hero ───────── */}
        <DMHero />

        <div className="mt-8 md:mt-12" />

        <TocChips items={TOC.map((t) => ({ id: t.id, label: t.label }))} active={active} />

        {/* ───────── Body ───────── */}
        <div className="mx-auto mt-14 grid w-full max-w-7xl gap-12 px-6 pb-24 md:px-10 lg:mt-20 lg:grid-cols-[260px_1fr]">
          <TocAside items={TOC.map((t) => ({ id: t.id, label: t.label }))} active={active} />
          <article className="min-w-0">
            {/* 1 */}
            <Section id="what-is-digital-marketing" eyebrow="01 / The basics" title="What Is Digital Marketing?">
              <div className="space-y-5">
                <P>Digital marketing is the practice of promoting a business, brand, product or service through online channels such as search engines, social media, websites, email, video and paid advertising, with the goal of attracting the right people and turning them into customers.</P>
                <P>In simple words, if a marketing activity reaches people through the internet or a digital device, it is digital marketing. A business ranking on Google, a brand running Instagram ads, a company sending a WhatsApp offer and a clinic collecting reviews on Google Maps are all examples.</P>
                <P>Unlike traditional marketing, which relies on print, hoardings, TV and radio, digital marketing lets you target specific audiences, track exactly what is working, and adjust your budget in real time.</P>
              </div>
              <h3 className="mb-5 mt-12 font-display text-2xl font-bold tracking-tight">Digital vs Traditional Marketing</h3>
              <DataTable head={COMPARISON.head} rows={COMPARISON.rows} />
              <div className="mt-8">
                <P>Both have a place, but for most small and mid-sized businesses, digital marketing offers a clearer return on every rupee or dollar spent.</P>
              </div>
            </Section>

            {/* 2 */}
            <Section id="why-it-matters" eyebrow="02 / The case" title="Why Digital Marketing Matters">
              <P>Before buying almost anything, people search, compare, read reviews and check social profiles. If your business is not visible at those moments, a competitor will be. Here is what a good digital marketing program does for a business:</P>
              <div className="mt-9 grid gap-6 sm:grid-cols-2">
                {BENEFITS.map((b, i) => (
                  <Reveal key={b.title} delay={(i % 2) * 0.06}>
                    <div className="br-card br-card--hover h-full p-6">
                      <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-brand-accent/15 text-brand-accent">
                        <Check size={15} strokeWidth={3} />
                      </span>
                      <h3 className="font-display text-lg font-bold leading-snug tracking-tight">{b.title}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-on-surface-variant">{b.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </Section>

            {/* 3 */}
            <Section id="types" eyebrow="03 / The channels" title="Types of Digital Marketing">
              <P>Digital marketing is not one activity. It is a set of channels that work best together. Here is how each one works and who it suits.</P>
              <ol className="mt-10 space-y-8">
                {CHANNELS.map((c, i) => (
                  <li key={c.id}>
                    <Reveal>
                      <div className="br-card br-card--hover grid gap-4 p-6 md:grid-cols-[84px_1fr] md:p-8">
                        <span className="br-num text-5xl md:text-6xl">{String(i + 1).padStart(2, "0")}</span>
                        <div>
                          <h3 className="font-display text-xl font-bold leading-tight tracking-tight md:text-2xl">{c.title}</h3>
                          <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-on-surface-variant">
                            {c.intro.map((t, k) => <p key={k}>{t}</p>)}
                            {c.bullets && (
                              <ul className="space-y-2">
                                {c.bullets.map((b) => {
                                  const [lead, ...rest] = b.split(": ");
                                  const hasLead = rest.length > 0 && lead.length < 40;
                                  return (
                                    <li key={b} className="flex gap-3">
                                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
                                      <span>
                                        {hasLead ? (<><strong className="font-extrabold text-on-surface">{lead}:</strong> {rest.join(": ")}</>) : b}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            {c.after?.map((t, k) => <p key={k}>{t}</p>)}
                            {c.id === "seo" && <p>{SEO_AI_NOTE}</p>}
                          </div>
                          {c.bestFor && (
                            <p className="mt-4 rounded-xl border border-brand-accent/25 bg-brand-accent/[0.06] px-4 py-3 text-sm leading-relaxed text-on-surface">
                              <strong className="font-bold text-brand-accent">Best for: </strong>{c.bestFor}
                            </p>
                          )}
                          {c.link && (
                            <Link href={c.link.href} className="group mt-4 inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-wide text-on-surface">
                              <span className="br-link">{c.link.label}</span>
                              <ArrowUpRight size={16} strokeWidth={3} className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>

              <h3 className="mb-5 mt-16 font-display text-2xl font-bold tracking-tight">Which Channel Should You Start With?</h3>
              <DataTable head={GOAL_TABLE.head} rows={GOAL_TABLE.rows} />
              <div className="mt-8">
                <P>Most businesses get the best results by combining two or three channels rather than trying everything at once.</P>
              </div>
            </Section>

            {/* 4 */}
            <Section id="funnel" eyebrow="04 / The journey" title="The Digital Marketing Funnel">
              <P>A customer rarely buys on the first visit. The marketing funnel describes the journey from first contact to loyal customer, and each stage needs a different approach.</P>
              <div className="mt-10 space-y-5">
                {FUNNEL.map((f, i) => (
                  <Reveal key={f.stage} delay={i * 0.05}>
                    <div className="br-card br-card--hover p-5 md:p-6" style={{ marginRight: `${i * 7}%` }}>
                      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="br-num text-4xl">0{i + 1}</span>
                        <h3 className="font-display text-xl font-bold tracking-tight">{f.stage}</h3>
                        <span className="text-sm text-on-surface-variant">{f.who}</span>
                      </div>
                      <dl className="mt-3 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-[1.4fr_1fr]">
                        <div><dt className="inline font-semibold text-on-surface">Channels: </dt><dd className="inline text-on-surface-variant">{f.channels}</dd></div>
                        <div><dt className="inline font-semibold text-on-surface">Goal: </dt><dd className="inline text-on-surface-variant">{f.goal}</dd></div>
                      </dl>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="mt-8">
                <P>A common mistake is spending everything on the conversion stage while ignoring awareness and retention. A healthy strategy covers the full journey.</P>
              </div>
            </Section>

            {/* 5 */}
            <Section id="strategy" eyebrow="05 / The plan" title="How to Build a Digital Marketing Strategy">
              <P>Here is a step-by-step process that works for businesses of any size.</P>
              <ol className="mt-10 space-y-6">
                {STRATEGY.map((s, i) => (
                  <li key={s.title}>
                    <Reveal>
                      <div className="grid grid-cols-[44px_1fr] gap-5 rounded-2xl border border-outline-variant bg-surface-container-low p-5 transition-colors duration-200 hover:border-brand-accent/40 md:p-6">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-accent/50 bg-background font-display text-sm font-bold text-brand-accent">{i + 1}</span>
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-on-surface-variant">Step {i + 1}</p>
                          <h3 className="mt-0.5 font-display text-xl font-bold tracking-tight">{s.title}</h3>
                          <p className="mt-2 max-w-2xl text-[15px] leading-[1.75] text-on-surface-variant">{s.body}</p>
                        </div>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </Section>

            {/* 6 */}
            <Section id="metrics" eyebrow="06 / The numbers" title="Key Metrics and KPIs">
              <P>Numbers tell you whether your marketing is working. These are the most useful ones.</P>
              <div className="mt-8"><DataTable head={METRICS.head} rows={METRICS.rows} /></div>
              <div className="mt-8">
                <P>Focus on metrics tied to business outcomes, such as leads, sales and revenue, rather than vanity numbers like likes or follower counts alone.</P>
              </div>
            </Section>

            {/* 7 */}
            <Section id="tools" eyebrow="07 / The toolkit" title="Tools Digital Marketers Use">
              <P>You do not need every tool, but these cover the essentials.</P>
              <div className="mt-9 grid gap-6 sm:grid-cols-2">
                {TOOLS.map((t, i) => (
                  <Reveal key={t.group} delay={(i % 2) * 0.05}>
                    <div className="br-card br-card--hover h-full p-5">
                      <h3 className="font-display text-base font-bold text-brand-accent">{t.group}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-on-surface-variant">{t.items}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="mt-8">
                <P>The tool matters less than how you use it. A clear strategy with simple tools beats a complex setup with no plan.</P>
              </div>
            </Section>

            {/* 8 */}
            <Section id="industries" eyebrow="08 / By sector" title="Digital Marketing for Different Industries">
              <P>Every industry has its own buying behavior, so the best channel mix changes.</P>
              <div className="mt-9 grid gap-6 md:grid-cols-2">
                {INDUSTRIES.map((ind, i) => (
                  <Reveal key={ind.name} delay={(i % 2) * 0.05}>
                    <div className="br-card br-card--hover h-full p-6">
                      <h3 className="font-display text-lg font-bold tracking-tight">{ind.name}</h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-on-surface-variant">{ind.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="mt-8">
                <P>We work across all of these industries at Inquisitive Digital. If your business is in one of them, talk to our team about what suits your market.</P>
              </div>
            </Section>

            {/* 9 */}
            <Section id="choose-agency" eyebrow="09 / Hiring well" title="How to Choose a Digital Marketing Agency">
              <P>Hiring the right partner can speed up growth, and the wrong one can waste months and budget. Use this checklist.</P>

              <h3 className="mb-5 mt-10 font-display text-2xl font-bold tracking-tight">What to look for</h3>
              <div className="grid gap-5 sm:grid-cols-2">
                {AGENCY.lookFor.map(([t, b]) => (
                  <Reveal key={t}>
                    <div className="br-card h-full p-5">
                      <div className="flex items-center gap-2.5">
                        <Check size={16} strokeWidth={3} className="shrink-0 text-brand-accent" />
                        <h4 className="font-display text-base font-bold tracking-tight">{t}</h4>
                      </div>
                      <p className="mt-2 pl-[28px] text-sm leading-relaxed text-on-surface-variant">{b}</p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <h3 className="mb-5 mt-14 font-display text-2xl font-bold tracking-tight">Red flags</h3>
              <Reveal>
                <ul className="space-y-3 rounded-2xl border border-red-500/25 bg-red-500/[0.05] p-6">
                  {AGENCY.redFlags.map((r) => (
                    <li key={r} className="flex gap-3 text-[15px] leading-relaxed text-on-surface-variant">
                      <X size={16} strokeWidth={3} className="mt-1 shrink-0 text-red-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <h3 className="mb-5 mt-14 font-display text-2xl font-bold tracking-tight">Questions to ask before you hire</h3>
              <Reveal>
                <ol className="space-y-3">
                  {AGENCY.questions.map((q, i) => (
                    <li key={q} className="flex items-start gap-4 rounded-xl border border-outline-variant px-5 py-4 transition-colors duration-150 hover:border-brand-accent/40">
                      <span className="font-display text-sm font-bold tabular-nums text-brand-accent">{i + 1}</span>
                      <span className="text-[15px] font-semibold">{q}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
              <div className="mt-8">
                <P>At Inquisitive Digital, our process starts with understanding your business and revenue funnel, and every campaign is tied back to measurable goals.</P>
              </div>
            </Section>

            {/* 10 */}
            <Section id="mistakes" eyebrow="10 / Pitfalls" title="Common Digital Marketing Mistakes">
              <ol className="grid gap-6 sm:grid-cols-2">
                {MISTAKES.map(([t, b], i) => (
                  <li key={t}>
                    <Reveal delay={(i % 2) * 0.05}>
                      <div className="br-card br-card--hover h-full p-5">
                        <span className="br-num text-3xl">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="mt-1 font-display text-base font-bold tracking-tight">{t}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{b}</p>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </Section>

            {/* 11 */}
            <Section id="trends" eyebrow="11 / What’s next" title="Digital Marketing Trends to Watch">
              <ul className="space-y-4">
                {TRENDS.map(([t, b]) => (
                  <li key={t}>
                    <Reveal>
                      <div className="grid gap-1 rounded-2xl border border-outline-variant px-6 py-5 transition-colors duration-150 hover:border-brand-accent/40 md:grid-cols-[240px_1fr] md:gap-8">
                        <h3 className="font-display text-base font-bold text-brand-accent">{t}</h3>
                        <p className="text-[15px] leading-relaxed text-on-surface-variant">{b}</p>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </Section>

            {/* 12 */}
            <Section id="faq" eyebrow="12 / Answers" title="Frequently Asked Questions">
              <div className="space-y-4">
                {FAQS.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
              </div>
            </Section>

            {/* 13 */}
            <Section id="locations" eyebrow="13 / Near you" title="Digital Marketing Services by Location">
              <P>Inquisitive Digital works with businesses from offices in Noida, Bengaluru and Dehradun. Pick a country to explore our digital marketing services by state and city.</P>
              {countries.length > 0 ? (
                <div className="dm-locs mt-9">
                  {countries.map((c) => {
                    const states = hubs.filter((h) => h.level === "state" && h.parentPath === c.path);
                    return (
                      <Reveal key={c.path}>
                        <div className="br-card dm-loc">
                          <Link href={`/digital-marketing/${c.path}`} className="dm-loc__head group">
                            <span className="dm-loc__icon">
                              <MapPin size={20} strokeWidth={2.5} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-2xl font-bold tracking-tight">{c.name}</span>
                              {states.length > 0 && (
                                <span className="mt-0.5 block text-sm text-on-surface-variant">
                                  {states.length} {states.length === 1 ? "state" : "states"} covered
                                </span>
                              )}
                            </span>
                            <ArrowUpRight size={22} strokeWidth={2.5} className="dm-loc__arrow" />
                          </Link>
                          {states.length > 0 && (
                            <div className="dm-loc__chips">
                              {states.map((s) => (
                                <Link key={s.path} href={`/digital-marketing/${s.path}`} className="dm-chip">
                                  {s.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-9 grid gap-6 sm:grid-cols-3">
                  {["Noida", "Bengaluru", "Dehradun"].map((city) => (
                    <Reveal key={city}>
                      <Link href="/services" className="br-card group flex h-full flex-col justify-between p-6">
                        <MapPin size={22} strokeWidth={3} className="text-brand-accent" />
                        <div className="mt-8">
                          <h3 className="font-display text-2xl font-bold tracking-tight">{city}</h3>
                          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-black uppercase tracking-wide">
                            Our services
                            <ArrowUpRight size={16} strokeWidth={3} className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              )}
            </Section>

            <CtaBlock
              title="Ready to Build Your Digital Marketing Plan?"
              body="Every business is different, and the right mix of channels depends on your goals, audience and budget. Our team will review your current online presence and suggest practical next steps, with no obligation."
            />
          </article>
        </div>
      </main>
    </div>
  );
}
