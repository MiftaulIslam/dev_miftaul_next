import type { Metadata } from "next";

import { ContactBand, Experience, Impact } from "@/components/site/Sections";
import PageHead from "@/components/site/PageHead";
import { pageMetadata, PERSON_ID } from "@/lib/seo";
import { loadContent, loadExperiences } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION =
  "Work history of Miftaul Islam Shuvro: CreBrains, DevJobsNetwork, Web Makers Ltd., Solution Insurance Group and freelance work, with measured results in performance and security.";

export const metadata: Metadata = pageMetadata({ title: "Work Experience", description: DESCRIPTION, path: "/experience" });

export default async function ExperiencePage() {
  const [content, roles] = await Promise.all([loadContent(), loadExperiences()]);
  return (
    <main>
      <PageHead {...content.experience} path="/experience" name="Experience" description={DESCRIPTION} schema={{ about: { "@id": PERSON_ID } }} />
      <Experience roles={roles} />
      <Impact content={content} />
      <ContactBand content={content} />
    </main>
  );
}
