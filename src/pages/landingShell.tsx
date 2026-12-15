"use client";

import React from "react";
import Header from "../components/Header";
import ImpactBanner from "../components/landing/ImpactBanner";
import LandingIsland, { HERO_VERSION } from "../components/LandingIsland";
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

type TransitionType = "slide" | "fade" | "cover";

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
  const [transitionType, setTransitionType] = React.useState<TransitionType>(
    HERO_VERSION === "v1" ? "slide" : "fade",
  );
  const mode = page >= 1 ? "form" : "index";
  const [bannerOpen, setBannerOpen] = React.useState(false);
  const bannerRef = React.useRef<HTMLDivElement>(null);
  const [bannerHeight, setBannerHeight] = React.useState(0);
  const [coverVisible, setCoverVisible] = React.useState(false);
  const coverNavigated = React.useRef(false);

  React.useLayoutEffect(() => {
    const el = bannerRef.current;
    if (!bannerOpen || !el) {
      setBannerHeight(0);
      return;
    }
    const update = () => setBannerHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [bannerOpen]);

  React.useEffect(() => {
    const onPopState = () => setPage(readPageFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  React.useEffect(() => {
    if (page >= 1 || initialPage >= 1) {
      setBannerOpen(false);
      return;
    }
    const timer = window.setTimeout(() => setBannerOpen(true), 1000);
    return () => window.clearTimeout(timer);
  }, [page, initialPage]);

  React.useEffect(() => {
    if (!bannerOpen || mode !== "index") return;
    const hero = document.getElementById("landing-hero");
    if (!hero) return;

    const observer = new IntersectionObserver(([entry]) => {
      const { height, bottom } = entry.boundingClientRect;
      if (!entry.isIntersecting && height > 0 && bottom <= 0) {
        setBannerOpen(false);
      }
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [bannerOpen, mode]);

  const navigateToPage = (next: number) => {
    const clamped = next < 1 ? 0 : Math.min(Math.floor(next), FORM_PAGE_COUNT);
    setPage(clamped);
    writePage(clamped);
  };

  const goToFormSlide = () => {
    setTransitionType("slide");
    window.scrollTo(0, 0);
    navigateToPage(1);
  };

  const goToFormFade = () => {
    setTransitionType("fade");
    window.scrollTo(0, 0);
    navigateToPage(1);
  };

  const goToFormCover = () => {
    setTransitionType("cover");
    window.scrollTo(0, 0);
    coverNavigated.current = false;
    setCoverVisible(true);
  };

  // Keep the cover opaque until page=1 has swapped in, then drop it and fade the form.
  React.useEffect(() => {
    if (!coverVisible || !coverNavigated.current || page < 1) return;

    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        setCoverVisible(false);
      });
    });

    return () => {
      window.cancelAnimationFrame(outer);
      window.cancelAnimationFrame(inner);
    };
  }, [page, coverVisible]);

  // "slide" = v1 horizontal swipe. "fade" = soft crossfade. "cover" = base panel
  // slides up over the hero, then the form fades in.
  const variants = {
    hidden: (type: TransitionType) => {
      if (type === "fade" || type === "cover") {
        return { opacity: 0 };
      }
      return { x: "-100%", opacity: 1 };
    },
    enter: {
      x: 0,
      opacity: 1,
    },
    exit: (type: TransitionType) => {
      if (type === "cover") {
        return { opacity: 1 };
      }
      if (type === "fade") {
        return { opacity: 0 };
      }
      return { x: "-100%", opacity: 1 };
    },
  };

  const landingInitial = HERO_VERSION === "v1" ? "hidden" : false;

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider initialUser={user}>
        <div className="bg-base">
          <AnimatePresence>
            {bannerOpen && (
              <motion.div
                ref={bannerRef}
                key="impact-banner"
                className="sticky top-0 z-40 w-full overflow-hidden"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                <motion.div
                  initial={{ y: "-100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-100%" }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  <ImpactBanner onClose={() => setBannerOpen(false)} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <Header headerMode={mode} offsetTop={bannerHeight} />

          <AnimatePresence mode="wait" custom={transitionType}>
            {mode === "index" && (
              <motion.div
                key="landing"
                variants={variants}
                custom={transitionType}
                initial={landingInitial}
                animate="enter"
                exit="exit"
                transition={
                  transitionType === "cover"
                    ? { duration: 0 }
                    : transitionType === "fade"
                      ? { duration: 0.5, ease: "easeOut" }
                      : { duration: 0.8, ease: "easeInOut" }
                }
              >
                <LandingIsland
                  mode={mode}
                  goToFormSlide={goToFormSlide}
                  goToFormFade={goToFormFade}
                  goToFormCover={goToFormCover}
                />
              </motion.div>
            )}

            {mode === "form" && (
              <motion.div
                key="form"
                variants={variants}
                custom={transitionType}
                initial="hidden"
                // Stay invisible under the cover until it is removed, then fade in.
                animate={
                  transitionType === "cover" && coverVisible
                    ? "hidden"
                    : "enter"
                }
                exit="exit"
                transition={
                  transitionType === "cover"
                    ? { duration: 0.45, ease: "easeOut" }
                    : transitionType === "fade"
                      ? { duration: 0.45, ease: "easeOut" }
                      : { duration: 0.4, ease: "easeInOut" }
                }
              >
                <IndexShell page={page} onPageChange={navigateToPage} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {coverVisible && (
              <motion.div
                key="form-cover"
                className="fixed inset-0 z-[90] bg-base pointer-events-none"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  y: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0 },
                }}
                onAnimationComplete={() => {
                  if (coverNavigated.current) return;
                  coverNavigated.current = true;
                  navigateToPage(1);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </AppProvider>
    </QueryClientProvider>
  );
}
