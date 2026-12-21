"use client";

import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Clock,
  GraduationCap,
  ShieldCheck,
  Star,
  ThumbsUp,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import type { CampusReview } from "@/types/campus-verdict";

interface ReviewCardProps {
  review: CampusReview;
  showRestaurantLink?: boolean;
}

export function ReviewCard({
  review,
  showRestaurantLink = true,
}: ReviewCardProps) {
  const { restaurants, helpfulReviewIds, toggleHelpfulReview } =
    useCampusVerdict();
  const restaurant = restaurants.find((r) => r.id === review.restaurantId);
  const markedHelpful = helpfulReviewIds.includes(review.id);

  return (
    <article className="flex flex-col rounded-3xl border border-[#e8e0d3] bg-white p-5 shadow-[0_4px_20px_-12px_rgba(25,24,23,0.12)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-[#191817]">
              {review.authorPseudonym}
            </span>
            {review.isDemo && (
              <span className="rounded-full bg-[#f3ede2] px-2 py-0.5 text-[11px] font-semibold text-[#5e5952]">
                Demo review
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[#5e5952]">
            {review.dateLabel} • {review.occasion} • Spent ~₹{review.budgetSpent}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full bg-[#191817] px-2.5 py-1 text-xs font-bold text-white">
          <Star className="h-3 w-3 fill-[#f5c451] text-[#f5c451]" aria-hidden="true" />
          <span>{review.rating}.0</span>
        </div>
      </div>

      {/* Distinct verification badges: Campus Membership vs Visit Verification */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            review.campusVerified
              ? "bg-[#ffe7dc] text-[#b9380f]"
              : "bg-[#f3ede2] text-[#5e5952]"
          }`}
        >
          <GraduationCap className="h-3 w-3" aria-hidden="true" />
          {review.campusVerified
            ? "Campus member verified (IIITL)"
            : "Guest / Unverified campus"}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            review.visitVerified
              ? "bg-[#dcfce7] text-[#15803d]"
              : review.visitProofStatus === "pending_review"
              ? "bg-[#fff9e6] text-[#7a5a12]"
              : "bg-[#f6f3ed] text-[#5e5952]"
          }`}
        >
          {review.visitVerified ? (
            <>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Visit verified
              {review.visitVerificationMethod
                ? ` (${review.visitVerificationMethod})`
                : ""}
            </>
          ) : review.visitProofStatus === "pending_review" ? (
            <>
              <Clock className="h-3 w-3" aria-hidden="true" />
              Visit proof pending review
            </>
          ) : (
            <>
              <Clock className="h-3 w-3" aria-hidden="true" />
              Visit unverified
            </>
          )}
        </span>
      </div>

      {showRestaurantLink && restaurant && (
        <div className="mt-3">
          <Link
            href={`/places/${restaurant.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff5a26] hover:underline"
          >
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {restaurant.name} • {restaurant.area}
          </Link>
        </div>
      )}

      <p className="mt-3 flex-1 text-sm leading-relaxed text-[#2b2927]">
        “{review.comment}”
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-[#f0e9dd] pt-3">
        <button
          type="button"
          onClick={() => toggleHelpfulReview(review.id)}
          aria-pressed={markedHelpful}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            markedHelpful
              ? "border-[#ff5a26] bg-[#fff0eb] text-[#c93b0e]"
              : "border-[#e8e0d3] bg-[#fbf8f3] text-[#5e5952] hover:border-[#d5cab7] hover:text-[#191817]"
          }`}
        >
          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Helpful ({review.helpfulCount})</span>
        </button>

        <span className="text-[11px] text-[#7a736b]">
          Identity private by default
        </span>
      </div>
    </article>
  );
}
