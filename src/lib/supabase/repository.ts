import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AtmosphereOption,
  BudgetTier,
  CampusReview,
  CampusVerificationStatus,
  College,
  CollegeMembership,
  DiscoveryCategory,
  FoodPreferenceOption,
  GroupSizeOption,
  ListingStatus,
  MenuHighlight,
  OccasionOption,
  RecommendationPreferences,
  Restaurant,
  SavedCollection,
  StudentProfile,
} from "@/types/campus-verdict";

interface DbCollegeRow {
  id: string;
  name: string;
  short_name: string;
  city: string;
  campus_area: string;
  gate_landmark: string;
  status: "active" | "preview";
  student_contributors_count: number;
}

interface DbRestaurantRow {
  id: string;
  slug: string;
  college_id: string;
  name: string;
  area: string;
  address: string;
  cuisine: string;
  primary_category: Exclude<FoodPreferenceOption, "Any">;
  food_options: Array<Exclude<FoodPreferenceOption, "Any">>;
  price_per_person: number;
  budget_tier: BudgetTier;
  distance_km: number | string;
  distance_label: string;
  walking_minutes: number | null;
  travel_note: string;
  image: string;
  image_alt: string;
  campus_rating: number | string | null;
  demo_public_rating: number | string | null;
  review_count: number;
  visit_verified_count: number;
  demo_hours: string | null;
  map_query: string;
  lat: number;
  lng: number;
  occasions: OccasionOption[];
  atmospheres: AtmosphereOption[];
  group_sizes: GroupSizeOption[];
  discovery_categories: DiscoveryCategory[];
  trending_tag: "Weekend favourite" | "Budget friendly" | "New discovery" | null;
  is_popular: boolean;
  short_hook: string;
  why_students_love_it: string[];
  menu_highlights: MenuHighlight[];
  dineout_available: boolean | null;
  swiggy_available: boolean | null;
  recent_activity_score: number;
  source_url?: string | null;
  source_name?: string | null;
  source_checked_at?: string | null;
  listing_status?: ListingStatus | null;
  is_demo?: boolean;
}

interface DbReviewRow {
  id: string;
  restaurant_id: string;
  college_id: string;
  user_id: string | null;
  author_pseudonym: string;
  rating: number;
  budget_spent: number;
  occasion: OccasionOption;
  comment: string;
  helpful_count: number;
  campus_verified: boolean;
  visit_verified: boolean;
  visit_verification_method: string | null;
  visit_proof_status: "none" | "pending_review" | "verified";
  is_demo: boolean;
  created_at: string;
}

interface DbProfileRow {
  id: string;
  display_name: string;
  college_id: string;
  graduation_year: string;
  campus_verification_status: CampusVerificationStatus;
  verified_college_email: string | null;
  default_budget: BudgetTier;
  default_food_preference: FoodPreferenceOption;
  places_discovered_count: number;
  onboarding_completed: boolean;
}

interface DbMembershipRow {
  id: string;
  user_id: string;
  college_id: string;
  verification_method: "college_email_domain" | "student_id_review";
  college_email: string | null;
  evidence_note: string | null;
  status: "pending" | "verified" | "rejected";
  verified_at: string | null;
}

export function formatRelativeDateLabel(isoTimestamp: string): string {
  const then = new Date(isoTimestamp).getTime();
  if (Number.isNaN(then)) return "Recently";
  const diffMs = Math.max(0, Date.now() - then);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`;
}

function mapCollege(row: DbCollegeRow): College {
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    city: row.city,
    campusArea: row.campus_area,
    gateLandmark: row.gate_landmark,
    status: row.status,
    studentContributorsCount: row.student_contributors_count,
  };
}

function mapRestaurant(row: DbRestaurantRow): Restaurant {
  return {
    id: row.id,
    slug: row.slug,
    collegeId: row.college_id,
    name: row.name,
    area: row.area,
    address: row.address,
    cuisine: row.cuisine,
    primaryCategory: row.primary_category,
    foodOptions: row.food_options ?? [],
    pricePerPerson: row.price_per_person,
    budgetTier: row.budget_tier,
    distanceKm: Number(row.distance_km),
    distanceLabel: row.distance_label,
    walkingMinutes: row.walking_minutes ?? undefined,
    travelNote: row.travel_note,
    image: row.image,
    imageAlt: row.image_alt,
    campusRating:
      row.campus_rating !== null && row.campus_rating !== undefined
        ? Number(row.campus_rating)
        : null,
    demoPublicRating:
      row.demo_public_rating !== null && row.demo_public_rating !== undefined
        ? Number(row.demo_public_rating)
        : null,
    reviewCount: row.review_count,
    visitVerifiedCount: row.visit_verified_count,
    demoHours: row.demo_hours ?? null,
    mapQuery: row.map_query,
    coordinates: { lat: row.lat, lng: row.lng },
    occasions: row.occasions ?? [],
    atmospheres: row.atmospheres ?? [],
    groupSizes: row.group_sizes ?? [],
    discoveryCategories: row.discovery_categories ?? [],
    trendingTag: row.trending_tag ?? undefined,
    isPopular: row.is_popular,
    shortHook: row.short_hook,
    whyStudentsLoveIt: row.why_students_love_it ?? [],
    menuHighlights: Array.isArray(row.menu_highlights)
      ? row.menu_highlights
      : [],
    dineoutAvailable:
      row.dineout_available !== undefined ? row.dineout_available : null,
    swiggyAvailable:
      row.swiggy_available !== undefined ? row.swiggy_available : null,
    recentActivityScore: row.recent_activity_score,
    sourceUrl: row.source_url ?? undefined,
    sourceName: row.source_name ?? undefined,
    sourceCheckedAt: row.source_checked_at ?? undefined,
    listingStatus: row.listing_status ?? (row.is_demo === false ? "verified" : "demo"),
    isDemo: row.is_demo ?? true,
  };
}

export function mapReview(row: DbReviewRow): CampusReview {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    collegeId: row.college_id,
    userId: row.user_id,
    authorPseudonym: row.author_pseudonym,
    dateISO: row.created_at.slice(0, 10),
    dateLabel: formatRelativeDateLabel(row.created_at),
    rating: row.rating,
    budgetSpent: row.budget_spent,
    occasion: row.occasion,
    comment: row.comment,
    helpfulCount: row.helpful_count,
    campusVerified: row.campus_verified,
    visitVerified: row.visit_verified,
    visitVerificationMethod: row.visit_verification_method ?? undefined,
    visitProofStatus: row.visit_proof_status,
    isDemo: row.is_demo,
  };
}

function mapProfile(row: DbProfileRow): StudentProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    collegeId: row.college_id,
    graduationYear: row.graduation_year,
    campusVerificationStatus: row.campus_verification_status,
    verifiedCollegeEmail: row.verified_college_email ?? undefined,
    defaultBudget: row.default_budget,
    defaultFoodPreference: row.default_food_preference,
    placesDiscoveredCount: row.places_discovered_count,
    onboardingCompleted: row.onboarding_completed,
  };
}

function mapMembership(row: DbMembershipRow): CollegeMembership {
  return {
    id: row.id,
    userId: row.user_id,
    collegeId: row.college_id,
    verificationMethod: row.verification_method,
    collegeEmail: row.college_email ?? undefined,
    evidenceNote: row.evidence_note ?? undefined,
    status: row.status,
    verifiedAt: row.verified_at ?? undefined,
  };
}

export async function fetchPublicCatalog(supabase: SupabaseClient): Promise<{
  colleges: College[];
  restaurants: Restaurant[];
  reviews: CampusReview[];
}> {
  const [collegesRes, restaurantsRes, reviewsRes] = await Promise.all([
    supabase.from("colleges").select("*").order("status", { ascending: true }),
    supabase
      .from("restaurants")
      .select("*")
      .order("recent_activity_score", { ascending: false })
      .range(0, 499),
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .range(0, 499),
  ]);

  if (collegesRes.error) throw collegesRes.error;
  if (restaurantsRes.error) throw restaurantsRes.error;
  if (reviewsRes.error) throw reviewsRes.error;

  return {
    colleges: ((collegesRes.data ?? []) as DbCollegeRow[]).map(mapCollege),
    restaurants: ((restaurantsRes.data ?? []) as DbRestaurantRow[]).map(
      mapRestaurant
    ),
    reviews: ((reviewsRes.data ?? []) as DbReviewRow[]).map(mapReview),
  };
}

export async function fetchUserWorkspace(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  profile: StudentProfile | null;
  memberships: CollegeMembership[];
  savedRestaurantIds: string[];
  collections: SavedCollection[];
  helpfulReviewIds: string[];
  recommendationFeedback: Record<string, "yes" | "no">;
}> {
  const [
    profileRes,
    membershipsRes,
    savedRes,
    collectionsRes,
    collectionItemsRes,
    helpfulRes,
    feedbackRes,
  ] = await Promise.all([
    supabase
      .from("student_profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle(),
    supabase.from("college_memberships").select("*").eq("user_id", userId),
    supabase.from("saved_places").select("restaurant_id").eq("user_id", userId),
    supabase
      .from("saved_collections")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase.from("saved_collection_items").select("collection_id, restaurant_id"),
    supabase
      .from("review_helpful_votes")
      .select("review_id")
      .eq("user_id", userId),
    supabase
      .from("recommendation_feedback")
      .select("session_key, helpful")
      .eq("user_id", userId),
  ]);

  if (profileRes.error) throw profileRes.error;
  if (membershipsRes.error) throw membershipsRes.error;
  if (savedRes.error) throw savedRes.error;
  if (collectionsRes.error) throw collectionsRes.error;
  if (collectionItemsRes.error) throw collectionItemsRes.error;
  if (helpfulRes.error) throw helpfulRes.error;
  if (feedbackRes.error) throw feedbackRes.error;

  const itemsByCollection = new Map<string, string[]>();
  for (const item of (collectionItemsRes.data ?? []) as Array<{
    collection_id: string;
    restaurant_id: string;
  }>) {
    const existing = itemsByCollection.get(item.collection_id) ?? [];
    existing.push(item.restaurant_id);
    itemsByCollection.set(item.collection_id, existing);
  }

  const collections: SavedCollection[] = (
    (collectionsRes.data ?? []) as Array<{
      id: string;
      name: string;
      description: string;
    }>
  ).map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    restaurantIds: itemsByCollection.get(c.id) ?? [],
  }));

  const recommendationFeedback: Record<string, "yes" | "no"> = {};
  for (const row of (feedbackRes.data ?? []) as Array<{
    session_key: string;
    helpful: boolean;
  }>) {
    recommendationFeedback[row.session_key] = row.helpful ? "yes" : "no";
  }

  return {
    profile: profileRes.data
      ? mapProfile(profileRes.data as DbProfileRow)
      : null,
    memberships: ((membershipsRes.data ?? []) as DbMembershipRow[]).map(
      mapMembership
    ),
    savedRestaurantIds: ((savedRes.data ?? []) as Array<{ restaurant_id: string }>).map(
      (r) => r.restaurant_id
    ),
    collections,
    helpfulReviewIds: (
      (helpfulRes.data ?? []) as Array<{ review_id: string }>
    ).map((r) => r.review_id),
    recommendationFeedback,
  };
}

export async function upsertStudentProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: Partial<StudentProfile>
): Promise<StudentProfile> {
  const payload: Record<string, unknown> = { id: userId };
  if (patch.displayName !== undefined) payload.display_name = patch.displayName;
  if (patch.collegeId !== undefined) payload.college_id = patch.collegeId;
  if (patch.graduationYear !== undefined)
    payload.graduation_year = patch.graduationYear;
  if (patch.defaultBudget !== undefined)
    payload.default_budget = patch.defaultBudget;
  if (patch.defaultFoodPreference !== undefined)
    payload.default_food_preference = patch.defaultFoodPreference;
  if (patch.placesDiscoveredCount !== undefined)
    payload.places_discovered_count = patch.placesDiscoveredCount;
  if (patch.onboardingCompleted !== undefined)
    payload.onboarding_completed = patch.onboardingCompleted;

  const { data, error } = await supabase
    .from("student_profiles")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error) throw error;
  return mapProfile(data as DbProfileRow);
}

export async function submitCollegeMembership(
  supabase: SupabaseClient,
  params: {
    userId: string;
    collegeId: string;
    verificationMethod: "college_email_domain" | "student_id_review";
    collegeEmail?: string;
    evidenceNote?: string;
  }
): Promise<CollegeMembership> {
  const { data, error } = await supabase
    .from("college_memberships")
    .upsert(
      {
        user_id: params.userId,
        college_id: params.collegeId,
        verification_method: params.verificationMethod,
        college_email: params.collegeEmail?.trim().toLowerCase() || null,
        evidence_note: params.evidenceNote?.trim() || null,
      },
      { onConflict: "user_id,college_id" }
    )
    .select("*")
    .single();

  if (error) throw error;
  return mapMembership(data as DbMembershipRow);
}

export async function insertCampusReview(
  supabase: SupabaseClient,
  params: {
    userId: string;
    restaurantId: string;
    collegeId: string;
    authorPseudonym: string;
    rating: number;
    occasion: OccasionOption;
    budgetSpent: number;
    comment: string;
    visitVerificationMethod?: string;
  }
): Promise<CampusReview> {
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      user_id: params.userId,
      restaurant_id: params.restaurantId,
      college_id: params.collegeId,
      author_pseudonym: params.authorPseudonym,
      rating: params.rating,
      occasion: params.occasion,
      budget_spent: params.budgetSpent,
      comment: params.comment.trim(),
      visit_verification_method: params.visitVerificationMethod?.trim() || null,
      is_demo: false,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapReview(data as DbReviewRow);
}

export async function setSavedPlace(
  supabase: SupabaseClient,
  userId: string,
  restaurantId: string,
  shouldSave: boolean
): Promise<void> {
  if (shouldSave) {
    const { error } = await supabase
      .from("saved_places")
      .upsert(
        { user_id: userId, restaurant_id: restaurantId },
        { onConflict: "user_id,restaurant_id" }
      );
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("saved_places")
      .delete()
      .eq("user_id", userId)
      .eq("restaurant_id", restaurantId);
    if (error) throw error;
  }
}

export async function createSavedCollectionDb(
  supabase: SupabaseClient,
  userId: string,
  name: string,
  description: string
): Promise<SavedCollection> {
  const { data, error } = await supabase
    .from("saved_collections")
    .insert({
      user_id: userId,
      name: name.trim(),
      description: description.trim(),
    })
    .select("*")
    .single();

  if (error) throw error;
  const row = data as { id: string; name: string; description: string };
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    restaurantIds: [],
  };
}

export async function setCollectionItemDb(
  supabase: SupabaseClient,
  collectionId: string,
  restaurantId: string,
  shouldAdd: boolean
): Promise<void> {
  if (shouldAdd) {
    const { error } = await supabase
      .from("saved_collection_items")
      .upsert(
        { collection_id: collectionId, restaurant_id: restaurantId },
        { onConflict: "collection_id,restaurant_id" }
      );
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("saved_collection_items")
      .delete()
      .eq("collection_id", collectionId)
      .eq("restaurant_id", restaurantId);
    if (error) throw error;
  }
}

export async function setHelpfulVoteDb(
  supabase: SupabaseClient,
  userId: string,
  reviewId: string,
  shouldVote: boolean
): Promise<void> {
  if (shouldVote) {
    const { error } = await supabase
      .from("review_helpful_votes")
      .upsert(
        { user_id: userId, review_id: reviewId },
        { onConflict: "review_id,user_id" }
      );
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("review_helpful_votes")
      .delete()
      .eq("user_id", userId)
      .eq("review_id", reviewId);
    if (error) throw error;
  }
}

export async function upsertRecommendationFeedbackDb(
  supabase: SupabaseClient,
  params: {
    userId: string;
    collegeId: string;
    sessionKey: string;
    preferences: RecommendationPreferences;
    helpful: boolean;
  }
): Promise<void> {
  const { error } = await supabase.from("recommendation_feedback").upsert(
    {
      user_id: params.userId,
      college_id: params.collegeId,
      session_key: params.sessionKey,
      preferences: params.preferences,
      helpful: params.helpful,
    },
    { onConflict: "user_id,session_key" }
  );
  if (error) throw error;
}
