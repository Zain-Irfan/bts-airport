"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import { NoticeBar, SecondaryButton, sendJson, type Notice } from "@/components/admin/cms/ui";
import type { MediaItem } from "@/lib/cms/media";

/** Uploads one image to the library. The size is read here so pages can reserve the right space for it. */
export async function uploadImage(file: File): Promise<MediaItem> {
  const form = new FormData();
  form.set("file", file);
  try {
    const bitmap = await createImageBitmap(file);
    form.set("width", String(bitmap.width));
    form.set("height", String(bitmap.height));
    bitmap.close();
  } catch {
    // the server checks the file type
  }
  const res = await fetch("/api/admin/cms/media", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Upload failed.");
  return data as MediaItem;
}

export function UploadButton({ onUploaded, onError }: { onUploaded: (item: MediaItem) => void; onError: (text: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          setBusy(true);
          try {
            for (const file of files) onUploaded(await uploadImage(file));
          } catch (err) {
            onError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
      <SecondaryButton disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        {busy ? "Uploading…" : "Upload images"}
      </SecondaryButton>
    </>
  );
}

/** Shows the chosen image with a button that opens the library. */
export function MediaPicker({ label, value, onChange, hint }: {
  label: string; value: string; onChange: (item: MediaItem | null) => void; hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold" style={{ color: "var(--adm-text-sub)" }}>{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element -- small admin preview
          <img src={value} alt="" className="h-20 max-w-40 rounded-md border object-contain" style={{ borderColor: "var(--adm-border)", background: "var(--adm-img-placeholder)" }} />
        )}
        <SecondaryButton onClick={() => setOpen(true)}>
          <ImagePlus className="h-3.5 w-3.5" /> {value ? "Change" : "Choose image"}
        </SecondaryButton>
        {value && <SecondaryButton onClick={() => onChange(null)}>Remove</SecondaryButton>}
      </div>
      {hint && <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--adm-text-muted)" }}>{hint}</p>}
      {open && <Library onClose={() => setOpen(false)} onPick={(item) => { onChange(item); setOpen(false); }} />}
    </div>
  );
}

function Library({ onClose, onPick }: { onClose: () => void; onPick: (item: MediaItem) => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    sendJson<MediaItem[]>("/api/admin/cms/media", "GET")
      .then(setItems)
      .catch((e: Error) => { setItems([]); setNotice({ type: "err", text: e.message }); });
  }, []);

  // Drawn on <body>: the cards' reveal animation would otherwise trap the overlay inside the card.
  return createPortal(
    <AdminModal open onClose={onClose} title="Choose an image" panelClassName="max-w-3xl">
      <div className="space-y-4">
        <UploadButton
          onUploaded={(item) => setItems((list) => [item, ...(list ?? [])])}
          onError={(text) => setNotice({ type: "err", text })}
        />
        <NoticeBar notice={notice} />
        {items === null && <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>Loading…</p>}
        {items?.length === 0 && <p className="text-sm" style={{ color: "var(--adm-text-muted)" }}>No images yet. Upload the first one.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items?.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item)}
              className="cursor-pointer overflow-hidden rounded-lg border text-left transition hover:ring-2 hover:ring-[#F5B21B]"
              style={{ borderColor: "var(--adm-border)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small admin preview */}
              <img src={item.url} alt={item.altText} loading="lazy" className="h-24 w-full object-cover" />
              <span className="block truncate px-2 py-1.5 text-xs" style={{ color: "var(--adm-text-sub)" }}>{item.fileName}</span>
            </button>
          ))}
        </div>
      </div>
    </AdminModal>,
    document.body,
  );
}
