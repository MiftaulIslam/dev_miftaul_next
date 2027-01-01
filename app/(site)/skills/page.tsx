import type { Metadata } from "next";

import { ContactBand, SkillGroups } from "@/components/site/Sections";
import PageHead from "@/components/site/PageHead";
import { pageMetadata, PERSON_ID } from "@/lib/seo";
import { loadContent, loadSkills } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION =
  "The stack Miftaul Islam Shuvro uses in production: React, Next.js, TypeScript, Node.js, NestJS, GraphQL, PostgreSQL, Docker and AWS, and what each one is for.";

export const metadata: Metadata = pageMetadata({ title: "Skills & Tech Stack", description: DESCRIPTION, path: "/skills" });

export default async function SkillsPage() {
  const [content, sections] = await Promise.all([loadContent(), loadSkills()]);
  return (
    <main>
      <PageHead {...content.skills} path="/skills" name="Skills" description={DESCRIPTION} schema={{ about: { "@id": PERSON_ID } }} />
      <div className="mt-12">
        <SkillGroups sections={sections} />
      </div>
      <ContactBand content={content} />
    </main>
  );
}
