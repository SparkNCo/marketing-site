"use client";
import { useEffect, useRef, useState } from "react";
import ProcessSectionMobile from "./ProcessSectionMobile";
import { ProcessStepItem, TimelineLine } from "./ProcessItems";
import ProcessHeading from "./ProcessHeading";
import ProcessVideos from "./ProcessVideos";
import type { EngagementPath } from "./engagementPath";
import { PROCESS_BY_PATH } from "./processContent";

export default function ProcessSection({
  isMobile,
  selectedPath,
  onSelectPath,
}: Readonly<{
  isMobile: boolean;
  selectedPath: EngagementPath | null;
  onSelectPath: (path: EngagementPath) => void;
}>) {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const path = selectedPath ?? "Build";
  const steps = PROCESS_BY_PATH[path];

  useEffect(() => {
    if (isMobile) return;

    const observers: IntersectionObserver[] = [];

    const updateActiveStep = () => {
      const viewportCenter = window.innerHeight / 2;

      let closestStep = 0;
      let closestDistance = Infinity;

      stepRefs.current.forEach((stepElement, index) => {
        if (!stepElement) return;

        const rect = stepElement.getBoundingClientRect();
        const stepCenter = rect.top + rect.height / 2;
        const distance = Math.abs(stepCenter - viewportCenter);

        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

        if (isVisible && distance < closestDistance) {
          closestDistance = distance;
          closestStep = index;
        }
      });

      setActiveStep((prev) => (closestStep === prev ? prev : closestStep));
    };

    stepRefs.current.forEach((stepElement) => {
      if (!stepElement) return;

      const observer = new IntersectionObserver(updateActiveStep, {
        threshold: [0, 1],
      });

      observer.observe(stepElement);
      observers.push(observer);
    });

    updateActiveStep();

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [isMobile, path]);

  if (isMobile) {
    return (
      <ProcessSectionMobile selectedPath={path} onSelectPath={onSelectPath} />
    );
  }

  const currentStep = steps[activeStep];

  return (
    <section className="bg-base  relative  ">
      <div className="w-full">
        <div className="grid grid-cols-[180px_1fr] md:grid-cols-[340px_1fr] lg:grid-cols-12 w-full ">
          {/* LEFT SIDE */}
          <div className="lg:col-span-5 pr-2 md:pr-4 relative z-10 w-full max-w-[460px] pb-[100%] pl-8 mx-auto">
            <TimelineLine className="left-[58px] md:left-[64px] lg:left-[64px] top-[8%] bottom-[8%]" />

            {steps.map((step, index) => {
              const isFocused = index === activeStep;

              return (
                <div
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  className={`grid grid-cols-[40px_40px_1fr] items-center my-10 md:my-20 min-h-[200px] md:min-h-[300px] transition-all duration-300 
              ${
                isFocused
                  ? "opacity-100 blur-0 scale-100 translate-x-0 md:-translate-x-[26px]"
                  : "opacity-90 blur-[2px] scale-[0.8] md:scale-[0.6] -translate-x-[45px] lg:translate-x-[-61px] xl:translate-x-[-72px]"
              }`}
                >
                  <ProcessStepItem
                    index={index}
                    title={step.title}
                    isActive={isFocused}
                  />
                </div>
              );
            })}
          </div>

          {/* RIGHT SIDE */}
          <div className="relative flex w-full flex-col text-text md:min-h-[200vh] lg:col-span-7">
            <div className="sticky top-[150px] flex h-[calc(100vh-150px)] flex-col">
              <div className="flex h-full min-h-0 w-full flex-col items-center lg:items-start">
                <ProcessHeading
                  value={path}
                  onChange={onSelectPath}
                  className="w-full text-largeBody text-text md:mb-0 md:text-heading1 lg:mb-0 pb-2"
                />
                <div className="mb-4 flex w-full items-end font-semibold text-heading2">
                  {currentStep?.title}
                </div>

                <p className="mb-6 pr-4 text-body xl:w-4/5">
                  {currentStep?.description}
                </p>

                {currentStep ? <ProcessVideos videos={currentStep.videos} /> : null}

                <div className="relative min-h-0 w-full flex-1 self-stretch overflow-x-clip max-w-[100%] max-h-[700px]">
                  <img
                    src="/dashboard.png"
                    alt="Process visual"
                    className="absolute bottom-0 right-0 h-full w-auto max-w-none translate-x-[15%] translate-y-[10%]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
