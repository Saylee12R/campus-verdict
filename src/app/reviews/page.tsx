"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
  MessageSquarePlus,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { ReviewCard } from "@/components/ReviewCard";
import type { OccasionOption } from "@/types/campus-verdict";

const OCCASIONS: OccasionOption[] = [
  "Casual hangout",
  "Date",
  "Birthday",
  "Group dinner",
  "Study session",
  "Weekend outing",
];

type ReviewSort = "recent" | "helpful" | "rating";

function CampusReviewsContent({
  openWriteParam,
  preselectedPlace,
}: {
  openWriteParam: boolean;
  preselectedPlace: string;
}) {
  const {
    activeCollege,
    restaurants,
    reviews,
    submitReview,
    catalogLoading,
    backendMode,
    profile,
  } = useCampusVerdict();

  const [showForm, setShowForm] = useState(openWriteParam);
  const [sortBy, setSortBy] = useState<ReviewSort>("recent");
  const [filterRestaurantId, setFilterRestaurantId] = useState<string>("all");
  const [onlyVisitVerified, setOnlyVisitVerified] = useState(false);

  // New review form state
  const [restaurantId, setRestaurantId] = useState(
    preselectedPlace || restaurants[0]?.id || "chai-circuit"
  );
  const [rating, setRating] = useState<number>(5);
  const [occasion, setOccasion] = useState<OccasionOption>("Casual hangout");
  const [budgetSpent, setBudgetSpent] = useState<string>("250");
  const [comment, setComment] = useState<string>("");
  const [hasVisitProof, setHasVisitProof] = useState<boolean>(false);
  const [visitProofRef, setVisitProofRef] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedBanner, setSubmittedBanner] = useState<string | null>(null);

  const commentRef = useRef<HTMLTextAreaElement | null>(null);
  const proofRefInput = useRef<HTMLInputElement | null>(null);

  const sortedReviews = useMemo(() => {
    const list = reviews.filter((rev) => {
      if (filterRestaurantId !== "all" && rev.restaurantId !== filterRestaurantId) {
        return false;
      }
      if (onlyVisitVerified && !rev.visitVerified) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "recent") {
      sorted.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
    } else if (sortBy === "helpful") {
      sorted.sort((a, b) => b.helpfulCount - a.helpfulCount);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  }, [reviews, filterRestaurantId, onlyVisitVerified, sortBy]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (comment.trim().length < 12) {
      setFormError(
        "Please write at least 12 characters describing what stood out for students."
      );
      commentRef.current?.focus();
      return;
    }

    const parsedSpend = Number(budgetSpent);
    if (!Number.isFinite(parsedSpend) || parsedSpend < 20) {
      setFormError("Please enter an approximate spend per person (₹20+).");
      return;
    }

    if (hasVisitProof && visitProofRef.trim().length < 4) {
      setFormError(
        "Please enter a demo receipt or check-in reference (at least 4 characters), or uncheck visit proof to post as Visit unverified."
      );
      proofRefInput.current?.focus();
      return;
    }

    const created = submitReview({
      restaurantId,
      rating,
      occasion,
      budgetSpent: Math.round(parsedSpend),
      comment,
      visitVerificationMethod: hasVisitProof
        ? `Demo proof: ${visitProofRef.trim()}`
        : undefined,
    });

    setComment("");
    setHasVisitProof(false);
    setVisitProofRef("");
    setShowForm(false);
      setSubmittedBanner(
      `Published your review as ${created.authorPseudonym} (${
        created.visitVerified
          ? "Visit verified"
          : created.visitProofStatus === "pending_review"
          ? "Visit proof pending verification"
          : "Visit unverified"
      }).`
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe7dc] px-3 py-1 text-xs font-bold text-[#b9380f]">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {activeCollege.shortName} Community
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#191817] sm:text-4xl">
            Campus Reviews
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#5e5952]">
            Real-talk student feedback where identity stays private by default
            and campus membership is strictly separated from visit verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((s) => !s);
            setSubmittedBanner(null);
          }}
          aria-expanded={showForm}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#ff5a26] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e54917]"
        >
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Hide review form" : "Write a review"}
        </button>
      </div>

      {/* Verification Trust Model Explainer */}
      <div className="mt-6 grid gap-3 rounded-3xl border border-[#e8e0d3] bg-white p-4 sm:grid-cols-2 sm:p-5">
        <div className="flex items-start gap-3 rounded-2xl bg-[#fff5f0] p-3.5">
          <GraduationCap
            className="mt-0.5 h-5 w-5 shrink-0 text-[#c93b0e]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-bold text-[#191817]">
              Campus member verified
            </p>
            <p className="mt-0.5 text-xs text-[#5e5952]">
              Confirms the reviewer belongs to {activeCollege.shortName} (demo
              status). Does not prove they visited the restaurant.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl bg-[#f3faf5] p-3.5">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[#15803d]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-bold text-[#191817]">Visit verified</p>
            <p className="mt-0.5 text-xs text-[#5e5952]">
              Earned only when receipt or check-in proof is provided. Reviews
              without proof are always labelled{" "}
              <strong>Visit unverified</strong>.
            </p>
          </div>
        </div>
      </div>

      {submittedBanner && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-2xl border border-green-200 bg-[#dcfce7] px-4 py-3 text-sm font-semibold text-green-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" aria-hidden="true" />
          <span>{submittedBanner}</span>
        </div>
      )}

      {/* Write a Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          aria-labelledby="write-review-heading"
          className="mt-6 rounded-[2rem] border border-[#e8e0d3] bg-white p-6 shadow-md sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e9dd] pb-4">
            <div>
              <h2
                id="write-review-heading"
                className="font-display text-xl font-bold text-[#191817]"
              >
                Share your campus experience
              </h2>
              <p className="text-xs text-[#5e5952]">
                {backendMode === "supabase-authenticated"
                  ? "Posted under your private campus pseudonym and saved to PostgreSQL for all students."
                  : backendMode === "supabase-guest"
                  ? "You are browsing as a guest. Sign in on My Profile to save reviews in PostgreSQL for other users."
                  : "Posted under your private campus pseudonym and saved locally in your browser (Demo Mode)."}
              </p>
              {backendMode === "supabase-guest" && (
                <Link
                  href="/profile"
                  className="mt-1 inline-block text-xs font-bold text-[#c93b0e] underline"
                >
                  Sign in with Supabase on My Profile →
                </Link>
              )}
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                backendMode === "supabase-authenticated"
                  ? profile.campusVerificationStatus === "verified"
                    ? "bg-[#ffe7dc] text-[#b9380f]"
                    : "bg-[#f3ede2] text-[#5e5952]"
                  : "bg-[#ffe7dc] text-[#b9380f]"
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              {backendMode === "supabase-authenticated"
                ? profile.campusVerificationStatus === "verified"
                  ? "Campus verified (IIITL)"
                  : profile.campusVerificationStatus === "pending"
                  ? "Campus verification pending"
                  : "Unverified campus"
                : "Campus verified (Demo)"}
            </span>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
            >
              {formError}
            </div>
          )}

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="review-restaurant"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Place visited *
              </label>
              <select
                id="review-restaurant"
                value={restaurantId}
                onChange={(e) => setRestaurantId(e.target.value)}
                required
                className="mt-1.5 min-h-12 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm font-semibold text-[#191817]"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.area})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="review-occasion"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Occasion *
              </label>
              <select
                id="review-occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value as OccasionOption)}
                required
                className="mt-1.5 min-h-12 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm font-semibold text-[#191817]"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="review-spend"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Spent per person (₹) *
              </label>
              <input
                id="review-spend"
                type="text"
                inputMode="numeric"
                value={budgetSpent}
                onChange={(e) =>
                  setBudgetSpent(e.target.value.replace(/[^0-9]/g, ""))
                }
                required
                className="mt-1.5 min-h-12 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm font-semibold text-[#191817]"
              />
            </div>
          </div>

          {/* Star Rating */}
          <fieldset className="mt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-[#5e5952]">
              Your rating *
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-pressed={rating === num}
                  onClick={() => setRating(num)}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-2xl border px-4 py-2 text-sm font-bold transition ${
                    rating === num
                      ? "border-[#191817] bg-[#191817] text-white"
                      : "border-[#e8e0d3] bg-[#fbf8f3] text-[#4a453f] hover:border-[#191817]"
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${
                      num <= rating
                        ? "fill-[#f5c451] text-[#f5c451]"
                        : "text-[#b6ada0]"
                    }`}
                    aria-hidden="true"
                  />
                  {num}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Written feedback */}
          <div className="mt-5">
            <label
              htmlFor="review-comment"
              className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
            >
              Written feedback *
            </label>
            <textarea
              ref={commentRef}
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="How was the seating, split bill, speed, Wi-Fi, or food quality for students?"
              required
              className="mt-1.5 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] p-4 text-sm text-[#191817] placeholder:text-[#8c847a] focus:border-[#ff5a26] focus:outline-none"
            />
          </div>

          {/* Honest Visit Verification Control */}
          <div className="mt-5 rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-4">
            <div className="flex items-start gap-3">
              <input
                id="visit-proof-checkbox"
                type="checkbox"
                checked={hasVisitProof}
                onChange={(e) => setHasVisitProof(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#15803d]"
              />
              <div className="flex-1">
                <label
                  htmlFor="visit-proof-checkbox"
                  className="text-sm font-bold text-[#191817]"
                >
                  Attach demo visit verification proof (optional)
                </label>
                <p className="mt-0.5 text-xs text-[#5e5952]">
                  Leave unchecked to post honestly as{" "}
                  <span className="inline-flex items-center gap-1 font-semibold text-[#191817]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Visit unverified
                  </span>
                  . Being a verified campus student never auto-verifies a visit.
                </p>

                {hasVisitProof && (
                  <div className="mt-3">
                    <label
                      htmlFor="visit-proof-ref"
                      className="block text-xs font-semibold text-[#191817]"
                    >
                      Demo receipt / Dineout check-in code
                    </label>
                    <input
                      ref={proofRefInput}
                      id="visit-proof-ref"
                      type="text"
                      value={visitProofRef}
                      onChange={(e) => setVisitProofRef(e.target.value)}
                      placeholder="e.g. DINE-4821 or UPI-bill-ref"
                      className="mt-1 min-h-11 w-full max-w-sm rounded-xl border border-[#dfd5c5] bg-white px-3.5 text-sm text-[#191817]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-11 rounded-full border border-[#dfd5c5] px-5 py-2.5 text-sm font-semibold text-[#191817] hover:bg-[#fbf8f3]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-full bg-[#ff5a26] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#e54917]"
            >
              Publish review
            </button>
          </div>
        </form>
      )}

      {/* Sort & Filter Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e0d3] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="reviews-place-filter" className="visually-hidden">
            Filter reviews by place
          </label>
          <select
            id="reviews-place-filter"
            value={filterRestaurantId}
            onChange={(e) => setFilterRestaurantId(e.target.value)}
            className="min-h-10 rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
          >
            <option value="all">All campus spots ({reviews.length})</option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#e8e0d3] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]">
            <input
              type="checkbox"
              checked={onlyVisitVerified}
              onChange={(e) => setOnlyVisitVerified(e.target.checked)}
              className="accent-[#15803d]"
            />
            Visit verified only
          </label>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#5e5952]">Sort by:</span>
          {(
            [
              { id: "recent", label: "Most recent" },
              { id: "helpful", label: "Most helpful" },
              { id: "rating", label: "Highest rated" },
            ] as Array<{ id: ReviewSort; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={sortBy === opt.id}
              onClick={() => setSortBy(opt.id)}
              className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                sortBy === opt.id
                  ? "bg-[#191817] text-white"
                  : "bg-[#fbf8f3] text-[#5e5952] hover:text-[#191817]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Grid */}
      {catalogLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading campus reviews"
          className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-3xl border border-[#e8e0d3] bg-white/80"
            />
          ))}
        </div>
      ) : sortedReviews.length > 0 ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sortedReviews.map((rev) => (
            <ReviewCard key={rev.id} review={rev} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-[#d9cebc] bg-white p-10 text-center">
          <Info className="mx-auto h-7 w-7 text-[#5e5952]" aria-hidden="true" />
          <p className="mt-2 font-display text-lg font-bold text-[#191817]">
            No matching reviews yet
          </p>
          <p className="mt-1 text-sm text-[#5e5952]">
            Try clearing the filter or share your own experience above.
          </p>
        </div>
      )}
    </div>
  );
}

function ReviewsWithParams() {
  const searchParams = useSearchParams();
  const openWriteParam = searchParams.get("write") === "1";
  const preselectedPlace = searchParams.get("place") ?? "";
  return (
    <CampusReviewsContent
      key={`${openWriteParam}-${preselectedPlace}`}
      openWriteParam={openWriteParam}
      preselectedPlace={preselectedPlace}
    />
  );
}

export default function CampusReviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#5e5952]">
          Loading campus reviews...
        </div>
      }
    >
      <ReviewsWithParams />
    </Suspense>
  );
}
