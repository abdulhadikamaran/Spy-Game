import React, { useEffect, useId, useRef } from "react";
import { ArrowLeft, CustomIcon } from "./CustomIcon";
interface Props {
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  icon?: "eye" | "home";
  children?: React.ReactNode;
  confirmDisabled?: boolean;
}
export const RevealConfirmation: React.FC<Props> = ({
  onCancel,
  onConfirm,
  title = "سیخوڕەکان ئاشکرا بکەین؟",
  description = "وشەکە و ڕۆڵەکان پیشان دەدرێن.",
  confirmLabel = "ئاشکراکردن",
  icon = "eye",
  children,
  confirmDisabled = false,
}) => {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null),
    cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    cancelRef.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
      if (event.key === "Tab") {
        const buttons = ref.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input",
        );
        if (!buttons?.length) return;
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onCancel]);
  return (
    <div className="reveal-confirm-backdrop" onClick={onCancel}>
      <div
        className="reveal-confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="reveal-confirm-symbol">
          <CustomIcon name={icon} size={29} />
        </span>
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-description`}>{description}</p>
        {children}
        <button
          className="primary-action"
          onClick={onConfirm}
          disabled={confirmDisabled}
        >
          <span>{confirmLabel}</span>
          <span className="action-end">
            <ArrowLeft size={23} />
          </span>
        </button>
        <button className="reveal-cancel" ref={cancelRef} onClick={onCancel}>
          پاشگەزبوونەوە
        </button>
      </div>
    </div>
  );
};
