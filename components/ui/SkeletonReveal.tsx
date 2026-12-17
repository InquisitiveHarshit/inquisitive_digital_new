"use client";

import React, { useEffect, useState } from "react";

/**
 * transitions.dev "Skeleton loader and reveal".
 * The skeleton pulses, then the skeleton and the real content cross-fade with a matching blur.
 * Both layers share one grid cell so the swap is layout-free; the content decides the height.
 * Styles live in app/globals.css (.t-skel*).
 */
export function SkeletonReveal({
  loading,
  skeleton,
  children,
  className = "",
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const [revealed, setRevealed] = useState(!loading);
  const [gone, setGone] = useState(!loading);

  useEffect(() => {
    if (loading) {
      setGone(false);
      setRevealed(false);
      return;
    }
    // Wait a frame so the skeleton has painted before the cross-fade starts.
    const raf = requestAnimationFrame(() => setRevealed(true));
    // Unmount the skeleton once it has faded out (matches --reveal-dur).
    const t = setTimeout(() => setGone(true), 450);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [loading]);

  return (
    <div className={`t-skel ${revealed ? "is-revealed" : ""} ${className}`} aria-busy={loading}>
      {!gone && <div className="t-skel-skeleton is-pulsing" aria-hidden>{skeleton}</div>}
      <div className="t-skel-content">{children}</div>
    </div>
  );
}

/** A grey bar for building skeleton layouts. */
export function SkelBar({ className = "" }: { className?: string }) {
  return <div className={`rounded-md bg-white/10 ${className}`} />;
}
