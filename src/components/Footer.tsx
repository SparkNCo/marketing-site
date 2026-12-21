import clsx from "clsx";

export default function Footer({ mode = "index" }: Readonly<{ mode?: string }>) {
  return (
    <footer
      className={clsx("w-full bg-text text-base font-semibold", {
        fixed: mode === "loading" || mode === "bottom",
        relative: mode !== "loading" && mode !== "bottom",
        "bottom-0 left-0": mode === "bottom",
      })}
    >
      <div
        className="
          flex flex-col gap-4 px-6 py-6
          lg:flex-row lg:items-center lg:justify-between lg:gap-10
        "
      >
        <div
          className="
            grid grid-cols-2 gap-y-4 text-center
            lg:flex lg:flex-row lg:items-center lg:justify-around lg:gap-10 lg:text-left lg:flex-1
          "
        >
          <a href="/privacy-policy" className="hover:underline p-2">
            Privacy Policy
          </a>

          <a href="/terms-and-conditions" className="hover:underline p-2">
            Terms and Conditions
          </a>

          <a href="/cookie-policy" className="hover:underline p-2">
            Cookie Policy
          </a>

          <a
            href="mailto:kabir@buildwithspark.co"
            className="hover:underline p-2"
          >
            Contact
          </a>

          <div
            className="hidden lg:inline
              flex flex-col gap-1 text-smalltext text-center
              col-start-2 lg:col-auto lg:text-right
            "
          >
            <span>2026 Spark & Co Technologies Inc.</span>
            <span>Registered in Canada. All rights reserved.</span>
          </div>
        </div>

        <div
          className="flex flex-col gap-1 text-smalltext text-center w-full lg:hidden"
        >
          <span>2026 Spark & Co Technologies Inc.</span>
          <span>Registered in Canada. All rights reserved.</span>
        </div>

        <a
          href="/"
          className="flex shrink-0 items-center justify-center self-center p-2 lg:justify-end lg:self-auto"
          aria-label="spark/co home"
        >
          <img
            src="/buildwithsparkSvg1.svg"
            alt="spark/co"
            className="h-10 w-auto object-contain"
          />
        </a>
      </div>
    </footer>
  );
}
