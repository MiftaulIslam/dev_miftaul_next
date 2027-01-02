import type { MetadataRoute } from "next";
import { getPortfolioProjects } from "@/lib/projects/server";
import { loadContent, loadPages, loadPosts } from "@/lib/site-data";
import { absoluteUrl, projectUrl, SITE_URL } from "@/lib/seo";
import { servicePath } from "@/lib/site-pages";

/** Hourly: a project added in the dashboard reaches the sitemap within the hour. */
export const revalidate = 3600;

/**
 * Canonical, indexable URLs only. `lastModified` is on posts alone: nothing
 * else tracks a real edit date, and a "now" stamp on every fetch teaches
 * crawlers to ignore the field.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, pages, posts, content] = await Promise.all([getPortfolioProjects(), loadPages(), loadPosts(), loadContent()]);

  return [
    ...pages.map((page) => ({ url: `${SITE_URL}${page.href}` })),
    ...content.services.offerings.map((service) => ({
      url: absoluteUrl(servicePath(service)),
      images: service.image ? [absoluteUrl(service.image)] : undefined,
    })),
    ...projects.map((project) => ({
      url: projectUrl(project),
      images: project.plate.src ? [absoluteUrl(project.plate.src)] : undefined,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      images: post.cover ? [absoluteUrl(post.cover)] : undefined,
    })),
    { url: `${SITE_URL}/resume` },
  ];
}
