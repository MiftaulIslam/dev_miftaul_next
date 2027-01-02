import type { Metadata } from "next";
import { notFound } from "next/navigation";

import PageHead from "@/components/site/PageHead";
import { ContactBand, ReviewCard } from "@/components/site/Sections";
import { pageMetadata, PERSON_ID } from "@/lib/seo";
import { loadContent, loadReviews } from "@/lib/site-data";

export const revalidate = 60;

const DESCRIPTION = "What clients and teammates say about working with Miftaul Islam Shuvro, full stack AI engineer in Dhaka.";

export const metadata: Metadata = pageMetadata({ title: "Client Reviews", description: DESCRIPTION, path: "/reviews" });

export default async function ReviewsPage() {
  const [content, reviews] = await Promise.all([loadContent(), loadReviews()]);
  if (!reviews.length) notFound();
  return (
    <main>
      <PageHead {...content.recommendations} label="Reviews" path="/reviews" name="Reviews" description={DESCRIPTION} schema={{ about: { "@id": PERSON_ID } }} />
      {/* Columns, because quotes differ a lot in length. */}
      <div className="wrap gap-5 py-10 md:columns-2 md:py-12 lg:columns-3">
        {reviews.map((review) => (
          <ReviewCard key={review.id} review={review} className="mb-5 break-inside-avoid" />
        ))}
      </div>
      <ContactBand content={content} />
    </main>
  );
}
