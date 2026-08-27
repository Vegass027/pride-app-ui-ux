import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AppProvider, useApp } from "./state/app";
import { AppHeader } from "./components/AppHeader";
import { TabBar } from "./components/TabBar";
import { ToastHost } from "./components/ui/Toast";
import { SheetHost } from "./sheets/SheetHost";
import { TodayScreen } from "./screens/TodayScreen";
import { ClubsScreen } from "./screens/ClubsScreen";
import { RankScreen } from "./screens/RankScreen";
import { WalletScreen } from "./screens/WalletScreen";

const SCREENS = {
  today: TodayScreen,
  clubs: ClubsScreen,
  rank: RankScreen,
  wallet: WalletScreen,
} as const;

function Shell() {
  const { tab, tabIndex } = useApp();
  const reduce = useReducedMotion();
  const previous = useRef(tabIndex);
  const direction = tabIndex >= previous.current ? 1 : -1;

  useEffect(() => {
    previous.current = tabIndex;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [tabIndex]);

  const Screen = SCREENS[tab];

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-app bg-canvas min-[480px]:border-x min-[480px]:border-edge">
      <AppHeader />

      <main className="px-gutter pb-[92px] pt-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pt-3"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </main>

      <TabBar />
      <ToastHost />
      <SheetHost />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
