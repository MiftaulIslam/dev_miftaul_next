import Link from "next/link";

import { SectionHeading, type HeadingProps } from "@/components/site/ui";
import { breadcrumbNode, jsonLd, PERSON_ID, SITE_URL, WEBSITE_ID } from "@/lib/seo";

/** Top of every inner page: its place in the site, its h1, and the matching structured data. */
export default function PageHead({
  path,
  name,
  type = "WebPage",
  description,
  schema,
  nodes = [],
  titleBelow = false,
  ...heading
}: Omit<HeadingProps, "as"> & {
  path: string;
  name: string;
  type?: string;
  description?: string;
  schema?: Record<string, unknown>;
  nodes?: unknown[];
  /** The page places its own h1. */
  titleBelow?: boolean;
}) {
  const url = `${SITE_URL}${path}`;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": url,
        url,
        name,
        description,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        breadcrumb: breadcrumbNode([
          { name: "Home", path: "/" },
          { name, path },
        ]),
        ...schema,
      },
      ...nodes,
    ],
  };
  return (
    <div className="wrap pb-4 pt-28 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-3">
        <Link href="/" className="-my-3 inline-block py-3 hover:text-accent">
          Home
        </Link>{" "}
        <span aria-hidden>/</span> <span aria-current="page">{name}</span>
      </nav>
      {titleBelow ? null : <SectionHeading as="h1" {...heading} />}
    </div>
  );
}
