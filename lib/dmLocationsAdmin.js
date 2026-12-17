import { revalidatePath } from "next/cache";
import slugify from "slugify";
import DMLocation from "@/lib/models/DMLocation";
import { sitemapState } from "@/lib/sitemapCache";

const PARENT_LEVEL = { state: "country", city: "state" };

/** Validates level/parent and returns normalised { slug, parentPath }. Throws a readable Error. */
export async function resolveHierarchy({ level, slug, name, parentPath }) {
  const finalSlug = slugify(slug || name || "", { lower: true, strict: true, trim: true });
  if (!finalSlug) throw new Error("A name or slug is required");
  if (level === "country") return { slug: finalSlug, parentPath: "" };

  const expected = PARENT_LEVEL[level];
  if (!expected) throw new Error("Level must be country, state or city");
  const parent = await DMLocation.findOne({ path: (parentPath || "").toLowerCase(), level: expected }).select("path");
  if (!parent) throw new Error(`Pick an existing ${expected} first. Create the ${expected} page before its ${level}s.`);
  return { slug: finalSlug, parentPath: parent.path };
}

export function revalidateLocation(path) {
  sitemapState.bust();
  revalidatePath("/digital-marketing");
  if (path) revalidatePath(`/digital-marketing/${path}`);
}

