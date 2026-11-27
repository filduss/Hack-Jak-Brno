"use client";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "./layout";
import { PcButton } from "./controls";

export type FileKind = "pdf" | "xlsx" | "docx" | "pptx" | "zip" | "img" | "other";
const ICON: Record<FileKind, string> = { pdf: "📕", xlsx: "📗", docx: "📘", pptx: "📙", zip: "🗜", img: "🖼", other: "📄" };
export const fileIcon = (k: FileKind) => ICON[k];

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
      className={`flex w-40 flex-col items-center gap-1 rounded border-2 p-2 text-center ${
        selected ? "border-sky-700 bg-sky-100" : "border-transparent"
      }`}
      {...rest}
    >
      <span aria-hidden className="text-4xl">
        {ICON[kind]}
      </span>
      <span className="line-clamp-2 text-sm leading-tight font-medium break-all">{name}</span>
    </div>
  );
}

export function FolderTile({ name, badge, ...rest }: { id?: string; name: string; badge?: number; "data-help-id"?: string }) {
  return (
    <div className="relative flex h-[110px] w-40 flex-col items-center justify-center gap-1 rounded border-2 border-transparent p-2 text-center" {...rest}>
      <span aria-hidden className="text-4xl">
        📁
      </span>
      <span className="text-sm leading-tight font-medium">{name}</span>
      {badge ? (
        <span className="absolute top-1 right-3 rounded-full bg-emerald-600 px-1.5 text-xs font-bold text-white" aria-label={`${badge} soubor uvnitř`}>
          {badge} ✓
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
      className="divide-y divide-slate-200 rounded border border-slate-300"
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
          className="flex min-h-11 cursor-pointer items-center gap-3 px-3 hover:bg-sky-100 focus:bg-sky-100"
        >
          <span aria-hidden className="text-2xl">
            {ICON[f.kind]}
          </span>
          <span className="flex-1 text-base">{f.name}</span>
          {f.date && <span className="text-sm text-slate-600">{f.date}</span>}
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
