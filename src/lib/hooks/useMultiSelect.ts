"use client";

// Port of the legacy multipleSelect directive (site.js:170): row selection with
// `selected` + `current` classes on <tr>s.
// - left-click: exclusive select; ctrl/cmd: toggle; shift: range from `current`
// - right-click: selects the row only when nothing is current
// - document click clears unless inside the table, `.select-persistent`, or `.ngdialog`
// - keyboard (only when <body> is the active element): Space toggles current in/out
//   of the selection, ArrowDown moves current (wraps to first), ArrowUp moves up.

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type MultiSelect<T> = {
  /** Selected items in row order. */
  target: T[];
  isSelected: (index: number) => boolean;
  isCurrent: (index: number) => boolean;
  onRowMouseDown: (index: number, event: React.MouseEvent) => void;
  clear: () => void;
};

export function useMultiSelect<T>(
  containerRef: RefObject<HTMLElement | null>,
  items: T[],
): MultiSelect<T> {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [current, setCurrent] = useState<number | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Drop out-of-range selection when the list shrinks/reloads.
  useEffect(() => {
    setSelected((prev) => {
      const next = new Set([...prev].filter((i) => i < items.length));
      return next.size === prev.size ? prev : next;
    });
    setCurrent((c) => (c !== null && c >= items.length ? null : c));
  }, [items.length]);

  const clear = useCallback(() => {
    setSelected(new Set());
    setCurrent(null);
  }, []);

  // Document click clears the selection (legacy selectNothing).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      if (
        containerRef.current?.contains(target) ||
        target.closest(".select-persistent") ||
        target.closest(".ngdialog")
      ) {
        return;
      }
      clear();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [containerRef, clear]);

  // Keyboard bindings while <body> is focused.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.activeElement !== document.body) return;
      if (event.key === " ") {
        setCurrent((c) => {
          if (c !== null) {
            setSelected((prev) => {
              const next = new Set(prev);
              if (next.has(c)) next.delete(c);
              else next.add(c);
              return next;
            });
          }
          return c;
        });
        event.stopPropagation();
        event.preventDefault();
      } else if (event.key === "ArrowDown") {
        setCurrent((c) => {
          const count = itemsRef.current.length;
          if (count === 0) return null;
          return c === null || c + 1 >= count ? 0 : c + 1; // wraps to first (legacy)
        });
        event.stopPropagation();
        event.preventDefault();
      } else if (event.key === "ArrowUp") {
        setCurrent((c) => (c !== null && c > 0 ? c - 1 : c));
        event.stopPropagation();
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const onRowMouseDown = useCallback((index: number, event: React.MouseEvent) => {
    const ctrl = event.metaKey || event.ctrlKey;
    const shift = event.shiftKey;

    if (event.button === 0) {
      setSelected((prev) => {
        const next = new Set(prev);
        if (ctrl) {
          if (next.has(index)) next.delete(index);
          else next.add(index);
          return next;
        }
        if (shift) {
          setCurrent((from) => {
            const start = from ?? 0;
            const [lo, hi] = start < index ? [start, index] : [index, start];
            for (let i = lo; i <= hi; i++) next.add(i);
            return start;
          });
          next.add(index);
          return next;
        }
        return new Set([index]);
      });
      setCurrent(index);
      event.preventDefault();
    } else if (event.button === 2) {
      // right-click: select only when nothing is current (legacy)
      setCurrent((c) => {
        if (c === null) {
          setSelected(new Set([index]));
          return index;
        }
        return c;
      });
    }
  }, []);

  const target = [...selected].sort((a, b) => a - b).map((i) => items[i]).filter((t): t is T => t !== undefined);

  return {
    target,
    isSelected: (index) => selected.has(index),
    isCurrent: (index) => current === index,
    onRowMouseDown,
    clear,
  };
}
