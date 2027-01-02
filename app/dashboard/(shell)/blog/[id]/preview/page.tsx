import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import PostView from "@/components/blog/PostView";
import { isDashboardAuthenticated } from "@/lib/dashboard/auth";
import { getBlog } from "@/lib/dashboard/db";
import { loadProfile } from "@/lib/seo";

/** The saved post as visitors see it, published or not. */
export default async function PostPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isDashboardAuthenticated())) redirect("/dashboard");
  const { id } = await params;
  const post = /^\d{1,9}$/.test(id) ? await getBlog(Number(id)) : null;
  if (!post) notFound();
  return (
    <>
      <p className="mb-10 rounded-lg border border-dash-border bg-dash-surface px-4 py-3 text-sm text-dash-fg-2">
        Preview of the saved {post.published ? "post" : "draft"}. <Link href={`/dashboard/blog/${post.id}`} className="font-medium text-dash-accent hover:underline">Back to editing</Link>
      </p>
      <PostView post={post} profile={await loadProfile()} />
    </>
  );
}
