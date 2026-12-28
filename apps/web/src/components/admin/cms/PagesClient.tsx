"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { Card, Field, NoticeBar, PrimaryButton, SecondaryButton, sendJson, type Notice } from "@/components/admin/cms/ui";

type Row = {
  id: string; name: string; path: string; status: "DRAFT" | "PUBLISHED"; noIndex: boolean; builtin: boolean; missingMeta: boolean;
};

export function PagesClient({ pages }: { pages: Row[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const q = query.trim().toLowerCase();
  const shown = pages.filter((p) => !q || p.name.toLowerCase().includes(q) || p.path.includes(q));

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
    } catch (e) {
      setNotice({ type: "err", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const create = () =>
    run(async () => {
      const { id } = await sendJson<{ id: string }>("/api/admin/cms/pages", "POST", { name });
      router.push(`/admin/pages/${id}`);
    });

  const remove = (page: Row) => {
    if (!window.confirm(`Delete "${page.name}" permanently? This can't be undone.`)) return;
    void run(async () => {
      await sendJson(`/api/admin/cms/pages/${page.id}`, "DELETE");
      setNotice({
        type: "ok",
        text: `"${page.name}" is deleted.${page.status === "PUBLISHED" ? ` If ${page.path} was linked anywhere, add a redirect for it.` : ""}`,
      });
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <Card title="New page" hint="It starts as a draft, so nobody sees it until you publish it.">
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void create(); }}>
          <div className="min-w-60 flex-1">
            <Field label="Page name" value={name} onChange={setName} placeholder="e.g. Heathrow to Oxford Taxi" />
          </div>
          <PrimaryButton type="submit" disabled={busy || !name.trim()}><Plus className="h-4 w-4" /> Create page</PrimaryButton>
        </form>
      </Card>
      <NoticeBar notice={notice} />
      <div className="max-w-sm"><Field label="Find a page" value={query} onChange={setQuery} type="search" /></div>
      <div className="overflow-x-auto rounded-xl border" style={{ background: "var(--adm-surface)", borderColor: "var(--adm-border)" }}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead>
            <tr className="border-b text-xs" style={{ borderColor: "var(--adm-border)", color: "var(--adm-text-muted)" }}>
              <th className="px-4 py-3 font-semibold">Page</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-b last:border-0" style={{ borderColor: "var(--adm-border-soft)" }}>
                <td className="px-4 py-3">
                  <Link href={`/admin/pages/${p.id}`} className="font-semibold hover:underline" style={{ color: "var(--adm-text)" }}>{p.name}</Link>
                  <span className="block font-mono text-xs" style={{ color: "var(--adm-text-muted)" }}>{p.path}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="flex flex-wrap gap-1.5 text-xs font-semibold">
                    {p.status === "PUBLISHED" ? <Badge className="bg-emerald-500/15 text-emerald-500">Published</Badge> : <Badge className="bg-amber-500/15 text-amber-500">Draft</Badge>}
                    {p.noIndex && <Badge className="bg-red-500/15 text-red-500">Noindex</Badge>}
                    {p.missingMeta && <Badge className="bg-amber-500/15 text-amber-500">Meta title or description missing</Badge>}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="flex justify-end gap-1.5">
                    <Link href={`/admin/pages/${p.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold hover:bg-[#F5B21B]/10" style={{ borderColor: "var(--adm-border)", color: "var(--adm-text-sub)" }}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                    {p.status === "PUBLISHED" && (
                      <a href={p.path} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold hover:bg-[#F5B21B]/10" style={{ borderColor: "var(--adm-border)", color: "var(--adm-text-sub)" }}>
                        <ExternalLink className="h-3.5 w-3.5" /> View
                      </a>
                    )}
                    {!p.builtin && (
                      <SecondaryButton disabled={busy} onClick={() => remove(p)} className="hover:text-red-500" aria-label={`Delete ${p.name}`}><Trash2 className="h-3.5 w-3.5" /></SecondaryButton>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="px-4 py-6 text-sm" style={{ color: "var(--adm-text-muted)" }}>No pages match &ldquo;{query}&rdquo;.</p>}
      </div>
    </div>
  );
}

const Badge = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`rounded-full px-2 py-0.5 ${className}`}>{children}</span>
);
