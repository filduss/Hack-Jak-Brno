"use client";
import { useEffect, useMemo, useState } from "react";
import { ActionSheet, AppBar, AppBody, FileRowMobile, MobileApp, OptionSheet, Section, Toast } from "../../mock-mobile";
import type { TestComponentProps } from "../../test-types";
import { folderOrder, initialState, score, type State, type WrongAction } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, fail, disabled }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);

  const order = useMemo(() => folderOrder(v, variant), [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const move = (folderId: string) => {
    if (disabled || state.movedTo) return;
    setState((s) => ({ ...s, movedTo: folderId, method: "sheet" }));
    complete();
  };

  const movedName = v.folders.find((f) => f.id === state.movedTo)?.name;

  return (
    <MobileApp>
      <AppBar title="Soubory" subtitle="Stažené" />
      <AppBody>
        <Section title="Soubory ke zpracování">
          {state.movedTo === null ? (
            <FileRowMobile
              name={v.file.name}
              kind={v.file.kind}
              meta="Dnes · staženo"
              // The whole row opens the file menu, as a long press does on a phone: people tap the
              // file itself, not only the small "⋯" at its end (a button inside a button is not allowed).
              onClick={() => !disabled && setMenuOpen(true)}
              trailing={
                <span aria-hidden className="flex size-11 items-center justify-center text-2xl leading-none font-bold text-sky-700">
                  ⋯
                </span>
              }
            />
          ) : (
            <p className="px-4 py-6 text-center text-base text-slate-600">Složka Stažené je prázdná.</p>
          )}
        </Section>
      </AppBody>

      <ActionSheet
        open={menuOpen}
        title={v.file.name}
        onClose={() => setMenuOpen(false)}
        onAction={(id) => {
          // Only "Přesunout do…" leads on; the other actions are marked wrong (score.ts WRONG_ACTIONS).
          if (id === "move") setFolderOpen(true);
          else fail(id as WrongAction);
        }}
        actions={[
          { id: "move", label: "Přesunout do…" },
          { id: "share", label: "Sdílet" },
          { id: "rename", label: "Přejmenovat" },
          { id: "delete", label: "Smazat", tone: "danger" },
        ]}
      />

      <OptionSheet
        open={folderOpen}
        title="Vyberte složku"
        onClose={() => setFolderOpen(false)}
        onPick={move}
        options={order.map((f) => ({
          value: f.id,
          label: f.name,
        }))}
      />

      <Toast show={!!movedName} text={movedName ? `Přesunuto do ${movedName}` : ""} />
    </MobileApp>
  );
}

