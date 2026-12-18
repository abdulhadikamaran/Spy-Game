import React, { useCallback, useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { GamePhase } from "../../types";
import { BackNav, PrimaryButton, SpyArt } from "../ui/Design";
import { RevealConfirmation } from "../ui/RevealConfirmation";
import { usePreferences } from "../../store/preferencesStore";
import { X } from "../ui/CustomIcon";
export const Discussion: React.FC = () => {
  const home = useGameStore((s) => s.resetToLobby);
  const startingPlayer = useGameStore((s) =>
    s.startingPlayerIndex === null ? null : s.players[s.startingPlayerIndex],
  );
  const [confirm, setConfirm] = useState(false);
  const cancel = useCallback(() => setConfirm(false), []);
  const hintDismissed = usePreferences((s) => s.discussionHintDismissed);
  const spyGuessEnabled = useGameStore((s) => s.roundSpyGuessEnabled);
  const [guessOpen, setGuessOpen] = useState(false);
  const [guess, setGuess] = useState("");
  const cancelGuess = useCallback(() => setGuessOpen(false), []);
  return (
    <div className="design-app">
      <div className="discussion-simple">
        <BackNav onBack={home} label="سەرەتا" />
        <main>
          <h1>کێ سیخوڕە؟</h1>
          <div className="discussion-simple-art">
            <SpyArt monument />
          </div>
          {startingPlayer && (
            <div className="discussion-starter">
              <span>دەستپێکەری گفتوگۆ</span>
              <strong dir="auto">{startingPlayer.name}</strong>
            </div>
          )}
          {!hintDismissed && (
            <div className="discussion-hint">
              <span>پرسیار بکەن، بەڵام وشەکە مەڵێن.</span>
              <button
                aria-label="داخستنی ئامۆژگاری"
                onClick={() =>
                  usePreferences.getState().dismissDiscussionHint()
                }
              >
                <X size={16} />
              </button>
            </div>
          )}
        </main>
        <footer className="screen-footer">
          <PrimaryButton onClick={() => setConfirm(true)}>
            ئاشکراکردن
          </PrimaryButton>
          {spyGuessEnabled && (
            <button
              className="secondary-action"
              onClick={() => setGuessOpen(true)}
            >
              سیخوڕ: گومانی وشەکە
            </button>
          )}
        </footer>
      </div>
      {confirm && (
        <RevealConfirmation
          onCancel={cancel}
          onConfirm={() => useGameStore.setState({ phase: GamePhase.RESULT })}
        />
      )}
      {guessOpen && (
        <RevealConfirmation
          onCancel={cancelGuess}
          onConfirm={() => useGameStore.getState().finishWithSpyGuess(guess)}
          title="گومانی کۆتایی سیخوڕ"
          description="تیمی سیخوڕ تەنها یەک گومانی هاوبەش هەیە. بە ناردنی، دەورەکە کۆتایی دێت و وشە و ڕۆڵەکان ئاشکرا دەبن."
          confirmLabel="ناردن و ئاشکراکردن"
          confirmDisabled={!guess.trim()}
        >
          <label className="spy-guess-field">
            <span>وشەکە چییە؟</span>
            <input
              aria-label="گومانی سیخوڕ"
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              maxLength={120}
              autoComplete="off"
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.nativeEvent.isComposing &&
                  guess.trim()
                ) {
                  event.preventDefault();
                  useGameStore.getState().finishWithSpyGuess(guess);
                }
              }}
            />
          </label>
        </RevealConfirmation>
      )}
    </div>
  );
};
