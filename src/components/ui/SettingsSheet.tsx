import React, { useEffect, useRef, useState } from "react";
import { themes, usePreferences } from "../../store/preferencesStore";
import { useGameStore } from "../../store/gameStore";
import { CloseButton } from "./Design";
import { CustomIcon } from "./CustomIcon";
import { useInstallStore } from "../../store/installStore";
import { useUpdateStore } from "../../store/updateStore";

export function SettingsSheet({
  onClose,
  onHelp,
  onInstall,
}: {
  onClose: () => void;
  onHelp: () => void;
  onInstall: () => void;
}) {
  const theme = usePreferences((s) => s.theme);
  const effects = usePreferences((s) => s.effects);
  const motion = usePreferences((s) => s.motion);
  const spyGuessEnabled = useGameStore((s) => s.settings.spyGuessEnabled);
  const installed = useInstallStore((s) => s.installed);
  const updateAvailable = useUpdateStore((s) => s.updateAvailable);
  const checkingUpdate = useUpdateStore((s) => s.checking);
  const applyingUpdate = useUpdateStore((s) => s.applying);
  const updateStatus = useUpdateStore((s) => s.status);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => () => useUpdateStore.getState().clearStatus(), []);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key !== "Tab") return;
      const nodes = ref.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      );
      if (!nodes?.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === ref.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section
        className="design-sheet settings-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
        ref={ref}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sheet-head">
          <h2 id="settings-title">ڕێکخستنەکان</h2>
          <CloseButton onClick={onClose} />
        </header>
        <div className="settings-content">
          <section aria-labelledby="appearance-title">
            <div className="settings-section-heading">
              <h3 id="appearance-title">ڕووکار</h3>
              <span>هەڵبژاردەکەت پاشەکەوت دەکرێت</span>
            </div>
            <div className="theme-grid" role="group" aria-label="ڕووکار">
              {themes.map((item) => (
                <button
                  key={item.id}
                  className={`theme-choice theme-${item.id}`}
                  aria-label={item.name}
                  aria-pressed={theme === item.id}
                  onClick={() => usePreferences.getState().setTheme(item.id)}
                >
                  <span className="theme-miniature" aria-hidden="true">
                    <i />
                    <span>
                      {item.colors.map((color) => (
                        <b key={color} style={{ background: color }} />
                      ))}
                    </span>
                    <em />
                  </span>
                  <span className="theme-choice-label">
                    <strong lang="en" dir="ltr">
                      {item.name}
                    </strong>
                    <span className="theme-choice-check" aria-hidden="true">
                      {theme === item.id && (
                        <CustomIcon name="check" size={16} />
                      )}
                    </span>
                  </span>
                  <small>{item.caption}</small>
                </button>
              ))}
            </div>
          </section>
          <section className="settings-section" aria-labelledby="effects-title">
            <h3 id="effects-title">کاریگەرییەکان</h3>
            <div
              className="settings-segments"
              role="group"
              aria-label="کاریگەرییەکان"
            >
              <button
                aria-pressed={effects === "full"}
                onClick={() => usePreferences.getState().setEffects("full")}
              >
                شوشەی تەواو
              </button>
              <button
                aria-pressed={effects === "reduced"}
                onClick={() => usePreferences.getState().setEffects("reduced")}
              >
                سووک
              </button>
            </div>
            <p>دۆخی سووک بۆ مۆبایلی لاوازتر.</p>
          </section>
          <section className="settings-section" aria-labelledby="motion-title">
            <h3 id="motion-title">جووڵە</h3>
            <div className="settings-segments" role="group" aria-label="جووڵە">
              <button
                aria-pressed={motion === "system"}
                onClick={() => usePreferences.getState().setMotion("system")}
              >
                بەپێی مۆبایل
              </button>
              <button
                aria-pressed={motion === "reduced"}
                onClick={() => usePreferences.getState().setMotion("reduced")}
              >
                کەمکردنەوە
              </button>
            </div>
          </section>
          <section className="settings-section" aria-labelledby="rules-title">
            <h3 id="rules-title">یاسای ئارەزوومەندانە</h3>
            <button
              className="settings-rule-toggle"
              role="switch"
              aria-checked={Boolean(spyGuessEnabled)}
              aria-label="گومانی کۆتایی سیخوڕ"
              onClick={() =>
                useGameStore
                  .getState()
                  .setSettings({ spyGuessEnabled: !spyGuessEnabled })
              }
            >
              <span>گومانی کۆتایی سیخوڕ</span>
              <span className="rule-switch-track" aria-hidden="true">
                <i />
              </span>
            </button>
            <p>
              پێش ئاشکراکردن، تیمی سیخوڕ یەک هەوڵی هاوبەش بۆ گومانی وشەکە دەدات.
              ئەگەر ڕاست بێت، دەباتەوە.
            </p>
          </section>
          {!installed && (
            <button className="settings-help" onClick={onInstall}>
              <CustomIcon name="phone" size={22} />
              <span>دامەزراندنی ئەپ</span>
              <CustomIcon name="chevronLeft" size={17} />
            </button>
          )}
          <button
            className="settings-help"
            disabled={checkingUpdate || applyingUpdate}
            onClick={() => {
              const store = useUpdateStore.getState();
              if (store.updateAvailable) void store.applyUpdate();
              else void store.checkForUpdate({ applyWhenReady: true });
            }}
          >
            <CustomIcon name="reset" size={22} />
            <span>
              {applyingUpdate
                ? "نوێدەکرێتەوە…"
                : checkingUpdate
                  ? "پشکنین بۆ نوێکردنەوە…"
                  : "نوێکردنەوە بۆ کۆتا وەشان"}
            </span>
            {updateAvailable && !applyingUpdate && (
              <em className="settings-update-badge">نوێ</em>
            )}
            <CustomIcon name="chevronLeft" size={17} />
          </button>
          {updateStatus && (
            <p className="settings-update-status" role="status">
              {updateStatus}
            </p>
          )}
          <button className="settings-help" onClick={onHelp}>
            <CustomIcon name="help" size={22} />
            <span>چۆنیەتی یاری</span>
            <CustomIcon name="chevronLeft" size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
