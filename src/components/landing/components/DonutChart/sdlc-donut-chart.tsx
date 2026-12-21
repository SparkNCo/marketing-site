"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "../../../../lib/reducedMotion";
import EmailCapture from "../../../ui/EmailTemplate/EmailInput";
import { cn } from "./utils";

interface Segment {
  id: string;
  name: string;
  shortName: string;
  percentage: number;
  color: string;
  hoverColor: string;
  glowColor: string;
  description: string;
  completionHint: string;
}

const SEGMENTS: Segment[] = [
  {
    id: "design",
    name: "Design / Product Definition",
    shortName: "Design",
    percentage: 16.67,
    color: "var(--accentOne)",
    hoverColor: "var(--accentOne)",
    glowColor: "color-mix(in srgb, var(--accentOne) 40%, transparent)",
    description:
      "Design defines the product vision, requirements, and roadmap before building starts.",
    completionHint:
      "Design alone sets direction but doesn't ship products. Without development, testing, and deployment, plans remain theoretical.",
  },
  {
    id: "development",
    name: "Development",
    shortName: "Development",
    percentage: 16.67,
    color: "color-mix(in srgb, var(--accentTwo) 40%, var(--accentOne))",
    hoverColor: "color-mix(in srgb, var(--accentTwo) 40%, var(--accentOne))",
    glowColor: "color-mix(in srgb, var(--accentTwo) 40%, var(--accentOne) 60%, transparent)",
    description:
      "Development turns that plan into working software by writing and shipping features.",
    completionHint:
      "Development alone is not enough. Without testing, CI/CD, and monitoring, this is only partially complete.",
  },
  {
    id: "testing",
    name: "Testing / QA",
    shortName: "Testing",
    percentage: 16.67,
    color: "color-mix(in srgb, var(--accentTwo) 80%, var(--accentOne))",
    hoverColor: "color-mix(in srgb, var(--accentTwo) 80%, var(--accentOne))",
    glowColor: "color-mix(in srgb, var(--accentTwo) 80%, var(--accentOne) 20%, transparent)",
    description:
      "Testing checks quality with automated and manual tests before users ever see it.",
    completionHint:
      "Testing validates code but can't verify production behavior. Real-world issues surface in deployment and monitoring.",
  },
  {
    id: "cicd",
    name: "CI/CD / Deployment",
    shortName: "CI/CD",
    percentage: 16.67,
    color: "color-mix(in srgb, var(--accentThree) 20%, var(--accentTwo))",
    hoverColor: "color-mix(in srgb, var(--accentThree) 20%, var(--accentTwo))",
    glowColor: "color-mix(in srgb, var(--accentThree) 20%, var(--accentTwo) 80%, transparent)",
    description:
      "CI/CD automates building, testing, and deploying so every release is repeatable.",
    completionHint:
      "CI/CD automates delivery but without monitoring, you're flying blind. Deployment is just the beginning.",
  },
  {
    id: "monitoring",
    name: "Monitoring / Observability",
    shortName: "Monitoring",
    percentage: 16.67,
    color: "color-mix(in srgb, var(--accentThree) 60%, var(--accentTwo))",
    hoverColor: "color-mix(in srgb, var(--accentThree) 60%, var(--accentTwo))",
    glowColor: "color-mix(in srgb, var(--accentThree) 60%, var(--accentTwo) 40%, transparent)",
    description:
      "Monitoring tracks performance, errors, and behavior once the product is live.",
    completionHint:
      "Monitoring reveals issues but without a feedback loop to design, insights don't drive improvement.",
  },
  {
    id: "analysis",
    name: "Analysis / Product Feedback",
    shortName: "Analysis",
    percentage: 16.65,
    color: "var(--accentThree)",
    hoverColor: "var(--accentThree)",
    glowColor: "color-mix(in srgb, var(--accentThree) 40%, transparent)",
    description:
      "Analysis learns from real users and feeds those insights into the next cycle.",
    completionHint:
      "Analysis captures learnings but without governance, changes can introduce risk and technical debt.",
  },
];

const SIZE = 320;
const STROKE_WIDTH = 44;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const LABEL_RADIUS = RADIUS + STROKE_WIDTH / 2 + 90; // Distance from center for labels

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

const INNER_RADIUS = RADIUS - STROKE_WIDTH / 2;
const OUTER_RADIUS = RADIUS + STROKE_WIDTH / 2;
const CHEVRON_DEPTH = 12; // How deep the chevron point goes

function describeChevronSegment(
  centerX: number,
  centerY: number,
  startAngle: number,
  endAngle: number,
) {
  // Calculate the angle offset for the chevron point
  const chevronAngleOffset = (CHEVRON_DEPTH / RADIUS) * (180 / Math.PI);

  // Extend start angle backward to fill under the previous segment's chevron
  const adjustedStartAngle = startAngle - chevronAngleOffset;

  // Points for the back edge (receives previous chevron)
  const outerBackStart = polarToCartesian(
    centerX,
    centerY,
    OUTER_RADIUS,
    adjustedStartAngle,
  );
  const innerBackStart = polarToCartesian(
    centerX,
    centerY,
    INNER_RADIUS,
    adjustedStartAngle,
  );
  const backChevronTip = polarToCartesian(centerX, centerY, RADIUS, startAngle);

  // Points for the front edge (chevron pointing forward)
  const outerEnd = polarToCartesian(
    centerX,
    centerY,
    OUTER_RADIUS,
    endAngle - chevronAngleOffset,
  );
  const innerEnd = polarToCartesian(
    centerX,
    centerY,
    INNER_RADIUS,
    endAngle - chevronAngleOffset,
  );
  const frontChevronTip = polarToCartesian(centerX, centerY, RADIUS, endAngle);

  // Determine if we need large arc flag for outer/inner arcs (same sweep angle)
  const sweepAngle = endAngle - chevronAngleOffset - adjustedStartAngle;
  const outerLargeArcFlag = sweepAngle > 180 ? "1" : "0";
  const innerLargeArcFlag = outerLargeArcFlag;

  // All segments: chevron notch at back, chevron point at front
  return [
    "M",
    outerBackStart.x,
    outerBackStart.y,
    "A",
    OUTER_RADIUS,
    OUTER_RADIUS,
    0,
    outerLargeArcFlag,
    1,
    outerEnd.x,
    outerEnd.y,
    "L",
    frontChevronTip.x,
    frontChevronTip.y,
    "L",
    innerEnd.x,
    innerEnd.y,
    "A",
    INNER_RADIUS,
    INNER_RADIUS,
    0,
    innerLargeArcFlag,
    0,
    innerBackStart.x,
    innerBackStart.y,
    "L",
    backChevronTip.x,
    backChevronTip.y,
    "Z",
  ].join(" ");
}

interface SegmentArcProps {
  segment: Segment;
  startAngle: number;
  endAngle: number;
  isSelected: boolean;
  isHovered: boolean;
  isComplete: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  hasAnySelection: boolean;
}

function SegmentArc({
  segment,
  startAngle,
  endAngle,
  isSelected,
  isHovered,
  isComplete,
  onClick,
  onMouseEnter,
  onMouseLeave,
  hasAnySelection,
}: Readonly<SegmentArcProps>) {
  const center = SIZE / 2;
  const path = describeChevronSegment(center, center, startAngle, endAngle);

  const shouldPulse = hasAnySelection && !isSelected && !isComplete;
  const isActiveSegment = isComplete || isSelected;

  let animatedOpacity: number | number[];
  if (isActiveSegment) {
    animatedOpacity = 1;
  } else if (shouldPulse) {
    animatedOpacity = [0.15, 0.3, 0.15];
  } else {
    animatedOpacity = 0.15;
  }

  let animatedFill: string;
  if (isActiveSegment) {
    animatedFill = segment.color;
  } else if (isHovered) {
    animatedFill = segment.hoverColor;
  } else {
    animatedFill = "color-mix(in srgb, var(--text) 10%, transparent)";
  }

  const animatedScale = isHovered && !isComplete ? 1.02 : 1;

  return (
    <motion.path
      d={path}
      fill={isActiveSegment ? segment.color : "color-mix(in srgb, var(--text) 10%, transparent)"}
      stroke="none"
      style={{
        cursor: isComplete ? "default" : "pointer",
      }}
      initial={{ opacity: 0.3 }}
      animate={{
        opacity: animatedOpacity,
        scale: animatedScale,
        fill: animatedFill,
      }}
      transition={{
        opacity: shouldPulse
          ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.3 },
        scale: { duration: 0.2 },
        fill: { duration: 0.3 },
      }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    />
  );
}

interface TooltipProps {
  segment: Segment;
  isSelected: boolean;
  position: { x: number; y: number };
}

function Tooltip({ segment, isSelected, position }: Readonly<TooltipProps>) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      transition={{ duration: 0.2 }}
      className="absolute z-50 w-72 rounded-lg border border-border bg-text/95 p-4 shadow-2xl backdrop-blur-sm"
      style={{
        left: position.x > SIZE / 2 ? "auto" : "calc(100% + 20px)",
        right: position.x > SIZE / 2 ? "calc(100% + 20px)" : "auto",
        top: "50%",
        transform: "translateY(-50%)",
      }}
    >
      <div className="mb-2 flex items-center gap-2">
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: segment.color }}
        />
        <h4 className="font-semibold text-text">{segment.name}</h4>
      </div>
      <p className="mb-3 text-smalltext text-muted-foreground">
        {segment.description}
      </p>
      {isSelected && (
        <>
          <div className="mb-2 border-t border-border pt-2">
            <p className="text-smalltext leading-relaxed text-muted-foreground">
              {segment.completionHint}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded bg-text/50 px-2 py-1">
            <span className="text-smalltext text-muted-foreground">Completion:</span>
            <span className="text-smalltext font-medium text-neutralOne">30–40%</span>
          </div>
        </>
      )}
    </motion.div>
  );
}

function EnergyRing() {
  return (
    <motion.circle
      cx={SIZE / 2}
      cy={SIZE / 2}
      r={RADIUS}
      fill="none"
      stroke="url(#energyGradient)"
      strokeWidth={2}
      strokeDasharray="10 20"
      initial={{ rotate: 0 }}
      animate={{ rotate: 360 }}
      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
      style={{ transformOrigin: "center" }}
    />
  );
}

type SDLCDonutChartProps = {
  setMode?: (mode: "index" | "form") => void;
};

export function SDLCDonutChart({ setMode }: Readonly<SDLCDonutChartProps>) {
  const [selectedSegments, setSelectedSegments] = useState<Set<string>>(() => new Set());
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;

    let started = false;
    const timeouts: number[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        SEGMENTS.forEach((segment, index) => {
          timeouts.push(
            window.setTimeout(() => {
              setSelectedSegments((prev) => {
                if (prev.has(segment.id)) return prev;
                const next = new Set(prev);
                next.add(segment.id);
                return next;
              });
            }, index * 300),
          );
        });
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const [hoveredButtonId, setHoveredButtonId] = useState<string | null>(null);
  const [mobileDetailId, setMobileDetailId] = useState<string | null>(null);
  const [isComplete] = useState(false);
  const [completingIndex] = useState(-1);

  const completionPercentage = useMemo(() => {
    if (isComplete) return 100;
    const total = SEGMENTS.reduce((sum, segment) => sum + segment.percentage, 0);
    const covered = SEGMENTS.reduce(
      (sum, segment) => sum + (selectedSegments.has(segment.id) ? segment.percentage : 0),
      0,
    );
    if (total === 0) return 0;
    return Math.round((covered / total) * 100);
  }, [selectedSegments, isComplete]);

  const hasAnySelection = selectedSegments.size > 0;

  const toggleSegment = useCallback(
    (id: string) => {
      if (isComplete) return;
      setSelectedSegments((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
    },
    [isComplete],
  );

  // Calculate segment angles
  const segmentAngles = useMemo(() => {
    let currentAngle = 0;
    return SEGMENTS.map((segment) => {
      const startAngle = currentAngle;
      const sweepAngle = (segment.percentage / 100) * 360;
      currentAngle += sweepAngle;
      return { startAngle, endAngle: startAngle + sweepAngle };
    });
  }, []);

  const hoveredSegmentData = hoveredSegment
    ? SEGMENTS.find((s) => s.id === hoveredSegment)
    : null;
  const hoveredAngle = hoveredSegment
    ? segmentAngles[SEGMENTS.findIndex((s) => s.id === hoveredSegment)]
    : null;
  const hoveredButtonIndex = SEGMENTS.findIndex((segment) => segment.id === hoveredButtonId);
  const hoveredButtonPosition =
    hoveredButtonIndex === -1
      ? null
      : (() => {
          const { startAngle, endAngle } = segmentAngles[hoveredButtonIndex];
          const angleRad = (((startAngle + endAngle) / 2 - 90) * Math.PI) / 180;
          return {
            left: (SIZE + LABEL_RADIUS * 2) / 2 + LABEL_RADIUS * Math.cos(angleRad),
            top: (SIZE + LABEL_RADIUS * 2) / 2 + LABEL_RADIUS * Math.sin(angleRad),
          };
        })();
  return (
    <div
      ref={chartRef}
      className={cn(
        "flex w-full flex-col items-center justify-center ",
        "lg:flex-row lg:items-center lg:justify-center",
      )}
    >
      <div className="flex w-full flex-col items-center gap-6 overflow-hidden md:overflow-visible lg:w-fit">
        <div className="-mb-[250px] lg:-ml-[100px] origin-top md:mb-0 scale-75 md:scale-100">
          <div
            className="relative"
            style={{
              width: SIZE + LABEL_RADIUS * 2,
              height: SIZE + LABEL_RADIUS * 2,
            }}
          >
            <svg
              width={SIZE}
              height={SIZE}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="absolute drop-shadow-2xl"
              style={{ left: LABEL_RADIUS, top: LABEL_RADIUS }}
            >
              <defs>
                <linearGradient
                  id="energyGradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="var(--text)" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="var(--accentOne)" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="var(--accentOne)" stopOpacity="0.8" />
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Energy ring for complete state */}
              {isComplete && <EnergyRing />}

              {/* Segments */}
              {SEGMENTS.map((segment, index) => (
                <SegmentArc
                  key={segment.id}
                  segment={segment}
                  startAngle={segmentAngles[index].startAngle}
                  endAngle={segmentAngles[index].endAngle}
                  isSelected={selectedSegments.has(segment.id)}
                  isHovered={hoveredSegment === segment.id}
                  isComplete={isComplete || completingIndex >= index}
                  onClick={() => toggleSegment(segment.id)}
                  onMouseEnter={() => setHoveredSegment(segment.id)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  hasAnySelection={hasAnySelection}
                />
              ))}
            </svg>

            {/* Center Text */}
            <div
              className="absolute flex flex-col items-center justify-center "
              style={{
                left: LABEL_RADIUS,
                top: LABEL_RADIUS,
                width: SIZE,
                height: SIZE,
              }}
            >
              <AnimatePresence mode="wait">
                {isComplete ? (
                  <motion.div
                    key="complete"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex flex-col items-center text-center"
                  >
                    <span
                      className="text-largeBody font-bold"
                      style={{
                        color: "var(--neutralOne)",
                        textShadow: "0 0 20px color-mix(in srgb, var(--neutralOne) 50%, transparent)",
                      }}
                    >
                      100%
                    </span>
                    <span className="text-smalltext font-medium text-text">
                      System Complete
                    </span>
                    <span className="text-smalltext text-muted-foreground">
                      Ready to Launch
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="progress"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center text-center"
                  >
                    <span className="text-largeBody font-bold text-text">
                      {completionPercentage}%
                    </span>
                    <span className="max-w-[120px] text-smalltext text-text">
                      {hasAnySelection
                        ? "Ready for Launch"
                        : "How complete is your tech stack?"}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tooltip */}
            <AnimatePresence>
              {hoveredSegmentData && hoveredAngle && (
                <Tooltip
                  segment={hoveredSegmentData}
                  isSelected={selectedSegments.has(hoveredSegmentData.id)}
                  position={{
                    x:
                      SIZE / 2 +
                      RADIUS *
                      Math.cos(
                        (((hoveredAngle.startAngle + hoveredAngle.endAngle) /
                          2 -
                          90) *
                          Math.PI) /
                        180,
                      ),
                    y:
                      SIZE / 2 +
                      RADIUS *
                      Math.sin(
                        (((hoveredAngle.startAngle + hoveredAngle.endAngle) /
                          2 -
                          90) *
                          Math.PI) /
                        180,
                      ),
                  }}
                />
              )}
            </AnimatePresence>

            {/* Radial labels - md+ only (positioned around chart) */}
            <div
              className="absolute inset-0 hidden md:block lg:scale-100"
              style={{ pointerEvents: "none" }}
            >
              {SEGMENTS.map((segment, index) => {
                const midAngle =
                  (segmentAngles[index].startAngle +
                    segmentAngles[index].endAngle) /
                  2;
                const angleRad = ((midAngle - 90) * Math.PI) / 180;
                const labelX =
                  (SIZE + LABEL_RADIUS * 2) / 2 +
                  LABEL_RADIUS * Math.cos(angleRad);
                const labelY =
                  (SIZE + LABEL_RADIUS * 2) / 2 +
                  LABEL_RADIUS * Math.sin(angleRad);

                return (
                  <button
                    key={segment.id}
                    type="button"
                    onClick={() => toggleSegment(segment.id)}
                    onMouseEnter={() => setHoveredButtonId(segment.id)}
                    onMouseLeave={() => setHoveredButtonId(null)}
                    onFocus={() => setHoveredButtonId(segment.id)}
                    onBlur={() => setHoveredButtonId(null)}
                    className={cn(
                      "absolute flex items-center gap-3 border border-transparent px-[18px] py-[9px] text-body font-medium transition-all whitespace-nowrap pointer-events-auto lg:gap-2 lg:px-3 lg:py-1.5",
                      selectedSegments.has(segment.id) || isComplete
                        ? "bg-transparent text-text hover:border-accentTwo"
                        : "bg-transparent text-text hover:border-muted-foreground",
                    )}
                    style={{
                      left: labelX,
                      top: labelY,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          selectedSegments.has(segment.id) || isComplete
                            ? segment.color
                            : "color-mix(in srgb, var(--text) 30%, transparent)",
                      }}
                    />
                    {segment.shortName}
                  </button>
                );
              })}
              {hoveredButtonPosition && (
                <p
                  className="pointer-events-none absolute z-30 w-64 bg-neutralOne px-3 py-2 text-center text-smalltext leading-snug text-text"
                  style={{
                    left: hoveredButtonPosition.left,
                    top: hoveredButtonPosition.top,
                    transform: "translate(-50%, 28px)",
                  }}
                >
                  {SEGMENTS[hoveredButtonIndex].description}
                </p>
              )}
            </div>
          </div>
        </div>
        {/* end scale wrapper */}

        {/* Below md: same controls under chart, flex-wrapped and centered */}
        <div className="relative z-10 -mt-28 flex w-full max-w-md flex-wrap justify-center gap-2 px-3 md:hidden">
          {SEGMENTS.map((segment) => (
            <button
              key={`mobile-${segment.id}`}
              type="button"
              aria-pressed={mobileDetailId === segment.id}
              onClick={() =>
                setMobileDetailId((current) => (current === segment.id ? null : segment.id))
              }
              className={cn(
                "flex items-center gap-2 border px-3 py-2 text-smalltext font-medium transition-all",
                selectedSegments.has(segment.id) || isComplete
                  ? "border-accentTwo bg-transparent text-text"
                  : "border-accentTwo bg-transparent text-text hover:border-muted-foreground",
              )}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    selectedSegments.has(segment.id) || isComplete
                      ? segment.color
                      : "color-mix(in srgb, var(--text) 30%, transparent)",
                }}
              />
              {segment.shortName}
            </button>
          ))}
          {mobileDetailId && (
            <p className="basis-full bg-neutralOne px-4 py-3 text-center text-smalltext leading-snug text-text">
              {SEGMENTS.find((segment) => segment.id === mobileDetailId)?.description}
            </p>
          )}
        </div>

        {/* <AnimatePresence>
          {hasAnySelection && !isComplete && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-smalltext text-text"
            >
              Most teams stop here
            </motion.p>
          )}
        </AnimatePresence>
        <motion.button
          onClick={isComplete ? resetSystem : completeSystem}
          className={cn(
            "relative overflow-hidden px-8 py-3 font-semibold transition-all",
            isComplete
              ? "bg-text text-text hover:bg-text/80"
              : "bg-accentThree text-neutralOne hover:brightness-110",
          )}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {!isComplete && (
            <motion.span
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          )}
          <span className="relative">
            {isComplete ? "Reset System" : "Complete the System"}
          </span>
        </motion.button> */}
      </div>

      {/* Below chart below 1024px; to the right of chart at lg+ */}
      <div
        className={cn(
          "flex w-full max-w-xl flex-col gap-4 px-4 text-center",
          "items-center",
          "lg:max-w-none lg:w-2/5 lg:items-start lg:px-0 lg:pr-8 lg:text-left",
        )}
      >
        <h2 className="font-display text-largeBody md:text-heading1 text-center mt-12 md:mt-0 tracking-tight text-text leading-tight">
          Ready for launch?
        </h2>
        <p className="text-body md:text-heading2 text-text mb-4">
          Prototypes and MVPs have never been easier, but are you ready for real users? Hover over the steps in the SDLC to see what you might be missing.
        </p>
        <EmailCapture
          containerClassName="w-full max-w-xl items-center lg:items-start"
          inputWrapperClassName="w-[260px] max-w-full sm:w-[320px] md:w-[378px]"
          buttonClassName="w-[130px] h-[60px] self-center lg:self-start text-text bg-accentOne"
          onValidSubmit={() => setMode?.("form")}
          phId="landing-sdlc-email"
        />
      </div>
    </div>
  );
}
