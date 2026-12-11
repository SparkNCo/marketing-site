import React from "react";
import type { HeroSectionProps } from "../utils/interfaces";
import EmailCapture from "../ui/EmailTemplate/EmailInput";
import SquaresGridLayout from "../layouts/GridLayout";
import { useResponsiveCellSize } from "../utils/useResponsiveCellSize";
import { HeroSectionV1SquaresConfig } from "../SquareConfig";

const HeroSectionV1: React.FC<HeroSectionProps> = ({ setMode }) => {
  const cellSize = useResponsiveCellSize();

  return (
    <SquaresGridLayout
      squares={HeroSectionV1SquaresConfig}
      background="var(--base)"
      width="100%"
      cellSize={cellSize}
      className="h-[590px] md:h-[620px] lg:h-[auto] xl:h-[830px]"
      indexLayout={0}
      indexComponent={1}
    >
    <main className="flex flex-col lg:flex-row overflow-hidden justify-start mx-6 lg:mx-16 relative">
      {/* <div className="absolute top-0 left-0 w-full h-[95px] bg-text w-[100vw] " /> */}

      <section
        data-header="light"
        className="
          relative
          w-full lg:w-1/2
          mt-[25px] 
          min-h-[535px] lg:min-h-[800px]
          flex flex-col items-start 
        "
      >
        <div className="w-full flex flex-col items-start ">
          {/* TITLE */}
          <h1 className="font-display text-largeBody md:text-heading1 font-extrabold tracking-tight text-base mb-6 leading-tight max-w-[520px]">
            Software that&apos;s up to speed
          </h1>
          {/* SUBTITLE */}
          <p className="text-body md:text-largeBody mb-6 text-base leading-snug max-w-[500px] ">
            Build <span className="font-bold">[unbreakable]</span> software with{" "}
            <span className="font-bold text-neutralOne">AI supercharged</span>{" "}
            efficiency.
          </p>
          {/* TECH ICONS */}
          <div className="flex items-center gap-5 mb-10">
            {[
              { src: "/awsIcon.png", alt: "AWS" },
              { src: "/gcpIcon.png", alt: "Google Cloud" },
              { src: "/azureIcon.png", alt: "Azure" },
              { src: "/sbaseIcon.png", alt: "Supabase" },
            ].map((tech) => (
              <div
                key={tech.alt}
                className="w-10 h-10 lg:w-12 lg:h-12 flex items-center justify-center"
              >
                <img
                  src={tech.src}
                  alt={tech.alt}
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
          </div>
          <EmailCapture
            label="Ready to build?"
            buttonClassName="w-[130px] h-[60px] text-text bg-base"
            containerClassName="mb-6 w-full max-w-[420px]"
            inputWrapperClassName="max-w-[380px] md:max-w-full "
            onValidSubmit={() => setMode?.("form")}
          />
        </div>
      </section>
    </main>
    </SquaresGridLayout>
  );
};

export default HeroSectionV1;
