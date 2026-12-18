import React from "react";
type Name =
  | "arrowLeft"
  | "arrowRight"
  | "chevronLeft"
  | "chevronDown"
  | "plus"
  | "minus"
  | "close"
  | "check"
  | "home"
  | "settings"
  | "help"
  | "people"
  | "phone"
  | "eye"
  | "cards"
  | "clock"
  | "lock"
  | "play"
  | "pause"
  | "info"
  | "edit"
  | "reset"
  | "trash"
  | "football"
  | "animal"
  | "car"
  | "work"
  | "film"
  | "star"
  | "game"
  | "food";
interface Props {
  name: Name;
  size?: number;
  className?: string;
  strokeWidth?: number;
}
export const CustomIcon: React.FC<Props> = ({
  name,
  size = 24,
  className = "",
  strokeWidth = 1.45,
}) => {
  const shapes: Record<Name, React.ReactNode> = {
    settings: (
      <>
        <path d="M7 4v7m0 6v11M16 4v14m0 6v4M25 4v4m0 6v14" />
        <circle cx="7" cy="14" r="3" />
        <circle cx="16" cy="21" r="3" />
        <circle cx="25" cy="11" r="3" />
      </>
    ),
    home: (
      <>
        <path d="m4 14 12-10 12 10M7 12v16h18V12M13 28V18h6v10" />
        <path d="M13 7h6" opacity=".25" />
      </>
    ),
    arrowLeft: (
      <>
        <path d="M26 16H6m8-8-8 8 8 8" />
        <path d="M25 12v8" opacity=".25" />
      </>
    ),
    arrowRight: (
      <>
        <path d="M6 16h20m-8-8 8 8-8 8" />
        <path d="M7 12v8" opacity=".25" />
      </>
    ),
    chevronLeft: <path d="m20 7-9 9 9 9" />,
    chevronDown: <path d="m7 11 9 9 9-9" />,
    plus: <path d="M16 6v20M6 16h20" />,
    minus: <path d="M6 16h20" />,
    close: <path d="m8 8 16 16M24 8 8 24" />,
    check: <path d="m6 17 7 7L27 8" />,
    help: (
      <>
        <path d="M27 20a12 12 0 1 1 0-8" />
        <path d="M12 12a4 4 0 0 1 8 0c0 3-4 3-4 6" />
        <circle cx="16" cy="23" r=".8" fill="currentColor" stroke="none" />
      </>
    ),
    people: (
      <>
        <path d="M7 27v-5c0-5 18-5 18 0v5M11 9a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z" />
        <path d="M3 8v7m26-7v7" opacity=".45" />
      </>
    ),
    phone: (
      <>
        <path d="M9 3h14l2 2v22l-2 2H9l-2-2V5l2-2Z" />
        <path d="M13 7h6m-4 18h2" />
      </>
    ),
    eye: (
      <>
        <path d="M3 16 8 9h16l5 7-5 7H8l-5-7Z" />
        <circle cx="16" cy="16" r="4" />
        <path d="M16 3v3m0 20v3" stroke="var(--red)" />
      </>
    ),
    cards: (
      <>
        <path d="M10 8h14l3 3v17H10V8Z" />
        <path d="M5 23V4h15" opacity=".5" />
        <path d="m18 14 4 5-4 5-4-5 4-5Z" />
      </>
    ),
    clock: (
      <>
        <path d="M16 7a10 10 0 1 1-7 3" />
        <path d="M13 3h6m-3 0v4m0 5v7l5 2" />
        <path d="m6 8 3 3" opacity=".5" />
      </>
    ),
    lock: (
      <>
        <path d="M8 14h16l2 3v11H6V17l2-3Z" />
        <path d="M11 14V8a5 5 0 0 1 10 0v6" />
        <path d="M16 20v3" stroke="var(--red)" />
      </>
    ),
    play: <path d="M10 5 26 16 10 27V5Z" />,
    pause: (
      <>
        <path d="M10 6v20M22 6v20" strokeWidth="2.5" />
      </>
    ),
    info: (
      <>
        <path d="M6 7h20v18H6V7Z" />
        <path d="M16 14v6" />
        <circle cx="16" cy="11" r=".8" fill="currentColor" stroke="none" />
      </>
    ),
    edit: (
      <>
        <path d="m7 20 15-15 5 5-15 15-7 2 2-7Z" />
        <path d="m18 9 5 5M6 31h22" opacity=".5" />
      </>
    ),
    reset: (
      <>
        <path d="M7 12a10 10 0 1 1-1 11" />
        <path d="M5 5v9h9" />
      </>
    ),
    trash: (
      <>
        <path d="M5 8h22M12 8V4h8v4M9 8l1 20h12l1-20M14 13v10m4-10v10" />
      </>
    ),
    football: (
      <>
        <circle cx="16" cy="16" r="12" />
        <path d="m16 10 6 4-2 7h-8l-2-7 6-4Zm0-6v6m10-1-4 5m5 11-7-4M5 25l7-4M6 9l4 5" />
      </>
    ),
    animal: (
      <>
        <path d="m7 16-1-11 9 5h2l9-5-1 11c4 17-22 17-18 0Z" />
        <path d="M10 17h3m6 0h3m-8 6 2 2 2-2" />
      </>
    ),
    car: (
      <>
        <path d="m6 13 4-8h12l4 8M5 14h22v11H5V14Zm3 11v4m16-4v4M9 19h3m8 0h3M11 9h10" />
      </>
    ),
    work: (
      <>
        <path d="M5 10h22v17H5V10Zm6 0V5h10v5M5 17l11 5 11-5M14 20v5h4v-5" />
      </>
    ),
    film: (
      <>
        <path d="M5 12h22v15H5V12Zm0-3 20-6 2 6-20 6-2-6Z" />
        <path d="m9 8 4 5m4-7 4 5M12 18l8 4-8 4" />
      </>
    ),
    star: <path d="m16 3 4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1 4-9Z" />,
    game: (
      <>
        <path d="M9 10h14l6 14-3 3-7-7h-6l-7 7-3-3 6-14Z" />
        <path d="M9 15h7m-3-3v6m7-2h1m3-3h1" />
      </>
    ),
    food: (
      <>
        <path d="M3 21h26M6 21a10 10 0 0 1 20 0M16 11V7m-3 0h6M5 26h22" />
      </>
    ),
  };
  return (
    <svg
      className={`app-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[name]}
    </svg>
  );
};
interface AliasProps {
  size?: number;
  className?: string;
  strokeWidth?: number;
}
const alias =
  (name: Name): React.FC<AliasProps> =>
  (props) => <CustomIcon name={name} {...props} />;
export const ArrowLeft = alias("arrowLeft"),
  ArrowRight = alias("arrowRight"),
  ChevronLeft = alias("chevronLeft"),
  ChevronDown = alias("chevronDown"),
  Plus = alias("plus"),
  Minus = alias("minus"),
  X = alias("close"),
  Check = alias("check"),
  HelpCircle = alias("help"),
  UsersRound = alias("people"),
  Smartphone = alias("phone"),
  Clock3 = alias("clock"),
  LockKeyhole = alias("lock"),
  Pause = alias("pause"),
  Play = alias("play"),
  Info = alias("info"),
  Pencil = alias("edit"),
  RotateCcw = alias("reset"),
  Trash2 = alias("trash");
export const categoryIcon: Record<string, Name> = {
  general: "cards",
  football: "football",
  animals: "animal",
  cars: "car",
  jobs: "work",
  movies: "film",
  famous: "star",
  games: "game",
  clash: "game",
  meals: "food",
};
