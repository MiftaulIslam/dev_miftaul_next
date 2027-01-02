import type { Metadata } from "next";

import { Contact } from "@/components/site/Sections";
import PageHead from "@/components/site/PageHead";
import { loadProfile, pageMetadata, PERSON_ID } from "@/lib/seo";
import { loadContent } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION =
  "Contact Miftaul Islam Shuvro about a freelance project, a contract or a full-time full stack role. Based in Dhaka, Bangladesh, and open to remote teams.";

export const metadata: Metadata = pageMetadata({ title: "Contact", description: DESCRIPTION, path: "/contact" });

export default async function ContactPage() {
  const [profile, content] = await Promise.all([loadProfile(), loadContent()]);
  return (
    <main>
      <PageHead {...content.contact} titleBelow path="/contact" name="Contact" type="ContactPage" description={DESCRIPTION} schema={{ about: { "@id": PERSON_ID } }} />
      <div className="-mt-14 md:-mt-24">
        <Contact profile={profile} content={content} as="h1" />
      </div>
    </main>
  );
}
