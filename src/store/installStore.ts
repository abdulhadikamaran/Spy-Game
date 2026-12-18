import { create } from "zustand";

export interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
export type InstallPlatform = "android" | "ios" | "desktop";
export const INSTALL_GUIDE_KEY = "sixur-install-guide-seen-v1";
export function shouldOfferInstallGuide(
  platform: InstallPlatform,
  installed: boolean,
  blocked: boolean,
  open: boolean,
  seen: boolean,
): boolean {
  return platform !== "desktop" && !installed && !blocked && !open && !seen;
}
export function detectInstallPlatform(
  userAgent: string,
  platform: string,
  touchPoints: number,
): InstallPlatform {
  if (
    /iPad|iPhone|iPod/i.test(userAgent) ||
    (platform === "MacIntel" && touchPoints > 1)
  )
    return "ios";
  return /Android/i.test(userAgent) ? "android" : "desktop";
}
export function hasSeenInstallGuide(): boolean {
  try {
    return localStorage.getItem(INSTALL_GUIDE_KEY) === "true";
  } catch {
    return false;
  }
}
function markGuideSeen() {
  try {
    localStorage.setItem(INSTALL_GUIDE_KEY, "true");
  } catch {
    /* Help still works without storage. */
  }
}
interface InstallState {
  platform: InstallPlatform;
  installed: boolean;
  guideOpen: boolean;
  deferred: InstallEvent | null;
  busy: boolean;
  message: string;
  openGuide: () => void;
  closeGuide: () => void;
  markInstalled: () => void;
  install: () => Promise<void>;
}
export const useInstallStore = create<InstallState>((set, get) => ({
  platform: "desktop",
  installed: false,
  guideOpen: false,
  deferred: null,
  busy: false,
  message: "",
  openGuide: () => {
    if (!get().installed) {
      markGuideSeen();
      set({ guideOpen: true, message: "" });
    }
  },
  closeGuide: () => {
    markGuideSeen();
    set({ guideOpen: false });
  },
  markInstalled: () => {
    markGuideSeen();
    set({ installed: true, guideOpen: false, deferred: null, busy: false });
  },
  install: async () => {
    const event = get().deferred;
    if (!event || get().busy || get().installed) return;
    set({ deferred: null, busy: true, message: "" });
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") set({ guideOpen: false });
      else set({ message: "دەتوانیت دواتر لە ڕێکخستنەکان دامەزرێنیت." });
    } catch {
      set({ message: "لە مێنیوی وێبگەڕەکەوە ئەم هەنگاوانە جێبەجێ بکە." });
    } finally {
      set({ busy: false });
    }
  },
}));
