import type {
  BudgetTier,
  CampusReview,
  DistanceOption,
  OccasionOption,
  RecommendationMatchBreakdown,
  RecommendationPreferences,
  RecommendationResponse,
  RecommendationResult,
  Restaurant,
} from "@/types/campus-verdict";

export const BUDGET_LABELS: Record<BudgetTier, string> = {
  "100-200": "₹100–₹200",
  "200-400": "₹200–₹400",
  "400-700": "₹400–₹700",
  "700+": "₹700+",
};

const BUDGET_RANGES: Record<BudgetTier, { min: number; max: number }> = {
  "100-200": { min: 0, max: 210 },
  "200-400": { min: 190, max: 400 },
  "400-700": { min: 400, max: 700 },
  "700+": { min: 700, max: Infinity },
};

const DISTANCE_LIMITS: Record<DistanceOption, number> = {
  "Walking distance": 1.2,
  "Within 3 km": 3.2,
  "Anywhere nearby": 15,
};

/**
 * Parses natural-language student planning queries (such as
 * "Need a cafe for 4 friends this Saturday") into structured preference filters
 * so Home hero inputs seamlessly pre-configure Ask Your Campus.
 */
export function parseNaturalLanguagePlan(
  input: string
): { prefs: Partial<RecommendationPreferences>; interpreted: string[] } {
  const text = input.toLowerCase().trim();
  if (!text) return { prefs: {}, interpreted: [] };

  const prefs: Partial<RecommendationPreferences> = { queryText: input.trim() };
  const interpreted: string[] = [];

  // Food / cuisine cues
  if (/(cafe|coffee|chai|tea|brew|espresso|bakery)/.test(text)) {
    prefs.foodPreference = "Cafe";
    interpreted.push("Food: Cafe");
  } else if (/(dessert|waffle|ice cream|cake|sweet|brownie|shake)/.test(text)) {
    prefs.foodPreference = "Desserts";
    interpreted.push("Food: Desserts");
  } else if (/(veg\b|vegetarian|dosa|paneer|thali)/.test(text)) {
    prefs.foodPreference = "Vegetarian";
    interpreted.push("Food: Vegetarian");
  } else if (/(non-veg|non veg|chicken|mutton|biryani|kebab|ramen)/.test(text)) {
    prefs.foodPreference = "Non-vegetarian";
    interpreted.push("Food: Non-vegetarian");
  } else if (/(momo|pizza|roll|fast food|burger|fries|street)/.test(text)) {
    prefs.foodPreference = "Fast food";
    interpreted.push("Food: Fast food");
  }

  // Group size cues
  if (/(solo|alone|myself|just me)/.test(text)) {
    prefs.groupSize = "Solo";
    interpreted.push("Group: Solo");
  } else if (/(5\+|6|7|8|10|squad|gang|whole hostel|large group|team)/.test(text)) {
    prefs.groupSize = "5+ people";
    interpreted.push("Group: 5+ people");
  } else if (/(3|4|four|three|friends|wingmates|few friends)/.test(text)) {
    prefs.groupSize = "3–4 people";
    interpreted.push("Group: 3–4 people");
  } else if (/(2 people|two of us|two friends|partner|date|couple)/.test(text)) {
    prefs.groupSize = "2 people";
    interpreted.push("Group: 2 people");
  }

  // Occasion cues
  if (/(birthday|bday|b'day|celebrate)/.test(text)) {
    prefs.occasion = "Birthday";
    interpreted.push("Occasion: Birthday");
  } else if (/(date|romantic|anniversary)/.test(text)) {
    prefs.occasion = "Date";
    interpreted.push("Occasion: Date");
  } else if (/(study|work|laptop|wifi|wi-fi|assignment|exam|prep)/.test(text)) {
    prefs.occasion = "Study session";
    interpreted.push("Occasion: Study session");
  } else if (/(dinner|treat|feast)/.test(text)) {
    prefs.occasion = "Group dinner";
    interpreted.push("Occasion: Group dinner");
  } else if (/(saturday|sunday|weekend|outing)/.test(text)) {
    prefs.occasion = "Weekend outing";
    interpreted.push("Occasion: Weekend outing");
  } else if (/(hangout|chill|catch up)/.test(text)) {
    prefs.occasion = "Casual hangout";
    interpreted.push("Occasion: Casual hangout");
  }

  // Atmosphere cues
  if (/(quiet|peaceful|calm|silent)/.test(text)) {
    prefs.atmosphere = "Quiet";
    interpreted.push("Atmosphere: Quiet");
  } else if (/(aesthetic|cute|insta|rooftop|cozy|pretty)/.test(text)) {
    prefs.atmosphere = "Aesthetic";
    interpreted.push("Atmosphere: Aesthetic");
  } else if (/(outdoor|open air|garden|lawn|terrace)/.test(text)) {
    prefs.atmosphere = "Outdoor";
    interpreted.push("Atmosphere: Outdoor");
  } else if (/(lively|buzz|fun|energetic|music)/.test(text)) {
    prefs.atmosphere = "Lively";
    interpreted.push("Atmosphere: Lively");
  } else if (/(family|parents)/.test(text)) {
    prefs.atmosphere = "Family-friendly";
    interpreted.push("Atmosphere: Family-friendly");
  }

  // Budget cues
  if (/(cheap|budget|broke|under\s*(?:₹|rs\.?)?\s*200|\b150\b|\b100\b|affordable)/.test(text)) {
    prefs.budget = "100-200";
    interpreted.push("Budget: ₹100–₹200");
  } else if (/(under\s*(?:₹|rs\.?)?\s*400|\b300\b|\b350\b|\b400\b|moderate)/.test(text)) {
    prefs.budget = "200-400";
    interpreted.push("Budget: ₹200–₹400");
  } else if (/(under\s*(?:₹|rs\.?)?\s*700|\b500\b|\b600\b|mid-range|treat)/.test(text)) {
    prefs.budget = "400-700";
    interpreted.push("Budget: ₹400–₹700");
  } else if (/(fancy|upscale|splurge|700\+|\b800\b|\b1000\b)/.test(text)) {
    prefs.budget = "700+";
    interpreted.push("Budget: ₹700+");
  }

  // Distance cues
  if (/(walk|walking|near gate|close to gate|hostel|midnight|late night)/.test(text)) {
    prefs.distance = "Walking distance";
    interpreted.push("Distance: Walking distance");
  } else if (/(within 3|nearby|close by|ahmamau|near iiit|around iiit|near campus|around campus)/.test(text)) {
    prefs.distance = "Within 3 km";
    interpreted.push("Distance: Within 3 km");
  }

  return { prefs, interpreted };
}

function isBudgetCompatible(restaurant: Restaurant, budget: BudgetTier): boolean {
  const { min, max } = BUDGET_RANGES[budget];
  if (budget === "100-200") return restaurant.pricePerPerson <= max;
  if (budget === "700+") return restaurant.pricePerPerson >= min;
  return restaurant.pricePerPerson >= min && restaurant.pricePerPerson <= max;
}

function buildWhyRecommended(
  restaurant: Restaurant,
  prefs: RecommendationPreferences,
  breakdown: RecommendationMatchBreakdown,
  reviewsForPlace: CampusReview[]
): {
  explanation: string;
  occasionReason: string;
  budgetCompatibilityLabel: string;
  experienceMatchSummary: string;
  recentReview?: CampusReview;
} {
  const reasons: string[] = [];

  const occasionPhrase: Record<OccasionOption, string> = {
    "Casual hangout": "easy-going campus hangouts",
    Date: "relaxed, memorable dates without awkward noise",
    Birthday: "birthday celebrations with group-ready tables",
    "Group dinner": "hearty group dinners and smooth bill-splitting",
    "Study session": "unhurried study & laptop sessions",
    "Weekend outing": "worth-the-trip weekend outings",
  };

  if (prefs.occasion && breakdown.occasionMatch) {
    reasons.push(`popular for ${occasionPhrase[prefs.occasion]}`);
  }

  if (prefs.budget && breakdown.budgetMatch) {
    reasons.push(
      `fits your ${BUDGET_LABELS[prefs.budget]} per-person budget (~₹${restaurant.pricePerPerson})`
    );
  }

  if (prefs.distance && breakdown.distanceMatch) {
    reasons.push(
      prefs.distance === "Walking distance"
        ? `just ${restaurant.distanceLabel} away (${restaurant.travelNote.toLowerCase()})`
        : `${restaurant.distanceLabel} from campus (${restaurant.travelNote.toLowerCase()})`
    );
  }

  if (prefs.atmosphere && breakdown.atmosphereMatch) {
    reasons.push(`delivers the ${prefs.atmosphere.toLowerCase()} vibe you asked for`);
  }

  if (prefs.foodPreference && prefs.foodPreference !== "Any" && breakdown.foodMatch) {
    reasons.push(`strong ${prefs.foodPreference.toLowerCase()} choices`);
  }

  const genuineReviews = reviewsForPlace.filter((r) => !r.isDemo);

  if (reasons.length === 0) {
    if (restaurant.campusRating !== null && restaurant.reviewCount > 0) {
      reasons.push(
        `rated ${restaurant.campusRating.toFixed(1)}/5 across ${restaurant.reviewCount} ${
          restaurant.isDemo ? "demo " : ""
        }campus reviews`
      );
    } else {
      reasons.push(
        `located in ${restaurant.area} (${restaurant.distanceLabel}) at ~₹${restaurant.pricePerPerson}/person`
      );
    }
  }

  const verifiedReviews = reviewsForPlace.filter((r) => r.visitVerified).length;
  const feedbackTail =
    genuineReviews.length > 0
      ? `Includes ${genuineReviews.length} student review${
          genuineReviews.length === 1 ? "" : "s"
        }${verifiedReviews > 0 ? ` (${verifiedReviews} visit-verified)` : ""}.`
      : restaurant.reviewCount > 0
      ? `Seeded demo listing (${restaurant.reviewCount} demo reviews; ${verifiedReviews} demo visit-verified).`
      : `Listed via ${restaurant.sourceName ?? "public directory"}; no genuine campus reviews yet — be the first to review this place.`;

  const capitalized =
    reasons[0].charAt(0).toUpperCase() + reasons[0].slice(1);
  const explanation = `${capitalized}${
    reasons.length > 1 ? `, and ${reasons.slice(1).join(", ")}` : ""
  }. ${feedbackTail}`;

  const occasionReason = prefs.occasion
    ? breakdown.occasionMatch
      ? `${prefs.occasion} fit: ${
          restaurant.isDemo ? "Seeded fit" : "Directory & preference match"
        } for ${occasionPhrase[prefs.occasion]} — ${restaurant.shortHook.charAt(0).toLowerCase()}${restaurant.shortHook.slice(1)}`
      : `Closest ${prefs.occasion.toLowerCase()} alternative: Primarily suited for ${restaurant.occasions.slice(0, 2).join(" & ").toLowerCase()}.`
    : `Suited for ${restaurant.occasions.slice(0, 2).join(" & ")}: ${restaurant.shortHook}`;

  const budgetCompatibilityLabel = prefs.budget
    ? breakdown.budgetMatch
      ? `Within ${BUDGET_LABELS[prefs.budget]} (~₹${restaurant.pricePerPerson}/person)`
      : `~₹${restaurant.pricePerPerson}/person (outside ${BUDGET_LABELS[prefs.budget]})`
    : `~₹${restaurant.pricePerPerson}/person (${BUDGET_LABELS[restaurant.budgetTier]} tier)`;

  const sortedRecent = [...reviewsForPlace].sort((a, b) =>
    b.dateISO.localeCompare(a.dateISO)
  );

  const experienceMatchSummary =
    restaurant.whyStudentsLoveIt[0] ??
    (genuineReviews.length === 0 && restaurant.reviewCount === 0
      ? "Verified establishment metadata with no student reviews yet — preference-matched on budget, distance, cuisine, and vibe."
      : restaurant.shortHook);

  return {
    explanation,
    occasionReason,
    budgetCompatibilityLabel,
    experienceMatchSummary,
    recentReview: sortedRecent[0],
  };
}

/**
 * Deterministic, weighted rule-based recommendation engine.
 * Ranks places by budget fit, distance, occasion, atmosphere, food preference,
 * group compatibility, and campus rating + review recency.
 */
export function recommendPlaces(
  restaurants: Restaurant[],
  reviews: CampusReview[],
  rawPrefs: RecommendationPreferences
): RecommendationResponse {
  // Merge parsed natural-language cues without overriding explicit dropdown/chip choices
  const parsed = rawPrefs.queryText
    ? parseNaturalLanguagePlan(rawPrefs.queryText)
    : { prefs: {}, interpreted: [] };

  const prefs: RecommendationPreferences = {
    queryText: rawPrefs.queryText,
    budget: rawPrefs.budget || parsed.prefs.budget || "",
    groupSize: rawPrefs.groupSize || parsed.prefs.groupSize || "",
    occasion: rawPrefs.occasion || parsed.prefs.occasion || "",
    atmosphere: rawPrefs.atmosphere || parsed.prefs.atmosphere || "",
    foodPreference: rawPrefs.foodPreference || parsed.prefs.foodPreference || "",
    distance: rawPrefs.distance || parsed.prefs.distance || "",
  };

  const hasAnyConstraint = Boolean(
    prefs.budget ||
      prefs.groupSize ||
      prefs.occasion ||
      prefs.atmosphere ||
      (prefs.foodPreference && prefs.foodPreference !== "Any") ||
      prefs.distance ||
      prefs.queryText?.trim()
  );

  const scored: RecommendationResult[] = restaurants.map((restaurant) => {
    const placeReviews = reviews.filter((r) => r.restaurantId === restaurant.id);

    const budgetMatch = prefs.budget
      ? isBudgetCompatible(restaurant, prefs.budget)
      : true;
    const distanceMatch = prefs.distance
      ? restaurant.distanceKm <= DISTANCE_LIMITS[prefs.distance]
      : true;
    const occasionMatch = prefs.occasion
      ? restaurant.occasions.includes(prefs.occasion)
      : true;
    const atmosphereMatch = prefs.atmosphere
      ? restaurant.atmospheres.includes(prefs.atmosphere)
      : true;
    const foodMatch =
      prefs.foodPreference && prefs.foodPreference !== "Any"
        ? restaurant.foodOptions.includes(prefs.foodPreference)
        : true;
    const groupMatch = prefs.groupSize
      ? restaurant.groupSizes.includes(prefs.groupSize)
      : true;

    const breakdown: RecommendationMatchBreakdown = {
      budgetMatch,
      distanceMatch,
      occasionMatch,
      atmosphereMatch,
      foodMatch,
      groupMatch,
    };

    // Weighted score out of 100+
    let score = 0;

    // 1. Budget compatibility (30 pts, heavy penalty if overshooting budget)
    if (prefs.budget) {
      if (budgetMatch) {
        score += 30;
      } else {
        const targetMax = BUDGET_RANGES[prefs.budget].max;
        const targetMin = BUDGET_RANGES[prefs.budget].min;
        if (targetMax !== Infinity && restaurant.pricePerPerson > targetMax) {
          const overshoot = restaurant.pricePerPerson - targetMax;
          score -= Math.min(28, Math.round(overshoot / 20));
        } else if (restaurant.pricePerPerson < targetMin) {
          score += 12; // Cheaper than budget is still gentle fallback
        }
      }
    } else {
      score += 15;
    }

    // 2. Occasion match (22 pts)
    if (prefs.occasion) {
      score += occasionMatch ? 22 : -4;
    } else {
      score += 10;
    }

    // 3. Distance fit (16 pts)
    if (prefs.distance) {
      if (distanceMatch) {
        score += 16;
      } else {
        const limit = DISTANCE_LIMITS[prefs.distance];
        score -= Math.min(18, Math.round((restaurant.distanceKm - limit) * 3));
      }
    } else {
      score += Math.max(2, 10 - Math.round(restaurant.distanceKm));
    }

    // 4. Atmosphere match (14 pts)
    if (prefs.atmosphere) {
      score += atmosphereMatch ? 14 : 0;
    } else {
      score += 6;
    }

    // 5. Food preference match (16 pts + 6 bonus if primaryCategory matches)
    if (prefs.foodPreference && prefs.foodPreference !== "Any") {
      if (foodMatch) {
        score +=
          16 + (restaurant.primaryCategory === prefs.foodPreference ? 6 : 0);
      } else {
        score -= 14;
      }
    } else {
      score += 8;
    }

    // 6. Group size match (8 pts)
    if (prefs.groupSize) {
      score += groupMatch ? 8 : 0;
    } else {
      score += 4;
    }

    // 7. Free-text keyword affinity (up to 8 pts, ignoring common filler words)
    if (prefs.queryText && prefs.queryText.trim().length > 2) {
      const stopWords = new Set([
        "for",
        "the",
        "and",
        "with",
        "this",
        "that",
        "want",
        "need",
        "looking",
        "students",
        "friends",
        "people",
        "near",
        "around",
        "from",
        "lucknow",
        "iiit",
        "iiitl",
        "campus",
        "affordable",
        "hangout",
      ]);
      const tokens = prefs.queryText
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 2 && !stopWords.has(t));
      const haystack = `${restaurant.name} ${restaurant.cuisine} ${restaurant.area} ${restaurant.shortHook} ${restaurant.menuHighlights
        .map((m) => m.name)
        .join(" ")}`.toLowerCase();
      let hits = 0;
      for (const token of tokens) {
        if (haystack.includes(token)) hits += 1;
      }
      score += Math.min(8, hits * 3);
    }

    // 8. Genuine campus feedback + listing verification & data freshness (up to 14 pts)
    // Never inflate score based on fabricated/demo ratings.
    const genuinePlaceReviews = placeReviews.filter((r) => !r.isDemo);
    let reviewPts = 0;
    if (genuinePlaceReviews.length > 0) {
      const avgGenuine =
        genuinePlaceReviews.reduce((s, r) => s + r.rating, 0) /
        genuinePlaceReviews.length;
      reviewPts =
        Math.max(0, ((avgGenuine - 3.5) / 1.5) * 6) +
        Math.min(3, genuinePlaceReviews.length);
    } else if (restaurant.isDemo && restaurant.campusRating !== null) {
      // Modest baseline only so demo listings stay comparable without outranking genuine verified spots
      reviewPts = Math.min(3, Math.max(0, restaurant.campusRating - 4.0) * 3);
    }
    const freshnessPts =
      restaurant.listingStatus === "verified"
        ? 4
        : restaurant.listingStatus === "needs_review"
        ? 2
        : 2;
    const activityPts = Math.min(3, (restaurant.recentActivityScore / 100) * 3);
    score += reviewPts + freshnessPts + activityPts;

    const matchedCriteria: string[] = [];
    const mismatchNotes: string[] = [];

    if (prefs.budget) {
      if (budgetMatch) matchedCriteria.push(`Budget ${BUDGET_LABELS[prefs.budget]}`);
      else
        mismatchNotes.push(
          `~₹${restaurant.pricePerPerson}/person (outside ${BUDGET_LABELS[prefs.budget]})`
        );
    }
    if (prefs.distance) {
      if (distanceMatch) matchedCriteria.push(restaurant.distanceLabel);
      else
        mismatchNotes.push(
          `${restaurant.distanceLabel} (further than ${prefs.distance.toLowerCase()})`
        );
    }
    if (prefs.occasion) {
      if (occasionMatch) matchedCriteria.push(prefs.occasion);
      else mismatchNotes.push(`Better known for ${restaurant.occasions[0]}`);
    }
    if (prefs.atmosphere) {
      if (atmosphereMatch) matchedCriteria.push(`${prefs.atmosphere} vibe`);
      else mismatchNotes.push(`Vibe leans ${restaurant.atmospheres.join(" / ")}`);
    }
    if (prefs.foodPreference && prefs.foodPreference !== "Any") {
      if (foodMatch) matchedCriteria.push(prefs.foodPreference);
      else mismatchNotes.push(`Primarily ${restaurant.cuisine}`);
    }
    if (prefs.groupSize) {
      if (groupMatch) matchedCriteria.push(prefs.groupSize);
      else mismatchNotes.push(`Best suited for ${restaurant.groupSizes.join(", ")}`);
    }

    const exactMatch =
      budgetMatch &&
      distanceMatch &&
      occasionMatch &&
      atmosphereMatch &&
      foodMatch &&
      groupMatch;

    const {
      explanation,
      occasionReason,
      budgetCompatibilityLabel,
      experienceMatchSummary,
      recentReview,
    } = buildWhyRecommended(
      restaurant,
      prefs,
      breakdown,
      placeReviews
    );

    const maxBase =
      (prefs.budget ? 30 : 15) +
      (prefs.occasion ? 22 : 10) +
      (prefs.distance ? 16 : 10) +
      (prefs.atmosphere ? 14 : 6) +
      (prefs.foodPreference && prefs.foodPreference !== "Any" ? 22 : 8) +
      (prefs.groupSize ? 8 : 4) +
      14;
    const matchPercentage = Math.max(
      42,
      Math.min(99, Math.round((score / maxBase) * 100))
    );

    return {
      restaurant,
      score: Math.round(score * 10) / 10,
      matchPercentage,
      exactMatch,
      explanation,
      occasionReason,
      budgetCompatibilityLabel,
      experienceMatchSummary,
      recentReview,
      matchedCriteria,
      mismatchNotes,
      breakdown,
    };
  });

  // Sort exact matches first, then by weighted score descending
  scored.sort((a, b) => {
    if (a.exactMatch !== b.exactMatch) return a.exactMatch ? -1 : 1;
    return b.score - a.score;
  });

  const exactMatches = scored.filter((r) => r.exactMatch);
  const hasExactMatches = exactMatches.length > 0;

  let finalResults: RecommendationResult[];
  let fallbackNotice: string | undefined;

  if (!hasAnyConstraint) {
    finalResults = scored.slice(0, 4);
  } else if (exactMatches.length >= 3) {
    finalResults = exactMatches.slice(0, 5);
  } else if (exactMatches.length > 0) {
    // Include exact matches plus top closest alternatives up to 4
    const others = scored.filter((r) => !r.exactMatch).slice(0, 4 - exactMatches.length);
    finalResults = [...exactMatches, ...others];
    fallbackNotice = `Found ${exactMatches.length} exact campus match${
      exactMatches.length === 1 ? "" : "es"
    }. We also included ${others.length} close alternative${
      others.length === 1 ? "" : "s"
    } below with differences noted.`;
  } else {
    finalResults = scored.slice(0, 4);
    fallbackNotice =
      "No single spot around IIIT Lucknow matched every filter at once, so here are the closest campus-vetted alternatives ranked by fit and student feedback.";
  }

  return {
    results: finalResults,
    hasExactMatches,
    fallbackNotice,
    interpretedFromText:
      parsed.interpreted.length > 0 ? parsed.interpreted : undefined,
  };
}

export function buildShareableRecommendationText(
  restaurant: Restaurant,
  whyText?: string
): string {
  const ratingText =
    restaurant.campusRating !== null
      ? `${restaurant.campusRating.toFixed(1)}/5 (${restaurant.reviewCount} reviews)`
      : "No campus reviews yet (be the first to review)";
  return [
    `Campus Verdict Pick (IIIT Lucknow): ${restaurant.name}`,
    `• Area: ${restaurant.area} (${restaurant.distanceLabel} — ${restaurant.travelNote})`,
    `• Cuisine: ${restaurant.cuisine}`,
    `• Est. Spend: ~₹${restaurant.pricePerPerson}/person | Campus Rating: ${ratingText}`,
    whyText ? `• Why campus recommends it: ${whyText}` : `• Note: ${restaurant.shortHook}`,
  ].join("\n");
}
