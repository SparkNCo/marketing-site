"use client";

import type { ReactNode } from "react";
import Header from "../Header";
import Footer from "../Footer";
import { AppProvider } from "../../lib/AppProvider";

export default function BlogArticleChrome({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AppProvider>
      <div className="flex min-h-screen flex-col bg-base text-text">
        <Header headerMode="index" />
        <div className="flex-1">{children}</div>
        <Footer mode="index" />
      </div>
    </AppProvider>
  );
}
