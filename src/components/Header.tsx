"use client";

import { useEffect, useState } from "react";
import { useApp } from "../lib/AppProvider";
import LoginPopover from "./headerComponents/LoginPopover";

export default function Header({
  headerMode,
  offsetTop = 0,
}: Readonly<{
  headerMode?: "index" | "form";
  offsetTop?: number;
}>) {
  const { user, logout } = useApp();
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (headerMode === "form") {
      setMode("dark");
      setHidden(false);
      // Keep header fixed and visible on proposal flows - avoids transform
      // conflicts with centered layout and overlap with page content.
      return;
    }

    // normal behavior (index mode)
    const handleScroll = () => {
      setMode(window.scrollY > 128 ? "dark" : "light");
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headerMode]);

  return (
    <header
      className={`
        fixed left-1/2 z-50 w-full max-w-4xl px-4
        -translate-x-1/2 transition-all duration-300
        ${hidden ? "-translate-y-24 opacity-0 pointer-events-none" : "translate-y-0 opacity-100"}
      `}
      style={{ top: `calc(1.5rem + ${offsetTop}px)` }}
    >
      <div
        className={`relative  rounded px-6 py-2
        flex items-center justify-between
        shadow-lg backdrop-blur-md transition-colors duration-300
        ${
          mode === "dark"
            ? "bg-text text-text"
            : "bg-base text-text"
        }`}
      >
        {/* Logo */}
        <div className="w-12 h-12 flex items-center justify-center z-10">
          <a href="/">
            <img
              src={mode === "dark" ? "/icon.svg" : "/icon2.svg"}
              alt="spark/co"
              className="w-full h-full object-contain"
            />
          </a>
        </div>

        {/* Title */}
        <h1
          className={`text-body sm:text-heading2 font-display font-extrabold z-10 tracking-tight ${
            mode === "dark" ? "text-base" : "text-text"
          }`}
        >
          spark/co
        </h1>

        {/* Auth */}
        {user ? (
          <div className="flex items-center gap-3 z-10">
            <div
              className={`h-9 w-9 hidden md:flex items-center justify-center font-bold ${
                mode === "dark" ? "bg-base text-text" : "bg-text text-base"
              }`}
            >
              {user.email?.charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              onClick={logout}
              className={`text-smalltext border-none px-6 py-2 transition hover:opacity-90 cursor-pointer ${
                mode === "dark" ? "bg-base text-text" : "bg-text text-base"
              }`}
            >
              Logout
            </button>
          </div>
        ) : (
          <LoginPopover mode={mode} />
        )}
      </div>
    </header>
  );
}
