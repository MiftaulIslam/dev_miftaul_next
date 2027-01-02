import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, Handshake, Layers, Mail, MapPin, Plus, Quote, Users } from "lucide-react";

import ContactForm from "@/components/site/ContactForm";
import { ICONS } from "@/components/site/icons";
import Socials from "@/components/site/Socials";
import PeekList from "@/components/site/PeekList";
import { MoreLink, Points, Section, SectionHeading, Tags, WorkTogether } from "@/components/site/ui";
import { cn } from "@/lib/cn";
import { renderSummaryWithHighlights as rich } from "@/lib/dashboard/render-summary-highlights";
import { rolePlace } from "@/lib/resume/cv";
import type { ExperienceRecord, PortfolioSettings, ReviewRecord, SkillSection } from "@/lib/dashboard/types";
import type { Heading, IconItem, Offering, Question, SiteContent, Title } from "@/lib/site-content";
import { servicePath } from "@/lib/site-pages";

function IconBox({ name }: { name: string }) {
  const Icon = ICONS[name] ?? ICONS.code;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-tint text-accent">
      <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden />
    </span>
  );
}

/** Two copies side by side make the loop seamless; only the first is announced. */
function Marquee({ speed, reverse = false, children }: { speed: number; reverse?: boolean; children: React.ReactNode }) {
  return (
    <div className="marquee" style={{ ["--speed" as string]: `${speed}s` }}>
      <div className={cn("marquee-track", reverse && "[animation-direction:reverse]")}>
        <div className="flex">{children}</div>
        <div className="flex" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

const statsOf = (profile: PortfolioSettings, content: SiteContent) => [
  { icon: CalendarDays, value: `${profile.yearsOfExperience}+`, label: "Years of experience" },
  { icon: Layers, value: `${profile.totalProjects}+`, label: "Projects delivered" },
  { icon: Handshake, value: `${profile.happyClients}+`, label: "Happy clients" },
  ...content.extraStats.map((stat) => ({ icon: Users, ...stat })),
];

/** Where each figure floats on wide screens: in the sky and over the shirt, never over the face. */
const FLOAT_SPOTS = ["lg:left-[50%] lg:top-[20%]", "lg:right-[2.5%] lg:top-[15%]", "lg:left-[54%] lg:top-[68%]", "lg:right-[3%] lg:top-[80%]"];

/** Hero and about in one: the photo as a scene, the introduction on its open side, the figures floating over it. */
export function HomeHero({ profile, content }: { profile: PortfolioSettings; content: SiteContent }) {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <header id="home" className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-12 pt-[46svh] lg:justify-center lg:pb-16 lg:pt-28">
      {content.heroImage ? (
        <div className="hero-photo absolute inset-x-0 top-0 h-[62svh] lg:left-auto lg:h-full lg:w-[66%]">
          <Image
            src={content.heroImage}
            alt={profile.name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover object-[80%_22%] dark:brightness-[0.58] dark:saturate-[0.8] lg:object-[60%_20%]"
          />
        </div>
      ) : null}
      <div className="wrap relative">
        <h1 className="name-gradient w-fit pb-1 text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-none tracking-[-0.04em]">
          <span className="block">{first}</span> <span className="block">{rest.join(" ")}</span>
        </h1>
        <p className="mt-5 text-2xl font-semibold tracking-tight md:text-[1.75rem]">
          {content.about.line1} {content.about.line2}
        </p>
        <div className="mt-4 max-w-[33rem] leading-[1.75] text-ink-2 md:text-[17px]">{rich(profile.detailedSummary)}</div>
        {content.roles.length ? (
          <ul className="mt-8 flex flex-col gap-y-5 sm:flex-row">
            {content.roles.map((role) => (
              <li key={role.title + role.company} className="flex items-center gap-3.5 border-line sm:pr-6 sm:[&+&]:border-l sm:[&+&]:pl-6">
                {role.logo ? <Image src={role.logo} alt="" width={96} height={96} className="size-12 shrink-0 rounded-xl border border-line bg-white object-contain" /> : null}
                <span>
                  <span className="block text-sm text-ink-2">{role.title}</span>
                  <span className="mt-0.5 block text-lg font-semibold leading-tight tracking-tight">
                    {role.link ? (
                      <a href={role.link} target="_blank" rel="noopener noreferrer" className="-my-2.5 inline-block py-2.5 hover:text-accent">{role.company}</a>
                    ) : (
                      role.company
                    )}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-9 flex flex-col gap-2 sm:flex-row sm:gap-8">
          <Link href="/work" className="btn">View projects</Link>
          <Link href="/contact" className="btn-quiet group">
            Let&apos;s work together
            <ArrowRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
        <div className="mt-8">
          <Socials items={profile.socials} />
        </div>
      </div>
      <ul className="wrap relative mt-9 grid grid-cols-2 gap-3 lg:pointer-events-none lg:absolute lg:inset-0 lg:mt-0 lg:block lg:max-w-none">
        {statsOf(profile, content).map((stat, i) => (
          <li
            key={stat.label}
            style={{ ["--i" as string]: i }}
            className={cn(
              "float glass flex flex-col gap-3 rounded-2xl p-3.5 lg:flex-row lg:items-center lg:pr-5",
              // Figures past the fourth have no spot over the photo.
              FLOAT_SPOTS[i] ? `lg:absolute ${FLOAT_SPOTS[i]}` : "lg:hidden",
            )}
          >
            <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-page">
              <stat.icon className="size-5" strokeWidth={1.75} />
            </span>
            <p>
              <span className="block text-2xl font-bold leading-none tracking-tight">{stat.value}</span>{" "}
              <span className="mt-1 block text-[13px] font-medium leading-tight text-ink-2">{stat.label}</span>
            </p>
          </li>
        ))}
      </ul>
    </header>
  );
}

/** The About page's body. */
export function About({ profile, content }: { profile: PortfolioSettings; content: SiteContent }) {
  return (
    <Section>
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,434px)] lg:gap-24">
        <div>
          <div className="max-w-[42rem] text-lg leading-[1.75] text-ink-2">{rich(profile.detailedSummary)}</div>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-7 sm:grid-cols-4">
            {statsOf(profile, content).map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm text-ink-3">{stat.label}</dt>
                <dd className="text-3xl font-bold tracking-tight">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col gap-2 sm:flex-row sm:gap-8">
            <Link href="/resume" className="btn">View resume</Link>
            <Link href="/contact" className="btn-quiet">Let&apos;s work together</Link>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-card max-lg:order-first">
          <Image src={profile.primaryAvatar} alt={`Portrait of ${profile.name}`} fill sizes="(min-width: 1024px) 434px, 100vw" className="object-cover" />
        </div>
      </div>
    </Section>
  );
}

/** Home: one moving row per layer of the stack. */
export function SkillRows({ content, sections }: { content: SiteContent; sections: SkillSection[] }) {
  return (
    <Section id="skills">
      <SplitHeading heading={content.skills} href="/skills" about="my skills" />
      <div className="mt-12 space-y-7 lg:space-y-3">
        {sections
          .filter((section) => section.skills.length)
          .map((section, i) => (
            <div key={section.id} className="reveal grid items-center gap-x-8 gap-y-1 lg:grid-cols-[150px_minmax(0,1fr)]">
              <h3 className="text-lg font-semibold tracking-tight">{section.title}</h3>
              {/* Phones get every skill at once. A moving row hides most of them on a narrow screen. */}
              <ul className="mt-2 flex flex-wrap gap-2 md:hidden">
                {section.skills.map((skill) => (
                  <li key={skill.id} className="chip flex items-center gap-2 rounded-lg py-1.5 pl-2 pr-3 text-sm font-semibold [&>span]:size-6">
                    <SkillIcon src={skill.icon} />
                    {skill.name}
                  </li>
                ))}
              </ul>
              <div className="min-w-0 max-md:hidden">
                <Marquee speed={34 + (i % 3) * 8} reverse={i % 2 === 1}>
                  {/* Short lists repeat so one copy is always wider than the row. */}
                  {[0, 1, 2].map((copy) => (
                    <ul key={copy} className="flex" aria-hidden={copy > 0 || undefined}>
                      {section.skills.map((skill) => (
                        <li key={skill.id} className="chip mr-3 flex items-center gap-3 whitespace-nowrap rounded-xl px-5 py-3 font-semibold">
                          <SkillIcon src={skill.icon} />
                          {skill.name}
                        </li>
                      ))}
                    </ul>
                  ))}
                </Marquee>
              </div>
            </div>
          ))}
      </div>
    </Section>
  );
}

function SkillIcon({ src }: { src: string }) {
  if (!src) return null;
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white p-0.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs gain nothing from the optimizer */}
      <img src={src} alt="" width={24} height={24} loading="lazy" className="size-full object-contain" />
    </span>
  );
}

/** Skills page: what each tool is used for, grouped by layer. */
export function SkillGroups({ sections }: { sections: SkillSection[] }) {
  return sections
    .filter((section) => section.skills.length)
    .map((section) => (
      <section key={section.id} className="wrap">
        <div className="grid gap-8 border-t border-line py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-16 lg:py-16">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
            {section.subtitle ? <p className="mt-2 font-medium text-ink-2">{section.subtitle}</p> : null}
            {section.description ? <p className="mt-2 max-w-md leading-relaxed text-ink-2">{section.description}</p> : null}
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {section.skills.map((skill) => (
              <li key={skill.id} className="flex gap-4 border-b border-line py-5">
                <SkillIcon src={skill.icon} />
                <div>
                  <h3 className="font-semibold tracking-tight">{skill.name}</h3>
                  {skill.title ? <p className="text-sm text-ink-3">{skill.title}</p> : null}
                  {skill.note ? <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{skill.note}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ));
}

/** One timeline for the homepage and the Experience page. The homepage passes its heading and gets the lead points only. */
export function Experience({ roles, heading }: { roles: ExperienceRecord[]; heading?: Heading }) {
  if (!roles.length) return null;
  const Company = heading ? "h3" : "h2";
  return (
    <Section id="experience">
      {heading ? (
        <div className="mb-14">
          <SplitHeading heading={heading} href="/experience" about="my work experience" />
        </div>
      ) : null}
      <ol>
        {roles.map((role) => (
          <li key={role.id} className="relative pb-16 pl-8 last:pb-0 md:pl-14">
            <span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-px bg-line md:left-3">
              <span className="timeline-fill block h-full bg-linear-to-b from-accent to-accent/20" />
            </span>
            <span
              aria-hidden
              className={cn("absolute left-0 top-2.5 size-[11px] rounded-full border border-accent md:left-[7px]", role.current ? "bg-accent" : "bg-page")}
            />
            <div className="flex items-start gap-4 border-b border-line pb-5">
              {role.logo ? (
                <Image src={role.logo} alt="" width={96} height={96} className="size-12 shrink-0 rounded-xl border border-line bg-white object-contain" />
              ) : (
                <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-card text-lg font-bold text-ink-2">{role.company.charAt(0)}</span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <Company className="text-2xl font-bold tracking-tight">{role.company}</Company>
                  {role.current ? <span className="rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-page">Current</span> : null}
                </div>
                <p className="mt-1 leading-relaxed text-ink-2">
                  {role.title} <span className="text-ink-3">· {role.type ? `${role.type} · ` : ""}</span> <span className="whitespace-nowrap font-medium text-accent">{role.duration}</span>
                </p>
                {rolePlace(role) ? <p className="text-sm text-ink-3">{rolePlace(role)}</p> : null}
              </div>
            </div>
            <div className="mt-5">
              <Points items={role.description} render={rich} />
            </div>
          </li>
        ))}
      </ol>
      {heading ? <WorkTogether text="Want this kind of work on your team?" /> : null}
    </Section>
  );
}

export function Impact({ content, more = false }: { content: SiteContent; more?: boolean }) {
  return (
    <Section id="impact">
      {more ? <SplitHeading heading={content.impact} href="/experience" about="these results" /> : <SectionHeading {...content.impact} />}
      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        {content.impact.cards.map((card) => (
          <article key={card.title} className="reveal flex flex-col rounded-xl border border-line bg-card p-5 sm:p-8">
            <p className="mono text-accent">{card.label}</p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight">
              {card.link ? (
                <a href={card.link} target="_blank" rel="noopener noreferrer" className="-my-2 inline-flex items-center gap-2 py-2 hover:text-accent">
                  {card.title}
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ) : (
                card.title
              )}
            </h3>
            <p className="mt-3 leading-relaxed text-ink-2">{card.text}</p>
            <dl className="my-7 grid gap-3 sm:grid-cols-3">
              {card.metrics.map((metric) => (
                <div key={metric.label} className="flex flex-col-reverse justify-end rounded-lg bg-tint p-3.5">
                  <dt className="mono mt-1 text-ink-3">{metric.label}</dt>
                  <dd className="text-accent text-2xl font-bold">{metric.value}</dd>
                </div>
              ))}
            </dl>
            <Points items={card.points} />
            <p className="mt-auto pt-6 text-sm text-ink-3">Built with {card.tags.join(", ")}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

/** A homepage section's heading, with the button to its full page in the top right corner. */
export function SplitHeading({ heading, href, about }: { heading: Heading | Title; href: string; about: string }) {
  return (
    <div className="relative">
      <SectionHeading {...heading} />
      <MoreLink href={href} about={about} className="max-sm:mt-6 max-sm:w-full sm:absolute sm:right-0 sm:top-0" />
    </div>
  );
}

/** Home: a card per service, each opening its own page. */
export function ServiceCards({ content }: { content: SiteContent }) {
  return (
    <Section id="services">
      <SplitHeading heading={content.services} href="/services" about="my services" />
      <ServiceGrid services={content.services.offerings} />
      <WorkTogether text="Not sure which of these you need? Tell me the problem." />
    </Section>
  );
}

/** With a mouse, a card's picture pops up over it. On touch screens `pictures` puts it inside the card. */
export function ServiceGrid({ services, pictures = false, as: Title = "h3" }: { services: Offering[]; pictures?: boolean; as?: "h2" | "h3" }) {
  return (
    <PeekList className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => {
        const Icon = ICONS[service.icon] ?? ICONS.code;
        return (
          <li key={service.title} className="peek-host relative">
            {service.image ? (
              <span aria-hidden className="peek">
                <Image src={service.image} alt="" width={400} height={250} sizes="400px" className="aspect-[1.6] w-full rounded-[10px] object-cover" />
              </span>
            ) : null}
            <Link href={servicePath(service)} className="reveal card-lift group grid h-full grid-cols-[auto_1fr_auto] content-start items-center gap-x-4 rounded-2xl border border-line bg-card p-5 hover:border-accent/50 sm:p-6 lg:p-7">
              {pictures && service.image ? (
                <Image src={service.image} alt="" width={800} height={500} sizes="(min-width: 768px) 50vw, 100vw" className="col-span-3 mb-5 hidden aspect-[1.6] w-full rounded-xl object-cover pointer-coarse:block" />
              ) : null}
              <span className="grid size-12 place-items-center rounded-xl bg-accent/12 text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-page">
                <Icon className="size-[22px]" strokeWidth={1.75} aria-hidden />
              </span>
              {/* Beside the icon on phones, under it from tablets up. */}
              <Title className="text-xl font-bold leading-tight tracking-tight sm:order-1 sm:col-span-3 sm:mt-6">{service.title}</Title>
              <ArrowUpRight className="size-5 self-start text-ink-3 sm:col-start-3 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
              <p className="order-2 col-span-3 mt-3 leading-relaxed text-ink-2 sm:mt-2">{service.text}</p>
            </Link>
          </li>
        );
      })}
    </PeekList>
  );
}

export function Faq({ questions, ...heading }: Title & { questions: Question[] }) {
  if (!questions.length) return null;
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
        <SectionHeading {...heading} />
        <div className="border-t border-line">
          {questions.map((item, i) => (
            <details key={item.question} open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold tracking-tight hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus className="size-5 shrink-0 text-ink-3 transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-2xl pb-6 leading-[1.75] text-ink-2">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/** Closes every page except Contact itself. */
export function ContactBand({ content }: { content: SiteContent }) {
  const { line1, line2, text } = content.contact;
  return (
    <Section>
      <div className="flex flex-col gap-8 rounded-2xl bg-ink p-7 text-page sm:p-12 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.05] tracking-tight">{line1} {line2}</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed opacity-80">{text}</p>
        </div>
        <Link href="/contact" className="btn btn-invert shrink-0">
          Let&apos;s work together
          <ArrowRight className="size-[18px]" aria-hidden />
        </Link>
      </div>
    </Section>
  );
}

export function ReviewCard({ review, className }: { review: ReviewRecord; className?: string }) {
  return (
    <figure className={cn("flex flex-col rounded-xl border border-line bg-card p-5 sm:p-8", className)}>
      <Quote className="size-6 text-accent" aria-hidden />
      <blockquote className="mb-8 mt-4 whitespace-pre-line leading-relaxed text-ink-2">{rich(review.quote)}</blockquote>
      <figcaption className="mt-auto flex items-center gap-4">
        {review.photo ? (
          <Image src={review.photo} alt="" width={56} height={56} unoptimized={/\.svg$/i.test(review.photo)} className="size-14 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-tint font-semibold text-accent">
            {review.clientName.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase()}
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-semibold">{review.clientName}</span>
          <span className="block text-sm text-ink-3">{[review.clientRole, review.company].filter(Boolean).join(", ")}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Scrolls once there are enough reviews to fill the row, so nobody appears twice side by side. Fewer stand still. */
export function Recommendations({ content, reviews }: { content: SiteContent; reviews: ReviewRecord[] }) {
  if (!reviews.length) return null;
  return (
    <Section id="recommendations">
      <SplitHeading heading={content.recommendations} href="/reviews" about="my reviews" />
      {reviews.length < 4 ? (
        <div className="mt-12 grid gap-4 sm:gap-6 lg:auto-cols-fr lg:grid-flow-col">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <div className="mt-9">
          <Marquee speed={reviews.length * 10}>
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} className="mr-4 w-[min(78vw,400px)] shrink-0 sm:mr-6" />
            ))}
          </Marquee>
        </div>
      )}
    </Section>
  );
}

/** The pitch and the form side by side, so the form starts level with the title. The Contact page shows it as its h1. */
export function Contact({ profile, content, as = "h2" }: { profile: PortfolioSettings; content: SiteContent; as?: "h1" | "h2" }) {
  const { openTo, ...heading } = content.contact;
  const OpenTo = as === "h1" ? "h2" : "h3";
  const details = [
    { icon: Mail, label: "Email", value: <a href={`mailto:${profile.email}`} className="break-all hover:text-accent">{profile.email}</a> },
    { icon: MapPin, label: "Based in", value: profile.location },
    { icon: BriefcaseBusiness, label: "Availability", value: <span className="text-open">{profile.availability}</span> },
  ];
  return (
    <Section id="contact">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="flex flex-col">
          <SectionHeading {...heading} as={as} />
          <dl className="mt-9 space-y-5">
            {details.map(({ icon: Icon, label, value }) => (
              <div key={label} className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-4">
                <span aria-hidden className="row-span-2 grid size-12 place-items-center rounded-xl bg-accent/12 text-accent">
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <dt className="self-end text-sm text-ink-3">{label}</dt>
                <dd className="self-start text-[17px] font-semibold tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
          {openTo.length ? (
            <div className="mt-9">
              <OpenTo className="mb-3 text-sm text-ink-3">Open to</OpenTo>
              <Tags items={openTo} />
            </div>
          ) : null}
          <div className="mt-9 lg:mt-auto lg:pt-9">
            <Socials items={profile.socials} />
          </div>
        </div>
        <ContactForm more={as === "h2"} />
      </div>
    </Section>
  );
}

export function Offline({ content }: { content: SiteContent }) {
  const { entries, image, caption1, caption2, ...heading } = content.offline;
  if (!entries.length) return null;
  return (
    <Section id="offline">
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-40">
        <div>
          <SectionHeading {...heading} />
          <ul className="mt-10 border-t border-line">
            {entries.map((entry: IconItem) => (
              <li key={entry.title} className="reveal flex gap-5 border-b border-line py-5 last:border-0">
                <IconBox name={entry.icon} />
                <div>
                  <h3 className="font-semibold tracking-tight">{entry.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{entry.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {image ? (
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <Image src={image} alt="" fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
            </div>
            {caption1 || caption2 ? (
              <p className="mono absolute bottom-5 left-5 rounded-lg bg-page/90 px-4 py-3 leading-relaxed backdrop-blur">
                {caption1}
                <br />
                {caption2}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Section>
  );
}
