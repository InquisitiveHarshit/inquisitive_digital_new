import type { Metadata } from "next";
import DigitalMarketingClient from "./DigitalMarketingClient";
import { getHubs } from "./_lib/data";

export const revalidate = 3600;
import { FAQS, H1, LAST_UPDATED_ISO, META_DESCRIPTION, META_TITLE, PAGE_URL, SITE } from "./content";

export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: META_TITLE,
    description: META_DESCRIPTION,
    url: PAGE_URL,
    type: "article",
    images: [{ url: "/logo-3.png", width: 1200, height: 630, alt: "Inquisitive Digital" }],
  },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESCRIPTION, images: ["/logo-3.png"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": `${PAGE_URL}#article`,
      headline: H1,
      description: META_DESCRIPTION,
      mainEntityOfPage: PAGE_URL,
      datePublished: LAST_UPDATED_ISO,
      dateModified: LAST_UPDATED_ISO,
      author: { "@type": "Organization", name: "Inquisitive Digital", url: SITE },
      publisher: { "@id": `${SITE}/#organization` },
      image: `${SITE}/logo-3.png`,
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Digital Marketing", item: PAGE_URL },
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE}/#organization`,
      name: "Inquisitive Digital",
      url: SITE,
      logo: `${SITE}/logo-3.png`,
      image: `${SITE}/logo-3.png`,
      telephone: "+91-7310777430",
      description: "Digital marketing agency offering SEO, Google Ads, social media, content marketing and web development.",
      areaServed: { "@type": "Country", name: "India" },
      address: [
        { "@type": "PostalAddress", addressLocality: "Noida", addressCountry: "IN" },
        { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
        { "@type": "PostalAddress", addressLocality: "Dehradun", addressCountry: "IN" },
      ],
    },
  ],
};

export default async function DigitalMarketingPage() {
  const hubs = await getHubs();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <DigitalMarketingClient hubs={hubs} />
    </>
  );
}
