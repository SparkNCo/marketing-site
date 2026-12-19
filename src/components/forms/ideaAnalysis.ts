import type { IntakePath } from "../landing/engagementPath";

export type BuildAnalysis = {
  audience: boolean;
  problem: boolean;
  solution: boolean;
};

export type StreamlineAnalysis = {
  process: boolean;
  impact: boolean;
  idea: boolean;
};

export type ScaleAnalysis = {
  team: boolean;
  system: boolean;
  limitations: boolean;
};

export type IdeaAnalysis = Record<string, boolean>;

export type AnalysisTip<T> = {
  key: keyof T;
  text: string;
};

export const EMPTY_BUILD_ANALYSIS: BuildAnalysis = {
  audience: false,
  problem: false,
  solution: false,
};

export const EMPTY_STREAMLINE_ANALYSIS: StreamlineAnalysis = {
  process: false,
  impact: false,
  idea: false,
};

export const EMPTY_SCALE_ANALYSIS: ScaleAnalysis = {
  team: false,
  system: false,
  limitations: false,
};

export const BUILD_TIPS: ReadonlyArray<AnalysisTip<BuildAnalysis>> = [
  { key: "audience", text: "Who is the product for?" },
  { key: "problem", text: "What problem are you fixing?" },
  { key: "solution", text: "How do you intend to fix it?" },
];

export const STREAMLINE_TIPS: ReadonlyArray<AnalysisTip<StreamlineAnalysis>> = [
  { key: "process", text: "What process are you trying to automate?" },
  { key: "impact", text: "What impact does this have on your business?" },
  { key: "idea", text: "How do you think you could optimize it?" },
];

export const SCALE_TIPS: ReadonlyArray<AnalysisTip<ScaleAnalysis>> = [
  { key: "team", text: "Who is currently working on the product?" },
  { key: "system", text: "What system are you working on?" },
  { key: "limitations", text: "What obstacles are you facing?" },
];

export const EMPTY_ANALYSIS_BY_PATH: Record<IntakePath, IdeaAnalysis> = {
  build: EMPTY_BUILD_ANALYSIS,
  streamline: EMPTY_STREAMLINE_ANALYSIS,
  scale: EMPTY_SCALE_ANALYSIS,
};

export const TIPS_BY_PATH: Record<
  IntakePath,
  ReadonlyArray<{ key: string; text: string }>
> = {
  build: BUILD_TIPS,
  streamline: STREAMLINE_TIPS,
  scale: SCALE_TIPS,
};

export function debounceEndpoint(type: IntakePath): string {
  return `/debounce?type=${type}`;
}
