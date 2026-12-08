import type { en } from "@/i18n/en";

type ReportCategory = keyof typeof en.report.categories;
type SupplyItem = keyof typeof en.supplies.items;

export interface DepartmentProfile {
  reportCategories: ReportCategory[];
  supplies: SupplyItem[];
}

/**
 * What the employee workspace offers depends on where the person works.
 * Keyed by department slug; unknown/new departments use the default.
 */
const PROFILES: Record<string, DepartmentProfile> = {
  hotel: {
    reportCategories: ["room", "linen", "equipment", "cleaning", "safety", "other"],
    supplies: ["towels", "linen", "cleaningProducts", "amenities", "uniforms", "other"],
  },
  restaurant: {
    reportCategories: ["kitchen", "spill", "equipment", "safety", "other"],
    supplies: ["foodItems", "glassware", "cleaningProducts", "paper", "uniforms", "other"],
  },
  amenities: {
    reportCategories: ["equipment", "cleaning", "safety", "other"],
    supplies: ["towels", "cleaningProducts", "tools", "other"],
  },
  "general-maintenance": {
    reportCategories: ["equipment", "safety", "other"],
    supplies: ["tools", "cleaningProducts", "other"],
  },
};

const DEFAULT_PROFILE: DepartmentProfile = {
  reportCategories: ["equipment", "cleaning", "safety", "other"],
  supplies: ["cleaningProducts", "paper", "tools", "other"],
};

export function getDepartmentProfile(slug?: string): DepartmentProfile {
  return (slug && PROFILES[slug]) || DEFAULT_PROFILE;
}
