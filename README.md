# Campus Verdict

**Don't know where to go? Ask your campus.**

Campus Verdict is a competition prototype for **Swiggy Food for Thought 2.0**, piloted around **IIIT Lucknow**. It helps college students decide where to eat or hang out based on peer campus experiences, budget per person, group size, occasion, atmosphere, and distance—then previews conceptual handoffs into Dineout and Swiggy Food.

---

## Core Architecture

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide icons.
- **Recommendation Engine**: Deterministic weighted rule-based scorer in [src/lib/recommender.ts](src/lib/recommender.ts) with natural-language prompt parsing, match percentages, occasion-fit explanations, and close-alternative fallback notices.
- **Backend (Supabase + Demo Fallback)**:
  - **Live Supabase Mode** (when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set): Uses Supabase Auth, PostgreSQL tables, server-side integrity triggers, and Row Level Security (RLS) via [src/lib/supabase/repository.ts](src/lib/supabase/repository.ts).
  - **Fallback Demo Mode** (when Supabase credentials are absent): Automatically falls back to the seeded IIIT Lucknow dataset in [src/data/seed.ts](src/data/seed.ts) with browser `localStorage` persistence so the prototype works out of the box without API keys.

---

## Supabase Setup & SQL Migrations

### 1. Create a Supabase Project
Create a project in the [Supabase Dashboard](https://supabase.com/dashboard).

### 2. Run the Schema Migrations & Seed SQL
Execute these files in order inside the **Supabase SQL Editor** (or via `supabase db push` if using the Supabase CLI):

1. [supabase/migrations/0001_campus_verdict_schema.sql](supabase/migrations/0001_campus_verdict_schema.sql) — Creates all tables, indexes, integrity triggers, API grants, and Row Level Security policies:
   - `colleges` (IIIT Lucknow active pilot + preview colleges)
   - `student_profiles` (1:1 with `auth.users`, auto-provisioned on sign-up)
   - `college_memberships` (institutional email domain verification vs. manual review)
   - `restaurants` (campus-tagged dining & hangout venues)
   - `reviews` (strictly separates `campus_verified`, `visit_verified`, and `is_demo`)
   - `review_helpful_votes` (one vote per user per review; trigger updates `reviews.helpful_count`)
   - `saved_places`, `saved_collections`, `saved_collection_items`
   - `recommendation_feedback`
2. [supabase/seed.sql](supabase/seed.sql) — Seeds the 3 colleges, 12 IIIT Lucknow demo pilot venues, and 12 clearly labelled `is_demo = true` sample student reviews.
3. [supabase/migrations/0002_expand_restaurant_catalogue.sql](supabase/migrations/0002_expand_restaurant_catalogue.sql) — Additive migration making `campus_rating`, `demo_public_rating`, `demo_hours`, `dineout_available`, and `swiggy_available` nullable and adding `source_url`, `source_name`, `source_checked_at`, and `listing_status` (`verified | needs_review | demo`).
4. [supabase/migrations/0003_seed_genuine_lucknow_restaurants.sql](supabase/migrations/0003_seed_genuine_lucknow_restaurants.sql) — Upserts 54 researched real-world Lucknow restaurants and cafes (`is_demo = false`, `campus_rating = null`, `review_count = 0`) across Ahmamau, Sultanpur Road, Sushant Golf City, Phoenix Palassio, Lulu Mall, Gomti Nagar, Hazratganj, Lalbagh, and Aminabad without modifying existing demo venues or user reviews.

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Set your public keys in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or any `NEXT_PUBLIC_*` variable.

### 4. Configure Auth Redirect URL (for Email Confirmation & Magic Links)
In **Supabase Dashboard → Authentication → URL Configuration**, add:
- Site URL: `http://localhost:3000`
- Redirect URLs: `http://localhost:3000/auth/callback`

### Trust & Verification Rules Enforced at Database Level
- **Campus membership verification** is verified automatically only if the user signs up with a confirmed email matching `colleges.allowed_email_domains` (e.g. `@iiitl.ac.in`). Otherwise it remains `unverified` or `pending`.
- **Restaurant visit verification** (`visit_verified`) is **never** auto-granted from campus membership or client inserts (`enforce_review_integrity` trigger forces `visit_verified = false` and marks attached proof references as `visit_proof_status = 'pending_review'`).
- **Demo separation**: Seeded demo reviews are marked `is_demo = true`; user-submitted reviews always have `is_demo = false`.

---

## Running Locally

```bash
npm install
npm run dev
```

Or run the production build:

```bash
npm run build
npm run start -- -p 3000
```

Open [http://localhost:3000](http://localhost:3000).
