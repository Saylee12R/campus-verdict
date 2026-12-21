"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bookmark,
  Check,
  Database,
  FolderPlus,
  GraduationCap,
  LogOut,
  Mail,
  MessageSquareHeart,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { BUDGET_LABELS } from "@/lib/recommender";
import { RestaurantCard } from "@/components/RestaurantCard";
import type { BudgetTier, FoodPreferenceOption } from "@/types/campus-verdict";

export default function StudentProfilePage() {
  const {
    activeCollege,
    profile,
    updateProfile,
    restaurants,
    savedRestaurantIds,
    collections,
    createCollection,
    toggleRestaurantInCollection,
    reviews,
    activities,
    resetDemoData,
    openOnboarding,
    isSupabaseEnabled,
    remoteCatalogConnected,
    catalogError,
    backendMode,
    authUser,
    authLoading,
    memberships,
    signInWithPassword,
    signUpWithEmail,
    signInWithMagicLink,
    signOut,
    requestCollegeVerification,
  } = useCampusVerdict();

  const [authTab, setAuthTab] = useState<"signin" | "signup" | "magic">(
    "signin"
  );
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authDisplayName, setAuthDisplayName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authStatusMsg, setAuthStatusMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [verifyMethod, setVerifyMethod] = useState<
    "college_email_domain" | "student_id_review"
  >("college_email_domain");
  const [verifyEmail, setVerifyEmail] = useState("");
  const [verifyNote, setVerifyNote] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [budgetDraft, setBudgetDraft] = useState<BudgetTier>(
    profile.defaultBudget
  );
  const [foodDraft, setFoodDraft] = useState<FoodPreferenceOption>(
    profile.defaultFoodPreference
  );

  const [newColName, setNewColName] = useState("");
  const [newColDesc, setNewColDesc] = useState("");

  const savedRestaurants = useMemo(
    () => restaurants.filter((r) => savedRestaurantIds.includes(r.id)),
    [restaurants, savedRestaurantIds]
  );

  const userReviewsCount = useMemo(
    () => reviews.filter((r) => !r.isDemo).length,
    [reviews]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (!cleaned) return;
    updateProfile({
      displayName: cleaned,
      defaultBudget: budgetDraft,
      defaultFoodPreference: foodDraft,
    });
    setEditingProfile(false);
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection(newColName, newColDesc);
    setNewColName("");
    setNewColDesc("");
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthStatusMsg(null);
    setAuthBusy(true);
    try {
      if (authTab === "signin") {
        const res = await signInWithPassword(authEmail, authPassword);
        if (res.error) setAuthError(res.error);
      } else if (authTab === "signup") {
        const res = await signUpWithEmail(
          authEmail,
          authPassword,
          authDisplayName
        );
        if (res.error) setAuthError(res.error);
        else if (res.needsConfirmation) {
          setAuthStatusMsg(
            "Confirmation link sent to your email. Click it to activate Supabase sync."
          );
        }
      } else {
        const res = await signInWithMagicLink(authEmail);
        if (res.error) setAuthError(res.error);
        else {
          setAuthStatusMsg("Magic link sent! Open your inbox to sign in.");
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    setVerifyBusy(true);
    try {
      const res = await requestCollegeVerification({
        collegeId: activeCollege.id,
        verificationMethod: verifyMethod,
        collegeEmail: verifyEmail,
        evidenceNote: verifyNote,
      });
      if (res.error) setVerifyError(res.error);
    } finally {
      setVerifyBusy(false);
    }
  };

  const verificationBadgeText =
    backendMode === "supabase-authenticated"
      ? profile.campusVerificationStatus === "verified"
        ? "Campus Member Verified"
        : profile.campusVerificationStatus === "pending"
        ? "Campus Verification Pending"
        : "Campus Unverified"
      : "Campus Verified (Demo)";

  const verificationBadgeClass =
    backendMode === "supabase-authenticated" &&
    profile.campusVerificationStatus !== "verified"
      ? "bg-[#fff9e6] text-[#7a5a12]"
      : "bg-[#dcfce7] text-[#15803d]";

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Profile Identity Banner */}
      <section className="rounded-[2rem] bg-[#191817] p-6 text-white shadow-xl sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[#ff5a26] font-display text-2xl font-extrabold text-white shadow">
              {profile.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                  {profile.displayName}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${verificationBadgeClass}`}
                >
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  {verificationBadgeText}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#d9d2c8]">
                {activeCollege.name} • {profile.graduationYear}
              </p>
              <p className="mt-1 text-xs text-[#b5ada2]">
                Default outing taste:{" "}
                <strong className="text-white">
                  {BUDGET_LABELS[profile.defaultBudget]}
                </strong>{" "}
                •{" "}
                <strong className="text-white">
                  {profile.defaultFoodPreference}
                </strong>{" "}
                (
                {backendMode === "supabase-authenticated"
                  ? "Synced with Supabase PostgreSQL"
                  : "Demo local profile — no real credentials required"}
                )
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setNameDraft(profile.displayName);
                setBudgetDraft(profile.defaultBudget);
                setFoodDraft(profile.defaultFoodPreference);
                setEditingProfile((o) => !o);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              {editingProfile ? "Cancel edit" : "Edit profile"}
            </button>
            <button
              type="button"
              onClick={openOnboarding}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Replay onboarding
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-white/20 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset demo data
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="mt-7 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 sm:gap-5">
          <div className="rounded-2xl bg-white/5 p-3.5 sm:p-4">
            <p className="text-xs text-[#c6bfb5]">Saved Places</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-white">
              {savedRestaurantIds.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3.5 sm:p-4">
            <p className="text-xs text-[#c6bfb5]">Reviews Contributed</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#f5c451]">
              {userReviewsCount}
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3.5 sm:p-4">
            <p className="text-xs text-[#c6bfb5]">Places Discovered</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-[#ff5a26]">
              {profile.placesDiscoveredCount}
            </p>
          </div>
        </div>
      </section>

      {/* Supabase Account & College Membership Verification */}
      <section
        aria-labelledby="supabase-auth-heading"
        className="mt-6 rounded-[2rem] border border-[#e8e0d3] bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffe7dc] text-[#c93b0e]">
              <Database className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="supabase-auth-heading"
                className="font-display text-lg font-bold text-[#191817]"
              >
                {isSupabaseEnabled
                  ? "Student Account & College Verification (Supabase)"
                  : "Backend Persistence: Local Demo Mode"}
              </h2>
              <p className="text-xs text-[#5e5952]">
                {!isSupabaseEnabled
                  ? "Supabase env vars are not set, so Campus Verdict is running cleanly in fallback Demo Mode with browser persistence."
                  : authUser
                  ? `Signed in as ${authUser.email ?? authUser.id}. Saved places, collections, reviews, and votes sync to PostgreSQL.`
                  : "Sign in with Supabase Auth to persist your profile, reviews, collections, and college verification across devices."}
              </p>
            </div>
          </div>

          {authUser && (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dfd5c5] px-4 py-2 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          )}
        </div>

        {isSupabaseEnabled && authLoading && (
          <p className="mt-4 text-xs text-[#5e5952]">
            Checking Supabase session...
          </p>
        )}

        {isSupabaseEnabled && !authLoading && !authUser && (
          <div className="mt-5 border-t border-[#f0e9dd] pt-5">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "signin", label: "Sign in" },
                  { id: "signup", label: "Create student account" },
                  { id: "magic", label: "Magic link" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={authTab === tab.id}
                  onClick={() => {
                    setAuthTab(tab.id);
                    setAuthError(null);
                    setAuthStatusMsg(null);
                  }}
                  className={`min-h-9 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    authTab === tab.id
                      ? "bg-[#191817] text-white"
                      : "bg-[#fbf8f3] text-[#5e5952] hover:text-[#191817]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAuthSubmit}
              className="mt-4 grid gap-3 sm:grid-cols-3"
            >
              {authTab === "signup" && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="block text-xs font-bold text-[#5e5952]"
                  >
                    Display name
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    value={authDisplayName}
                    onChange={(e) => setAuthDisplayName(e.target.value)}
                    placeholder="e.g. Aarav (IIITL '27)"
                    required
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-bold text-[#5e5952]"
                >
                  Student email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@iiitl.ac.in (or personal)"
                  required
                  className="mt-1 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm"
                />
              </div>

              {authTab !== "magic" && (
                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-bold text-[#5e5952]"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    minLength={6}
                    required
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm"
                  />
                </div>
              )}

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#ff5a26] px-4 text-xs font-bold text-white hover:bg-[#e54917] disabled:opacity-60"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {authBusy
                    ? "Please wait..."
                    : authTab === "signin"
                    ? "Sign in"
                    : authTab === "signup"
                    ? "Sign up"
                    : "Send magic link"}
                </button>
              </div>
            </form>

            {authError && (
              <p
                role="alert"
                className="mt-3 text-xs font-semibold text-red-700"
              >
                {authError}
              </p>
            )}
            {authStatusMsg && (
              <p
                role="status"
                className="mt-3 text-xs font-semibold text-[#15803d]"
              >
                {authStatusMsg}
              </p>
            )}
            <p className="mt-3 text-[11px] text-[#5e5952]">
              Accounts without a confirmed <code>@iiitl.ac.in</code> email start
              as <strong>Unverified</strong>—Campus Verdict never auto-verifies
              college or visit claims without proof.
            </p>
          </div>
        )}

        {/* Live vs Demo Module Status */}
        <div className="mt-5 grid gap-2.5 border-t border-[#f0e9dd] pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] px-3.5 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
              Colleges, Places & Reviews
            </p>
            <p className="mt-1 text-xs font-bold text-[#191817]">
              {remoteCatalogConnected
                ? "Live Supabase PostgreSQL"
                : catalogError
                ? "Fallback Demo (DB error)"
                : "Local Demo Seed"}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] px-3.5 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
              Auth & User Workspace
            </p>
            <p className="mt-1 text-xs font-bold text-[#191817]">
              {backendMode === "supabase-authenticated"
                ? "Live Supabase Synced"
                : isSupabaseEnabled
                ? "Guest (Sign in to sync)"
                : "Local Browser Storage"}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] px-3.5 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
              Campus Verification
            </p>
            <p className="mt-1 text-xs font-bold text-[#191817]">
              {backendMode === "supabase-authenticated"
                ? `DB Status: ${profile.campusVerificationStatus}`
                : "Demo Verification Only"}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] px-3.5 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
              Dineout / Swiggy Handoffs
            </p>
            <p className="mt-1 text-xs font-bold text-[#191817]">
              Conceptual Demo Flow
            </p>
          </div>
        </div>

        {isSupabaseEnabled && authUser && (
          <div className="mt-5 border-t border-[#f0e9dd] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#191817]">
                <ShieldCheck className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
                College Membership Verification ({activeCollege.shortName}):{" "}
                <span className="uppercase text-[#c93b0e]">
                  {profile.campusVerificationStatus}
                </span>
              </div>
              {memberships[0]?.collegeEmail && (
                <span className="text-xs text-[#5e5952]">
                  Submitted email: {memberships[0].collegeEmail} (
                  {memberships[0].status})
                </span>
              )}
            </div>

            {profile.campusVerificationStatus !== "verified" && (
              <form
                onSubmit={handleVerificationSubmit}
                className="mt-3 grid gap-3 sm:grid-cols-12"
              >
                <select
                  aria-label="Verification method"
                  value={verifyMethod}
                  onChange={(e) =>
                    setVerifyMethod(
                      e.target.value as
                        | "college_email_domain"
                        | "student_id_review"
                    )
                  }
                  className="min-h-11 rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-xs font-semibold sm:col-span-4"
                >
                  <option value="college_email_domain">
                    Institutional email (@iiitl.ac.in)
                  </option>
                  <option value="student_id_review">
                    Manual campus ID review
                  </option>
                </select>
                <input
                  type="email"
                  aria-label="Institutional email"
                  value={verifyEmail}
                  onChange={(e) => setVerifyEmail(e.target.value)}
                  placeholder="roll@iiitl.ac.in"
                  className="min-h-11 rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-xs sm:col-span-3"
                />
                <input
                  type="text"
                  aria-label="Verification note"
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                  placeholder="Optional roll/batch note"
                  className="min-h-11 rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-xs sm:col-span-3"
                />
                <button
                  type="submit"
                  disabled={verifyBusy}
                  className="min-h-11 rounded-xl bg-[#191817] px-4 text-xs font-bold text-white hover:bg-[#ff5a26] sm:col-span-2"
                >
                  {verifyBusy ? "Saving..." : "Submit"}
                </button>
              </form>
            )}
            {verifyError && (
              <p className="mt-2 text-xs font-semibold text-red-700">
                {verifyError}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Edit Profile Panel */}
      {editingProfile && (
        <form
          onSubmit={handleSaveProfile}
          className="mt-6 rounded-[2rem] border border-[#e8e0d3] bg-white p-6 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-[#191817]">
            Update demo display name & preferences
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="profile-display-name"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Display name
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                required
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm font-semibold text-[#191817]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-default-budget"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Preferred budget
              </label>
              <select
                id="profile-default-budget"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value as BudgetTier)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-sm font-semibold text-[#191817]"
              >
                <option value="100-200">₹100–₹200</option>
                <option value="200-400">₹200–₹400</option>
                <option value="400-700">₹400–₹700</option>
                <option value="700+">₹700+</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-default-food"
                className="block text-xs font-bold uppercase tracking-wider text-[#5e5952]"
              >
                Food preference
              </label>
              <select
                id="profile-default-food"
                value={foodDraft}
                onChange={(e) =>
                  setFoodDraft(e.target.value as FoodPreferenceOption)
                }
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[#dfd5c5] bg-[#fbf8f3] px-3 text-sm font-semibold text-[#191817]"
              >
                <option value="Any">Any</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-vegetarian">Non-vegetarian</option>
                <option value="Cafe">Cafe</option>
                <option value="Fast food">Fast food</option>
                <option value="Desserts">Desserts</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#ff5a26] px-5 py-2 text-xs font-bold text-white hover:bg-[#e54917]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Save changes
            </button>
          </div>
        </form>
      )}

      {/* Saved Collections + Recent Activity */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <section
          aria-labelledby="collections-heading"
          className="space-y-5 lg:col-span-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="collections-heading"
                className="font-display text-2xl font-bold text-[#191817]"
              >
                Saved Collections
              </h2>
              <p className="text-xs text-[#5e5952]">
                Organize go-to spots for birthdays, study cafes, or weekend
                plans.
              </p>
            </div>
          </div>

          {/* Create Collection Form */}
          <form
            onSubmit={handleCreateCollection}
            className="grid gap-2.5 rounded-3xl border border-[#e8e0d3] bg-white p-4 sm:grid-cols-12"
          >
            <input
              type="text"
              aria-label="New collection name"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="New list name (e.g. Post-exam treats)"
              className="min-h-11 rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm sm:col-span-5"
            />
            <input
              type="text"
              aria-label="New collection description"
              value={newColDesc}
              onChange={(e) => setNewColDesc(e.target.value)}
              placeholder="Short note (optional)"
              className="min-h-11 rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-3.5 text-sm sm:col-span-5"
            />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#191817] px-4 text-xs font-bold text-white hover:bg-[#ff5a26] sm:col-span-2"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              Create
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2">
            {collections.map((col) => {
              const items = restaurants.filter((r) =>
                col.restaurantIds.includes(r.id)
              );
              return (
                <article
                  key={col.id}
                  className="flex flex-col rounded-3xl border border-[#e8e0d3] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#191817]">
                        {col.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5e5952]">
                        {col.description}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#ffe7dc] px-2.5 py-0.5 text-xs font-bold text-[#b9380f]">
                      {items.length}
                    </span>
                  </div>

                  <ul className="mt-4 flex-1 space-y-2">
                    {items.map((place) => (
                      <li
                        key={place.id}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-[#fbf8f3] px-3 py-2 text-xs"
                      >
                        <Link
                          href={`/places/${place.slug}`}
                          className="truncate font-semibold text-[#191817] hover:text-[#ff5a26]"
                        >
                          {place.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            toggleRestaurantInCollection(col.id, place.id)
                          }
                          aria-label={`Remove ${place.name} from ${col.name}`}
                          className="shrink-0 text-[#7a736b] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                    {items.length === 0 && (
                      <li className="rounded-2xl border border-dashed border-[#e8e0d3] p-4 text-center text-xs text-[#7a736b]">
                        No spots added yet. Open any place and click “Add to list”.
                      </li>
                    )}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Recent Activity Timeline */}
        <aside
          aria-labelledby="activity-heading"
          className="rounded-[2rem] border border-[#e8e0d3] bg-white p-6 lg:col-span-4"
        >
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#ff5a26]" aria-hidden="true" />
            <h2
              id="activity-heading"
              className="font-display text-xl font-bold text-[#191817]"
            >
              Recent Activity
            </h2>
          </div>

          <ul className="mt-4 space-y-3">
            {activities.map((act) => (
              <li
                key={act.id}
                className="rounded-2xl border border-[#f0e9dd] bg-[#fbf8f3] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#191817]">
                    {act.title}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#7a736b]">
                    {act.timestampLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5e5952]">{act.detail}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-col gap-2">
            <Link
              href="/reviews?write=1"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#ff5a26] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#e54917]"
            >
              <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
              Share a new campus review
            </Link>
            <Link
              href="/ask"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl border border-[#dfd5c5] px-4 py-2.5 text-xs font-bold text-[#191817] hover:bg-[#fbf8f3]"
            >
              <Sparkles className="h-4 w-4 text-[#ff5a26]" aria-hidden="true" />
              Ask Your Campus for a plan
            </Link>
          </div>
        </aside>
      </div>

      {/* Saved Places Grid */}
      <section aria-labelledby="saved-places-heading" className="mt-12">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-[#ff5a26]" aria-hidden="true" />
            <h2
              id="saved-places-heading"
              className="font-display text-2xl font-bold text-[#191817]"
            >
              Your Saved Places ({savedRestaurants.length})
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-bold text-[#c93b0e] hover:underline"
          >
            Discover more →
          </Link>
        </div>

        {savedRestaurants.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedRestaurants.map((place) => (
              <RestaurantCard key={place.id} restaurant={place} />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-3xl border border-dashed border-[#d9cebc] bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-[#191817]">
              No saved places yet
            </p>
            <p className="mt-1 text-sm text-[#5e5952]">
              Tap the bookmark icon on any restaurant card to build your campus
              shortlist.
            </p>
            <Link
              href="/explore"
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#191817] px-5 py-2.5 text-xs font-bold text-white"
            >
              Browse IIIT Lucknow spots
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
