import React, { useState } from "react";
import { ArrowRight, Plus, RotateCcw, Trash2 } from "../ui/CustomIcon";
import { useGameStore } from "../../store/gameStore";
import { CATEGORIES } from "../../data/wordPacks";
import { WordItem } from "../../types";
import { ku } from "../ui/Design";

interface Props {
  categoryId: string;
  onBack: () => void;
}
export const PackEditor: React.FC<Props> = ({ categoryId, onBack }) => {
  const modifications = useGameStore((s) => s.packModifications);
  const update = useGameStore((s) => s.updatePack);
  const reset = useGameStore((s) => s.resetPack);
  const category = CATEGORIES.find((c) => c.id === categoryId);
  const [kurdish, setKurdish] = useState("");
  const [english, setEnglish] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  if (!category) return null;
  const items = modifications[categoryId] || category.items;
  const addWord = (event: React.FormEvent) => {
    event.preventDefault();
    if (!kurdish.trim() || (category.isBilingual && !english.trim())) return;
    const item: WordItem = category.isBilingual
      ? { ku: kurdish.trim(), en: english.trim() }
      : kurdish.trim();
    update(categoryId, [item, ...items]);
    setKurdish("");
    setEnglish("");
  };
  return (
    <section className="pack-editor">
      <div className="sheet-head">
        <button
          className="icon-button"
          onClick={onBack}
          aria-label="گەڕانەوە بۆ بابەتەکان"
        >
          <ArrowRight size={17} />
        </button>
        <div>
          <h2>{category.name.split("(")[0]}</h2>
          <p>{ku(items.length)} وشە · دەستکاری بابەت</p>
        </div>
        <button
          className="icon-button"
          disabled={!modifications[categoryId]}
          onClick={() => setConfirmReset(!confirmReset)}
          aria-label="گەڕاندنەوەی بابەت"
        >
          <RotateCcw size={16} />
        </button>
      </div>
      {confirmReset && (
        <div className="reset-confirm" role="alert">
          <p>گۆڕانکارییەکان بسڕێنەوە و وشە سەرەکییەکان بگەڕێنەوە؟</p>
          <div>
            <button
              onClick={() => {
                reset(categoryId);
                setConfirmReset(false);
              }}
            >
              بەڵێ، بیگەڕێنەوە
            </button>
            <button onClick={() => setConfirmReset(false)}>
              پاشگەزبوونەوە
            </button>
          </div>
        </div>
      )}
      <form className="pack-add" onSubmit={addWord}>
        <div className="player-entry">
          <input
            aria-label="وشەی نوێ بە کوردی"
            placeholder="وشەی نوێ بە کوردی"
            value={kurdish}
            onChange={(e) => setKurdish(e.target.value)}
          />
          {!category.isBilingual && (
            <button disabled={!kurdish.trim()} aria-label="زیادکردنی وشە">
              <Plus size={18} />
            </button>
          )}
        </div>
        {category.isBilingual && (
          <div className="player-entry">
            <input
              aria-label="وشەی نوێ بە ئینگلیزی"
              placeholder="English"
              dir="ltr"
              value={english}
              onChange={(e) => setEnglish(e.target.value)}
            />
            <button
              disabled={!kurdish.trim() || !english.trim()}
              aria-label="زیادکردنی وشە"
            >
              <Plus size={18} />
            </button>
          </div>
        )}
      </form>
      <div className="pack-word-list">
        {items.map((item, index) => (
          <div className="pack-word" key={index}>
            <span>
              {typeof item === "string" ? item : item.ku}
              {typeof item !== "string" && <small dir="ltr">{item.en}</small>}
            </span>
            <button
              onClick={() =>
                update(
                  categoryId,
                  items.filter((_, i) => i !== index),
                )
              }
              aria-label={`سڕینەوەی ${typeof item === "string" ? item : item.ku}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {!items.length && (
          <p className="field-note">هیچ وشەیەک نییە. وشەیەکی نوێ زیاد بکە.</p>
        )}
      </div>
    </section>
  );
};
