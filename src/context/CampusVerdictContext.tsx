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
import {
  buildDemoIntegrationPayload,
  type DemoActionDetails,
  type DemoActionKind,
} from "@/lib/integrations";
import {
  getDefaultPersistedState,
  loadPersistedState,
  resetPersistedState,
  savePersistedState,
  type PersistedCampusVerdictState,
} from "@/lib/storage";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  createSavedCollectionDb,
  fetchPublicCatalog,
  fetchUserWorkspace,
  insertCampusReview,
  setCollectionItemDb,
  setHelpfulVoteDb,
  setSavedPlace,
  submitCollegeMembership,
  upsertRecommendationFeedbackDb,
  upsertStudentProfile,
} from "@/lib/supabase/repository";
import type {
  ActivityItem,
  CampusReview,
  College,
  CollegeMembership,
  OccasionOption,
  RecommendationPreferences,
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

export type BackendMode =
  | "supabase-authenticated"
  | "supabase-guest"
  | "demo-fallback";

export interface AuthUserSummary {
  id: string;
  email?: string;
}

interface CampusVerdictContextValue {
  hydrated: boolean;
  hasLoadedStorage: boolean;
  isSupabaseEnabled: boolean;
  remoteCatalogConnected: boolean;
  backendMode: BackendMode;
  authUser: AuthUserSummary | null;
  authLoading: boolean;
  catalogLoading: boolean;
  catalogError: string | null;
  retryCatalogLoad: () => Promise<void>;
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
  memberships: CollegeMembership[];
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
  toggleRestaurantInCollection: (
    collectionId: string,
    restaurantId: string
  ) => void;
  createCollection: (name: string, description: string) => void;
  toggleHelpfulReview: (reviewId: string) => void;
  submitReview: (input: NewReviewInput) => CampusReview;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  recordRecommendationFeedback: (
    sessionKey: string,
    value: "yes" | "no",
    preferences?: RecommendationPreferences
  ) => void;
  resetDemoData: () => void;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error?: string }>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signInWithMagicLink: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  requestCollegeVerification: (params: {
    collegeId: string;
    verificationMethod: "college_email_domain" | "student_id_review";
    collegeEmail?: string;
    evidenceNote?: string;
  }) => Promise<{ error?: string }>;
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

  const isSupabaseEnabled = isSupabaseConfigured();
  const [state, setState] = useState<PersistedCampusVerdictState>(() =>
    getDefaultPersistedState()
  );
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  // Remote Supabase catalog + auth state
  const [remoteColleges, setRemoteColleges] = useState<College[] | null>(null);
  const [remoteRestaurants, setRemoteRestaurants] = useState<
    Restaurant[] | null
  >(null);
  const [remoteCatalogConnected, setRemoteCatalogConnected] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(
    isSupabaseEnabled
  );
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseEnabled);
  const [memberships, setMemberships] = useState<CollegeMembership[]>([]);

  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [demoModeActive, setDemoModeActive] = useState(false);
  const [demoStep, setDemoStep] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModalAction, setActiveModalAction] =
    useState<DemoActionDetails | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const loadSupabaseCatalog = useCallback(async (skipInitialLoadingState = false) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      if (!skipInitialLoadingState) setCatalogLoading(false);
      return;
    }
    if (!skipInitialLoadingState) {
      setCatalogLoading(true);
      setCatalogError(null);
    }
    try {
      const catalog = await fetchPublicCatalog(supabase);
      if (catalog.colleges.length === 0 || catalog.restaurants.length === 0) {
        setRemoteCatalogConnected(false);
        setCatalogError(
          "Supabase connected, but public tables have 0 seeded rows. Run supabase/seed.sql in Supabase SQL Editor. Showing local demo catalog meanwhile."
        );
      } else {
        setRemoteColleges(catalog.colleges);
        setRemoteRestaurants(catalog.restaurants);
        setRemoteCatalogConnected(true);
        setState((prev) => ({
          ...prev,
          reviews: catalog.reviews,
        }));
        setCatalogError(null);
      }
    } catch (err) {
      setRemoteCatalogConnected(false);
      const msg =
        err instanceof Error
          ? err.message
          : "Could not reach Supabase database";
      setCatalogError(
        `Supabase schema/connection issue (${msg}). Showing local demo dataset.`
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadUserWorkspace = useCallback(
    async (user: AuthUserSummary) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      try {
        const ws = await fetchUserWorkspace(supabase, user.id);
        let resolvedProfile = ws.profile;
        if (!resolvedProfile) {
          resolvedProfile = await upsertStudentProfile(supabase, user.id, {
            displayName: user.email?.split("@")[0] || "Campus Student",
            collegeId: "iiit-lucknow",
          });
        }
        setMemberships(ws.memberships);
        setState((prev) => ({
          ...prev,
          profile: resolvedProfile,
          selectedCollegeId: resolvedProfile.collegeId ?? prev.selectedCollegeId,
          onboardingCompleted: resolvedProfile.onboardingCompleted ?? true,
          savedRestaurantIds: ws.savedRestaurantIds,
          collections: ws.collections,
          helpfulReviewIds: ws.helpfulReviewIds,
          recommendationFeedback: ws.recommendationFeedback,
        }));
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Workspace load failed";
        notify(`Could not sync student workspace: ${msg}`);
      }
    },
    [notify]
  );

  // Initial client hydration + Supabase session setup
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

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    fetchPublicCatalog(supabase)
      .then((catalog) => {
        if (cancelled) return;
        if (catalog.colleges.length === 0 || catalog.restaurants.length === 0) {
          setRemoteCatalogConnected(false);
          setCatalogError(
            "Supabase connected, but public tables have 0 seeded rows. Run supabase/seed.sql in Supabase SQL Editor. Showing local demo catalog meanwhile."
          );
          return;
        }
        setRemoteColleges(catalog.colleges);
        setRemoteRestaurants(catalog.restaurants);
        setRemoteCatalogConnected(true);
        setState((prev) => ({
          ...prev,
          reviews: catalog.reviews,
        }));
        setCatalogError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setRemoteCatalogConnected(false);
        const msg =
          err instanceof Error
            ? err.message
            : "Could not reach Supabase database";
        setCatalogError(
          `Supabase schema/connection issue (${msg}). Showing local demo dataset.`
        );
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (cancelled) return;
        const sessionUser = data.session?.user;
        if (sessionUser) {
          const summary = {
            id: sessionUser.id,
            email: sessionUser.email ?? undefined,
          };
          setAuthUser(summary);
          void loadUserWorkspace(summary);
        }
        setAuthLoading(false);
      })
      .catch(() => {
        if (!cancelled) setAuthLoading(false);
      });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const sessionUser = session?.user;
        if (sessionUser) {
          const summary = {
            id: sessionUser.id,
            email: sessionUser.email ?? undefined,
          };
          setAuthUser(summary);
          void loadUserWorkspace(summary);
        } else {
          setAuthUser(null);
          setMemberships([]);
        }
      }
    );

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      authListener.subscription.unsubscribe();
    };
  }, [loadUserWorkspace]);

  // Persist local state ONLY in fallback demo mode (or guest UX preferences without overwriting remote reviews)
  useEffect(() => {
    if (!hasLoadedStorage) return;
    if (authUser) return;
    if (isSupabaseEnabled && remoteCatalogConnected) {
      savePersistedState({
        ...state,
        reviews: loadPersistedState().reviews,
      });
      return;
    }
    if (isSupabaseEnabled && catalogError) {
      // Never silently migrate live Supabase data to localStorage after a DB error
      return;
    }
    savePersistedState(state);
  }, [state, hasLoadedStorage, authUser, isSupabaseEnabled, remoteCatalogConnected, catalogError]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const backendMode: BackendMode = useMemo(() => {
    if (!isSupabaseEnabled) return "demo-fallback";
    if (authUser) return "supabase-authenticated";
    return "supabase-guest";
  }, [isSupabaseEnabled, authUser]);

  const colleges = useMemo(
    () => remoteColleges ?? COLLEGES,
    [remoteColleges]
  );

  const baseRestaurants = useMemo(
    () => remoteRestaurants ?? SEED_RESTAURANTS,
    [remoteRestaurants]
  );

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
      const target = colleges.find((c) => c.id === id);
      if (!target) return;
      if (target.status === "preview") {
        notify(
          `${target.shortName} is in multi-campus expansion preview. Showing IIIT Lucknow pilot data.`
        );
        return;
      }
      setState((prev) => ({ ...prev, selectedCollegeId: id }));
      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void upsertStudentProfile(supabase, authUser.id, {
          collegeId: id,
        }).catch((err) => {
          notify(
            `Could not update active campus in Supabase: ${
              err instanceof Error ? err.message : "Database error"
            }`
          );
        });
      }
    },
    [colleges, notify, authUser]
  );

  const activeCollege = useMemo(
    () =>
      colleges.find((c) => c.id === state.selectedCollegeId) ?? colleges[0],
    [colleges, state.selectedCollegeId]
  );

  // Merge seeded/remote restaurants with newly added live user review counts/ratings
  const restaurants = useMemo(() => {
    return baseRestaurants.map((rest) => {
      const placeReviews = state.reviews.filter(
        (rev) => rev.restaurantId === rest.id
      );
      const userAdded = placeReviews.filter((r) => !r.isDemo);
      if (userAdded.length === 0) return rest;

      const baseWeight = rest.reviewCount;
      const baseSum = (rest.campusRating ?? 0) * baseWeight;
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
  }, [baseRestaurants, state.reviews]);

  const isSaved = useCallback(
    (restaurantId: string) => state.savedRestaurantIds.includes(restaurantId),
    [state.savedRestaurantIds]
  );

  const toggleSaveRestaurant = useCallback(
    (restaurantId: string) => {
      const target = baseRestaurants.find((r) => r.id === restaurantId);
      const currentlySaved = state.savedRestaurantIds.includes(restaurantId);
      const shouldSave = !currentlySaved;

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

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void setSavedPlace(supabase, authUser.id, restaurantId, shouldSave)
          .then(() => {
            if (target) {
              notify(
                shouldSave
                  ? `Saved ${target.name} to your Supabase profile`
                  : `Removed ${target.name} from saved places`
              );
            }
          })
          .catch((err) => {
            setState((prev) => ({
              ...prev,
              savedRestaurantIds: currentlySaved
                ? prev.savedRestaurantIds.includes(restaurantId)
                  ? prev.savedRestaurantIds
                  : [restaurantId, ...prev.savedRestaurantIds]
                : prev.savedRestaurantIds.filter((id) => id !== restaurantId),
            }));
            notify(
              `Could not sync saved place: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          });
        return;
      }

      if (target) {
        notify(
          isSupabaseEnabled
            ? `${currentlySaved ? "Removed" : "Saved"} ${target.name} locally — sign in on My Profile to save to Supabase`
            : currentlySaved
            ? `Removed ${target.name} from saved places`
            : `Saved ${target.name} to your campus list`
        );
      }
    },
    [
      baseRestaurants,
      notify,
      state.savedRestaurantIds,
      authUser,
      isSupabaseEnabled,
    ]
  );

  const toggleRestaurantInCollection = useCallback(
    (collectionId: string, restaurantId: string) => {
      const rest = baseRestaurants.find((r) => r.id === restaurantId);
      const targetCol = state.collections.find((c) => c.id === collectionId);
      const currentlyInCol =
        targetCol?.restaurantIds.includes(restaurantId) ?? false;
      const shouldAdd = !currentlyInCol;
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

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void Promise.all([
          setCollectionItemDb(supabase, collectionId, restaurantId, shouldAdd),
          shouldAdd
            ? setSavedPlace(supabase, authUser.id, restaurantId, true)
            : Promise.resolve(),
        ])
          .then(() => notify(actionLabel))
          .catch((err) => {
            setState((prev) => ({
              ...prev,
              collections: prev.collections.map((col) => {
                if (col.id !== collectionId) return col;
                return {
                  ...col,
                  restaurantIds: currentlyInCol
                    ? col.restaurantIds.includes(restaurantId)
                      ? col.restaurantIds
                      : [...col.restaurantIds, restaurantId]
                    : col.restaurantIds.filter((id) => id !== restaurantId),
                };
              }),
            }));
            notify(
              `Collection sync failed: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          });
        return;
      }

      notify(actionLabel);
    },
    [baseRestaurants, notify, state.collections, authUser]
  );

  const createCollection = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void createSavedCollectionDb(
          supabase,
          authUser.id,
          trimmed,
          description.trim() || "Custom campus hangout collection"
        )
          .then((created) => {
            setState((prev) => ({
              ...prev,
              collections: [created, ...prev.collections],
              activities: [
                {
                  id: `act-${Date.now()}`,
                  type: "collection",
                  title: `Created collection "${trimmed}"`,
                  detail: created.description,
                  timestampLabel: "Just now",
                },
                ...prev.activities.slice(0, 14),
              ],
            }));
            notify(`Created collection "${trimmed}" in Supabase`);
          })
          .catch((err) => {
            notify(
              `Could not create collection: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          });
        return;
      }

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
    [notify, authUser]
  );

  const toggleHelpfulReview = useCallback(
    (reviewId: string) => {
      const alreadyHelpful = state.helpfulReviewIds.includes(reviewId);
      const shouldVote = !alreadyHelpful;

      setState((prev) => {
        const wasHelpful = prev.helpfulReviewIds.includes(reviewId);
        const nextHelpfulIds = wasHelpful
          ? prev.helpfulReviewIds.filter((id) => id !== reviewId)
          : [...prev.helpfulReviewIds, reviewId];

        const nextReviews = prev.reviews.map((rev) => {
          if (rev.id !== reviewId) return rev;
          return {
            ...rev,
            helpfulCount: Math.max(
              0,
              rev.helpfulCount + (wasHelpful ? -1 : 1)
            ),
          };
        });

        const targetRev = prev.reviews.find((r) => r.id === reviewId);
        const nextActivities =
          !wasHelpful && targetRev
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

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void setHelpfulVoteDb(supabase, authUser.id, reviewId, shouldVote).catch(
          (err) => {
            setState((prev) => ({
              ...prev,
              helpfulReviewIds: alreadyHelpful
                ? prev.helpfulReviewIds.includes(reviewId)
                  ? prev.helpfulReviewIds
                  : [...prev.helpfulReviewIds, reviewId]
                : prev.helpfulReviewIds.filter((id) => id !== reviewId),
              reviews: prev.reviews.map((rev) =>
                rev.id === reviewId
                  ? {
                      ...rev,
                      helpfulCount: Math.max(
                        0,
                        rev.helpfulCount + (alreadyHelpful ? 1 : -1)
                      ),
                    }
                  : rev
              ),
            }));
            notify(
              `Could not persist helpful vote: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          }
        );
      }
    },
    [state.helpfulReviewIds, authUser, notify]
  );

  const submitReview = useCallback(
    (input: NewReviewInput): CampusReview => {
      const rest = baseRestaurants.find((r) => r.id === input.restaurantId);
      const hasExplicitVisitProof = Boolean(
        input.visitVerificationMethod &&
          input.visitVerificationMethod.trim().length > 0
      );

      const pseudonymBase = state.profile.displayName
        .split(" ")[0]
        .replace(/[^a-zA-Z0-9_]/g, "");
      const authorPseudonym = `${pseudonymBase || "IIITLStudent"}_Campus`;

      // Campus verification is true ONLY when verified (or demo-verified in local demo mode).
      // Visit verification is NEVER auto-granted from campus membership.
      const isCampusVerified = authUser
        ? state.profile.campusVerificationStatus === "verified"
        : state.profile.campusVerificationStatus === "demo-verified";

      const tempId = `rev-user-${Date.now()}`;
      const optimisticReview: CampusReview = {
        id: tempId,
        restaurantId: input.restaurantId,
        collegeId: state.selectedCollegeId,
        userId: authUser?.id ?? null,
        authorPseudonym,
        dateISO: new Date().toISOString().slice(0, 10),
        dateLabel: "Just now",
        rating: input.rating,
        budgetSpent: input.budgetSpent,
        occasion: input.occasion,
        comment: input.comment.trim(),
        helpfulCount: 0,
        campusVerified: isCampusVerified,
        visitVerified: false,
        visitVerificationMethod: hasExplicitVisitProof
          ? input.visitVerificationMethod
          : undefined,
        visitProofStatus: hasExplicitVisitProof ? "pending_review" : "none",
        isDemo: false,
      };

      setState((prev) => ({
        ...prev,
        reviews: [optimisticReview, ...prev.reviews],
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
              hasExplicitVisitProof
                ? "Visit proof pending verification"
                : "Visit unverified"
            }`,
            timestampLabel: "Just now",
          },
          ...prev.activities.slice(0, 14),
        ],
      }));

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void insertCampusReview(supabase, {
          userId: authUser.id,
          restaurantId: input.restaurantId,
          collegeId: state.selectedCollegeId,
          authorPseudonym,
          rating: input.rating,
          occasion: input.occasion,
          budgetSpent: input.budgetSpent,
          comment: input.comment,
          visitVerificationMethod: input.visitVerificationMethod,
        })
          .then((savedReview) => {
            setState((prev) => ({
              ...prev,
              reviews: prev.reviews.map((r) =>
                r.id === tempId ? savedReview : r
              ),
            }));
            notify(
              `Review saved to Supabase for ${rest?.name ?? "spot"} (${
                hasExplicitVisitProof
                  ? "Visit proof pending review"
                  : "Visit unverified"
              })`
            );
          })
          .catch((err) => {
            setState((prev) => ({
              ...prev,
              reviews: prev.reviews.filter((r) => r.id !== tempId),
            }));
            notify(
              `Review save failed: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          });
        return optimisticReview;
      }

      notify(
        isSupabaseEnabled
          ? `Saved locally only — sign in on My Profile to publish "${rest?.name ?? "spot"}" review to PostgreSQL`
          : `Review published for ${rest?.name ?? "spot"} (${
              hasExplicitVisitProof
                ? "Visit proof pending verification"
                : "Visit unverified"
            })`
      );
      return optimisticReview;
    },
    [
      baseRestaurants,
      notify,
      state.profile.campusVerificationStatus,
      state.profile.displayName,
      state.selectedCollegeId,
      authUser,
      isSupabaseEnabled,
    ]
  );

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void upsertStudentProfile(supabase, authUser.id, patch)
          .then((updated) => {
            setState((prev) => ({ ...prev, profile: updated }));
            notify("Saved student profile to Supabase");
          })
          .catch((err) => {
            notify(
              `Profile update failed: ${
                err instanceof Error ? err.message : "Database error"
              }`
            );
          });
        return;
      }

      notify("Updated student profile & preferences");
    },
    [notify, authUser]
  );

  const recordRecommendationFeedback = useCallback(
    (
      sessionKey: string,
      value: "yes" | "no",
      preferences?: RecommendationPreferences
    ) => {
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

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void upsertRecommendationFeedbackDb(supabase, {
          userId: authUser.id,
          collegeId: state.selectedCollegeId,
          sessionKey,
          preferences: preferences ?? {},
          helpful: value === "yes",
        }).catch((err) => {
          notify(
            `Could not sync recommendation feedback: ${
              err instanceof Error ? err.message : "Database error"
            }`
          );
        });
      }

      notify(
        value === "yes"
          ? "Thanks! Saved that these campus picks helped."
          : "Got it — feedback saved to refine suggestions."
      );
    },
    [notify, authUser, state.selectedCollegeId]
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

      const supabase = getSupabaseBrowserClient();
      if (supabase && authUser) {
        void upsertStudentProfile(supabase, authUser.id, {
          ...(patch ?? {}),
          onboardingCompleted: true,
        }).catch((err) => {
          notify(
            `Could not save onboarding preferences to Supabase: ${
              err instanceof Error ? err.message : "Database error"
            }`
          );
        });
      }

      notify("Welcome to Campus Verdict (IIIT Lucknow pilot)!");
    },
    [notify, authUser]
  );

  const skipOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
    }));
    setOnboardingOpen(false);
    const supabase = getSupabaseBrowserClient();
    if (supabase && authUser) {
      void upsertStudentProfile(supabase, authUser.id, {
        onboardingCompleted: true,
      }).catch(() => {});
    }
  }, [authUser]);

  const resetDemoData = useCallback(() => {
    const fresh = resetPersistedState();
    setState({ ...fresh, onboardingCompleted: true });
    notify("Reset Campus Verdict demo data to defaults");
  }, [notify]);

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase credentials are not configured." };
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { error: error.message };
      notify("Signed in with Supabase");
      return {};
    },
    [notify]
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName: string
    ): Promise<{ error?: string; needsConfirmation?: boolean }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase credentials are not configured." };
      }
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback?next=/profile`
          : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: { display_name: displayName.trim() || "Campus Student" },
        },
      });
      if (error) return { error: error.message };
      if (!data.session) {
        notify("Check your inbox to confirm your email and activate sync.");
        return { needsConfirmation: true };
      }
      notify("Student account created in Supabase!");
      return {};
    },
    [notify]
  );

  const signInWithMagicLink = useCallback(
    async (email: string): Promise<{ error?: string }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase credentials are not configured." };
      }
      const emailRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback?next=/profile`
          : undefined;
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo },
      });
      if (error) return { error: error.message };
      notify("Magic link sent! Open the link in your email to sign in.");
      return {};
    },
    [notify]
  );

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    setMemberships([]);
    const local = loadPersistedState();
    setState(local);
    notify("Signed out — switched to local demo workspace");
  }, [notify]);

  const requestCollegeVerification = useCallback(
    async (params: {
      collegeId: string;
      verificationMethod: "college_email_domain" | "student_id_review";
      collegeEmail?: string;
      evidenceNote?: string;
    }): Promise<{ error?: string }> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase || !authUser) {
        return {
          error:
            "Sign in with your Supabase student account first to submit college verification.",
        };
      }
      try {
        const membership = await submitCollegeMembership(supabase, {
          userId: authUser.id,
          ...params,
        });
        setMemberships((prev) => {
          const rest = prev.filter((m) => m.id !== membership.id);
          return [membership, ...rest];
        });
        await loadUserWorkspace(authUser);
        notify(
          membership.status === "verified"
            ? "College membership verified via confirmed institutional email!"
            : "Membership request saved as Pending Review (unverified until confirmed)."
        );
        return {};
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : "Could not submit verification request",
        };
      }
    },
    [authUser, loadUserWorkspace, notify]
  );

  const value: CampusVerdictContextValue = {
    hydrated,
    hasLoadedStorage,
    isSupabaseEnabled,
    remoteCatalogConnected,
    backendMode,
    authUser,
    authLoading,
    catalogLoading,
    catalogError,
    retryCatalogLoad: loadSupabaseCatalog,
    colleges,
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
    memberships,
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
    signInWithPassword,
    signUpWithEmail,
    signInWithMagicLink,
    signOut,
    requestCollegeVerification,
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
