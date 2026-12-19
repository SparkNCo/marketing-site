import React, { lazy, useEffect, useState } from "react";
import type { LandingIslandProps } from "./utils/interfaces";
import PostsSection from "./landing/PostsSection";
import {
  FastTrackSquaresConfig,
  FooterLeftRightSquares,
  HeroSectionBottomSquaresConfig,
} from "./SquareConfig";
import FooterSqareSection from "./landing/FooterSqareSection";
import Footer from "./Footer";
import SquaresGridLayout from "./layouts/GridLayout";
import { useResponsiveCellSize } from "./utils/useResponsiveCellSize";
import DonutChatSection from "./landing/DonutChatSection";

/** Flip between the centered hero and the original side-by-side hero. */
export const HERO_VERSION = "current" as "v1" | "current";

/* Lazy sections */
const HeroSection = lazy(() => import("./landing/HeroSection"));
const HeroSectionV1 = lazy(() => import("./landing/HeroSectionV1"));
const FeaturesSection = lazy(() => import("./landing/FeaturesSection"));
const ProcessSection = lazy(() => import("./landing/ProcessSection"));
const CaseStudiesSection = lazy(() => import("./landing/CaseStudies"));
const FastTrackSection = lazy(() => import("./landing/FastTrackSection"));
const FAQSection = lazy(() => import("./landing/FAQSection"));

const LandingIsland: React.FC<LandingIslandProps> = ({
  mode,
  // setMode,
  goToFormSlide,
  goToFormFade,
  goToFormCover,
  selectedPath = null,
  onSelectPath,
  bannerHeight = 0,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  /** Process section uses the stacked mobile layout through tablet (< lg). */
  const [isProcessMobile, setIsProcessMobile] = useState(false);
  const cellSize = useResponsiveCellSize();
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    "Integrated SDLC",
  ]);
  const engagementPath = selectedPath;
  const setEngagementPath = onSelectPath ?? (() => {});

  useEffect(() => {
    const checkScreen = () => {
      setIsMobile(window.innerWidth < 768);
      setIsProcessMobile(window.innerWidth < 1024);
    };

    checkScreen();

    window.addEventListener("resize", checkScreen);

    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  return (
    <div className="bg-transparent ">
      <div id="landing-hero" className={HERO_VERSION === "current" ? "bg-text" : undefined}>
        <div
          className="relative top-0 left-0 w-full bg-text z-20"
          style={{
            height: Math.max(120, bannerHeight > 0 ? bannerHeight + 104 : 120),
          }}
        />
        {HERO_VERSION === "v1" ? (
          <HeroSectionV1
            setMode={
              typeof goToFormSlide === "function" ? goToFormSlide : () => {}
            }
          />
        ) : (
          <SquaresGridLayout
            squares={HeroSectionBottomSquaresConfig}
            background="var(--base)"
            width="100%"
            cellSize={cellSize}
            indexLayout={2}
            indexComponent={1}
          >
            <HeroSection
              setMode={
                typeof goToFormCover === "function"
                  ? goToFormCover
                  : typeof goToFormFade === "function"
                    ? goToFormFade
                    : () => {}
              }
              selectedPath={engagementPath}
              onSelectPath={setEngagementPath}
            />
          </SquaresGridLayout>
        )}
      </div>
      <CaseStudiesSection isMobile={isMobile} />
      <DonutChatSection
        setMode={
          typeof goToFormFade === "function" ? goToFormFade : () => {}
        }
      />

      <ProcessSection
        isMobile={isProcessMobile}
        selectedPath={engagementPath}
        onSelectPath={setEngagementPath}
      />

      <SquaresGridLayout
        squares={FastTrackSquaresConfig}
        background="var(--text)"
        width="100%"
        cellSize={cellSize}
        className="md:mt-[15rem] lg:min-h-[1100px]"
        indexLayout={0}
        indexComponent={1}
      >
        <FastTrackSection
          setMode={typeof goToFormFade === "function" ? goToFormFade : () => {}}
        />
      </SquaresGridLayout>

      <FeaturesSection setSelectedFeatures={setSelectedFeatures} />
      {/* Hide until posts are ready */}
      <PostsSection selectedFeatures={selectedFeatures} />

      <FAQSection />

      <SquaresGridLayout
        squares={FooterLeftRightSquares}
        background="var(--base)"
        width="100%"
        cellSize={cellSize}
        className="h-[350px] md:h-[350px] lg:h-auto "
        indexLayout={0}
        indexComponent={1}
      >
        <FooterSqareSection />
      </SquaresGridLayout>

      <Footer mode={mode} />
    </div>
  );
};

export default LandingIsland;
