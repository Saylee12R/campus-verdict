"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  Compass,
  GraduationCap,
  Layers,
  Presentation,
  ShoppingBag,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";

const IMPACT_PILLARS = [
  {
    icon: Compass,
    title: "Increase off-campus restaurant discovery",
    summary:
      "Students near peripheral campuses like IIIT Lucknow (Chak Ganjaria) rarely discover great local cafes and kitchens buried in city-wide feeds. Campus Verdict surfaces peer-vetted spots within realistic e-rickshaw or walking distance.",
    swiggyValue: "Expands discovery beyond top-10 promoted chains",
  },
  {
    icon: CalendarCheck2,
    title: "Improve Dineout booking intent",
    summary:
      "Group outings (3–4 friends, birthday treats, club dinners) stall on 'where should we go?' in WhatsApp chats. Solving the decision bottleneck directly produces higher-intent Dineout table reservations.",
    swiggyValue: "Pre-fills group size & occasion into Dineout handoff",
  },
  {
    icon: ShoppingBag,
    title: "Drive relevant Swiggy Food discovery",
    summary:
      "When students discover budget late-night kitchens or solo study cafes through trusted batchmates, repeat solo and hostel delivery intent rises organically.",
    swiggyValue: "Bridges social trust into transactional Food orders",
  },
  {
    icon: Users,
    title: "Increase weekly student engagement",
    summary:
      "Saved collections ('Places for birthdays', 'Budget-friendly cafes'), campus buzz, and helpful-vote feedback loops create habitual campus-specific retention.",
    swiggyValue: "High-frequency student cohort touchpoint",
  },
  {
    icon: BarChart3,
    title: "Generate campus-level demand insights",
    summary:
      "Anonymized Ask Your Campus queries reveal unmet campus needs (e.g., Saturday 7 PM ₹200–₹400 group cafes or post-midnight kitchens near gate) to guide Swiggy merchant onboarding and student combos.",
    swiggyValue: "Hyper-local supply & pricing intelligence per college",
  },
];

const PROPOSED_KPIS = [
  {
    name: "Ask-to-Detail Conversion Rate",
    definition:
      "% of Ask Your Campus sessions where a student opens at least one recommended place page.",
    purpose: "Measures recommendation relevance vs. generic browsing.",
  },
  {
    name: "Dineout & Swiggy Handoff Intent Rate",
    definition:
      "% of place-detail views resulting in a Dineout booking or Swiggy delivery click-through.",
    purpose: "Quantifies funnel lift from campus discovery to transaction.",
  },
  {
    name: "Visit-Verified Review Ratio",
    definition:
      "Share of campus reviews backed by Dineout check-in or order verification vs. unverified notes.",
    purpose: "Tracks trust quality without inflating fake verification.",
  },
  {
    name: "Campus Cohort Weekly Active Ratio",
    definition:
      "Returning students per verified campus using Ask Your Campus or saved outing lists.",
    purpose: "Evaluates stickiness across semester cycles before scaling.",
  },
];

export default function SwiggyOpportunityPage() {
  const router = useRouter();
  const { setDemoModeActive, setDemoStep } = useCampusVerdict();

  const launchDemo = () => {
    setDemoModeActive(true);
    setDemoStep(1);
    router.push("/ask?demo=weekend-cafe");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Header Banner */}
      <section className="rounded-[2rem] bg-[#191817] p-6 text-white shadow-xl sm:p-9">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5c451] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#191817]">
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              Swiggy Food for Thought 2.0 • Conceptual Opportunity
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              The Swiggy Opportunity: Turning campus indecision into Dining &
              Delivery intent
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#d9d2c8] sm:text-base">
              Students don’t lack restaurant listings—they lack context-aware
              confidence. Campus Verdict acts as a{" "}
              <strong className="text-white">
                student-powered discovery layer
              </strong>{" "}
              that resolves “where do we go?” first, then routes high-intent
              plans into Swiggy Food and Dineout. (Note: conceptual product
              proposal with proposed KPIs; no actual Swiggy integration or
              live campus telemetry claimed.)
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={launchDemo}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-6 py-3 text-sm font-bold text-white shadow hover:bg-[#e54917]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Run Live 4-Friends Demo
            </button>
            <Link
              href="/ask"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Open Ask Your Campus
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 4-Stage Product Funnel */}
        <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: "Stage 1",
              title: "Context Capture",
              desc: "Budget, group size, occasion, vibe, distance from campus gate.",
            },
            {
              step: "Stage 2",
              title: "Campus Matching",
              desc: "Weighted scoring + transparent 'Why your campus recommends this'.",
            },
            {
              step: "Stage 3",
              title: "Peer Trust Layer",
              desc: "Anonymous campus-verified experiences + separate visit verification.",
            },
            {
              step: "Stage 4",
              title: "Ecosystem Handoff",
              desc: "High-intent transition into Dineout tables or Swiggy Food delivery.",
            },
          ].map((stage) => (
            <div
              key={stage.step}
              className="rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff5a26]">
                {stage.step}
              </span>
              <p className="mt-1 font-display text-base font-bold text-white">
                {stage.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#c6bfb5]">
                {stage.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Strategic Impact Pillars */}
      <section aria-labelledby="impact-pillars-heading" className="mt-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a26]">
            Ecosystem Value Drivers
          </p>
          <h2
            id="impact-pillars-heading"
            className="mt-1 font-display text-2xl font-extrabold text-[#191817] sm:text-3xl"
          >
            How Campus Verdict creates measurable value
          </h2>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {IMPACT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="flex flex-col rounded-3xl border border-[#e8e0d3] bg-white p-6 shadow-2xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffe7dc] text-[#c93b0e]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#191817]">
                  {pillar.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4a453f]">
                  {pillar.summary}
                </p>
                <div className="mt-4 rounded-xl bg-[#fbf8f3] px-3 py-2 text-xs font-semibold text-[#191817]">
                  Impact lever: {pillar.swiggyValue}
                </div>
              </article>
            );
          })}

          <article className="flex flex-col justify-between rounded-3xl border border-[#e8d9c8] bg-[#fff5f0] p-6">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#191817] text-white">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#191817]">
                Built for multi-campus scale
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4a453f]">
                The IIIT Lucknow pilot data model cleanly separates colleges,
                venues, and student reviews—ready to onboard IIM Lucknow, MNNIT
                Prayagraj, and residential campuses nationwide.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#b9380f]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Campus-scoped discovery architecture
            </div>
          </article>
        </div>
      </section>

      {/* Proposed KPIs Table/Grid (Explicitly labelled Proposed KPIs, no fabricated results) */}
      <section aria-labelledby="proposed-kpis-heading" className="mt-12">
        <div className="rounded-[2rem] border border-[#e8e0d3] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-bold text-[#15803d]">
                <Target className="h-3.5 w-3.5" aria-hidden="true" />
                Proposed Pilot Measurement Framework (No fabricated results)
              </span>
              <h2
                id="proposed-kpis-heading"
                className="mt-2 font-display text-2xl font-extrabold text-[#191817]"
              >
                Proposed KPIs to evaluate a campus pilot
              </h2>
            </div>
            <TrendingUp className="h-6 w-6 text-[#ff5a26]" aria-hidden="true" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PROPOSED_KPIS.map((kpi) => (
              <div
                key={kpi.name}
                className="rounded-2xl border border-[#efe8dc] bg-[#fbf8f3] p-5"
              >
                <p className="font-display text-base font-bold text-[#191817]">
                  {kpi.name}
                </p>
                <p className="mt-1.5 text-sm text-[#2b2927]">{kpi.definition}</p>
                <p className="mt-2 text-xs font-semibold text-[#c93b0e]">
                  Why it matters: {kpi.purpose}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
