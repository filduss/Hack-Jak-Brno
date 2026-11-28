"use client";
// Own drag & drop (the frame is CSS-scaled, which breaks library coordinate maths).
// Two ways to move an item, always both: drag, or pick (click / Enter / Space) then click a zone.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { FrameScaleContext, toFramePoint } from "./frame-context";

interface DragCtx {
  pickedId: string | null;
  dragging: { id: string; x: number; y: number } | null;
  overZoneId: string | null;
  disabled: boolean;
  setPicked(id: string | null): void;
  setDragging(d: { id: string; x: number; y: number } | null): void;
  setOver(id: string | null): void;
  drop(itemId: string, zoneId: string): void;
}

const Ctx = createContext<DragCtx | null>(null);

interface DragDropProviderProps {
  onDrop: (itemId: string, zoneId: string) => void;
  disabled?: boolean;
  children: ReactNode;
}

export function DragDropProvider({ onDrop, disabled = false, children }: DragDropProviderProps) {
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<DragCtx["dragging"]>(null);
  const [overZoneId, setOver] = useState<string | null>(null);
  const onDropRef = useRef(onDrop);
  useEffect(() => {
    onDropRef.current = onDrop;
  });

  // Escape cancels a picked item.
  useEffect(() => {
    if (!pickedId) return;
    const h = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setPickedId(null);
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [pickedId]);

  const drop = useCallback(
    (itemId: string, zoneId: string) => {
      setPickedId(null);
      setDragging(null);
      setOver(null);
      onDropRef.current(itemId, zoneId);
    },
    [],
  );

  const value: DragCtx = { pickedId, dragging, overZoneId, disabled, setPicked: setPickedId, setDragging, setOver, drop };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function useDrag() {
  const c = useContext(Ctx);
  if (!c) throw new Error("Draggable/DropZone must be inside DragDropProvider");
  return c;
}

interface DraggableProps {
  id: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  /** Called on a plain click / Enter (not on a drag), e.g. to mark the item as selected. */
  onActivate?: () => void;
  "data-help-id"?: string;
}

export function Draggable({ id, children, className = "", disabled = false, onActivate, ...rest }: DraggableProps) {
  const c = useDrag();
  const { scale, frameRef, frame } = useContext(FrameScaleContext);
  const start = useRef<{ x: number; y: number } | null>(null);
  const isOff = disabled || c.disabled;
  const picked = c.pickedId === id;
  const isDragging = c.dragging?.id === id;

  const zoneAt = (cx: number, cy: number, accepts = true) => {
    const el = document.elementFromPoint(cx, cy)?.closest<HTMLElement>("[data-dropzone]");
    if (!el || !accepts) return null;
    return el.dataset.dropzone ?? null;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isOff || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current || !frameRef.current) return;
    const moved = Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) / scale;
    if (!c.dragging && moved < 5) return;
    const p = toFramePoint(e.clientX, e.clientY, frameRef.current, scale);
    c.setDragging({ id, x: p.x, y: p.y });
    c.setOver(zoneAt(e.clientX, e.clientY));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    start.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (c.dragging?.id === id) {
      const zone = zoneAt(e.clientX, e.clientY);
      if (zone) c.drop(id, zone);
      else {
        c.setDragging(null);
        c.setOver(null);
      }
    } else {
      c.setPicked(picked ? null : id);
      onActivate?.();
    }
  };
  const onPointerCancel = () => {
    start.current = null;
    c.setDragging(null);
    c.setOver(null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isOff) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      c.setPicked(picked ? null : id);
      onActivate?.();
    }
  };

  return (
    <>
      <div
        role="button"
        tabIndex={isOff ? -1 : 0}
        aria-pressed={picked}
        aria-disabled={isOff || undefined}
        style={{ touchAction: "none" }}
        className={`relative inline-block cursor-grab transition-transform duration-150 ${isDragging ? "opacity-40" : ""} ${
          picked ? "z-10 -translate-y-1 rounded-xl shadow-lg outline-2 outline-offset-2 outline-dashed outline-amber-600" : ""
        } ${className}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
        {...rest}
      >
        {children}
        {picked && (
          <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded bg-amber-600 px-1.5 text-xs font-bold whitespace-nowrap text-white">
            vybráno
          </span>
        )}
      </div>
      {isDragging && c.dragging && frame &&
        createPortal(
          <div
            className="pointer-events-none absolute z-50 scale-[1.03] opacity-85 drop-shadow-xl"
            style={{ left: c.dragging.x, top: c.dragging.y, transform: "translate(-50%, -50%)" }}
            aria-hidden
          >
            {children}
          </div>,
          frame,
        )}
    </>
  );
}

interface DropZoneProps {
  id: string;
  children?: ReactNode;
  className?: string;
  accepts?: (itemId: string) => boolean;
  "data-help-id"?: string;
}

export function DropZone({ id, children, className = "", accepts, ...rest }: DropZoneProps) {
  const c = useDrag();
  const active = c.pickedId !== null && (!accepts || accepts(c.pickedId));
  const over = c.overZoneId === id && (!accepts || (c.dragging !== null && accepts(c.dragging.id)));
  const tryDrop = () => {
    if (c.disabled || !c.pickedId || (accepts && !accepts(c.pickedId))) return;
    c.drop(c.pickedId, id);
  };
  return (
    <div
      data-dropzone={id}
      role="button"
      tabIndex={active ? 0 : -1}
      aria-label={active ? "Vložit sem" : undefined}
      onClick={tryDrop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          tryDrop();
        }
      }}
      className={`relative transition-all duration-150 ${over ? "rounded-xl bg-sky-50/70 outline-3 outline-offset-2 outline-sky-600" : ""} ${
        active ? "cursor-pointer rounded-xl outline-2 outline-offset-2 outline-dashed outline-amber-600" : ""
      } ${className}`}
      {...rest}
    >
      {children}
      {active && (
        <span className="pointer-events-none absolute -top-3 right-1 rounded bg-amber-600 px-1.5 text-xs font-bold text-white">
          Sem
        </span>
      )}
    </div>
  );
}
