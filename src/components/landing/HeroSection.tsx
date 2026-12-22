import React from "react";
import { ArrowRight } from "lucide-react";
import type { HeroSectionProps } from "../utils/interfaces";
import type { EngagementPath } from "./engagementPath";
import { phAttrs, phSlug } from "../../lib/posthog";

const PATHS = [
  {
    title: "Build",
    headline: "your idea deserves",
    description:
      "Take your idea or AI prototype to production, so it works in the real world, with real users.",
  },
  {
    title: "Streamline",
    headline: "unlocks your growth",
    description:
      "Automate workflows and systems that elevate your business, without the engineering burden.",
  },
  {
    title: "Scale",
    headline: "your users can trust",
    description:
      "Multiply your team's efficiency with structured AI delivery and forward-deployed engineers.",
  },
] as const;

const TYPEWRITER_MS = 48;

function TypewriterHeadline({ text }: { text: string }) {
  const [renderText, setRenderText] = React.useState(text);
  const [visibleCount, setVisibleCount] = React.useState(0);
  const [isAnimating, setIsAnimating] = React.useState(true);
  const isIdle =
    !isAnimating && renderText === text && visibleCount >= renderText.length;

  const targetTextRef = React.useRef(text);
  const renderTextRef = React.useRef(text);
  const visibleCountRef = React.useRef(0);
  const timerRef = React.useRef<number | null>(null);

  targetTextRef.current = text;

  React.useEffect(() => {
    const stopTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const schedule = (callback: () => void) => {
      stopTimer();
      timerRef.current = window.setTimeout(callback, TYPEWRITER_MS);
    };

    const typeNext = () => {
      const target = targetTextRef.current;
      if (renderTextRef.current !== target) {
        deleteNext();
        return;
      }

      const nextCount = visibleCountRef.current + 1;
      visibleCountRef.current = nextCount;
      setVisibleCount(nextCount);

      if (nextCount < target.length) {
        schedule(typeNext);
        return;
      }

      setIsAnimating(false);
    };

    const deleteNext = () => {
      const nextCount = visibleCountRef.current - 1;
      if (nextCount >= 0) {
        visibleCountRef.current = nextCount;
        setVisibleCount(nextCount);
        schedule(deleteNext);
        return;
      }

      const target = targetTextRef.current;
      renderTextRef.current = target;
      visibleCountRef.current = 0;
      setRenderText(target);
      setVisibleCount(0);
      schedule(typeNext);
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      stopTimer();
      renderTextRef.current = text;
      visibleCountRef.current = text.length;
      setRenderText(text);
      setVisibleCount(text.length);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);

    if (
      renderTextRef.current === text &&
      visibleCountRef.current >= text.length
    ) {
      setIsAnimating(false);
      return;
    }

    if (renderTextRef.current === text || visibleCountRef.current === 0) {
      if (renderTextRef.current !== text) {
        renderTextRef.current = text;
        setRenderText(text);
      }
      schedule(typeNext);
    } else {
      schedule(deleteNext);
    }

    return stopTimer;
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="relative inline-block whitespace-nowrap text-left"
      >
        <span className="invisible">{renderText}</span>
        <span className="absolute left-0 top-0">
          {renderText.slice(0, visibleCount)}
          <span className={`typewriter-cursor${isIdle ? " is-idle" : ""}`} />
        </span>
      </span>
    </>
  );
}

const HeroSection: React.FC<
  HeroSectionProps & {
    selectedPath?: EngagementPath | null;
    onSelectPath?: (path: EngagementPath) => void;
  }
> = ({ setMode, selectedPath = null, onSelectPath }) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [locked, setLocked] = React.useState(false);
  const activePath = PATHS[activeIndex];

  React.useEffect(() => {
    if (!selectedPath) return;
    const index = PATHS.findIndex((path) => path.title === selectedPath);
    if (index < 0) return;
    setActiveIndex(index);
    setLocked(true);
  }, [selectedPath]);

  React.useEffect(() => {
    if (locked) return;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % PATHS.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [locked]);

  const selectPath = (index: number) => {
    const path = PATHS[index];
    setActiveIndex(index);
    setLocked(true);
    onSelectPath?.(path.title);
  };

  return (
    <main
      style={{ minHeight: "calc(100vh - 120px)" }}
      className="relative flex justify-center overflow-hidden bg-text px-6 pb-20 pt-8"
    >
      <section
        data-header="light"
        className="relative flex w-full max-w-[600px] flex-col items-center pb-16 text-center justify-center"
      >
        <div className="flex w-full flex-col items-center">
          <p className="mb-6 text-body leading-snug text-base ">
            Proven engineering principles{" "}
            <span className="text-accentOne ml-1 text-largeBody align-middle">
              {" "}
              /{" "}
            </span>
            AI-powered delivery
          </p>
          <h1 className="text-left w-full font-display leading-tight tracking-tight text-neutralOne text-heading1">
            The kind of software that...<br/>{" "}
          </h1>
          <h1
            aria-live="polite"
            aria-atomic="true"
            className="mb-8 text-right w-full font-display leading-tight tracking-tight text-neutralOne text-heading1"
          >
            <TypewriterHeadline text={activePath.headline} />
          </h1>
          <p className="mb-4 w-full text-body text-left leading-snug text-base">
            What can we help you with?
          </p>
          {/* <div className="mb-10 flex items-center justify-center gap-5">
            {[
              { src: "/awsIcon.png", alt: "AWS" },
              { src: "/gcpIcon.png", alt: "Google Cloud" },
              { src: "/azureIcon.png", alt: "Azure" },
              { src: "/sbaseIcon.png", alt: "Supabase" },
            ].map((tech) => (
              <div
                key={tech.alt}
                className="flex h-10 w-10 items-center justify-center lg:h-12 lg:w-12"
              >
                <img
                  src={tech.src}
                  alt={tech.alt}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div> */}
          <div className="mb-6 flex w-full flex-col gap-3">
            <div className="flex w-full gap-3">
              {PATHS.map((path, index) => {
                const selected = index === activeIndex;
                return (
                  <button
                    key={path.title}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectPath(index)}
                    {...phAttrs(`landing-hero-path-${phSlug(path.title)}`, path.title, "home")}
                    className={`flex-1 border-2 border-base px-3 py-4 text-center text-base transition-colors ${selected ? "bg-base text-text" : "bg-transparent text-base hover:bg-base hover:text-text"}`}
                  >
                    <span className="font-title text-body">{path.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-4 border-2 border-base bg-base px-5 py-4 text-left font-body text-body leading-snug text-text md:flex-row md:items-center mb-10 lg:mb-0">
              <p aria-live="polite" className="flex-1">
                {activePath.description}
              </p>
              <button
                type="button"
                onClick={() => setMode?.("form")}
                {...phAttrs("landing-hero-start-mobile", "Let's Go", "home")}
                className="w-full bg-accentOne px-4 py-3 text-center font-title text-body text-base transition-opacity hover:opacity-90 md:hidden"
              >
                Let's Go
              </button>
              <button
                type="button"
                aria-label="Continue"
                onClick={() => setMode?.("form")}
                {...phAttrs("landing-hero-start", "Continue", "home")}
                className="hidden shrink-0 bg-accentOne p-2 text-base transition-opacity hover:opacity-90 md:inline-flex"
              >
                <ArrowRight className="size-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HeroSection;
