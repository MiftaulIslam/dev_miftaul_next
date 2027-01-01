import type { Metadata } from "next";
import ProjectGrid from "@/components/site/ProjectGrid";
import { ContactBand } from "@/components/site/Sections";
import PageHead from "@/components/site/PageHead";
import { getPortfolioProjects } from "@/lib/projects/server";
import { pageMetadata, projectUrl } from "@/lib/seo";
import { loadContent } from "@/lib/site-data";

const DESCRIPTION =
  "Case studies by Miftaul Islam Shuvro: AI platforms, marketplaces, desktop software for coding agents and customer support, and the landing pages that go with them.";

export const metadata: Metadata = pageMetadata({
  title: "Projects & Case Studies",
  description: DESCRIPTION,
  path: "/work",
});

/** Every project, indexable. Saving a project in the dashboard refreshes it at once. */
export const revalidate = 60;

export default async function WorkIndexPage() {
  const [projects, content] = await Promise.all([getPortfolioProjects(), loadContent()]);

  return (
    <main>
      <PageHead
        {...content.projects}
        path="/work"
        name="Projects"
        type="CollectionPage"
        description={DESCRIPTION}
        schema={{
          mainEntity: {
            "@type": "ItemList",
            itemListElement: projects.map((project, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: projectUrl(project),
              name: project.name,
            })),
          },
        }}
      />
      <div className="wrap pb-10">
        <ProjectGrid projects={projects} headingLevel="h2" filterable />
      </div>
      <ContactBand content={content} />
    </main>
  );
}
