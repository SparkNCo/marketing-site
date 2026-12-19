export const ENGAGEMENT_PATHS = ["Build", "Streamline", "Scale"] as const;

export type EngagementPath = (typeof ENGAGEMENT_PATHS)[number];

export const INTAKE_PATHS = ["build", "streamline", "scale"] as const;

export type IntakePath = (typeof INTAKE_PATHS)[number];

export function isEngagementPath(value: string): value is EngagementPath {
  return (ENGAGEMENT_PATHS as readonly string[]).includes(value);
}

export function parseIntakePath(value: string | null | undefined): IntakePath | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  return (INTAKE_PATHS as readonly string[]).includes(normalized)
    ? (normalized as IntakePath)
    : null;
}

export function intakePathFromEngagement(path: EngagementPath): IntakePath {
  return path.toLowerCase() as IntakePath;
}

export function engagementPathFromIntake(path: IntakePath): EngagementPath {
  return `${path.charAt(0).toUpperCase()}${path.slice(1)}` as EngagementPath;
}
