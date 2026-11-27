"use client";
import { createContext, type RefObject } from "react";

export interface FrameCtx {
  scale: number;
  frameRef: RefObject<HTMLDivElement | null>;
  /** The frame element as state (null until mounted): use it for portals into the frame. */
  frame: HTMLDivElement | null;
}

export const FrameScaleContext = createContext<FrameCtx>({ scale: 1, frameRef: { current: null }, frame: null });

/** Convert a client (viewport) point to frame coordinates (960×600 space). */
export function toFramePoint(clientX: number, clientY: number, frame: HTMLElement, scale: number) {
  const r = frame.getBoundingClientRect();
  return { x: (clientX - r.left) / scale, y: (clientY - r.top) / scale };
}
