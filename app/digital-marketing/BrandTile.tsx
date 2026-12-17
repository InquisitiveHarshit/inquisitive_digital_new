"use client";

import React, { useEffect, useRef } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { EASE } from "./brutalist";

/** Simplified marks drawn in-house, one per channel we work in. */
const BRANDS: { id: string; label: string; bg: string; mark: React.ReactNode }[] = [
  {
    id: "analytics",
    label: "Google Analytics",
    bg: "#ffffff",
    mark: (
      <>
        <rect x="14.5" y="3" width="5.5" height="18" rx="2.75" fill="#F9AB00" />
        <rect x="9" y="9" width="5.5" height="12" rx="2.75" fill="#E37400" />
        <circle cx="5.2" cy="18.3" r="2.7" fill="#E37400" />
      </>
    ),
  },
  {
    id: "instagram",
    label: "Instagram",
    bg: "linear-gradient(45deg, #feda75 0%, #fa7e1e 28%, #d62976 55%, #962fbf 78%, #4f5bd5 100%)",
    mark: (
      <g fill="none" stroke="#fff" strokeWidth="1.9">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.1" cy="6.9" r="0.6" fill="#fff" stroke="none" />
      </g>
    ),
  },
  {
    id: "search-console",
    label: "Google Search Console",
    bg: "#ffffff",
    mark: (
      <>
        <circle cx="10.2" cy="10.2" r="6.2" fill="none" stroke="#4285F4" strokeWidth="2.4" />
        <path d="M15 15l5.2 5.2" stroke="#EA4335" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M7.4 12.2l2-2.2 1.6 1.4 2.2-2.8" fill="none" stroke="#34A853" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    id: "facebook",
    label: "Facebook",
    bg: "#1877F2",
    mark: <path d="M13.4 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.5V4.3c-.3 0-1.2-.1-2.2-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" fill="#fff" />,
  },
  {
    id: "google-ads",
    label: "Google Ads",
    bg: "#ffffff",
    mark: (
      <>
        <path d="M9.6 5.2l7.4 12.8" stroke="#FBBC04" strokeWidth="5" strokeLinecap="round" />
        <path d="M7 18l7.4-12.8" stroke="#4285F4" strokeWidth="5" strokeLinecap="round" />
        <circle cx="6.2" cy="18.2" r="2.9" fill="#34A853" />
      </>
    ),
  },
  {
    id: "nextjs",
    label: "Next.js",
    bg: "#0a0a0a",
    mark: (
      <>
        <circle cx="12" cy="12" r="9" fill="none" stroke="#fff" strokeWidth="1.4" />
        <path d="M9.4 15.6V8.4l6.2 8.3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M15.2 8.4v4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
];

const INTERVAL = 3600;
const TURN = 0.9;
const TURN_EASE = [0.77, 0, 0.175, 1] as const;

type Mat = number[][];
const IDENTITY: Mat = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** Outward normals of the six cube faces (CSS space: +x right, +y down, +z toward the viewer). */
const NORMALS: [number, number, number][] = [
  [0, 0, 1], // front
  [1, 0, 0], // right
  [0, 0, -1], // back
  [-1, 0, 0], // left
  [0, -1, 0], // top
  [0, 1, 0], // bottom
];
const FACE_TRANSFORMS = [
  "translateZ(var(--h))",
  "rotateY(90deg) translateZ(var(--h))",
  "rotateY(180deg) translateZ(var(--h))",
  "rotateY(-90deg) translateZ(var(--h))",
  "rotateX(90deg) translateZ(var(--h))",
  "rotateX(-90deg) translateZ(var(--h))",
];

/** Each face's own orientation inside the cube (matches the CSS transforms above). */
const FACE_ROT: Mat[] = [
  IDENTITY,
  [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], // rotateY(90deg)
  [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], // rotateY(180deg)
  [[0, 0, -1], [0, 1, 0], [1, 0, 0]], // rotateY(-90deg)
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]], // rotateX(90deg)
  [[1, 0, 0], [0, 0, 1], [0, -1, 0]], // rotateX(-90deg)
];

const mul = (a: Mat, b: Mat): Mat => a.map((row, i) => b[0].map((_, j) => row.reduce((sum, _v, k) => sum + a[i][k] * b[k][j], 0)));
/** World-axis rotation by `rad`. */
const rot = (axis: "x" | "y", rad: number): Mat => {
  const c = Math.cos(rad), s = Math.sin(rad);
  return axis === "x" ? [[1, 0, 0], [0, c, -s], [0, s, c]] : [[c, 0, s], [0, 1, 0], [-s, 0, c]];
};
const snap = (m: Mat): Mat => m.map((r) => r.map((v) => Math.round(v)));
const css = (m: Mat) =>
  `translateZ(calc(var(--h) * -1)) matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;
/** Index of the face whose normal points most at the viewer. */
const frontFace = (m: Mat) => {
  let best = 0, bz = -2;
  NORMALS.forEach((n, i) => {
    const z = m[2][0] * n[0] + m[2][1] * n[1] + m[2][2] * n[2];
    if (z > bz) { bz = z; best = i; }
  });
  return best;
};

const MOVES: { axis: "x" | "y"; dir: 1 | -1 }[] = [
  { axis: "y", dir: 1 },
  { axis: "y", dir: -1 },
  { axis: "x", dir: 1 },
  { axis: "x", dir: -1 },
];

/** Brands each tile is showing or rolling toward, so two tiles never show the same one. */
const showing = new Map<number, Set<string>>();

/**
 * A fixed-size inline cube. Six faces, six channels. Every few seconds it
 * rolls a quarter turn in a random direction (up, down, left or right).
 * The footprint never changes, so surrounding text never reflows.
 */
export function BrandTile({ start, offset, enterDelay }: { start: number; offset: number; enterDelay: number }) {
  const reduce = useReducedMotion();
  const rotor = useRef<HTMLSpanElement>(null);
  const logos = useRef<(HTMLSpanElement | null)[]>([]);
  const brandOf = (face: number) => BRANDS[(start + face) % BRANDS.length];

  useEffect(() => {
    showing.set(start, new Set([brandOf(0).id]));
    return () => { showing.delete(start); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  useEffect(() => {
    const el = rotor.current;
    if (!el) return;
    el.style.transform = css(IDENTITY);
    if (reduce) return;

    let R = IDENTITY;
    let last = -1;
    let busy = false;
    let controls: ReturnType<typeof animate> | undefined;
    let interval: ReturnType<typeof setInterval> | undefined;

    const roll = () => {
      if (busy || document.hidden) return;
      const taken = new Set<string>();
      showing.forEach((ids, k) => { if (k !== start) ids.forEach((id) => taken.add(id)); });
      const options = MOVES.map((m, i) => ({ m, i, next: snap(mul(rot(m.axis, (m.dir * Math.PI) / 2), R)) }))
        .filter((o) => o.i !== (last ^ 1) || last === -1) // don't immediately undo the last roll
        .filter((o) => !taken.has(brandOf(frontFace(o.next)).id));
      if (!options.length) return;
      const pick = options[Math.floor(Math.random() * options.length)];
      busy = true;
      last = pick.i;
      const from = R;
      // Reserve the target logo, and turn it so it lands upright (it is still on a hidden side now).
      const target = frontFace(pick.next);
      showing.set(start, new Set([brandOf(frontFace(R)).id, brandOf(target).id]));
      const img = mul(pick.next, FACE_ROT[target]);
      const deg = Math.round((-Math.atan2(img[1][0], img[0][0]) * 180) / Math.PI / 90) * 90;
      const holder = logos.current[target];
      if (holder) holder.style.transform = `rotate(${deg}deg)`;
      controls = animate(0, 1, {
        duration: TURN,
        ease: TURN_EASE,
        onUpdate: (t) => { el.style.transform = css(mul(rot(pick.m.axis, (pick.m.dir * Math.PI * t) / 2), from)); },
        onComplete: () => {
          R = pick.next;
          el.style.transform = css(R);
          showing.set(start, new Set([brandOf(frontFace(R)).id]));
          busy = false;
        },
      });
    };

    const kickoff = setTimeout(() => { roll(); interval = setInterval(roll, INTERVAL); }, 1800 + offset);
    return () => {
      clearTimeout(kickoff);
      if (interval) clearInterval(interval);
      controls?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, start, offset]);

  return (
    <motion.span
      aria-hidden
      className="dm-tile"
      initial={reduce ? false : { opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE, delay: enterDelay }}
    >
      <span ref={rotor} className="dm-tile-rotor" style={{ transform: css(IDENTITY) }}>
        {FACE_TRANSFORMS.map((t, f) => {
          const b = brandOf(f);
          return (
            <span key={f} className="dm-tile-face" style={{ transform: t, background: b.bg }}>
              <span ref={(n) => { logos.current[f] = n; }} className="dm-tile-logo">
                <svg viewBox="0 0 24 24" role="img" aria-label={b.label}>{b.mark}</svg>
              </span>
            </span>
          );
        })}
      </span>
    </motion.span>
  );
}
