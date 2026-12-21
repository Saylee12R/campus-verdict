"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, MapPin, Star, Users } from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import type { Restaurant } from "@/types/campus-verdict";

interface RestaurantCardProps {
  restaurant: Restaurant;
  compact?: boolean;
}

export function RestaurantCard({ restaurant, compact = false }: RestaurantCardProps) {
  const { isSaved, toggleSaveRestaurant } = useCampusVerdict();
  const saved = isSaved(restaurant.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#e8e0d3] bg-white shadow-[0_6px_24px_-12px_rgba(25,24,23,0.12)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-12px_rgba(25,24,23,0.18)]">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3ede2]">
        <Link href={`/places/${restaurant.slug}`} className="block h-full w-full">
          <img
            src={restaurant.image}
            alt={restaurant.imageAlt}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {restaurant.trendingTag && (
            <span className="rounded-full bg-[#191817]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#fbf8f3] backdrop-blur-sm">
              {restaurant.trendingTag}
            </span>
          )}
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#191817] shadow-sm">
            {restaurant.distanceLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => toggleSaveRestaurant(restaurant.id)}
          aria-label={
            saved
              ? `Remove ${restaurant.name} from saved places`
              : `Save ${restaurant.name}`
          }
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border transition ${
            saved
              ? "border-[#ff5a26] bg-[#ff5a26] text-white shadow-md"
              : "border-white/50 bg-white/90 text-[#191817] hover:bg-white"
          }`}
        >
          <Bookmark
            className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs">
            ~₹{restaurant.pricePerPerson}/person
          </span>
          <div className="flex items-center gap-1.5">
            {restaurant.isDemo ? (
              <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-[#ffd8c7] backdrop-blur-xs">
                Demo
              </span>
            ) : restaurant.listingStatus === "needs_review" ? (
              <span className="rounded-full bg-[#f5c451] px-2 py-0.5 text-[10px] font-bold text-[#191817]">
                Needs check
              </span>
            ) : null}
            {restaurant.campusRating !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#15803d] px-2.5 py-0.5 text-xs font-bold text-white shadow">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {restaurant.campusRating.toFixed(1)}
              </span>
            ) : (
              <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#191817] shadow">
                Unrated
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/places/${restaurant.slug}`}
              className="block font-display text-lg font-bold tracking-tight text-[#191817] transition group-hover:text-[#ff5a26]"
            >
              {restaurant.name}
            </Link>
            <p className="mt-0.5 truncate text-xs font-medium text-[#5e5952]">
              {restaurant.cuisine}
            </p>
          </div>
        </div>

        {!compact && (
          <p className="mt-2.5 line-clamp-2 text-sm text-[#4a453f]">
            {restaurant.shortHook}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0e9dd] pt-3 text-xs text-[#5e5952]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#ff5a26]" aria-hidden="true" />
              <span className="truncate">{restaurant.area}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#191817]">
              <Users className="h-3.5 w-3.5 text-[#5e5952]" aria-hidden="true" />
              {restaurant.reviewCount > 0
                ? `${restaurant.reviewCount} reviews`
                : "Be the first to review"}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
