import React from "react";
import { ArrowRight } from "lucide-react";
import type { HeroSectionProps } from "../utils/interfaces";
import type { EngagementPath } from "./engagementPath";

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
        className="relative flex w-full max-w-[500px] flex-col items-center pb-16 text-center justify-center"
      >
        <div className="flex w-full flex-col items-center">
          <p className="mb-5 text-body leading-snug text-base ">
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
          <h1 aria-live="polite" className="mb-8 text-right w-full font-display leading-tight tracking-tight text-neutralOne text-heading1">
            {activePath.headline}
          </h1>
          <p className="mb-4 w-full max-w-[500px] text-body text-left leading-snug text-base">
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
          <div className="mb-6 flex w-full max-w-[500px] flex-col gap-3">
            <div className="flex w-full gap-3">
              {PATHS.map((path, index) => {
                const selected = index === activeIndex;
                return (
                  <button
                    key={path.title}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectPath(index)}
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
                className="w-full bg-accentOne px-4 py-3 text-center font-title text-body text-base transition-opacity hover:opacity-90 md:hidden"
              >
                Let's Go
              </button>
              <button
                type="button"
                aria-label="Continue"
                onClick={() => setMode?.("form")}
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
