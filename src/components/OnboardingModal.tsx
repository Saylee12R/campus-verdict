"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  GraduationCap,
  MapPin,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { useDialogLightDismiss } from "@/lib/useDialogLightDismiss";
import type { BudgetTier, FoodPreferenceOption } from "@/types/campus-verdict";

const BUDGET_CHOICES: Array<{ value: BudgetTier; label: string; hint: string }> = [
  { value: "100-200", label: "₹100–₹200", hint: "Chai, momos, thalis" },
  { value: "200-400", label: "₹200–₹400", hint: "Cafes, waffles, bowls" },
  { value: "400-700", label: "₹400–₹700", hint: "Pizzas, biryani, group treats" },
  { value: "700+", label: "₹700+", hint: "Special occasions" },
];

const FOOD_CHOICES: FoodPreferenceOption[] = [
  "Any",
  "Cafe",
  "Vegetarian",
  "Non-vegetarian",
  "Fast food",
  "Desserts",
];

export function OnboardingModal() {
  const router = useRouter();
  const {
    colleges,
    activeCollege,
    profile,
    onboardingOpen,
    completeOnboarding,
    skipOnboarding,
    notify,
  } = useCampusVerdict();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [selectedCampus, setSelectedCampus] = useState(activeCollege.id);
  const [budget, setBudget] = useState<BudgetTier>(profile.defaultBudget);
  const [foodPref, setFoodPref] = useState<FoodPreferenceOption>(
    profile.defaultFoodPreference
  );

  useDialogLightDismiss(dialogRef, skipOnboarding);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (onboardingOpen && !dialog.open) {
      dialog.showModal();
    } else if (!onboardingOpen && dialog.open) {
      dialog.close();
    }
  }, [onboardingOpen]);

  const handleFinish = (goToAsk: boolean) => {
    const cleanedName = displayName.trim() || profile.displayName;
    completeOnboarding({
      displayName: cleanedName,
      defaultBudget: budget,
      defaultFoodPreference: foodPref,
    });
    if (goToAsk) {
      router.push("/ask");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="onboarding-title"
      onCancel={(e) => {
        e.preventDefault();
        skipOnboarding();
      }}
      className="w-[min(94vw,35rem)] rounded-[2rem] border border-[#e8e0d3] bg-white p-0 text-[#191817] shadow-2xl"
    >
      <div className="p-6 sm:p-7">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ff5a26] text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a26]">
                Welcome to Campus Verdict • Step {step} of 3
              </p>
              <p className="text-xs text-[#5e5952]">
                Demo student setup (no password or ID upload)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={skipOnboarding}
            aria-label="Skip onboarding"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e0d3] text-[#5e5952] hover:bg-[#fbf8f3] hover:text-[#191817]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 grid grid-cols-3 gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition ${
                idx <= step ? "bg-[#ff5a26]" : "bg-[#efe8dc]"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="mt-6">
            <h1
              id="onboarding-title"
              className="font-display text-2xl font-extrabold tracking-tight text-[#191817]"
            >
              Pick your campus & demo handle
            </h1>
            <p className="mt-1.5 text-sm text-[#5e5952]">
              Recommendations come from students at your own college—not generic
              city-wide star averages.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                  Select campus
                </p>
                <div className="mt-2 grid gap-2">
                  {colleges.map((col) => {
                    const isPilot = col.status === "active";
                    const selected = selectedCampus === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          if (!isPilot) {
                            notify(
                              `${col.shortName} is in expansion preview. IIIT Lucknow is the live competition pilot.`
                            );
                            return;
                          }
                          setSelectedCampus(col.id);
                        }}
                        className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                          selected
                            ? "border-[#ff5a26] bg-[#fff5f0]"
                            : "border-[#e8e0d3] bg-[#fbf8f3] hover:border-[#d5cab7]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <MapPin
                            className={`h-4 w-4 ${
                              selected ? "text-[#ff5a26]" : "text-[#5e5952]"
                            }`}
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-bold text-[#191817]">
                              {col.shortName}
                            </p>
                            <p className="text-xs text-[#5e5952]">
                              {col.campusArea}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isPilot
                              ? "bg-[#dcfce7] text-[#15803d]"
                              : "bg-white text-[#5e5952]"
                          }`}
                        >
                          {isPilot ? "Live Pilot" : "Preview"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="onboarding-display-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
                >
                  Demo student display name
                </label>
                <input
                  id="onboarding-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Aarav (IIITL '27)"
                  className="mt-1.5 min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-4 text-sm font-semibold text-[#191817] focus:border-[#ff5a26] focus:outline-none"
                />
                <p className="mt-1 flex items-center gap-1 text-[11px] text-[#5e5952]">
                  <GraduationCap className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                  Demo verification only; reviews keep your real identity private.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6">
            <h1
              id="onboarding-title"
              className="font-display text-2xl font-extrabold tracking-tight text-[#191817]"
            >
              Set your default outing taste
            </h1>
            <p className="mt-1.5 text-sm text-[#5e5952]">
              We’ll save these locally to personalize your profile and speed up
              future recommendations.
            </p>

            <div className="mt-5 space-y-5">
              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                  Typical per-person budget
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {BUDGET_CHOICES.map((b) => (
                    <button
                      key={b.value}
                      type="button"
                      aria-pressed={budget === b.value}
                      onClick={() => setBudget(b.value)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        budget === b.value
                          ? "border-[#ff5a26] bg-[#fff5f0]"
                          : "border-[#e8e0d3] bg-[#fbf8f3] hover:border-[#d5cab7]"
                      }`}
                    >
                      <span className="block text-sm font-bold text-[#191817]">
                        {b.label}
                      </span>
                      <span className="block text-[11px] text-[#5e5952]">
                        {b.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                  Food preference
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FOOD_CHOICES.map((food) => (
                    <button
                      key={food}
                      type="button"
                      aria-pressed={foodPref === food}
                      onClick={() => setFoodPref(food)}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        foodPref === food
                          ? "border-[#191817] bg-[#191817] text-white"
                          : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f]"
                      }`}
                    >
                      <Utensils className="h-3 w-3" aria-hidden="true" />
                      {food}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-6">
            <h1
              id="onboarding-title"
              className="font-display text-2xl font-extrabold tracking-tight text-[#191817]"
            >
              Meet “Ask Your Campus”
            </h1>
            <p className="mt-1.5 text-sm text-[#5e5952]">
              Don’t scroll 50 generic listings when planning a night out. Tell
              Campus Verdict your budget, group size, and occasion—and get 3–5
              campus-explained picks.
            </p>

            <div className="mt-5 space-y-2.5 rounded-3xl border border-[#e8e0d3] bg-[#fbf8f3] p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff5a26] text-xs font-bold text-white">
                  1
                </span>
                <p className="text-xs leading-relaxed text-[#2b2927]">
                  <strong>Describe your plan</strong> in plain English (e.g.
                  “Four IIITL friends want an affordable cafe this weekend”).
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#191817] text-xs font-bold text-white">
                  2
                </span>
                <p className="text-xs leading-relaxed text-[#2b2927]">
                  <strong>See why it fits</strong> with match score, budget
                  compatibility, distance from IIITL gate, and recent campus
                  reviews.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#15803d] text-xs font-bold text-white">
                  3
                </span>
                <p className="text-xs leading-relaxed text-[#2b2927]">
                  <strong>Proceed to Dineout or Swiggy</strong> (conceptual demo
                  handoff) once your group agrees.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e9dd] pt-4">
          <button
            type="button"
            onClick={skipOnboarding}
            className="text-xs font-bold text-[#5e5952] hover:text-[#191817] hover:underline"
          >
            Skip onboarding
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="min-h-11 rounded-full border border-[#dfd5c5] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
              >
                Back
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#191817] px-5 py-2 text-xs font-bold text-white hover:bg-[#ff5a26]"
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#dfd5c5] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Explore Home
                </button>
                <button
                  type="button"
                  onClick={() => handleFinish(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#ff5a26] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#e54917]"
                >
                  Try Ask Your Campus
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
