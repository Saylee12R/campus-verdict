# Campus Verdict 🍽️

### Don't know where to go? Ask your campus.

**Campus Verdict** is a campus-powered restaurant and hangout discovery platform developed for **Swiggy Food for Thought 2.0**, with IIIT Lucknow as its pilot campus.

It helps college students discover restaurants, cafes and hangout destinations through campus-specific experiences, student recommendations, budget preferences and contextual discovery.

Instead of relying only on generic restaurant ratings, students can explore places recommended by people from their own college.

🌐 **Live Website:** https://campus-verdict.vercel.app  
📂 **GitHub Repository:** https://github.com/Saylee12R/campus-verdict

---

## 💡 The Problem

College students frequently struggle with two questions:

- Where should we go when we want to hang out but have no destination in mind?
- Can we trust generic restaurant ratings to understand whether a place is actually suitable for students?

Campus Verdict addresses these problems through a trusted, campus-focused restaurant discovery experience.

---

## 🚀 Key Features

### 1. Ask Your Campus

The core differentiator of Campus Verdict.

Students can describe their plans in natural language, such as:

*"Suggest a good cafe for four friends under ₹400 near IIIT Lucknow."*

The recommendation engine considers:

- Budget per person
- Group size
- Occasion
- Food preferences
- Atmosphere
- Distance from campus
- Available campus feedback

It provides personalized restaurant recommendations with explanations of why each place matches the student's requirements.

### 2. Campus Reviews

A college-focused review experience featuring:

- Campus-specific restaurant feedback.
- Student ratings and written experiences.
- Helpful review voting.
- Budget and occasion information.
- Separate campus-membership and restaurant-visit verification.

### 3. Explore Places

Discover restaurants and cafes through multiple categories:

- Best Cafes Near Campus
- Budget-Friendly Hangouts
- Under ₹200
- Birthday Spots
- Group Dining
- Dessert Destinations
- Weekend Favourites
- Hidden Gems Around Lucknow

Additional filters include budget, distance, cuisine, food preferences, occasion and campus ratings.

### 4. Campus Buzz

Discover popular places, recent discoveries and trending student hangout destinations.

### 5. Student Profile & Saved Collections

Students can:
- Manage their profiles.
- Save restaurants.
- Create custom collections.
- Organize places for birthdays, weekend plans and cafe hopping.
- Track their contributions and recent activity.

### 6. Swiggy Food & Dineout Integration Concept

Campus Verdict connects restaurant discovery with the wider Swiggy ecosystem through conceptual handoffs to Swiggy Food and Dineout.

Actual ordering and booking integrations are not implemented in this prototype.

---

## 🍴 Restaurant Catalogue

Campus Verdict includes **66 restaurant and cafe listings** for the Lucknow pilot.

| Listing Type | Count |
|---|---:|
| Original demo pilot listings | 12 |
| Additional sourced Lucknow listings | 54 |
| **Total** | **66** |

The additional listings include:

- 47 directory/official-source listings classified as verified.
- 7 listings marked as needing further review.

Coverage includes areas such as:

- Ahmamau
- Chak Ganjaria
- Sultanpur Road
- Sushant Golf City
- Phoenix Palassio
- Lulu Mall
- Gomti Nagar
- Hazratganj
- Lalbagh
- Aminabad

**Data transparency:** A source-verified listing does not mean a restaurant has been physically visited by a student. New listings have no fabricated campus ratings or student reviews. Campus feedback is displayed as unavailable until genuine reviews are collected.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Icons | Lucide |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Security | Row Level Security (RLS) |
| Deployment | Vercel |
| Repository | GitHub |

### Recommendation Engine

Campus Verdict uses a deterministic weighted, rule-based recommendation engine.

It supports natural-language preference parsing, budget matching, distance matching, occasion-based scoring, recommendation explanations and closest-alternative suggestions.

The current recommendation engine does not require an external AI API.

---

## 🏗️ Database Architecture

Campus Verdict uses Supabase PostgreSQL for persistent data storage.

The database contains the following tables:

| Table | Purpose |
|---|---|
| `colleges` | College registry |
| `student_profiles` | Student information and preferences |
| `college_memberships` | Campus verification |
| `restaurants` | Restaurant and cafe catalogue |
| `reviews` | Campus reviews |
| `review_helpful_votes` | Helpful review voting |
| `saved_places` | Saved restaurants |
| `saved_collections` | Student collections |
| `saved_collection_items` | Places inside collections |
| `recommendation_feedback` | Recommendation feedback |

### Authentication & Security

- Supabase email/password authentication.
- Email confirmation and magic-link support.
- Automatic student profile provisioning.
- Institutional email-domain verification.
- Row Level Security across database tables.
- User-specific access to saved places and collections.
- Database triggers to protect campus and visit verification integrity.

Campus membership verification and restaurant visit verification are maintained separately.

---

## ⚙️ Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Saylee12R/campus-verdict.git
cd campus-verdict
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Add your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

The project also supports the `NEXT_PUBLIC_SUPABASE_ANON_KEY` variable.

**Security:** Never expose Supabase secret or service-role keys in frontend code or commit them to GitHub.

### 4. Set up Supabase

Create a project in the [Supabase Dashboard](https://supabase.com/dashboard).

Execute the SQL files in this exact order inside the Supabase SQL Editor:

1. `supabase/migrations/0001_campus_verdict_schema.sql` — Creates database tables, indexes, triggers, grants and RLS policies.
2. `supabase/seed.sql` — Inserts the initial college records, 12 demo restaurants and 12 clearly labelled demo reviews.
3. `supabase/migrations/0002_expand_restaurant_catalogue.sql` — Adds restaurant source metadata and expanded catalogue support.
4. `supabase/migrations/0003_seed_genuine_lucknow_restaurants.sql` — Inserts the additional 54 Lucknow restaurant and cafe listings.

### 5. Configure authentication redirects

In Supabase → Authentication → URL Configuration:

For local development:

- Site URL: `http://localhost:3000`
- Redirect URL: `http://localhost:3000/auth/callback`

For production, configure your Vercel domain and its `/auth/callback` URL as well.

### 6. Run the development server

```bash
npm run dev
```

Open:

http://localhost:3000

### 7. Production build

```bash
npm run build
npm run start
```

---

## ☁️ Deployment

Campus Verdict is designed to deploy on Vercel.

1. Import the GitHub repository into Vercel.
2. Select Next.js as the framework.
3. Configure the Supabase environment variables.
4. Set the production branch to `main`.
5. Deploy the application.
6. Configure the production authentication callback in Supabase.

The Supabase PostgreSQL database operates independently of the Vercel hosting environment.

---

## 🔐 Data Integrity & Trust

Campus Verdict follows transparent review and verification practices:

- Demo reviews are marked `is_demo = true`.
- User-submitted reviews are marked `is_demo = false`.
- Campus verification is based on institutional email confirmation or an appropriate manual review process.
- Restaurant visit verification is not automatically granted through college membership.
- Reviews without genuine visit verification remain unverified.
- Newly added restaurants do not receive fabricated campus ratings or reviews.

---

## 📈 Business Opportunity for Swiggy

Campus Verdict creates potential opportunities for Swiggy through:

- More relevant restaurant discovery.
- Increased Dineout discovery and booking intent.
- Cross-discovery into Swiggy Food.
- Greater student engagement and retention.
- Campus-level restaurant preference insights.
- Potential restaurant partnerships and student-focused promotions.

These are proposed business opportunities, not measured outcomes.

---

## 🔮 Future Scope

- Expansion to more colleges and university campuses.
- More advanced personalized recommendation systems.
- Verified visit integrations with authorized restaurant transactions.
- Real-time campus discovery trends.
- AI-powered food and hangout recommendations.
- Direct Swiggy Food and Dineout integrations, subject to authorized API access.
- Campus communities and social food planning.

---

## 🧪 Testing

The project has been tested with:

- TypeScript checks.
- ESLint.
- Next.js production builds.
- Recommendation engine tests.
- Database repository tests.
- Browser-based end-to-end UI checks.
- Mobile responsiveness checks.

Live Supabase integration tests should be distinguished from mocked tests and demo-mode tests.

---

## 👩‍💻 Project

**Campus Verdict — Swiggy Food for Thought 2.0**

Pilot Campus: IIIT Lucknow

Live Website: https://campus-verdict.vercel.app

*Built to make campus discovery more relatable, trustworthy and student-focused.*

