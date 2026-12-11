import React from "react";
import type { HeroSectionProps } from "../utils/interfaces";
import EmailCapture from "../ui/EmailTemplate/EmailInput";

const HeroSection: React.FC<HeroSectionProps> = ({ setMode }) => {
  return (
    <main className="relative flex justify-center overflow-hidden bg-text px-6 pb-20 pt-8">
      <section
        data-header="light"
        className="relative mt-[25px] flex w-full max-w-[640px] flex-col items-center pb-8 text-center"
      >
        <div className="flex w-full flex-col items-center">
          <h1 className="mb-6 max-w-[520px] text-center font-display text-largeBody font-extrabold leading-tight tracking-tight text-base md:text-heading1">
            Software that&apos;s up to speed
          </h1>
          <p className="mb-6 max-w-[500px] text-center text-body leading-snug text-base md:text-heading2">
            Build <span className="font-bold">[unbreakable]</span> software with{" "}
            <span className="font-bold text-neutralOne">AI supercharged</span>{" "}
            efficiency.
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
          <EmailCapture
            label="Ready to build?"
            buttonClassName="w-[130px] h-[60px] text-text bg-base"
            containerClassName="mb-6 w-full max-w-[420px] items-center"
            inputWrapperClassName="w-full max-w-[380px] md:max-w-full"
            onValidSubmit={() => setMode?.("form")}
          />
        </div>
      </section>
    </main>
  );
};

export default HeroSection;
