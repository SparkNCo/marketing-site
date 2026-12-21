"use client";

import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../lib/AppProvider";
import { getCookieConsent, setCookieConsent } from "../../lib/consent";

type CookieBannerProps = Readonly<{
  /** When set with `onCookieConsentChange`, consent is owned by the parent (e.g. ConsentChatbaseIsland). */
  cookieConsent?: string | null;
  onCookieConsentChange?: (value: string) => void;
}>;

export default function CookieBanner({
  cookieConsent: controlledConsent,
  onCookieConsentChange,
}: CookieBannerProps = {}) {
  const app = useContext(AppContext);
  const [localConsent, setLocalConsent] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [atBottom, setAtBottom] = useState(false);

  const controlled = Boolean(onCookieConsentChange);

  useEffect(() => {
    if (controlled) return;
    setLocalConsent(getCookieConsent());
  }, [controlled]);

  const cookieConsent = controlled
    ? (controlledConsent ?? null)
    : (app?.cookieConsent ?? localConsent);

  useEffect(() => {
    if (cookieConsent) return;

    const timer = setTimeout(() => {
      setVisible(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cookieConsent]);

  useEffect(() => {
    if (cookieConsent) return;

    const updateAtBottom = () => {
      const scrolledToBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      setAtBottom((current) =>
        current === scrolledToBottom ? current : scrolledToBottom,
      );
    };

    updateAtBottom();
    window.addEventListener("scroll", updateAtBottom, { passive: true });
    window.addEventListener("resize", updateAtBottom);
    return () => {
      window.removeEventListener("scroll", updateAtBottom);
      window.removeEventListener("resize", updateAtBottom);
    };
  }, [cookieConsent]);

  // SPA-764: PostHog, the Meta Pixel and the chat follow the choice
  // (components/Consent.astro); a reject also deletes what they stored.
  const accept = () => {
    if (onCookieConsentChange) {
      onCookieConsentChange("accepted");
    } else {
      setCookieConsent("accepted");
      app?.setCookieConsent("accepted");
      setLocalConsent("accepted");
    }
    setVisible(false);
  };

  const reject = () => {
    if (onCookieConsentChange) {
      onCookieConsentChange("rejected");
    } else {
      setCookieConsent("rejected");
      app?.setCookieConsent("rejected");
      setLocalConsent("rejected");
    }
    setVisible(false);
  };

  return (
    // Non-modal dialog: it doesn't take focus or block the page, but screen
    // readers announce it as a named region they can find and act on.
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-description"
      aria-hidden={visible ? undefined : true}
      className={`cookie-banner ${visible ? "show" : ""} ${atBottom ? "inverted" : ""}`}
    >
      <h2 id="cookie-banner-title" className="sr-only">
        Cookie preferences
      </h2>
      <p id="cookie-banner-description">
        We use cookies to improve your experience and analyze site traffic.
        Choose whether to allow optional cookies or view our{" "}
        <a href="/privacy-policy">Privacy Policy</a> to learn more.
      </p>

      <div className="actions">
        <button type="button" className="reject" aria-label="Reject optional cookies" onClick={reject}>
          Reject
        </button>

        <button type="button" className="accept" aria-label="Accept all cookies" onClick={accept}>
          Accept
        </button>
      </div>
    </div>
  );
}
