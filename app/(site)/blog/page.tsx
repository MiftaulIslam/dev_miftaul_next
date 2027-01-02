import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PostCards from "@/components/blog/PostCards";
import PageHead from "@/components/site/PageHead";
import { pageMetadata, PERSON_ID, SITE_URL } from "@/lib/seo";
import { loadPosts } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION = "Notes on full stack development, AI features, security and shipping products, by Miftaul Islam Shuvro.";

export const metadata: Metadata = pageMetadata({ title: "Blog", description: DESCRIPTION, path: "/blog" });

export default async function BlogPage() {
  const posts = await loadPosts();
  if (!posts.length) notFound();

  return (
    <main>
      <PageHead
        path="/blog"
        name="Blog"
        type="Blog"
        description={DESCRIPTION}
        label="Blog"
        line1="Notes from"
        line2="the build."
        text="What I learned making the products on this site."
        schema={{
          blogPost: posts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: `${SITE_URL}/blog/${post.slug}`,
            datePublished: post.publishedAt || undefined,
            author: { "@id": PERSON_ID },
          })),
        }}
      />
      <div className="wrap py-10 md:py-12">
        <PostCards posts={posts} lead as="h2" />
      </div>
    </main>
  );
}
