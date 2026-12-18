import React from "react";
import { BackNav, PrimaryButton, SpyArt } from "../ui/Design";
import { useGameStore } from "../../store/gameStore";
export const Result: React.FC = () => {
  const players = useGameStore((s) => s.players),
    word = useGameStore((s) => s.currentWord);
  const home = useGameStore((s) => s.resetToLobby),
    restart = useGameStore((s) => s.restartSameSettings);
  const guess = useGameStore((s) => s.spyGuess);
  const guessCorrect = useGameStore((s) => s.spyGuessCorrect);
  return (
    <div className="design-app">
      <div className="result-screen result-visible">
        <BackNav onBack={home} label="سەرەتا" />
        <main className="result-content">
          <div className="result-art">
            <SpyArt monument />
          </div>
          <div className="result-truth">
            <span className="word-overline">سیخوڕ</span>
            <h1>
              {players
                .filter((p) => p.isImposter)
                .map((p) => p.name)
                .join("، ")}
            </h1>
            <div className="result-secret">
              <span>وشەکە</span>
              <strong>{typeof word === "string" ? word : word?.ku}</strong>
              {typeof word !== "string" && (
                <small dir="ltr" lang="en">
                  {word?.en}
                </small>
              )}
            </div>
            {guess !== null && (
              <div className="spy-guess-result" role="status">
                <strong>
                  {guessCorrect ? "سیخوڕەکان بردیانەوە" : "گومانەکە هەڵە بوو"}
                </strong>
                <span>
                  گومانی سیخوڕ: <b dir="auto">{guess}</b>
                </span>
              </div>
            )}
          </div>
        </main>
        <footer className="screen-footer">
          <PrimaryButton onClick={restart}>یەک دەوری تر</PrimaryButton>
          <button className="secondary-action" onClick={home}>
            گۆڕینی یاریزان یان بابەت
          </button>
        </footer>
      </div>
    </div>
  );
};
