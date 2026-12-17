"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Edit3, Trash2, X, Check, Search, AlertTriangle, Loader2, ExternalLink, UploadCloud, BookOpen, Link2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SkeletonReveal, SkelBar } from "@/components/ui/SkeletonReveal";
import GoogleDocsPasteModal from "@/components/admin/GoogleDocsPasteModal";
import { parseGoogleDocsHtml } from "@/lib/utils/htmlParser";

/* ─── Types ─── */
type Level = "country" | "state" | "city";
interface Img { url: string; alt: string; filename?: string }
interface SubSection { subheading: string; text: string; listItems: string[]; image: Img }
interface Section { heading: string; subheading: string; text: string; listItems: string[]; image: Img; subsections: SubSection[] }
interface Faq { question: string; answer: string; tag: string }
interface Loc {
  _id: string;
  level: Level;
  name: string;
  slug: string;
  path: string;
  parentPath: string;
  title?: string;
  intro?: string;
  excerpt?: string;
  sections?: Section[];
  faqs?: Faq[];
  heroImage?: Img;
  author?: string;
  linkedBlogSlug?: string;
  seoTitle?: string;
  seoDescription?: string;
  script?: string;
  isActive: boolean;
  priority?: number;
}
interface BlogLite { _id: string; title: string; slug: string }

const API = "/api/admin/dm-locations";
const emptyImg: Img = { url: "", alt: "", filename: "" };
const LEVELS: Level[] = ["country", "state", "city"];
const PARENT_OF: Record<Level, Level | null> = { country: null, state: "country", city: "state" };
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const authHeaders = (json = false): HeadersInit => {
  const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
  return { ...(json ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
};

const INTRO_MAX_WORDS = 60;
const TITLE_MAX_CHARS = 70;
const stripTags = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
const wordCount = (t: string) => (stripTags(t).trim().match(/\S+/g) || []).length;
/** Keeps the first `max` words of plain text; returns the trimmed text and whatever overflowed. */
const limitWords = (t: string, max: number) => {
  const plain = stripTags(t).replace(/\s+/g, " ").trim();
  const words = plain.split(" ").filter(Boolean);
  if (words.length <= max) return { head: t, rest: "" };
  return { head: words.slice(0, max).join(" "), rest: words.slice(max).join(" ") };
};

const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl [color-scheme:dark] px-4 py-3 text-sm focus:outline-none focus:border-brand-accent";
const smallInputCls = "w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-accent";
const labelCls = "text-xs uppercase tracking-wider font-bold text-white/50";

export default function DMLocationsAdmin({ onSessionExpired }: { onSessionExpired?: () => void }) {
  const [items, setItems] = useState<Loc[]>([]);
  const [blogs, setBlogs] = useState<BlogLite[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"all" | Level>("all");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Loc | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // form
  const [level, setLevel] = useState<Level>("country");
  const [parentPath, setParentPath] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [author, setAuthor] = useState("Inquisitive Digital");
  const [hero, setHero] = useState<Img>(emptyImg);
  const [sections, setSections] = useState<Section[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [script, setScript] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [priority, setPriority] = useState(0);
  const [linkedBlog, setLinkedBlog] = useState("");

  const [blogPick, setBlogPick] = useState("");
  const [importing, setImporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4200);
  };

  /* ── Fetch ── */
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch(API, { cache: "no-store", headers: authHeaders() }),
        fetch("/api/admin/blogs", { cache: "no-store", headers: authHeaders() }),
      ]);
      if (r1.status === 401) return onSessionExpired?.();
      if (r1.ok) setItems((await r1.json()).data || []);
      if (r2.ok) setBlogs(((await r2.json()).data || []).map((b: any) => ({ _id: b._id, title: b.title, slug: b.slug })));
    } catch {
      notify("err", "Could not reach the server.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const parentOptions = useMemo(() => {
    const need = PARENT_OF[level];
    return need ? items.filter((i) => i.level === need) : [];
  }, [items, level]);

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        const q = query.toLowerCase();
        return (!q || i.name.toLowerCase().includes(q) || i.path.includes(q)) && (levelFilter === "all" || i.level === levelFilter);
      }),
    [items, query, levelFilter]
  );

  const finalSlug = slug || slugify(name);
  const urlPreview = `/digital-marketing/${[parentPath, finalSlug].filter(Boolean).join("/")}`;

  /* ── Drawer ── */
  const applyDoc = (d: Partial<Loc>) => {
    setTitle(d.title || "");
    setIntro(d.intro || "");
    setExcerpt(d.excerpt || "");
    setAuthor(d.author || "Inquisitive Digital");
    setHero(d.heroImage?.url ? { url: d.heroImage.url, alt: d.heroImage.alt || "", filename: d.heroImage.filename } : emptyImg);
    setSections(
      (d.sections || []).map((s) => ({ ...s, listItems: s.listItems || [], image: s.image || emptyImg, subsections: (s.subsections || []).map((x) => ({ ...x, listItems: x.listItems || [], image: x.image || emptyImg })) })) as Section[]
    );
    setFaqs((d.faqs || []).map((f) => ({ question: f.question, answer: f.answer, tag: f.tag || "FAQ" })));
    setSeoTitle(d.seoTitle || "");
    setSeoDesc(d.seoDescription || "");
    setScript(d.script || "");
  };

  const openDrawer = async (loc: Loc | null) => {
    setBlogPick("");
    setSlugTouched(!!loc);
    if (!loc) {
      setEditing(null);
      setLevel("country");
      setParentPath("");
      setName("");
      setSlug("");
      setIsActive(true);
      setPriority(0);
      setLinkedBlog("");
      applyDoc({});
      setOpen(true);
      return;
    }
    setEditing(loc);
    setLevel(loc.level);
    setParentPath(loc.parentPath || "");
    setName(loc.name);
    setSlug(loc.slug);
    setIsActive(loc.isActive);
    setPriority(loc.priority || 0);
    setLinkedBlog(loc.linkedBlogSlug || "");
    applyDoc(loc);
    setOpen(true);
    setDrawerLoading(true);
    try {
      const res = await fetch(`${API}/${loc._id}`, { cache: "no-store", headers: authHeaders() });
      if (res.ok) applyDoc((await res.json()).data);
    } finally {
      setDrawerLoading(false);
    }
  };
  const closeDrawer = () => {
    setOpen(false);
    setEditing(null);
  };

  /* ── Import a blog's content ── */
  const importBlog = async () => {
    const b = blogs.find((x) => x._id === blogPick);
    if (!b) return;
    const hasContent = sections.length || faqs.length || intro;
    if (hasContent && !window.confirm("Replace the content in this form with the blog's content?")) return;
    setImporting(true);
    try {
      const res = await fetch(`/api/admin/blogs/${b._id}`, { cache: "no-store", headers: authHeaders() });
      if (!res.ok) throw new Error();
      const blog = (await res.json()).data;
      applyDoc({
        title: blog.title,
        intro: blog.intro,
        excerpt: blog.excerpt,
        author: blog.author,
        heroImage: blog.heroImage,
        sections: blog.sections,
        faqs: blog.faqs,
        seoTitle: blog.seoTitle,
        seoDescription: blog.seoDescription,
        script: blog.script,
      });
      notify("ok", `Imported "${blog.title}". Edit it for ${name || "this location"} before saving.`);
    } catch {
      notify("err", "Could not import that blog.");
    } finally {
      setImporting(false);
    }
  };

  const handleDocs = (html: string) => {
    const p = parseGoogleDocsHtml(html);
    if (p.title) setTitle(p.title);
    if (p.excerpt) setExcerpt(p.excerpt);
    if (p.seoTitle) setSeoTitle(p.seoTitle);
    if (p.seoDescription) setSeoDesc(p.seoDescription);
    let overflow = "";
    if (p.intro) {
      const { head, rest } = limitWords(intro ? intro + " " + p.intro : p.intro, INTRO_MAX_WORDS);
      setIntro(head);
      overflow = rest;
    }
    const newSections = [...((p.sections as Section[]) || [])];
    if (overflow) newSections.unshift({ heading: "", subheading: "", text: `<p>${overflow}</p>`, listItems: [], image: { url: "", alt: "" }, subsections: [] } as Section);
    if (newSections.length) setSections((prev) => [...prev, ...newSections]);
    if (p.faqs?.length) setFaqs((prev) => [...prev, ...(p.faqs as Faq[])]);
    notify("ok", overflow ? `Parsed. The intro was cut to ${INTRO_MAX_WORDS} words and the rest moved to the first content block.` : "Parsed content from Google Docs.");
  };

  const uploadHero = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", headers: authHeaders(), body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Upload failed");
      setHero({ url: data.url, alt: title || name, filename: data.public_id });
    } catch (err: any) {
      notify("err", err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  /* ── Sections / FAQ helpers ── */
  const patchSection = (i: number, patch: Partial<Section>) => setSections((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const patchSub = (i: number, j: number, patch: Partial<SubSection>) =>
    setSections((s) => s.map((x, k) => (k === i ? { ...x, subsections: x.subsections.map((y, m) => (m === j ? { ...y, ...patch } : y)) } : x)));

  /* ── Save ── */
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return notify("err", "Location name is required.");
    if (PARENT_OF[level] && !parentPath) return notify("err", `Pick the ${PARENT_OF[level]} this ${level} belongs to.`);
    const payload: Record<string, unknown> = {
      name: name.trim(),
      slug: finalSlug,
      parentPath,
      title: title.trim(),
      intro: intro.trim(),
      excerpt: excerpt.trim(),
      author: author.trim() || "Inquisitive Digital",
      heroImage: hero,
      sections: sections.map((s) => ({
        ...s,
        listItems: (s.listItems || []).filter((x) => x.trim()),
        subsections: (s.subsections || []).map((x) => ({ ...x, listItems: (x.listItems || []).filter((y) => y.trim()) })),
      })),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      seoTitle: seoTitle.trim(),
      seoDescription: seoDesc.trim(),
      script: script.trim(),
      linkedBlogSlug: linkedBlog,
      isActive,
      priority,
    };
    if (!editing) payload.level = level;

    setSaving(true);
    try {
      const res = await fetch(editing ? `${API}/${editing._id}` : API, { method: editing ? "PUT" : "POST", headers: authHeaders(true), body: JSON.stringify(payload) });
      const json = await res.json();
      if (res.status === 401) return onSessionExpired?.();
      if (!res.ok || !json.success) throw new Error(json.message || "Save failed");
      notify("ok", editing ? "Location updated." : "Location published.");
      closeDrawer();
      fetchAll();
    } catch (err: any) {
      notify("err", err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (l: Loc) => {
    try {
      const res = await fetch(`${API}/${l._id}`, { method: "PUT", headers: authHeaders(true), body: JSON.stringify({ isActive: !l.isActive }) });
      if (!res.ok) throw new Error();
      setItems((p) => p.map((x) => (x._id === l._id ? { ...x, isActive: !l.isActive } : x)));
    } catch {
      notify("err", "Could not change status.");
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`${API}/${deleteId}`, { method: "DELETE", headers: authHeaders() });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Delete failed");
      setItems((p) => p.filter((x) => x._id !== deleteId));
      notify("ok", "Deleted.");
    } catch (err: any) {
      notify("err", err.message);
    } finally {
      setDeleteId(null);
    }
  };

  const counts = { country: 0, state: 0, city: 0 } as Record<Level, number>;
  items.forEach((i) => counts[i.level]++);

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className={`fixed right-6 top-6 z-[60] flex items-center gap-3 rounded-xl border bg-[#111] px-5 py-4 text-sm font-semibold shadow-2xl ${toast.type === "ok" ? "border-emerald-500/40 text-emerald-400" : "border-red-500/40 text-red-400"}`}
          >
            {toast.type === "ok" ? <Check className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-black uppercase tracking-tight">Digital Marketing Locations</h1>
            <p className="mt-1 text-sm text-white/40">
              {counts.country} countries &middot; {counts.state} states &middot; {counts.city} cities &middot; URLs live under <code className="text-brand-accent">/digital-marketing/country/state/city</code>
            </p>
          </div>
          <button onClick={() => openDrawer(null)} className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-accent px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-slate-900 shadow-xl transition-all hover:bg-white active:scale-[0.97] sm:self-auto">
            <Plus className="h-4 w-4" /> New Location
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or URL…" className="w-full rounded-xl border border-white/15 bg-transparent py-2.5 pl-10 pr-4 text-sm transition-all focus:border-brand-accent focus:outline-none" />
          </div>
          <div className="flex gap-2">
            {(["all", ...LEVELS] as const).map((l) => (
              <button key={l} onClick={() => setLevelFilter(l)} className={`rounded-lg border px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-all active:scale-95 ${levelFilter === l ? "border-brand-accent bg-brand-accent/10 text-brand-accent" : "border-white/10 text-white/50 hover:text-white"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <SkeletonReveal
          loading={loading}
          skeleton={
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-6">
                  <div className="flex-1 space-y-2"><SkelBar className="h-4 w-1/3" /><SkelBar className="h-3 w-1/2" /></div>
                  <SkelBar className="h-6 w-16 !rounded-full" />
                  <SkelBar className="h-6 w-11 !rounded-full" />
                  <SkelBar className="h-8 w-24" />
                </div>
              ))}
            </div>
          }
        >
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/40">
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Level</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((l) => (
                <tr key={l._id} className="transition-colors hover:bg-white/5">
                  <td className="px-6 py-4">
                    <p className="font-bold text-white">{l.name}</p>
                    <p className="mt-0.5 text-xs text-white/30">/digital-marketing/{l.path}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full border border-brand-accent/20 bg-brand-accent/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-accent">{l.level}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button onClick={() => toggle(l)} aria-label="Toggle published" className={`relative h-6 w-11 rounded-full transition-colors ${l.isActive ? "bg-brand-accent" : "bg-white/10"}`}>
                      <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-200 ${l.isActive ? "translate-x-5" : ""}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <a href={`/digital-marketing/${l.path}`} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-white/40 hover:bg-brand-accent/10 hover:text-brand-accent"><ExternalLink className="h-4 w-4" /></a>
                      <button onClick={() => openDrawer(l)} className="rounded-lg p-2 text-white/40 hover:bg-brand-accent/10 hover:text-brand-accent"><Edit3 className="h-4 w-4" /></button>
                      <button onClick={() => setDeleteId(l._id)} className="rounded-lg p-2 text-white/40 hover:bg-red-400/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={4} className="py-20 text-center text-white/20">No locations yet. Start with a country, then its states, then cities.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        </SkeletonReveal>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }} onClick={closeDrawer} className="absolute inset-0 bg-black/80" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }} className="relative z-10 flex h-full w-full max-w-4xl flex-col justify-between border-l border-white/10 bg-[#0d0d0d] shadow-2xl">
              <div className="flex shrink-0 items-center justify-between border-b border-white/10 p-6">
                <h3 className="font-display text-xl font-black uppercase tracking-tight">{editing ? `Edit ${editing.level}: ${editing.name}` : "New Location"}</h3>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPasteOpen(true)} className="rounded-lg bg-white/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wider hover:bg-white/20">Paste from Google Docs</button>
                  <button onClick={closeDrawer} className="rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-white"><X className="h-5 w-5" /></button>
                </div>
              </div>

              <form id="dm-form" onSubmit={save} className="flex-1 space-y-12 overflow-y-auto p-6">
                <SkeletonReveal
                  loading={drawerLoading}
                  skeleton={
                    <div className="space-y-8">
                      {[0, 1, 2].map((g) => (
                        <div key={g} className="space-y-4">
                          <SkelBar className="h-4 w-40" />
                          <SkelBar className="h-12 w-full !rounded-xl" />
                          <SkelBar className="h-12 w-full !rounded-xl" />
                          <SkelBar className="h-24 w-full !rounded-xl" />
                        </div>
                      ))}
                    </div>
                  }
                >
                  <>
                    {/* 1 · Where */}
                    <div className="space-y-6">
                      <h4 className="border-b border-white/10 pb-2 font-display text-sm font-black uppercase tracking-widest text-brand-accent">1. Where does it live?</h4>
                      <div className="flex flex-col gap-2">
                        <label className={labelCls}>Level {editing && "(locked)"}</label>
                        <div className="grid grid-cols-3 gap-2">
                          {LEVELS.map((l) => (
                            <button key={l} type="button" disabled={!!editing} onClick={() => { setLevel(l); setParentPath(""); }} className={`rounded-xl border px-4 py-3 text-xs font-extrabold uppercase tracking-wider transition-all active:scale-[0.97] disabled:cursor-not-allowed ${level === l ? "border-brand-accent bg-brand-accent text-slate-900" : "border-white/10 text-white/50 hover:text-white disabled:opacity-40"}`}>
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                      {PARENT_OF[level] && (
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>Belongs to which {PARENT_OF[level]}? *</label>
                          <select value={parentPath} onChange={(e) => setParentPath(e.target.value)} className={inputCls}>
                            <option style={{ backgroundColor: "#111", color: "#fff" }} value="">Select a {PARENT_OF[level]}…</option>
                            {parentOptions.map((p) => <option key={p._id} style={{ backgroundColor: "#111", color: "#fff" }} value={p.path}>{p.name} ({p.path})</option>)}
                          </select>
                          {parentOptions.length === 0 && <p className="text-xs text-amber-400">No {PARENT_OF[level]} pages exist yet. Create one first.</p>}
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>{level} name *</label>
                          <input required value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} placeholder={level === "city" ? "Noida" : level === "state" ? "Uttar Pradesh" : "India"} className={inputCls} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>URL slug</label>
                          <input value={slug} onChange={(e) => { setSlug(slugify(e.target.value)); setSlugTouched(true); }} className={inputCls} />
                        </div>
                      </div>
                      <p className="rounded-xl border border-dashed border-white/15 px-4 py-3 text-sm text-white/60">
                        Page URL: <span className="font-mono text-brand-accent">{urlPreview}</span>
                      </p>
                    </div>

                    {/* 2 · Blog */}
                    <div className="space-y-5">
                      <h4 className="border-b border-white/10 pb-2 font-display text-sm font-black uppercase tracking-widest text-brand-accent">2. Start from a blog (optional)</h4>
                      <p className="text-xs leading-relaxed text-white/40">Publish the blog first, then pick it here. Import copies its content into this form so you can tailor it to the location. The blog is also linked on the page as related reading.</p>
                      <div className="flex flex-wrap gap-3">
                        <select value={blogPick} onChange={(e) => setBlogPick(e.target.value)} className={`${inputCls} min-w-[220px] flex-1`}>
                          <option style={{ backgroundColor: "#111", color: "#fff" }} value="">Choose a published blog…</option>
                          {blogs.map((b) => <option key={b._id} style={{ backgroundColor: "#111", color: "#fff" }} value={b._id}>{b.title}</option>)}
                        </select>
                        <button type="button" disabled={!blogPick || importing} onClick={importBlog} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/20 active:scale-[0.97] disabled:opacity-40">
                          {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />} Import content
                        </button>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className={labelCls}>Linked blog (shown as related reading)</label>
                        <div className="flex gap-3">
                          <select value={linkedBlog} onChange={(e) => setLinkedBlog(e.target.value)} className={inputCls}>
                            <option style={{ backgroundColor: "#111", color: "#fff" }} value="">None</option>
                            {blogs.map((b) => <option key={b._id} style={{ backgroundColor: "#111", color: "#fff" }} value={b.slug}>{b.title}</option>)}
                          </select>
                          {linkedBlog && <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-brand-accent"><Link2 className="h-3.5 w-3.5" /> /blogs/{linkedBlog}</span>}
                        </div>
                      </div>
                    </div>

                    {/* 3 · Basics */}
                    <div className="space-y-6">
                      <h4 className="border-b border-white/10 pb-2 font-display text-sm font-black uppercase tracking-widest text-brand-accent">3. Page content</h4>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between"><label className={labelCls}>Page title (H1)</label><span className={`text-[10px] font-bold ${title.length >= TITLE_MAX_CHARS ? "text-brand-accent" : "text-white/30"}`}>{title.length}/{TITLE_MAX_CHARS}</span></div>
                        <input maxLength={TITLE_MAX_CHARS} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={name ? `Digital Marketing Services in ${name}` : "Digital Marketing Services in …"} className={inputCls} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <label className={labelCls}>Intro paragraph (hero)</label>
                          <span className={`text-[10px] font-bold ${wordCount(intro) >= INTRO_MAX_WORDS ? "text-brand-accent" : "text-white/30"}`}>{wordCount(intro)}/{INTRO_MAX_WORDS} words</span>
                        </div>
                        <textarea rows={3} value={intro} onChange={(e) => setIntro(limitWords(e.target.value, INTRO_MAX_WORDS).rest ? limitWords(e.target.value, INTRO_MAX_WORDS).head : e.target.value)} className={`${inputCls} resize-none`} />
                        <p className="text-[11px] text-white/30">Keep it to {INTRO_MAX_WORDS} words or fewer: it sits beside the audit form, so short and punchy reads best.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>Card excerpt (shown on parent hubs)</label>
                          <textarea rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={`${inputCls} resize-none`} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>Author</label>
                          <input value={author} onChange={(e) => setAuthor(e.target.value)} className={inputCls} />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <label className={labelCls}>Hero image</label>
                        <div className="flex items-center gap-3">
                          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadHero} />
                          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-xs font-bold uppercase tracking-wider hover:bg-white/20 disabled:opacity-50">
                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload
                          </button>
                          <span className="text-sm text-white/40">or</span>
                          <input value={hero.url} onChange={(e) => setHero({ ...hero, url: e.target.value })} placeholder="Paste image URL…" className={inputCls} />
                        </div>
                        {hero.url && (
                          <div className="relative h-48 overflow-hidden rounded-xl border border-white/10 bg-black/50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={hero.url} alt="Hero preview" className="h-full w-full object-cover" />
                            <button type="button" onClick={() => setHero(emptyImg)} className="absolute right-3 top-3 rounded-lg bg-red-500/80 p-2 text-white hover:bg-red-500"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 4 · Sections */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <h4 className="font-display text-sm font-black uppercase tracking-widest text-brand-accent">4. Content sections</h4>
                        <button type="button" onClick={() => setSections((s) => [...s, { heading: "", subheading: "", text: "", listItems: [], image: emptyImg, subsections: [] }])} className="flex items-center gap-1 text-xs font-bold uppercase text-brand-accent hover:text-white"><Plus className="h-3 w-3" /> Add section</button>
                      </div>
                      {sections.length === 0 && <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 py-10 text-center text-sm text-white/30">No sections yet. Add one, import a blog, or paste from Google Docs.</div>}
                      {sections.map((sec, i) => (
                        <div key={i} className="relative space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6">
                          <button type="button" onClick={() => setSections((s) => s.filter((_, k) => k !== i))} className="absolute right-4 top-4 rounded-lg p-2 text-white/20 hover:bg-red-400/10 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                          <div className="flex flex-col gap-2 pr-10">
                            <label className={`${labelCls} text-[10px]`}>Section {i + 1} heading (H2)</label>
                            <input value={sec.heading} onChange={(e) => patchSection(i, { heading: e.target.value })} className={smallInputCls} />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className={`${labelCls} text-[10px]`}>Text (plain, or HTML with links)</label>
                            <textarea rows={5} value={sec.text} onChange={(e) => patchSection(i, { text: e.target.value })} className={`${smallInputCls} resize-y`} />
                          </div>
                          <div className="flex flex-col gap-2 border-l-2 border-white/10 pl-4">
                            <label className={`${labelCls} text-[10px]`}>Bullet points (one per line)</label>
                            <textarea rows={3} value={(sec.listItems || []).join("\n")} onChange={(e) => patchSection(i, { listItems: e.target.value.split("\n") })} className={`${smallInputCls} resize-y`} />
                          </div>
                          <div className="space-y-4 border-t border-white/10 pt-4">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-bold uppercase tracking-wider text-white/70">Subsections (H3 cards)</label>
                              <button type="button" onClick={() => patchSection(i, { subsections: [...sec.subsections, { subheading: "", text: "", listItems: [], image: emptyImg }] })} className="flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase hover:bg-white/10"><Plus className="h-3 w-3" /> Add</button>
                            </div>
                            {sec.subsections.map((sub, j) => (
                              <div key={j} className="relative space-y-3 rounded-xl border border-white/5 bg-black/40 p-4">
                                <button type="button" onClick={() => patchSection(i, { subsections: sec.subsections.filter((_, m) => m !== j) })} className="absolute right-2 top-2 p-1.5 text-white/20 hover:text-red-400"><X className="h-4 w-4" /></button>
                                <input placeholder="Subheading (H3)" value={sub.subheading} onChange={(e) => patchSub(i, j, { subheading: e.target.value })} className="w-full border-b border-white/10 bg-transparent px-2 py-1 pr-8 text-sm focus:border-brand-accent focus:outline-none" />
                                <textarea rows={2} placeholder="Text" value={sub.text} onChange={(e) => patchSub(i, j, { text: e.target.value })} className="w-full resize-y rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm focus:border-brand-accent focus:outline-none" />
                                <textarea rows={2} placeholder="Bullet points, one per line" value={(sub.listItems || []).join("\n")} onChange={(e) => patchSub(i, j, { listItems: e.target.value.split("\n") })} className="w-full resize-y rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm focus:border-brand-accent focus:outline-none" />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 5 · FAQs */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <h4 className="font-display text-sm font-black uppercase tracking-widest text-brand-accent">5. FAQs</h4>
                        <button type="button" onClick={() => setFaqs((f) => [...f, { question: "", answer: "", tag: "FAQ" }])} className="flex items-center gap-1 text-xs font-bold uppercase text-brand-accent hover:text-white"><Plus className="h-3 w-3" /> Add FAQ</button>
                      </div>
                      {faqs.map((f, i) => (
                        <div key={i} className="relative space-y-3 rounded-xl border border-white/10 bg-white/5 p-4 pr-12">
                          <button type="button" onClick={() => setFaqs((x) => x.filter((_, k) => k !== i))} className="absolute right-4 top-4 p-1.5 text-white/20 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                          <input placeholder="Question" value={f.question} onChange={(e) => setFaqs((x) => x.map((y, k) => (k === i ? { ...y, question: e.target.value } : y)))} className={`${smallInputCls} font-bold`} />
                          <textarea rows={2} placeholder="Answer" value={f.answer} onChange={(e) => setFaqs((x) => x.map((y, k) => (k === i ? { ...y, answer: e.target.value } : y)))} className={`${smallInputCls} resize-none`} />
                        </div>
                      ))}
                    </div>

                    {/* 6 · SEO */}
                    <div className="space-y-6">
                      <h4 className="border-b border-white/10 pb-2 font-display text-sm font-black uppercase tracking-widest text-brand-accent">6. SEO &amp; settings</h4>
                      <div className="flex flex-col gap-2">
                        <label className={labelCls}>SEO meta title</label>
                        <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={name ? `Digital Marketing Services in ${name} | Inquisitive Digital` : ""} className={inputCls} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className={labelCls}>SEO meta description</label>
                        <textarea rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} className={`${inputCls} resize-none`} />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className={labelCls}>Extra JSON-LD (optional)</label>
                        <textarea rows={3} value={script} onChange={(e) => setScript(e.target.value)} className={`${inputCls} font-mono text-xs`} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2">
                          <label className={labelCls}>Priority (higher shows first on hubs)</label>
                          <input type="number" value={priority} onChange={(e) => setPriority(Number(e.target.value) || 0)} className={inputCls} />
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
                          <div>
                            <p className="text-sm font-bold">Publish status</p>
                            <p className="mt-0.5 text-xs text-white/40">{isActive ? "Live to public" : "Saved as draft"}</p>
                          </div>
                          <button type="button" onClick={() => setIsActive(!isActive)} className={`relative h-7 w-12 rounded-full transition-colors ${isActive ? "bg-brand-accent" : "bg-white/10"}`}>
                            <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-200 ${isActive ? "translate-x-5" : ""}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                </SkeletonReveal>
              </form>

              <div className="flex shrink-0 gap-4 border-t border-white/10 bg-[#0d0d0d] p-6">
                <button type="submit" form="dm-form" disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-accent py-4 font-display text-xs font-extrabold uppercase tracking-wider text-slate-900 shadow-xl transition-all hover:bg-white active:scale-[0.98] disabled:opacity-60">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} {editing ? "Save changes" : "Publish location"}
                </button>
                <button type="button" onClick={closeDrawer} className="flex-1 rounded-xl border border-white/10 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-white/60 transition-all hover:border-white/30 hover:text-white">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }} onClick={() => setDeleteId(null)} className="absolute inset-0 bg-black/85" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }} className="relative z-10 w-full max-w-md space-y-6 rounded-2xl border border-white/10 bg-[#0d0d0d] p-8 shadow-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10"><Trash2 className="h-6 w-6 text-red-500" /></div>
              <div>
                <h3 className="font-display text-xl font-black uppercase tracking-tight">Delete location?</h3>
                <p className="mt-2 text-sm text-white/50">This is permanent. A location with child pages can&apos;t be deleted until they are removed.</p>
              </div>
              <div className="flex gap-4">
                <button onClick={remove} className="flex-1 rounded-xl bg-red-500 py-3.5 font-display text-xs font-extrabold uppercase text-white hover:bg-red-600">Delete</button>
                <button onClick={() => setDeleteId(null)} className="flex-1 rounded-xl border border-white/10 py-3.5 text-white/60 hover:text-white">Cancel</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <GoogleDocsPasteModal isOpen={pasteOpen} onClose={() => setPasteOpen(false)} onParse={handleDocs} />
    </>
  );
}
