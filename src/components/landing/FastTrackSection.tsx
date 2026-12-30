"use client";
import { useRef } from "react";
import type { HeroSectionProps } from "../utils/interfaces";
import EmailCapture from "../ui/EmailTemplate/EmailInput";

const FastTrackSection: React.FC<HeroSectionProps> = ({ setMode }) => {
  const sectionRef = useRef<HTMLDivElement>(null);

  return (
    <section
      ref={sectionRef}
      className="flex flex-col items-center justify-center bg-transparent text-center py-24 h-[900px] md:min-h-[1100px]"
    >
      <h2 className="font-display tracking-tight text-base leading-tight text-largeBody md:text-heading1 ">
        Fast Track Your Success
      </h2>

      <p className="mt-4 mb-10 w-full max-w-[650px] px-4 text-center text-body font-normal leading-snug text-base">
        Streamline your software development process and ignite your business
        potential.
      </p>

      <EmailCapture
        containerClassName="max-w-xl w-full items-center"
        inputWrapperClassName="w-[260px] sm:w-[320px] md:w-[378px]"
        buttonClassName="w-[130px] h-[60px] self-center text-text bg-accentOne"
        onValidSubmit={() => setMode?.("form")}
        phId="landing-fast-track-email"
      />
    </section>
  );
};

export default FastTrackSection;
