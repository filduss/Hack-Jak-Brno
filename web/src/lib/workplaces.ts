// Pure workplace helpers shared by admin forms, server actions, and employee workplace views.
import { hasPhrase } from "./workplace-phrases";

/** Default workplaces (pracoviště) seeded into the DB. Codes are stable ids. */
export const DEFAULT_WORKPLACES: readonly { code: string; name: string }[] = [
  { code: "AMB", name: "Ambulance" },
  { code: "KLIN", name: "Klinické pracoviště (obecně)" },
  { code: "LUZ", name: "Lůžkové oddělení" },
  { code: "LAB", name: "Laboratoř / patologie" },
  { code: "URG", name: "Urgentní / centrální příjem" },
  { code: "SAL", name: "Operační sály" },
  { code: "POJ", name: "Zdravotní pojišťovny / účtování" },
  { code: "RAD", name: "Radiologie / zobrazovací metody" },
  { code: "TRF", name: "Transfuzní a tkáňové oddělení" },
  { code: "BO", name: "Back-office (ekonomika, personalistika, sklad)" },
];

export const DEFAULT_WORKPLACE_CODES = new Set(DEFAULT_WORKPLACES.map((w) => w.code));

export const WORKPLACE_NAME_MAX = 80;

export function isDefaultWorkplace(w: { code: string; isDefault?: boolean }): boolean {
  return Boolean(w.isDefault) || DEFAULT_WORKPLACE_CODES.has(w.code);
}

export function normalizeWorkplaceName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function workplaceNameKey(name: string): string {
  return normalizeWorkplaceName(name).toLocaleLowerCase("cs");
}

export type WorkplaceScreenMode = "sentence" | "list";

/**
 * Use "Pracuji …" only when every workplace in the round has a vetted Czech sentence ending;
 * whenever any custom workplace is present, switch to "Moje pracoviště: …" with plain names.
 */
export function workplaceScreenMode(workplaces: readonly { code: string }[]): WorkplaceScreenMode {
  return workplaces.length > 0 && workplaces.every((w) => hasPhrase(w.code)) ? "sentence" : "list";
}

export function parseWorkplaceSelection(
  formData: FormData,
):
  | { selectedIds: string[]; customNames: string[]; error?: undefined }
  | { error: string; selectedIds?: undefined; customNames?: undefined } {
  const selectedIds = [
    ...new Set(
      formData
        .getAll("workplaceId")
        .map((v) => String(v).trim())
        .filter(Boolean),
    ),
  ];

  const customByKey = new Map<string, string>();
  for (const raw of formData.getAll("customWorkplace")) {
    const clean = normalizeWorkplaceName(String(raw ?? ""));
    if (!clean) continue;
    if (clean.length > WORKPLACE_NAME_MAX) {
      return { error: `Název pracoviště může mít nejvýš ${WORKPLACE_NAME_MAX} znaků.` };
    }
    const key = workplaceNameKey(clean);
    if (!customByKey.has(key)) customByKey.set(key, clean);
  }
  const customNames = [...customByKey.values()];

  if (selectedIds.length === 0 && customNames.length === 0) {
    return { error: "Vyberte nebo přidejte alespoň jedno pracoviště." };
  }

  return { selectedIds, customNames };
}
