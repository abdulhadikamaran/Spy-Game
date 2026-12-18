import { create } from "zustand";

export interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
export type InstallPlatform = "android" | "ios" | "desktop";

export function shouldOfferInstallGuide(
  platform: InstallPlatform,
  installed: boolean,
  blocked: boolean,
  open: boolean,
  dismissed: boolean,
  hasDeferred: boolean,
): boolean {
  if (installed || blocked || open || dismissed) return false;
  if (platform === "android") return hasDeferred;
  return platform === "ios";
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

interface InstallState {
  platform: InstallPlatform;
  installed: boolean;
  guideOpen: boolean;
  dismissed: boolean;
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
  dismissed: false,
  deferred: null,
  busy: false,
  message: "",
  openGuide: () => {
    if (!get().installed) {
      set({ guideOpen: true, message: "" });
    }
  },
  closeGuide: () => {
    set({ guideOpen: false, dismissed: true });
  },
  markInstalled: () => {
    set({
      installed: true,
      guideOpen: false,
      dismissed: true,
      deferred: null,
      busy: false,
    });
  },
  install: async () => {
    const event = get().deferred;
    if (!event || get().busy || get().installed) return;
    set({ deferred: null, busy: true, message: "" });
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") {
        set({ guideOpen: false, dismissed: true });
      } else {
        set({ message: "دەتوانیت دواتر لە ڕێکخستنەکان دامەزرێنیت." });
      }
    } catch {
      set({ message: "لە مێنیوی وێبگەڕەکەوە (⋮) بژاردەی Install app هەڵبژێرە." });
    } finally {
      set({ busy: false });
    }
  },
}));
