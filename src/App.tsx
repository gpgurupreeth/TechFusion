import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Home from "@/pages/Home";
import Debate from "@/pages/Debate";
import History from "@/pages/History";

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={PAGE_TRANSITION.initial}
        animate={PAGE_TRANSITION.animate}
        exit={PAGE_TRANSITION.exit}
        transition={PAGE_TRANSITION.transition}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/debate/:debateId" element={<Debate />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
