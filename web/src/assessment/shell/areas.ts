import { AREAS } from "../areas";
import type { AreaId, Level, Role } from "../test-types";

// One source for area names: the plain-Czech labels of the platform (results, admin).
export const AREA_NAMES = Object.fromEntries(AREAS.map((a) => [a.id, a.nameCs])) as Record<AreaId, string>;

export const LEVEL_NAMES: Record<Level, string> = {
  1: "Základní",
  2: "Středně pokročilá",
  3: "Pokročilá",
  4: "Vysoce pokročilá",
};

export const ROLE_NAMES: Record<Role, string> = {
  medical: "Lékařské pozice",
  nonmedical: "Nelékařské pozice",
  administrative: "Administrativní pozice",
};
