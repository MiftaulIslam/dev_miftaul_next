import type { Metadata } from "next";
import CvDocument, { fontHref, pageSize } from "@/components/resume/CvDocument";
import ResumeToolbar from "@/components/resume/ResumeToolbar";
import { loadLiveCv } from "@/lib/resume/load";
import { jsonLd, loadProfile, pageMetadata, personNode, PERSON_ID, SITE_URL, WEBSITE_ID } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Resume: Full Stack AI Engineer",
  description:
    "Resume of Miftaul Islam Shuvro, full stack AI engineer in Dhaka: roles at CreBrains, DevJobsNetwork, Web Makers Ltd. and Solution Insurance Group, plus Meetyy and Axivo.",
  path: "/resume",
  type: "profile",
});

export default async function ResumePage() {
  const [profile, { cv, roles, version }] = await Promise.all([loadProfile(), loadLiveCv()]);
  const font = fontHref(cv.style);
  const { mm } = pageSize(cv.style);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      personNode(profile),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/resume`,
        url: `${SITE_URL}/resume`,
        name: "Resume of Miftaul Islam Shuvro",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-200 text-slate-900 [color-scheme:light] print:bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }}
      />
      {font ? <link rel="stylesheet" href={font} precedence="default" /> : null}
      <style>{`@page{size:${mm.width}mm ${mm.height}mm;margin:${mm.y}mm ${mm.x}mm}`}</style>
      <ResumeToolbar version={version} />
      <div className="cv-fluid px-4 py-6 print:p-0">
        <div id="cv-print-root" className="mx-auto w-full max-w-[1200px] bg-white px-5 py-7 shadow-[0_16px_42px_rgba(15,23,42,0.16)] sm:px-[78px] sm:py-[40px] print:max-w-none print:p-0 print:shadow-none">
          <CvDocument cv={cv} roles={roles} />
        </div>
      </div>
    </main>
  );
}
