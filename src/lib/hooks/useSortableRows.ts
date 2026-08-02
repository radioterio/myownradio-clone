"use client";

// Pointer-based vertical row drag reordering, replicating the jQuery-UI sortable
// contract the legacy playlist used (axis:'y', reorder on drop → moveTrack).
// Returns handlers to spread on each <tr>. Reorders the local list optimistically
// and calls onReorder(uniqueId, newIndex) for the server mutation.

import { useCallback, useRef, useState } from "react";

export function useSortableRows<T extends { unique_id: string }>(
  items: T[],
  setItems: (next: T[]) => void,
  onReorder: (uniqueId: string, newIndex: number) => void,
) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const overIndex = useRef<number | null>(null);

  const onDragStart = useCallback((index: number) => {
    setDragIndex(index);
    overIndex.current = index;
  }, []);

  const onDragOver = useCallback((index: number, event: React.DragEvent) => {
    event.preventDefault();
    overIndex.current = index;
  }, []);

  const onDrop = useCallback(() => {
    const from = dragIndex;
    const to = overIndex.current;
    setDragIndex(null);
    if (from === null || to === null || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    setItems(next);
    onReorder(moved.unique_id, to); // hook adds +1 for the 1-based API? no — caller does
  }, [dragIndex, items, setItems, onReorder]);

  const rowProps = (index: number) => ({
    draggable: true,
    onDragStart: () => onDragStart(index),
    onDragOver: (event: React.DragEvent) => onDragOver(index, event),
    onDrop,
    onDragEnd: () => setDragIndex(null),
  });

  return { rowProps, dragIndex };
}
