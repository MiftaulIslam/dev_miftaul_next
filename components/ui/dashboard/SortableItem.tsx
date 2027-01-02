"use client";

import type { ReactNode } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { GripVertical } from "lucide-react";

/**
 * A row of a `Reorder.Group` that drags only from its grip, so the rest of the
 * row stays clickable and its text selectable. The grip also takes
 * ArrowUp/ArrowDown, since a pointer drag alone is not accessible.
 */
export function SortableItem<T>({
  value,
  label,
  className = "",
  disabledReason,
  onDragEnd,
  onMove,
  children,
}: {
  value: T;
  label: string;
  className?: string;
  /** Set to switch reordering off; shown as the grip's tooltip. */
  disabledReason?: string;
  onDragEnd?: () => void;
  onMove: (delta: -1 | 1) => void;
  children: (handle: ReactNode) => ReactNode;
}) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      as="li"
      layout="position"
      value={value}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className={`relative ${className}`}
      whileDrag={{ zIndex: 10, boxShadow: "0 8px 24px rgb(0 0 0 / 0.35)" }}
    >
      {children(
        <button
          type="button"
          aria-label={`Reorder ${label}. Drag, or use the arrow keys.`}
          title={disabledReason ?? "Drag to reorder"}
          disabled={Boolean(disabledReason)}
          onPointerDown={(event) => {
            event.preventDefault();
            controls.start(event);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            onMove(event.key === "ArrowUp" ? -1 : 1);
          }}
          className="grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-md text-dash-muted transition-colors hover:bg-dash-raised hover:text-dash-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-accent/60 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
        >
          <GripVertical aria-hidden className="size-4" />
        </button>,
      )}
    </Reorder.Item>
  );
}
