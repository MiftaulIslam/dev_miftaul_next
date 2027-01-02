import { Fragment, type ReactNode } from "react";

import { rolePlace, type CvBlock, type CvData, type CvRole, type CvStyle, type Place } from "@/lib/resume/cv";

/**
 * Draws a CV. It has its own CSS and no hooks, so the editor canvas, /resume and the
 * PDF (which has no Tailwind) come out the same.
 */

const MM = 96 / 25.4;
/** The PDF prints at this scale, so a page holds more than its CSS size. */
export const PRINT_SCALE = 0.86;
const PAPERS: Record<string, [number, number]> = { A4: [210, 297], Letter: [215.9, 279.4] };
const MARGINS: Record<string, [number, number]> = { narrow: [8, 10], normal: [12, 14], wide: [18, 22] };

/** Paper sizes in mm for the printer, and in CSS px for the editor canvas. */
export function pageSize(style: CvStyle) {
  const [width, height] = PAPERS[style.paper];
  const [y, x] = MARGINS[style.margins];
  const px = (mm: number) => (mm * MM) / PRINT_SCALE;
  return { mm: { width, height, x, y }, px: { width: px(width), x: px(x), y: px(y), page: px(height - 2 * y) } };
}

/** The stylesheet of a web font, or undefined for one every computer has. */
export const fontHref = (style: CvStyle) =>
  style.font === "Arial" ? undefined : `https://fonts.googleapis.com/css2?family=${style.font.replaceAll(" ", "+")}:wght@400;600;700&display=swap`;

const SERIF = ["Source Serif 4", "Lora", "Merriweather"];

export function cvCss(style: CvStyle) {
  const t = style.textSize / 100;
  const s = style.spacing / 100;
  const px = (size: number) => `${+(size * t).toFixed(2)}px`;
  const gap = (size: number) => `${+(size * s).toFixed(2)}px`;
  const family = style.font === "Arial" ? "Arial, Helvetica, sans-serif" : `"${style.font}", ${SERIF.includes(style.font) ? "Georgia, serif" : "Arial, sans-serif"}`;
  const heading = { plain: "", underline: `border-bottom:1.5px solid ${style.accent};padding-bottom:3px;margin-bottom:5px;`, capitals: "text-transform:uppercase;letter-spacing:.06em;" }[style.headings];
  return `
.cv{background:#fff;color:#111;font:400 ${px(16)}/1.35 ${family};overflow-wrap:break-word}
.cv *{box-sizing:border-box;margin:0;padding:0}
.cv a{color:#3758cf;text-decoration:underline}
.cv b{font-weight:700}
.cv img{display:block;max-width:100%}
.cv h1{color:${style.accent};font-size:${px(58)};font-weight:700;line-height:.95;letter-spacing:-.02em}
.cv .cv-title{margin-top:4px;font-size:${px(41)};font-weight:600;line-height:1}
.cv .cv-line{font-size:${px(15)};line-height:1.3}
.cv .cv-title + .cv-line{margin-top:10px}
.cv .cv-head{display:flex;gap:24px;align-items:center}
.cv .cv-head > div{flex:1;min-width:0}
.cv .cv-head.center{flex-direction:column;text-align:center}
.cv .cv-head.right{flex-direction:row-reverse;text-align:right}
.cv .cv-photo{width:${px(128)};height:${px(128)};border-radius:50%;object-fit:cover}
.cv .cv-section{margin-top:${gap(16)}}
.cv .cv-section > h2{color:${style.accent};font-size:${px(20)};font-weight:700;line-height:1.2;break-after:avoid;${heading}}
.cv .cv-pre{white-space:pre-line}
.cv .cv-entry{margin-top:${gap(11)};break-inside:avoid}
.cv .cv-entry-head{display:flex;justify-content:space-between;align-items:baseline;gap:0 12px}
.cv .cv-entry h3{font-size:${px(16)};font-weight:700;line-height:1.1}
.cv .cv-entry h3 a{color:inherit}
.cv .cv-place{font-weight:400}
.cv .cv-date,.cv .cv-sub{flex-shrink:0;font-size:${px(14)}}
.cv .cv-sub{margin-top:3px}
.cv ul.cv-list{margin-top:4px;padding-left:22px;list-style:disc outside}
.cv ul.cv-list li{display:list-item}
.cv .cv-degree{margin-top:2px;font-size:${px(36)};font-weight:700;line-height:1}
.cv .cv-degree.small{font-size:${px(17)};line-height:1.3}
.cv .cv-school + .cv-school{margin-top:${gap(11)}}
.cv .cv-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.cv .cv-tags span{border:1px solid ${style.accent};border-radius:99px;padding:2px 11px;font-size:${px(14)}}
.cv .cv-level{padding-right:2px;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:4px}
.cv .cv-level i{display:inline-block;width:10px;height:10px;margin-left:4px;border:1.5px solid ${style.accent};border-radius:50%}
.cv .cv-level i.on{background:${style.accent}}
.cv .cv-record{display:flex;justify-content:space-between;align-items:baseline;gap:0 12px;margin-top:4px;break-inside:avoid}
.cv .cv-stats{display:flex;flex-wrap:wrap;gap:12px 36px;margin-top:6px}
.cv .cv-stats b{display:block;color:${style.accent};font-size:${px(28)};line-height:1.1}
.cv .cv-stats span{font-size:${px(14)}}
.cv blockquote{margin-top:6px;border-left:3px solid ${style.accent};padding-left:14px;break-inside:avoid}
.cv blockquote footer{margin-top:4px;font-size:${px(14)};font-weight:600}
.cv hr{border:0;border-top:1.5px solid ${style.accent};margin-top:${gap(16)}}
.cv .cv-break{break-after:page;height:0}
.cv .cv-cols{display:grid;gap:0 32px}
.cv .cv-cols > div{min-width:0}
.cv .cv-cols .cv-entry-head,.cv .cv-cols .cv-record{flex-wrap:wrap}
@media screen and (max-width:640px){
.cv-fluid .cv h1{font-size:${px(44)}}
.cv-fluid .cv .cv-title{font-size:${px(30)}}
.cv-fluid .cv .cv-degree:not(.small){font-size:${px(28)}}
.cv-fluid .cv .cv-entry-head,.cv-fluid .cv .cv-record{flex-wrap:wrap}
.cv-fluid .cv .cv-cols{display:block}
.cv-fluid .cv .cv-head{flex-wrap:wrap}
}`;
}

/** Only web, mail, phone and on-site addresses become links. */
const safeHref = (link: string) => {
  const value = link.trim();
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/))/i.test(value)) return value;
  return /^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(value) ? `https://${value}` : undefined;
};

function Anchor({ link, children }: { link: string; children: ReactNode }) {
  const href = safeHref(link);
  return href ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <>{children}</>;
}

/** `**bold**` and `[text](address)`. */
function Rich({ text, bold = true }: { text: string; bold?: boolean }) {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith("**")) return bold ? <b key={i}>{part.slice(2, -2)}</b> : part.slice(2, -2);
    const [, label, link] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
    return <Anchor key={i} link={link}>{label}</Anchor>;
  });
}

const Bullets = ({ items, bold }: { items: string[]; bold?: boolean }) =>
  items.length ? <ul className="cv-list">{items.map((item, i) => <li key={i}><Rich text={item} bold={bold} /></li>)}</ul> : null;

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="cv-section">
      {heading ? <h2>{heading}</h2> : null}
      {children}
    </section>
  );
}

function Entry({ title, date, subtitle, bullets, bold }: { title: ReactNode; date: string; subtitle?: string; bullets: string[]; bold?: boolean }) {
  return (
    <div className="cv-entry">
      <div className="cv-entry-head">
        <h3>{title}</h3>
        {date ? <p className="cv-date">{date}</p> : null}
      </div>
      {subtitle ? <p className="cv-sub"><Rich text={subtitle} /></p> : null}
      <Bullets items={bullets} bold={bold} />
    </div>
  );
}

const Joined = ({ items }: { items: { text: string; link: string }[] }) =>
  items.length ? (
    <p className="cv-line">
      {items.map((item, i) => (
        <Fragment key={i}>{i ? " | " : ""}<Anchor link={item.link}>{item.text}</Anchor></Fragment>
      ))}
    </p>
  ) : null;

function Block({ block, roles }: { block: Exclude<CvBlock, { type: "columns" }>; roles: CvRole[] }) {
  switch (block.type) {
    case "header":
      return (
        <header className={`cv-head ${block.align}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- also drawn for the PDF, where next/image has no server */}
          {block.photo ? <img className="cv-photo" src={safeHref(block.photo)} alt="" /> : null}
          <div>
            <h1>{block.name}</h1>
            {block.title ? <p className="cv-title">{block.title}</p> : null}
            <Joined items={block.details} />
            <Joined items={block.links} />
            {block.note ? <p className="cv-line"><Rich text={block.note} /></p> : null}
          </div>
        </header>
      );
    case "text":
      return <Section heading={block.heading}><p className="cv-pre"><Rich text={block.text} /></p></Section>;
    case "skills":
      return (
        <Section heading={block.heading}>
          {block.rows.map((row, i) => <p key={i}>{row.label ? <b>{row.label}: </b> : null}<Rich text={row.value} /></p>)}
        </Section>
      );
    case "tags":
      return <Section heading={block.heading}><div className="cv-tags">{block.tags.filter(Boolean).map((tag, i) => <span key={i}>{tag}</span>)}</div></Section>;
    case "levels":
      return (
        <Section heading={block.heading}>
          {block.levels.map((row, i) => (
            <div key={i} className="cv-level">
              <span>{row.label}</span>
              <span role="img" aria-label={`${row.level} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= row.level ? "on" : undefined} />)}</span>
            </div>
          ))}
        </Section>
      );
    case "experience":
      return (
        <Section heading={block.heading}>
          {roles.filter((role) => !block.hidden.includes(role.id)).map((role) => {
            const link = block.companyLinks.find((item) => item.company === role.company)?.link;
            const place = rolePlace(role);
            return (
              <Entry
                key={role.id}
                title={<>{role.title}, {link ? <Anchor link={link}>{role.company}</Anchor> : role.company}{place ? <span className="cv-place"> · {place}</span> : null}</>}
                date={role.type ? `${role.duration} (${role.type})` : role.duration}
                bullets={role.description}
                bold={block.bold}
              />
            );
          })}
        </Section>
      );
    case "entries":
      return (
        <Section heading={block.heading}>
          {block.entries.map((entry, i) => (
            <Entry key={i} title={<><Anchor link={entry.link}>{entry.title}</Anchor>{entry.suffix}</>} date={entry.date} subtitle={entry.subtitle} bullets={entry.bullets} />
          ))}
        </Section>
      );
    case "education":
      return (
        <Section heading={block.heading}>
          {block.schools.map((school, i) => (
            <div key={i} className="cv-school" style={{ breakInside: "avoid" }}>
              <p className={block.large ? "cv-degree" : "cv-degree small"}>{school.degree}</p>
              {school.major ? <p><b>Major:</b> {school.major}</p> : null}
              {school.institute ? <p>{school.institute}</p> : null}
              {school.date ? <p>{school.date}</p> : null}
              {school.text ? <p className="cv-pre"><Rich text={school.text} /></p> : null}
            </div>
          ))}
        </Section>
      );
    case "records":
      return (
        <Section heading={block.heading}>
          {block.records.map((record, i) => (
            <div key={i} className="cv-record">
              <p><b><Anchor link={record.link}>{record.title}</Anchor></b>{record.detail ? <>, <Rich text={record.detail} /></> : null}</p>
              {record.date ? <p className="cv-date">{record.date}</p> : null}
            </div>
          ))}
        </Section>
      );
    case "list":
      return <Section heading={block.heading}><Bullets items={block.bullets} /></Section>;
    case "stats":
      return <Section heading={block.heading}><div className="cv-stats">{block.stats.map((stat, i) => <p key={i}><b>{stat.value}</b><span>{stat.label}</span></p>)}</div></Section>;
    case "quote":
      return (
        <Section heading={block.heading}>
          <blockquote><p className="cv-pre"><Rich text={block.text} /></p>{block.author ? <footer>{block.author}</footer> : null}</blockquote>
        </Section>
      );
    case "image":
      return block.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- as above
        <img src={safeHref(block.image)} alt="" style={{ width: `${block.width}%`, marginTop: 12, marginLeft: block.align === "left" ? 0 : "auto", marginRight: block.align === "right" ? 0 : "auto" }} />
      ) : null;
    case "divider":
      return <hr style={block.line === "thick" ? { borderTopWidth: 4 } : { borderTopStyle: block.line as "solid" }} />;
    case "spacer":
      return <div aria-hidden style={{ height: block.height }} />;
    case "pagebreak":
      return <div aria-hidden className="cv-break" />;
  }
}

/** Lets the editor put its frames around the same markup. */
export type Frames = {
  block: (block: CvBlock, place: Place, count: number, content: ReactNode) => ReactNode;
  list: (container: string, count: number, children: ReactNode) => ReactNode;
};

export default function CvDocument({ cv, roles, frames }: { cv: CvData; roles: CvRole[]; frames?: Frames }) {
  const list = (blocks: CvBlock[], container: string): ReactNode => {
    const children = blocks.map((block, index) => {
      const content =
        block.type === "columns" ? (
          <div className="cv-cols" style={{ gridTemplateColumns: block.split.split(":").map((part) => `${part}fr`).join(" ") }}>
            <div>{list(block.left, `${block.id}:left`)}</div>
            <div>{list(block.right, `${block.id}:right`)}</div>
          </div>
        ) : (
          <Block block={block} roles={roles} />
        );
      return <Fragment key={block.id}>{frames ? frames.block(block, { container, index }, blocks.length, content) : content}</Fragment>;
    });
    return frames ? frames.list(container, blocks.length, children) : children;
  };

  return (
    <article className="cv">
      <style dangerouslySetInnerHTML={{ __html: cvCss(cv.style) }} />
      {list(cv.blocks, "root")}
    </article>
  );
}
