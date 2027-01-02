import Image from "next/image";

import Article from "@/components/blog/Article";
import { Tags } from "@/components/site/ui";
import type { BlogRecord, PortfolioSettings } from "@/lib/dashboard/types";
import { headingsOf, readingMinutes, wordCount } from "@/lib/blog/doc";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" });

/** When it came out and how long it takes. */
export function PostMeta({ post }: { post: BlogRecord }) {
  return (
    <>
      <time dateTime={post.publishedAt || post.updatedAt}>{dateFormat.format(new Date(post.publishedAt || post.updatedAt))}</time>
      <span aria-hidden> · </span>
      {readingMinutes(wordCount(post.content))} min read
    </>
  );
}

/** The whole post from title to last line. The dashboard preview shows the same thing. */
export default function PostView({ post, profile }: { post: BlogRecord; profile: PortfolioSettings }) {
  const headings = headingsOf(post.body).filter((heading) => heading.text);
  return (
    <article>
      <header className="mx-auto max-w-[45rem]">
        {post.tags.length ? <Tags items={post.tags} /> : null}
        <h1 className="mt-5 text-balance break-words text-[clamp(2rem,5vw,3.25rem)] font-bold leading-[1.1] tracking-tight">{post.title}</h1>
        {post.excerpt ? <p className="mt-5 text-lg leading-relaxed text-ink-2 sm:text-xl">{post.excerpt}</p> : null}
        <div className="mt-7 flex items-center gap-3.5">
          <Image src={profile.primaryAvatar} alt="" width={48} height={48} className="size-12 rounded-full object-cover object-top" />
          <p className="text-sm text-ink-3">
            <span className="block text-base font-semibold text-ink">{profile.name}</span>
            <PostMeta post={post} />
          </p>
        </div>
      </header>

      {post.cover ? (
        <Image
          src={post.cover}
          alt={post.coverAlt}
          width={1600}
          height={900}
          priority
          sizes="(min-width: 1100px) 1060px, 100vw"
          unoptimized={/\.(svg|gif)$/i.test(post.cover) || post.cover.startsWith("/uploads/")}
          className="mx-auto mt-10 aspect-video w-full max-w-[66rem] rounded-2xl border border-line object-cover"
        />
      ) : null}

      <div className="mt-10 md:mt-14">
        {headings.length > 2 ? (
          <details className="mx-auto mb-10 max-w-[45rem] rounded-xl border border-line bg-card px-5 py-1">
            <summary className="min-h-11 py-2.5 font-semibold">In this post</summary>
            <ol className="pb-3">
              {headings.map((heading) => (
                <li key={heading.id} className={heading.level === 3 ? "pl-5" : undefined}>
                  <a href={`#${heading.id}`} className="block py-2 text-ink-2 hover:text-accent">{heading.text}</a>
                </li>
              ))}
            </ol>
          </details>
        ) : null}
        <Article doc={post.body} />
      </div>
    </article>
  );
}
