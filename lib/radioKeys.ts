import type { KeyboardEvent } from "react";

/**
 * Keyboard behaviour for a custom radio group (buttons with role="radio"), as screen reader
 * and keyboard users expect: the group is one Tab stop (the checked option, or the first),
 * and the arrow keys, Home and End move the choice and the focus together.
 * Spread the result onto option `i`.
 */
export function radioKeys<T>(values: readonly T[], current: T | undefined, select: (v: T) => void, i: number) {
  const active = current !== undefined && values.includes(current) ? values.indexOf(current) : 0;
  return {
    tabIndex: i === active ? 0 : -1,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const n = values.length;
      const j =
        e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i - 1 + n) % n
        : e.key === "Home" ? 0
        : e.key === "End" ? n - 1
        : -1;
      if (j < 0) return;
      e.preventDefault();
      select(values[j]);
      e.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]')[j]?.focus();
    },
  };
}
