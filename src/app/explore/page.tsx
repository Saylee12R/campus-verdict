"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Filter,
  Leaf,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { RestaurantCard } from "@/components/RestaurantCard";
import type {
  BudgetTier,
  DiscoveryCategory,
  FoodPreferenceOption,
  OccasionOption,
  Restaurant,
} from "@/types/campus-verdict";

const DISCOVERY_CATEGORIES: DiscoveryCategory[] = [
  "Best Cafes Near Campus",
  "Under ₹200",
  "Budget-Friendly Hangouts",
  "Best Birthday Spots",
  "Best Group Dining",
  "Dessert Destinations",
  "Weekend Favourites",
  "Hidden Gems Around Lucknow",
];

function matchesDiscoveryCategory(
  place: Restaurant,
  cat: DiscoveryCategory
): boolean {
  if (place.discoveryCategories.includes(cat)) return true;
  switch (cat) {
    case "Best Cafes Near Campus":
      return place.foodOptions.includes("Cafe") && place.distanceKm <= 3.5;
    case "Under ₹200":
      return place.pricePerPerson <= 200;
    case "Budget-Friendly Hangouts":
      return (
        place.pricePerPerson <= 350 ||
        place.discoveryCategories.includes("Budget eats")
      );
    case "Best Birthday Spots":
      return (
        place.occasions.includes("Birthday") ||
        place.discoveryCategories.includes("Birthday spots")
      );
    case "Best Group Dining":
      return (
        place.groupSizes.includes("5+ people") ||
        place.occasions.includes("Group dinner") ||
        place.discoveryCategories.includes("Group hangouts")
      );
    case "Dessert Destinations":
      return place.foodOptions.includes("Desserts");
    case "Weekend Favourites":
      return (
        place.occasions.includes("Weekend outing") ||
        place.trendingTag === "Weekend favourite"
      );
    case "Hidden Gems Around Lucknow":
      return place.discoveryCategories.includes("Hidden gems");
    default:
      return false;
  }
}

const BUDGET_FILTERS: Array<{ value: BudgetTier | "all"; label: string }> = [
  { value: "all", label: "All budgets" },
  { value: "100-200", label: "₹100–₹200" },
  { value: "200-400", label: "₹200–₹400" },
  { value: "400-700", label: "₹400–₹700" },
  { value: "700+", label: "₹700+" },
];

const DISTANCE_FILTERS = [
  { value: "all", label: "Any distance" },
  { value: "walking", label: "Walking (≤ 1.2 km)" },
  { value: "3km", label: "Within 3 km" },
  { value: "6km", label: "Within 6 km" },
  { value: "12km", label: "Within 12 km" },
];

const RATING_FILTERS = [
  { value: "0", label: "All ratings" },
  { value: "reviewed", label: "Has campus reviews" },
  { value: "4.5", label: "4.5+ Campus ★" },
  { value: "4.7", label: "4.7+ Top Rated ★" },
];

const CATEGORY_FILTERS: Array<{
  value: FoodPreferenceOption | "all";
  label: string;
}> = [
  { value: "all", label: "All categories" },
  { value: "Cafe", label: "Cafe" },
  { value: "Vegetarian", label: "Vegetarian" },
  { value: "Non-vegetarian", label: "Non-vegetarian" },
  { value: "Fast food", label: "Fast food" },
  { value: "Desserts", label: "Desserts" },
];

const OCCASION_FILTERS: Array<{
  value: OccasionOption | "all";
  label: string;
}> = [
  { value: "all", label: "All occasions" },
  { value: "Casual hangout", label: "Casual hangout" },
  { value: "Date", label: "Date" },
  { value: "Birthday", label: "Birthday" },
  { value: "Group dinner", label: "Group dinner" },
  { value: "Study session", label: "Study session" },
  { value: "Weekend outing", label: "Weekend outing" },
];

type SortOption = "popular" | "distance" | "rating" | "price-asc";

const PAGE_SIZE = 12;

function ExplorePlacesContent({ initialQ }: { initialQ: string }) {
  const { activeCollege, restaurants, catalogLoading } = useCampusVerdict();

  const [query, setQuery] = useState(initialQ);
  const [discoveryCat, setDiscoveryCat] = useState<DiscoveryCategory | "all">(
    "all"
  );
  const [budget, setBudget] = useState<BudgetTier | "all">("all");
  const [distance, setDistance] = useState<string>("all");
  const [minRating, setMinRating] = useState<string>("0");
  const [foodCategory, setFoodCategory] = useState<
    FoodPreferenceOption | "all"
  >("all");
  const [occasion, setOccasion] = useState<OccasionOption | "all">("all");
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [page, setPage] = useState(1);

  const resetPageAndRun = (fn: () => void) => {
    setPage(1);
    fn();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = restaurants.filter((r) => {
      if (q) {
        const hay =
          `${r.name} ${r.cuisine} ${r.area} ${r.address} ${r.shortHook}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        discoveryCat !== "all" &&
        !matchesDiscoveryCategory(r, discoveryCat)
      ) {
        return false;
      }
      if (budget !== "all" && r.budgetTier !== budget) {
        return false;
      }
      if (distance === "walking" && r.distanceKm > 1.2) return false;
      if (distance === "3km" && r.distanceKm > 3.2) return false;
      if (distance === "6km" && r.distanceKm > 6.0) return false;
      if (distance === "12km" && r.distanceKm > 12.0) return false;

      if (minRating === "reviewed") {
        if (r.reviewCount === 0) return false;
      } else {
        const minRateNum = Number(minRating) || 0;
        if (minRateNum > 0 && (r.campusRating === null || r.campusRating < minRateNum)) {
          return false;
        }
      }

      if (
        foodCategory !== "all" &&
        foodCategory !== "Any" &&
        !r.foodOptions.includes(foodCategory)
      ) {
        return false;
      }

      if (vegOnly && !r.foodOptions.includes("Vegetarian")) {
        return false;
      }

      if (occasion !== "all" && !r.occasions.includes(occasion)) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "popular") {
      sorted.sort((a, b) => b.recentActivityScore - a.recentActivityScore);
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => {
        const ra = a.campusRating ?? -1;
        const rb = b.campusRating ?? -1;
        if (rb !== ra) return rb - ra;
        return b.recentActivityScore - a.recentActivityScore;
      });
    } else if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    } else if (sortBy === "distance") {
      sorted.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    return sorted;
  }, [
    restaurants,
    query,
    discoveryCat,
    budget,
    distance,
    minRating,
    foodCategory,
    vegOnly,
    occasion,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const hasActiveFilters =
    query.trim() !== "" ||
    discoveryCat !== "all" ||
    budget !== "all" ||
    distance !== "all" ||
    minRating !== "0" ||
    foodCategory !== "all" ||
    occasion !== "all" ||
    vegOnly;

  const clearAllFilters = () => {
    setQuery("");
    setDiscoveryCat("all");
    setBudget("all");
    setDistance("all");
    setMinRating("0");
    setFoodCategory("all");
    setOccasion("all");
    setVegOnly(false);
    setSortBy("popular");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe7dc] px-3 py-1 text-xs font-bold text-[#b9380f]">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Explore around {activeCollege.shortName}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#191817] sm:text-4xl">
            Explore campus-vetted places
          </h1>
          <p className="mt-1 text-sm text-[#5e5952]">
            Browse genuine Lucknow eateries & campus favourites across Sultanpur
            Road, Palassio, Lulu Mall, Gomti Nagar, and Hazratganj.
          </p>
        </div>

        <Link
          href="/ask"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#191817] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff5a26]"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Can&apos;t decide? Ask Your Campus
        </Link>
      </div>

      {/* Discovery Categories Strip */}
      <div
        aria-label="Discovery categories"
        className="mt-6 flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => resetPageAndRun(() => setDiscoveryCat("all"))}
          aria-pressed={discoveryCat === "all"}
          className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
            discoveryCat === "all"
              ? "border-[#191817] bg-[#191817] text-white"
              : "border-[#e8e0d3] bg-white text-[#4a453f] hover:border-[#191817]"
          }`}
        >
          All spots ({restaurants.length})
        </button>
        {DISCOVERY_CATEGORIES.map((cat) => {
          const active = discoveryCat === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() =>
                resetPageAndRun(() => setDiscoveryCat(active ? "all" : cat))
              }
              className={`min-h-10 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                active
                  ? "border-[#ff5a26] bg-[#ff5a26] text-white shadow-sm"
                  : "border-[#e8e0d3] bg-white text-[#4a453f] hover:border-[#ff5a26] hover:text-[#c93b0e]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search & Multi-Filter Toolbar */}
      <search className="mt-5 rounded-3xl border border-[#e8e0d3] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <label htmlFor="explore-search" className="visually-hidden">
              Search by restaurant or cuisine
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a736b]"
              aria-hidden="true"
            />
            <input
              id="explore-search"
              type="search"
              value={query}
              onChange={(e) => resetPageAndRun(() => setQuery(e.target.value))}
              placeholder="Search restaurant, cuisine, or Lucknow area..."
              className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] pl-10 pr-4 text-sm text-[#191817] placeholder:text-[#8c847a] focus:border-[#ff5a26] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:col-span-6 lg:grid-cols-5">
            <div>
              <label htmlFor="filter-budget" className="visually-hidden">
                Filter by budget
              </label>
              <select
                id="filter-budget"
                value={budget}
                onChange={(e) =>
                  resetPageAndRun(() =>
                    setBudget(e.target.value as BudgetTier | "all")
                  )
                }
                className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
              >
                {BUDGET_FILTERS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-distance" className="visually-hidden">
                Filter by distance
              </label>
              <select
                id="filter-distance"
                value={distance}
                onChange={(e) =>
                  resetPageAndRun(() => setDistance(e.target.value))
                }
                className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
              >
                {DISTANCE_FILTERS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-category" className="visually-hidden">
                Filter by category
              </label>
              <select
                id="filter-category"
                value={foodCategory}
                onChange={(e) =>
                  resetPageAndRun(() =>
                    setFoodCategory(
                      e.target.value as FoodPreferenceOption | "all"
                    )
                  )
                }
                className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
              >
                {CATEGORY_FILTERS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-occasion" className="visually-hidden">
                Filter by occasion
              </label>
              <select
                id="filter-occasion"
                value={occasion}
                onChange={(e) =>
                  resetPageAndRun(() =>
                    setOccasion(e.target.value as OccasionOption | "all")
                  )
                }
                className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
              >
                {OCCASION_FILTERS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-rating" className="visually-hidden">
                Filter by campus rating
              </label>
              <select
                id="filter-rating"
                value={minRating}
                onChange={(e) =>
                  resetPageAndRun(() => setMinRating(e.target.value))
                }
                className="min-h-11 w-full rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold text-[#191817]"
              >
                {RATING_FILTERS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="sort-places" className="visually-hidden">
              Sort places
            </label>
            <select
              id="sort-places"
              value={sortBy}
              onChange={(e) =>
                resetPageAndRun(() => setSortBy(e.target.value as SortOption))
              }
              className="min-h-11 w-full rounded-2xl border border-[#191817] bg-[#191817] px-3 text-xs font-bold text-white"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="distance">Sort: Nearest First</option>
              <option value="price-asc">Sort: Price Low → High</option>
              <option value="rating">Sort: Campus Rating</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0e9dd] pt-3 text-xs text-[#5e5952]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Filter className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
              Showing{" "}
              <strong className="text-[#191817]">{filtered.length}</strong> of{" "}
              {restaurants.length} places around {activeCollege.shortName}
            </span>

            <button
              type="button"
              aria-pressed={vegOnly}
              onClick={() => resetPageAndRun(() => setVegOnly((v) => !v))}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                vegOnly
                  ? "border-[#15803d] bg-[#dcfce7] text-[#15803d]"
                  : "border-[#dfd5c5] bg-[#fbf8f3] text-[#4a453f] hover:border-[#15803d]"
              }`}
            >
              <Leaf className="h-3 w-3" aria-hidden="true" />
              Veg options only
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1 font-bold text-[#c93b0e] hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Clear all filters
            </button>
          )}
        </div>
      </search>

      {/* Results Grid */}
      {catalogLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading campus places"
          className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-3xl border border-[#e8e0d3] bg-white/80"
            />
          ))}
        </div>
      ) : paginated.length > 0 ? (
        <>
          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginated.map((place) => (
              <RestaurantCard key={place.id} restaurant={place} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#e8e0d3] bg-white px-5 py-3.5 text-xs"
            >
              <span className="font-semibold text-[#5e5952]">
                Page <strong className="text-[#191817]">{safePage}</strong> of{" "}
                <strong className="text-[#191817]">{totalPages}</strong> (
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length})
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[#dfd5c5] px-3 py-1 font-bold text-[#191817] hover:bg-[#fbf8f3] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[#191817] px-3.5 py-1 font-bold text-white hover:bg-[#ff5a26] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="mt-10 rounded-[2rem] border border-dashed border-[#d9cebc] bg-white p-10 text-center">
          <p className="font-display text-xl font-bold text-[#191817]">
            No places match all active filters
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5e5952]">
            Try loosening your budget or distance filter, or let Ask Your Campus
            suggest the closest alternatives.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={clearAllFilters}
              className="min-h-11 rounded-full bg-[#191817] px-5 py-2.5 text-xs font-bold text-white"
            >
              Reset filters
            </button>
            <Link
              href="/ask"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#ff5a26] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Ask Your Campus instead
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function ExploreWithParams() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  return <ExplorePlacesContent key={initialQ} initialQ={initialQ} />;
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#5e5952]">
          Loading campus places...
        </div>
      }
    >
      <ExploreWithParams />
    </Suspense>
  );
}
