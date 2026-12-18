import React, { useEffect, useRef, useState } from "react";
import {
  hasSeenInstallGuide,
  shouldOfferInstallGuide,
  InstallPlatform,
  useInstallStore,
} from "../../store/installStore";
import { CloseButton, PrimaryButton } from "./Design";

export function InstallPrompt({ blocked = false }: { blocked?: boolean }) {
  const platform = useInstallStore((s) => s.platform);
  const installed = useInstallStore((s) => s.installed);
  const open = useInstallStore((s) => s.guideOpen);
  const deferred = useInstallStore((s) => s.deferred);
  const busy = useInstallStore((s) => s.busy);
  const message = useInstallStore((s) => s.message);
  const close = useInstallStore((s) => s.closeGuide);
  const [device, setDevice] = useState<InstallPlatform>(platform);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open && !busy && message)
      ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [open, busy, message]);
  useEffect(() => {
    if (
      !shouldOfferInstallGuide(
        platform,
        installed,
        blocked,
        open,
        hasSeenInstallGuide(),
      )
    )
      return;
    const timer = setTimeout(
      () => useInstallStore.getState().openGuide(),
      1500,
    );
    return () => clearTimeout(timer);
  }, [blocked, installed, platform, open]);
  useEffect(() => {
    if (open) setDevice(platform);
  }, [open, platform]);
  useEffect(() => {
    if (!open || blocked || installed) return;
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key !== "Tab") return;
      const buttons = ref.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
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
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [open, blocked, installed, close]);
  if (!open || blocked || installed) return null;
  const canPrompt =
    Boolean(deferred) && device === platform && device !== "ios";
  return (
    <div className="sheet-backdrop" onClick={close}>
      <section
        className="design-sheet install-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        ref={ref}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="sheet-head">
          <span className="eyebrow">سیخوڕ لە مۆبایلەکەت</span>
          <CloseButton onClick={close} />
        </header>
        <div className="install-content">
          <img
            className="install-app-icon"
            src="/sixur-192.png"
            width="72"
            height="72"
            alt=""
          />
          <h2 id="install-title">دامەزراندنی سیخوڕ</h2>
          <p className="install-intro">
            یەک کرتە لە شاشەی سەرەکی. یاری بەبێ ئینتەرنێت.
          </p>
          <div
            className="settings-segments install-devices"
            role="group"
            aria-label="جۆری ئامێر"
          >
            <button
              aria-pressed={device === "android"}
              onClick={() => setDevice("android")}
            >
              Android
            </button>
            <button
              aria-pressed={device === "ios"}
              onClick={() => setDevice("ios")}
            >
              iPhone / iPad
            </button>
            {platform === "desktop" && (
              <button
                aria-pressed={device === "desktop"}
                onClick={() => setDevice("desktop")}
              >
                کۆمپیوتەر
              </button>
            )}
          </div>
          {device === "ios" ? (
            <ol className="install-steps">
              <li>
                <span>١</span>
                <p>
                  لە <b lang="en">Safari</b>، دوگمەی <b lang="en">Share</b>{" "}
                  بکەوە.
                </p>
              </li>
              <li>
                <span>٢</span>
                <p>
                  <b lang="en">Add to Home Screen</b> هەڵبژێرە.
                </p>
              </li>
              <li>
                <span>٣</span>
                <p>
                  ئەگەر <b lang="en">Open as Web App</b> هەبوو، چالاکی بکە؛
                  پاشان <b lang="en">Add</b> بکە.
                </p>
              </li>
            </ol>
          ) : (
            <ol className="install-steps">
              <li>
                <span>١</span>
                <p>
                  لە{" "}
                  <b lang="en">
                    {device === "android" ? "Chrome" : "Chrome / Edge"}
                  </b>
                  ، مێنیوی <b>⋮</b> بکەوە.
                </p>
              </li>
              <li>
                <span>٢</span>
                <p>
                  <b lang="en">Install app</b> یان{" "}
                  <b lang="en">Add to Home screen</b> هەڵبژێرە.
                </p>
              </li>
              <li>
                <span>٣</span>
                <p>دامەزراندنەکە پشتڕاست بکەوە.</p>
              </li>
            </ol>
          )}
          {canPrompt && (
            <PrimaryButton
              disabled={busy}
              onClick={() => void useInstallStore.getState().install()}
            >
              دامەزراندنی ئەپ
            </PrimaryButton>
          )}
          {busy && (
            <p className="install-status" role="status">
              چاوەڕوانی وێبگەڕەکە بکە…
            </p>
          )}
          {message && (
            <p className="install-status" role="status">
              {message}
            </p>
          )}
          <button className="secondary-action" onClick={close}>
            {canPrompt ? "ئێستا نا" : "باشە، تێگەیشتم"}
          </button>
          <p className="install-footnote">دواتریش لە ڕێکخستنەکان بەردەستە.</p>
        </div>
      </section>
    </div>
  );
}
