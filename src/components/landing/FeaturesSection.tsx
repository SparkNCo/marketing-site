"use client";

import { useState } from "react";
import FeaturesOptions from "./components/FeaturesOptions";
import SquaresPostLayout from "../posts/SquaresPostLayout";
import { SquaresConfigMVP } from "./components/SquaresConfigMVP";
import { PrincipleBox } from "./components/PrincipleBox";

const MODES = [
  "fullOrchestration",
  "builtToScale",
  "businessTransparency",
  "aiInfrastructure",
] as const;

type PrincipleMode = (typeof MODES)[number];

const principleContent: Record<
  PrincipleMode,
  { title: string; description: string; bullets: string[] }
> = {
  fullOrchestration: {
    title: "Integrated SDLC",
    description:
      "Every stage of the software development lifecycle (SDLC) runs through one connected workflow.",
    bullets: [
      "Planning, development, and deployment fully aligned",
      "Fewer bottlenecks across tools and teams",
      "Full visibility and access to the development process",
    ],
  },
  builtToScale: {
    title: "Scalable Architecture",
    description:
      "Software designed to grow with your business without costly rewrites or limitations.",
    bullets: [
      "Architecture supports increasing users and features",
      "Clean, modular code that stays manageable for people and AI",
      "Flexible systems adapt to changing business needs",
    ],
  },
  businessTransparency: {
    title: "Stakeholder Clarity",
    description:
      "Clear visibility into progress, risks, and performance without needing constant check ins.",
    bullets: [
      "Real-time insight into project status and metrics",
      "Early visibility into risks and delays",
      "Approve work as it ships, with more confidence in delivery",
    ],
  },
  aiInfrastructure: {
    title: "AI-Assisted Delivery",
    description:
      "AI is embedded across delivery, with experts in command of the decisions that matter most.",
    bullets: [
      "Faster development through AI-assisted workflows",
      "Improved reliability with intelligent testing and monitoring",
      "Human review and quality gates before anything ships",
    ],
  },
};

const featuresConfig: Record<PrincipleMode, string[]> = {
  fullOrchestration: principleContent.fullOrchestration.bullets,
  builtToScale: principleContent.builtToScale.bullets,
  businessTransparency: principleContent.businessTransparency.bullets,
  aiInfrastructure: principleContent.aiInfrastructure.bullets,
};

type LeftBoxProps = {
  title: string;
  onClick: () => void;
  selected?: boolean;
};

const LeftBox = ({
  title,
  onClick,
  selected = false,
}: Readonly<LeftBoxProps>) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group p-2 sm:p-4 flex-1 flex flex-col justify-center cursor-pointer text-left transition-colors ${
        selected
          ? "bg-accentThree text-neutralOne"
          : "bg-neutralOne text-text"
      }`}
    >
      <div className="flex flex-row items-center gap-3 sm:gap-4">
        <img
          src={"/Frame.png"}
          alt="spark/co"
          className="w-4 h-4 sm:w-6 sm:h-6 object-contain shrink-0"
        />
        <h3 className="font-normal group-hover:underline">
          {title}
        </h3>
      </div>
    </button>
  );
};

type FeaturesSectionProps = {
  setSelectedFeatures?: (features: string[]) => void;
};

function FeaturesSection({
  setSelectedFeatures,
}: Readonly<FeaturesSectionProps>) {
  const [mode, setMode] = useState<PrincipleMode>("fullOrchestration");

  return (
    <div className="mx-auto w-full max-w-[950px]  px-4 sm:px-4 md:px-8 lg:px-12 relative mb-4 lg:mt-16 ">
      {" "}
      <h2 className="font-display  text-largeBody md:text-heading1 text-center tracking-tight text-text leading-tight mt-28 lg:mt-4">
        Operating Principles
      </h2>
      <p className="mt-4 mb-10 w-full max-w-[650px] mx-auto text-center text-body font-normal leading-snug text-text">
        Good software starts with strong foundations. Ours are built on industry
        standards and best practices, and the articles below show how we apply
        them.
      </p>
      {/* MOBILE LAYOUT */}
      <div className="flex flex-col gap-4 lg:hidden max-w-[850px]   ">
        {MODES.map((item) => (
          <PrincipleBox
            key={item}
            modeKey={item}
            activeMode={mode}
            setMode={setMode}
            title={principleContent[item].title}
            summary={principleContent[item].description}
            features={featuresConfig[item]}
            setSelectedFeatures={setSelectedFeatures}
          />
        ))}
      </div>
      {/* DESKTOP LAYOUT */}
      <div className="hidden lg:flex flex-row gap-4 items-stretch w-full max-w-[850px] mx-auto ">
        {/* LEFT COLUMN - title only; full copy in the expanded panel */}
        <div className="flex flex-col min-w-[300px] gap-4 ">
          {MODES.map((item) => (
            <LeftBox
              key={item}
              title={principleContent[item].title}
              selected={item === mode}
              onClick={() => {
                setMode(item);
                setSelectedFeatures?.([principleContent[item].title]);
              }}
            />
          ))}
        </div>
        {/* RIGHT COLUMN */}
        <div className="flex relative min-h-[300px] ">
          <SquaresPostLayout squares={SquaresConfigMVP}>
            <FeaturesOptions
              mode={mode}
              title={principleContent[mode].title}
              subtitle={principleContent[mode].description}
              featuresConfig={featuresConfig}
            />
          </SquaresPostLayout>
        </div>
      </div>
    </div>
  );
}

export default FeaturesSection;
