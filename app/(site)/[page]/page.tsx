import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import PageHead from "@/components/site/PageHead";
import { pageMetadata } from "@/lib/seo";
import { GALLERIES, loadContent } from "@/lib/site-data";

export const revalidate = 60;

type Params = Promise<{ page: string }>;

/** /content, /travel-story and /achievements. A page with no items does not exist yet. */
async function find(params: Params) {
  const { page } = await params;
  if (!Object.hasOwn(GALLERIES, page)) return null;
  const gallery = (await loadContent())[GALLERIES[page as keyof typeof GALLERIES].key];
  return gallery.items.length ? { page, gallery } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = await find(params);
  if (!found) return { title: "Page not found", robots: { index: false } };
  return pageMetadata({ title: found.gallery.title, description: found.gallery.subtitle, path: `/${found.page}` });
}

export default async function GalleryPage({ params }: { params: Params }) {
  const found = await find(params);
  if (!found) notFound();
  const { gallery } = found;

  return (
    <main>
      <PageHead path={`/${found.page}`} name={gallery.title} label={GALLERIES[found.page as keyof typeof GALLERIES].label} line1={gallery.title} line2="" text={gallery.subtitle} />
      {gallery.image ? (
        <div className="wrap pt-10">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[21/9]">
            <Image src={gallery.image} alt="" fill preload sizes="100vw" className="object-cover" />
          </div>
        </div>
      ) : null}
      <ul className="wrap grid gap-4 py-16 md:grid-cols-2 lg:grid-cols-3">
        {gallery.items.map((item, i) => (
          <li key={i} className="reveal relative overflow-hidden rounded-xl border border-line bg-card">
            {item.image ? (
              <div className="relative aspect-[4/3]">
                <Image src={item.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
                <div aria-hidden className="absolute inset-0 bg-linear-to-t from-card to-transparent to-40%" />
              </div>
            ) : null}
            <div className="p-6">
              {item.tag ? <p className="mono mb-2 text-accent">{item.tag}</p> : null}
              <h2 className="text-lg font-bold leading-snug tracking-tight">
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 hover:text-accent">
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </h2>
              {item.text ? <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.text}</p> : null}
              {item.date || item.place ? (
                <p className="mt-3 font-mono text-xs text-ink-3">{[item.date, item.place].filter(Boolean).join(" · ")}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
