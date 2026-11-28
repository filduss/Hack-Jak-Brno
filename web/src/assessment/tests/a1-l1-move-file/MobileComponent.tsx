"use client";
import { useEffect, useMemo, useState } from "react";
import { ActionSheet, AppBar, AppBody, FileRowMobile, IconButton, MobileApp, MoreIcon, OptionSheet, Section, Toast } from "../../mock-mobile";
import { HelpOutline, Highlight } from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { folderOrder, initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function MobileComponent({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [infoToast, setInfoToast] = useState("");

  const order = useMemo(() => folderOrder(v, variant), [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const move = (folderId: string) => {
    if (disabled || state.movedTo) return;
    setState((s) => ({ ...s, movedTo: folderId, method: "sheet" }));
    complete();
  };

  const harmless = () => {
    setInfoToast("To teď není potřeba");
    window.setTimeout(() => setInfoToast(""), 1500);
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
              onClick={() => !disabled && setMenuOpen(true)}
              trailing={
                <Highlight active={helpActive && !menuOpen && !folderOpen} label="Sem" badgeSide="right">
                  <IconButton
                    label="Možnosti souboru"
                    icon={<MoreIcon />}
                    disabled={disabled}
                    onClick={() => !disabled && setMenuOpen(true)}
                  />
                </Highlight>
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
          if (id === "move") setFolderOpen(true);
          else harmless();
        }}
        actions={[
          { id: "move", label: "Přesunout do…", helpId: "act-move" },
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
          helpId: f.kind === "correct" ? "folder-correct" : undefined,
        }))}
      />

      <HelpOutline active={helpActive && menuOpen} helpId="act-move" label="Sem" />
      <HelpOutline active={helpActive && folderOpen} helpId="folder-correct" label="Sem" />
      <Toast show={!!movedName || !!infoToast} text={movedName ? `Přesunuto do ${movedName}` : infoToast} />
    </MobileApp>
  );
}
