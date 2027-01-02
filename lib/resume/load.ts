import "server-only";

import { createHash } from "node:crypto";

import { getLiveCv, isMissingTable, listExperiences } from "@/lib/dashboard/db";
import { resumeContent } from "@/lib/resume/content";
import type { CvData, CvRole } from "@/lib/resume/cv";
import { DEFAULT_CV } from "@/lib/resume/default-cv";

const FALLBACK_ROLES: CvRole[] = resumeContent.experiences.map((job, index) => {
  const [title, company] = `${job.headingPrefix}${job.headingEmphasis ?? ""}`.split(", ");
  const [, duration = "", type = ""] = job.date?.match(/^(.*?)(?: \((.*)\))?$/) ?? [];
  return { id: index + 1, title, company, location: job.location ?? "", duration, type, description: job.bullets };
});

/** The CV on /resume with the website's jobs. A database failure falls back to the copy in the code. */
export async function loadLiveCv(): Promise<{ cv: CvData; roles: CvRole[]; version: string }> {
  const read = async <T>(load: () => Promise<T | null>, fallback: T) => {
    try {
      return (await load()) ?? fallback;
    } catch (error) {
      if (!isMissingTable(error)) console.error("CV read failed:", error);
      return fallback;
    }
  };
  const [cv, jobs] = await Promise.all([read(getLiveCv, DEFAULT_CV), read<CvRole[]>(listExperiences, [])]);
  const roles = jobs.length ? jobs : FALLBACK_ROLES;
  // In the PDF's address, so an edit is not hidden behind the cached file.
  const version = createHash("sha1").update(JSON.stringify([cv, roles])).digest("hex").slice(0, 10);
  return { cv, roles, version };
}
