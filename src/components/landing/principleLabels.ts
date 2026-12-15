/** Display title → Contentful tags that should match when that principle is selected. */
export const PRINCIPLE_CONTENTFUL_TAGS: Record<string, string[]> = {
  "Integrated SDLC": ["Integrated SDLC", "Full Orchestration"],
  "Scalable Architecture": ["Scalable Architecture", "Built to Scale"],
  "Stakeholder Clarity": ["Stakeholder Clarity", "Business Transparency"],
  "AI-Assisted Delivery": ["AI-Assisted Delivery", "AI as Infrastructure"],
};

export function contentfulTagsForPrinciple(label: string): string[] {
  return PRINCIPLE_CONTENTFUL_TAGS[label] ?? [label];
}
