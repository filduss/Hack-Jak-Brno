"use client";
// Phone: the same desk, laid out in portrait (monitor on top, case, keyboard and mouse below).
// A phone has no separate monitor or case to switch on, so the phone version keeps the physical
// scene instead of inventing a phone equivalent: the skill is the same (see definition.ts).
import type { TestComponentProps } from "../../test-types";
import { Keyboard, Monitor, Mouse, Tower } from "./Desk";
import { useDesk } from "./useDesk";

export default function MobileComponent(props: TestComponentProps) {
  const { deskProps } = useDesk(props, (wrong) => props.fail(wrong));
  return (
    <div className="relative flex size-full flex-col overflow-hidden bg-gradient-to-b from-slate-200 to-slate-300">
      <div className="px-4 pt-5">
        <Monitor {...deskProps} compact />
      </div>
      <div className="mt-auto flex flex-col gap-4 border-t-4 border-amber-900/30 bg-gradient-to-b from-amber-200 to-amber-300 px-4 pt-4 pb-5">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col items-start gap-3">
            <Keyboard {...deskProps} compact />
            <Mouse {...deskProps} />
          </div>
          <Tower {...deskProps} compact />
        </div>
      </div>
    </div>
  );
}
