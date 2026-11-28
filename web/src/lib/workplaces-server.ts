// Server-only DB helpers for default and custom workplaces per survey round.
import { randomBytes } from "node:crypto";
import { prisma } from "./prisma";
import { sortWorkplaces } from "./workplace-phrases";
import {
  DEFAULT_WORKPLACE_CODES,
  DEFAULT_WORKPLACES,
  isDefaultWorkplace,
  workplaceNameKey,
} from "./workplaces";

export type CatalogWorkplace = {
  id: string;
  code: string;
  name: string;
  isDefault: boolean;
};

const WORKPLACE_SELECT = {
  id: true,
  code: true,
  name: true,
  isDefault: true,
} as const;

/** Ensures all default workplaces exist in the DB and carry `isDefault = true`. */
export async function ensureDefaultWorkplaces(): Promise<void> {
  const existing = await prisma.workplace.findMany({
    where: { code: { in: [...DEFAULT_WORKPLACE_CODES] } },
    select: { id: true, code: true, isDefault: true },
  });
  const byCode = new Map(existing.map((w) => [w.code, w]));

  const missing = DEFAULT_WORKPLACES.filter((w) => !byCode.has(w.code));
  if (missing.length > 0) {
    await Promise.all(
      missing.map((w) =>
        prisma.workplace.upsert({
          where: { code: w.code },
          update: { name: w.name, isDefault: true },
          create: { code: w.code, name: w.name, isDefault: true },
        }),
      ),
    );
  }

  const unflaggedIds = existing.filter((w) => !w.isDefault).map((w) => w.id);
  if (unflaggedIds.length > 0) {
    await prisma.workplace.updateMany({
      where: { id: { in: unflaggedIds } },
      data: { isDefault: true },
    });
  }
}

/** Returns all default workplaces (in standard display order) and reusable custom workplaces (alphabetical). */
export async function listCatalogWorkplaces(): Promise<{
  defaults: CatalogWorkplace[];
  custom: CatalogWorkplace[];
}> {
  await ensureDefaultWorkplaces();
  const all = await prisma.workplace.findMany({ select: WORKPLACE_SELECT });
  const defaults = sortWorkplaces(all.filter((w) => isDefaultWorkplace(w)));
  const custom = all
    .filter((w) => !isDefaultWorkplace(w))
    .sort((a, b) => a.name.localeCompare(b.name, "cs"));
  return { defaults, custom };
}

/** Workplaces enabled for employees in a given round (legacy rounds without links fall back to defaults). */
export async function workplacesForRoundSelection(roundId: string): Promise<CatalogWorkplace[]> {
  const rows = await prisma.roundWorkplace.findMany({
    where: { roundId },
    select: { workplace: { select: WORKPLACE_SELECT } },
  });
  if (rows.length > 0) {
    return sortWorkplaces(rows.map((r) => r.workplace));
  }

  await ensureDefaultWorkplaces();
  const defaults = await prisma.workplace.findMany({
    where: { OR: [{ isDefault: true }, { code: { in: [...DEFAULT_WORKPLACE_CODES] } }] },
    select: WORKPLACE_SELECT,
  });
  return sortWorkplaces(defaults);
}

/** Workplaces shown in admin reports for a round: configured workplaces plus any already referenced by attempts. */
export async function workplacesForRoundReport(
  roundId: string,
  usedWorkplaceIds: Iterable<string>,
): Promise<{ id: string; name: string }[]> {
  const configured = await workplacesForRoundSelection(roundId);
  const byId = new Map<string, { id: string; name: string }>(
    configured.map((w) => [w.id, { id: w.id, name: w.name }]),
  );

  const missingIds = [...new Set(usedWorkplaceIds)].filter((id) => !byId.has(id));
  if (missingIds.length > 0) {
    const extras = await prisma.workplace.findMany({
      where: { id: { in: missingIds } },
      select: { id: true, name: true },
    });
    for (const w of extras) byId.set(w.id, w);
  }

  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, "cs"));
}

/** Validates selected workplace IDs and creates/reuses custom workplaces, returning deduplicated IDs in order. */
export async function resolveAndCreateWorkplaces(
  selectedIds: string[],
  customNames: string[],
): Promise<string[]> {
  const existing = await prisma.workplace.findMany({ select: { id: true, name: true } });
  const existingIds = new Set(existing.map((w) => w.id));
  const byKey = new Map<string, string>();
  for (const w of existing) {
    const key = workplaceNameKey(w.name);
    if (!byKey.has(key)) byKey.set(key, w.id);
  }

  const out: string[] = [];
  const seen = new Set<string>();
  const addId = (id: string) => {
    if (!seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  };

  for (const id of selectedIds) {
    if (existingIds.has(id)) addId(id);
  }

  for (const name of customNames) {
    const key = workplaceNameKey(name);
    const existingId = byKey.get(key);
    if (existingId) {
      addId(existingId);
      continue;
    }
    const created = await prisma.workplace.create({
      data: {
        code: `CUSTOM_${randomBytes(6).toString("hex").toUpperCase()}`,
        name,
        isDefault: false,
      },
      select: { id: true },
    });
    byKey.set(key, created.id);
    addId(created.id);
  }

  return out;
}
