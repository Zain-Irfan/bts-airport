"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, Field, NoticeBar, PrimaryButton, SecondaryButton, SelectField, sendJson, type Notice } from "@/components/admin/cms/ui";

type Row = { id: string; fromPath: string; toUrl: string; statusCode: number; isAutomatic: boolean };
const EMPTY = { fromPath: "", toUrl: "", statusCode: "301" };

export function RedirectsClient({ redirects }: { redirects: Row[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  async function run(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      setNotice({ type: "ok", text: done });
      setForm(EMPTY);
      setEditing(null);
      router.refresh();
    } catch (e) {
      setNotice({ type: "err", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const submit = () =>
    run(
      () => sendJson(editing ? `/api/admin/cms/redirects/${editing}` : "/api/admin/cms/redirects", editing ? "PUT" : "POST", { ...form, statusCode: Number(form.statusCode) }),
      "Saved. The redirect works now.",
    );

  return (
    <div className="space-y-5">
      <Card title={editing ? "Edit redirect" : "New redirect"} hint="Changing a page's URL slug adds a redirect here by itself.">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_14rem]">
            <Field label="Old address" value={form.fromPath} onChange={(fromPath) => setForm({ ...form, fromPath })} placeholder="/old-page" />
            <Field label="New address" value={form.toUrl} onChange={(toUrl) => setForm({ ...form, toUrl })} placeholder="/new-page or https://…" />
            <SelectField label="Type" value={form.statusCode} onChange={(statusCode) => setForm({ ...form, statusCode })} options={[{ value: "301", label: "301 (permanent)" }, { value: "302", label: "302 (temporary)" }]} />
          </div>
          <div className="flex gap-2">
            <PrimaryButton type="submit" disabled={busy || !form.fromPath || !form.toUrl}>{editing ? "Save redirect" : "Add redirect"}</PrimaryButton>
            {editing && <SecondaryButton className="h-10" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel</SecondaryButton>}
          </div>
        </form>
        <NoticeBar notice={notice} />
      </Card>

      <div className="overflow-x-auto rounded-xl border" style={{ background: "var(--adm-surface)", borderColor: "var(--adm-border)" }}>
        <table className="w-full min-w-[40rem] text-left text-sm" style={{ color: "var(--adm-text-sub)" }}>
          <thead>
            <tr className="border-b text-xs" style={{ borderColor: "var(--adm-border)", color: "var(--adm-text-muted)" }}>
              {["Old address", "New address", "Type", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {redirects.map((r) => (
              <tr key={r.id} className="border-b last:border-0" style={{ borderColor: "var(--adm-border-soft)" }}>
                <td className="px-4 py-3 font-mono text-xs">{r.fromPath}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.toUrl}</td>
                <td className="px-4 py-3 text-xs">{r.statusCode}{r.isAutomatic && " · automatic"}</td>
                <td className="px-4 py-3">
                  <span className="flex justify-end gap-1.5">
                    <SecondaryButton onClick={() => { setEditing(r.id); setForm({ fromPath: r.fromPath, toUrl: r.toUrl, statusCode: String(r.statusCode) }); setNotice(null); }}>Edit</SecondaryButton>
                    <SecondaryButton disabled={busy} onClick={() => window.confirm(`Delete the redirect from ${r.fromPath}? Old links to it will show "page not found".`) && run(() => sendJson(`/api/admin/cms/redirects/${r.id}`, "DELETE"), "Redirect deleted.")}>Delete</SecondaryButton>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!redirects.length && <p className="px-4 py-6 text-sm" style={{ color: "var(--adm-text-muted)" }}>No redirects yet.</p>}
      </div>
    </div>
  );
}
