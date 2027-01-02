import type { Metadata } from "next";
import PostCards from "@/components/blog/PostCards";
import ProjectGrid from "@/components/site/ProjectGrid";
import { Contact, Experience, HomeHero, Impact, Recommendations, ServiceCards, SkillRows, SplitHeading } from "@/components/site/Sections";
import { Section, WorkTogether } from "@/components/site/ui";
import { getPortfolioProjects } from "@/lib/projects/server";
import { jsonLd, loadProfile, pageMetadata, personNode, PERSON_ID, SITE_URL, websiteNode, WEBSITE_ID } from "@/lib/seo";
import { loadContent, loadExperiences, loadPosts, loadReviews, loadSkills } from "@/lib/site-data";

/**
 * Static with a one-minute refresh: dashboard edits show within
 * a minute without making every visit wait on the database.
 */
export const revalidate = 60;

const TITLE = "Miftaul Islam Shuvro, Full Stack AI Engineer in Dhaka";
const DESCRIPTION =
  "Full stack AI engineer in Dhaka building SaaS and AI products with React, Next.js, Node.js, Go and AWS. Case studies: CreBrains, Meety, Qrezy, Eizen.";

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/", type: "profile" }),
  title: { absolute: TITLE },
};

/** A summary of every page, each part linking to the full version. */
export default async function Home() {
  const [profile, content, skills, roles, projects, reviews, posts] = await Promise.all([
    loadProfile(),
    loadContent(),
    loadSkills(),
    loadExperiences(),
    getPortfolioProjects(),
    loadReviews(),
    loadPosts(),
  ]);

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      personNode(profile),
      websiteNode(),
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: TITLE,
        description: DESCRIPTION,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": PERSON_ID },
      },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
      <HomeHero profile={profile} content={content} />
      <SkillRows content={content} sections={skills} />
      <Experience heading={content.experience} roles={roles} />
      <Impact content={content} more />
      <Section id="projects">
        <SplitHeading heading={content.projects} href="/work" about="my projects" />
        <ProjectGrid projects={projects.filter((project) => project.onHome)} />
        <WorkTogether text="Building something like one of these?" />
      </Section>
      <ServiceCards content={content} />
      <Recommendations content={content} reviews={reviews} />
      {posts.length ? (
        <Section id="blog">
          <SplitHeading heading={{ line1: "Notes from", line2: "the build.", text: "What I learned making these products." }} href="/blog" about="what I've learned" />
          <div className="mt-12">
            <PostCards posts={posts.slice(0, 3)} />
          </div>
        </Section>
      ) : null}
      <Contact profile={profile} content={content} />
    </main>
  );
}
