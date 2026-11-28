import type { Device } from "@/lib/devices";

const DEVICE_SLUG: Record<Device, { ascii: string; utf8: string }> = {
  desktop: { ascii: "pocitac", utf8: "počítač" },
  mobile: { ascii: "telefon", utf8: "telefon" },
};

/** Safe ASCII slug for Content-Disposition fallback + UTF-8 filename*. Pure, client/server safe. */
export function roundPdfFilenames(roundName: string, device?: Device): { ascii: string; utf8: string } {
  const clean = roundName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const slug = clean || "pruzkum";
  const suffix = device ? DEVICE_SLUG[device] : undefined;
  return {
    ascii: `myska-${slug}${suffix ? `-${suffix.ascii}` : ""}.pdf`,
    utf8: `Myška – ${roundName.replace(/["\\/]/g, "-")}${suffix ? `-${suffix.utf8}` : ""}.pdf`,
  };
}
