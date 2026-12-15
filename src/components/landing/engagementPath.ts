export const ENGAGEMENT_PATHS = ["Build", "Modernize", "Scale"] as const;

export type EngagementPath = (typeof ENGAGEMENT_PATHS)[number];

export function isEngagementPath(value: string): value is EngagementPath {
  return (ENGAGEMENT_PATHS as readonly string[]).includes(value);
}
