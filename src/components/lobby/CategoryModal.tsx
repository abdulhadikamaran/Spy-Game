import React, { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "../../data/wordPacks";
import { useGameStore } from "../../store/gameStore";
import { Check, CustomIcon, categoryIcon, Plus, X } from "../ui/CustomIcon";
import { CloseButton, PrimaryButton, ku } from "../ui/Design";
interface Props {
  isOpen: boolean;
  onClose: () => void;
  selectedIds: string[];
  onToggle: (id: string) => void;
}
export const CategoryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  selectedIds,
  onToggle,
}) => {
  const settings = useGameStore((s) => s.settings),
    set = useGameStore((s) => s.setSettings),
    modifications = useGameStore((s) => s.packModifications);
  const addWord = useGameStore((s) => s.addCustomWord),
    removeWord = useGameStore((s) => s.removeCustomWord);
  const [word, setWord] = useState("");
  const allSelected = CATEGORIES.every((c) => selectedIds.includes(c.id));
  const ref = useRef<HTMLElement>(null),
    custom = settings.wordSource === "CUSTOM";
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement,
      overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const nodes = ref.current?.querySelectorAll<HTMLElement>(
          "button:not(:disabled),input",
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  return (
    <div className="sheet-backdrop room-sheet-backdrop" onClick={onClose}>
      <section
        className="design-sheet category-sheet room-category-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="هەڵبژاردنی بابەت"
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="sheet-head">
          <h2>بابەتی یاری</h2>
          <CloseButton onClick={onClose} />
        </header>
        <div className="room-source-tabs">
          <button
            aria-pressed={!custom}
            onClick={() => set({ wordSource: "SYSTEM" })}
          >
            بابەتەکان
          </button>
          <button
            aria-pressed={custom}
            onClick={() => set({ wordSource: "CUSTOM" })}
          >
            وشەی خۆت
          </button>
        </div>
        {!custom && (
          <div className="category-toolbar">
            <span>
              {ku(selectedIds.length)} / {ku(CATEGORIES.length)}
            </span>
            <button
              onClick={() =>
                set({
                  categoryIds: allSelected ? [] : CATEGORIES.map((c) => c.id),
                })
              }
            >
              {allSelected ? "هەمووی لاببە" : "هەمووی هەڵبژێرە"}
            </button>
          </div>
        )}
        {custom ? (
          <div className="room-custom-content">
            <form
              className="room-name-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  word.trim() &&
                  !settings.customWords.includes(word.trim())
                ) {
                  addWord(word.trim());
                  setWord("");
                }
              }}
            >
              <input
                aria-label="وشەی تایبەت"
                placeholder="وشە زیاد بکە..."
                value={word}
                onChange={(e) => setWord(e.target.value)}
              />
              <button disabled={!word.trim()} aria-label="زیادکردنی وشە">
                <Plus size={21} />
              </button>
            </form>
            <div className="room-custom-words">
              {settings.customWords.map((w) => (
                <span key={w}>
                  {w}
                  <button
                    aria-label={`سڕینەوەی ${w}`}
                    onClick={() => removeWord(w)}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
            {settings.customWords.length < 2 && (
              <p className="field-note">لانی کەم ٢ وشە زیاد بکە.</p>
            )}
          </div>
        ) : (
          <div className="category-list">
            {CATEGORIES.map((c) => (
              <div
                key={c.id}
                className={`category-option ${selectedIds.includes(c.id) ? "selected" : ""}`}
              >
                <button
                  className="category-select"
                  aria-pressed={selectedIds.includes(c.id)}
                  onClick={() => onToggle(c.id)}
                >
                  <span className="category-glyph">
                    <CustomIcon
                      name={categoryIcon[c.id] || "cards"}
                      size={28}
                    />
                  </span>
                  <span>
                    <strong>{c.name.split("(")[0]}</strong>
                    <small>
                      {ku((modifications[c.id] || c.items).length)} وشە
                    </small>
                  </span>
                  <span className="selection-box">
                    {selectedIds.includes(c.id) && <Check size={14} />}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
        <footer className="sheet-footer">
          <PrimaryButton onClick={onClose}>
            تەواو ·{" "}
            {ku(custom ? settings.customWords.length : selectedIds.length)}{" "}
            {custom ? "وشە" : "بابەت"}
          </PrimaryButton>
        </footer>
      </section>
    </div>
  );
};
