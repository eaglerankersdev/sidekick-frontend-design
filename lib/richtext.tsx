import Image from "next/image";
import Link from "next/link";
import { Check, Circle } from "lucide-react";
import type { ReactNode } from "react";
import type { Media } from "./cms-types";
import { mediaUrl } from "./media";

/**
 * Renders SideKick CMS article text (Lexical JSON) as React elements. No HTML strings are ever injected:
 * unknown node types are dropped, and every link is checked again here (defence in depth).
 */
type Node = {
  type: string;
  tag?: string;
  text?: string;
  format?: number | string;
  listType?: "bullet" | "number" | "check";
  checked?: boolean;
  headerState?: number;
  children?: Node[];
  value?: unknown;
  fields?: { linkType?: "custom" | "internal"; url?: string; newTab?: boolean; doc?: { relationTo?: string; value?: unknown } };
};
export type RichTextData = { root?: Node } | null | undefined;

const SAFE_URL = /^(https?:\/\/[^\s]+|\/(?!\/)[^\s]*|#[\w-]+|mailto:[^\s@]+@[^\s@]+)$/;

/** Public paths of internal link targets (mirrors the CMS's `pathOf`). */
const PREFIX: Record<string, string> = {
  industries: "/industries/",
  features: "/features/",
  integrations: "/integrations/",
  posts: "/blog/",
  "case-studies": "/case-studies/",
};
function internalHref(doc?: { relationTo?: string; value?: unknown }) {
  const value = doc?.value as { slug?: string; path?: string } | undefined;
  if (!value || typeof value !== "object") return null;
  if (doc?.relationTo === "pages" || doc?.relationTo === "landing-pages") return value.path ?? null;
  return doc?.relationTo && PREFIX[doc.relationTo] && value.slug ? `${PREFIX[doc.relationTo]}${value.slug}` : null;
}

export const headingId = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";

const textOf = (n: Node): string => (n.text ?? "") + (n.children ?? []).map(textOf).join("");

/** H2/H3 headings for a table of contents, with the same ids the renderer gives them. */
export function outline(data: RichTextData) {
  const seen = new Map<string, number>();
  return (data?.root?.children ?? [])
    .filter((n) => n.type === "heading" && (n.tag === "h2" || n.tag === "h3"))
    .map((n) => {
      const text = textOf(n);
      const base = headingId(text);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { id: count ? `${base}-${count}` : base, text, level: n.tag === "h2" ? 2 : 3 };
    });
}

function formatText(text: string, format: number, key: number) {
  let el: ReactNode = text;
  if (format & 16) el = <code className="rounded bg-ice px-1.5 py-0.5 text-[0.9em]">{el}</code>;
  if (format & 1) el = <strong>{el}</strong>;
  if (format & 2) el = <em>{el}</em>;
  if (format & 8) el = <u>{el}</u>;
  if (format & 4) el = <s>{el}</s>;
  if (format & 32) el = <sub>{el}</sub>;
  if (format & 64) el = <sup>{el}</sup>;
  return <span key={key}>{el}</span>;
}

export function RichText({ data, className }: { data: RichTextData; className?: string }) {
  if (!data?.root) return null;
  const ids = new Map<string, number>();

  function children(nodes: Node[] | undefined): ReactNode[] {
    return (nodes ?? []).map((n, i) => render(n, i));
  }

  function render(n: Node, key: number): ReactNode {
    switch (n.type) {
      case "text":
        return formatText(n.text ?? "", typeof n.format === "number" ? n.format : 0, key);
      case "linebreak":
        return <br key={key} />;
      case "tab":
        return "\t";
      case "paragraph":
        return n.children?.length ? <p key={key} className="mt-5 first:mt-0">{children(n.children)}</p> : null;
      case "heading": {
        const base = headingId(textOf(n));
        const count = ids.get(base) ?? 0;
        ids.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        const Tag = n.tag === "h3" ? "h3" : n.tag === "h4" ? "h4" : "h2";
        const size = Tag === "h2" ? "mt-12 text-[clamp(1.5rem,1.2rem+1vw,1.9rem)]" : Tag === "h3" ? "mt-9 text-[1.3rem]" : "mt-7 text-[1.1rem]";
        return (
          <Tag key={key} id={id} className={`${size} scroll-mt-[calc(var(--header-h)+24px)] leading-tight font-bold text-navy`}>
            {children(n.children)}
          </Tag>
        );
      }
      case "list": {
        const ordered = n.listType === "number";
        const Tag = ordered ? "ol" : "ul";
        return (
          <Tag key={key} className={`mt-5 grid gap-2 pl-6 ${ordered ? "list-decimal" : n.listType === "check" ? "list-none pl-0" : "list-disc"} marker:text-cobalt`}>
            {children(n.children)}
          </Tag>
        );
      }
      case "listitem":
        return (
          <li key={key} className="pl-1">
            {n.checked !== undefined && (n.checked ? <Check aria-hidden className="mr-2 inline size-4 text-cobalt" /> : <Circle aria-hidden className="mr-2 inline size-4 text-muted" />)}
            {children(n.children)}
          </li>
        );
      case "quote":
        return (
          <blockquote key={key} className="mt-8 rounded-lg bg-ice px-6 py-5 text-[1.1rem] leading-relaxed font-semibold text-navy">
            {children(n.children)}
          </blockquote>
        );
      case "horizontalrule":
        return <hr key={key} className="my-10 border-line" />;
      case "link":
      case "autolink": {
        const href = n.fields?.linkType === "internal" ? internalHref(n.fields.doc) : n.fields?.url?.trim();
        if (!href || !SAFE_URL.test(href)) return <span key={key}>{children(n.children)}</span>;
        const cls = "font-semibold text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt";
        if (href.startsWith("/") || href.startsWith("#")) return <Link key={key} href={href} className={cls}>{children(n.children)}</Link>;
        return (
          <a key={key} href={href} className={cls} {...(n.fields?.newTab ? { target: "_blank", rel: "noopener noreferrer" } : { rel: "noopener" })}>
            {children(n.children)}
          </a>
        );
      }
      case "upload": {
        const media = n.value as Media | undefined;
        const src = mediaUrl(media, "feature");
        if (!media || typeof media !== "object" || !src || !media.mimeType?.startsWith("image/")) return null;
        return (
          <figure key={key} className="mt-8">
            <Image src={src} alt={media.alt} width={media.width ?? 1280} height={media.height ?? 720} sizes="(max-width: 900px) 92vw, 720px" className="h-auto w-full rounded-lg bg-canvas" />
            {media.caption && <figcaption className="mt-2 text-[0.9rem] text-muted">{media.caption}</figcaption>}
          </figure>
        );
      }
      case "table":
        return (
          <div key={key} className="mt-8 overflow-x-auto rounded-lg ring-1 ring-line">
            <table className="w-full border-collapse text-left text-[0.95rem]">
              <tbody>{children(n.children)}</tbody>
            </table>
          </div>
        );
      case "tablerow":
        return <tr key={key} className="border-b border-line last:border-0">{children(n.children)}</tr>;
      case "tablecell": {
        const Cell = n.headerState ? "th" : "td";
        return (
          <Cell key={key} className={`px-4 py-3 align-top ${n.headerState ? "bg-canvas font-bold text-navy" : ""}`}>
            {(n.children ?? []).map((c, i) => (c.type === "paragraph" ? <span key={i}>{children(c.children)}</span> : render(c, i)))}
          </Cell>
        );
      }
      default:
        return null;
    }
  }

  return <div className={className}>{children(data.root.children)}</div>;
}
