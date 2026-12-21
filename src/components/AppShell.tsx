"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Compass,
  Flame,
  GraduationCap,
  Home,
  MapPin,
  MessageSquareHeart,
  Presentation,
  Search,
  Sparkles,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { CAMPUS_BUZZ_FEED } from "@/data/seed";
import { useCampusVerdict } from "@/context/CampusVerdictContext";
import { DemoActionDialog } from "@/components/DemoActionDialog";
import { DemoWalkthroughBar } from "@/components/DemoWalkthroughBar";
import { OnboardingModal } from "@/components/OnboardingModal";
import { useDialogLightDismiss } from "@/lib/useDialogLightDismiss";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/ask", label: "Ask Your Campus", icon: Sparkles },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/reviews", label: "Campus Reviews", icon: MessageSquareHeart },
  { href: "/profile", label: "My Profile", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    colleges,
    activeCollege,
    setSelectedCollegeId,
    restaurants,
    profile,
    demoModeActive,
    setDemoModeActive,
    setDemoStep,
    isSupabaseEnabled,
    remoteCatalogConnected,
    catalogLoading,
    backendMode,
    catalogError,
    retryCatalogLoad,
    toastMessage,
    dismissToast,
  } = useCampusVerdict();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [campusMenuOpen, setCampusMenuOpen] = useState(false);

  const searchDialogRef = useRef<HTMLDialogElement | null>(null);
  const notifDialogRef = useRef<HTMLDialogElement | null>(null);
  const campusMenuRef = useRef<HTMLDivElement | null>(null);

  useDialogLightDismiss(searchDialogRef, () => setSearchOpen(false));
  useDialogLightDismiss(notifDialogRef, () => setNotifOpen(false));

  useEffect(() => {
    if (!campusMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        campusMenuRef.current &&
        !campusMenuRef.current.contains(e.target as Node)
      ) {
        setCampusMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCampusMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [campusMenuOpen]);

  useEffect(() => {
    const dialog = searchDialogRef.current;
    if (!dialog) return;
    if (searchOpen && !dialog.open) dialog.showModal();
    else if (!searchOpen && dialog.open) dialog.close();
  }, [searchOpen]);

  useEffect(() => {
    const dialog = notifDialogRef.current;
    if (!dialog) return;
    if (notifOpen && !dialog.open) dialog.showModal();
    else if (!notifOpen && dialog.open) dialog.close();
  }, [notifOpen]);

  const searchMatches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return restaurants.slice(0, 5);
    return restaurants
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.shortHook.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [restaurants, searchTerm]);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    const q = searchTerm.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#fbf8f3] text-[#191817]">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-full bg-[#191817] px-4 py-2 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-[#e8e0d3] bg-[#fbf8f3]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo + Campus Selector */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5a26]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ff5a26] text-white shadow-sm">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-base font-extrabold tracking-tight text-[#191817] sm:text-lg">
                  Campus Verdict
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-[#5e5952] sm:block">
                  Ask your campus
                </span>
              </span>
            </Link>

            <div ref={campusMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setCampusMenuOpen((o) => !o)}
                aria-expanded={campusMenuOpen}
                aria-label={`Current campus: ${activeCollege.shortName}. Switch campus`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e2d8c7] bg-white px-3 py-1 text-xs font-semibold text-[#191817] shadow-2xs transition hover:border-[#ff5a26]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
                <span className="max-w-[7.5rem] truncate sm:max-w-none">
                  {activeCollege.shortName}
                </span>
              </button>

              {campusMenuOpen && (
                <div className="absolute left-0 top-11 z-50 w-72 rounded-2xl border border-[#e8e0d3] bg-white p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5e5952]">
                      Campus Pilot Network
                    </p>
                    <p className="mt-0.5 text-xs text-[#5e5952]">
                      Built for multi-college rollout; live pilot is IIIT Lucknow.
                    </p>
                  </div>
                  <div className="mt-1 space-y-1">
                    {colleges.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          setSelectedCollegeId(col.id);
                          setCampusMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          col.id === activeCollege.id
                            ? "bg-[#fff0eb] font-semibold text-[#c93b0e]"
                            : "text-[#191817] hover:bg-[#fbf8f3]"
                        }`}
                      >
                        <span>
                          <span className="block font-semibold">
                            {col.shortName}
                          </span>
                          <span className="block text-[11px] text-[#5e5952]">
                            {col.campusArea}
                          </span>
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            col.status === "active"
                              ? "bg-[#dcfce7] text-[#15803d]"
                              : "bg-[#f3ede2] text-[#5e5952]"
                          }`}
                        >
                          {col.status === "active" ? "Live Pilot" : "Soon"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Primary Nav */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.slice(0, 4).map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const isAsk = item.href === "/ask";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? isAsk
                        ? "bg-[#ff5a26] text-white shadow-sm"
                        : "bg-[#191817] text-white"
                      : isAsk
                      ? "bg-[#ffe7dc] text-[#b9380f] hover:bg-[#ffd6c4]"
                      : "text-[#4a453f] hover:bg-[#f3ede2] hover:text-[#191817]"
                  }`}
                >
                  {isAsk && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Header Utility Icons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!demoModeActive) {
                  setDemoModeActive(true);
                  setDemoStep(1);
                  router.push("/ask?demo=weekend-cafe");
                } else {
                  setDemoModeActive(false);
                }
              }}
              aria-pressed={demoModeActive}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition ${
                demoModeActive
                  ? "border-[#ff5a26] bg-[#ff5a26] text-white shadow-sm"
                  : "border-[#e8e0d3] bg-white text-[#191817] hover:border-[#ff5a26] hover:text-[#c93b0e]"
              }`}
            >
              <Presentation className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {demoModeActive ? "Demo Active" : "Live Demo"}
              </span>
            </button>

            <Link
              href="/opportunity"
              aria-label="Swiggy Opportunity business case"
              className={`hidden h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition xl:inline-flex ${
                pathname.startsWith("/opportunity")
                  ? "border-[#191817] bg-[#191817] text-white"
                  : "border-[#e8e0d3] bg-white text-[#4a453f] hover:border-[#ff5a26] hover:text-[#c93b0e]"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#ff5a26]" aria-hidden="true" />
              <span>Swiggy Opportunity</span>
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search campus restaurants and cuisines"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e0d3] bg-white text-[#191817] transition hover:border-[#ff5a26] hover:text-[#ff5a26]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open campus buzz notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e0d3] bg-white text-[#191817] transition hover:border-[#ff5a26] hover:text-[#ff5a26]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span
                className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#ff5a26]"
                aria-hidden="true"
              />
            </button>

            <Link
              href="/profile"
              title="View backend connection status and student account"
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition xl:inline-flex ${
                backendMode === "supabase-authenticated" && remoteCatalogConnected
                  ? "border-green-200 bg-[#dcfce7] text-[#15803d]"
                  : isSupabaseEnabled && remoteCatalogConnected
                  ? "border-[#ffd6c4] bg-[#fff5f0] text-[#b9380f]"
                  : "border-[#e8e0d3] bg-white text-[#5e5952] hover:border-[#ff5a26]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  backendMode === "supabase-authenticated" && remoteCatalogConnected
                    ? "bg-[#15803d]"
                    : isSupabaseEnabled && remoteCatalogConnected
                    ? "bg-[#ff5a26]"
                    : "bg-[#a39a8e]"
                }`}
                aria-hidden="true"
              />
              {backendMode === "supabase-authenticated" && remoteCatalogConnected
                ? "Supabase Live"
                : isSupabaseEnabled && remoteCatalogConnected
                ? "Supabase Public"
                : isSupabaseEnabled && catalogLoading
                ? "Supabase..."
                : isSupabaseEnabled
                ? "Supabase Error"
                : "Demo Mode (Local)"}
            </Link>

            <Link
              href="/profile"
              aria-label={`My profile: ${profile.displayName}`}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-2.5 transition ${
                pathname.startsWith("/profile")
                  ? "border-[#191817] bg-[#191817] text-white"
                  : "border-[#e8e0d3] bg-white text-[#191817] hover:border-[#ff5a26]"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ffe7dc] text-xs font-bold text-[#c93b0e]">
                {profile.displayName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden text-xs font-semibold lg:inline">
                Profile
              </span>
            </Link>
          </div>
        </div>
      </header>

      <DemoWalkthroughBar />

      {catalogError && (
        <div
          role="status"
          className="border-b border-[#f5c451] bg-[#fff9e6] px-4 py-2.5 text-xs text-[#5c450d]"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 sm:px-6 lg:px-8">
            <span>{catalogError}</span>
            <button
              type="button"
              onClick={() => void retryCatalogLoad()}
              className="rounded-full bg-[#191817] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#ff5a26]"
            >
              Retry Supabase
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 pb-24 md:pb-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="hidden border-t border-[#e8e0d3] bg-[#f3ede2]/60 py-10 md:block">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff5a26] text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-bold text-[#191817]">
                Campus Verdict
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#5e5952] border border-[#e8e0d3]">
                Pilot: IIIT Lucknow
              </span>
              <span className="rounded-full bg-[#ffe7dc] px-2.5 py-0.5 text-[11px] font-bold text-[#b9380f]">
                {backendMode === "supabase-authenticated" && remoteCatalogConnected
                  ? "Supabase Live (Synced)"
                  : isSupabaseEnabled && remoteCatalogConnected
                  ? "Supabase Public (Read-Only)"
                  : isSupabaseEnabled && catalogLoading
                  ? "Connecting to Supabase..."
                  : isSupabaseEnabled
                  ? "Supabase Fallback (Schema/Seed Pending)"
                  : "Demo Mode (Local)"}
              </span>
            </div>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#5e5952]">
              Competition prototype built for Swiggy Food for Thought 2.0.
              Restaurant listings, ratings, reviews, and Dineout/Swiggy handoffs
              are representative demo interactions with no official affiliation
              claimed.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#4a453f]">
            <Link href="/ask" className="hover:text-[#ff5a26]">
              Ask Your Campus
            </Link>
            <Link href="/explore" className="hover:text-[#ff5a26]">
              Explore Places
            </Link>
            <Link href="/reviews" className="hover:text-[#ff5a26]">
              Campus Reviews
            </Link>
            <Link href="/opportunity" className="hover:text-[#ff5a26]">
              Swiggy Opportunity
            </Link>
            <Link href="/profile" className="hover:text-[#ff5a26]">
              My Profile
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e8e0d3] bg-white/95 backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition ${
                    active ? "text-[#ff5a26]" : "text-[#5e5952]"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="truncate">
                    {item.href === "/ask"
                      ? "Ask"
                      : item.href === "/reviews"
                      ? "Reviews"
                      : item.href === "/profile"
                      ? "Profile"
                      : item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quick Search Native Dialog */}
      <dialog
        ref={searchDialogRef}
        aria-labelledby="quick-search-title"
        onCancel={(e) => {
          e.preventDefault();
          setSearchOpen(false);
        }}
        className="w-[min(92vw,34rem)] rounded-3xl border border-[#e8e0d3] bg-white p-0 text-[#191817] shadow-2xl"
      >
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h1
              id="quick-search-title"
              className="font-display text-lg font-bold text-[#191817]"
            >
              Search around {activeCollege.shortName}
            </h1>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search dialog"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e0d3] text-[#5e5952] hover:bg-[#f3ede2]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleQuickSearchSubmit} className="mt-3 flex gap-2">
            <label htmlFor="quick-search-input" className="visually-hidden">
              Search restaurant or cuisine
            </label>
            <input
              id="quick-search-input"
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Try: momos, rooftop cafe, biryani, study..."
              className="min-h-12 flex-1 rounded-2xl border border-[#dfd5c5] bg-[#fbf8f3] px-4 text-sm text-[#191817] focus:border-[#ff5a26] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-12 rounded-2xl bg-[#191817] px-4 text-sm font-semibold text-white hover:bg-[#2b2927]"
            >
              Explore
            </button>
          </form>

          <ul className="mt-4 divide-y divide-[#f0e9dd]">
            {searchMatches.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/places/${r.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#fbf8f3]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={r.image}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#191817]">
                        {r.name}
                      </p>
                      <p className="truncate text-xs text-[#5e5952]">
                        {r.cuisine} • {r.distanceLabel}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#15803d]">
                    {r.campusRating !== null
                      ? `${r.campusRating.toFixed(1)} ★`
                      : "New"}
                  </span>
                </Link>
              </li>
            ))}
            {searchMatches.length === 0 && (
              <li className="py-6 text-center text-sm text-[#5e5952]">
                No instant match. Try{" "}
                <Link
                  href="/ask"
                  onClick={() => setSearchOpen(false)}
                  className="font-semibold text-[#ff5a26] underline"
                >
                  Ask Your Campus
                </Link>{" "}
                instead.
              </li>
            )}
          </ul>
        </div>
      </dialog>

      {/* Campus Buzz Notifications Native Dialog */}
      <dialog
        ref={notifDialogRef}
        aria-labelledby="campus-buzz-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          setNotifOpen(false);
        }}
        className="w-[min(92vw,28rem)] rounded-3xl border border-[#e8e0d3] bg-white p-0 text-[#191817] shadow-2xl"
      >
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#ff5a26]" aria-hidden="true" />
              <h1
                id="campus-buzz-dialog-title"
                className="font-display text-lg font-bold"
              >
                IIITL Campus Buzz (Demo)
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setNotifOpen(false)}
              aria-label="Close notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e0d3] text-[#5e5952] hover:bg-[#f3ede2]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-4 space-y-2.5">
            {CAMPUS_BUZZ_FEED.map((item) => {
              const target = restaurants.find(
                (r) => r.id === item.restaurantId
              );
              return (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#e8e0d3] bg-[#fbf8f3] p-3.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#c93b0e]">{item.tag}</span>
                    <span className="text-[#5e5952]">{item.timeLabel}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#191817]">
                    {item.headline}
                  </p>
                  {target && (
                    <Link
                      href={`/places/${target.slug}`}
                      onClick={() => setNotifOpen(false)}
                      className="mt-2 inline-block text-xs font-semibold text-[#ff5a26] hover:underline"
                    >
                      Check out {target.name} →
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f3ede2] p-3 text-xs text-[#5e5952]">
            <GraduationCap className="h-4 w-4 shrink-0 text-[#191817]" aria-hidden="true" />
            <span>
              Campus Buzz reflects demo student activity around Chak Ganjaria &
              Ahmamau.
            </span>
          </div>
        </div>
      </dialog>

      <DemoActionDialog />
      <OnboardingModal />

      {/* Accessible Live-Region Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 flex max-w-sm items-center gap-3 rounded-2xl bg-[#191817] px-4 py-3 text-sm font-medium text-white shadow-xl md:bottom-6"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#ff5a26]" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-white/70 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
