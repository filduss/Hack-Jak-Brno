"use client";
// Desktop: the desk seen from the chair. Wall above, desk surface below.
import type { TestComponentProps } from "../../test-types";
import { Keyboard, Monitor, Mouse, Tower } from "./Desk";
import { useDesk } from "./useDesk";

export default function Component(props: TestComponentProps) {
  const { deskProps } = useDesk(props, (wrong) => props.fail(wrong));
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-slate-200 to-slate-300">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[150px] border-t-4 border-amber-900/30 bg-gradient-to-b from-amber-200 to-amber-300" />
      <div className="absolute inset-x-0 top-8 flex items-end justify-center gap-10 px-10">
        <div className="w-[600px]">
          <Monitor {...deskProps} compact={false} />
        </div>
        <Tower {...deskProps} compact={false} />
      </div>
      <div className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-6 pr-[180px]">
        <Keyboard {...deskProps} compact={false} />
        <Mouse {...deskProps} />
      </div>
    </div>
  );
}
