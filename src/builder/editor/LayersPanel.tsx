"use client";

import { Reorder, useDragControls } from "framer-motion";
import { Eye, EyeOff, GripVertical, Trash2 } from "@/components/site/icons";
import { blockType } from "../catalog";
import type { Block } from "../types";
import { str } from "../utils";

const labelOf = (block: Block) => str(block.props, "title") || blockType(block.type)?.name || "Khối";

function Row({ block, selected, onSelect, onHide, onRemove, onMove }: {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onHide: () => void;
  onRemove: () => void;
  onMove: (step: -1 | 1) => void;
}) {
  const controls = useDragControls();
  const type = blockType(block.type);
  return (
    <Reorder.Item value={block.id} dragListener={false} dragControls={controls} className={`ed-layer ${selected ? "is-on" : ""} ${block.hidden ? "is-off" : ""}`}>
      <button type="button" className="ed-icon ed-grip" aria-label={`Kéo để đổi chỗ ${labelOf(block)}. Dùng phím mũi tên lên xuống cũng được`} onPointerDown={(event) => controls.start(event)}
        onKeyDown={(event) => { if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); onMove(event.key === "ArrowUp" ? -1 : 1); } }}><GripVertical size={16} /></button>
      <button type="button" className="ed-layer-name" aria-pressed={selected} onClick={onSelect}><span>{labelOf(block)}</span><small>{type?.name}</small></button>
      <button type="button" className="ed-icon" aria-label={block.hidden ? "Hiện khối" : "Ẩn khối"} onClick={onHide}>{block.hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
      <button type="button" className="ed-icon" aria-label="Xoá khối" onClick={onRemove}><Trash2 size={16} /></button>
    </Reorder.Item>
  );
}

export function LayersPanel({ blocks, selected, onSelect, onOrder, onHide, onRemove }: {
  blocks: Block[];
  selected: string;
  onSelect: (id: string) => void;
  onOrder: (ids: string[], tag?: string) => void;
  onHide: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const ids = blocks.map((block) => block.id);
  if (!blocks.length) return <div className="ed-panel-body"><p className="ed-hint">Trang chưa có khối nào. Mở mục Thêm khối để bắt đầu.</p></div>;
  return (
    <Reorder.Group axis="y" values={ids} onReorder={(next) => onOrder(next, "order")} className="ed-panel-body ed-layers">
      {blocks.map((block, index) => (
        <Row key={block.id} block={block} selected={block.id === selected} onSelect={() => onSelect(block.id)} onHide={() => onHide(block.id)} onRemove={() => onRemove(block.id)}
          onMove={(step) => {
            const to = index + step;
            if (to < 0 || to >= ids.length) return;
            const next = [...ids];
            [next[index], next[to]] = [next[to], next[index]];
            onOrder(next);
          }} />
      ))}
    </Reorder.Group>
  );
}
