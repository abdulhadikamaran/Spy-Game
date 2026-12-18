import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "./CustomIcon";
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
export const InstallPrompt: React.FC = () => {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone;
    if (standalone) return;
    const lastDismissed = Number(localStorage.getItem("pwa-install-dismissed"));
    if (lastDismissed && Date.now() - lastDismissed < 7 * 24 * 60 * 60 * 1000)
      return;
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    const timer = /iPad|iPhone|iPod/.test(navigator.userAgent)
      ? setTimeout(() => setIos(true), 3000)
      : undefined;
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", beforeInstall);
    };
  }, []);
  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem("pwa-install-dismissed", String(Date.now()));
  };
  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    setPrompt(null);
    if (choice.outcome === "accepted") setDismissed(true);
  };
  return (
    <AnimatePresence>
      {!dismissed && (ios || prompt) && (
        <motion.aside
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 15 }}
          className="install-banner"
          aria-label="دامەزراندنی ئەپ"
        >
          <button
            className="install-close"
            onClick={dismiss}
            aria-label="داخستنی پێشنیاری دامەزراندن"
          >
            <X size={15} />
          </button>
          <strong>سیخوڕ هەمیشە لەگەڵت بێت.</strong>
          {ios ? (
            <p>لە Safari، Share بکە و Add to Home Screen هەڵبژێرە.</p>
          ) : (
            <>
              <p>بۆ دەستگەیشتنی ئاسان، ئەپەکە دامەزرێنە.</p>
              <button className="install-action" onClick={install}>
                دامەزراندنی ئەپ
              </button>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
export default InstallPrompt;
