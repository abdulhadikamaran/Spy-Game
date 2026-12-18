import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "../../store/gameStore";
import { Plus, X } from "../ui/CustomIcon";
import { ku } from "../ui/Design";
import { usePreferences } from "../../store/preferencesStore";

export const LobbyPlayers: React.FC = () => {
  const players = useGameStore((s) => s.players),
    add = useGameStore((s) => s.addPlayer),
    remove = useGameStore((s) => s.removePlayer),
    removeRecent = useGameStore((s) => s.removeRecentPlayer),
    clearRecent = useGameStore((s) => s.clearRecentPlayers);
  const [name, setName] = useState("");
  const recent = useGameStore((s) => s.recentPlayers);
  const inputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState("");
  const [editingRecent, setEditingRecent] = useState(false);

  const quickNames = recent.filter(
    (saved) =>
      !players.some(
        (player) =>
          player.name.toLocaleLowerCase() === saved.toLocaleLowerCase(),
      ),
  );

  useEffect(() => {
    if (editingRecent && quickNames.length === 0) {
      setEditingRecent(false);
    }
  }, [editingRecent, quickNames.length]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => {
      setFeedback("");
    }, 8000);
    return () => clearTimeout(timer);
  }, [feedback]);
  const listRef = useRef<HTMLDivElement>(null);
  const previousCount = useRef(players.length);
  const systemReducedMotion = useReducedMotion();
  const motionPreference = usePreferences((s) => s.motion);
  const reduceMotion = systemReducedMotion || motionPreference === "reduced";
  useEffect(() => {
    if (players.length > previousCount.current) {
      const list = listRef.current;
      list?.scrollTo({
        top: list.scrollHeight,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
    previousCount.current = players.length;
  }, [players.length, reduceMotion]);
  return (
    <section className="room-players" aria-labelledby="room-players-title">
      <div className="room-section-label">
        <h2 id="room-players-title">یاریزانەکان</h2>
        <span aria-live="polite">{ku(players.length)}</span>
      </div>
      <form
        className="room-name-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            if (
              players.some(
                (p) =>
                  p.name.toLocaleLowerCase() ===
                  name.trim().toLocaleLowerCase(),
              )
            ) {
              setFeedback("ئەم ناوە پێشتر زیاد کراوە");
              inputRef.current?.focus();
              return;
            }
            add(name.trim());
            setName("");
            inputRef.current?.focus();
          }
        }}
      >
        <input
          ref={inputRef}
          aria-label="ناوی یاریزان"
          placeholder="ناو زیاد بکە..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={80}
        />
        <button
          onPointerDown={(event) => event.preventDefault()}
          disabled={!name.trim()}
          aria-label="زیادکردنی یاریزان"
        >
          <Plus size={22} strokeWidth={2.2} />
        </button>
      </form>
      {quickNames.length > 0 && (
        <div className="quick-player-section">
          <div className="quick-player-header">
            <span>یاریزانانی پێشوو</span>
            <div className="quick-player-actions">
              {editingRecent && (
                <button
                  type="button"
                  className="quick-player-clear"
                  onClick={() => {
                    clearRecent();
                    setEditingRecent(false);
                  }}
                >
                  پاککردنەوە
                </button>
              )}
              <button
                type="button"
                aria-pressed={editingRecent}
                onClick={() => setEditingRecent((prev) => !prev)}
              >
                {editingRecent ? "تەواو" : "دەستکاری"}
              </button>
            </div>
          </div>
          <div
            className="quick-player-add"
            role="group"
            aria-label="یاریزانانی پێشوو"
          >
            {quickNames.map((saved) => (
              <button
                key={saved}
                type="button"
                className={editingRecent ? "is-removing" : undefined}
                aria-label={
                  editingRecent
                    ? `سڕینەوەی ${saved} لە پێشووەکان`
                    : `زیادکردنی ${saved}`
                }
                title={saved}
                onClick={() =>
                  editingRecent ? removeRecent(saved) : add(saved)
                }
              >
                {!editingRecent && <Plus size={13} />}
                <span>{saved}</span>
                {editingRecent && <X size={12} />}
              </button>
            ))}
          </div>
        </div>
      )}
      <div
        className="room-player-list"
        ref={listRef}
        role="list"
        aria-label="یاریزانەکان"
        tabIndex={players.length > 6 ? 0 : undefined}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {players.map((p) => (
            <motion.div
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              role="listitem"
              className="room-player"
              key={p.id}
            >
              <span className="room-player-name" title={p.name}>
                {p.name}
              </span>
              <button
                aria-label={`سڕینەوەی ${p.name}`}
                onClick={() => {
                  setFeedback("");
                  remove(p.id);
                }}
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {feedback && (
        <div className="player-undo-toast" role="status">
          <span>{feedback}</span>
        </div>
      )}
    </section>
  );
};
