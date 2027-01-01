import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { renderSummaryWithHighlights as rich } from "@/lib/dashboard/render-summary-highlights";
import { jsonLd, pageMetadata, PERSON_ID, SITE_URL } from "@/lib/seo";
import { loadPosts } from "@/lib/site-data";

export const revalidate = 60;

type Params = Promise<{ slug: string }>;

async function find(params: Params) {
  const { slug } = await params;
  return (await loadPosts()).find((post) => post.slug === slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await find(params);
  if (!post) return { title: "Post not found", robots: { index: false } };
  return pageMetadata({ title: post.title, description: post.excerpt, path: `/blog/${post.slug}`, type: "article" });
}

export default async function PostPage({ params }: { params: Params }) {
  const post = await find(params);
  if (!post) notFound();

  return (
    <main className="wrap max-w-3xl pb-16 pt-28 md:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            url: `${SITE_URL}/blog/${post.slug}`,
            author: { "@id": PERSON_ID },
          }),
        }}
      />
      <Link href="/blog" className="mono inline-flex min-h-11 items-center gap-2 text-ink-3 hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden />
        All posts
      </Link>
      <h1 className="mt-8 text-balance pb-1 text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.1] tracking-tight">{post.title}</h1>
      <div className="mt-8 leading-[1.85] text-ink-2">{rich(post.content)}</div>
    </main>
  );
}
