import Link from "next/link";

import Socials from "@/components/site/Socials";
import { loadContent } from "@/lib/site-data";
import { loadProfile } from "@/lib/seo";
import type { NavPage } from "@/lib/site-pages";

export default async function Footer({ pages }: { pages: NavPage[] }) {
  const [profile, content] = await Promise.all([loadProfile(), loadContent()]);
  return (
    <footer className="wrap overflow-hidden pb-24">
      <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 border-t border-line pt-8 sm:flex sm:flex-wrap">
        {[...pages, { href: "/resume", label: "Resume" }].map((page) => (
          <Link key={page.href} href={page.href} className="py-2.5 text-[15px] text-ink-2 hover:text-accent">
            {page.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6 flex flex-col items-center justify-between gap-5 sm:flex-row">
        <p className="text-center text-sm text-ink-3">
          © {new Date().getFullYear()} {profile.name}. All rights reserved.
        </p>
        <Socials items={profile.socials} />
      </div>
      <p
        aria-hidden
        className="mt-6 select-none bg-linear-to-b from-ink/12 to-transparent bg-clip-text text-center text-[clamp(4.5rem,22vw,20rem)] font-bold leading-none tracking-tighter text-transparent"
      >
        {content.footerWord}
      </p>
    </footer>
  );
}
