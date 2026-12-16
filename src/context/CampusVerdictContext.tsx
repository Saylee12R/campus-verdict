"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { COLLEGES, SEED_RESTAURANTS } from "@/data/seed";
import { buildDemoIntegrationPayload, type DemoActionDetails, type DemoActionKind } from "@/lib/integrations";
import {
  getDefaultPersistedState,
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
  type PersistedCampusVerdictState,
} from "@/lib/storage";
import type {
  ActivityItem,
  CampusReview,
  College,
  OccasionOption,
  Restaurant,
  SavedCollection,
  StudentProfile,
} from "@/types/campus-verdict";

export interface NewReviewInput {
  restaurantId: string;
  rating: number;
  occasion: OccasionOption;
  budgetSpent: number;
  comment: string;
  visitVerificationMethod?: string;
}

interface CampusVerdictContextValue {
  hydrated: boolean;
  hasLoadedStorage: boolean;
  colleges: College[];
  activeCollege: College;
  selectedCollegeId: string;
  setSelectedCollegeId: (id: string) => void;
  onboardingCompleted: boolean;
  onboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  completeOnboarding: (patch?: Partial<StudentProfile>) => void;
  skipOnboarding: () => void;
  demoModeActive: boolean;
  demoStep: number;
  setDemoModeActive: (active: boolean) => void;
  setDemoStep: (step: number) => void;
  restaurants: Restaurant[];
  reviews: CampusReview[];
  profile: StudentProfile;
  savedRestaurantIds: string[];
  collections: SavedCollection[];
  helpfulReviewIds: string[];
  recommendationFeedback: Record<string, "yes" | "no">;
  activities: ActivityItem[];
  toastMessage: string | null;
  dismissToast: () => void;
  notify: (msg: string) => void;
  activeModalAction: DemoActionDetails | null;
  openDemoActionModal: (kind: DemoActionKind, restaurant: Restaurant) => void;
  closeDemoActionModal: () => void;
  isSaved: (restaurantId: string) => boolean;
  toggleSaveRestaurant: (restaurantId: string) => void;
  toggleRestaurantInCollection: (collectionId: string, restaurantId: string) => void;
  createCollection: (name: string, description: string) => void;
  toggleHelpfulReview: (reviewId: string) => void;
  submitReview: (input: NewReviewInput) => CampusReview;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  recordRecommendationFeedback: (sessionKey: string, value: "yes" | "no") => void;
  resetDemoData: () => void;
}

const CampusVerdictContext = createContext<CampusVerdictContextValue | null>(
  null
);

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function CampusVerdictProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
  const [state, setState] = useState<PersistedCampusVerdictState>(() =>
    getDefaultPersistedState()
  );
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [demoModeActive, setDemoModeActive] = useState(false);
  const [demoStep, setDemoStep] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModalAction, setActiveModalAction] =
    useState<DemoActionDetails | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const loaded = loadPersistedState();
      setState(loaded);
      setHasLoadedStorage(true);
      if (
        !loaded.onboardingCompleted &&
        !window.location.search.includes("demo=")
      ) {
        setOnboardingOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    savePersistedState(state);
  }, [state, hasLoadedStorage]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const openDemoActionModal = useCallback(
    (kind: DemoActionKind, restaurant: Restaurant) => {
      setActiveModalAction(buildDemoIntegrationPayload(kind, restaurant));
    },
    []
  );

  const closeDemoActionModal = useCallback(() => {
    setActiveModalAction(null);
  }, []);

  const setSelectedCollegeId = useCallback(
    (id: string) => {
      const target = COLLEGES.find((c) => c.id === id);
      if (!target) return;
      if (target.status === "preview") {
        notify(
          `${target.shortName} is in multi-campus expansion preview. Showing IIIT Lucknow pilot data.`
        );
        return;
      }
      setState((prev) => ({ ...prev, selectedCollegeId: id }));
    },
    [notify]
  );

  const activeCollege = useMemo(
    () =>
      COLLEGES.find((c) => c.id === state.selectedCollegeId) ?? COLLEGES[0],
    [state.selectedCollegeId]
  );

  // Merge seeded restaurants with live user review counts/ratings
  const restaurants = useMemo(() => {
    return SEED_RESTAURANTS.map((rest) => {
      const placeReviews = state.reviews.filter(
        (rev) => rev.restaurantId === rest.id
      );
      const userAdded = placeReviews.filter((r) => !r.isDemo);
      if (userAdded.length === 0) return rest;

      const baseWeight = rest.reviewCount;
      const baseSum = rest.campusRating * baseWeight;
      const userSum = userAdded.reduce((sum, r) => sum + r.rating, 0);
      const totalCount = baseWeight + userAdded.length;
      const updatedRating =
        Math.round(((baseSum + userSum) / totalCount) * 10) / 10;
      const verifiedAdded = userAdded.filter((r) => r.visitVerified).length;

      return {
        ...rest,
        campusRating: updatedRating,
        reviewCount: totalCount,
        visitVerifiedCount: rest.visitVerifiedCount + verifiedAdded,
      };
    });
  }, [state.reviews]);

  const isSaved = useCallback(
    (restaurantId: string) => state.savedRestaurantIds.includes(restaurantId),
    [state.savedRestaurantIds]
  );

  const toggleSaveRestaurant = useCallback(
    (restaurantId: string) => {
      const target = SEED_RESTAURANTS.find((r) => r.id === restaurantId);
      setState((prev) => {
        const exists = prev.savedRestaurantIds.includes(restaurantId);
        const nextSaved = exists
          ? prev.savedRestaurantIds.filter((id) => id !== restaurantId)
          : [restaurantId, ...prev.savedRestaurantIds];

        const nextActivities: ActivityItem[] = target
          ? [
              {
                id: `act-${Date.now()}`,
                type: "save",
                title: exists
                  ? `Removed ${target.name} from saved`
                  : `Saved ${target.name}`,
                detail: exists
                  ? "Updated your saved spots list"
                  : `${target.area} • ~₹${target.pricePerPerson}/person`,
                timestampLabel: "Just now",
              },
              ...prev.activities.slice(0, 14),
            ]
          : prev.activities;

        return {
          ...prev,
          savedRestaurantIds: nextSaved,
          activities: nextActivities,
        };
      });
      if (target) {
        const currentlySaved = state.savedRestaurantIds.includes(restaurantId);
        notify(
          currentlySaved
            ? `Removed ${target.name} from saved places`
            : `Saved ${target.name} to your campus list`
        );
      }
    },
    [notify, state.savedRestaurantIds]
  );

  const toggleRestaurantInCollection = useCallback(
    (collectionId: string, restaurantId: string) => {
      const rest = SEED_RESTAURANTS.find((r) => r.id === restaurantId);
      let actionLabel = "Updated collection";
      setState((prev) => {
        const nextCollections = prev.collections.map((col) => {
          if (col.id !== collectionId) return col;
          const exists = col.restaurantIds.includes(restaurantId);
          actionLabel = exists
            ? `Removed ${rest?.name ?? "place"} from "${col.name}"`
            : `Added ${rest?.name ?? "place"} to "${col.name}"`;
          return {
            ...col,
            restaurantIds: exists
              ? col.restaurantIds.filter((id) => id !== restaurantId)
              : [...col.restaurantIds, restaurantId],
          };
        });
        const nextSaved = prev.savedRestaurantIds.includes(restaurantId)
          ? prev.savedRestaurantIds
          : [restaurantId, ...prev.savedRestaurantIds];

        return {
          ...prev,
          collections: nextCollections,
          savedRestaurantIds: nextSaved,
        };
      });
      notify(actionLabel);
    },
    [notify]
  );

  const createCollection = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newCol: SavedCollection = {
        id: `col-${Date.now()}`,
        name: trimmed,
        description:
          description.trim() || "Custom campus hangout collection",
        restaurantIds: [],
      };
      setState((prev) => ({
        ...prev,
        collections: [newCol, ...prev.collections],
        activities: [
          {
            id: `act-${Date.now()}`,
            type: "collection",
            title: `Created collection "${trimmed}"`,
            detail: newCol.description,
            timestampLabel: "Just now",
          },
          ...prev.activities.slice(0, 14),
        ],
      }));
      notify(`Created collection "${trimmed}"`);
    },
    [notify]
  );

  const toggleHelpfulReview = useCallback((reviewId: string) => {
    setState((prev) => {
      const alreadyHelpful = prev.helpfulReviewIds.includes(reviewId);
      const nextHelpfulIds = alreadyHelpful
        ? prev.helpfulReviewIds.filter((id) => id !== reviewId)
        : [...prev.helpfulReviewIds, reviewId];

      const nextReviews = prev.reviews.map((rev) => {
        if (rev.id !== reviewId) return rev;
        return {
          ...rev,
          helpfulCount: Math.max(
            0,
            rev.helpfulCount + (alreadyHelpful ? -1 : 1)
          ),
        };
      });

      const targetRev = prev.reviews.find((r) => r.id === reviewId);
      const nextActivities =
        !alreadyHelpful && targetRev
          ? [
              {
                id: `act-${Date.now()}`,
                type: "helpful" as const,
                title: "Marked campus review helpful",
                detail: `${targetRev.authorPseudonym}'s experience`,
                timestampLabel: "Just now",
              },
              ...prev.activities.slice(0, 14),
            ]
          : prev.activities;

      return {
        ...prev,
        helpfulReviewIds: nextHelpfulIds,
        reviews: nextReviews,
        activities: nextActivities,
      };
    });
  }, []);

  const submitReview = useCallback(
    (input: NewReviewInput): CampusReview => {
      const rest = SEED_RESTAURANTS.find((r) => r.id === input.restaurantId);
      // Visit verification is NEVER automatic just because the student is campus-verified.
      // It is only marked verified if actual verification proof/method is explicitly provided.
      const hasExplicitVisitProof = Boolean(
        input.visitVerificationMethod &&
          input.visitVerificationMethod.trim().length > 0
      );

      const pseudonymBase = state.profile.displayName
        .split(" ")[0]
        .replace(/[^a-zA-Z0-9_]/g, "");

      const newReview: CampusReview = {
        id: `rev-user-${Date.now()}`,
        restaurantId: input.restaurantId,
        collegeId: state.selectedCollegeId,
        authorPseudonym: `${pseudonymBase || "IIITLStudent"}_Campus`,
        dateISO: new Date().toISOString().slice(0, 10),
        dateLabel: "Just now",
        rating: input.rating,
        budgetSpent: input.budgetSpent,
        occasion: input.occasion,
        comment: input.comment.trim(),
        helpfulCount: 0,
        campusVerified:
          state.profile.campusVerificationStatus === "demo-verified",
        visitVerified: hasExplicitVisitProof,
        visitVerificationMethod: hasExplicitVisitProof
          ? input.visitVerificationMethod
          : undefined,
        isDemo: false,
      };

      setState((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
        profile: {
          ...prev.profile,
          placesDiscoveredCount: prev.profile.placesDiscoveredCount + 1,
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            type: "review",
            title: `Shared review for ${rest?.name ?? "a spot"}`,
            detail: `${input.rating}/5 • ₹${input.budgetSpent} • ${
              hasExplicitVisitProof ? "Visit proof attached (demo)" : "Visit unverified"
            }`,
            timestampLabel: "Just now",
          },
          ...prev.activities.slice(0, 14),
        ],
      }));

      notify(
        `Review published for ${rest?.name ?? "spot"} (${
          hasExplicitVisitProof ? "Demo visit proof logged" : "Visit unverified"
        })`
      );
      return newReview;
    },
    [notify, state.profile.campusVerificationStatus, state.profile.displayName, state.selectedCollegeId]
  );

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      notify("Updated student profile & preferences");
    },
    [notify]
  );

  const recordRecommendationFeedback = useCallback(
    (sessionKey: string, value: "yes" | "no") => {
      setState((prev) => ({
        ...prev,
        recommendationFeedback: {
          ...prev.recommendationFeedback,
          [sessionKey]: value,
        },
        activities: [
          {
            id: `act-${Date.now()}`,
            type: "feedback",
            title: `Rated Ask Your Campus results`,
            detail:
              value === "yes"
                ? "Marked recommendations as helpful"
                : "Sent feedback to improve campus picks",
            timestampLabel: "Just now",
          },
          ...prev.activities.slice(0, 14),
        ],
      }));
      notify(
        value === "yes"
          ? "Thanks! Saved that these campus picks helped."
          : "Got it — feedback saved locally to refine suggestions."
      );
    },
    [notify]
  );

  const openOnboarding = useCallback(() => {
    setOnboardingOpen(true);
  }, []);

  const closeOnboarding = useCallback(() => {
    setOnboardingOpen(false);
  }, []);

  const completeOnboarding = useCallback(
    (patch?: Partial<StudentProfile>) => {
      setState((prev) => ({
        ...prev,
        onboardingCompleted: true,
        profile: patch ? { ...prev.profile, ...patch } : prev.profile,
      }));
      setOnboardingOpen(false);
      notify("Welcome to Campus Verdict (IIIT Lucknow pilot)!");
    },
    [notify]
  );

  const skipOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
    }));
    setOnboardingOpen(false);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = resetPersistedState();
    setState({ ...fresh, onboardingCompleted: true });
    notify("Reset Campus Verdict demo data to defaults");
  }, [notify]);

  const value: CampusVerdictContextValue = {
    hydrated,
    hasLoadedStorage,
    colleges: COLLEGES,
    activeCollege,
    selectedCollegeId: state.selectedCollegeId,
    setSelectedCollegeId,
    onboardingCompleted: state.onboardingCompleted,
    onboardingOpen,
    openOnboarding,
    closeOnboarding,
    completeOnboarding,
    skipOnboarding,
    demoModeActive,
    demoStep,
    setDemoModeActive,
    setDemoStep,
    restaurants,
    reviews: state.reviews,
    profile: state.profile,
    savedRestaurantIds: state.savedRestaurantIds,
    collections: state.collections,
    helpfulReviewIds: state.helpfulReviewIds,
    recommendationFeedback: state.recommendationFeedback,
    activities: state.activities,
    toastMessage,
    dismissToast,
    notify,
    activeModalAction,
    openDemoActionModal,
    closeDemoActionModal,
    isSaved,
    toggleSaveRestaurant,
    toggleRestaurantInCollection,
    createCollection,
    toggleHelpfulReview,
    submitReview,
    updateProfile,
    recordRecommendationFeedback,
    resetDemoData,
  };

  return (
    <CampusVerdictContext.Provider value={value}>
      {children}
    </CampusVerdictContext.Provider>
  );
}

export function useCampusVerdict() {
  const ctx = useContext(CampusVerdictContext);
  if (!ctx) {
    throw new Error(
      "useCampusVerdict must be used within CampusVerdictProvider"
    );
  }
  return ctx;
}
