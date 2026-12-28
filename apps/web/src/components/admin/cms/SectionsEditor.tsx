"use client";

import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { MediaPicker } from "@/components/admin/cms/MediaPicker";
import { RichTextField } from "@/components/admin/cms/RichTextField";
import { Field, moved, removed, replaced, RowControls, SecondaryButton, SelectField, Toggle } from "@/components/admin/cms/ui";
import type { Faq, Section, SectionType } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const TYPES: { type: SectionType; label: string }[] = [
  { type: "text", label: "Text" },
  { type: "image", label: "Image" },
  { type: "fares", label: "Fares table" },
  { type: "reviews", label: "Reviews" },
  { type: "faqs", label: "FAQs" },
  { type: "button", label: "Button" },
];

function newSection(type: SectionType): Section {
  const base = { id: crypto.randomUUID(), heading: "" };
  switch (type) {
    case "text": return { ...base, type, body: "" };
    case "image": return { ...base, type, image: null, mobileImage: null, alt: "", caption: "" };
    case "fares":
      return {
        ...base, type, heading: "Fares", intro: "", note: "",
        columns: ["Journey", "Saloon", "MPV"], rows: [["", "", ""]],
      };
    case "reviews": return { ...base, type, heading: "What our passengers say", items: [{ name: "", text: "", rating: 5, source: "" }] };
    case "faqs": return { ...base, type, heading: "Frequently asked questions", items: [{ q: "", a: "" }] };
    case "button": return { ...base, type, text: "", label: "Get a fixed quote", url: "/#quote", newTab: false };
  }
}

export function SectionsEditor({ sections, onChange }: { sections: Section[]; onChange: (s: Section[]) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      {sections.map((section, i) => {
        const typeLabel = TYPES.find((t) => t.type === section.type)!.label;
        const expanded = open === section.id;
        return (
          <div key={section.id} className="rounded-lg border" style={{ borderColor: "var(--adm-border)", background: "var(--adm-surface-2)" }}>
            <div className="flex items-center gap-2 p-2 sm:p-3">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : section.id)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm"
                style={{ color: "var(--adm-text)" }}
              >
                <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", !expanded && "-rotate-90")} />
                <span className="shrink-0 font-semibold">{typeLabel}</span>
                <span className="truncate" style={{ color: "var(--adm-text-muted)" }}>{section.heading}</span>
              </button>
              <RowControls
                index={i}
                count={sections.length}
                name={`${typeLabel} section`}
                onMove={(to) => onChange(moved(sections, i, to))}
                onRemove={() => window.confirm(`Remove this ${typeLabel.toLowerCase()} section?`) && onChange(removed(sections, i))}
              />
            </div>
            {expanded && (
              <div className="space-y-4 border-t p-3 sm:p-4" style={{ borderColor: "var(--adm-border)" }}>
                <Field label="Heading (H2, optional)" value={section.heading} onChange={(heading) => onChange(replaced(sections, i, { ...section, heading }))} />
                <SectionFields section={section} onChange={(s) => onChange(replaced(sections, i, s))} />
              </div>
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold" style={{ color: "var(--adm-text-sub)" }}>Add section:</span>
        {TYPES.map(({ type, label }) => (
          <SecondaryButton
            key={type}
            onClick={() => {
              const section = newSection(type);
              onChange([...sections, section]);
              setOpen(section.id);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> {label}
          </SecondaryButton>
        ))}
      </div>
    </div>
  );
}

function SectionFields({ section, onChange }: { section: Section; onChange: (s: Section) => void }) {
  switch (section.type) {
    case "text":
      return <RichTextField label="Text" value={section.body} onChange={(body) => onChange({ ...section, body })} />;

    case "image":
      return (
        <>
          <MediaPicker
            label="Image"
            value={section.image?.url ?? ""}
            hint="Smaller versions for phones and tablets are made automatically."
            onChange={(m) =>
              onChange({
                ...section,
                image: m && { url: m.url, width: m.width ?? undefined, height: m.height ?? undefined },
                alt: section.alt || m?.altText || "",
                caption: section.caption || m?.caption || "",
              })
            }
          />
          <Field
            label="Alt text"
            value={section.alt}
            onChange={(alt) => onChange({ ...section, alt })}
            hint={section.image && !section.alt ? "⚠ Describe the picture in a few words, for Google and screen readers." : "Describes the picture for Google and screen readers."}
          />
          <Field label="Caption (optional)" value={section.caption} onChange={(caption) => onChange({ ...section, caption })} />
          <MediaPicker
            label="Different image for phones (optional)"
            value={section.mobileImage?.url ?? ""}
            hint="Only needed when the main picture doesn't work on a narrow screen."
            onChange={(m) => onChange({ ...section, mobileImage: m && { url: m.url, width: m.width ?? undefined, height: m.height ?? undefined } })}
          />
        </>
      );

    case "fares":
      return <FaresFields section={section} onChange={onChange} />;

    case "reviews":
      return (
        <>
          <p className="text-xs" style={{ color: "var(--adm-text-muted)" }}>Only publish genuine reviews from real customers. UK law bans fake ones.</p>
          {section.items.map((item, i) => {
            const set = (patch: Partial<typeof item>) => onChange({ ...section, items: replaced(section.items, i, { ...item, ...patch }) });
            return (
              <div key={i} className="space-y-3 rounded-lg border p-3" style={{ borderColor: "var(--adm-border)" }}>
                <div className="flex justify-end">
                  <RowControls index={i} count={section.items.length} name={`review ${i + 1}`} onMove={(to) => onChange({ ...section, items: moved(section.items, i, to) })} onRemove={() => onChange({ ...section, items: removed(section.items, i) })} />
                </div>
                <Field label="Review" rows={3} value={item.text} onChange={(text) => set({ text })} />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Customer name" value={item.name} onChange={(name) => set({ name })} />
                  <SelectField label="Stars" value={String(item.rating)} onChange={(r) => set({ rating: Number(r) })} options={["5", "4", "3", "2", "1"].map((v) => ({ value: v, label: v }))} />
                  <Field label="Where from" placeholder="e.g. Google, May 2026" value={item.source} onChange={(source) => set({ source })} />
                </div>
              </div>
            );
          })}
          <SecondaryButton onClick={() => onChange({ ...section, items: [...section.items, { name: "", text: "", rating: 5, source: "" }] })}>
            <Plus className="h-3.5 w-3.5" /> Add review
          </SecondaryButton>
        </>
      );

    case "faqs":
      return <FaqFields items={section.items} onChange={(items) => onChange({ ...section, items })} />;

    case "button":
      return (
        <>
          <RichTextField label="Text above the button (optional)" rows={4} value={section.text} onChange={(text) => onChange({ ...section, text })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Button text" value={section.label} onChange={(label) => onChange({ ...section, label })} />
            <Field label="Link" value={section.url} onChange={(url) => onChange({ ...section, url })} hint="A page like /about-us, /#quote for the booking form, or a full https:// link." />
          </div>
          <Toggle label="Open in a new tab" checked={section.newTab} onChange={(newTab) => onChange({ ...section, newTab })} />
        </>
      );
  }
}

export function FaqFields({ items, onChange }: { items: Faq[]; onChange: (items: Faq[]) => void }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-lg border p-3" style={{ borderColor: "var(--adm-border)" }}>
          <div className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <Field label={`Question ${i + 1}`} value={item.q} onChange={(q) => onChange(replaced(items, i, { ...item, q }))} />
            </div>
            <RowControls index={i} count={items.length} name={`question ${i + 1}`} onMove={(to) => onChange(moved(items, i, to))} onRemove={() => onChange(removed(items, i))} />
          </div>
          <Field label="Answer" rows={3} value={item.a} onChange={(a) => onChange(replaced(items, i, { ...item, a }))} />
        </div>
      ))}
      <SecondaryButton onClick={() => onChange([...items, { q: "", a: "" }])}>
        <Plus className="h-3.5 w-3.5" /> Add question
      </SecondaryButton>
    </div>
  );
}

type Fares = Extract<Section, { type: "fares" }>;

function FaresFields({ section, onChange }: { section: Fares; onChange: (s: Section) => void }) {
  const { columns, rows } = section;
  const cell = "h-9 w-full min-w-24 rounded-md border px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5B21B]/50";
  const style = { background: "var(--adm-input-bg)", borderColor: "var(--adm-input-border)", color: "var(--adm-input-text)" };
  return (
    <>
      <p className="text-xs" style={{ color: "var(--adm-text-muted)" }}>
        Prices typed here are not linked to your vehicle rates. Update them whenever the rates change.
      </p>
      <RichTextField label="Introduction (optional)" rows={3} value={section.intro} onChange={(intro) => onChange({ ...section, intro })} />
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-1.5">
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={i}>
                  <input aria-label={`Column ${i + 1} name`} value={c} style={style} className={cn(cell, "font-semibold")} onChange={(e) => onChange({ ...section, columns: replaced(columns, i, e.target.value) })} />
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {columns.map((c, i) => (
                  <td key={i}>
                    <input aria-label={`Row ${r + 1}, ${c}`} value={row[i] ?? ""} placeholder={i ? "£" : "Heathrow to central London"} style={style} className={cell} onChange={(e) => onChange({ ...section, rows: replaced(rows, r, columns.map((_, x) => (x === i ? e.target.value : (row[x] ?? "")))) })} />
                  </td>
                ))}
                <td><RowControls index={r} count={rows.length} name={`row ${r + 1}`} onMove={(to) => onChange({ ...section, rows: moved(rows, r, to) })} onRemove={() => onChange({ ...section, rows: removed(rows, r) })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <SecondaryButton onClick={() => onChange({ ...section, rows: [...rows, columns.map(() => "")] })}><Plus className="h-3.5 w-3.5" /> Add row</SecondaryButton>
        <SecondaryButton disabled={columns.length >= 8} onClick={() => onChange({ ...section, columns: [...columns, ""], rows: rows.map((r) => [...r, ""]) })}><Plus className="h-3.5 w-3.5" /> Add column</SecondaryButton>
        <SecondaryButton disabled={columns.length <= 1} onClick={() => onChange({ ...section, columns: columns.slice(0, -1), rows: rows.map((r) => r.slice(0, columns.length - 1)) })}>Remove last column</SecondaryButton>
      </div>
      <Field label="Note under the table (optional)" value={section.note} onChange={(note) => onChange({ ...section, note })} />
    </>
  );
}
