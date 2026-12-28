"use client";

import { useState } from "react";
import { UploadButton } from "@/components/admin/cms/MediaPicker";
import { Card, Field, NoticeBar, PrimaryButton, SecondaryButton, sendJson, type Notice } from "@/components/admin/cms/ui";
import type { MediaItem } from "@/lib/cms/media";

export function ImagesClient({ initial }: { initial: MediaItem[] }) {
  const [items, setItems] = useState(initial);
  const [notice, setNotice] = useState<Notice>(null);
  return (
    <div className="space-y-5">
      <Card
        title="Image library"
        hint="JPEG, PNG, WebP or GIF, up to 5 MB each. The file name becomes part of the image's web address."
        actions={
          <UploadButton
            onUploaded={(item) => { setItems((list) => [item, ...list]); setNotice({ type: "ok", text: "Uploaded. Add alt text to each new image." }); }}
            onError={(text) => setNotice({ type: "err", text })}
          />
        }
      >
        <NoticeBar notice={notice} />
        {!items.length && <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>No images yet.</p>}
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <ImageCard key={item.id} item={item} onSaved={(next) => setItems((l) => l.map((x) => (x.id === next.id ? next : x)))} onDeleted={() => setItems((l) => l.filter((x) => x.id !== item.id))} />
        ))}
      </div>
    </div>
  );
}

function ImageCard({ item, onSaved, onDeleted }: { item: MediaItem; onSaved: (item: MediaItem) => void; onDeleted: () => void }) {
  const [form, setForm] = useState({ fileName: item.fileName, altText: item.altText, caption: item.caption });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const changed = form.fileName !== item.fileName || form.altText !== item.altText || form.caption !== item.caption;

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

  return (
    <Card>
      {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
      <img src={item.url} alt={item.altText} loading="lazy" className="h-40 w-full rounded-lg object-contain" style={{ background: "var(--adm-img-placeholder)" }} />
      <Field label="Alt text" value={form.altText} onChange={(altText) => setForm({ ...form, altText })} hint={form.altText ? undefined : "⚠ Missing. Describe the picture in a few words."} />
      <Field label="File name" mono value={form.fileName} onChange={(fileName) => setForm({ ...form, fileName })} />
      <Field label="Caption (optional)" value={form.caption} onChange={(caption) => setForm({ ...form, caption })} hint="Alt text and caption are filled in for you when you add this image to a page. You can change them there." />
      <NoticeBar notice={notice} />
      <div className="flex gap-2">
        <PrimaryButton
          className="h-9"
          disabled={busy || !changed}
          onClick={() => run(async () => {
            const next = await sendJson<MediaItem>(`/api/admin/cms/media/${item.id}`, "PUT", form);
            onSaved(next);
            setForm({ fileName: next.fileName, altText: next.altText, caption: next.caption });
            setNotice({ type: "ok", text: "Saved." });
          })}
        >
          Save
        </PrimaryButton>
        <SecondaryButton disabled={busy} onClick={() => window.confirm(`Delete "${item.fileName}" permanently?`) && run(async () => { await sendJson(`/api/admin/cms/media/${item.id}`, "DELETE"); onDeleted(); })}>
          Delete
        </SecondaryButton>
      </div>
    </Card>
  );
}
