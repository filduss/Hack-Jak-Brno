"use client";

import { useState } from "react";
import { Button, INPUT_CLASS } from "@/components/ui";
import { WORKPLACE_NAME_MAX, normalizeWorkplaceName, workplaceNameKey } from "@/lib/workplaces";

type WorkplaceOption = { id: string; name: string };

/**
 * Mix-and-match workplace picker for survey rounds: default hospital workplaces start checked,
 * reusable custom workplaces can be toggled, and new custom workplaces can be added inline.
 */
export function WorkplacePicker({
  defaults,
  existingCustom,
  initialSelectedIds,
  locked = false,
  lockedReason,
}: {
  defaults: WorkplaceOption[];
  existingCustom: WorkplaceOption[];
  initialSelectedIds: string[];
  locked?: boolean;
  lockedReason?: string;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set(initialSelectedIds));
  const [addedCustom, setAddedCustom] = useState<{ name: string; checked: boolean }[]>([]);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<string>();

  if (locked) {
    const selectedSet = new Set(initialSelectedIds);
    const chosen = [...defaults, ...existingCustom].filter((w) => selectedSet.has(w.id));
    return (
      <div className="rounded-3xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-base font-medium">Pracoviště v průzkumu</p>
          <span className="text-sm text-ink-muted">Vybráno: {chosen.length}</span>
        </div>
        <p className="mt-2 text-base text-ink-muted">
          {chosen.length > 0 ? chosen.map((w) => w.name).join(", ") : "Žádná pracoviště"}
        </p>
        {lockedReason && <p className="mt-2 text-sm text-ink-muted">{lockedReason}</p>}
      </div>
    );
  }

  const toggleId = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    setNotice(undefined);
  };

  const handleAdd = () => {
    const clean = normalizeWorkplaceName(draft);
    if (!clean) {
      setNotice("Napište název nového pracoviště.");
      return;
    }
    if (clean.length > WORKPLACE_NAME_MAX) {
      setNotice(`Název pracoviště může mít nejvýš ${WORKPLACE_NAME_MAX} znaků.`);
      return;
    }

    const key = workplaceNameKey(clean);
    const existingCatalog = [...defaults, ...existingCustom].find((w) => workplaceNameKey(w.name) === key);
    if (existingCatalog) {
      setSelectedIds((prev) => new Set(prev).add(existingCatalog.id));
      setDraft("");
      setNotice(`Pracoviště „${existingCatalog.name}“ už v seznamu je — vybrali jsme ho.`);
      return;
    }

    const existingAddedIdx = addedCustom.findIndex((c) => workplaceNameKey(c.name) === key);
    if (existingAddedIdx >= 0) {
      const existingName = addedCustom[existingAddedIdx].name;
      setAddedCustom((prev) => prev.map((c, i) => (i === existingAddedIdx ? { ...c, checked: true } : c)));
      setDraft("");
      setNotice(`Pracoviště „${existingName}“ už v seznamu je — vybrali jsme ho.`);
      return;
    }

    setAddedCustom((prev) => [...prev, { name: clean, checked: true }]);
    setDraft("");
    setNotice(undefined);
  };

  const selectedCount = selectedIds.size + addedCustom.filter((c) => c.checked).length;

  return (
    <fieldset className="space-y-5 rounded-3xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <legend className="text-base font-medium">Pracoviště v průzkumu</legend>
          <p className="mt-0.5 text-sm text-ink-muted">Vybráno: {selectedCount}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedIds((prev) => new Set([...prev, ...defaults.map((d) => d.id)]));
              setNotice(undefined);
            }}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-accent hover:bg-accent-soft"
          >
            Vybrat výchozí
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedIds(new Set());
              setAddedCustom((prev) => prev.map((c) => ({ ...c, checked: false })));
              setNotice(undefined);
            }}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold text-ink-muted hover:bg-canvas hover:text-ink"
          >
            Zrušit výběr
          </button>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink-muted">Výchozí pracoviště</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {defaults.map((w) => (
            <label key={w.id} className="choice-card min-h-12 gap-3 rounded-2xl px-3.5 py-2 text-base leading-snug">
              <input
                type="checkbox"
                name="workplaceId"
                value={w.id}
                checked={selectedIds.has(w.id)}
                onChange={(e) => toggleId(w.id, e.target.checked)}
              />
              {w.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink-muted">Vlastní pracoviště</p>
        {(existingCustom.length > 0 || addedCustom.length > 0) && (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {existingCustom.map((w) => (
              <label key={w.id} className="choice-card min-h-12 gap-3 rounded-2xl px-3.5 py-2 text-base leading-snug">
                <input
                  type="checkbox"
                  name="workplaceId"
                  value={w.id}
                  checked={selectedIds.has(w.id)}
                  onChange={(e) => toggleId(w.id, e.target.checked)}
                />
                {w.name}
              </label>
            ))}
            {addedCustom.map((c, idx) => (
              <label key={c.name} className="choice-card min-h-12 gap-3 rounded-2xl px-3.5 py-2 text-base leading-snug">
                <input
                  type="checkbox"
                  name="customWorkplace"
                  value={c.name}
                  checked={c.checked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAddedCustom((prev) => prev.map((item, i) => (i === idx ? { ...item, checked } : item)));
                    setNotice(undefined);
                  }}
                />
                {c.name}
              </label>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            name="customWorkplace"
            value={draft}
            maxLength={WORKPLACE_NAME_MAX}
            onChange={(e) => {
              setDraft(e.target.value);
              if (notice) setNotice(undefined);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder="Např. Lékárna, Interna…"
            aria-label="Název nového pracoviště"
            className={`${INPUT_CLASS} h-12 flex-1 text-base`}
          />
          <Button type="button" variant="secondary" onClick={handleAdd} className="min-h-12 sm:w-auto">
            Přidat
          </Button>
        </div>
        {notice && (
          <p role="status" className="mt-2 text-sm text-ink-muted">
            {notice}
          </p>
        )}
        <p className="mt-2 text-sm text-ink-muted">
          Nově přidaná pracoviště se uloží pro použití i v příštích průzkumech.
        </p>
      </div>
    </fieldset>
  );
}
