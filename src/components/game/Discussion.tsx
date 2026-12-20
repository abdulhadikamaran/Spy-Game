import React, { useCallback, useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { BackNav, PrimaryButton, SpyArt } from "../ui/Design";
import { RevealConfirmation } from "../ui/RevealConfirmation";

export const Discussion: React.FC = () => {
  const home = useGameStore((s) => s.resetToLobby);
  const revealResults = useGameStore((s) => s.revealResults);
  const startingPlayer = useGameStore((s) =>
    s.startingPlayerIndex === null ? null : s.players[s.startingPlayerIndex],
  );
  const [confirm, setConfirm] = useState(false);
  const cancel = useCallback(() => setConfirm(false), []);
  return (
    <div className="design-app">
      <div className="discussion-simple">
        <BackNav onBack={home} label="سەرەتا" />
        <main>
          <h1>کێ سیخوڕە؟</h1>
          <div className="discussion-simple-art"><SpyArt monument /></div>
          {startingPlayer && (
            <div className="discussion-starter">
              <span>دەستپێکەری گفتوگۆ</span>
              <strong dir="auto">{startingPlayer.name}</strong>
            </div>
          )}
        </main>
        <footer className="screen-footer">
          <PrimaryButton onClick={() => setConfirm(true)}>ئاشکراکردن</PrimaryButton>
        </footer>
      </div>
      {confirm && <RevealConfirmation onCancel={cancel} onConfirm={revealResults} />}
    </div>
  );
};
