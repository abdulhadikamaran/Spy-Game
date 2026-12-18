import React from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useGameStore } from "./store/gameStore";
import { GamePhase } from "./types";
import { Lobby } from "./components/lobby/Lobby";
import { Handover } from "./components/game/Handover";
import { RevealCard } from "./components/game/RevealCard";
import { Discussion } from "./components/game/Discussion";
import { Result } from "./components/game/Result";
import { usePreferences } from "./store/preferencesStore";
import { useInstallController } from "./hooks/useInstallController";
import { useAppUpdateController } from "./hooks/useAppUpdateController";

function App() {
  useInstallController();
  useAppUpdateController();
  const phase = useGameStore((state) => state.phase);
  const theme = usePreferences((s) => s.theme);
  const effects = usePreferences((s) => s.effects);
  const motionPreference = usePreferences((s) => s.motion);
  const systemReducedMotion = useReducedMotion();
  const reducedMotion = motionPreference === "reduced" || systemReducedMotion;

  const renderPhase = () => {
    switch (phase) {
      case GamePhase.LOBBY:
        return <Lobby />;
      case GamePhase.HANDOVER:
        return <Handover />;
      case GamePhase.REVEAL:
        return <RevealCard />;
      case GamePhase.PLAYING:
        return <Discussion />;
      case GamePhase.RESULT:
        return <Result />;
      default:
        return <Lobby />;
    }
  };

  return (
    <MotionConfig
      reducedMotion={reducedMotion ? "always" : "user"}
      transition={reducedMotion ? { duration: 0 } : undefined}
    >
      <div
        className="font-sans antialiased"
        dir="rtl"
        data-look={theme}
        data-effects={effects}
        data-motion={reducedMotion ? "reduced" : "full"}
      >
        <motion.div
          key={phase}
          className="phase-screen"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reducedMotion ? 0 : 0.18,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {renderPhase()}
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export default App;
