import {
  AlignLeft, Award, BadgeCheck, BookOpen, Briefcase, Columns2, FileDown, FolderKanban, Gauge, GraduationCap, Heart, IdCard, Image as ImageIcon,
  Languages, List, Minus, MoveVertical, Quote, Star, Tags, TrendingUp, Users, type LucideIcon,
} from "lucide-react";

import type { BlockType, CvBlock, CvStyle } from "@/lib/resume/cv";

export type Component = { label: string; icon: LucideIcon; type: BlockType; fields?: object };

/** Everything that can be dragged onto a CV. Several are the same block with a different start. */
export const LIBRARY: { group: string; items: Component[] }[] = [
  {
    group: "Basics",
    items: [
      { label: "Header", icon: IdCard, type: "header", fields: { name: "Your name", title: "Job title", details: [{ text: "City, Country", link: "" }], links: [{ text: "Website", link: "https://" }] } },
      { label: "Summary", icon: AlignLeft, type: "text", fields: { heading: "Summary", text: "Two or three sentences about your work." } },
      { label: "Text", icon: AlignLeft, type: "text", fields: { heading: "Heading", text: "Text" } },
      { label: "Bullet list", icon: List, type: "list", fields: { heading: "Highlights", bullets: ["First point"] } },
    ],
  },
  {
    group: "Work",
    items: [
      { label: "Experience", icon: Briefcase, type: "experience", fields: { heading: "Experience" } },
      { label: "Projects", icon: FolderKanban, type: "entries", fields: { heading: "Projects", entries: [{ title: "Project name", suffix: " - what it is", bullets: ["What you built and the result"] }] } },
      { label: "Other jobs", icon: Briefcase, type: "entries", fields: { heading: "Other work", entries: [{ title: "Job title, Company", date: "2024 - 2025", bullets: ["What you did"] }] } },
      { label: "Volunteering", icon: Heart, type: "entries", fields: { heading: "Volunteering", entries: [{ title: "Role, Organisation", date: "2024", bullets: ["What you did"] }] } },
    ],
  },
  {
    group: "Skills",
    items: [
      { label: "Skill lines", icon: List, type: "skills", fields: { heading: "Skills", rows: [{ label: "Advanced", value: "Skill, skill" }] } },
      { label: "Skill tags", icon: Tags, type: "tags", fields: { heading: "Tools", tags: ["Tool", "Tool"] } },
      { label: "Skill levels", icon: Gauge, type: "levels", fields: { heading: "Skills", levels: [{ label: "Skill", level: 4 }] } },
      { label: "Languages", icon: Languages, type: "levels", fields: { heading: "Languages", levels: [{ label: "Bangla", level: 5 }, { label: "English", level: 3 }] } },
    ],
  },
  {
    group: "Education and proof",
    items: [
      { label: "Education", icon: GraduationCap, type: "education", fields: { heading: "Education", large: false, schools: [{ degree: "Degree", institute: "School", date: "2023 - 2026" }] } },
      { label: "Certificates", icon: BadgeCheck, type: "records", fields: { heading: "Certificates", records: [{ title: "Certificate", detail: "Issuer", date: "2026" }] } },
      { label: "Awards", icon: Award, type: "records", fields: { heading: "Awards", records: [{ title: "Award", detail: "Given by", date: "2026" }] } },
      { label: "Publications", icon: BookOpen, type: "records", fields: { heading: "Publications", records: [{ title: "Title", detail: "Where it was published", date: "2026" }] } },
      { label: "Numbers", icon: TrendingUp, type: "stats", fields: { heading: "", stats: [{ value: "0", label: "What it counts" }] } },
      { label: "Quote", icon: Quote, type: "quote", fields: { heading: "Recommendation", text: "What they said", author: "Name, role" } },
      { label: "References", icon: Users, type: "records", fields: { heading: "References", records: [{ title: "Name", detail: "Role, company, email" }] } },
      { label: "Interests", icon: Star, type: "tags", fields: { heading: "Interests", tags: ["Interest"] } },
    ],
  },
  {
    group: "Layout",
    items: [
      { label: "Two columns", icon: Columns2, type: "columns" },
      { label: "Picture", icon: ImageIcon, type: "image" },
      { label: "Line", icon: Minus, type: "divider" },
      { label: "Space", icon: MoveVertical, type: "spacer" },
      { label: "Page break", icon: FileDown, type: "pagebreak" },
    ],
  },
];

const ITEMS = LIBRARY.flatMap((group) => group.items);

/** What a block on the page is called: its heading, or the component it came from. */
export const blockName = (block: CvBlock) => ("heading" in block && block.heading) || ITEMS.find((item) => item.type === block.type)?.label || block.type;

export const LOOKS: { name: string; style: Partial<CvStyle> }[] = [
  { name: "Classic", style: { accent: "#365fa9", font: "Arial", headings: "plain", textSize: 100, spacing: 100, margins: "normal" } },
  { name: "Modern", style: { accent: "#0f766e", font: "Inter", headings: "underline", textSize: 95, spacing: 115, margins: "normal" } },
  { name: "Editorial", style: { accent: "#1f2937", font: "Source Serif 4", headings: "capitals", textSize: 100, spacing: 120, margins: "wide" } },
  { name: "Compact", style: { accent: "#365fa9", font: "Roboto", headings: "underline", textSize: 88, spacing: 75, margins: "narrow" } },
];
