import React, { useEffect, useRef, useState } from "react";
import { themes, usePreferences } from "../../store/preferencesStore";
import { useGameStore } from "../../store/gameStore";
import { CloseButton, ku } from "./Design";
import { CustomIcon } from "./CustomIcon";
import { useInstallStore } from "../../store/installStore";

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
  const recent = useGameStore((s) => s.recentPlayers);
  const players = useGameStore((s) => s.players);
  const spyGuessEnabled = useGameStore((s) => s.settings.spyGuessEnabled);
  const installed = useInstallStore((s) => s.installed);
  const [undoNames, setUndoNames] = useState<string[] | null>(null);
  const [notice, setNotice] = useState("");
  const ref = useRef<HTMLElement>(null);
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
          <section className="settings-section" aria-labelledby="history-title">
            <div className="settings-section-heading">
              <h3 id="history-title">ناوە پاشەکەوتکراوەکان</h3>
              <span>{ku(recent.length)}</span>
            </div>
            {recent.length ? (
              <>
                <div className="saved-names">
                  {recent.map((name) => {
                    const exists = players.some(
                      (player) => player.name === name,
                    );
                    return (
                      <div key={name}>
                        <button
                          disabled={exists}
                          aria-label={`زیادکردنی ${name}`}
                          onClick={() => {
                            useGameStore.getState().addPlayer(name);
                            setNotice(`${name} زیاد کرا`);
                          }}
                        >
                          {name}
                          <CustomIcon
                            name={exists ? "check" : "plus"}
                            size={17}
                          />
                        </button>
                        <button
                          aria-label={`سڕینەوە لە مێژوو: ${name}`}
                          onClick={() => {
                            setUndoNames([...recent]);
                            useGameStore.getState().removeRecentPlayer(name);
                            setNotice("ناوەکە لە مێژوو سڕایەوە");
                          }}
                        >
                          <CustomIcon name="close" size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button
                  className="settings-text-button"
                  onClick={() => {
                    setUndoNames([...recent]);
                    useGameStore.getState().clearRecentPlayers();
                    setNotice("مێژووی ناوەکان پاک کرایەوە");
                  }}
                >
                  پاککردنەوەی مێژوو
                </button>
              </>
            ) : (
              <p>دوای یەکەم یاری، ناوەکان لێرە پاشەکەوت دەکرێن.</p>
            )}
            <div className="settings-notice" role="status">
              {notice}
              {undoNames && (
                <button
                  onClick={() => {
                    useGameStore.setState({
                      recentPlayers: Array.from(
                        new Set([
                          ...undoNames,
                          ...useGameStore.getState().recentPlayers,
                        ]),
                      ).slice(0, 15),
                    });
                    setUndoNames(null);
                    setNotice("ناوەکان گەڕانەوە");
                  }}
                >
                  گەڕاندنەوە
                </button>
              )}
            </div>
          </section>
          {!installed && (
            <button className="settings-help" onClick={onInstall}>
              <CustomIcon name="phone" size={22} />
              <span>دامەزراندنی ئەپ</span>
              <CustomIcon name="chevronLeft" size={17} />
            </button>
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
