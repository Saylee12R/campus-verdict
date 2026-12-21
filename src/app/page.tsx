"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  Flame,
  GraduationCap,
  MapPin,
  MessageSquarePlus,
  Presentation,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { CAMPUS_BUZZ_FEED } from "@/data/seed";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { parseNaturalLanguagePlan } from "@/lib/recommender";
import { RestaurantCard } from "@/components/RestaurantCard";
import { ReviewCard } from "@/components/ReviewCard";

const QUICK_PROMPTS = [
  "Need a cafe for 4 friends this Saturday",
  "Quiet study spot under ₹200 walking distance",
  "Birthday dinner for 6 people around ₹500",
  "Late-night momos or parathas near gate",
];

export default function HomePage() {
  const router = useRouter();
  const { activeCollege, restaurants, reviews, setDemoModeActive, setDemoStep } =
    useCampusVerdict();
  const [planQuery, setPlanQuery] = useState("");

  const liveCues = useMemo(() => {
    if (planQuery.trim().length < 4) return [];
    return parseNaturalLanguagePlan(planQuery).interpreted;
  }, [planQuery]);

  const popularPlaces = useMemo(
    () => restaurants.filter((r) => r.isPopular).slice(0, 6),
    [restaurants]
  );

  const trendingPlaces = useMemo(
    () =>
      [...restaurants]
        .sort((a, b) => b.recentActivityScore - a.recentActivityScore)
        .slice(0, 3),
    [restaurants]
  );

  const featuredReviews = useMemo(() => reviews.slice(0, 3), [reviews]);

  const handlePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = planQuery.trim();
    router.push(trimmed ? `/ask?q=${encodeURIComponent(trimmed)}` : "/ask");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Hero Section */}
      <section aria-labelledby="hero-heading" className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-[2rem] border border-[#e8e0d3] bg-white p-6 shadow-[0_14px_40px_-18px_rgba(25,24,23,0.14)] sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#ffd8c7] bg-[#fff3ed] px-3.5 py-1.5 text-xs font-semibold text-[#b9380f]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pilot live at {activeCollege.shortName}</span>
              <span className="text-[#d68c72]">•</span>
              <span>{activeCollege.studentContributorsCount} student contributors (demo)</span>
            </div>

            <h1
              id="hero-heading"
              className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#191817] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]"
            >
              Plans? Let your campus decide.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4a453f] sm:text-lg">
              Discover places loved by students who know your campus.
              Tell us your budget, group size, and vibe—we’ll match spots around{" "}
              <span className="font-semibold text-[#191817]">
                {activeCollege.campusArea}
              </span>
              .
            </p>
          </div>

          {/* Interactive WHERE SHOULD WE GO? Card */}
          <div className="mt-7 rounded-3xl border border-[#e8d9c8] bg-[#fbf8f3] p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#ff5a26]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Where should we go?
              </span>
              <span className="text-[11px] font-medium text-[#5e5952]">
                Don&apos;t know where to go? Ask your campus.
              </span>
            </div>

            <form onSubmit={handlePlanSubmit} className="mt-3">
              <label htmlFor="hero-plan-input" className="block text-sm font-semibold text-[#191817]">
                Tell us what you&apos;re planning...
              </label>
              <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="hero-plan-input"
                  type="text"
                  value={planQuery}
                  onChange={(e) => setPlanQuery(e.target.value)}
                  placeholder="Need a cafe for 4 friends this Saturday..."
                  className="min-h-12 flex-1 rounded-2xl border border-[#dfd5c5] bg-white px-4 text-sm text-[#191817] placeholder:text-[#8c847a] focus:border-[#ff5a26] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e54917]"
                >
                  <span>Find my perfect place</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {liveCues.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-[#5e5952]">
                    Understanding your plan:
                  </span>
                  {liveCues.map((cue) => (
                    <span
                      key={cue}
                      className="rounded-full bg-[#ffe7dc] px-2.5 py-0.5 font-semibold text-[#b9380f]"
                    >
                      {cue}
                    </span>
                  ))}
                </div>
              )}
            </form>

            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-[#5e5952]">
                Try asking:
              </span>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() =>
                    router.push(`/ask?q=${encodeURIComponent(prompt)}`)
                  }
                  className="rounded-full border border-[#e3d9ca] bg-white px-3 py-1 text-xs font-medium text-[#4a453f] transition hover:border-[#ff5a26] hover:text-[#c93b0e]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece2d3] pt-3.5">
              <button
                type="button"
                onClick={() => {
                  setDemoModeActive(true);
                  setDemoStep(1);
                  router.push("/ask?demo=weekend-cafe");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c93b0e] hover:underline"
              >
                <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
                Run Live Demo: 4 IIITL friends • affordable weekend cafe →
              </button>
              <Link
                href="/opportunity"
                className="text-xs font-semibold text-[#5e5952] hover:text-[#191817] hover:underline"
              >
                View Swiggy Opportunity
              </Link>
            </div>
          </div>
        </div>

        {/* Premium Dark Editorial Spotlight Card */}
        <div className="flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#191817] text-[#fbf8f3] shadow-[0_20px_50px_-20px_rgba(25,24,23,0.45)] lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <img
              src="/images/places/ganjaria-rooftop.jpg"
              alt="Students dining at an evening rooftop cafe near IIIT Lucknow"
              className="h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#191817] via-[#191817]/30 to-transparent" />
            <div className="absolute left-5 top-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a26] px-3 py-1 text-xs font-bold text-white shadow">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                #1 Campus Pick This Week
              </span>
            </div>
            <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#ffd8c7]">
                  2.4 km from {activeCollege.shortName} Gate
                </p>
                <p className="font-display text-2xl font-bold text-white">
                  The Ganjaria Deck
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#15803d] px-3 py-1 text-xs font-bold text-white">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                4.8
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#f5c451]">
                Why IIITL students vouch for it
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#e5dfd6]">
                “Sunset terrace seating is unmatched near campus and pink sauce
                penne + cold coffee split cleanly around ₹340 per person.”
              </p>
            </div>

            {/* Campus Buzz Mini Feed */}
            <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#ffd8c7]">
                <TrendingUp className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                Campus Buzz (Demo)
              </p>
              {CAMPUS_BUZZ_FEED.slice(0, 2).map((buzz) => {
                const target = restaurants.find((r) => r.id === buzz.restaurantId);
                return (
                  <Link
                    key={buzz.id}
                    href={target ? `/places/${target.slug}` : "/explore"}
                    className="block rounded-2xl bg-white/5 px-3.5 py-2.5 transition hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#c6bfb5]">
                      <span className="font-semibold text-[#f5c451]">{buzz.tag}</span>
                      <span>{buzz.timeLabel}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-white/90">{buzz.headline}</p>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/ask"
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#e54917]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Ask Your Campus
              </Link>
              <Link
                href="/explore"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explore All
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Product Differentiation Strip */}
      <section aria-labelledby="why-campus-verdict-heading" className="mt-10">
        <div className="rounded-[2rem] border border-[#e8e0d3] bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a26]">
                Why Campus Verdict ≠ Generic Star Ratings
              </p>
              <h2
                id="why-campus-verdict-heading"
                className="mt-1 font-display text-xl font-extrabold text-[#191817] sm:text-2xl"
              >
                Built around how college outings actually happen
              </h2>
            </div>
            <Link
              href="/opportunity"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#c93b0e] hover:underline"
            >
              Swiggy Ecosystem Opportunity
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#efe8dc] bg-[#fbf8f3] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#191817]">
                <GraduationCap className="h-4 w-4 text-[#ff5a26]" aria-hidden="true" />
                Same-Campus Experiences
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a453f]">
                Recommendations come from fellow {activeCollege.shortName}{" "}
                students who judge real hostel-budget value, Wi-Fi plugs, and
                e-rickshaw reach—not generic city tourists.
              </p>
            </div>

            <div className="rounded-2xl border border-[#efe8dc] bg-[#fbf8f3] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#191817]">
                <SlidersHorizontal className="h-4 w-4 text-[#ff5a26]" aria-hidden="true" />
                Context & Occasion Matching
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a453f]">
                A 2 AM momo run, a quiet solo study cafe, and a 6-person
                birthday dinner need completely different places. Ask Your Campus
                scores fit across all six dimensions.
              </p>
            </div>

            <div className="rounded-2xl border border-[#efe8dc] bg-[#fbf8f3] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#191817]">
                <ShieldCheck className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
                Transparent Dual Verification
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4a453f]">
                Student identity stays private, while{" "}
                <strong>Campus member verified</strong> and{" "}
                <strong>Visit verified</strong> remain strictly separate—never
                auto-inflated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Around Your Campus */}
      <section aria-labelledby="popular-heading" className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#ff5a26]">
              Curated around {activeCollege.shortName}
            </p>
            <h2
              id="popular-heading"
              className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#191817] sm:text-3xl"
            >
              Popular around your campus
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#c93b0e] hover:underline"
          >
            Browse all {restaurants.length} places
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popularPlaces.map((place) => (
            <RestaurantCard key={place.id} restaurant={place} />
          ))}
        </div>
      </section>

      {/* Trending With Students */}
      <section aria-labelledby="trending-heading" className="mt-14">
        <div className="rounded-[2rem] border border-[#e8e0d3] bg-[#f3ede2]/75 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#191817] shadow-2xs">
                <TrendingUp className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                Recent student activity
              </span>
              <h2
                id="trending-heading"
                className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#191817] sm:text-3xl"
              >
                Trending with students
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Weekend favourite", "Budget friendly", "New discovery"].map(
                (tag) => (
                  <Link
                    key={tag}
                    href="/explore"
                    className="rounded-full border border-[#dfd5c5] bg-white px-3 py-1 text-xs font-semibold text-[#4a453f] hover:border-[#ff5a26] hover:text-[#c93b0e]"
                  >
                    {tag}
                  </Link>
                )
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {trendingPlaces.map((place) => (
              <div
                key={place.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#e8e0d3] bg-white p-4 shadow-2xs"
              >
                <Link
                  href={`/places/${place.slug}`}
                  className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-[#f3ede2]"
                >
                  <img
                    src={place.image}
                    alt={place.imageAlt}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  {place.trendingTag && (
                    <span className="absolute left-3 top-3 rounded-full bg-[#191817]/90 px-3 py-1 text-[11px] font-bold text-white">
                      {place.trendingTag}
                    </span>
                  )}
                </Link>
                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/places/${place.slug}`}
                      className="font-display text-lg font-bold text-[#191817] hover:text-[#ff5a26]"
                    >
                      {place.name}
                    </Link>
                    <p className="text-xs text-[#5e5952]">
                      {place.cuisine} • ~₹{place.pricePerPerson}/person
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-xs font-bold text-[#15803d]">
                    {place.campusRating !== null
                      ? `${place.campusRating.toFixed(1)} ★`
                      : "Unrated"}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4a453f]">
                  {place.shortHook}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#f0e9dd] pt-2.5 text-xs text-[#5e5952]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                    {place.travelNote}
                  </span>
                  <Link
                    href={`/places/${place.slug}`}
                    className="font-bold text-[#c93b0e] hover:underline"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Students Are Saying */}
      <section aria-labelledby="reviews-heading" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#15803d]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Campus verified ≠ Visit verified
            </div>
            <h2
              id="reviews-heading"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#191817] sm:text-3xl"
            >
              What students are saying
            </h2>
            <p className="mt-1 text-sm text-[#5e5952]">
              Anonymous pseudonyms protect student privacy while separating campus
              membership from visit proof. (Sample demo reviews)
            </p>
          </div>
          <Link
            href="/reviews"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#c93b0e] hover:underline"
          >
            All campus reviews
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {featuredReviews.map((rev) => (
            <ReviewCard key={rev.id} review={rev} />
          ))}
        </div>

        {/* Share Your Experience CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl bg-[#191817] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#f5c451]">
              Community Powered
            </p>
            <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">
              Share your experience → Help your campus discover better places.
            </h3>
            <p className="mt-1 text-sm text-[#d4cdc3]">
              Log what you actually spent, the occasion, and whether it matched the
              hype. Identity stays private.
            </p>
          </div>
          <Link
            href="/reviews?write=1"
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl bg-[#ff5a26] px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-[#e54917]"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            Write a campus review
          </Link>
        </div>
      </section>
    </div>
  );
}
