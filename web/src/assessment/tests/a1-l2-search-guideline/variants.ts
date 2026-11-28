import type { FileItem, VariantData } from "./score";

// Plain, everyday file names: nothing clinical, nothing that needs IT knowledge.
const FILES: FileItem[] = [
  {
    id: "f1",
    name: "Rozpis služeb – prosinec",
    kind: "document",
    date: "25. 11.",
  },
  { id: "f2", name: "Vánoční večírek", kind: "photo", date: "24. 11." },
  { id: "f3", name: "Přehled dovolených", kind: "table", date: "22. 11." },
  { id: "f4", name: "Pozvánka na školení", kind: "document", date: "20. 11." },
  { id: "f5", name: "Nová čekárna", kind: "photo", date: "18. 11." },
  {
    id: "f6",
    name: "Objednávka kancelářských potřeb",
    kind: "table",
    date: "15. 11.",
  },
  { id: "f7", name: "Jídelníček na týden", kind: "document", date: "12. 11." },
  { id: "f8", name: "Společná fotka oddělení", kind: "photo", date: "10. 11." },
];
const only = (...kinds: FileItem["kind"][]) =>
  FILES.filter((f) => kinds.includes(f.kind));

export const VARIANTS: VariantData[] = [
  {
    target: "photo",
    options: ["document", "photo"],
    files: only("document", "photo"),
  },
  {
    target: "document",
    options: ["document", "photo"],
    files: only("document", "photo"),
  },
  {
    target: "table",
    options: ["table", "document"],
    files: only("table", "document"),
  },
];
