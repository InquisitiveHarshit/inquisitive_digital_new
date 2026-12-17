import connectDB from "@/lib/mongodb";
import DMLocation from "@/lib/models/DMLocation";
import Blog from "@/lib/models/Blog";
import { SITE } from "../content";

export interface LocationDoc {
  _id: string;
  level: "country" | "state" | "city";
  name: string;
  slug: string;
  path: string;
  parentPath: string;
  title?: string;
  intro?: string;
  excerpt?: string;
  sections: {
    heading?: string;
    subheading?: string;
    text?: string;
    listItems?: string[];
    image?: { url?: string; alt?: string };
    subsections?: { subheading?: string; text?: string; listItems?: string[]; image?: { url?: string; alt?: string } }[];
  }[];
  faqs: { question: string; answer: string }[];
  heroImage?: { url?: string; alt?: string };
  author?: string;
  linkedBlogSlug?: string;
  seoTitle?: string;
  seoDescription?: string;
  script?: string;
  updatedAt?: string;
  createdAt?: string;
}

export interface Crumb { label: string; href?: string }
export interface ChildLink { name: string; path: string; excerpt?: string }
export interface BlogLink { title: string; slug: string; excerpt?: string; image?: string }

const plain = <T,>(v: unknown): T => JSON.parse(JSON.stringify(v));

export async function getLocation(segments: string[]): Promise<LocationDoc | null> {
  try {
    await connectDB();
    const doc = await DMLocation.findOne({ path: segments.join("/").toLowerCase(), isActive: true }).lean();
    return doc ? plain<LocationDoc>(doc) : null;
  } catch (e) {
    console.warn("[digital-marketing] getLocation failed:", (e as Error).message);
    return null;
  }
}

export async function getChildren(path: string): Promise<ChildLink[]> {
  try {
    await connectDB();
    const kids = await DMLocation.find({ parentPath: path, isActive: true }).select("name path excerpt priority").sort({ priority: -1, name: 1 }).lean();
    return plain<ChildLink[]>(kids).map((k) => ({ name: k.name, path: k.path, excerpt: k.excerpt }));
  } catch {
    return [];
  }
}

/** Ancestors from the country down to (excluding) the page itself. */
export async function getAncestors(loc: LocationDoc): Promise<{ name: string; path: string }[]> {
  if (!loc.parentPath) return [];
  const paths: string[] = [];
  const parts = loc.parentPath.split("/");
  for (let i = 1; i <= parts.length; i++) paths.push(parts.slice(0, i).join("/"));
  try {
    await connectDB();
    const docs = plain<{ name: string; path: string }[]>(await DMLocation.find({ path: { $in: paths } }).select("name path").lean());
    return paths.map((p) => docs.find((d) => d.path === p)).filter(Boolean) as { name: string; path: string }[];
  } catch {
    return [];
  }
}

export async function getLinkedBlog(slug?: string): Promise<BlogLink | null> {
  if (!slug) return null;
  try {
    await connectDB();
    const b = await Blog.findOne({ slug, isActive: true }).select("title slug excerpt intro heroImage").lean<{ title: string; slug: string; excerpt?: string; intro?: string; heroImage?: { url?: string } }>();
    if (!b) return null;
    return { title: b.title, slug: b.slug, excerpt: b.excerpt || b.intro, image: b.heroImage?.url };
  } catch {
    return null;
  }
}

/** Active countries + states for the pillar page's location section. */
export async function getHubs() {
  try {
    await connectDB();
    const docs = await DMLocation.find({ isActive: true, level: { $in: ["country", "state"] } }).select("name path level parentPath priority").sort({ priority: -1, name: 1 }).lean();
    return plain<{ name: string; path: string; level: "country" | "state"; parentPath?: string }[]>(docs);
  } catch {
    return [];
  }
}

export const locationUrl = (path: string) => `${SITE}/digital-marketing/${path}`;
