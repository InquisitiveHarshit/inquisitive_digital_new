"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { Analytics } from "@/lib/analytics";
import "./digital-marketing.css";

export const EASE = [0.23, 1, 0.32, 1] as const;

/** One entrance per block, fires once. Reduced motion: no movement. */
export function Reveal({ children, className = "", delay = 0, y = 14 }: { children: React.ReactNode; className?: string; delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Headline that rises out of a clipped line, word by word. */
export function RiseWords({ text, className = "", accent }: { text: string; className?: string; accent?: [number, number] }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => {
        const last = i === words.length - 1;
        return (
          <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
            <motion.span
              className={`inline-block ${accent && i >= accent[0] && i <= accent[1] ? "text-brand-accent" : ""}`}
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.65, ease: EASE, delay: 0.05 + i * 0.045 }}
            >
              {w}
              {last ? "" : "\u00A0"}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export function Breadcrumb({ items, className = "" }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`mb-8 flex flex-wrap items-center gap-1.5 text-xs text-on-surface-variant ${className}`}>
      {items.map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight size={12} aria-hidden />}
          {it.href ? (
            <Link href={it.href} className="br-link" onClick={() => Analytics.trackNavigation({ link_text: it.label, link_url: it.href as string, nav_location: "breadcrumb" })}>{it.label}</Link>
          ) : (
            <span aria-current="page" className="text-on-surface">{it.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-outline-variant py-14 first:border-t-0 first:pt-0 md:py-16">
      <Reveal>
        <span className="br-tag mb-3 block">{eyebrow}</span>
        <h2 className="font-display text-3xl font-black leading-tight tracking-tight text-on-surface md:text-4xl">{title}</h2>
      </Reveal>
      <div className="mt-9">{children}</div>
    </section>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <Reveal>
      <div className="overflow-x-auto pb-2 pr-2">
        <table className="br-table w-full min-w-[560px] border-collapse bg-surface-container-low text-left text-sm">
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="px-5 py-3.5 text-[11px] font-black uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className={`px-5 py-3.5 align-top leading-relaxed ${j === 0 ? "font-bold text-on-surface" : "text-on-surface-variant"}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

export const P = ({ children }: { children: React.ReactNode }) => (
  <p className="max-w-3xl text-base leading-[1.8] text-on-surface-variant md:text-[17px]">{children}</p>
);

export function FaqItem({ q, a, html = false }: { q: string; a: string; html?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-open={open} className="t-acc rounded-2xl border border-outline-variant bg-surface-container-low transition-colors duration-200 data-[open=true]:border-brand-accent/40">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            Analytics.trackFAQClick({ question: q, is_open: !open });
            setOpen((o) => !o);
          }}
          className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-display text-base font-bold text-on-surface transition-[color,transform] duration-150 hover:text-brand-accent active:scale-[0.99] md:text-lg"
        >
          {q}
          <span className="t-acc-chevron shrink-0 text-brand-accent">
            <svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6.5L8 10.5L12 6.5" />
            </svg>
          </span>
        </button>
      </h3>
      <div className="t-acc-panel">
        <div className="t-acc-panel-inner">
          {html ? (
            <div className="br-prose px-5 pb-5 text-[15px]" dangerouslySetInnerHTML={{ __html: a }} />
          ) : (
            <p className="px-5 pb-5 text-[15px] leading-[1.75] text-on-surface-variant">{a}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function BrButton({ href, children, ghost = false, block = false, source = "dm_page" }: { href: string; children: React.ReactNode; ghost?: boolean; block?: boolean; source?: string }) {
  return (
    <Link
      href={href}
      onClick={() => Analytics.trackCTA({ cta_name: typeof children === "string" ? children : href, cta_type: ghost ? "secondary" : "primary", interaction_source: source })}
      className={`br-btn ${ghost ? "br-btn--ghost" : ""} ${block ? "br-btn--block" : ""}`}>
      {children}
    </Link>
  );
}

export function CtaBlock({ title, body, primary = "Get Free Consultation", secondary = "Claim Your Free Audit" }: { title: string; body: string; primary?: string; secondary?: string }) {
  return (
    <Reveal>
      <div className="relative overflow-hidden rounded-3xl border border-brand-accent/30 bg-gradient-to-br from-brand-accent/[0.12] via-surface-container-low to-surface-container-low p-8 md:p-12">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-accent/20 blur-3xl" />
        <h2 className="relative max-w-xl font-display text-3xl font-black leading-tight text-on-surface md:text-4xl">{title}</h2>
        <p className="relative mt-4 max-w-xl text-base leading-relaxed text-on-surface-variant">{body}</p>
        <div className="relative mt-8 flex flex-wrap gap-4">
          <Link href="/contact-us" className="br-btn" onClick={() => Analytics.trackCTA({ cta_name: primary, cta_type: "primary", interaction_source: "dm_cta_block" })}>{primary}</Link>
          <Link href="/audit-form" className="br-btn br-btn--ghost" onClick={() => Analytics.trackCTA({ cta_name: secondary, cta_type: "secondary", interaction_source: "dm_cta_block" })}>{secondary}</Link>
        </div>
      </div>
    </Reveal>
  );
}

/** Scroll-spy hook for a list of section ids. */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join("|")]);
  return active;
}

export function TocChips({ items, active }: { items: { id: string; label: string }[]; active: string }) {
  return (
    <div className="sticky top-[80px] z-30 mt-12 border-y border-outline-variant bg-background/90 backdrop-blur-md lg:hidden">
      <nav aria-label="On this page" className="no-scrollbar flex gap-2 overflow-x-auto px-6 py-2.5">
        {items.map((t, i) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[color,background-color,transform] duration-150 active:scale-95 ${
              active === t.id ? "border-brand-accent bg-brand-accent text-black" : "border-outline-variant text-on-surface-variant"
            }`}
          >
            {i + 1}. {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function TocAside({ items, active }: { items: { id: string; label: string }[]; active: string }) {
  return (
    <aside className="hidden lg:block">
      <nav aria-label="Table of contents" className="dm-toc sticky top-28">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">On this page</p>
        <ul className="border-l border-outline-variant">
          {items.map((t, i) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                aria-current={active === t.id ? "true" : undefined}
                className={`-ml-px flex items-center gap-2 border-l-2 py-1.5 pl-4 pr-2 text-[13px] leading-snug ${
                  active === t.id ? "border-brand-accent font-semibold text-brand-accent" : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="w-5 shrink-0 text-[11px] tabular-nums opacity-60">{String(i + 1).padStart(2, "0")}</span>
                <span>{t.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
