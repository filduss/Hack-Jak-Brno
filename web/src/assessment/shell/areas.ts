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

/**
 * How each position group finishes the sentence "Pracuji …" on the intro screen (same pattern
 * as the workplace step), with a short hint so people can place themselves.
 */
export const ROLE_PHRASES: Record<Role, { phrase: string; hint: string }> = {
  medical: { phrase: "na lékařské pozici", hint: "lékaři a lékařky" },
  nonmedical: { phrase: "na nelékařské pozici", hint: "sestry, sanitáři, laboranti a další zdravotníci" },
  administrative: { phrase: "na administrativní pozici", hint: "kancelář, ekonomika, personalistika, IT" },
};
