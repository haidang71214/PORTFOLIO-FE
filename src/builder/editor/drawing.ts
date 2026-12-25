import { useRef, useState } from "react";
import type { Design } from "../types";

/** Theo ngón tay hoặc chuột tới khi nhấc lên */
export function follow(onMove: (event: PointerEvent) => void, onEnd: (event: PointerEvent) => void) {
  const end = (event: PointerEvent) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    onEnd(event);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}

/** Bản vẽ kèm hoàn tác và làm lại. Các lần sửa liền nhau cùng `tag` gộp thành một bước */
export function useSteps(first: Design) {
  const [steps, setSteps] = useState<{ past: Design[]; now: Design; future: Design[] }>({ past: [], now: first, future: [] });
  const lastTag = useRef("");
  const commit = (next: Design, tag = "") => {
    const merge = tag !== "" && tag === lastTag.current;
    lastTag.current = tag;
    setSteps((old) => ({ past: merge ? old.past : [...old.past, old.now].slice(-60), now: next, future: [] }));
  };
  const undo = () => { lastTag.current = ""; setSteps((old) => old.past.length ? { past: old.past.slice(0, -1), now: old.past.at(-1)!, future: [old.now, ...old.future] } : old); };
  const redo = () => { lastTag.current = ""; setSteps((old) => old.future.length ? { past: [...old.past, old.now], now: old.future[0], future: old.future.slice(1) } : old); };
  return { design: steps.now, commit, undo, redo, canUndo: steps.past.length > 0, canRedo: steps.future.length > 0 };
}
