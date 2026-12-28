"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const inputStyle = {
  background: "var(--adm-input-bg)",
  borderColor: "var(--adm-input-border)",
  color: "var(--adm-input-text)",
};
const muted = { color: "var(--adm-text-muted)" };

export function Card({ title, hint, actions, children }: {
  title?: string; hint?: ReactNode; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <section
      className="space-y-4 rounded-xl border p-4 sm:p-6"
      style={{ background: "var(--adm-surface)", borderColor: "var(--adm-border)" }}
    >
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-sm font-semibold" style={{ color: "var(--adm-text)" }}>{title}</h2>}
            {hint && <p className="mt-1 text-xs leading-relaxed" style={muted}>{hint}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  placeholder?: string;
  /** Shows a character counter that turns amber past this length */
  recommended?: number;
  rows?: number;
  mono?: boolean;
  type?: string;
};

/** Text input, or a textarea when `rows` is set. */
export function Field({ label, value, onChange, hint, placeholder, recommended, rows, mono, type = "text" }: FieldProps) {
  const id = useId();
  const common = {
    id,
    value,
    placeholder,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    style: inputStyle,
    className: cn(
      "w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5B21B]/50",
      rows ? "py-2 leading-relaxed" : "h-10",
      mono && "font-mono text-[13px]",
    ),
  };
  // The counter measures what visitors will see: the default (placeholder) while the field is empty.
  const length = (value || placeholder || "").length;
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-xs font-semibold" style={{ color: "var(--adm-text-sub)" }}>{label}</label>
        {recommended && (
          <span className={cn("text-xs tabular-nums", length > recommended && "font-semibold text-amber-500")} style={length > recommended ? undefined : muted}>
            {length} / {recommended}
          </span>
        )}
      </div>
      {rows ? <textarea rows={rows} {...common} /> : <input type={type} {...common} />}
      {hint && <p className="mt-1.5 text-xs leading-relaxed" style={muted}>{hint}</p>}
    </div>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options, hint }: {
  label: string; value: T; onChange: (value: T) => void; options: readonly { value: T; label: string }[]; hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--adm-text-sub)" }}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} style={inputStyle} className="h-10 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#F5B21B]/50">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p className="mt-1.5 text-xs leading-relaxed" style={muted}>{hint}</p>}
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint, disabled }: {
  label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: ReactNode; disabled?: boolean;
}) {
  return (
    <label className={cn("flex items-start gap-3", disabled ? "opacity-60" : "cursor-pointer")}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5B21B]"
      />
      <span>
        <span className="block text-sm font-medium" style={{ color: "var(--adm-text)" }}>{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed" style={muted}>{hint}</span>}
      </span>
    </label>
  );
}

export function PrimaryButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className={cn("inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#F5B21B] px-5 text-sm font-semibold text-[#0B1F3A] transition hover:brightness-95 disabled:cursor-default disabled:opacity-50", className)}
    />
  );
}

export function SecondaryButton({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      style={{ borderColor: "var(--adm-border)", color: "var(--adm-text-sub)" }}
      className={cn("inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition hover:bg-[#F5B21B]/10 disabled:cursor-default disabled:opacity-40", className)}
    />
  );
}

/** Up / down / delete buttons for reorderable lists. */
export function RowControls({ index, count, onMove, onRemove, name }: {
  index: number; count: number; onMove: (to: number) => void; onRemove: () => void; name: string;
}) {
  const className = "h-8 w-8 px-0";
  return (
    <div className="flex shrink-0 gap-1">
      <SecondaryButton className={className} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Move ${name} up`} title="Move up">
        <ArrowUp className="h-3.5 w-3.5" />
      </SecondaryButton>
      <SecondaryButton className={className} disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label={`Move ${name} down`} title="Move down">
        <ArrowDown className="h-3.5 w-3.5" />
      </SecondaryButton>
      <SecondaryButton className={cn(className, "hover:text-red-500")} onClick={onRemove} aria-label={`Remove ${name}`} title="Remove">
        <Trash2 className="h-3.5 w-3.5" />
      </SecondaryButton>
    </div>
  );
}

export const moved = <T,>(list: T[], from: number, to: number): T[] => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
export const replaced = <T,>(list: T[], index: number, item: T): T[] => list.map((x, i) => (i === index ? item : x));
export const removed = <T,>(list: T[], index: number): T[] => list.filter((_, i) => i !== index);

export type Notice = { type: "ok" | "err"; text: string } | null;

export function NoticeBar({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.type === "err" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-2.5 text-sm font-medium",
        notice.type === "ok" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500" : "border-red-500/40 bg-red-500/10 text-red-500",
      )}
    >
      {notice.text}
    </p>
  );
}

/** Sends JSON and returns the reply; throws an Error with the server's message. */
export async function sendJson<T = Record<string, unknown>>(url: string, method: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Something went wrong.");
  return data as T;
}

/** Form state with save status and a "you have unsaved changes" browser warning. */
export function useSaver() {
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(run: () => Promise<string | void>) {
    setSaving(true);
    setNotice(null);
    try {
      const text = (await run()) || "Saved. The website is updated.";
      setDirty(false);
      setNotice({ type: "ok", text });
      return true;
    } catch (e) {
      setNotice({ type: "err", text: (e as Error).message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { saving, dirty, notice, setNotice, save, touch: () => { setDirty(true); setNotice(null); } };
}

/** Save bar that stays visible at the bottom of long forms. */
export function SaveBar({ saver, onSave, children }: {
  saver: ReturnType<typeof useSaver>; onSave: () => void; children?: ReactNode;
}) {
  return (
    <div
      className="sticky bottom-0 z-20 -mx-3 flex flex-wrap items-center gap-3 border-t px-3 py-3 backdrop-blur sm:-mx-4 sm:px-4 lg:-mx-6 lg:px-6"
      style={{ background: "var(--adm-surface)", borderColor: "var(--adm-border)" }}
    >
      <PrimaryButton onClick={onSave} disabled={saver.saving}>{saver.saving ? "Saving…" : "Save changes"}</PrimaryButton>
      {children}
      {saver.dirty && !saver.saving && <span className="text-xs" style={muted}>Unsaved changes</span>}
      <div className="min-w-0 flex-1"><NoticeBar notice={saver.notice} /></div>
    </div>
  );
}
