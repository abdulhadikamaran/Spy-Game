import React, { useId, useRef } from "react";
import { ArrowLeft, CustomIcon } from "./CustomIcon";
import { useModalA11y } from "../../hooks/useModalA11y";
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
  description,
  confirmLabel = "ئاشکراکردن",
  icon = "eye",
  children,
  confirmDisabled = false,
}) => {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null),
    cancelRef = useRef<HTMLButtonElement>(null);
  useModalA11y({
    active: true,
    containerRef: ref,
    onClose: onCancel,
    initialFocusRef: cancelRef,
  });
  return (
    <div className="reveal-confirm-backdrop" onClick={onCancel}>
      <div
        className={`reveal-confirm-dialog${description ? "" : " is-compact"}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <span className="reveal-confirm-symbol">
          <CustomIcon name={icon} size={29} />
        </span>
        <h2 id={`${id}-title`}>{title}</h2>
        {description && <p id={`${id}-description`}>{description}</p>}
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
