"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Analytics } from "@/lib/analytics";

const field =
  "w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-brand-accent focus:outline-none";

export default function HeroAuditForm({ location }: { location: string }) {
  const [data, setData] = useState({ name: "", email: "", phone: "", website: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const set = (k: keyof typeof data) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    Analytics.trackFormSubmit({ form_name: "audit_form", source: `/digital-marketing/${location}` });
    try {
      const body = new FormData();
      Object.entries(data).forEach(([k, v]) => body.append(k, v));
      const res = await fetch("/api/audit", { method: "POST", body });
      if (!res.ok) throw new Error("failed");
      Analytics.trackFormSuccess({ form_name: "audit_form", source: `/digital-marketing/${location}` });
      setData({ name: "", email: "", phone: "", website: "", message: "" });
      setState("done");
    } catch {
      Analytics.trackFormError({ form_name: "audit_form", error_type: "api_error" });
      setState("error");
    }
  };

  return (
    <div className="br-card dmh-in p-5 md:p-6" style={{ "--d": "200ms" } as React.CSSProperties}>
      <span className="br-tag mb-2 block">Free Audit</span>
      <h2 className="font-display text-xl font-black leading-tight tracking-tight">Free marketing audit for {location}</h2>
      {state === "done" ? (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-brand-accent/40 bg-brand-accent/10 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 shrink-0 text-brand-accent" size={20} />
          Thanks! We have received your request and will get back to you shortly.
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-2.5">
          <input required className={field} placeholder="Your name" value={data.name} onChange={set("name")} />
          <input required type="email" className={field} placeholder="Business email" value={data.email} onChange={set("email")} />
          <input type="tel" className={field} placeholder="Phone number" value={data.phone} onChange={set("phone")} />
          <input required className={field} placeholder="Website (e.g. www.brand.com)" value={data.website} onChange={set("website")} />
          <textarea required rows={2} className={field} placeholder="What do you want to improve?" value={data.message} onChange={set("message")} />
          {state === "error" && <p className="text-xs text-red-400">Something went wrong. Please try again.</p>}
          <button type="submit" disabled={state === "sending"} className="br-btn br-btn--block disabled:opacity-60">
            {state === "sending" ? "Sending…" : <>Get My Free Audit <Send size={16} strokeWidth={3} /></>}
          </button>
        </form>
      )}
    </div>
  );
}
