import { notFound, redirect } from "next/navigation";

import PostEditor from "@/components/dashboard/blog/PostEditor";
import { isDashboardAuthenticated } from "@/lib/dashboard/auth";
import { getBlog } from "@/lib/dashboard/db";

/** `/dashboard/blog/new` opens an empty post. It gets an id with its first save. */
export default async function DashboardPostPage({ params }: { params: Promise<{ id: string }> }) {
  // The layout checks too, but it doesn't run again on every navigation.
  if (!(await isDashboardAuthenticated())) redirect("/dashboard");
  const { id } = await params;
  if (id === "new") return <PostEditor />;
  const post = /^\d{1,9}$/.test(id) ? await getBlog(Number(id)) : null;
  if (!post) notFound();
  return <PostEditor key={post.id} post={post} />;
}
