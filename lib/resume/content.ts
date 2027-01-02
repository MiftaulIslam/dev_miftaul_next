export type ResumeContactLink = {
  label: string;
  href: string;
};

export type ResumeEntry = {
  headingPrefix: string;
  headingEmphasis?: string;
  headingSuffix?: string;
  date?: string;
  location?: string;
  subtitle?: string;
  bullets: string[];
  link?: string;
};

export type ResumeSkillLine = {
  level: string;
  value: string;
};

export const resumeContent = {
  name: "Miftaul Islam Shuvro",
  title: "Full Stack AI Engineer",
  location: "Dhaka, Bangladesh",
  phone: "01303-380036",
  email: "miftaulislam005@gmail.com",
  links: [
    { label: "miftaul.com", href: "https://miftaul.com" },
    { label: "Github", href: "https://github.com/miftaulislam" },
    { label: "Linkedin", href: "https://www.linkedin.com/in/miftaulislam/" },
    { label: "Leetcode", href: "https://leetcode.com" },
  ] as ResumeContactLink[],
  languages: "English (Conversational), Bangla (Native)",
  summary:
    "Full Stack AI Engineer with 3+ years of experience building SaaS applications and leading developers. I specialize in system design, role-based access control (RBAC) and serverless architectures, and I work with clean architecture and design patterns.",
  skills: [
    {
      level: "Advanced",
      value: "TypeScript, React/NextJS, Node.js, GraphQL, SQL, AWS.",
    },
    { level: "Intermediate", value: "Go, .NET, Docker." },
    { level: "Familiar", value: "C#, Azure, Python." },
  ] as ResumeSkillLine[],
  /** Used when the database is unreachable. The resume normally shows the dashboard's experience records, like the website. */
  experiences: [
    {
      headingPrefix: "Senior Software Engineer, ",
      headingEmphasis: "CreBrains",
      date: "Aug 2026 - Present (Remote)",
      location: "Frisco, Texas, United States",
      link: "https://crebrains.com",
      bullets: [
        "Built AI underwriting and financial review tools with the team, across the React app and a backend of **60+ Go functions** on AWS Lambda.",
        "Cut an AI assistant answer from **35s to 5s** by replacing 20 data lookups with 2.",
        "Built document search for the assistant, which links its answers to the source page. **51 of 53** real questions passed in testing.",
        "Took the automated tests from **113 to 3,900+** with the team and added them to CI.",
        "Moved long AI jobs to queues, so they no longer fail at the **29-second** request limit and users can leave the page and come back to the result.",
        "Built one access-control service with the team for **6 roles and 37 permissions**. A rule change goes live in about a minute, with no redeploy.",
      ],
    },
    {
      headingPrefix: "Co-Founder, ",
      headingEmphasis: "DevJobsNetwork",
      date: "Feb 2026 - Present",
      link: "https://devjobsnetwork.com",
      bullets: [
        "Led development of a tech hiring platform and wrote nearly all of its backend: **50 modules and 700+ API endpoints**.",
        "Load tested it with 100 users at once: **17,561 requests and 0 failures**, with 95% answered within 0.31 seconds.",
        "Built a free CV score from **8 fixed checks** without AI, so the same CV always gets the same result.",
        "Set up access control with **41 permissions and 6 roles**, and kept each company's data separate from the others.",
        "Deployed it on AWS with Docker, with each release built and shipped through GitHub Actions.",
      ],
    },
    {
      headingPrefix: "Software Engineer, ",
      headingEmphasis: "Web Makers Ltd.",
      date: "June 2025 - Dec 2026 (Full-time)",
      location: "Mohammadpur, Dhaka, Bangladesh",
      link: "https://webmakerslimited.com/",
      bullets: [
        "Designed and deployed SaaS applications with a team of **10+ developers**.",
        "Cut security incidents by **85%** with rate limiting and input validation, with no breaches in 6 months.",
        "Brought API response time down from **800ms to 300ms** with queues and caching.",
        "Worked as solution architect on the main features, from requirements to production.",
      ],
    },
    {
      headingPrefix: "Full Stack Developer, Solution Insurance Group",
      date: "Feb 2025 - June 2025 (Contractual)",
      location: "Remote, Bangladesh",
      bullets: [
        "Cut initial load time from **4.2s to 1.1s** (74%) by adding infinite scroll and virtualization for large datasets.",
        "Built a drag-and-drop form builder that lets non-technical staff create complex forms. Support tickets fell by **80%**.",
        "Built **2+ smaller projects** around the core application.",
      ],
    },
    {
      headingPrefix: "Full Stack Developer, Freelance",
      date: "2023 - Present (Remote)",
      location: "Remote, Global",
      bullets: [
        "Designed and deployed **5+ interactive dashboards** for executives in 3 industries, with real-time data over WebSocket and charts in D3.js and Recharts.",
        "Hex Housing: built radius and proximity search for a property platform, used by **10K+ people** to find homes near them.",
        "Homz eCommerce: built the store in Next.js and Supabase. Distance-based and shared delivery fees raised the checkout completion rate by **25%**, and load time fell by **35%**.",
      ],
    },
  ] as ResumeEntry[],
  projects: [
    {
      headingPrefix: "",
      headingEmphasis: "CreBrains",
      headingSuffix: " - CRE Automation Platform",
      link: "https://crebrains.com",
      bullets: [
        "Built a commercial real estate platform for tasks, workflows and documents, with permissions at organisation, transaction, task and document level.",
        "Defined the system design, modular architecture and backend structure as solution architect.",
        "Led 2+ developers and delivered 5+ core features from business requirements to production.",
        "Built the backend with Node.js, GraphQL and AWS Lambda, and added Go services for the busiest endpoints, which cut their response time by 30-40%.",
        "Added LLM-based processing in Python to automate parts of the workflow.",
      ],
    },
    {
      headingPrefix: "",
      headingEmphasis: "Meetyy",
      headingSuffix: " - Mentor Booking & Session Platform",
      link: "https://dev.meetyy.net",
      bullets: [
        "Built a mentor booking platform with 2+ developers, including paid sessions, scheduling, and video and chat support.",
        "Designed the backend architecture, the database schema, a calendar like Google Calendar and the main frontend flows.",
        "Used Clean Architecture with Repository, Specification and Unit of Work patterns to keep queries efficient and the code easy to maintain.",
        "Made it faster with caching, optimized queries and shared frontend state and HTTP utilities.",
      ],
    },
    {
      headingPrefix: "Axivo - Task Management Platform",
      bullets: [
        "Built a multi-tenant task management platform with a Kanban board, list view, docs and a whiteboard.",
        "Developed the NestJS backend, its APIs and data models, and the React frontend.",
        "Wrote a custom drag-and-drop engine that cut interaction latency by 30% when moving tasks and columns.",
      ],
    },
  ] as ResumeEntry[],
  education: {
    degree: "Diploma In Engineering",
    major: "Computer Science and Technology",
    institute: "CPI Management and Technology",
    duration: "2023 - 2026",
  },
} as const;
