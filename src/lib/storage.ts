import {
  SEED_ACTIVITIES,
  SEED_COLLECTIONS,
  SEED_PROFILE,
  SEED_REVIEWS,
} from "@/data/seed";
import type {
  ActivityItem,
  CampusReview,
  SavedCollection,
  StudentProfile,
} from "@/types/campus-verdict";

export interface PersistedCampusVerdictState {
  version: number;
  selectedCollegeId: string;
  onboardingCompleted: boolean;
  profile: StudentProfile;
  savedRestaurantIds: string[];
  collections: SavedCollection[];
  reviews: CampusReview[];
  helpfulReviewIds: string[];
  recommendationFeedback: Record<string, "yes" | "no">;
  activities: ActivityItem[];
}

const STORAGE_KEY = "campus_verdict_state_v1";

export function getDefaultPersistedState(): PersistedCampusVerdictState {
  return {
    version: 1,
    selectedCollegeId: "iiit-lucknow",
    onboardingCompleted: false,
    profile: SEED_PROFILE,
    savedRestaurantIds: ["ganjaria-rooftop", "chai-circuit", "brick-oven"],
    collections: SEED_COLLECTIONS,
    reviews: SEED_REVIEWS,
    helpfulReviewIds: [],
    recommendationFeedback: {},
    activities: SEED_ACTIVITIES,
  };
}

export function loadPersistedState(): PersistedCampusVerdictState {
  if (typeof window === "undefined") {
    return getDefaultPersistedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedCampusVerdictState>;
    if (!parsed || parsed.version !== 1) return getDefaultPersistedState();
    const defaults = getDefaultPersistedState();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile ?? {}) },
      collections: Array.isArray(parsed.collections)
        ? parsed.collections
        : defaults.collections,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : defaults.reviews,
      savedRestaurantIds: Array.isArray(parsed.savedRestaurantIds)
        ? parsed.savedRestaurantIds
        : defaults.savedRestaurantIds,
      helpfulReviewIds: Array.isArray(parsed.helpfulReviewIds)
        ? parsed.helpfulReviewIds
        : defaults.helpfulReviewIds,
      activities: Array.isArray(parsed.activities)
        ? parsed.activities
        : defaults.activities,
      recommendationFeedback:
        parsed.recommendationFeedback &&
        typeof parsed.recommendationFeedback === "object"
          ? parsed.recommendationFeedback
          : {},
    };
  } catch {
    return getDefaultPersistedState();
  }
}

export function savePersistedState(state: PersistedCampusVerdictState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage restriction errors cleanly
  }
}

export function resetPersistedState(): PersistedCampusVerdictState {
  const defaults = getDefaultPersistedState();
  savePersistedState(defaults);
  return defaults;
}
