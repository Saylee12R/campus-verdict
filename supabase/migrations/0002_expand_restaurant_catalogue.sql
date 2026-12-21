-- Campus Verdict — Additive Migration: Source Metadata, Nullable Ratings, & Expanded Catalogue Support
-- Preserves all existing demo restaurants, user reviews, profiles, saved places, and collections.

alter table public.restaurants
  alter column campus_rating drop not null,
  alter column campus_rating drop default,
  alter column demo_public_rating drop not null,
  alter column demo_public_rating drop default,
  alter column demo_hours drop not null,
  alter column dineout_available drop not null,
  alter column dineout_available drop default,
  alter column swiggy_available drop not null,
  alter column swiggy_available drop default;

alter table public.restaurants
  add column if not exists source_url text,
  add column if not exists source_name text,
  add column if not exists source_checked_at date,
  add column if not exists listing_status text not null default 'demo';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'restaurants_listing_status_check'
      and conrelid = 'public.restaurants'::regclass
  ) then
    alter table public.restaurants
      add constraint restaurants_listing_status_check
      check (listing_status in ('verified', 'needs_review', 'demo'));
  end if;
end $$;

create index if not exists idx_restaurants_listing_status
  on public.restaurants(college_id, listing_status, is_demo);

create index if not exists idx_restaurants_budget_distance
  on public.restaurants(college_id, budget_tier, distance_km);

-- Mark existing seeded sample restaurants explicitly as demo without touching ratings or reviews
update public.restaurants
set
  listing_status = 'demo',
  source_name = coalesce(source_name, 'Campus Verdict Demo Pilot')
where is_demo = true;
