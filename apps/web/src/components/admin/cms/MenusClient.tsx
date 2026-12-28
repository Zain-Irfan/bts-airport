"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, Field, moved, removed, replaced, RowControls, SaveBar, SecondaryButton, sendJson, Toggle, useSaver } from "@/components/admin/cms/ui";
import type { FooterMenu, HeaderItem, HeaderMenu, MenuLink } from "@/lib/cms/types";

const PAGE_LIST = "menu-pages";
const newLink = (): MenuLink => ({ id: crypto.randomUUID(), label: "", url: "", newTab: false });

export function MenusClient(initial: { header: HeaderMenu; footer: FooterMenu; pages: { path: string; name: string }[] }) {
  const saver = useSaver();
  const [header, setHeaderState] = useState(initial.header);
  const [footer, setFooterState] = useState(initial.footer);
  const setHeader = (patch: Partial<HeaderMenu>) => { setHeaderState((h) => ({ ...h, ...patch })); saver.touch(); };
  const setFooter = (patch: Partial<FooterMenu>) => { setFooterState((f) => ({ ...f, ...patch })); saver.touch(); };

  return (
    <div className="space-y-5">
      <datalist id={PAGE_LIST}>
        {initial.pages.map((p) => <option key={p.path} value={p.path}>{p.name}</option>)}
      </datalist>

      <Card title="Header menu" hint="Add links under an item to make it a dropdown. Links can be a page (/about-us) or a full https:// address.">
        {header.items.map((item, i) => (
          <HeaderItemRow
            key={item.id}
            item={item}
            onChange={(next) => setHeader({ items: replaced(header.items, i, next) })}
            controls={<RowControls index={i} count={header.items.length} name={item.label || "item"} onMove={(to) => setHeader({ items: moved(header.items, i, to) })} onRemove={() => setHeader({ items: removed(header.items, i) })} />}
          />
        ))}
        <SecondaryButton onClick={() => setHeader({ items: [...header.items, { ...newLink(), children: [] }] })}><Plus className="h-3.5 w-3.5" /> Add menu item</SecondaryButton>
      </Card>

      <Card title="Header button" hint="Leave the text empty to hide the button.">
        <LinkFields link={header.button} onChange={(patch) => setHeader({ button: { ...header.button, ...patch } })} />
      </Card>

      <Card title="Footer columns" hint="Up to 5 columns, next to your contact details.">
        <Field label="Text under the logo" rows={2} value={footer.blurb} onChange={(blurb) => setFooter({ blurb })} />
        {footer.columns.map((column, i) => (
          <div key={column.id} className="space-y-3 rounded-lg border p-3 sm:p-4" style={{ borderColor: "var(--adm-border)" }}>
            <div className="flex items-end gap-3">
              <div className="min-w-0 flex-1"><Field label="Column title" value={column.title} onChange={(title) => setFooter({ columns: replaced(footer.columns, i, { ...column, title }) })} /></div>
              <RowControls index={i} count={footer.columns.length} name={column.title || "column"} onMove={(to) => setFooter({ columns: moved(footer.columns, i, to) })} onRemove={() => window.confirm(`Remove the "${column.title}" column and its links?`) && setFooter({ columns: removed(footer.columns, i) })} />
            </div>
            <LinkList links={column.links} onChange={(links) => setFooter({ columns: replaced(footer.columns, i, { ...column, links }) })} />
          </div>
        ))}
        <SecondaryButton disabled={footer.columns.length >= 5} onClick={() => setFooter({ columns: [...footer.columns, { id: crypto.randomUUID(), title: "", links: [newLink()] }] })}>
          <Plus className="h-3.5 w-3.5" /> Add column
        </SecondaryButton>
      </Card>

      <Card title="Links at the very bottom">
        <LinkList links={footer.bottomLinks} onChange={(bottomLinks) => setFooter({ bottomLinks })} />
      </Card>

      <SaveBar saver={saver} onSave={() => saver.save(async () => { await sendJson("/api/admin/settings", "POST", { menu_header: header, menu_footer: footer }); })} />
    </div>
  );
}

function HeaderItemRow({ item, onChange, controls }: { item: HeaderItem; onChange: (item: HeaderItem) => void; controls: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-lg border p-3 sm:p-4" style={{ borderColor: "var(--adm-border)" }}>
      <LinkFields link={item} onChange={(patch) => onChange({ ...item, ...patch })} controls={controls} />
      <div className="space-y-3 border-l-2 pl-3 sm:ml-4 sm:pl-4" style={{ borderColor: "var(--adm-border)" }}>
        <LinkList links={item.children} addLabel="Add dropdown link" onChange={(children) => onChange({ ...item, children })} />
      </div>
    </div>
  );
}

function LinkList({ links, onChange, addLabel = "Add link" }: { links: MenuLink[]; onChange: (links: MenuLink[]) => void; addLabel?: string }) {
  return (
    <>
      {links.map((link, i) => (
        <LinkFields
          key={link.id}
          link={link}
          onChange={(patch) => onChange(replaced(links, i, { ...link, ...patch }))}
          controls={<RowControls index={i} count={links.length} name={link.label || "link"} onMove={(to) => onChange(moved(links, i, to))} onRemove={() => onChange(removed(links, i))} />}
        />
      ))}
      <SecondaryButton onClick={() => onChange([...links, newLink()])}><Plus className="h-3.5 w-3.5" /> {addLabel}</SecondaryButton>
    </>
  );
}

function LinkFields({ link, onChange, controls }: {
  link: Pick<MenuLink, "label" | "url" | "newTab">; onChange: (patch: Partial<MenuLink>) => void; controls?: React.ReactNode;
}) {
  const style = { background: "var(--adm-input-bg)", borderColor: "var(--adm-input-border)", color: "var(--adm-input-text)" };
  const className = "h-9 min-w-0 flex-1 basis-40 rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5B21B]/50";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input aria-label="Text" placeholder="Text" value={link.label} onChange={(e) => onChange({ label: e.target.value })} style={style} className={className} />
      <input aria-label="Link" placeholder="/page or https://…" list={PAGE_LIST} value={link.url} onChange={(e) => onChange({ url: e.target.value })} style={style} className={className} />
      <Toggle label="New tab" checked={link.newTab} onChange={(newTab) => onChange({ newTab })} />
      {controls}
    </div>
  );
}
