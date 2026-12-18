import { create } from "zustand";
import { persist } from "zustand/middleware";
import { GamePhase, Player, WordItem, GameSettings, WordSource } from "../types";
import { CATEGORIES } from "../data/wordPacks";
import { isCorrectSpyGuess } from "../lib/spyGuess";

const VALID_WORD_SOURCES: readonly WordSource[] = ["SYSTEM", "CUSTOM", "MIXED"];

function generatePlayerId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isWordItem(value: unknown): value is WordItem {
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.en === "string" && typeof item.ku === "string";
}

function isPlayer(value: unknown): value is Player {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    p.id.length > 0 &&
    typeof p.name === "string" &&
    p.name.trim().length > 0 &&
    typeof p.isImposter === "boolean"
  );
}

function sanitizeStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function sanitizeUsedWords(value: unknown): Record<string, string[]> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, string[]> = {};
  for (const [key, list] of Object.entries(value)) {
    if (Array.isArray(list)) {
      result[key] = Array.from(new Set(sanitizeStringArray(list)));
    }
  }
  return result;
}

function sanitizePackModifications(value: unknown): Record<string, WordItem[]> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, WordItem[]> = {};
  for (const [key, list] of Object.entries(value)) {
    if (Array.isArray(list)) {
      result[key] = list.filter(isWordItem);
    }
  }
  return result;
}

function dedupeNamesCaseInsensitive(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of names) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

interface GameState {
  // Ephemeral State (Resets on reload)
  phase: GamePhase;
  currentWord: WordItem | null;
  currentPlayerIndex: number;
  startingPlayerIndex: number | null;
  roleHiddenForPrivacy: boolean;
  roundSpyGuessEnabled: boolean;
  spyGuess: string | null;
  spyGuessCorrect: boolean | null;

  // Persisted State
  players: Player[];
  settings: GameSettings;
  usedWords: Record<string, string[]>;
  packModifications: Record<string, WordItem[]>;
  recentPlayers: string[];

  // Actions
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  restorePlayer: (player: Player, index: number) => void;
  setSettings: (settings: Partial<GameSettings>) => void;
  addCustomWord: (word: string) => void;
  removeCustomWord: (word: string) => void;
  updatePack: (categoryId: string, words: WordItem[]) => void;
  resetPack: (categoryId: string) => void;
  startGame: () => void;
  revealCurrentRole: () => void;
  nextPlayer: () => void;
  hidePrivateRole: () => void;
  revealResults: () => void;
  finishWithSpyGuess: (guess: string) => void;
  resetToLobby: () => void;
  restartSameSettings: () => void;
  clearRecentPlayers: () => void;
  removeRecentPlayer: (name: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Defaults
      phase: GamePhase.LOBBY,
      players: [],
      currentWord: null,
      currentPlayerIndex: 0,
      startingPlayerIndex: null,
      roleHiddenForPrivacy: false,
      roundSpyGuessEnabled: false,
      spyGuess: null,
      spyGuessCorrect: null,
      recentPlayers: [],
      settings: {
        categoryIds: ["general"],
        wordSource: "SYSTEM",
        customWords: [],
        spiesCount: 1,
        spyGuessEnabled: false,
      },
      usedWords: {},
      packModifications: {},

      addPlayer: (name) =>
        set((state) =>
          !name.trim() ||
          state.players.some(
            (p) =>
              p.name.toLocaleLowerCase() === name.trim().toLocaleLowerCase(),
          )
            ? {}
            : {
                players: [
                  ...state.players,
                  {
                    id: generatePlayerId(),
                    name: name.trim(),
                    isImposter: false,
                  },
                ],
              },
        ),

      removePlayer: (id) =>
        set((state) => ({
          players: state.players.filter((p) => p.id !== id),
        })),

      restorePlayer: (player, index) =>
        set((state) => {
          if (
            state.phase !== GamePhase.LOBBY ||
            state.players.some(
              (p) =>
                p.id === player.id ||
                p.name.toLocaleLowerCase() === player.name.toLocaleLowerCase(),
            )
          )
            return {};
          const players = [...state.players];
          players.splice(Math.min(index, players.length), 0, player);
          return { players };
        }),

      setSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      addCustomWord: (word) =>
        set((state) => {
          const trimmed = word.trim();
          if (
            !trimmed ||
            state.settings.customWords.some(
              (w) => w.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
            )
          ) {
            return {};
          }
          return {
            settings: {
              ...state.settings,
              customWords: [...state.settings.customWords, trimmed],
            },
          };
        }),

      removeCustomWord: (word) =>
        set((state) => ({
          settings: {
            ...state.settings,
            customWords: state.settings.customWords.filter((w) => w !== word),
          },
        })),

      updatePack: (categoryId, words) =>
        set((state) => ({
          packModifications: {
            ...state.packModifications,
            [categoryId]: words,
          },
        })),

      resetPack: (categoryId) =>
        set((state) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [categoryId]: _, ...rest } = state.packModifications;
          return { packModifications: rest };
        }),

      startGame: () => {
        const state = get();
        const { players, settings, usedWords, packModifications } = state;

        if (players.length < 3) return;

        // 1. Update Recent Players (Persistence Logic)
        const currentNames = players.map((p) => p.name);
        const existingRecents = state.recentPlayers;
        // Merge, dedupe case-insensitively, and keep top 15
        const newRecents = dedupeNamesCaseInsensitive([
          ...currentNames,
          ...existingRecents,
        ]).slice(0, 15);

        // 2. Pick Imposters
        const totalPlayers = players.length;
        const requestedSpies = Math.max(
          1,
          Math.floor(Number(settings.spiesCount) || 1),
        );

        let actualSpies = 1;
        if (totalPlayers < 5) actualSpies = 1;
        else if (totalPlayers < 7) actualSpies = Math.min(requestedSpies, 2);
        else actualSpies = Math.min(requestedSpies, 3);

        const imposterIndices = new Set<number>();
        while (imposterIndices.size < actualSpies) {
          imposterIndices.add(Math.floor(Math.random() * totalPlayers));
        }

        const newPlayers = players.map((p, idx) => ({
          ...p,
          isImposter: imposterIndices.has(idx),
        }));

        // 3. Select Word Logic
        let selectedWord: WordItem;

        const source = settings.wordSource;
        const useSystem = source === "SYSTEM" || source === "MIXED";
        const useCustom = source === "CUSTOM" || source === "MIXED";

        type Candidate = { item: WordItem; categoryId: string; exhausted: boolean };
        let pool: Candidate[] = [];

        // System Words
        if (useSystem) {
          const targetCategories = CATEGORIES.filter((c) =>
            settings.categoryIds.includes(c.id),
          );

          if (targetCategories.length === 0 && source === "SYSTEM") {
            targetCategories.push(
              CATEGORIES.find((c) => c.id === "general") || CATEGORIES[0],
            );
          }

          targetCategories.forEach((cat) => {
            // Use modified pack if available, otherwise default
            const activeItems = packModifications[cat.id] || cat.items;

            const history = usedWords[cat.id] || [];
            const available = activeItems.filter((item) => {
              const key = typeof item === "string" ? item : item.en;
              return !history.includes(key);
            });

            const exhausted = available.length === 0;
            const itemsToAdd = exhausted ? activeItems : available;

            itemsToAdd.forEach((item) => {
              pool.push({ item, categoryId: cat.id, exhausted });
            });
          });
        }

        // Custom Words
        if (useCustom && settings.customWords.length > 0) {
          settings.customWords.forEach((w) => {
            pool.push({ item: w, categoryId: "custom", exhausted: false });
          });
        }

        if (pool.length === 0) return;

        const rand = Math.floor(Math.random() * pool.length);
        const candidate = pool[rand];

        selectedWord = candidate.item;
        const catId = candidate.categoryId;

        let nextUsedWords = usedWords;
        if (catId !== "custom") {
          const key =
            typeof selectedWord === "string" ? selectedWord : selectedWord.en;
          const currentCatHistory = candidate.exhausted
            ? []
            : usedWords[catId] || [];
          const newHistory = currentCatHistory.includes(key)
            ? currentCatHistory
            : [...currentCatHistory, key];
          nextUsedWords = { ...usedWords, [catId]: newHistory };
        }

        set({
          phase: GamePhase.HANDOVER,
          players: newPlayers,
          currentWord: selectedWord,
          currentPlayerIndex: 0,
          startingPlayerIndex: Math.floor(Math.random() * totalPlayers),
          roleHiddenForPrivacy: false,
          roundSpyGuessEnabled: Boolean(settings.spyGuessEnabled),
          spyGuess: null,
          spyGuessCorrect: null,
          recentPlayers: newRecents,
          usedWords: nextUsedWords,
        });
      },

      revealCurrentRole: () => {
        if (get().phase === GamePhase.HANDOVER) {
          set({ phase: GamePhase.REVEAL, roleHiddenForPrivacy: false });
        }
      },

      nextPlayer: () => {
        const { currentPlayerIndex, players } = get();
        if (currentPlayerIndex < players.length - 1) {
          set({
            phase: GamePhase.HANDOVER,
            currentPlayerIndex: currentPlayerIndex + 1,
          });
        } else {
          set({ phase: GamePhase.PLAYING });
        }
      },

      hidePrivateRole: () => {
        if (get().phase === GamePhase.REVEAL)
          set({ phase: GamePhase.HANDOVER, roleHiddenForPrivacy: true });
      },

      revealResults: () => {
        if (get().phase === GamePhase.PLAYING) {
          set({ phase: GamePhase.RESULT });
        }
      },

      finishWithSpyGuess: (guess) => {
        const state = get();
        const value = guess.trim();
        if (
          state.phase !== GamePhase.PLAYING ||
          !state.roundSpyGuessEnabled ||
          state.spyGuess !== null ||
          !state.currentWord ||
          !value
        )
          return;
        set({
          spyGuess: value,
          spyGuessCorrect: isCorrectSpyGuess(value, state.currentWord),
          phase: GamePhase.RESULT,
        });
      },

      resetToLobby: () =>
        set((state) => ({
          phase: GamePhase.LOBBY,
          players: state.players.map((p) =>
            p.isImposter ? { ...p, isImposter: false } : p,
          ),
          currentWord: null,
          currentPlayerIndex: 0,
          startingPlayerIndex: null,
          roleHiddenForPrivacy: false,
          roundSpyGuessEnabled: false,
          spyGuess: null,
          spyGuessCorrect: null,
        })),

      restartSameSettings: () => {
        get().startGame();
      },

      clearRecentPlayers: () => set({ recentPlayers: [] }),

      removeRecentPlayer: (name) =>
        set((state) => ({
          recentPlayers: state.recentPlayers.filter((p) => p !== name),
        })),
    }),
    {
      name: "aeub-game-storage-v1", // New key to invalidate old storage
      merge: (saved, current) => {
        const persisted =
          typeof saved === "object" && saved !== null
            ? (saved as Record<string, unknown>)
            : {};
        const savedSettings =
          typeof persisted.settings === "object" &&
          persisted.settings !== null &&
          !Array.isArray(persisted.settings)
            ? (persisted.settings as Record<string, unknown>)
            : {};
        const validCategoryIds = new Set(CATEGORIES.map((c) => c.id));
        const categoryIds = Array.isArray(savedSettings.categoryIds)
          ? sanitizeStringArray(savedSettings.categoryIds).filter((id) =>
              validCategoryIds.has(id),
            )
          : current.settings.categoryIds;
        const wordSource = VALID_WORD_SOURCES.includes(
          savedSettings.wordSource as WordSource,
        )
          ? (savedSettings.wordSource as WordSource)
          : current.settings.wordSource;
        const rawSpies = Number(savedSettings.spiesCount);
        const spiesCount =
          Number.isFinite(rawSpies) && rawSpies >= 1
            ? Math.min(3, Math.floor(rawSpies))
            : current.settings.spiesCount;
        const players = Array.isArray(persisted.players)
          ? persisted.players
              .filter(isPlayer)
              .map((p) => ({ ...p, name: p.name.trim(), isImposter: false }))
          : current.players;
        return {
          ...current,
          players,
          settings: {
            categoryIds,
            wordSource,
            customWords: dedupeNamesCaseInsensitive(
              sanitizeStringArray(savedSettings.customWords),
            ),
            spiesCount,
            spyGuessEnabled: Boolean(savedSettings.spyGuessEnabled),
          },
          usedWords: sanitizeUsedWords(persisted.usedWords),
          packModifications: sanitizePackModifications(
            persisted.packModifications,
          ),
          recentPlayers: dedupeNamesCaseInsensitive(
            sanitizeStringArray(persisted.recentPlayers),
          ).slice(0, 15),
        };
      },
      partialize: (state) => ({
        // ONLY persist these fields
        players: state.players,
        settings: {
          categoryIds: state.settings.categoryIds,
          wordSource: state.settings.wordSource,
          customWords: state.settings.customWords,
          spiesCount: state.settings.spiesCount,
          spyGuessEnabled: Boolean(state.settings.spyGuessEnabled),
        },
        usedWords: state.usedWords,
        packModifications: state.packModifications,
        recentPlayers: state.recentPlayers,
      }),
    },
  ),
);
