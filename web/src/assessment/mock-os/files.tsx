"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "./layout";
import { PcButton } from "./controls";

export type FileKind = "pdf" | "xlsx" | "docx" | "pptx" | "zip" | "img" | "other";

const KIND_LABEL: Record<FileKind, string> = {
  pdf: "PDF",
  xlsx: "XLS",
  docx: "DOC",
  pptx: "PPT",
  zip: "ZIP",
  img: "IMG",
  other: "DOC",
};
const KIND_TONE: Record<FileKind, string> = {
  pdf: "bg-red-50 text-red-700 border-red-200",
  xlsx: "bg-emerald-50 text-emerald-700 border-emerald-200",
  docx: "bg-sky-50 text-sky-700 border-sky-200",
  pptx: "bg-amber-50 text-amber-800 border-amber-200",
  zip: "bg-slate-100 text-slate-700 border-slate-300",
  img: "bg-indigo-50 text-indigo-700 border-indigo-200",
  other: "bg-slate-100 text-slate-700 border-slate-300",
};

export const fileIcon = (k: FileKind) => KIND_LABEL[k];

export function FileKindBadge({ kind, size = "sm" }: { kind: FileKind; size?: "sm" | "lg" }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border font-bold tracking-wider ${KIND_TONE[kind]} ${
        size === "lg" ? "h-11 w-14 text-xs" : "h-7 min-w-10 px-1.5 text-[11px]"
      }`}
    >
      {KIND_LABEL[kind]}
    </span>
  );
}

export function FileTile({
  name,
  kind,
  selected,
  onClick,
  ...rest
}: { id?: string; name: string; kind: FileKind; selected?: boolean; onClick?(): void; "data-help-id"?: string }) {
  return (
    <div
      onClick={onClick}
      className={`flex w-56 flex-col items-center gap-2 rounded-xl border p-3.5 text-center transition-all duration-150 ${
        selected
          ? "border-sky-600 bg-sky-50/80 shadow-sm ring-2 ring-sky-600/20"
          : "border-slate-200 bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs"
      }`}
      {...rest}
    >
      <FileKindBadge kind={kind} size="lg" />
      <span className="line-clamp-2 text-sm leading-tight font-medium [overflow-wrap:anywhere] text-slate-900">{name}</span>
    </div>
  );
}

export function FolderTile({ name, badge, ...rest }: { id?: string; name: string; badge?: number; "data-help-id"?: string }) {
  return (
    <div
      className="relative flex h-[110px] w-40 flex-col items-center justify-center gap-2 rounded-xl border border-transparent p-2.5 text-center transition-colors hover:bg-slate-50"
      {...rest}
    >
      <div aria-hidden className="relative flex h-10 w-14 flex-col">
        <div className="h-2 w-6 rounded-t-md bg-sky-300" />
        <div className="flex-1 rounded-b-lg rounded-tr-lg border border-sky-300/70 bg-gradient-to-b from-sky-200 to-sky-300/80 shadow-2xs" />
      </div>
      <span className="text-sm leading-tight font-medium text-slate-800">{name}</span>
      {badge ? (
        <span
          className="absolute top-2 right-3 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white shadow-2xs"
          aria-label={`${badge} soubor uvnitř`}
        >
          {badge}
        </span>
      ) : null}
    </div>
  );
}

export interface PickerFile {
  id: string;
  name: string;
  kind: FileKind;
  date?: string;
  /** Extra attributes for help targeting, e.g. "file-correct". */
  helpId?: string;
}

function PickerList({ files, onPick }: { files: PickerFile[]; onPick(id: string): void }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    listRef.current?.querySelectorAll<HTMLElement>("[role=option]")[active]?.focus();
  }, [active]);
  return (
    <ul
      ref={listRef}
      role="listbox"
      aria-label="Soubory"
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActive((a) => Math.min(a + 1, files.length - 1));
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setActive((a) => Math.max(a - 1, 0));
        }
      }}
      className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200"
    >
      {files.map((f, i) => (
        <li
          key={f.id}
          role="option"
          aria-selected={i === active}
          tabIndex={i === active ? 0 : -1}
          data-help-id={f.helpId}
          onClick={() => onPick(f.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onPick(f.id);
            }
          }}
          className="flex min-h-11 cursor-pointer items-center gap-3 px-3.5 py-2 transition-colors hover:bg-sky-50 focus:bg-sky-50 focus:outline-none"
        >
          <FileKindBadge kind={f.kind} />
          <span className="flex-1 text-base font-medium text-slate-900">{f.name}</span>
          {f.date && <span className="text-sm text-slate-500">{f.date}</span>}
        </li>
      ))}
    </ul>
  );
}

export function FilePicker({
  open,
  title = "Vyberte soubor",
  files,
  onPick,
  onCancel,
}: {
  open: boolean;
  title?: string;
  files: PickerFile[];
  onPick(id: string): void;
  onCancel(): void;
}) {
  return (
    <Dialog open={open} title={title} width={560} onClose={onCancel} footer={<PcButton onClick={onCancel}>Zrušit</PcButton>}>
      <PickerList files={files} onPick={onPick} />
    </Dialog>
  );
}
