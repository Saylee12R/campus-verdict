-- Campus Verdict — Supabase PostgreSQL Schema & Row Level Security
-- Safe to run on a fresh Supabase project via SQL Editor or `supabase db push`.

create extension if not exists pgcrypto;

-- 1. Colleges (multi-campus foundation; IIIT Lucknow is the active pilot)
create table if not exists public.colleges (
  id text primary key,
  name text not null,
  short_name text not null,
  city text not null,
  campus_area text not null,
  gate_landmark text not null,
  allowed_email_domains text[] not null default '{}',
  status text not null check (status in ('active', 'preview')),
  student_contributors_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Student Profiles (1:1 with auth.users)
create table if not exists public.student_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  college_id text not null references public.colleges(id) default 'iiit-lucknow',
  graduation_year text not null default 'Student',
  campus_verification_status text not null default 'unverified'
    check (campus_verification_status in ('unverified', 'pending', 'verified')),
  verified_college_email text,
  default_budget text not null default '200-400'
    check (default_budget in ('100-200', '200-400', '400-700', '700+')),
  default_food_preference text not null default 'Any'
    check (default_food_preference in ('Any', 'Vegetarian', 'Non-vegetarian', 'Cafe', 'Fast food', 'Desserts')),
  places_discovered_count integer not null default 0,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. College Membership Verification Structure
-- Strictly separated from restaurant visit verification.
create table if not exists public.college_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.student_profiles(id) on delete cascade,
  college_id text not null references public.colleges(id) on delete cascade,
  verification_method text not null
    check (verification_method in ('college_email_domain', 'student_id_review')),
  college_email text,
  evidence_note text,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, college_id)
);

-- 4. Restaurants / Hangout Spots
create table if not exists public.restaurants (
  id text primary key,
  slug text not null unique,
  college_id text not null references public.colleges(id) on delete cascade,
  name text not null,
  area text not null,
  address text not null,
  cuisine text not null,
  primary_category text not null,
  food_options text[] not null default '{}',
  price_per_person integer not null check (price_per_person > 0),
  budget_tier text not null check (budget_tier in ('100-200', '200-400', '400-700', '700+')),
  distance_km numeric(4,2) not null check (distance_km >= 0),
  distance_label text not null,
  walking_minutes integer,
  travel_note text not null,
  image text not null,
  image_alt text not null,
  campus_rating numeric(2,1) not null default 4.5,
  demo_public_rating numeric(2,1) not null default 4.2,
  review_count integer not null default 0,
  visit_verified_count integer not null default 0,
  demo_hours text not null,
  map_query text not null,
  lat double precision not null,
  lng double precision not null,
  occasions text[] not null default '{}',
  atmospheres text[] not null default '{}',
  group_sizes text[] not null default '{}',
  discovery_categories text[] not null default '{}',
  trending_tag text,
  is_popular boolean not null default false,
  short_hook text not null,
  why_students_love_it text[] not null default '{}',
  menu_highlights jsonb not null default '[]'::jsonb,
  dineout_available boolean not null default false,
  swiggy_available boolean not null default false,
  recent_activity_score integer not null default 50,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_restaurants_college_slug
  on public.restaurants(college_id, slug);

-- 5. Campus Reviews (separate campus_verified and visit_verified flags)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  college_id text not null references public.colleges(id) on delete cascade,
  user_id uuid references public.student_profiles(id) on delete set null,
  author_pseudonym text not null,
  rating integer not null check (rating between 1 and 5),
  budget_spent integer not null check (budget_spent >= 20),
  occasion text not null,
  comment text not null check (char_length(trim(comment)) >= 12),
  helpful_count integer not null default 0 check (helpful_count >= 0),
  campus_verified boolean not null default false,
  visit_verified boolean not null default false,
  visit_verification_method text,
  visit_proof_status text not null default 'none'
    check (visit_proof_status in ('none', 'pending_review', 'verified')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_restaurant_created
  on public.reviews(restaurant_id, created_at desc);

-- 6. Review Helpful Votes (1 vote per user per review)
create table if not exists public.review_helpful_votes (
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references public.student_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

-- 7. Saved Places
create table if not exists public.saved_places (
  user_id uuid not null references public.student_profiles(id) on delete cascade,
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, restaurant_id)
);

-- 8. Saved Collections & Items
create table if not exists public.saved_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.student_profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 1),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.saved_collection_items (
  collection_id uuid not null references public.saved_collections(id) on delete cascade,
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (collection_id, restaurant_id)
);

-- 9. Recommendation Feedback
create table if not exists public.recommendation_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.student_profiles(id) on delete cascade,
  college_id text not null references public.colleges(id) on delete cascade,
  session_key text not null,
  preferences jsonb not null default '{}'::jsonb,
  helpful boolean not null,
  created_at timestamptz not null default now(),
  unique (user_id, session_key)
);

-- ============================================================================
-- INTEGRITY TRIGGERS & FUNCTIONS
-- ============================================================================

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_student_profiles_updated on public.student_profiles;
create trigger trg_student_profiles_updated
  before update on public.student_profiles
  for each row execute function public.touch_updated_at();

-- Provision a student profile when a new Supabase Auth user signs up.
-- Only grants verified campus membership when the confirmed auth email domain
-- matches the college's allowed_email_domains.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
  v_domain text;
  v_display text;
  v_college_id text := 'iiit-lucknow';
  v_domain_match boolean := false;
begin
  v_email := lower(coalesce(new.email, ''));
  v_domain := split_part(v_email, '@', 2);
  v_display := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(v_email, '@', 1), ''),
    'Campus Student'
  );

  if exists (
    select 1 from public.colleges c
    where c.id = v_college_id
      and v_domain = any(c.allowed_email_domains)
  ) and new.email_confirmed_at is not null then
    v_domain_match := true;
  end if;

  perform set_config('app.allow_verification_update', 'true', true);

  insert into public.student_profiles (
    id,
    display_name,
    college_id,
    campus_verification_status,
    verified_college_email
  )
  values (
    new.id,
    v_display,
    v_college_id,
    case when v_domain_match then 'verified' else 'unverified' end,
    case when v_domain_match then v_email else null end
  )
  on conflict (id) do nothing;

  if v_domain_match then
    insert into public.college_memberships (
      user_id,
      college_id,
      verification_method,
      college_email,
      status,
      verified_at
    )
    values (
      new.id,
      v_college_id,
      'college_email_domain',
      v_email,
      'verified',
      now()
    )
    on conflict (user_id, college_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Auto-verify institutional email domain when email confirmation completes
create or replace function public.sync_auth_user_email_verification()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
  v_domain text;
  v_college_id text;
begin
  if new.email_confirmed_at is null
     or (old.email_confirmed_at is not null
         and lower(coalesce(new.email, '')) = lower(coalesce(old.email, ''))) then
    return new;
  end if;

  v_email := lower(coalesce(new.email, ''));
  v_domain := split_part(v_email, '@', 2);

  select c.id
  into v_college_id
  from public.colleges c
  where v_domain = any(c.allowed_email_domains)
  limit 1;

  if v_college_id is not null then
    perform set_config('app.allow_verification_update', 'true', true);

    update public.student_profiles
    set
      college_id = v_college_id,
      campus_verification_status = 'verified',
      verified_college_email = v_email
    where id = new.id;

    insert into public.college_memberships (
      user_id,
      college_id,
      verification_method,
      college_email,
      status,
      verified_at
    )
    values (
      new.id,
      v_college_id,
      'college_email_domain',
      v_email,
      'verified',
      now()
    )
    on conflict (user_id, college_id) do update set
      verification_method = 'college_email_domain',
      college_email = excluded.college_email,
      status = 'verified',
      verified_at = now();
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_email_confirmed on auth.users;
create trigger on_auth_user_email_confirmed
  after update of email_confirmed_at, email on auth.users
  for each row execute function public.sync_auth_user_email_verification();

-- Prevent client REST updates from self-elevating verification fields on student_profiles
create or replace function public.protect_student_profile_verification()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('postgres', 'service_role')
     or current_setting('app.allow_verification_update', true) = 'true' then
    return new;
  end if;

  new.campus_verification_status := old.campus_verification_status;
  new.verified_college_email := old.verified_college_email;
  return new;
end;
$$;

drop trigger if exists trg_protect_student_profile_verification on public.student_profiles;
create trigger trg_protect_student_profile_verification
  before update on public.student_profiles
  for each row execute function public.protect_student_profile_verification();

-- Prevent client self-elevation of college membership verification status
create or replace function public.enforce_college_membership_integrity()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_auth_email text;
  v_auth_confirmed boolean;
  v_domain text;
  v_allowed boolean := false;
begin
  -- Allow privileged service_role / postgres migrations
  if current_user in ('postgres', 'service_role') then
    return new;
  end if;

  select lower(coalesce(u.email, '')), (u.email_confirmed_at is not null)
  into v_auth_email, v_auth_confirmed
  from auth.users u
  where u.id = auth.uid();

  v_domain := split_part(coalesce(new.college_email, v_auth_email), '@', 2);

  if new.verification_method = 'college_email_domain'
     and v_auth_confirmed
     and lower(coalesce(new.college_email, '')) = v_auth_email then
    select exists (
      select 1 from public.colleges c
      where c.id = new.college_id
        and v_domain = any(c.allowed_email_domains)
    ) into v_allowed;
  end if;

  if v_allowed then
    new.status := 'verified';
    new.verified_at := now();
  else
    -- Without confirmed institutional domain proof, membership stays pending
    new.status := 'pending';
    new.verified_at := null;
  end if;

  perform set_config('app.allow_verification_update', 'true', true);

  update public.student_profiles
  set
    campus_verification_status = case when new.status = 'verified' then 'verified' else 'pending' end,
    verified_college_email = case when new.status = 'verified' then lower(coalesce(new.college_email, v_auth_email)) else verified_college_email end
  where id = new.user_id;

  return new;
end;
$$;

drop trigger if exists trg_college_memberships_integrity on public.college_memberships;
create trigger trg_college_memberships_integrity
  before insert or update on public.college_memberships
  for each row execute function public.enforce_college_membership_integrity();

-- Prevent users from self-marking reviews as visit_verified, campus_verified, or demo
create or replace function public.enforce_review_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_campus_status text;
begin
  if current_user in ('postgres', 'service_role') then
    return new;
  end if;

  new.is_demo := false;
  new.helpful_count := 0;

  select campus_verification_status
  into v_campus_status
  from public.student_profiles
  where id = new.user_id;

  -- Campus membership verification comes strictly from profile status
  new.campus_verified := (v_campus_status = 'verified');

  -- Visit verification is NEVER auto-granted from campus membership
  new.visit_verified := false;
  if new.visit_verification_method is not null and char_length(trim(new.visit_verification_method)) > 0 then
    new.visit_proof_status := 'pending_review';
  else
    new.visit_proof_status := 'none';
    new.visit_verification_method := null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_reviews_integrity on public.reviews;
create trigger trg_reviews_integrity
  before insert on public.reviews
  for each row execute function public.enforce_review_integrity();

-- Keep reviews.helpful_count in sync with review_helpful_votes
create or replace function public.sync_review_helpful_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.reviews
    set helpful_count = helpful_count + 1
    where id = new.review_id;
  elsif (tg_op = 'DELETE') then
    update public.reviews
    set helpful_count = greatest(0, helpful_count - 1)
    where id = old.review_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_helpful_votes_sync on public.review_helpful_votes;
create trigger trg_helpful_votes_sync
  after insert or delete on public.review_helpful_votes
  for each row execute function public.sync_review_helpful_count();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.colleges enable row level security;
alter table public.student_profiles enable row level security;
alter table public.college_memberships enable row level security;
alter table public.restaurants enable row level security;
alter table public.reviews enable row level security;
alter table public.review_helpful_votes enable row level security;
alter table public.saved_places enable row level security;
alter table public.saved_collections enable row level security;
alter table public.saved_collection_items enable row level security;
alter table public.recommendation_feedback enable row level security;

-- Public read catalogs
drop policy if exists "colleges_public_read" on public.colleges;
create policy "colleges_public_read" on public.colleges
  for select using (true);

drop policy if exists "restaurants_public_read" on public.restaurants;
create policy "restaurants_public_read" on public.restaurants
  for select using (true);

drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select using (true);

-- Student profiles: owner-only access
drop policy if exists "profiles_owner_select" on public.student_profiles;
create policy "profiles_owner_select" on public.student_profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_owner_insert" on public.student_profiles;
create policy "profiles_owner_insert" on public.student_profiles
  for insert with check (
    auth.uid() = id
    and campus_verification_status = 'unverified'
  );

drop policy if exists "profiles_owner_update" on public.student_profiles;
create policy "profiles_owner_update" on public.student_profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- College memberships: owner can view and submit verification requests
drop policy if exists "memberships_owner_select" on public.college_memberships;
create policy "memberships_owner_select" on public.college_memberships
  for select using (auth.uid() = user_id);

drop policy if exists "memberships_owner_insert" on public.college_memberships;
create policy "memberships_owner_insert" on public.college_memberships
  for insert with check (auth.uid() = user_id);

drop policy if exists "memberships_owner_update" on public.college_memberships;
create policy "memberships_owner_update" on public.college_memberships
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Reviews: authenticated students can create/edit/delete their own non-demo reviews
drop policy if exists "reviews_auth_insert" on public.reviews;
create policy "reviews_auth_insert" on public.reviews
  for insert with check (
    auth.uid() is not null
    and auth.uid() = user_id
    and is_demo = false
  );

drop policy if exists "reviews_owner_delete" on public.reviews;
create policy "reviews_owner_delete" on public.reviews
  for delete using (auth.uid() = user_id and is_demo = false);

-- Review helpful votes: owner-only
drop policy if exists "helpful_votes_owner_select" on public.review_helpful_votes;
create policy "helpful_votes_owner_select" on public.review_helpful_votes
  for select using (auth.uid() = user_id);

drop policy if exists "helpful_votes_owner_insert" on public.review_helpful_votes;
create policy "helpful_votes_owner_insert" on public.review_helpful_votes
  for insert with check (auth.uid() = user_id);

drop policy if exists "helpful_votes_owner_delete" on public.review_helpful_votes;
create policy "helpful_votes_owner_delete" on public.review_helpful_votes
  for delete using (auth.uid() = user_id);

-- Saved places: owner-only
drop policy if exists "saved_places_owner_all" on public.saved_places;
create policy "saved_places_owner_all" on public.saved_places
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Saved collections: owner-only
drop policy if exists "saved_collections_owner_all" on public.saved_collections;
create policy "saved_collections_owner_all" on public.saved_collections
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Saved collection items: scoped via parent collection ownership
drop policy if exists "collection_items_owner_all" on public.saved_collection_items;
create policy "collection_items_owner_all" on public.saved_collection_items
  for all
  using (
    exists (
      select 1 from public.saved_collections c
      where c.id = collection_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.saved_collections c
      where c.id = collection_id and c.user_id = auth.uid()
    )
  );

-- Recommendation feedback: owner-only for authenticated users
drop policy if exists "rec_feedback_owner_all" on public.recommendation_feedback;
create policy "rec_feedback_owner_all" on public.recommendation_feedback
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Explicit privileges for Supabase anon and authenticated API roles
grant usage on schema public to anon, authenticated;
grant select on public.colleges, public.restaurants, public.reviews to anon, authenticated;
grant select, insert, update, delete on
  public.student_profiles,
  public.college_memberships,
  public.reviews,
  public.review_helpful_votes,
  public.saved_places,
  public.saved_collections,
  public.saved_collection_items,
  public.recommendation_feedback
  to authenticated;
