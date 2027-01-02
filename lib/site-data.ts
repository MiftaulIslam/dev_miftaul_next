import "server-only";

import { cache } from "react";
import { getSiteContent, isMissingTable, listBlogs, listExperiences, listReviews, listSkillSectionsSafe } from "@/lib/dashboard/db";
import { DEFAULT_CONTENT } from "@/lib/site-content";
import { PAGES, type NavPage } from "@/lib/site-pages";

/** A database failure costs the visitor a section, never the page. */
async function safe<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (!isMissingTable(error)) console.error("Site data read failed:", error);
    return fallback;
  }
}

export const loadContent = cache(() => safe(getSiteContent, DEFAULT_CONTENT));
/** Published posts, newest first. One dated in the future waits for its day. */
export const loadPosts = cache(async () => (await safe(listBlogs, [])).filter((post) => post.published && new Date(post.publishedAt || 0) <= new Date()));
export const loadExperiences = () => safe(listExperiences, []);
export const loadReviews = cache(async () => (await safe(listReviews, [])).filter((review) => review.featured));
export const loadSkills = () => listSkillSectionsSafe();

export const GALLERIES = {
  content: { key: "content", label: "Contents" },
  "travel-story": { key: "travel", label: "Travel Story" },
  achievements: { key: "achievements", label: "Achievements" },
} as const;

/** Every page to link to, in menu order. One with nothing published stays out of the navigation and the sitemap. */
export async function loadPages() {
  const [content, posts, reviews] = await Promise.all([loadContent(), loadPosts(), loadReviews()]);
  const pages: NavPage[] = PAGES.slice(0, -1);
  if (reviews.length) pages.push({ href: "/reviews", label: "Reviews", icon: "quote", section: "recommendations" });
  if (posts.length) pages.push({ href: "/blog", label: "Blog", icon: "pen", section: "blog" });
  pages.push(PAGES[PAGES.length - 1]);
  if (content.content.items.length) pages.push({ href: "/content", label: "Contents", icon: "video" });
  if (content.travel.items.length) pages.push({ href: "/travel-story", label: "Travel Story", icon: "compass" });
  if (content.achievements.items.length) pages.push({ href: "/achievements", label: "Achievements", icon: "trophy" });
  return pages;
}
