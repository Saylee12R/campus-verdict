export type BudgetTier = "100-200" | "200-400" | "400-700" | "700+";

export type GroupSizeOption = "Solo" | "2 people" | "3–4 people" | "5+ people";

export type OccasionOption =
  | "Casual hangout"
  | "Date"
  | "Birthday"
  | "Group dinner"
  | "Study session"
  | "Weekend outing";

export type AtmosphereOption =
  | "Quiet"
  | "Aesthetic"
  | "Lively"
  | "Outdoor"
  | "Family-friendly";

export type FoodPreferenceOption =
  | "Any"
  | "Vegetarian"
  | "Non-vegetarian"
  | "Cafe"
  | "Fast food"
  | "Desserts";

export type DistanceOption =
  | "Walking distance"
  | "Within 3 km"
  | "Anywhere nearby";

export type ListingStatus = "verified" | "needs_review" | "demo";

export type DiscoveryCategory =
  | "Best Cafes Near Campus"
  | "Under ₹200"
  | "Budget-Friendly Hangouts"
  | "Best Birthday Spots"
  | "Best Group Dining"
  | "Dessert Destinations"
  | "Weekend Favourites"
  | "Hidden Gems Around Lucknow"
  | "Budget eats"
  | "Cafe hopping"
  | "Birthday spots"
  | "Group hangouts"
  | "Late-evening cravings"
  | "Hidden gems";

export interface College {
  id: string;
  name: string;
  shortName: string;
  city: string;
  campusArea: string;
  gateLandmark: string;
  status: "active" | "preview";
  studentContributorsCount: number;
}

export interface MenuHighlight {
  name: string;
  price: number;
  isVeg: boolean;
  note?: string;
}

export interface Restaurant {
  id: string;
  slug: string;
  collegeId: string;
  name: string;
  area: string;
  address: string;
  cuisine: string;
  primaryCategory: Exclude<FoodPreferenceOption, "Any">;
  foodOptions: Array<Exclude<FoodPreferenceOption, "Any">>;
  pricePerPerson: number;
  budgetTier: BudgetTier;
  distanceKm: number;
  distanceLabel: string;
  walkingMinutes?: number;
  travelNote: string;
  image: string;
  imageAlt: string;
  campusRating: number | null;
  demoPublicRating: number | null;
  reviewCount: number;
  visitVerifiedCount: number;
  demoHours: string | null;
  mapQuery: string;
  coordinates: { lat: number; lng: number };
  occasions: OccasionOption[];
  atmospheres: AtmosphereOption[];
  groupSizes: GroupSizeOption[];
  discoveryCategories: DiscoveryCategory[];
  trendingTag?: "Weekend favourite" | "Budget friendly" | "New discovery";
  isPopular: boolean;
  shortHook: string;
  whyStudentsLoveIt: string[];
  menuHighlights: MenuHighlight[];
  dineoutAvailable: boolean | null;
  swiggyAvailable: boolean | null;
  recentActivityScore: number;
  sourceUrl?: string;
  sourceName?: string;
  sourceCheckedAt?: string;
  listingStatus: ListingStatus;
  isDemo: boolean;
}

export interface CampusReview {
  id: string;
  restaurantId: string;
  collegeId: string;
  userId?: string | null;
  authorPseudonym: string;
  dateISO: string;
  dateLabel: string;
  rating: number;
  budgetSpent: number;
  occasion: OccasionOption;
  comment: string;
  helpfulCount: number;
  campusVerified: boolean;
  visitVerified: boolean;
  visitVerificationMethod?: string;
  visitProofStatus?: "none" | "pending_review" | "verified";
  isDemo: boolean;
}

export interface SavedCollection {
  id: string;
  name: string;
  description: string;
  restaurantIds: string[];
}

export interface RecommendationPreferences {
  queryText?: string;
  budget?: BudgetTier | "";
  groupSize?: GroupSizeOption | "";
  occasion?: OccasionOption | "";
  atmosphere?: AtmosphereOption | "";
  foodPreference?: FoodPreferenceOption | "";
  distance?: DistanceOption | "";
}

export interface RecommendationMatchBreakdown {
  budgetMatch: boolean;
  distanceMatch: boolean;
  occasionMatch: boolean;
  atmosphereMatch: boolean;
  foodMatch: boolean;
  groupMatch: boolean;
}

export interface RecommendationResult {
  restaurant: Restaurant;
  score: number;
  matchPercentage: number;
  exactMatch: boolean;
  explanation: string;
  occasionReason: string;
  budgetCompatibilityLabel: string;
  experienceMatchSummary: string;
  recentReview?: CampusReview;
  matchedCriteria: string[];
  mismatchNotes: string[];
  breakdown: RecommendationMatchBreakdown;
}

export interface RecommendationResponse {
  results: RecommendationResult[];
  hasExactMatches: boolean;
  fallbackNotice?: string;
  interpretedFromText?: string[];
}

export type CampusVerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "demo-verified";

export interface CollegeMembership {
  id: string;
  userId: string;
  collegeId: string;
  verificationMethod: "college_email_domain" | "student_id_review";
  collegeEmail?: string;
  evidenceNote?: string;
  status: "pending" | "verified" | "rejected";
  verifiedAt?: string;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  collegeId: string;
  graduationYear: string;
  campusVerificationStatus: CampusVerificationStatus;
  verifiedCollegeEmail?: string;
  defaultBudget: BudgetTier;
  defaultFoodPreference: FoodPreferenceOption;
  placesDiscoveredCount: number;
  onboardingCompleted?: boolean;
}

export interface ActivityItem {
  id: string;
  type: "review" | "save" | "helpful" | "feedback" | "collection";
  title: string;
  detail: string;
  timestampLabel: string;
}
