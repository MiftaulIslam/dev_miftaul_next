import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import PostCards from "@/components/blog/PostCards";
import PostView from "@/components/blog/PostView";
import { WorkTogether } from "@/components/site/ui";
import { wordCount } from "@/lib/blog/doc";
import { absoluteUrl, breadcrumbNode, jsonLd, loadProfile, pageMetadata, personNode, PERSON_ID } from "@/lib/seo";
import { loadPosts } from "@/lib/site-data";

/** Built ahead of time; a new post gets its page on the first visit. */
export const revalidate = 60;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await loadPosts()).map((post) => ({ slug: post.slug }));
}

async function find(params: Params) {
  const { slug } = await params;
  return (await loadPosts()).find((post) => post.slug === slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = await find(params);
  if (!post) return { title: "Post not found", robots: { index: false } };
  return pageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || post.content.slice(0, 200),
    path: `/blog/${post.slug}`,
    images: post.cover ? [post.cover] : undefined,
    type: "article",
  });
}

export default async function PostPage({ params }: { params: Params }) {
  const post = await find(params);
  if (!post) notFound();

  const [posts, profile] = await Promise.all([loadPosts(), loadProfile()]);
  const shared = (other: typeof post) => other.tags.filter((tag) => post.tags.includes(tag)).length;
  const more = posts.filter((other) => other.id !== post.id).sort((a, b) => shared(b) - shared(a)).slice(0, 3);

  const path = `/blog/${post.slug}`;
  const url = absoluteUrl(path);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": url,
        url,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        image: post.cover ? absoluteUrl(post.cover) : undefined,
        datePublished: post.publishedAt || undefined,
        dateModified: post.updatedAt,
        keywords: post.tags.join(", ") || undefined,
        wordCount: wordCount(post.content),
        inLanguage: "en",
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        breadcrumb: breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path },
        ]),
      },
      personNode(profile),
    ],
  };

  return (
    <main className="wrap pb-16 pt-28 md:pt-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <div className="mx-auto max-w-[45rem]">
        <Link href="/blog" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink-3 hover:text-accent">
          <ArrowLeft className="size-4" aria-hidden />
          All posts
        </Link>
      </div>
      <PostView post={post} profile={profile} />
      <div className="mx-auto mt-8 max-w-[45rem]">
        <WorkTogether text="Working on something similar?" />
      </div>
      {more.length ? (
        <section className="mt-20 border-t border-line pt-12">
          <h2 className="mb-8 text-3xl font-bold tracking-tight">More posts</h2>
          <PostCards posts={more} />
        </section>
      ) : null}
    </main>
  );
}
