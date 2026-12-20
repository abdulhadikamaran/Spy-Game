import React, { useEffect, useRef, useState } from "react";
import { Plus } from "../ui/CustomIcon";

export function RecentNameButton({
  name,
  onAdd,
  onRemove,
}: {
  name: string;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const held = useRef(false);
  const [holding, setHolding] = useState(false);
  const cancel = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    origin.current = null;
    held.current = false;
    setHolding(false);
  };
  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  return (
    <button
      type="button"
      className={holding ? "is-holding" : undefined}
      aria-label={`زیادکردنی ${name}، بۆ سڕینەوە بگرە`}
      title="کلیک بۆ زیادکردن، گرتن بۆ سڕینەوە"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        cancel();
        origin.current = { x: event.clientX, y: event.clientY };
        timer.current = setTimeout(() => {
          held.current = true;
          setHolding(true);
        }, 550);
      }}
      onPointerMove={(event) => {
        const start = origin.current;
        if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) cancel();
      }}
      onPointerUp={() => {
        if (held.current) {
          cancel();
          onRemove();
        } else if (timer.current !== null) {
          clearTimeout(timer.current);
          timer.current = null;
          origin.current = null;
        }
      }}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault();
          onRemove();
        }
      }}
      onClick={onAdd}
    >
      <Plus size={13} />
      <span dir="auto">{name}</span>
    </button>
  );
}
