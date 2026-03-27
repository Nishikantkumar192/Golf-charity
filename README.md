# GolfGives — Golf Charity Subscription Platform

A full-stack subscription platform combining golf performance tracking, monthly prize draws, and charitable giving.

Built with **Next.js 14**, **Supabase**, **Stripe**, and **TypeScript**.

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.local.example .env.local
```

You'll need:
- **Supabase** — Create a new project at [supabase.com](https://supabase.com)
- **Stripe** — Create an account at [stripe.com](https://stripe.com)

### 3. Setup Database

In your Supabase project, open the **SQL Editor** and run:

```
supabase/migrations/001_initial_schema.sql
```

This creates all tables, triggers, seed data (charities + admin user), and enforces the 5-score rolling logic.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@golfcharity.com | Admin@123456 |

---

## 📋 Features

### Public
- Landing page with platform overview
- Charity directory with search and filter
- Individual charity profiles with events

### Subscriber Dashboard
- Subscription status & renewal info
- Score entry (last 5 Stableford scores, 1-45 range)
- Rolling score replacement (oldest replaced when 6th added)
- Monthly draw history with match results
- Charity selection & contribution tracking
- Winnings overview with payment status

### Admin Dashboard
- **Users** — View and search all users + subscription status
- **Draws** — Create random or algorithmic draws, simulate, then publish
- **Charities** — Manage listings, toggle featured/active
- **Winners** — Verify submissions, approve/reject, mark payments

---

## 🏗️ Architecture

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── auth/
│   │   ├── login/            # Login page
│   │   └── signup/           # Multi-step signup
│   ├── dashboard/            # Subscriber dashboard
│   ├── admin/                # Admin panel
│   ├── charities/            # Public charity directory
│   └── api/
│       ├── auth/             # login, signup, logout, me
│       ├── scores/           # CRUD for golf scores
│       ├── draws/            # Published draws
│       ├── subscriptions/    # User subscription
│       ├── charities/        # Public charity listing
│       ├── winners/          # User winnings
│       └── admin/            # Admin-only endpoints
│           ├── users/
│           ├── draws/
│           ├── charities/
│           └── winners/
├── lib/
│   ├── supabase.ts           # DB clients
│   ├── auth.ts               # JWT + bcrypt
│   ├── draw-engine.ts        # Draw algorithms
│   └── utils.ts              # Helpers
├── types/
│   └── index.ts              # TypeScript types
└── middleware.ts             # Route protection
```

---

## 🎯 Draw Engine

Two draw modes:

**Random** — 5 unique numbers (1-45) selected via PRNG.

**Algorithmic** — Weighted selection using score frequency across all users. Less frequent scores receive higher draw weight, increasing variety.

### Prize Pool Distribution
| Match | Pool Share | Rollover |
|-------|-----------|----------|
| 5-Number | 40% | ✅ Yes (Jackpot) |
| 4-Number | 35% | ❌ No |
| 3-Number | 25% | ❌ No |

If no jackpot winner in a month, the 40% rolls over to next draw.

---

## 🗄️ Key Database Tables

| Table | Description |
|-------|-------------|
| `users` | User accounts |
| `subscriptions` | Subscription records with charity link |
| `golf_scores` | Max 5 per user, enforced by DB trigger |
| `charities` | Charity directory |
| `draws` | Monthly draws |
| `draw_entries` | User participation per draw |
| `winners` | Winners with verification + payment tracking |
| `charity_contributions` | Contribution ledger |

---

## 📦 Deployment

### Vercel

1. Create a **new** Vercel account (per assignment requirements)
2. Push to GitHub and import the repo
3. Add all environment variables from `.env.local.example`

### Supabase

1. Create a **new** Supabase project
2. Run the migration SQL
3. Copy the project URL and keys to your `.env.local`

---

## 🔒 Security

- JWT stored in httpOnly cookies (not accessible to JS)
- Passwords hashed with bcrypt (12 rounds)
- All admin routes protected by role check in both middleware and API
- Subscription status verified on score entry

---

## 📝 Evaluation Checklist

- ✅ User signup & login
- ✅ Subscription flow (monthly and yearly)
- ✅ Score entry — 5-score rolling logic (DB trigger enforced)
- ✅ Draw system logic and simulation
- ✅ Algorithmic draw option (weighted by score frequency)
- ✅ Charity selection and contribution calculation
- ✅ Winner verification flow and payout tracking
- ✅ User Dashboard — all modules functional
- ✅ Admin Panel — full control and usability
- ✅ Data accuracy across all modules
- ✅ Responsive design on mobile and desktop
- ✅ Error handling and edge cases
- ✅ Jackpot rollover logic
- ✅ Prize split among multiple winners in same tier
