"use client";

import { useId, useRef, useState } from "react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered } from "lucide-react";
import { RichText } from "@/components/cms/rich-text";
import { SecondaryButton } from "@/components/admin/cms/ui";
import { isSafeUrl } from "@/lib/cms/paths";

const TOOLS = [
  { tool: "h2", icon: Heading2, name: "Heading (H2)" },
  { tool: "h3", icon: Heading3, name: "Subheading (H3)" },
  { tool: "bold", icon: Bold, name: "Bold" },
  { tool: "italic", icon: Italic, name: "Italic" },
  { tool: "link", icon: Link2, name: "Link" },
  { tool: "ul", icon: List, name: "Bullet list" },
  { tool: "ol", icon: ListOrdered, name: "Numbered list" },
] as const;
type Tool = (typeof TOOLS)[number]["tool"];

/** Text box with formatting buttons and a preview. Stores the simple markup read by RichText. */
export function RichTextField({ label, value, onChange, rows = 10 }: {
  label: string; value: string; onChange: (value: string) => void; rows?: number;
}) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function edit(change: (selected: string) => string, wholeLines = false) {
    const el = ref.current!;
    let { selectionStart: start, selectionEnd: end } = el;
    if (wholeLines) {
      start = value.lastIndexOf("\n", start - 1) + 1;
      const next = value.indexOf("\n", end);
      end = next < 0 ? value.length : next;
    }
    const inserted = change(value.slice(start, end));
    onChange(value.slice(0, start) + inserted + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + inserted.length);
    });
  }
  const lines = (prefix: (i: number) => string) =>
    edit((s) => (s || "Text").split("\n").map((l, i) => prefix(i) + l.replace(/^(#{2,3}|[-*]|\d+[.)])\s+/, "")).join("\n"), true);
  const addLink = () => {
    const url = window.prompt("Link to (a page like /about-us, or a full https:// address)", "/")?.trim();
    if (!url) return;
    if (!isSafeUrl(url) || /[\s)]/.test(url)) return window.alert("That doesn't look like a valid link.");
    edit((s) => `[${s || "link text"}](${url})`);
  };

  function apply(tool: Tool) {
    switch (tool) {
      case "h2": return lines(() => "## ");
      case "h3": return lines(() => "### ");
      case "bold": return edit((s) => `**${s || "bold text"}**`);
      case "italic": return edit((s) => `*${s || "italic text"}*`);
      case "link": return addLink();
      case "ul": return lines(() => "- ");
      case "ol": return lines((i) => `${i + 1}. `);
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--adm-text-sub)" }}>{label}</label>
      <div className="mb-2 flex flex-wrap gap-1">
        {TOOLS.map(({ tool, icon: Icon, name }) => (
          <SecondaryButton key={name} className="h-8 w-8 px-0" disabled={preview} onClick={() => apply(tool)} aria-label={name} title={name}>
            <Icon className="h-3.5 w-3.5" />
          </SecondaryButton>
        ))}
        <SecondaryButton className="ml-auto h-8" onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</SecondaryButton>
      </div>
      {preview ? (
        <div className="theme-light rounded-lg border bg-background p-5"><RichText text={value} /></div>
      ) : (
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border px-3 py-2 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-[#F5B21B]/50"
          style={{ background: "var(--adm-input-bg)", borderColor: "var(--adm-input-border)", color: "var(--adm-input-text)" }}
        />
      )}
      <p className="mt-1.5 text-xs" style={{ color: "var(--adm-text-muted)" }}>Leave an empty line between paragraphs.</p>
    </div>
  );
}
