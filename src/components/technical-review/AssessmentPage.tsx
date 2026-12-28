import Footer from "../Footer";
import { AppProvider } from "../../lib/AppProvider";
import { AssessmentFlow } from "./AssessmentFlow";

// Public /assessment page (SPA-586): a free self-serve assessment that finds
// the gaps in a product and invites people who need help to a free consult
// or code review.
export default function AssessmentPage() {
  return (
    <AppProvider>
      {/* Column at least one screen tall, so the footer stays at the bottom
          while the questionnaire loads or a page is short. */}
      <div className="flex min-h-screen flex-col bg-base text-text font-body">
        <div className="mx-auto w-full max-w-3xl px-6 pt-8 pb-2 lg:px-0">
          <a
            href="/"
            aria-label="spark/co home"
            className="inline-flex items-center gap-1"
          >
            <img
              src="/buildwithsparkSvg2.svg"
              alt=""
              className="h-12 w-12 object-contain"
            />
            <span className="text-body font-logo tracking-tight text-text sm:text-heading2 pb-1">
              spark/co
            </span>
          </a>
        </div>
        <main id="main-content" tabIndex={-1} className="flex-1 pb-12 pt-4 outline-none md:pb-24">
          <div className="mx-auto max-w-3xl px-6 lg:px-0">
            <AssessmentFlow />
          </div>
        </main>
        <Footer mode="index" />
      </div>
    </AppProvider>
  );
}
