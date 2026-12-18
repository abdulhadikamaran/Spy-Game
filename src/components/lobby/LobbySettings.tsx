import React, { useCallback, useEffect, useState } from "react";
import { CATEGORIES } from "../../data/wordPacks";
import { useGameStore } from "../../store/gameStore";
import { CustomIcon, ChevronLeft } from "../ui/CustomIcon";
import { ku } from "../ui/Design";
import { CategoryModal } from "./CategoryModal";
export const LobbySettings: React.FC = () => {
  const players = useGameStore((s) => s.players),
    settings = useGameStore((s) => s.settings),
    set = useGameStore((s) => s.setSettings);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const maxSpies = players.length < 5 ? 1 : players.length < 7 ? 2 : 3;
  useEffect(() => {
    if (settings.spiesCount > maxSpies) set({ spiesCount: maxSpies });
  }, [maxSpies, settings.spiesCount, set]);
  const selected = CATEGORIES.filter((c) =>
    settings.categoryIds.includes(c.id),
  );
  const names = selected.map((c) => c.name.split("(")[0].trim());
  const allSelected = selected.length === CATEGORIES.length;
  const fullSummary = names.join("، ");
  const label =
    settings.wordSource === "CUSTOM"
      ? "وشەی خۆت"
      : allSelected
        ? "هەمووی"
        : names.length > 2
          ? `${names.slice(0, 2).join("، ")} +${ku(names.length - 2)}`
          : names.length
            ? fullSummary
            : "هەڵبژێرە";
  return (
    <>
      <section className="room-settings" aria-label="ڕێکخستن">
        <button
          className="room-category"
          onClick={() => setOpen(true)}
          title={settings.wordSource === "CUSTOM" ? label : fullSummary}
          aria-label={`بابەت: ${settings.wordSource === "CUSTOM" ? label : allSelected ? "هەموو بابەتەکان" : fullSummary || label}`}
        >
          <span className="room-setting-icon topic-icon">
            <CustomIcon name="cards" size={24} />
          </span>
          <ChevronLeft size={16} />
          <span className="setting-caption">بابەت</span>
          <strong>{label}</strong>
        </button>
        <div className="room-spies">
          <span className="room-setting-icon spy-icon">
            <CustomIcon name="eye" size={24} />
          </span>
          <span className="setting-caption">سیخوڕ</span>
          {maxSpies === 1 ? (
            <strong className="room-fixed-spy">١</strong>
          ) : (
            <div className="room-spy-selector">
              {Array.from({ length: maxSpies }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  aria-label={`${ku(n)} سیخوڕ`}
                  aria-pressed={settings.spiesCount === n}
                  onClick={() => set({ spiesCount: n })}
                >
                  {ku(n)}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <CategoryModal
        isOpen={open}
        onClose={close}
        selectedIds={settings.categoryIds}
        onToggle={(id) =>
          set({
            categoryIds: settings.categoryIds.includes(id)
              ? settings.categoryIds.filter((i) => i !== id)
              : [...settings.categoryIds, id],
          })
        }
      />
    </>
  );
};
