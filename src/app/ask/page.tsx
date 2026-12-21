"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bookmark,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  GraduationCap,
  MapPin,
  Presentation,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import {
  buildShareableRecommendationText,
  parseNaturalLanguagePlan,
  recommendPlaces,
} from "@/lib/recommender";
import type {
  AtmosphereOption,
  BudgetTier,
  DistanceOption,
  FoodPreferenceOption,
  GroupSizeOption,
  OccasionOption,
  RecommendationPreferences,
  RecommendationResponse,
} from "@/types/campus-verdict";

const BUDGET_OPTIONS: Array<{ value: BudgetTier; label: string }> = [
  { value: "100-200", label: "₹100–₹200" },
  { value: "200-400", label: "₹200–₹400" },
  { value: "400-700", label: "₹400–₹700" },
  { value: "700+", label: "₹700+" },
];

const GROUP_OPTIONS: GroupSizeOption[] = [
  "Solo",
  "2 people",
  "3–4 people",
  "5+ people",
];

const OCCASION_OPTIONS: OccasionOption[] = [
  "Casual hangout",
  "Date",
  "Birthday",
  "Group dinner",
  "Study session",
  "Weekend outing",
];

const ATMOSPHERE_OPTIONS: AtmosphereOption[] = [
  "Quiet",
  "Aesthetic",
  "Lively",
  "Outdoor",
  "Family-friendly",
];

const FOOD_OPTIONS: FoodPreferenceOption[] = [
  "Any",
  "Vegetarian",
  "Non-vegetarian",
  "Cafe",
  "Fast food",
  "Desserts",
];

const DISTANCE_OPTIONS: DistanceOption[] = [
  "Walking distance",
  "Within 3 km",
  "Anywhere nearby",
];

const DEMO_WEEKEND_CAFE_PREFS: RecommendationPreferences = {
  queryText: "Four IIIT Lucknow students want an affordable cafe for a weekend hangout.",
  budget: "200-400",
  groupSize: "3–4 people",
  occasion: "Weekend outing",
  atmosphere: "Aesthetic",
  foodPreference: "Cafe",
  distance: "Within 3 km",
};

const SAMPLE_SCENARIOS = [
  {
    label: "Demo: 4 friends • weekend cafe",
    prefs: DEMO_WEEKEND_CAFE_PREFS,
  },
  {
    label: "Solo study + coffee",
    prefs: {
      queryText: "Quiet study session with chai or coffee",
      budget: "100-200" as BudgetTier,
      groupSize: "Solo" as GroupSizeOption,
      occasion: "Study session" as OccasionOption,
      atmosphere: "Quiet" as AtmosphereOption,
      foodPreference: "Cafe" as FoodPreferenceOption,
      distance: "Walking distance" as DistanceOption,
    },
  },
  {
    label: "5+ birthday dinner",
    prefs: {
      queryText: "Birthday treat for a hostel squad",
      budget: "400-700" as BudgetTier,
      groupSize: "5+ people" as GroupSizeOption,
      occasion: "Birthday" as OccasionOption,
      atmosphere: "Lively" as AtmosphereOption,
      foodPreference: "Any" as FoodPreferenceOption,
      distance: "Anywhere nearby" as DistanceOption,
    },
  },
];

function AskCampusContent({
  initialQuery,
  demoModeParam,
}: {
  initialQuery: string;
  demoModeParam: string;
}) {
  const {
    activeCollege,
    restaurants,
    reviews,
    isSaved,
    toggleSaveRestaurant,
    openDemoActionModal,
    recommendationFeedback,
    recordRecommendationFeedback,
    setDemoModeActive,
    setDemoStep,
    notify,
  } = useCampusVerdict();

  const initialPrefs = useMemo<RecommendationPreferences | null>(() => {
    if (demoModeParam === "weekend-cafe") {
      return DEMO_WEEKEND_CAFE_PREFS;
    }
    if (!initialQuery) return null;
    const parsed = parseNaturalLanguagePlan(initialQuery);
    return {
      queryText: initialQuery,
      budget: parsed.prefs.budget ?? "",
      groupSize: parsed.prefs.groupSize ?? "",
      occasion: parsed.prefs.occasion ?? "",
      atmosphere: parsed.prefs.atmosphere ?? "",
      foodPreference: parsed.prefs.foodPreference ?? "",
      distance: parsed.prefs.distance ?? "",
    };
  }, [initialQuery, demoModeParam]);

  const [prefs, setPrefs] = useState<RecommendationPreferences>(
    () =>
      initialPrefs ?? {
        queryText: "",
        budget: "",
        groupSize: "",
        occasion: "",
        atmosphere: "",
        foodPreference: "",
        distance: "",
      }
  );

  const [submittedPrefs, setSubmittedPrefs] =
    useState<RecommendationPreferences | null>(() => initialPrefs);
  const [resultBatchKey, setResultBatchKey] = useState<number>(1);
  const [sharedTextId, setSharedTextId] = useState<string | null>(null);
  const [sharePreviewText, setSharePreviewText] = useState<string | null>(null);
  const resultsRef = useRef<HTMLElement | null>(null);

  const hasSubmitted = submittedPrefs !== null;
  const response = useMemo<RecommendationResponse | null>(() => {
    if (!submittedPrefs) return null;
    return recommendPlaces(restaurants, reviews, submittedPrefs);
  }, [restaurants, reviews, submittedPrefs]);

  const liveDetectedCues = useMemo(() => {
    const q = prefs.queryText?.trim() ?? "";
    if (q.length < 4) return [];
    return parseNaturalLanguagePlan(q).interpreted;
  }, [prefs.queryText]);

  const toggleChoice = <K extends keyof RecommendationPreferences>(
    key: K,
    value: RecommendationPreferences[K]
  ) => {
    setPrefs((prev) => ({
      ...prev,
      [key]: prev[key] === value ? "" : value,
    }));
  };

  const runRecommendation = (targetPrefs: RecommendationPreferences) => {
    setSubmittedPrefs(targetPrefs);
    setResultBatchKey((k) => k + 1);
    setSharePreviewText(null);
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 60);
  };

  const handleRecommendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runRecommendation(prefs);
  };

  const handleReset = () => {
    const empty: RecommendationPreferences = {
      queryText: "",
      budget: "",
      groupSize: "",
      occasion: "",
      atmosphere: "",
      foodPreference: "",
      distance: "",
    };
    setPrefs(empty);
    setSubmittedPrefs(null);
    setSharePreviewText(null);
  };

  const sessionKey = useMemo(() => {
    return JSON.stringify({
      q: prefs.queryText?.trim() ?? "",
      b: prefs.budget ?? "",
      g: prefs.groupSize ?? "",
      o: prefs.occasion ?? "",
      a: prefs.atmosphere ?? "",
      f: prefs.foodPreference ?? "",
      d: prefs.distance ?? "",
    });
  }, [prefs]);

  const feedbackGiven = recommendationFeedback[sessionKey];

  const handleSharePick = async (
    restaurantId: string,
    sharePayload: string
  ) => {
    setSharePreviewText(sharePayload);
    setSharedTextId(restaurantId);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(sharePayload);
        notify("Copied shareable campus summary to clipboard!");
      } catch {
        notify("Shareable summary ready below to copy.");
      }
    } else {
      notify("Shareable summary ready below.");
    }
  };

  const activeFiltersCount = [
    prefs.budget,
    prefs.groupSize,
    prefs.occasion,
    prefs.atmosphere,
    prefs.foodPreference && prefs.foodPreference !== "Any"
      ? prefs.foodPreference
      : "",
    prefs.distance,
  ].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Conversational Concierge Header */}
      <section className="rounded-[2rem] bg-[#191817] p-6 text-white shadow-xl sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a26] px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask Your Campus • {activeCollege.shortName}
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              “I&apos;m planning to go out, but I don&apos;t know where.”
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#d9d2c8] sm:text-base">
              Pick what matters right now—skip anything you don&apos;t care about.
              Our rule-based campus matcher scores places around{" "}
              {activeCollege.shortName} on budget fit, distance, occasion, vibe,
              and recent student reviews.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDemoModeActive(true);
                setDemoStep(1);
                setPrefs(DEMO_WEEKEND_CAFE_PREFS);
                runRecommendation(DEMO_WEEKEND_CAFE_PREFS);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a26] px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-[#e54917]"
            >
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              Run Live 4-Friends Demo
            </button>
            {SAMPLE_SCENARIOS.slice(1).map((sc) => (
              <button
                key={sc.label}
                type="button"
                onClick={() => {
                  setPrefs(sc.prefs);
                  runRecommendation(sc.prefs);
                }}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#ff5a26] hover:bg-[#ff5a26]"
              >
                Try: {sc.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Interactive Preference Builder */}
        <form
          onSubmit={handleRecommendSubmit}
          aria-labelledby="planner-form-heading"
          className="rounded-[2rem] border border-[#e8e0d3] bg-white p-5 shadow-sm sm:p-7 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#f0e9dd] pb-4">
            <div>
              <h2
                id="planner-form-heading"
                className="font-display text-xl font-bold text-[#191817]"
              >
                Build your outing brief
              </h2>
              <p className="text-xs text-[#5e5952]">
                All fields are optional—select as few or as many as you want.
              </p>
            </div>
            {activeFiltersCount > 0 || prefs.queryText ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-full border border-[#e8e0d3] px-3 py-1.5 text-xs font-semibold text-[#5e5952] hover:bg-[#fbf8f3] hover:text-[#191817]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Reset
              </button>
            ) : null}
          </div>

          <div className="mt-5 space-y-6">
            {/* Conversational text prompt */}
            <div>
              <label
                htmlFor="ask-plan-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Describe your plan (optional)
              </label>
              <input
                id="ask-plan-input"
                type="text"
                value={prefs.queryText ?? ""}
                onChange={(e) =>
                  setPrefs((prev) => ({ ...prev, queryText: e.target.value }))
                }
                placeholder="e.g. Four IIITL friends want an affordable cafe this weekend..."
                className="mt-2 min-h-12 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-4 text-sm text-[#191817] placeholder:text-[#8c847a] focus:border-[#ff5a26] focus:outline-none"
              />
              {liveDetectedCues.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-[#5e5952]">
                    Auto-detected:
                  </span>
                  {liveDetectedCues.map((cue) => (
                    <span
                      key={cue}
                      className="rounded-full bg-[#ffe7dc] px-2.5 py-0.5 font-semibold text-[#b9380f]"
                    >
                      {cue}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Budget per person */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                1. Budget per person <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {BUDGET_OPTIONS.map((opt) => {
                  const selected = prefs.budget === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("budget", opt.value)}
                      className={`min-h-11 rounded-2xl border px-3 py-2 text-sm font-semibold transition ${
                        selected
                          ? "border-[#ff5a26] bg-[#fff0eb] text-[#b9380f]"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#191817] hover:border-[#d5cab7]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Group size */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                2. Group size <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {GROUP_OPTIONS.map((opt) => {
                  const selected = prefs.groupSize === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("groupSize", opt)}
                      className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#191817] bg-[#191817] text-white"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#191817]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Occasion */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                3. Occasion <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {OCCASION_OPTIONS.map((opt) => {
                  const selected = prefs.occasion === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("occasion", opt)}
                      className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#ff5a26] bg-[#ff5a26] text-white"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#ff5a26]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Atmosphere */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                4. Preferred atmosphere{" "}
                <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {ATMOSPHERE_OPTIONS.map((opt) => {
                  const selected = prefs.atmosphere === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("atmosphere", opt)}
                      className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#191817] bg-[#191817] text-white"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#191817]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Food preference */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                5. Food preference{" "}
                <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {FOOD_OPTIONS.map((opt) => {
                  const selected = prefs.foodPreference === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("foodPreference", opt)}
                      className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#ff5a26] bg-[#fff0eb] text-[#b9380f]"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#ff5a26]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Distance */}
            <fieldset>
              <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                6. Distance from IIIT Lucknow{" "}
                <span className="font-normal">(optional)</span>
              </legend>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {DISTANCE_OPTIONS.map((opt) => {
                  const selected = prefs.distance === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChoice("distance", opt)}
                      className={`min-h-11 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                        selected
                          ? "border-[#191817] bg-[#191817] text-white"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#191817]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          <button
            type="submit"
            className="mt-7 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#e54917]"
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            Recommend places
          </button>
        </form>

        {/* Right Recommendation Results */}
        <section
          ref={resultsRef}
          aria-labelledby="recommendation-results-heading"
          aria-live="polite"
          className="lg:col-span-7"
        >
          {!hasSubmitted || !response ? (
            <div className="rounded-[2rem] border border-dashed border-[#d9cebc] bg-white/80 p-8 text-center sm:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffe7dc] text-[#ff5a26]">
                <Sparkles className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2
                id="recommendation-results-heading"
                className="mt-4 font-display text-2xl font-bold text-[#191817]"
              >
                Ready when you are
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5e5952]">
                Choose your budget, group size, occasion, or vibe on the left and
                hit <strong>Recommend places</strong>—or click a quick scenario
                above to see the campus matching engine in action.
              </p>

              <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-4">
                  <p className="text-xs font-bold text-[#ff5a26]">Step 1</p>
                  <p className="mt-1 text-xs font-semibold text-[#191817]">
                    Weighted rule-based match
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5e5952]">
                    Scores budget, distance, vibe, and food preferences transparently.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-4">
                  <p className="text-xs font-bold text-[#ff5a26]">Step 2</p>
                  <p className="mt-1 text-xs font-semibold text-[#191817]">
                    Clear campus reasoning
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5e5952]">
                    Every pick tells you why IIITL students recommend it.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-4">
                  <p className="text-xs font-bold text-[#ff5a26]">Step 3</p>
                  <p className="mt-1 text-xs font-semibold text-[#191817]">
                    Dineout & menu preview
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5e5952]">
                    Save, share, inspect student-pick menus, or demo-book.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    id="recommendation-results-heading"
                    className="font-display text-2xl font-extrabold text-[#191817]"
                  >
                    Top {response.results.length} campus recommendations
                  </h2>
                  <p className="text-xs text-[#5e5952]">
                    Ranked by preference fit, budget compatibility, distance, and
                    recent IIIT Lucknow feedback (rule-based scorer).
                  </p>
                </div>
              </div>

              {response.interpretedFromText && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#e8e0d3] bg-white px-4 py-3 text-xs">
                  <span className="font-bold text-[#191817]">
                    Detected from your plan:
                  </span>
                  {response.interpretedFromText.map((pill) => (
                    <span
                      key={pill}
                      className="rounded-full bg-[#ffe7dc] px-2.5 py-1 font-semibold text-[#b9380f]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              )}

              {response.fallbackNotice && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#f5c451] bg-[#fff9e6] p-4 text-sm text-[#5c450d]">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#c28a0e]"
                    aria-hidden="true"
                  />
                  <p>{response.fallbackNotice}</p>
                </div>
              )}

              {/* Shareable text preview box when user clicks Share */}
              {sharePreviewText && (
                <div className="rounded-2xl border border-[#191817] bg-[#191817] p-4 text-xs text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#f5c451]">
                      Shareable Campus Recommendation Summary
                    </span>
                    <button
                      type="button"
                      onClick={() => setSharePreviewText(null)}
                      className="text-white/70 hover:text-white"
                    >
                      Hide
                    </button>
                  </div>
                  <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed text-[#e5dfd6]">
                    {sharePreviewText}
                  </pre>
                </div>
              )}

              <div key={resultBatchKey} className="space-y-5">
                {response.results.map((item, idx) => {
                  const { restaurant } = item;
                  const saved = isSaved(restaurant.id);
                  const shareText = buildShareableRecommendationText(
                    restaurant,
                    item.explanation
                  );

                  return (
                    <article
                      key={restaurant.id}
                      style={{ animationDelay: `${idx * 55}ms` }}
                      className="cv-fade-up overflow-hidden rounded-[2rem] border border-[#e8e0d3] bg-white shadow-[0_10px_30px_-16px_rgba(25,24,23,0.16)]"
                    >
                      <div className="grid sm:grid-cols-12">
                        <div className="relative aspect-[16/10] sm:col-span-5 sm:aspect-auto">
                          <img
                            src={restaurant.image}
                            alt={restaurant.imageAlt}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute left-3 top-3 rounded-full bg-[#191817]/90 px-3 py-1 text-xs font-bold text-white">
                            #{idx + 1} Pick
                          </span>
                          <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-extrabold text-[#191817] shadow">
                            {item.matchPercentage}% Match
                          </span>
                          <span
                            className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow ${
                              item.exactMatch
                                ? "bg-[#15803d] text-white"
                                : "bg-[#f5c451] text-[#191817]"
                            }`}
                          >
                            {item.exactMatch ? "Exact match" : "Close alternative"}
                          </span>
                        </div>

                        <div className="flex flex-col p-5 sm:col-span-7 sm:p-6">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <Link
                                href={`/places/${restaurant.slug}`}
                                className="font-display text-xl font-extrabold text-[#191817] hover:text-[#ff5a26]"
                              >
                                {restaurant.name}
                              </Link>
                              <p className="mt-0.5 text-xs font-medium text-[#5e5952]">
                                {restaurant.cuisine} • {restaurant.area}
                              </p>
                            </div>
                            {restaurant.campusRating !== null ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#15803d] px-2.5 py-1 text-xs font-bold text-white">
                                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                                {restaurant.campusRating.toFixed(1)}
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full border border-[#dfd5c5] bg-[#fbf8f3] px-2.5 py-1 text-[11px] font-bold text-[#5e5952]">
                                Be first to review
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-[#191817]">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                                item.breakdown.budgetMatch
                                  ? "bg-[#dcfce7] text-[#15803d]"
                                  : "bg-[#fff9e6] text-[#7a5a12]"
                              }`}
                            >
                              <Wallet className="h-3 w-3" aria-hidden="true" />
                              {item.budgetCompatibilityLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#5e5952]">
                              <MapPin className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                              {restaurant.distanceLabel} ({restaurant.travelNote})
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#5e5952]">
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              {restaurant.reviewCount > 0
                                ? `${restaurant.reviewCount} campus reviews`
                                : "No campus reviews yet"}
                            </span>
                          </div>

                          {/* Matched Tags */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {restaurant.trendingTag && (
                              <span className="rounded-full bg-[#ffe7dc] px-2.5 py-0.5 text-[11px] font-semibold text-[#b9380f]">
                                {restaurant.trendingTag}
                              </span>
                            )}
                            {item.matchedCriteria.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d]"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                {tag}
                              </span>
                            ))}
                          </div>

                          {/* Why your campus recommends this + Occasion Match */}
                          <div className="mt-4 space-y-2 rounded-2xl border border-[#ede4d6] bg-[#fbf8f3] p-3.5">
                            <div>
                              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#ff5a26]">
                                Why your campus recommends this
                              </p>
                              <p className="mt-1 text-sm leading-relaxed text-[#2b2927]">
                                {item.explanation}
                              </p>
                            </div>
                            <p className="border-t border-[#ece3d5] pt-2 text-xs font-medium text-[#191817]">
                              {item.occasionReason}
                            </p>
                            {item.mismatchNotes.length > 0 && (
                              <p className="text-xs font-medium text-[#7a5a12]">
                                Heads up: {item.mismatchNotes.join(" • ")}
                              </p>
                            )}
                          </div>

                          {/* Recent Campus Review Snippet (visibly marked Demo review) */}
                          {item.recentReview && (
                            <div className="mt-3 rounded-2xl border border-[#f0e9dd] bg-white px-3.5 py-2.5 text-xs">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#191817]">
                                  Recent: {item.recentReview.authorPseudonym} •{" "}
                                  {item.recentReview.dateLabel}
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {item.recentReview.isDemo && (
                                    <span className="rounded-full bg-[#f3ede2] px-2 py-0.5 text-[10px] font-semibold text-[#5e5952]">
                                      Demo review
                                    </span>
                                  )}
                                  {item.recentReview.campusVerified && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe7dc] px-2 py-0.5 text-[10px] font-semibold text-[#b9380f]">
                                      <GraduationCap className="h-2.5 w-2.5" aria-hidden="true" />
                                      IIITL
                                    </span>
                                  )}
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      item.recentReview.visitVerified
                                        ? "bg-[#dcfce7] text-[#15803d]"
                                        : "bg-[#f6f3ed] text-[#5e5952]"
                                    }`}
                                  >
                                    {item.recentReview.visitVerified ? (
                                      <>
                                        <ShieldCheck className="h-2.5 w-2.5" aria-hidden="true" />
                                        Visit verified
                                      </>
                                    ) : (
                                      <>
                                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                                        Visit unverified
                                      </>
                                    )}
                                  </span>
                                </div>
                              </div>
                              <p className="mt-1 line-clamp-2 text-[#4a453f]">
                                “{item.recentReview.comment}” (Spent ~₹
                                {item.recentReview.budgetSpent})
                              </p>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            <Link
                              href={`/places/${restaurant.slug}`}
                              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#191817] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#2b2927]"
                            >
                              View place
                            </Link>

                            <button
                              type="button"
                              onClick={() => toggleSaveRestaurant(restaurant.id)}
                              aria-pressed={saved}
                              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                                saved
                                  ? "border-[#ff5a26] bg-[#fff0eb] text-[#c93b0e]"
                                  : "border-[#dfd5c5] bg-white text-[#191817] hover:bg-[#fbf8f3]"
                              }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`}
                                aria-hidden="true"
                              />
                              {saved ? "Saved" : "Save place"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openDemoActionModal("dineout", restaurant)
                              }
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#ffd2bf] bg-[#fff5f0] px-3.5 py-2 text-xs font-bold text-[#c93b0e] transition hover:bg-[#ffe7dc]"
                            >
                              <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Book on Dineout (Demo)
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                openDemoActionModal("menu", restaurant)
                              }
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#dfd5c5] bg-white px-3.5 py-2 text-xs font-bold text-[#191817] transition hover:bg-[#fbf8f3]"
                            >
                              <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />
                              Explore menu (Demo)
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleSharePick(restaurant.id, shareText)
                              }
                              aria-label={`Share ${restaurant.name} summary`}
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#dfd5c5] bg-white px-3 py-2 text-xs font-semibold text-[#5e5952] hover:text-[#191817]"
                            >
                              {sharedTextId === restaurant.id ? (
                                <Copy className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                              ) : (
                                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Share
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Persisted "Was this helpful?" feedback bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e8e0d3] bg-white p-5">
                <div>
                  <p className="font-display text-base font-bold text-[#191817]">
                    Was this helpful?
                  </p>
                  <p className="text-xs text-[#5e5952]">
                    Your rating is saved locally to tune {activeCollege.shortName}{" "}
                    recommendations.
                  </p>
                </div>

                {feedbackGiven ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-4 py-2 text-xs font-bold text-[#15803d]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Feedback saved ({feedbackGiven === "yes" ? "Helpful" : "Needs tuning"})
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        recordRecommendationFeedback(sessionKey, "yes", prefs)
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dfd5c5] bg-[#fbf8f3] px-4 py-2 text-xs font-bold text-[#191817] transition hover:border-[#15803d] hover:bg-[#dcfce7] hover:text-[#15803d]"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      Yes, nailed it
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        recordRecommendationFeedback(sessionKey, "no", prefs)
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dfd5c5] bg-[#fbf8f3] px-4 py-2 text-xs font-bold text-[#191817] transition hover:border-[#ff5a26] hover:bg-[#fff0eb] hover:text-[#c93b0e]"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                      Not quite
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function AskCampusWithParams() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const demoModeParam = searchParams.get("demo") ?? "";
  return (
    <AskCampusContent
      key={`${initialQuery}-${demoModeParam}`}
      initialQuery={initialQuery}
      demoModeParam={demoModeParam}
    />
  );
}

export default function AskYourCampusPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#5e5952]">
          Loading Ask Your Campus planner...
        </div>
      }
    >
      <AskCampusWithParams />
    </Suspense>
  );
}
