"use client";
import { useEffect, useMemo, useState } from "react";
import { hashString, seededShuffle } from "../../engine/random";
import {
  Dialog,
  DragDropProvider,
  Draggable,
  DropZone,
  FileTile,
  FolderTile,
  HelpPointer,
  Highlight,
  PcButton,
  Screen,
  SuccessFlash,
  Window,
} from "../../mock-os";
import type { TestComponentProps } from "../../test-types";
import { initialState, score, type State } from "./score";
import { VARIANTS } from "./variants";

export default function Component({ variant, report, complete, disabled, helpActive }: TestComponentProps) {
  const v = VARIANTS[variant];
  const [state, setState] = useState<State>(initialState);
  const [pickedViaClick, setPickedViaClick] = useState(false);

  const order = useMemo(() => {
    let o = seededShuffle(v.folders, hashString("A1-L1-move-file" + variant));
    if (o[0].kind === "correct") o = [...o.slice(1), o[0]];
    return o;
  }, [v, variant]);

  useEffect(() => {
    report(score(state, v));
  }, [state, v, report]);

  const move = (folderId: string, method: State["method"]) => {
    if (disabled || state.movedTo) return;
    setState((s) => ({ ...s, movedTo: folderId, method, dialogOpen: false }));
    complete();
  };

  return (
    <Screen>
      <Window title="Průzkumník souborů" icon="📁" x={40} y={30} width={880} height={500}>
        <DragDropProvider
          disabled={disabled || state.movedTo !== null}
          onDrop={(_item, zone) => move(zone, pickedViaClick ? "pick" : "drag")}
        >
          <div className="flex h-12 items-center border-b border-slate-300 bg-slate-50 px-3">
            <PcButton disabled={disabled || !state.selected || state.movedTo !== null} onClick={() => setState((s) => ({ ...s, dialogOpen: true }))}>
              Přesunout do…
            </PcButton>
          </div>
          <div className="flex" style={{ height: 410 }}>
            <div className="w-[280px] border-r border-slate-300 p-3">
              <h3 className="mb-2 text-sm font-semibold text-slate-600">Stažené</h3>
              {state.movedTo === null && (
                <Draggable
                  id="file"
                  data-help-id="file"
                  onActivate={() => {
                    setPickedViaClick(true);
                    setState((s) => ({ ...s, selected: true }));
                  }}
                >
                  <FileTile id={v.file.id} name={v.file.name} kind={v.file.kind} selected={state.selected} />
                </Draggable>
              )}
            </div>
            <div className="flex-1 p-3">
              <h3 className="mb-2 text-sm font-semibold text-slate-600">Dokumenty</h3>
              <div className="grid grid-cols-3 gap-x-2 gap-y-3">
                {order.map((f) => (
                  <Highlight key={f.id} active={helpActive && f.kind === "correct"} label="Sem">
                    <DropZone id={f.id} data-help-id={"folder-" + f.kind}>
                      <FolderTile id={f.id} name={f.name} badge={state.movedTo === f.id ? 1 : undefined} />
                    </DropZone>
                  </Highlight>
                ))}
              </div>
            </div>
          </div>
          <HelpPointer active={helpActive && state.movedTo === null} fromHelpId="file" toHelpId="folder-correct" label="Přetáhněte" />
        </DragDropProvider>
      </Window>
      <Dialog
        open={state.dialogOpen}
        title="Přesunout do…"
        onClose={() => setState((s) => ({ ...s, dialogOpen: false }))}
        footer={<PcButton onClick={() => setState((s) => ({ ...s, dialogOpen: false }))}>Zrušit</PcButton>}
      >
        <ul className="space-y-1">
          {order.map((f) => (
            <li key={f.id}>
              <button type="button" onClick={() => move(f.id, "dialog")} className="min-h-11 w-full rounded border border-slate-300 px-3 text-left text-base hover:bg-sky-100">
                📁 {f.name}
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
      <SuccessFlash show={state.movedTo !== null} text="Přesunuto" />
    </Screen>
  );
}
