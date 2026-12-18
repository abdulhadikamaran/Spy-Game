import React, { useCallback, useEffect, useRef, useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { Brand, CloseButton, PrimaryButton, SpyArt, ku } from "../ui/Design";
import { CustomIcon } from "../ui/CustomIcon";
import { SettingsSheet } from "../ui/SettingsSheet";
import { InstallPrompt } from "../ui/InstallPrompt";
import { useInstallStore } from "../../store/installStore";
import { useUpdateStore } from "../../store/updateStore";
import { Toast } from "../ui/Toast";
import { LobbyPlayers } from "./LobbyPlayers";
import { LobbySettings } from "./LobbySettings";
export const Lobby: React.FC = () => {
  const players = useGameStore((s) => s.players),
    settings = useGameStore((s) => s.settings),
    start = useGameStore((s) => s.startGame);
  const updateAvailable = useUpdateStore((s) => s.updateAvailable);
  const applyingUpdate = useUpdateStore((s) => s.applying);
  const [help, setHelp] = useState(false),
    [message, setMessage] = useState("");
  const helpRef = useRef<HTMLDivElement>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);
  const notify = useCallback((text: string) => setMessage(text), []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    if (!help) return;
    const previous = document.activeElement as HTMLElement;
    helpRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHelp(false);
      if (e.key === "Tab") {
        e.preventDefault();
        helpRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [help]);
  const begin = () => {
    if (players.length < 3) return notify("لانی کەم ٣ یاریزان زیاد بکە");
    if (settings.wordSource !== "CUSTOM" && !settings.categoryIds.length)
      return notify("بابەتێک هەڵبژێرە");
    if (settings.wordSource !== "SYSTEM" && settings.customWords.length < 2)
      return notify("لانی کەم ٢ وشەی تایبەت زیاد بکە");
    start();
  };
  return (
    <div className="design-app">
      <div className="room-screen">
        <Brand
          trailing={
            <button
              className="icon-button"
              aria-label="ڕێکخستنەکان"
              onClick={() => setPreferencesOpen(true)}
            >
              <CustomIcon name="settings" size={22} />
            </button>
          }
        />
        <main className="room-content">
          {updateAvailable && (
            <div className="app-update-banner" role="status">
              <span>وەشانێکی نوێ بەردەستە</span>
              <button
                type="button"
                disabled={applyingUpdate}
                onClick={() => void useUpdateStore.getState().applyUpdate()}
              >
                <CustomIcon name="reset" size={14} />
                <span>
                  {applyingUpdate
                    ? "نوێدەکرێتەوە…"
                    : "نوێکردنەوە بۆ کۆتا وەشان"}
                </span>
              </button>
            </div>
          )}
          <div className="room-hero">
            <SpyArt monument />
            <h1>ئامادەن؟</h1>
          </div>
          <LobbyPlayers />
          <LobbySettings />
        </main>
        <footer className="screen-footer room-footer">
          {players.length < 3 && (
            <p className="footer-detail">
              {ku(3 - players.length)} کەسی تر زیاد بکە
            </p>
          )}
          <PrimaryButton onClick={begin}>دەستپێ بکە</PrimaryButton>
        </footer>
      </div>
      {preferencesOpen && (
        <SettingsSheet
          onClose={closePreferences}
          onHelp={() => {
            setPreferencesOpen(false);
            setHelp(true);
          }}
          onInstall={() => {
            setPreferencesOpen(false);
            useInstallStore.getState().openGuide();
          }}
        />
      )}
      <InstallPrompt blocked={help || preferencesOpen} />
      {help && (
        <div className="sheet-backdrop">
          <section
            className="design-sheet help-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            ref={helpRef}
            tabIndex={-1}
          >
            <div className="sheet-head">
              <span className="eyebrow">ڕێنمایی</span>
              <CloseButton onClick={() => setHelp(false)} />
            </div>
            <div className="help-content">
              <h1 id="help-title">چۆن یاری بکەین؟</h1>
              <ol>
                <li>
                  <span>٠١</span>
                  <div>
                    <h2>کۆ ببنەوە</h2>
                    <p>
                      لانی کەم ٣ کەس. ناوەکانتان زیاد بکەن و بابەتێک هەڵبژێرن.
                    </p>
                  </div>
                </li>
                <li>
                  <span>٠٢</span>
                  <div>
                    <h2>ڕۆڵەکەت ببینە</h2>
                    <p>
                      مۆبایلەکە بگێڕن. وشەکە بە نهێنی ببینن؛ سیخوڕ وشەکە
                      نازانێت.
                    </p>
                  </div>
                </li>
                <li>
                  <span>٠٣</span>
                  <div>
                    <h2>سیخوڕ بدۆزەرەوە</h2>
                    <p>پرسیار بکەن. کاتێک ئامادەن، سیخوڕەکان ئاشکرا بکەن.</p>
                  </div>
                </li>
              </ol>
            </div>
          </section>
        </div>
      )}
      <Toast
        message={message}
        isVisible={!!message}
        onClose={() => setMessage("")}
      />
    </div>
  );
};
