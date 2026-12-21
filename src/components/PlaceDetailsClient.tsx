"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  CalendarCheck2,
  Clock,
  ExternalLink,
  FolderPlus,
  MapPin,
  MessageSquarePlus,
  Navigation,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { buildGoogleMapsUrl } from "@/lib/integrations";
import { buildShareableRecommendationText } from "@/lib/recommender";
import { ReviewCard } from "@/components/ReviewCard";

export function PlaceDetailsClient({ slug }: { slug: string }) {
  const {
    restaurants,
    reviews,
    collections,
    isSaved,
    toggleSaveRestaurant,
    toggleRestaurantInCollection,
    openDemoActionModal,
    demoModeActive,
    setDemoStep,
    notify,
  } = useCampusVerdict();

  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const [sharePreview, setSharePreview] = useState<string | null>(null);

  const restaurant = useMemo(
    () => restaurants.find((r) => r.slug === slug),
    [restaurants, slug]
  );

  const placeReviews = useMemo(() => {
    if (!restaurant) return [];
    return reviews
      .filter((rev) => rev.restaurantId === restaurant.id)
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
  }, [restaurant, reviews]);

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#191817]">
          Place not found
        </h1>
        <p className="mt-2 text-sm text-[#5e5952]">
          This campus listing may have moved or is not part of the IIIT Lucknow
          pilot dataset.
        </p>
        <Link
          href="/explore"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#191817] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Explore Places
        </Link>
      </div>
    );
  }

  const saved = isSaved(restaurant.id);
  const mapsUrl = buildGoogleMapsUrl(restaurant);

  const handleShare = async () => {
    const text = buildShareableRecommendationText(restaurant);
    setSharePreview(text);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        notify(`Copied shareable Campus Verdict summary for ${restaurant.name}`);
        return;
      } catch {
        // Fallback below
      }
    }
    notify(`Shareable summary ready for ${restaurant.name}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5e5952] hover:text-[#191817]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Explore Places
      </Link>

      {/* Hero Cover + Primary Metadata */}
      <section className="mt-4 overflow-hidden rounded-[2rem] border border-[#e8e0d3] bg-white shadow-sm">
        <div className="relative aspect-[16/9] max-h-[420px] w-full overflow-hidden bg-[#191817]">
          <img
            src={restaurant.image}
            alt={restaurant.imageAlt}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

          <div className="absolute left-5 top-5 flex flex-wrap gap-2">
            {restaurant.trendingTag && (
              <span className="rounded-full bg-[#ff5a26] px-3.5 py-1 text-xs font-bold text-white shadow">
                {restaurant.trendingTag}
              </span>
            )}
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#191817]">
              {restaurant.distanceLabel} • {restaurant.travelNote}
            </span>
          </div>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#ffd8c7]">
                {restaurant.cuisine}
              </p>
              <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
                {restaurant.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#e5dfd6]">
                <MapPin className="h-4 w-4 shrink-0 text-[#ff5a26]" aria-hidden="true" />
                {restaurant.address}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {restaurant.campusRating !== null ? (
                <div className="rounded-2xl bg-[#15803d] px-4 py-2 text-white shadow">
                  <div className="flex items-center gap-1 text-lg font-extrabold leading-none">
                    <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                    {restaurant.campusRating.toFixed(1)}
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-green-100">
                    Campus Verdict ({restaurant.reviewCount})
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-white/95 px-4 py-2 text-[#191817] shadow">
                  <div className="text-sm font-extrabold leading-none">
                    No campus rating yet
                  </div>
                  <p className="mt-1 text-[11px] font-medium text-[#5e5952]">
                    Be the first to review this place
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-white/25 bg-black/55 px-4 py-2 text-white backdrop-blur-sm">
                <div className="text-lg font-bold leading-none">
                  {restaurant.demoPublicRating !== null
                    ? `${restaurant.demoPublicRating.toFixed(1)} ★`
                    : "Unverified"}
                </div>
                <p className="mt-1 text-[11px] text-white/80">
                  {restaurant.demoPublicRating !== null
                    ? "Demo Public Rating"
                    : "Public rating unavailable"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Facts + Action Bar */}
        <div className="grid gap-6 p-6 lg:grid-cols-12 lg:items-center">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                Price / Person
              </p>
              <p className="mt-1 text-base font-bold text-[#191817]">
                ~₹{restaurant.pricePerPerson}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                Distance
              </p>
              <p className="mt-1 text-base font-bold text-[#191817]">
                {restaurant.distanceLabel}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                Visit Verification
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[#15803d]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {restaurant.visitVerifiedCount} verified
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                Opening Hours
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#191817]">
                <Clock className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                {restaurant.demoHours ?? "Hours unverified — confirm on listing"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => toggleSaveRestaurant(restaurant.id)}
              aria-pressed={saved}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                saved
                  ? "border-[#ff5a26] bg-[#fff0eb] text-[#c93b0e]"
                  : "border-[#dfd5c5] bg-[#fbf8f3] text-[#191817] hover:border-[#ff5a26]"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              {saved ? "Saved" : "Save place"}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCollectionMenuOpen((o) => !o)}
                aria-expanded={collectionMenuOpen}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#dfd5c5] bg-white px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
              >
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                Add to list
              </button>

              {collectionMenuOpen && (
                <div className="absolute right-0 top-12 z-30 w-64 rounded-2xl border border-[#e8e0d3] bg-white p-2 shadow-xl">
                  <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                    Save to collection
                  </p>
                  {collections.map((col) => {
                    const inCol = col.restaurantIds.includes(restaurant.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          toggleRestaurantInCollection(col.id, restaurant.id);
                          setCollectionMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                          inCol
                            ? "bg-[#fff0eb] text-[#c93b0e]"
                            : "text-[#191817] hover:bg-[#fbf8f3]"
                        }`}
                      >
                        <span className="truncate">{col.name}</span>
                        <span>{inCol ? "Added" : "+ Add"}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#dfd5c5] bg-white px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share
            </button>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#dfd5c5] bg-white px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
            >
              <Navigation className="h-4 w-4 text-[#ff5a26]" aria-hidden="true" />
              Get directions
              <ExternalLink className="h-3 w-3 text-[#5e5952]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {sharePreview && (
        <div className="mt-4 rounded-2xl border border-[#191817] bg-[#191817] p-4 text-xs text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#f5c451]">
              Shareable Campus Verdict Summary
            </span>
            <button
              type="button"
              onClick={() => setSharePreview(null)}
              className="text-white/75 hover:text-white"
            >
              Close
            </button>
          </div>
          <pre className="mt-2 whitespace-pre-wrap font-sans leading-relaxed text-[#e5dfd6]">
            {sharePreview}
          </pre>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Why Students Love It */}
          <section
            aria-labelledby="why-students-love-heading"
            className="rounded-[2rem] border border-[#e8e0d3] bg-white p-6 sm:p-7"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#ff5a26]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Recurring Campus Feedback
            </div>
            <h2
              id="why-students-love-heading"
              className="mt-1 font-display text-2xl font-bold text-[#191817]"
            >
              Why students love it
            </h2>
            {restaurant.whyStudentsLoveIt.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {restaurant.whyStudentsLoveIt.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 rounded-2xl bg-[#fbf8f3] p-3.5 text-sm leading-relaxed text-[#2b2927]"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#ff5a26]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[#dfd5c5] bg-[#fbf8f3] p-4 text-sm text-[#4a453f]">
                <p className="font-semibold text-[#191817]">
                  Be the first to review this place.
                </p>
                <p className="mt-1 text-xs text-[#5e5952]">
                  {restaurant.shortHook} Student notes on Wi-Fi, seating, and
                  real per-person spend will appear here once submitted.
                </p>
              </div>
            )}

            {/* Source & Verification Metadata */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f0e9dd] bg-[#fbf8f3] px-4 py-3 text-xs text-[#5e5952]">
              <span>
                Status:{" "}
                <strong className="text-[#191817]">
                  {restaurant.listingStatus === "verified"
                    ? "Verified directory listing"
                    : restaurant.listingStatus === "needs_review"
                    ? "Needs manual review"
                    : "Demo sample listing"}
                </strong>
                {restaurant.sourceName ? ` • Source: ${restaurant.sourceName}` : ""}
                {restaurant.sourceCheckedAt
                  ? ` • Checked ${restaurant.sourceCheckedAt}`
                  : ""}
              </span>
              {restaurant.sourceUrl && (
                <a
                  href={restaurant.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#c93b0e] hover:underline"
                >
                  View source
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>

            {/* Experience Match Tags */}
            <div className="mt-6 border-t border-[#f0e9dd] pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
                Experience Match — Best suited for
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {restaurant.occasions.map((occ) => (
                  <span
                    key={occ}
                    className="rounded-full bg-[#ffe7dc] px-3 py-1 text-xs font-semibold text-[#b9380f]"
                  >
                    {occ}
                  </span>
                ))}
                {restaurant.atmospheres.map((atm) => (
                  <span
                    key={atm}
                    className="rounded-full bg-[#f3ede2] px-3 py-1 text-xs font-semibold text-[#191817]"
                  >
                    {atm} vibe
                  </span>
                ))}
                {restaurant.groupSizes.map((grp) => (
                  <span
                    key={grp}
                    className="inline-flex items-center gap-1 rounded-full border border-[#e8e0d3] px-3 py-1 text-xs font-medium text-[#5e5952]"
                  >
                    <Users className="h-3 w-3" aria-hidden="true" />
                    {grp}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Campus Experiences (Reviews) */}
          <section aria-labelledby="campus-experiences-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="campus-experiences-heading"
                  className="font-display text-2xl font-bold text-[#191817]"
                >
                  Campus experiences ({placeReviews.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#5e5952]">
                  {restaurant.visitVerifiedCount} of {restaurant.reviewCount}{" "}
                  logged ratings include demo visit verification. Campus
                  membership and visit proof are tracked separately.
                </p>
              </div>
              <Link
                href={`/reviews?write=1&place=${restaurant.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#ff5a26] px-4 py-2 text-xs font-bold text-white hover:bg-[#e54917]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add your experience
              </Link>
            </div>

            <div className="mt-4 grid gap-4">
              {placeReviews.map((rev) => (
                <ReviewCard
                  key={rev.id}
                  review={rev}
                  showRestaurantLink={false}
                />
              ))}
              {placeReviews.length === 0 && (
                <div className="rounded-3xl border border-dashed border-[#d9cebc] bg-white p-8 text-center text-sm text-[#5e5952]">
                  Be the first to review this place. No IIITL student feedback has
                  been submitted yet!
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Sticky Swiggy / Dineout Integration & Menu Card */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-[2rem] bg-[#191817] p-6 text-white shadow-lg">
            <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#f5c451]">
              Swiggy Ecosystem Concept (Demo)
            </span>
            <h2 className="mt-3 font-display text-xl font-bold">
              Ready to go or order?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#d4cdc3]">
              Continue seamlessly from Campus Verdict discovery into Dineout
              table booking or Swiggy Food delivery. All partner buttons below
              open clearly labelled prototype simulations.
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  if (demoModeActive) setDemoStep(4);
                  openDemoActionModal("dineout", restaurant);
                }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#e54917]"
              >
                <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                Book on Dineout (Demo)
              </button>

              <button
                type="button"
                onClick={() => openDemoActionModal("swiggy", restaurant)}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                Order on Swiggy (Demo)
              </button>
            </div>

            <div className="mt-4 border-t border-white/10 pt-3 text-center">
              <Link
                href="/opportunity"
                className="text-xs font-semibold text-[#f5c451] hover:underline"
              >
                Why this drives Swiggy & Dineout intent →
              </Link>
            </div>
          </div>

          {/* Demo Menu Highlights */}
          <div className="rounded-[2rem] border border-[#e8e0d3] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#191817]">
                {restaurant.isDemo
                  ? "Student-pick menu (Demo)"
                  : "Menu highlights"}
              </h2>
              {restaurant.menuHighlights.length > 0 && (
                <button
                  type="button"
                  onClick={() => openDemoActionModal("menu", restaurant)}
                  className="text-xs font-bold text-[#c93b0e] hover:underline"
                >
                  Full preview
                </button>
              )}
            </div>
            {restaurant.menuHighlights.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#f0e9dd]">
                {restaurant.menuHighlights.map((dish) => (
                  <li
                    key={dish.name}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                            dish.isVeg ? "bg-green-600" : "bg-red-600"
                          }`}
                          aria-label={dish.isVeg ? "Vegetarian" : "Non-vegetarian"}
                        />
                        <span className="font-medium text-[#191817]">
                          {dish.name}
                        </span>
                      </div>
                      {dish.note && (
                        <p className="mt-0.5 pl-4 text-[11px] font-semibold text-[#c93b0e]">
                          {dish.note}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-bold text-[#191817]">
                      ₹{dish.price}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-[#5e5952]">
                Detailed dish prices are unavailable without direct menu
                verification. Check the restaurant&apos;s official listing or
                add notes in your review after visiting.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
