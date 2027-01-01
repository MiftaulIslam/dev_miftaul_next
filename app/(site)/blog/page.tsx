import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PageHead from "@/components/site/PageHead";
import { pageMetadata } from "@/lib/seo";
import { loadPosts } from "@/lib/site-data";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Notes on full stack development, architecture and shipping products by Miftaul Islam Shuvro.",
  path: "/blog",
});

export default async function BlogPage() {
  const posts = await loadPosts();
  if (!posts.length) notFound();

  return (
    <main>
      <PageHead path="/blog" name="Blog" label="Blog" line1="Notes from" line2="the build." />
      <ul className="wrap grid py-12 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id} className="relative rounded-xl border border-line bg-card p-6 transition-colors hover:border-accent/40">
            <h2 className="text-lg font-bold leading-snug tracking-tight">
              <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                {post.title}
              </Link>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{post.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
