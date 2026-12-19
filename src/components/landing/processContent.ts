import type { EngagementPath } from "./engagementPath";

export const PROCESS_VIDEO_URL = "https://www.youtube.com/watch?v=gSd9tSn4i3s";

export type ProcessVideo = {
  title: string;
  href: string;
};

export type ProcessStep = {
  id: string;
  title: string;
  description: string;
  videos: ProcessVideo[];
};

function videos(...titles: string[]): ProcessVideo[] {
  return titles.map((title) => ({ title, href: PROCESS_VIDEO_URL }));
}

const BUILD_STEPS: ProcessStep[] = [
  {
    id: "build-discover",
    title: "Discover and Scope",
    description:
      "We turn your idea or prototype into a clear, prioritized scope so everyone agrees on what ships first.",
    videos: videos("Kick Off a Project", "Request a Feature"),
  },
  {
    id: "build-architecture",
    title: "Review and Plan the Architecture",
    description:
      "We review your prototype's code and design the architecture it needs to handle real users, data and growth.",
    videos: videos("Platform Documentation", "Architecture Diagnostic Report [New]"),
  },
  {
    id: "build-cycles",
    title: "Build in Short Cycles",
    description:
      "Engineers and AI agents ship working software in short sprints, while you review progress and adjust requirements as you go.",
    videos: videos("Change a Requirement", "Know What Ships When"),
  },
  {
    id: "build-harden",
    title: "Test and Harden",
    description:
      "We test the whole product, fix defects, and harden security and performance so it holds up under real-world use.",
    videos: videos(
      "Review and Sign Off",
      "Delivery Quality and Speed",
      "E2E Test Results per Release [New]",
    ),
  },
  {
    id: "build-launch",
    title: "Launch and Support",
    description:
      "We deploy to production, monitor it, and stay on to fix issues and ship improvements once real users arrive.",
    videos: videos("Ask Across All Your Data", "Ask What's Going On", "Notifications"),
  },
];

const MODERNIZE_STEPS: ProcessStep[] = [
  {
    id: "streamline-audit",
    title: "Audit Your Current Setup",
    description:
      "We assess your existing systems, data and processes to find what's slowing you down and where modernizing pays off most.",
    videos: videos("Ask Across All Your Data"),
  },
  {
    id: "streamline-plan",
    title: "Prioritize and Plan",
    description:
      "We rank improvements by business impact and effort, then agree on a phased roadmap with clear scope and timing.",
    videos: videos("Kick Off a Project", "Request a Feature"),
  },
  {
    id: "streamline-build",
    title: "Build and Integrate",
    description:
      "We build the new systems and connect them to the tools you already use, releasing in small, reviewable increments.",
    videos: videos("Change a Requirement", "Know What Ships When"),
  },
  {
    id: "streamline-migrate",
    title: "Migrate and Train",
    description:
      "We move your data and workflows over safely, document everything, and train your team to use the new systems.",
    videos: videos("Platform Documentation", "Review and Sign Off"),
  },
  {
    id: "streamline-run",
    title: "Run and Improve",
    description:
      "We monitor performance, answer questions about your systems, and keep improving them as your business changes.",
    videos: videos(
      "Ask What's Going On",
      "Delivery Quality and Speed",
      "Onboard, Allocate and Bill",
    ),
  },
];

const SCALE_STEPS: ProcessStep[] = [
  {
    id: "scale-baseline",
    title: "Baseline How You Deliver Today",
    description:
      "We measure your current speed, quality and visibility, and review your architecture, so improvements are tracked against a real starting point.",
    videos: videos("Ask Across All Your Data", "Architecture Diagnostic Report [New]"),
  },
  {
    id: "scale-plug-in",
    title: "Choose How We Plug In",
    description:
      "You pick the model that fits: forward-deployed engineers with the platform included, or the platform alone, hosted or self-hosted.",
    videos: videos(
      "Kick Off a Project",
      "Linear / Jira Sync and Import",
      "Self-Hosted Deployment (Docker) [In dev]",
    ),
  },
  {
    id: "scale-rollout",
    title: "Roll Out Structured AI Delivery",
    description:
      "We introduce AI-assisted workflows with clear requirements, change handling and engineering standards your team can trust and follow.",
    videos: videos("Change a Requirement", "Request a Feature"),
  },
  {
    id: "scale-visible",
    title: "Make Progress Visible",
    description:
      "Stakeholders see what's happening and when it ships through live dashboards, delivery metrics and release timelines, without chasing status updates.",
    videos: videos(
      "Ask What's Going On",
      "Delivery Quality and Speed",
      "Know What Ships When",
    ),
  },
  {
    id: "scale-capacity",
    title: "Review and Adjust Capacity",
    description:
      "We review results regularly, sign off completed work, and adjust team size, onboarding and billing to match your needs.",
    videos: videos(
      "Platform Documentation",
      "Review and Sign Off",
      "Onboard, Allocate and Bill",
    ),
  },
];

export const PROCESS_BY_PATH: Record<EngagementPath, ProcessStep[]> = {
  Build: BUILD_STEPS,
  Streamline: MODERNIZE_STEPS,
  Scale: SCALE_STEPS,
};

export function youtubeEmbedUrl(href: string) {
  const url = new URL(href);
  const id = url.searchParams.get("v");
  return id ? `https://www.youtube.com/embed/${id}` : href;
}
