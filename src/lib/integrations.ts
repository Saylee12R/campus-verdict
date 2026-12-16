import type { RecommendationPreferences, Restaurant } from "@/types/campus-verdict";

export type DemoActionKind = "dineout" | "swiggy" | "menu";

export interface DemoActionDetails {
  kind: DemoActionKind;
  restaurant: Restaurant;
  title: string;
  subtitle: string;
  disclaimer: string;
  partnerLabel: string;
  ctaLabel: string;
}

/**
 * Modular integration helper for Swiggy Food, Dineout, and Maps.
 * In this competition prototype, booking and ordering actions open
 * clearly-labelled conceptual/demo confirmation modals rather than
 * calling unofficial APIs or claiming real transactions.
 */
export function buildDemoIntegrationPayload(
  kind: DemoActionKind,
  restaurant: Restaurant
): DemoActionDetails {
  if (kind === "dineout") {
    return {
      kind,
      restaurant,
      title: `Dineout Table Preview — ${restaurant.name}`,
      subtitle: `${restaurant.area} • ~₹${restaurant.pricePerPerson}/person`,
      partnerLabel: "Conceptual Dineout Handoff (Demo)",
      disclaimer:
        "Prototype simulation only: no real table reservation is placed. In production, this deep-links directly into an authorized Dineout booking flow with campus group-size pre-filled.",
      ctaLabel: "Simulate Dineout Handoff",
    };
  }

  if (kind === "swiggy") {
    return {
      kind,
      restaurant,
      title: `Swiggy Delivery Preview — ${restaurant.name}`,
      subtitle: `${restaurant.cuisine} • Delivers near IIIT Lucknow (Demo)`,
      partnerLabel: "Conceptual Swiggy Food Handoff (Demo)",
      disclaimer:
        "Prototype simulation only: no real food order is placed. In production, this hands off the selected campus-recommended restaurant to an authorized Swiggy Food storefront.",
      ctaLabel: "Simulate Swiggy Handoff",
    };
  }

  return {
    kind: "menu",
    restaurant,
    title: `Student-Pick Menu Preview — ${restaurant.name}`,
    subtitle: `Popular dishes ordered by IIIT Lucknow students (Demo pricing)`,
    partnerLabel: "Demo Menu Highlights",
    disclaimer:
      "Menu prices and items below are representative demo data curated for the Campus Verdict prototype.",
    ctaLabel: "Done Exploring",
  };
}

export function buildGoogleMapsUrl(restaurant: Restaurant): string {
  const query = encodeURIComponent(`${restaurant.name}, ${restaurant.mapQuery}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/**
 * Optional AI-integration adapter stub for future server-side LLM enrichment.
 * Campus Verdict runs 100% deterministically on `recommendPlaces()` without API keys.
 */
export interface OptionalAiExplanationAdapter {
  isConfigured: () => boolean;
  summarizeCampusVibe: (
    restaurant: Restaurant,
    prefs: RecommendationPreferences
  ) => Promise<string | null>;
}

export const optionalAiAdapter: OptionalAiExplanationAdapter = {
  isConfigured: () => false,
  summarizeCampusVibe: async () => null,
};
