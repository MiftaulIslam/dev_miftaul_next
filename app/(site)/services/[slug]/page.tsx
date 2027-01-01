import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";

import ProjectGrid from "@/components/site/ProjectGrid";
import { ContactBand, Faq } from "@/components/site/Sections";
import { Section, SectionHeading } from "@/components/site/ui";
import { getPortfolioProjects } from "@/lib/projects/server";
import { absoluteUrl, breadcrumbNode, faqNodes, jsonLd, pageMetadata, PERSON_ID, projectUrl, WEBSITE_ID } from "@/lib/seo";
import { loadContent } from "@/lib/site-data";
import { servicePath, slugify } from "@/lib/site-pages";

/** Built ahead of time; a service added in the dashboard gets its page on the first visit. */
export const revalidate = 60;

const pageTitle = (title: string) => (/(services|solutions)$/i.test(title) ? title : `${title} Services`);

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const { services } = await loadContent();
  return services.offerings.map((service) => ({ slug: slugify(service.title) }));
}

async function findService(params: Params) {
  const { slug } = await params;
  const content = await loadContent();
  return { content, service: content.services.offerings.find((item) => slugify(item.title) === slug) };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { service } = await findService(params);
  if (!service) return { title: "Service not found", robots: { index: false } };
  return pageMetadata({
    title: pageTitle(service.title),
    description: `${service.text} ${service.details}`.trim(),
    path: servicePath(service),
    images: service.image ? [service.image] : undefined,
  });
}

export default async function ServicePage({ params }: { params: Params }) {
  const { content, service } = await findService(params);
  if (!service) notFound();

  const all = await getPortfolioProjects();
  const projects = service.projects.flatMap((slug) => all.find((project) => project.id === slug) ?? []);
  const others = content.services.offerings.filter((item) => item !== service);

  const path = servicePath(service);
  const url = absoluteUrl(path);
  const image = service.image ? absoluteUrl(service.image) : undefined;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: pageTitle(service.title),
        description: service.text,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        primaryImageOfPage: image,
        mainEntity: { "@id": `${url}#service` },
        breadcrumb: breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path },
        ]),
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.title,
        serviceType: service.title,
        url,
        image,
        description: [service.text, service.details].filter(Boolean).join(" "),
        provider: { "@id": PERSON_ID },
        subjectOf: projects.map((project) => ({ "@type": "WebPage", name: project.name, url: projectUrl(project) })),
      },
      ...faqNodes(path, service.questions),
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />

      <header className="wrap pb-10 pt-28 md:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-3">
          <Link href="/" className="-my-3 inline-block py-3 hover:text-accent">Home</Link> <span aria-hidden>/</span>{" "}
          <Link href="/services" className="-my-3 inline-block py-3 hover:text-accent">Services</Link> <span aria-hidden>/</span>{" "}
          <span aria-current="page">{service.title}</span>
        </nav>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14">
          <div>
            <h1 className="text-balance text-[clamp(2.4rem,5.4vw,4.25rem)] font-bold leading-[1.05] tracking-tight">{service.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl">{service.text}</p>
            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
              <Link href="/contact" className="btn group">
                Let&apos;s work together
                <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              {projects.length ? <a href="#projects" className="btn-quiet justify-center">See the projects</a> : null}
            </div>
          </div>
          {service.image ? (
            <Image
              src={service.image}
              alt={`${service.title}: screens from products I worked on`}
              width={1600}
              height={1000}
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="aspect-[1.6] w-full rounded-2xl border border-line object-cover"
            />
          ) : null}
        </div>
      </header>

      {service.details || service.points.length ? (
        <Section id="overview">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">How I approach it</h2>
              <p className="mt-5 text-pretty text-lg leading-[1.8] text-ink-2 md:text-xl md:leading-[1.75]">{service.details}</p>
            </div>
            {service.points.length ? (
              <div className="rounded-2xl border border-line bg-card p-6 lg:p-8">
                <h2 className="text-xl font-bold tracking-tight">What you get</h2>
                <ul className="mt-5 space-y-4">
                  {service.points.map((point) => (
                    <li key={point} className="flex gap-3 leading-relaxed">
                      <Check className="mt-1 size-[18px] shrink-0 text-accent" strokeWidth={2.5} aria-hidden />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          {service.sections.length ? (
            <div className="mt-16 border-b border-line md:mt-24">
              {service.sections.map((section) => (
                <section key={section.title} className="reveal grid gap-3 border-t border-line py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16 lg:py-10">
                  <h2 className="text-balance text-xl font-bold tracking-tight md:text-2xl">{section.title}</h2>
                  <p className="max-w-2xl text-[17px] leading-[1.8] text-ink-2">{section.text}</p>
                </section>
              ))}
            </div>
          ) : null}
        </Section>
      ) : null}

      {projects.length ? (
        <Section id="projects">
          <SectionHeading line1="Projects where" line2="I did this." />
          <ProjectGrid projects={projects} />
        </Section>
      ) : null}

      <Faq line1="Questions about" line2="this service." text="" questions={service.questions} />

      {others.length ? (
        <nav aria-labelledby="other-services" className="wrap pb-4">
          <h2 id="other-services" className="text-xl font-bold tracking-tight">Other services</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {others.map((item) => (
              <li key={item.title} className="max-sm:grow">
                <Link href={servicePath(item)} className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-card px-4 text-[15px] font-semibold transition-colors hover:border-accent/50 hover:text-accent">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <ContactBand content={content} />
    </main>
  );
}
