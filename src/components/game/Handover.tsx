import React, { useState } from "react";
import { LockKeyhole } from "../ui/CustomIcon";
import { useGameStore } from "../../store/gameStore";
import { GamePhase } from "../../types";
import { BackNav, PrimaryButton, SpyArt, ku } from "../ui/Design";
export const Handover: React.FC = () => {
  const players = useGameStore((s) => s.players);
  const index = useGameStore((s) => s.currentPlayerIndex);
  const privacyHidden = useGameStore((s) => s.roleHiddenForPrivacy);
  const home = useGameStore((s) => s.resetToLobby);
  const [exiting, setExiting] = useState(false);
  const reveal = () => {
    if (exiting) return;
    setExiting(true);
    navigator.vibrate?.(20);
    useGameStore.setState({
      phase: GamePhase.REVEAL,
      roleHiddenForPrivacy: false,
    });
  };
  return (
    <div className="design-app">
      <div className="private-screen">
        <BackNav
          onBack={home}
          label="سەرەتا"
          end={
            <span className="nav-caption">
              یاریزان {ku(index + 1)} لە {ku(players.length)}
            </span>
          }
        />
        <main className="handover-content">
          <progress
            className="handover-progress"
            max={players.length}
            value={index + 1}
            aria-label={`یاریزان ${ku(index + 1)} لە ${ku(players.length)}`}
          />
          <div className="handover-heading">
            <p className="eyebrow">مۆبایلەکە بدە بە</p>
            <h1>{players[index]?.name}</h1>
          </div>
          <div className="handover-art">
            <SpyArt />
            <span className="art-seal">
              <LockKeyhole size={17} strokeWidth={1.3} />
            </span>
          </div>
          <div className="private-instruction">
            <p>
              {privacyHidden
                ? "ڕۆڵەکەت بۆ پاراستنی نهێنی شاردرایەوە. دووبارە بیکەرەوە."
                : "تەنها خۆت سەیری بکە."}
            </p>
          </div>
        </main>
        <footer className="screen-footer">
          <PrimaryButton disabled={exiting} onClick={reveal}>
            بینینی ڕۆڵەکەم
          </PrimaryButton>
        </footer>
      </div>
    </div>
  );
};
