import { resumeContent } from "@/lib/resume/content";
import { DEFAULT_STYLE, type CvData } from "@/lib/resume/cv";

/** The CV as it was before the editor. Shown until one is saved in the dashboard, and when the database is unreachable. */
export const DEFAULT_CV: CvData = {
  style: DEFAULT_STYLE,
  blocks: [
    {
      id: "header",
      type: "header",
      name: resumeContent.name,
      title: resumeContent.title,
      photo: "",
      align: "left",
      details: [
        { text: resumeContent.location, link: "" },
        { text: resumeContent.phone, link: "" },
        { text: resumeContent.email, link: `mailto:${resumeContent.email}` },
      ],
      links: resumeContent.links.map((link) => ({ text: link.label, link: link.href })),
      note: `**Languages:** ${resumeContent.languages}`,
    },
    { id: "summary", type: "text", heading: "Summary", text: resumeContent.summary },
    { id: "skills", type: "skills", heading: "Skills", rows: resumeContent.skills.map((skill) => ({ label: skill.level, value: skill.value })) },
    {
      id: "experience",
      type: "experience",
      heading: "Experience",
      bold: false,
      hidden: [],
      companyLinks: resumeContent.experiences.flatMap((job) => (job.link && job.headingEmphasis ? [{ company: job.headingEmphasis, link: job.link }] : [])),
    },
    {
      id: "projects",
      type: "entries",
      heading: "Projects",
      entries: resumeContent.projects.map((project) => ({
        title: project.headingEmphasis ?? project.headingPrefix,
        link: project.link ?? "",
        suffix: project.headingSuffix ?? "",
        date: project.date ?? "",
        subtitle: project.subtitle ?? "",
        bullets: project.bullets,
      })),
    },
    {
      id: "education",
      type: "education",
      heading: "Education",
      large: true,
      schools: [
        {
          degree: resumeContent.education.degree,
          major: resumeContent.education.major,
          institute: resumeContent.education.institute,
          date: resumeContent.education.duration,
          text: "",
        },
      ],
    },
  ],
};
