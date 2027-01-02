import Image from "next/image";
import Link from "next/link";

import { PostMeta } from "@/components/blog/PostView";
import { cn } from "@/lib/cn";
import type { BlogRecord } from "@/lib/dashboard/types";

/** Posts as cards. With `lead`, the first one is large. */
export default function PostCards({ posts, lead = false, as: Title = "h3" }: { posts: BlogRecord[]; lead?: boolean; as?: "h2" | "h3" }) {
  return (
    <ul className={cn("grid gap-5 md:grid-cols-2", !lead && "lg:grid-cols-3")}>
      {posts.map((post, i) => {
        const big = lead && i === 0;
        return (
          <li
            key={post.id}
            className={cn("card-lift group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-card hover:border-accent/40", big && "md:col-span-full lg:grid lg:grid-cols-[1.25fr_1fr]")}
          >
            <div className="relative aspect-video overflow-hidden bg-tint">
              {post.cover ? (
                <Image
                  src={post.cover}
                  alt=""
                  fill
                  priority={big}
                  sizes={big ? "(min-width: 1024px) 750px, 100vw" : "(min-width: 1024px) 430px, (min-width: 768px) 50vw, 100vw"}
                  unoptimized={/\.(svg|gif)$/i.test(post.cover) || post.cover.startsWith("/uploads/")}
                  className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
              ) : null}
            </div>
            <div className={cn("flex flex-1 flex-col p-5 sm:p-6", big && "lg:justify-center lg:p-10")}>
              <p className="text-sm text-ink-3"><PostMeta post={post} /></p>
              <Title className={cn("mt-3 text-balance text-xl font-bold leading-snug tracking-tight", big && "lg:text-3xl")}>
                <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-accent">{post.title}</Link>
              </Title>
              <p className="mt-3 line-clamp-3 leading-relaxed text-ink-2">{post.excerpt}</p>
              {post.tags.length ? <p className="mt-auto pt-5 text-sm font-medium text-ink-3">{post.tags.join(", ")}</p> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
