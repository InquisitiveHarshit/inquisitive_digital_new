import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LocationPageClient from "../LocationPageClient";
import { getAncestors, getChildren, getLinkedBlog, getLocation, locationUrl } from "./data";
import { PAGE_URL, SITE } from "../content";

export async function buildMetadata(segments: string[]): Promise<Metadata> {
  const loc = await getLocation(segments);
  if (!loc) return { title: "Page not found", robots: { index: false } };
  const title = loc.seoTitle || `Digital Marketing Services in ${loc.name} | Inquisitive Digital`;
  const description =
    loc.seoDescription || loc.excerpt || loc.intro?.slice(0, 155) || `Digital marketing services in ${loc.name} by Inquisitive Digital: SEO, Google Ads, social media and more.`;
  const url = locationUrl(loc.path);
  const image = loc.heroImage?.url || "/logo-3.png";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: [{ url: image, alt: loc.heroImage?.alt || loc.name }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function LocationPage({ segments }: { segments: string[] }) {
  const loc = await getLocation(segments);
  if (!loc) notFound();

  const [ancestors, children, blog] = await Promise.all([getAncestors(loc), getChildren(loc.path), getLinkedBlog(loc.linkedBlogSlug)]);

  const crumbs = [
    { name: "Home", url: SITE },
    { name: "Digital Marketing", url: PAGE_URL },
    ...ancestors.map((a) => ({ name: a.name, url: locationUrl(a.path) })),
    { name: loc.name, url: locationUrl(loc.path) },
  ];

  const url = locationUrl(loc.path);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${url}#service`,
        name: `Inquisitive Digital: Digital Marketing in ${loc.name}`,
        url,
        image: loc.heroImage?.url || `${SITE}/logo-3.png`,
        telephone: "+91-7310777430",
        description: loc.excerpt || loc.intro || `Digital marketing services in ${loc.name}.`,
        areaServed: { "@type": loc.level === "city" ? "City" : loc.level === "state" ? "AdministrativeArea" : "Country", name: loc.name },
        parentOrganization: { "@type": "Organization", name: "Inquisitive Digital", url: SITE },
      },
      ...(loc.faqs?.length
        ? [{
            "@type": "FAQPage",
            mainEntity: loc.faqs.filter((f) => f.question && f.answer).map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }]
        : []),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {loc.script ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: loc.script.replace(/<\/script/gi, "<\\/script") }} /> : null}
      <LocationPageClient
        loc={loc}
        ancestors={ancestors}
        kids={children}
        blog={blog}
      />
    </>
  );
}
