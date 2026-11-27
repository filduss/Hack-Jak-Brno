"use client";
// Workplace combobox (WAI-ARIA 1.2 combobox + listbox). The list is open from the start,
// so people who would not think of typing can simply pick; typing filters it.
import { useActionState, useId, useMemo, useState, type KeyboardEvent } from "react";
import { chooseWorkplace, type FormState } from "@/app/actions";
import { Button, FormError, INPUT_CLASS } from "@/components/ui";

type Option = { id: string; name: string };

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function WorkplaceForm({ workplaces, initialId }: { workplaces: Option[]; initialId?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(chooseWorkplace, {});
  const initial = workplaces.find((w) => w.id === initialId);

  const [selected, setSelected] = useState<Option | undefined>(initial);
  const [query, setQuery] = useState(initial?.name ?? "");
  const [open, setOpen] = useState(!initial);
  const [active, setActive] = useState(0);
  const [clientError, setClientError] = useState<string>();

  const listId = useId();
  const optionId = (i: number) => `${listId}-opt-${i}`;

  const options = useMemo(() => {
    if (!query || query === selected?.name) return workplaces;
    const q = fold(query);
    return workplaces.filter((w) => fold(w.name).includes(q));
  }, [query, selected, workplaces]);

  function choose(option: Option) {
    setSelected(option);
    setQuery(option.name);
    setOpen(false);
    setClientError(undefined);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && options[active]) {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!selected) {
          e.preventDefault();
          setClientError("Vyberte prosím své pracoviště ze seznamu.");
        }
      }}
      className="mt-8"
    >
      <input type="hidden" name="workplaceId" value={selected?.id ?? ""} />
      <label htmlFor={`${listId}-input`} className="sr-only">
        Pracoviště
      </label>
      <input
        id={`${listId}-input`}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && options[active] ? optionId(active) : undefined}
        autoComplete="off"
        placeholder="Hledat pracoviště"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected(undefined);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={`${INPUT_CLASS} h-16 text-xl`}
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Pracoviště"
          className="mt-3 max-h-[22rem] overflow-y-auto rounded-2xl border border-line bg-surface p-2"
        >
          {options.length === 0 && (
            <li className="px-4 py-3 text-lg text-ink-muted">Nic jsme nenašli. Zkuste napsat jinak.</li>
          )}
          {options.map((w, i) => (
            <li
              key={w.id}
              id={optionId(i)}
              role="option"
              aria-selected={selected?.id === w.id}
              onMouseDown={(e) => e.preventDefault()} // keep focus in the input
              onClick={() => choose(w)}
              onMouseEnter={() => setActive(i)}
              className={`flex min-h-14 cursor-pointer items-center justify-between rounded-xl px-4 text-lg ${
                i === active ? "bg-accent-soft" : ""
              }`}
            >
              {w.name}
              {selected?.id === w.id && <CheckIcon />}
            </li>
          ))}
        </ul>
      )}

      <FormError>{clientError ?? state.error}</FormError>
      <Button type="submit" disabled={pending} className="mt-6">
        {pending ? "Ukládám…" : "Pokračovat"}
      </Button>
    </form>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-6 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
