import type { WordItem } from "../types";

// Ignore case, punctuation, spacing and common Arabic/Kurdish glyph variants.
export function normalizeGuess(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ە")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
export function isCorrectSpyGuess(guess: string, word: WordItem): boolean {
  const normalized = normalizeGuess(guess);
  if (!normalized) return false;
  const answers = typeof word === "string" ? [word] : [word.ku, word.en];
  return answers.some((answer) => normalizeGuess(answer) === normalized);
}
