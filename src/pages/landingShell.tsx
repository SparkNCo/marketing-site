"use client";

import React from "react";
import Header from "../components/Header";
import LandingIsland from "../components/LandingIsland";
import { AppProvider } from "../lib/AppProvider";
import { AnimatePresence, motion } from "framer-motion";
import IndexShell from "./IndexShell";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/tanStack";
import { FORM_PAGE_COUNT, parseFormPage } from "../components/utils/formPage";

type Props = {
  user?: { email: string };
  location: string;
  initialPage?: number;
};

type TransitionType = "slide" | "fade";

function readPageFromLocation() {
  return parseFormPage(new URLSearchParams(window.location.search).get("page"));
}

function writePage(page: number) {
  const url = new URL(window.location.href);
  if (page < 1) url.searchParams.delete("page");
  else url.searchParams.set("page", String(page));

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl === currentUrl) return;

  window.history.pushState({ page }, "", nextUrl);
}

export default function LandingShell({ user, initialPage = 0 }: Props) {
  const [page, setPage] = React.useState(() =>
    initialPage < 1 ? 0 : Math.min(initialPage, FORM_PAGE_COUNT),
  );
  const [transitionType, setTransitionType] =
    React.useState<TransitionType>("slide");
  const mode = page >= 1 ? "form" : "index";

  React.useEffect(() => {
    const onPopState = () => setPage(readPageFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateToPage = (next: number) => {
    const clamped = next < 1 ? 0 : Math.min(Math.floor(next), FORM_PAGE_COUNT);
    setPage(clamped);
    writePage(clamped);
  };

  const goToFormSlide = () => {
    setTransitionType("slide");
    navigateToPage(1);
  };

  const goToFormFade = () => {
    setTransitionType("fade");
    navigateToPage(1);
  };

  const variants = {
    hidden: (type: TransitionType) => {
      if (type === "fade") {
        return { opacity: 0 };
      }
      return { x: "-100%", opacity: 1 };
    },

    enter: {
      x: 0,
      opacity: 1,
    },

    exit: (type: TransitionType) => {
      if (type === "fade") {
        return { opacity: 0 }; // 👈 fade only
      }
      return { x: "-100%", opacity: 1 }; // 👈 slide
    },
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider initialUser={user}>
        <div className="bg-[#111111]">
          <Header headerMode={mode} />

          <AnimatePresence mode="wait" custom={transitionType}>
            {mode === "index" && (
              <motion.div
                key="landing"
                variants={variants}
                custom={transitionType}
                initial="hidden"
                animate="enter"
                exit="exit"
                transition={
                  transitionType === "fade"
                    ? { duration: 0.5, ease: "easeOut" }
                    : { duration: 0.8, ease: "easeInOut" }
                }
              >
                <LandingIsland
                  mode={mode}
                  goToFormSlide={goToFormSlide}
                  goToFormFade={goToFormFade}
                />
              </motion.div>
            )}

            {mode === "form" && (
              <motion.div
                key="form"
                variants={variants}
                custom={transitionType}
                initial="hidden"
                animate="enter"
                exit="exit"
                transition={
                  transitionType === "fade"
                    ? { duration: 0.25, ease: "easeOut" }
                    : { duration: 0.4, ease: "easeInOut" }
                }
              >
                <IndexShell page={page} onPageChange={navigateToPage} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AppProvider>
    </QueryClientProvider>
  );
}
