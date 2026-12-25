"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { usePublishPageMutation, useSaveDraftMutation } from "@/store/queries/builder";
import type { Block, EditorPage, PageDoc } from "../types";
import { errorMessage } from "@/utils/errorMessage";
import { useT } from "@/i18n";

interface History {
  past: PageDoc[];
  doc: PageDoc;
  future: PageDoc[];
  tag: string;
  at: number;
}
type Action = { type: "change"; change: (doc: PageDoc) => PageDoc; tag: string; at: number } | { type: "undo" } | { type: "redo" };

const LIMIT = 80;
const MERGE_MS = 900;

/** Gõ liên tục vào một ô chỉ tính là một bước hoàn tác, nhờ tag giống nhau */
function reducer(state: History, action: Action): History {
  if (action.type === "undo") {
    const doc = state.past.at(-1);
    return doc ? { past: state.past.slice(0, -1), doc, future: [state.doc, ...state.future], tag: "", at: 0 } : state;
  }
  if (action.type === "redo") {
    const [doc, ...future] = state.future;
    return doc ? { past: [...state.past, state.doc], doc, future, tag: "", at: 0 } : state;
  }
  const doc = action.change(state.doc);
  if (doc === state.doc) return state;
  // Đo lại chiều cao khối không phải việc người dùng làm nên không thành một bước hoàn tác
  if (action.tag === "measure") return { ...state, doc };
  const merge = action.tag !== "" && action.tag === state.tag && action.at - state.at < MERGE_MS;
  return { past: merge ? state.past : [...state.past, state.doc].slice(-LIMIT), doc, future: [], tag: action.tag, at: action.at };
}

export type SaveState = "saved" | "dirty" | "saving" | "error" | "conflict";

export function useEditor(page: EditorPage) {
  const t = useT();
  const [history, dispatch] = useReducer(reducer, { past: [], doc: { ...page.draft, version: 1, theme: page.draft.theme ?? {}, blocks: page.draft.blocks ?? [] }, future: [], tag: "", at: 0 });
  const { doc } = history;
  const [state, setState] = useState<SaveState>("saved");
  const [problem, setProblem] = useState("");
  const [saveDraft] = useSaveDraftMutation();
  const [publishPage] = usePublishPageMutation();
  const latest = useRef(doc);
  const savedDoc = useRef(doc);
  const version = useRef(page.version);
  const running = useRef<Promise<boolean> | null>(null);
  const conflict = useRef(false);

  const change = useCallback((next: (doc: PageDoc) => PageDoc, tag = "") => dispatch({ type: "change", change: next, tag, at: Date.now() }), []);
  const patchBlock = useCallback((id: string, patch: (block: Block) => Block, tag = "") =>
    change((current) => ({ ...current, blocks: current.blocks.map((block) => block.id === id ? patch(block) : block) }), tag), [change]);

  /** Lưu lần lượt, không gửi hai bản cùng lúc. Trả về true khi bản mới nhất đã nằm trên server */
  const save = useCallback(async (): Promise<boolean> => {
    if (running.current) await running.current;
    if (conflict.current) return false;
    if (latest.current === savedDoc.current) return true;
    const sending = latest.current;
    setState("saving");
    const task = saveDraft({ doc: sending, version: version.current }).unwrap().then((result) => {
      version.current = result.version;
      savedDoc.current = sending;
      setState(latest.current === sending ? "saved" : "dirty");
      return true;
    }, (error) => {
      conflict.current = (error as { status?: number }).status === 409;
      setProblem(errorMessage(error, t("Mất kết nối, thay đổi chưa được lưu")));
      setState(conflict.current ? "conflict" : "error");
      return false;
    });
    running.current = task;
    const ok = await task;
    running.current = null;
    return ok && (latest.current === sending || save());
  }, [saveDraft, t]);

  useEffect(() => {
    latest.current = doc;
    if (conflict.current) return;
    if (doc === savedDoc.current) {
      // Hoàn tác về đúng bản đã lưu thì không còn gì để gửi
      if (!running.current) setState("saved");
      return;
    }
    setState("dirty");
    const timer = setTimeout(save, 900);
    return () => clearTimeout(timer);
  }, [doc, save]);

  // Mất mạng thì tự thử lại
  useEffect(() => {
    if (state !== "error") return;
    const timer = setTimeout(save, 6000);
    return () => clearTimeout(timer);
  }, [state, save]);

  useEffect(() => {
    if (state === "saved") return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  const publish = useCallback(async () => {
    if (!(await save())) throw new Error(t("Chưa lưu được bản mới nhất nên chưa xuất bản"));
    return publishPage({ version: version.current }).unwrap();
  }, [save, publishPage, t]);

  return {
    doc, change, patchBlock, save, publish, state, problem,
    undo: useCallback(() => dispatch({ type: "undo" }), []),
    redo: useCallback(() => dispatch({ type: "redo" }), []),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
export type Editor = ReturnType<typeof useEditor>;
