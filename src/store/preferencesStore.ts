import { create } from "zustand";
import { persist } from "zustand/middleware";

export const themes = [
  {
    id: "current",
    name: "Current Frost",
    caption: "شوشەی تاریک",
    colors: ["#20232e", "#747c9b", "#e0e3ed"],
  },
  {
    id: "amoled",
    name: "AMOLED Smoke",
    caption: "ڕەشی قووڵ",
    colors: ["#000", "#222", "#fff"],
  },
  {
    id: "silver",
    name: "Silver Frost",
    caption: "شوشەی زیوی",
    colors: ["#171e27", "#738d9f", "#e9f6ff"],
  },
  {
    id: "obsidian",
    name: "Warm Obsidian",
    caption: "تۆنی گەرم",
    colors: ["#100d0b", "#6b5040", "#e5d4bb"],
  },
] as const;
export type Theme = (typeof themes)[number]["id"];
interface Preferences {
  theme: Theme;
  effects: "full" | "reduced";
  motion: "system" | "reduced";
  discussionHintDismissed: boolean;
  dismissDiscussionHint: () => void;
  setTheme: (theme: Theme) => void;
  setEffects: (effects: Preferences["effects"]) => void;
  setMotion: (motion: Preferences["motion"]) => void;
}
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      theme: "obsidian",
      effects: "full",
      motion: "system",
      discussionHintDismissed: false,
      dismissDiscussionHint: () => set({ discussionHintDismissed: true }),
      setTheme: (theme) => {
        set({ theme });
        // Retire the old preview links once the user makes a saved choice.
        const url = new URL(window.location.href);
        url.searchParams.delete("look");
        window.history.replaceState(null, "", url);
      },
      setEffects: (effects) => set({ effects }),
      setMotion: (motion) => set({ motion }),
    }),
    {
      name: "sixur-preferences-v1",
      partialize: ({ theme, effects, motion, discussionHintDismissed }) => ({
        theme,
        effects,
        motion,
        discussionHintDismissed,
      }),
      merge: (saved, current) => {
        const value = saved as Partial<Preferences> | undefined;
        return {
          ...current,
          theme: themes.some((theme) => theme.id === value?.theme)
            ? value!.theme
            : "obsidian",
          effects: value?.effects === "reduced" ? "reduced" : "full",
          motion: value?.motion === "reduced" ? "reduced" : "system",
          discussionHintDismissed: value?.discussionHintDismissed === true,
        };
      },
    },
  ),
);
