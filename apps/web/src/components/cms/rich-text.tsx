import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { isExternalUrl, isSafeUrl } from "@/lib/cms/paths";

// The editor's simple formatting (a small Markdown subset) rendered as React elements — never as raw HTML,
// so nothing typed in the admin can inject markup into the page.

const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;

export function InlineText({ text }: { text: string }): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, label, url, bold, italic] = m;
    if (label) out.push(isSafeUrl(url) ? <TextLink key={m.index} url={url} label={label} /> : label);
    else if (bold) out.push(<strong key={m.index} className="font-semibold text-foreground">{bold}</strong>);
    else out.push(<em key={m.index}>{italic}</em>);
    last = m.index + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return out.map((node, i) => <Fragment key={i}>{node}</Fragment>);
}

function TextLink({ url, label }: { url: string; label: string }) {
  const className = "font-medium text-gold-ink underline underline-offset-4 hover:no-underline";
  if (url.startsWith("/")) return <Link href={url} className={className}>{label}</Link>;
  return (
    <a href={url} className={className} {...(isExternalUrl(url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {label}
    </a>
  );
}

/** Splits a multi-paragraph text field into paragraphs. */
export const toParagraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Block formatting: ## and ### headings, "- " and "1. " lists, paragraphs. */
export function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let para: string[] = [];

  const flushPara = () => {
    if (para.length) blocks.push(<p key={blocks.length}><InlineText text={para.join(" ")} /></p>);
    para = [];
  };
  const flushList = () => {
    if (list) {
      const Tag = list.ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={blocks.length} className={`${list.ordered ? "list-decimal" : "list-disc"} space-y-2 pl-6 marker:text-gold-ink`}>
          {list.items.map((item, i) => <li key={i}><InlineText text={item} /></li>)}
        </Tag>,
      );
    }
    list = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const item = /^(?:([-*])|\d+[.)])\s+(.+)$/.exec(line);
    if (heading) {
      flushPara();
      flushList();
      blocks.push(
        heading[1].length === 2 ? (
          <h2 key={blocks.length} className="pt-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            <InlineText text={heading[2]} />
          </h2>
        ) : (
          <h3 key={blocks.length} className="pt-2 text-xl font-semibold tracking-tight text-foreground">
            <InlineText text={heading[2]} />
          </h3>
        ),
      );
    } else if (item) {
      flushPara();
      const ordered = !item[1];
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      (list as { items: string[] }).items.push(item[2]);
    } else if (!line) {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return <div className="space-y-4 text-base leading-relaxed text-body">{blocks}</div>;
}
