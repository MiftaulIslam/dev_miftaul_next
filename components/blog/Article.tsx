import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { common, createLowlight } from "lowlight";

import { headingsOf, nodeText, youtubeId, type Doc, type Mark, type Node } from "@/lib/blog/doc";

const lowlight = createLowlight(common);

type Highlighted = { type: string; value?: string; properties?: { className?: string[] }; children?: Highlighted[] };

const paint = (nodes: Highlighted[]): React.ReactNode =>
  nodes.map((node, i) =>
    node.type === "text" ? node.value : <span key={i} className={node.properties?.className?.join(" ")}>{paint(node.children ?? [])}</span>,
  );

function code(text: string, language: string) {
  return lowlight.registered(language) ? paint(lowlight.highlight(language, text).children as Highlighted[]) : text;
}

const TAGS: Record<string, React.ElementType> = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code", highlight: "mark" };

function marked(text: string, marks: Mark[] = []) {
  return marks.reduceRight<React.ReactNode>((inner, mark) => {
    if (mark.type === "link") {
      const href = mark.attrs?.href ?? "";
      if (/^\/(?!\/)/.test(href)) return <Link href={href}>{inner}</Link>;
      return <a href={href} {...(/^http/i.test(href) && { target: "_blank", rel: "noopener noreferrer" })}>{inner}</a>;
    }
    const Tag = TAGS[mark.type];
    return <Tag>{inner}</Tag>;
  }, text);
}

type Ids = Map<Node, string>;

const all = (nodes: Node[] = [], ids: Ids) => nodes.map((node, i) => <Fragment key={i}>{block(node, ids)}</Fragment>);

function block(node: Node, ids: Ids): React.ReactNode {
  const attrs = node.attrs ?? {};
  const children = all(node.content, ids);
  switch (node.type) {
    case "text": return marked(node.text ?? "", node.marks);
    case "paragraph": return children.length ? <p>{children}</p> : null;
    case "hardBreak": return <br />;
    case "horizontalRule": return <hr />;
    case "heading": {
      const Tag = attrs.level === 3 ? "h3" : "h2";
      return children.length ? <Tag id={ids.get(node)}>{children}</Tag> : null;
    }
    case "blockquote": return <blockquote data-pull={attrs.pull || undefined}>{children}</blockquote>;
    case "bulletList": return <ul>{children}</ul>;
    case "orderedList": return <ol start={Number(attrs.start)}>{children}</ol>;
    case "listItem": return <li>{children}</li>;
    case "taskList": return <ul data-type="taskList">{children}</ul>;
    case "taskItem":
      return (
        <li data-checked={Boolean(attrs.checked)}>
          <label>
            <input type="checkbox" checked={Boolean(attrs.checked)} disabled readOnly aria-label={nodeText(node)} />
          </label>
          <div>{children}</div>
        </li>
      );
    case "codeBlock":
      return (
        // Wide code scrolls, and the keyboard has to reach it.
        <pre tabIndex={0} data-language={attrs.language || undefined}>
          <code>{code(nodeText(node), String(attrs.language))}</code>
        </pre>
      );
    case "callout": return <aside data-callout={attrs.tone}>{children}</aside>;
    case "table":
      return (
        <div className="tableWrapper" tabIndex={0}>
          <table><tbody>{children}</tbody></table>
        </div>
      );
    case "tableRow": return <tr>{children}</tr>;
    case "tableHeader": return <th colSpan={Number(attrs.colspan)} rowSpan={Number(attrs.rowspan)}>{children}</th>;
    case "tableCell": return <td colSpan={Number(attrs.colspan)} rowSpan={Number(attrs.rowspan)}>{children}</td>;
    case "image": {
      const src = String(attrs.src);
      return (
        <figure data-size={attrs.size}>
          <Image
            src={src}
            alt={String(attrs.alt)}
            width={Number(attrs.width) || 1600}
            height={Number(attrs.height) || 900}
            sizes={attrs.size === "normal" ? "(min-width: 768px) 720px, 100vw" : "(min-width: 1100px) 1060px, 100vw"}
            unoptimized={/\.(svg|gif)$/i.test(src) || src.startsWith("/uploads/")}
          />
          {attrs.caption ? <figcaption>{attrs.caption}</figcaption> : null}
        </figure>
      );
    }
    case "youtube":
      return (
        <div data-youtube-video="">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId(attrs.src)}`}
            title="YouTube video"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          />
        </div>
      );
    default: return null;
  }
}

/** A post's body. `doc` has been through `cleanDoc`, so every node and address in it is one of ours. */
export default function Article({ doc }: { doc: Doc }) {
  const ids: Ids = new Map(headingsOf(doc).map((heading) => [heading.node, heading.id]));
  return <div className="article">{all(doc.content, ids)}</div>;
}
