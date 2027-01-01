import type { Metadata } from "next";

import { About, ContactBand, Offline } from "@/components/site/Sections";
import PageHead from "@/components/site/PageHead";
import { loadProfile, pageMetadata, personNode, PERSON_ID } from "@/lib/seo";
import { loadContent, loadExperiences } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION =
  "Miftaul Islam Shuvro is a full stack AI engineer and solution architect in Dhaka, Bangladesh, with 3+ years building SaaS platforms, dashboards and e-commerce.";

export const metadata: Metadata = pageMetadata({
  title: "About: Full Stack AI Engineer in Dhaka",
  description: DESCRIPTION,
  path: "/about",
  type: "profile",
});

export default async function AboutPage() {
  const [profile, content, roles] = await Promise.all([loadProfile(), loadContent(), loadExperiences()]);
  const current = roles.find((role) => role.current);

  return (
    <main>
      <PageHead
        {...content.about}
        path="/about"
        name="About"
        type="ProfilePage"
        description={DESCRIPTION}
        schema={{ mainEntity: { "@id": PERSON_ID } }}
        nodes={[personNode(profile)]}
        text={
          // The facts in one plain sentence: what a reader, or an answer engine, came for.
          <p>
            {profile.name} is a {new Intl.ListFormat("en").format(profile.designations)} based in {profile.location}, with {profile.yearsOfExperience}+ years of
            experience{current ? `, currently at ${current.company}` : ""}.
          </p>
        }
      />
      <About profile={profile} content={content} />
      <Offline content={content} />
      <ContactBand content={content} />
    </main>
  );
}
