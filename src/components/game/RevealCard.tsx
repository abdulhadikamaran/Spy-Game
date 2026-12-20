import React, { useEffect, useRef, useState } from "react";
import { useGameStore } from "../../store/gameStore";
import { BackNav, PrimaryButton, SpyArt, ku } from "../ui/Design";
import { bindRolePrivacyEvents } from "../../lib/rolePrivacy";
export const RevealCard: React.FC = () => {
  const players = useGameStore((s) => s.players),
    index = useGameStore((s) => s.currentPlayerIndex),
    word = useGameStore((s) => s.currentWord);
  const next = useGameStore((s) => s.nextPlayer),
    home = useGameStore((s) => s.resetToLobby);
  const player = players[index];
  const [canHide, setCanHide] = useState(false);
  const buzzedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!player) {
      home();
    }
  }, [player, home]);
  const playerId = player?.id;
  useEffect(() => {
    if (!playerId) return;
    const conceal = () => {
      useGameStore.getState().hidePrivateRole();
    };
    return bindRolePrivacyEvents(conceal);
  }, [playerId]);
  useEffect(() => {
    if (!playerId) return;
    if (buzzedFor.current !== playerId) {
      navigator.vibrate?.(40);
      buzzedFor.current = playerId;
    }
    setCanHide(false);
    const timer = window.setTimeout(() => setCanHide(true), 400);
    return () => window.clearTimeout(timer);
  }, [playerId]);
  if (!player) return null;
  return (
    <div className="design-app">
      <div
        className={`private-screen reveal-screen ${player.isImposter ? "is-spy" : "is-civilian"}`}
      >
        <BackNav
          onBack={home}
          label="سەرەتا"
          end={
            <span className="nav-caption">
              {player.name}
              <span className="caption-separator" />
              {ku(index + 1)}/{ku(players.length)}
            </span>
          }
        />
        <main className="reveal-content">
          {player.isImposter ? (
            <>
              <div className="role-title">
                <h1>سیخوڕیت.</h1>
              </div>
              <div className="reveal-spy-art">
                <SpyArt />
              </div>
              <p className="role-instruction">وشەکە بدۆزەرەوە.</p>
            </>
          ) : (
            <div className="secret-word">
              <img
                className="secret-envelope"
                src="/art/secret-envelope.webp"
                decoding="async"
                alt=""
              />
              <span className="word-overline">وشەکەت</span>
              <h1>{typeof word === "string" ? word : word?.ku}</h1>
              {typeof word !== "string" && (
                <p lang="en" dir="ltr">
                  {word?.en}
                </p>
              )}
              <p className="secret-reminder">بە کەس مەڵێ.</p>
            </div>
          )}
        </main>
        <footer className="screen-footer">
          <PrimaryButton disabled={!canHide} onClick={next}>بیشارەوە</PrimaryButton>
        </footer>
      </div>
    </div>
  );
};
