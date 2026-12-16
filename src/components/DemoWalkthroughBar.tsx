"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Presentation,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";

const DEMO_STEPS = [
  {
    id: 1,
    short: "1. Ask Your Campus",
    label: "Auto-fill '4 IIITL friends • affordable cafe • weekend hangout'",
  },
  {
    id: 2,
    short: "2. Inspect #1 Pick",
    label: "Open The Ganjaria Deck details & match breakdown",
  },
  {
    id: 3,
    short: "3. Campus Reviews",
    label: "Review student experiences & transparent verification",
  },
  {
    id: 4,
    short: "4. Dineout Handoff",
    label: "Simulate conceptual Dineout booking handoff",
  },
];

export function DemoWalkthroughBar() {
  const router = useRouter();
  const {
    demoModeActive,
    demoStep,
    setDemoModeActive,
    setDemoStep,
    restaurants,
    openDemoActionModal,
  } = useCampusVerdict();

  if (!demoModeActive) return null;

  const targetPlace =
    restaurants.find((r) => r.id === "ganjaria-rooftop") ?? restaurants[0];

  const runStep = (stepId: number) => {
    setDemoStep(stepId);
    if (stepId === 1) {
      router.push("/ask?demo=weekend-cafe");
    } else if (stepId === 2) {
      router.push(`/places/${targetPlace.slug}?demo=1#why-students-love-heading`);
    } else if (stepId === 3) {
      router.push(`/places/${targetPlace.slug}?demo=1#campus-experiences-heading`);
    } else if (stepId === 4) {
      router.push(`/places/${targetPlace.slug}?demo=1`);
      openDemoActionModal("dineout", targetPlace);
    }
  };

  return (
    <aside
      aria-label="Competition live demo walkthrough"
      className="border-b border-[#34302c] bg-[#191817] text-white"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ff5a26] text-white">
              <Presentation className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#f5c451]">
                Live Demo Scenario • IIIT Lucknow
              </p>
              <p className="text-xs text-[#e5dfd6]">
                “Four IIIT Lucknow students want an affordable cafe for a weekend
                hangout.”
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDemoModeActive(false)}
            aria-label="Exit demo walkthrough bar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DEMO_STEPS.map((st) => {
            const active = demoStep === st.id;
            const completed = demoStep > st.id;
            return (
              <button
                key={st.id}
                type="button"
                title={st.label}
                onClick={() => runStep(st.id)}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-[#ff5a26] text-white shadow"
                    : completed
                    ? "bg-[#15803d]/30 text-[#86efac] hover:bg-[#15803d]/50"
                    : "bg-white/10 text-[#e5dfd6] hover:bg-white/20"
                }`}
              >
                {completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : st.id === 1 ? (
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                ) : st.id === 4 ? (
                  <CalendarCheck2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                )}
                {st.short}
              </button>
            );
          })}

          <Link
            href="/opportunity"
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#f5c451]/50 bg-[#f5c451]/15 px-3 py-1 text-xs font-bold text-[#f5c451] hover:bg-[#f5c451]/25"
          >
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            Swiggy Opportunity
          </Link>

          <button
            type="button"
            onClick={() => setDemoModeActive(false)}
            aria-label="Close demo bar"
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75 hover:bg-white/10 hover:text-white lg:inline-flex"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
