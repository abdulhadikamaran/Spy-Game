import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info } from "./CustomIcon";
interface Props {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}
export const Toast: React.FC<Props> = ({ message, isVisible }) => (
  <AnimatePresence>
    {isVisible && (
      <motion.div
        role="status"
        initial={{ opacity: 0, y: 8, x: "-50%" }}
        animate={{ opacity: 1, y: 0, x: "-50%" }}
        exit={{ opacity: 0, y: 8, x: "-50%" }}
        className="design-toast"
      >
        <Info size={17} />
        <span>{message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);
