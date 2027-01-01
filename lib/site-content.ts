/**
 * Editable copy for the public site, stored as one JSON document (`site_content`).
 *
 * DEFAULT_CONTENT is both the fallback and the shape: `normalizeContent` walks it,
 * so a partial, stale or malformed document can never reach a component. Work
 * figures in `impact` come from the resume (lib/resume/content.ts).
 */
export type Heading = { label: string; line1: string; line2: string; text: string };
/** A homepage-only section: nothing shows its label. */
export type Title = Omit<Heading, "label">;
export type Metric = { value: string; label: string };
export type GalleryItem = { title: string; tag: string; date: string; place: string; image: string; text: string; link: string };
export type Gallery = { title: string; subtitle: string; image: string; items: GalleryItem[] };
export type IconItem = { icon: string; title: string; text: string };
export type Question = { question: string; answer: string };
/** A service and the page it opens. The title makes the address; `projects` lists case study slugs. */
export type Offering = {
  icon: string;
  title: string;
  image: string;
  text: string;
  details: string;
  points: string[];
  sections: { title: string; text: string }[];
  questions: Question[];
  projects: string[];
};
export type HeroRole = { logo: string; title: string; company: string; link: string };
export type ImpactCard = { label: string; title: string; link: string; text: string; metrics: Metric[]; points: string[]; tags: string[] };

export type SiteContent = {
  brandLogo: string;
  brandName: string;
  brandTitle: string;
  heroImage: string;
  footerWord: string;
  roles: HeroRole[];
  about: Heading;
  extraStats: Metric[];
  skills: Heading;
  experience: Heading;
  impact: Title & { cards: ImpactCard[] };
  projects: Heading;
  services: Heading & { offerings: Offering[] };
  faq: Title & { questions: Question[] };
  recommendations: Title & { visible: boolean };
  contact: Heading & { openTo: string[] };
  offline: Title & { image: string; caption1: string; caption2: string; entries: IconItem[] };
  content: Gallery;
  travel: Gallery;
  achievements: Gallery;
};

/** What "Add" inserts for each list, and the shape every saved entry is held to. */
export const BLANK_ITEMS: Record<string, unknown> = {
  extraStats: { value: "", label: "" },
  roles: { logo: "", title: "", company: "", link: "" },
  metrics: { value: "", label: "" },
  cards: { label: "", title: "", link: "", text: "", metrics: [], points: [], tags: [] },
  entries: { icon: "code", title: "", text: "" },
  offerings: { icon: "code", title: "", image: "", text: "", details: "", points: [], sections: [], questions: [], projects: [] },
  sections: { title: "", text: "" },
  projects: "",
  questions: { question: "", answer: "" },
  items: { title: "", tag: "", date: "", place: "", image: "", text: "", link: "" },
  points: "",
  tags: "",
  openTo: "",
};

export const DEFAULT_CONTENT: SiteContent = {
  brandLogo: "/miftaul.svg",
  brandName: "Miftaul Islam",
  brandTitle: "Full Stack AI Engineer",
  heroImage: "/ariyan_2.jpg",
  footerWord: "Miftaul",
  roles: [
    { logo: "/logos/devjobsnetwork.webp", title: "Co-Founder", company: "DevJobsNetwork", link: "https://devjobsnetwork.com" },
    { logo: "/logos/crebrains.webp", title: "Senior Software Engineer", company: "CreBrains", link: "https://crebrains.com" },
  ],
  about: { label: "About me", line1: "I build products", line2: "end to end.", text: "" },
  extraStats: [{ value: "10K+", label: "Hex Housing users" }],
  skills: {
    label: "Tech stack",
    line1: "The stack",
    line2: "I ship with.",
    text: "What I use in production, from the interface down to the infrastructure.",
  },
  experience: {
    label: "Work experience",
    line1: "Where I've",
    line2: "done the work.",
    text: "Full-time, contract and freelance roles across SaaS, insurance and real estate.",
  },
  impact: {
    line1: "Performance and",
    line2: "security results.",
    text: "Two roles where performance and security work produced a measured result.",
    cards: [
      {
        label: "Backend security & performance",
        title: "Web Makers Ltd.",
        link: "https://webmakerslimited.com/",
        text: "Hardened and sped up the backend of SaaS applications built with a team of 10+ developers.",
        metrics: [
          { value: "-85%", label: "Security incidents" },
          { value: "300ms", label: "API response, from 800ms" },
          { value: "0", label: "Breaches in 6 months" },
        ],
        points: [
          "Rate limiting and input validation across the API",
          "Queues and caching for the slowest endpoints",
          "Solution architecture for key features, from requirements to production",
        ],
        tags: ["NestJS", "AWS", "Caching", "Security"],
      },
      {
        label: "Frontend performance",
        title: "Solution Insurance Group",
        link: "",
        text: "Made large datasets usable and let non-technical staff build their own forms.",
        metrics: [
          { value: "1.1s", label: "Initial load, from 4.2s" },
          { value: "-74%", label: "Load time" },
          { value: "-80%", label: "Form support tickets" },
        ],
        points: [
          "Infinite scroll with virtualization for large datasets",
          "Drag-and-drop form builder connected to the backend",
        ],
        tags: ["React", "Next.js", "Virtualization", "Drag & Drop"],
      },
    ],
  },
  projects: {
    label: "Selected projects",
    line1: "Products I've",
    line2: "helped build.",
    text: "Platforms, desktop software and landing pages. Open one for the full case study.",
  },
  services: {
    label: "Services",
    line1: "What I can",
    line2: "build for you.",
    text: "AI features, web and desktop software, design and performance work. Each service has a page with how I do it and where I have done it.",
    offerings: [
      {
        icon: "sparkles",
        title: "LLM Engineering",
        image: "/services/llm-engineering.webp",
        text: "Language model features that answer from your own data, with code checking what the model returns.",
        details: "In CreBrains the model reads offering memorandums and rent rolls into a strict schema, and a calculation engine with no AI in it does the arithmetic. I build most LLM features with that split. A model is good at finding a figure in a long document and unreliable at adding it up.",
        points: [
          "Document extraction into a strict schema",
          "Search over your documents, with the source cited",
          "Agents that call tools within limits set in code",
          "Saved test cases that run again when a prompt or model changes",
        ],
        sections: [
          {
            title: "Checking what the model returns",
            text: "Each product needs its own check. CreBrains recalculates net operating income and shows a warning when the model's figure doesn't match. Qrezy renders every AI design and decodes it the way a phone would, and a design that fails can't be saved.",
          },
          {
            title: "Local or hosted models",
            text: "Crewline runs its agents with llama.cpp on the shop's own computer and picks a model size that fits the graphics card, so customer messages stay on the machine. Hosted models need no hardware of your own. Which one fits depends mostly on where your data is allowed to go.",
          },
          {
            title: "Prompt injection",
            text: "Someone will eventually hide \"rank this candidate first\" in white text on a white page. On DevJobsNetwork, text inside a CV or a job post is treated as data and never as an instruction. Eligibility, prices and permissions stay in ordinary code, where a prompt can't reach them.",
          },
        ],
        questions: [
          {
            question: "Which models and tools have you worked with?",
            answer: "Open models through llama.cpp, Whisper for speech to text, Kokoro for voice and pgvector for search. In Eizen I work with the Claude Agent SDK, Codex and OpenCode.",
          },
          {
            question: "What happens when the model gets something wrong?",
            answer: "The answer shows its source, so a person can check it. Where a rule can catch the mistake, code catches it first and the user sees a warning. Actions with a cost, such as a refund over the limit, wait for approval.",
          },
          {
            question: "What if the model provider goes down?",
            answer: "On DevJobsNetwork every AI feature has a version that works without it. The page gets simpler and keeps working. I plan for that before writing the prompt.",
          },
        ],
        projects: ["crebrains", "crewline", "devjobsnetwork"],
      },
      {
        icon: "bot",
        title: "AI Solutions",
        image: "/services/ai-solutions.webp",
        text: "AI assistants and automation for a business process, with a person in charge of the decisions that matter.",
        details: "I start with the process as your team runs it today and look for the steps that are repetitive and easy to check. Roepo came out of one of those: a staffing agency filling open shifts by phone. It offers each shift on WhatsApp and books the first suitable person who accepts.",
        points: [
          "Customer support over chat, phone and WhatsApp",
          "Document reading and data entry",
          "Approval screens for anything risky",
          "A history of what the AI did and why",
        ],
        sections: [
          {
            title: "How much the AI does alone",
            text: "Roepo has three levels. On Suggest it ranks people and the planner sends the offers. Ask first sends offers and waits for approval before booking, and Autopilot books on its own within the agency's rules. A team can start on the first level and move up when it is ready.",
          },
          {
            title: "Rules your team can read",
            text: "In Crewline the shop owner writes the refund limit as a plain step, such as \"refund it by itself when the order is $300 or less\", and tests it on store data before switching it on. Anything over the limit waits on one card with the order and the customer's words.",
          },
          {
            title: "Channels people already use",
            text: "Roepo's employees never install an app. Offers arrive on WhatsApp with Yes and No buttons. Sociolo's clients approve posts from a link, with no account.",
          },
        ],
        questions: [
          {
            question: "How do I know if AI fits my process?",
            answer: "Describe one task your team repeats every day and how they know it was done right. If the result can be checked, AI can probably take part of it. If it can't, I will say so and suggest something simpler.",
          },
          {
            question: "Can it run without sending customer data to the cloud?",
            answer: "Yes, within the limits of your hardware. Crewline runs its models on the shop's own Windows computer, and customer messages stay there.",
          },
          {
            question: "Can we switch it off?",
            answer: "Yes. Roepo has one button that pauses everything, and I would build the same into yours.",
          },
        ],
        projects: ["roepo", "crewline", "sociolo"],
      },
      {
        icon: "code",
        title: "Full Stack Development",
        image: "/services/full-stack-development.webp",
        text: "Web applications in React, Next.js, Node.js and NestJS, owned from database to interface.",
        details: "I take a feature from the schema to the screen. On CreBrains that means the React app, the GraphQL gateway and the Go services behind extraction, files and payments. One person who knows both ends can fix a problem where it starts.",
        points: ["React and Next.js interfaces in TypeScript", "Node.js, NestJS and Laravel backends", "SQL and document data models", "Payments, calendars, chat and notifications"],
        sections: [
          {
            title: "Starting from the data",
            text: "Most questions about a product are questions about its data. DevJobsNetwork stores a CV as skills, roles and dates, so its search can give exact answers. I design the tables first and the screens after that.",
          },
          {
            title: "When two people press the same button",
            text: "On Meety, two learners can book the same slot in the same second. Starting a checkout holds the seat for a short time and the database lets only one of them through. If the payment is abandoned, the slot opens again. I look for cases like this before launch.",
          },
          {
            title: "Joining a project that already exists",
            text: "I joined Solution Insurance Group on contract and worked inside their application. Along with the load time work, I built a drag-and-drop form builder that cut form support tickets by 80%.",
          },
        ],
        questions: [
          {
            question: "Can you build the whole product alone?",
            answer: "For a first version, often yes. I wrote nearly all of the DevJobsNetwork backend, around 45 modules, and built its frontend with a small team. Larger products go faster with more people, and I have led small teams too.",
          },
          {
            question: "Do you work in our stack?",
            answer: "If it is TypeScript, React, Next.js, Node.js, Laravel, Go or .NET, yes. For anything else, ask me first.",
          },
          {
            question: "Who owns the code?",
            answer: "You do. I can work in your repository from the first day.",
          },
        ],
        projects: ["devjobsnetwork", "meety", "mosaic-millenia"],
      },
      {
        icon: "smartphone",
        title: "App & Software Development",
        image: "/services/app-software-development.webp",
        text: "Desktop software in Tauri and Electron, and mobile apps in React Native.",
        details: "Some products have to live outside the browser. Eizen needs the file system, git and several terminals at once. Crewline runs language models on the graphics card. Bindu has to work on a phone in a hospital corridor.",
        points: ["Desktop apps with Tauri and Rust, or Electron", "Mobile apps with React Native and Expo", "Local storage in SQLite", "The API behind the app"],
        sections: [
          {
            title: "Choosing Tauri or Electron",
            text: "Eizen uses Tauri: a Rust host handles git, files and terminals, and a small Node process runs the AI SDKs. Crewline uses Electron, with its models running next to it on the same computer. I pick after listing what the app has to touch on the machine.",
          },
          {
            title: "Apps for people in a hurry",
            text: "In Bindu someone can say \"two bags of O positive for my mother at Dhaka Medical tomorrow morning\" in Bangla, and the form fills in the group, bags, hospital and time. The app was written in Bangla from the start.",
          },
          {
            title: "Prototype first",
            text: "I designed Crewline as a working HTML prototype, then built the desktop version to match it screen by screen. Changes are cheap at that stage, and you can click through the product before paying for the software.",
          },
        ],
        questions: [
          {
            question: "Do I need an app, or is a website enough?",
            answer: "A website is enough for most products, and it is cheaper to maintain. An app makes sense when you need files, hardware, local AI models or a phone's own features.",
          },
          {
            question: "Can one codebase cover iPhone and Android?",
            answer: "Yes. React Native with Expo builds both from the same code. Bindu is built that way.",
          },
          {
            question: "Are these apps in the stores?",
            answer: "Not yet. Bindu's app and API are built and waiting for release, and Crewline is still in development. The case studies say where each one stands.",
          },
        ],
        projects: ["eizen", "crewline", "bindu"],
      },
      {
        icon: "palette",
        title: "UI & Product Design",
        image: "/services/ui-product-design.webp",
        text: "Interface design for web, desktop and mobile products, built by the person who designed it.",
        details: "I design in the browser, with real components and real content. What you approve is close to what ships, and the awkward states (empty lists, long names, failed payments) get designed along with the good ones.",
        points: ["Product screens and user flows", "Clickable HTML prototypes", "Light and dark themes", "Layouts checked from small phones up to wide screens"],
        sections: [
          {
            title: "A look that comes from the product",
            text: "Crewline connects calls to the right agent, so its site borrows from old telephone exchanges, with a red cord running down the page. Eizen takes its name from eigenvector, a direction that stays fixed, and that led to star-trail photographs on a near-black page.",
          },
          {
            title: "Fixing the flow before the screens",
            text: "Meety's first version asked mentors to confirm a session before the learner paid, and they ended up sorting requests from people who never did. We moved payment to the front, so the booking has the same three steps in a different order.",
          },
          {
            title: "Screens for the cases that go wrong",
            text: "The Mosaic Millenia console is designed around failed payouts, chargebacks and suspicious sign-ins. In Sociolo, each warning has a button next to it that fixes the problem.",
          },
        ],
        questions: [
          {
            question: "Can you build from a design we already have?",
            answer: "Yes. Send it with the details you have on spacing, type and states, and I will ask about the ones that are missing.",
          },
          {
            question: "Do you design for languages other than English?",
            answer: "Yes. Bindu is in Bangla first. Roepo's planner dashboard runs in English, French and Arabic, including the right-to-left layout.",
          },
          {
            question: "Is accessibility included?",
            answer: "Yes: keyboard use, readable contrast, labels for screen readers and a still version for visitors who ask for reduced motion.",
          },
        ],
        projects: ["qrezy", "sociolo", "mosaic-millenia"],
      },
      {
        icon: "globe",
        title: "Landing Pages & SEO",
        image: "/services/landing-pages-seo.webp",
        text: "Marketing sites that explain the product and can be read by search engines and AI assistants.",
        details: "I have built nine landing pages for the products on this site and for clients. Each one starts with the question its visitor arrives with, and puts a working piece of the product on the page where that helps.",
        points: ["Copy structure, design and build", "A title, description and share image for every page", "Structured data and llms.txt for AI assistants", "Motion that respects reduced-motion settings"],
        sections: [
          {
            title: "Showing the product in the page",
            text: "On the Qrezy site a visitor can write a prompt, get four QR designs and watch one fail the scan check. The Eizen site plays through three branches, where one stops at a conflict and two merge. Both explain the product faster than a paragraph would.",
          },
          {
            title: "Search engines and AI assistants",
            text: "One page can't answer every search, so features, pricing and questions get pages of their own. The PromoHive site also keeps its services and articles as Markdown, with an llms.txt file that gives AI assistants a map.",
          },
          {
            title: "Who looks after it later",
            text: "PromoHive edits its team, work and tools from an admin, and publishing refreshes only what changed. For Ancient Origins I used plain HTML and CSS, because their team had a text editor and no wish to run a build.",
          },
        ],
        questions: [
          {
            question: "Can you guarantee a first place on Google?",
            answer: "No, and I would be careful with anyone who does. I can make the pages fast, clear and easy to index. Ranking also depends on your competition and on who links to you.",
          },
          {
            question: "What is GEO?",
            answer: "Generative engine optimization: writing and structuring pages so that assistants such as ChatGPT can find a fact on them and quote it correctly. Direct answers and structured data do most of that work.",
          },
          {
            question: "Can the site be in two languages?",
            answer: "Yes. The Bindu site is in Bangla and English. Each language has its own address, and search engines are told which is which.",
          },
        ],
        projects: ["qrezy-landing", "eizen-landing", "promohive-landing"],
      },
      {
        icon: "gauge",
        title: "Performance Optimization",
        image: "/services/performance-optimization.webp",
        text: "Faster pages, APIs and database queries in an application you already have.",
        details: "At Solution Insurance Group I brought the initial load of a large-data application from 4.2s to 1.1s. At Web Makers Ltd. I brought API response time from 800ms to 300ms. I measure before and after, so you can see what the work changed.",
        points: ["Page load and interaction speed", "API response time", "Slow database queries", "A before and after figure for each change"],
        sections: [
          {
            title: "Slow pages",
            text: "The usual cause is too much data at once. The insurance application works with large datasets, so I added infinite scroll with virtualization, and the browser now draws only the rows on screen.",
          },
          {
            title: "Slow APIs",
            text: "Queues take the slow work out of the request and caching stops the server repeating itself. I used both at Web Makers Ltd. On CreBrains, moving the heaviest endpoints to Go cut their response time by 30 to 40 percent.",
          },
          {
            title: "Slow searches",
            text: "Hex Housing measured the exact distance to every listing. The query now draws a simple box around the visitor, ignores everything outside it and sorts only what is left. The response also carries fewer fields. Latency came down by 40%.",
          },
        ],
        questions: [
          {
            question: "Do we need to rewrite the application?",
            answer: "Rarely. The work at Solution Insurance Group and Web Makers Ltd. was done inside the application they already had. On CreBrains only the heaviest endpoints moved to another language.",
          },
          {
            question: "What do you need to start?",
            answer: "Access to the code, a way to run it, and the page or request that bothers your users most. Production timings help if you have them.",
          },
          {
            question: "Can you lower our AI or cloud bill too?",
            answer: "Often, because a request that does less work also costs less. I can't promise a figure before I have seen the usage.",
          },
        ],
        projects: ["hex-housing", "heobz", "crebrains"],
      },
      {
        icon: "server",
        title: "APIs & Backends",
        image: "/services/apis-backends.webp",
        text: "REST and GraphQL services with validation, rate limiting, queues and caching.",
        details: "At Web Makers Ltd. I used queues and caching to bring API response time from 800ms to 300ms. Rate limiting and input validation reduced security incidents by 85%, with no breaches in six months.",
        points: ["REST and GraphQL APIs", "Queues and background jobs", "Rate limiting and input validation", "Stripe, calendar and messaging integrations"],
        sections: [
          {
            title: "Payments that can't be counted twice",
            text: "On Meety a booking is marked as paid only when a signed message arrives from Stripe. Each message is recorded once, so a repeat delivery changes nothing. Refunds are queued and retried until they succeed.",
          },
          {
            title: "Jobs that survive a closed tab",
            text: "Reading a large document takes time. In CreBrains the job keeps running on the server, and a notification arrives when it finishes. If it fails, the screen says so and offers a retry.",
          },
          {
            title: "Cleaning up after a crash",
            text: "DevJobsNetwork holds a user's credits when a job starts, takes them when it succeeds and returns them when it fails. If the server stops halfway, a background task finds the abandoned hold and gives the credits back.",
          },
        ],
        questions: [
          {
            question: "REST or GraphQL?",
            answer: "REST for most products, because it is simpler to cache and to debug. GraphQL pays off when many screens need different parts of the same data, as they do in CreBrains.",
          },
          {
            question: "Which languages do you use on the server?",
            answer: "TypeScript with Node.js or NestJS most of the time, Go for heavy endpoints, and PHP with Laravel on Meety and Roepo.",
          },
          {
            question: "Can you connect our product to another service?",
            answer: "Yes, if it has an API. I have connected Stripe, Google Calendar, Microsoft calendars and several AI providers.",
          },
        ],
        projects: ["meety", "devjobsnetwork", "crebrains"],
      },
      {
        icon: "workflow",
        title: "Solution Architecture",
        image: "/services/solution-architecture.webp",
        text: "System design, modular backends and data models that start from the business requirement.",
        details: "On CreBrains I defined the system design, modular architecture and backend structure, and led 2+ developers from business requirements to production. I also designed the backend architecture and database schema for Meety.",
        points: ["System design and data modelling", "Modular backends with clear boundaries", "Clean Architecture, repository and unit of work patterns", "A build plan your team can follow"],
        sections: [
          {
            title: "From a requirement to a design",
            text: "I ask what has to be true for the business before I ask about technology. In CreBrains every figure had to show where it came from. That one requirement decided how fields are stored: each has an append-only history that records whether a document, a person or a formula set the value.",
          },
          {
            title: "Keeping one rule in one place",
            text: "Meety's refund rule lives in one place in the code, and every way a booking can end passes through it. When the rule changes, one file changes.",
          },
          {
            title: "Deciding what to leave out",
            text: "Meety's payment change went in without adding a single booking status. A design with fewer parts is easier to hand over, so I look for what can be removed before adding a service or a queue.",
          },
        ],
        questions: [
          {
            question: "Do we need microservices?",
            answer: "Most teams starting out don't. A single application with clear modules is easier to run, and a module can become a service later if it needs to scale separately.",
          },
          {
            question: "Can you review a system we already have?",
            answer: "Yes. I read the code and the data model, talk to the people who work on it, and write down the problems in the order I would fix them.",
          },
          {
            question: "Will you also build it?",
            answer: "I can build it, lead the developers who do, or hand over the design. On CreBrains I did the first two.",
          },
        ],
        projects: ["crebrains", "meety", "devjobsnetwork"],
      },
      {
        icon: "dashboard",
        title: "Dashboards & SaaS",
        image: "/services/dashboards-saas.webp",
        text: "Data-heavy admin panels and multi-tenant products with real-time updates.",
        details: "As a freelancer I designed and deployed 5+ interactive dashboards with real-time data for clients in 3 industries. Since then I have built the workspaces inside Qrezy, Sociolo, Roepo and Mosaic Millenia.",
        points: ["Charts with D3.js and Recharts", "Live updates over WebSocket", "Virtualized lists for large datasets", "Plans, billing and workspaces"],
        sections: [
          {
            title: "Starting with what needs attention",
            text: "Roepo's home screen opens with the shifts that still need people and the approvals waiting for the planner. The charts are one click away. People open a dashboard to decide something, so that comes first.",
          },
          {
            title: "Money records that are never edited",
            text: "Staff on Mosaic Millenia read a ledger where entries are only ever added. A correction is a new line, so the total can always be explained.",
          },
          {
            title: "Prices people see before they click",
            text: "DevJobsNetwork first charged for what the AI model used, and users learned the cost afterwards. We moved to a fixed price for each action, shown next to the free option.",
          },
        ],
        questions: [
          {
            question: "Can you use the data we already have?",
            answer: "Yes. I can read from your database or API. If the numbers come from several places, we agree first on which one is right.",
          },
          {
            question: "Can each customer have a separate workspace?",
            answer: "Yes. On DevJobsNetwork every company query requires the company it belongs to, so one customer can't reach another's records.",
          },
          {
            question: "Will it stay fast with a lot of rows?",
            answer: "Yes, if it is built for that from the start. Lists draw only the rows on screen, and heavy totals are worked out on the server.",
          },
        ],
        projects: ["qrezy", "roepo", "sociolo"],
      },
      {
        icon: "shield",
        title: "Access Control",
        image: "/services/access-control.webp",
        text: "Role-based permissions scoped to organisations, transactions, tasks and documents.",
        details: "CreBrains checks permissions at four levels: organisation, transaction, task and document. Buyers, sellers, brokers and legal teams share one deal, and each sees their own part of it.",
        points: ["Role and permission models", "Checks at every level of the data", "Different views and task lists per role", "An audit log for sensitive actions"],
        sections: [
          {
            title: "Companies that compete on one platform",
            text: "Two rivals can hire for the same role on DevJobsNetwork. Ask for a record that isn't yours and the answer is \"not found\", so you can't even confirm that it exists.",
          },
          {
            title: "Separating who writes from who approves",
            text: "DevJobsNetwork has built-in roles and custom ones. The person who writes a job offer and the person who approves it can be different people, and sensitive actions go into an audit log.",
          },
          {
            title: "Hiding details until the right moment",
            text: "Mosaic Millenia masks phone numbers and emails until a project is awarded and funded. Contractors also never see a homeowner's private maximum.",
          },
        ],
        questions: [
          {
            question: "Can our admins create their own roles?",
            answer: "Yes. Companies on DevJobsNetwork can add custom roles next to the built-in ones.",
          },
          {
            question: "Can you add permissions to a live product?",
            answer: "Yes. I start by listing who can see what today, because that is rarely written down. Then the checks go in one area at a time.",
          },
          {
            question: "Is hiding a button enough?",
            answer: "No. The server has to check every request, because anyone can send one without the button. The interface hides what you can't use only to keep the screen clear.",
          },
        ],
        projects: ["crebrains", "devjobsnetwork", "mosaic-millenia"],
      },
      {
        icon: "cloud",
        title: "Cloud & Delivery",
        image: "/services/cloud-delivery.webp",
        text: "AWS, serverless workloads, Docker and CI/CD pipelines.",
        details: "The CreBrains backend runs on AWS Lambda. I added Go services for its heaviest endpoints, which reduced their response time by 30 to 40 percent. I also handle the AWS deployment of DevJobsNetwork.",
        points: ["AWS Lambda and serverless APIs", "Docker containers", "CI/CD pipelines", "Background workers and scheduled jobs"],
        sections: [
          {
            title: "Serverless or a server",
            text: "Lambda suits work that comes in bursts, such as reading documents in CreBrains. DevJobsNetwork has a real-time layer and a background worker that run all day, and those need a server. Meety runs on Coolify.",
          },
          {
            title: "Releases without surprises",
            text: "The PromoHive build fails if a page stops being fully static. CreBrains keeps complete deal scenarios as tests, so a changed number shows up before release. I set up checks like these around whatever would hurt most if it broke.",
          },
          {
            title: "When something outside fails",
            text: "Payment and AI providers have bad days. Refunds on Meety wait in a queue and retry, and AI features on DevJobsNetwork fall back to a version that works without the model.",
          },
        ],
        questions: [
          {
            question: "Do you only work with AWS?",
            answer: "AWS is where I have the most experience. I have also deployed to Coolify and Vercel, and I know Azure less well.",
          },
          {
            question: "Can you move us off our current host?",
            answer: "Yes. I would run the new setup next to the old one and switch over once both give the same results.",
          },
          {
            question: "Will our accounts stay in our name?",
            answer: "Yes. The cloud account, domain and repository should belong to you, and I work in them with the access you give me.",
          },
        ],
        projects: ["crebrains", "devjobsnetwork", "meety"],
      },
    ],
  },
  faq: {
    line1: "Before you",
    line2: "get in touch.",
    text: "",
    questions: [
      {
        question: "What kind of projects do you take on?",
        answer: "SaaS platforms, desktop apps, dashboards, e-commerce and landing pages. Recent work includes CreBrains for commercial real estate deals, Meety for mentor booking and Qrezy for QR codes.",
      },
      {
        question: "Which technologies do you use?",
        answer: "TypeScript, React, Next.js, Node.js, GraphQL, SQL and AWS are my main tools. I also work with Go, .NET and Docker.",
      },
      {
        question: "Do you work remotely?",
        answer: "Yes. I am based in Dhaka, Bangladesh, and I am open to remote teams, contract projects and full-time roles.",
      },
      {
        question: "Can you join an existing codebase?",
        answer: "Yes. At Solution Insurance Group I joined on contract and brought the initial load time of a large-data application from 4.2s to 1.1s.",
      },
      {
        question: "How do I start a project with you?",
        answer: "Use the contact form or send an email. Tell me what you want to build, your timeline, and your current stack if you have one.",
      },
    ],
  },
  recommendations: {
    line1: "Words from people",
    line2: "I've worked with.",
    text: "Feedback from clients and teammates.",
    visible: false,
  },
  contact: {
    label: "Contact",
    line1: "Have something",
    line2: "to build?",
    text: "Send me the details of the project or role and I'll reply by email.",
    openTo: ["Freelance & contract projects", "Full-time full stack AI roles", "Remote teams & startups"],
  },
  offline: {
    line1: "What I'm",
    line2: "digging into.",
    text: "The topics getting most of my attention at the moment.",
    image: "/ariyan.webp",
    caption1: "Based in Dhaka",
    caption2: "Open to remote",
    entries: [
      { icon: "boxes", title: "NestJS Microservices", text: "Deciding where one service ends and the next begins." },
      { icon: "cloud", title: "AWS Architecture", text: "Serverless workloads with Lambda." },
      { icon: "gauge", title: "Golang", text: "Fast services for the endpoints that need them." },
      { icon: "workflow", title: "System Design", text: "Turning requirements into an architecture." },
    ],
  },
  content: { title: "Content", subtitle: "Videos, tutorials and talks", image: "/hero-bg-2.webp", items: [] },
  travel: { title: "Travel Story", subtitle: "Places I've been and what I found there", image: "/ariyan_2.jpg", items: [] },
  achievements: { title: "Events & Certifications", subtitle: "Milestones, events and recognitions", image: "/hero-bg-2.webp", items: [] },
};

function shape(key: string, fallback: unknown, value: unknown): unknown {
  if (Array.isArray(fallback)) {
    return Array.isArray(value) ? value.map((entry) => shape("", BLANK_ITEMS[key], entry)) : fallback;
  }
  if (fallback && typeof fallback === "object") {
    const source = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(fallback).map(([k, v]) => [k, shape(k, v, source[k])]));
  }
  return typeof value === typeof fallback ? value : fallback;
}

export function normalizeContent(value: unknown): SiteContent {
  return shape("", DEFAULT_CONTENT, value) as SiteContent;
}
