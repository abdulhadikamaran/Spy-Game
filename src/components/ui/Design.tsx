import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, X, CustomIcon } from "./CustomIcon";
import { usePreferences } from "../../store/preferencesStore";
import { useReducedMotion } from "framer-motion";
import { useGameStore } from "../../store/gameStore";
import { GamePhase } from "../../types";
import { RevealConfirmation } from "./RevealConfirmation";
export const ku = (n: number) =>
  String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
export function Brand({
  onHome,
  trailing,
}: {
  onHome?: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <header className="app-nav">
      {onHome ? (
        <button className="identity" onClick={onHome} aria-label="سەرەتا">
          <CustomIcon name="eye" size={29} />
          <span>سیخوڕ</span>
        </button>
      ) : (
        <div className="identity">
          <CustomIcon name="eye" size={29} />
          <span>سیخوڕ</span>
        </div>
      )}
      {trailing}
    </header>
  );
}
export function BackNav({
  onBack,
  label,
  end,
}: {
  onBack: () => void;
  label: string;
  end?: React.ReactNode;
}) {
  const phase = useGameStore((s) => s.phase);
  const [exitOpen, setExitOpen] = useState(false);
  const cancelExit = useCallback(() => setExitOpen(false), []);
  const active = phase !== GamePhase.LOBBY && phase !== GamePhase.RESULT;
  return (
    <>
      <header className="app-nav">
        <span className="nav-context">
          {end || <span className="nav-wordmark">سیخوڕ</span>}
        </span>
        <button
          className="icon-button home-button"
          onClick={() => (active ? setExitOpen(true) : onBack())}
          aria-label={label}
        >
          <CustomIcon name="home" size={23} />
        </button>
      </header>
      {exitOpen && (
        <RevealConfirmation
          icon="home"
          title="لە یارییەکە دەچیتە دەرەوە؟"
          description="ئەم دەورە کۆتایی دێت. ناوەکان و ڕێکخستنەکان دەمێننەوە."
          confirmLabel="گەڕانەوە بۆ سەرەتا"
          onCancel={cancelExit}
          onConfirm={onBack}
        />
      )}
    </>
  );
}
export function SpyArt({
  small = false,
  monument = false,
}: {
  small?: boolean;
  monument?: boolean;
}) {
  const motionPreference = usePreferences((s) => s.motion);
  const systemReducedMotion = useReducedMotion();
  const reducedMotion = motionPreference === "reduced" || systemReducedMotion;
  return (
    <motion.img
      className={small ? "spy-art small" : "spy-art"}
      src={monument ? "/art/spy-monument.webp" : "/art/sixur-spy.webp"}
      alt=""
      draggable={false}
      decoding="async"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: reducedMotion ? 0 : 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
    />
  );
}
export function PrimaryButton({
  children,
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      className="primary-action"
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.16 }}
    >
      <span>{children}</span>
      <span className="action-end">
        <ArrowLeft size={23} />
      </span>
    </motion.button>
  );
}
export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="icon-button" onClick={onClick} aria-label="داخستن">
      <X size={21} />
    </button>
  );
}
export function StepLine({ current }: { current: number }) {
  return (
    <div className="step-line" aria-label={`هەنگاوی ${ku(current)} لە ٢`}>
      <span className={current >= 1 ? "complete" : ""} />
      <span className={current === 2 ? "complete" : ""} />
    </div>
  );
}
