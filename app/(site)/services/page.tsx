import type { Metadata } from "next";

import PageHead from "@/components/site/PageHead";
import { ContactBand, Faq, ServiceGrid } from "@/components/site/Sections";
import { absoluteUrl, faqNodes, pageMetadata, PERSON_ID } from "@/lib/seo";
import { loadContent } from "@/lib/site-data";
import { servicePath } from "@/lib/site-pages";

export const revalidate = 60;

const DESCRIPTION =
  "LLM engineering, AI solutions, full stack and app development, product design, SEO landing pages and performance work by Miftaul Islam Shuvro. Open to remote work.";

export const metadata: Metadata = pageMetadata({ title: "AI, Software Development and Design Services", description: DESCRIPTION, path: "/services" });

export default async function ServicesPage() {
  const content = await loadContent();
  return (
    <main>
      <PageHead
        {...content.services}
        path="/services"
        name="Services"
        type="CollectionPage"
        description={DESCRIPTION}
        nodes={[
          ...content.services.offerings.map((service) => ({
            "@type": "Service",
            "@id": `${absoluteUrl(servicePath(service))}#service`,
            name: service.title,
            url: absoluteUrl(servicePath(service)),
            description: service.text,
            provider: { "@id": PERSON_ID },
          })),
          ...faqNodes("/services", content.faq.questions),
        ]}
      />
      <div className="wrap pb-8">
        <ServiceGrid services={content.services.offerings} pictures as="h2" />
      </div>
      <Faq {...content.faq} />
      <ContactBand content={content} />
    </main>
  );
}
