import type { AreaId, Level } from "../test-types";

export const AREA_NAMES: Record<AreaId, string> = {
  1: "Informace a data",
  2: "Komunikace a spolupráce",
  3: "Tvorba obsahu",
  4: "Bezpečnost",
  5: "Řešení problémů",
};

export const LEVEL_NAMES: Record<Level, string> = {
  1: "Základní",
  2: "Středně pokročilá",
  3: "Pokročilá",
  4: "Vysoce pokročilá",
};

export const ROLE_NAMES = { nurse: "Sestra", doctor: "Lékař·ka", admin: "Administrativa", other: "Jiné" } as const;
