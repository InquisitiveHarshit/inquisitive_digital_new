"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BarChart3, Code2, Megaphone, Search, Share2, type LucideIcon } from "lucide-react";
import { Breadcrumb, EASE } from "./brutalist";
import { BrandTile } from "./BrandTile";
import { LAST_UPDATED } from "./content";

type Seg = { text: string; accent?: boolean } | { tile: number };

/** Each line is fixed on tablet and up, so nothing reflows while it animates. */
const LINES: Seg[][] = [
  [{ text: "Digital" }, { tile: 0 }, { text: "Marketing:" }],
  [{ text: "The Complete", accent: true }, { tile: 1 }, { text: "Guide", accent: true }, { text: "to" }],
  [{ text: "Growing" }, { tile: 2 }, { text: "Your Business Online" }],
];

/** Starting mark and swap offset per tile; starts are 2 apart so no two tiles ever match. */
const TILE_START = [0, 2, 4];

const SERVICES: { icon: LucideIcon; label: string }[] = [
  { icon: BarChart3, label: "Google Analytics" },
  { icon: Search, label: "Search Console & SEO" },
  { icon: Megaphone, label: "Performance Marketing" },
  { icon: Share2, label: "Social Media" },
  { icon: Code2, label: "Web Development" },
];

export default function DMHero() {
  const reduce = useReducedMotion();
  let w = 0;

  const fade = (delay: number) => ({
    initial: reduce ? (false as const) : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: EASE, delay },
  });

  return (
    <section className="dm-hero relative isolate">
      <div aria-hidden className="dm-hero-glow" />
      <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
        <Breadcrumb className="justify-center !mb-5" items={[{ label: "Home", href: "/" }, { label: "Digital Marketing" }]} />

        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <h1 className="dm-hero-title font-display font-bold text-on-surface">
            <span className="sr-only">Digital Marketing: The Complete Guide to Growing Your Business Online</span>
            <span aria-hidden>
              {LINES.map((line, li) => (
                <span key={li} className="dm-hero-line">
                  {line.map((seg, si) => {
                    const sep = si < line.length - 1 ? " " : "";
                    if ("tile" in seg) {
                      const delay = 0.05 + w++ * 0.05;
                      return (
                        <React.Fragment key={si}>
                          <BrandTile start={TILE_START[seg.tile]} offset={seg.tile * 1000} enterDelay={delay} />
                          {sep}
                        </React.Fragment>
                      );
                    }
                    return (
                      <React.Fragment key={si}>
                        {seg.text.split(" ").map((word, wi, arr) => {
                          const delay = 0.05 + w++ * 0.05;
                          return (
                            <React.Fragment key={wi}>
                              <span className="dm-word">
                                <motion.span
                                  className={`dm-word-inner ${seg.accent ? "text-brand-accent" : ""}`}
                                  initial={reduce ? false : { y: "110%" }}
                                  animate={{ y: 0 }}
                                  transition={{ duration: 0.7, ease: EASE, delay }}
                                >
                                  {word}
                                </motion.span>
                              </span>
                              {wi < arr.length - 1 && " "}
                            </React.Fragment>
                          );
                        })}
                        {sep}
                      </React.Fragment>
                    );
                  })}
                  {li < LINES.length - 1 && " "}
                </span>
              ))}
            </span>
          </h1>

          <motion.p {...fade(0.5)} className="mt-5 max-w-2xl text-balance text-[15px] leading-[1.7] text-on-surface-variant md:text-base">
            Digital marketing is how modern businesses get found, build trust and win customers online. This guide explains every major channel, shows you how to build a working strategy, and helps you decide what your business actually needs.
          </motion.p>

          <motion.ul {...fade(0.58)} className="mt-5 flex flex-wrap justify-center gap-2" aria-label="What we cover">
            {SERVICES.map(({ icon: Icon, label }) => (
              <li key={label} className="dm-chip">
                <Icon size={14} strokeWidth={2.2} aria-hidden />
                {label}
              </li>
            ))}
          </motion.ul>

          <motion.div {...fade(0.66)} className="mt-6 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/contact-us" className="dm-pill dm-pill--solid">Get Free Consultation</Link>
            <Link href="/audit-form" className="dm-pill dm-pill--ghost">Get a Free Website Audit</Link>
          </motion.div>

          <motion.p {...fade(0.74)} className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant/70">
            By the Inquisitive Digital team · Updated {LAST_UPDATED}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
