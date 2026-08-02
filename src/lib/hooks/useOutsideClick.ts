"use client";

// Equivalent of the legacy ngClickOutside directive.
import { useEffect, type RefObject } from "react";

export function useOutsideClick(ref: RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      const el = ref.current;
      if (el && !el.contains(event.target as Node)) onOutside();
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, [ref, onOutside]);
}
