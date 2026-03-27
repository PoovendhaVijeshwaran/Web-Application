# GolfPrize Workspace

## Overview

pnpm workspace monorepo using TypeScript. A subscription-based golf platform combining score tracking, monthly prize draws, and charity donations.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Auth**: Replit Auth (OIDC + PKCE via `openid-client`)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **Frontend routing**: Wouter
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (all backend logic)
│   └── golf-platform/      # React+Vite frontend (the main app)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   └── replit-auth-web/    # Browser auth hook (useAuth)
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Database Schema

### Auth tables (managed by Replit Auth)
- `sessions` - OIDC session storage
- `users` - User accounts (id, email, firstName, lastName, profileImageUrl)
- `user_profiles` - Extended user data (role, selectedCharityId, donationPercentage, subscriptionStatus)

### Golf platform tables
- `subscriptions` - User subscription records (plan, status, period dates)
- `golf_scores` - User golf scores (score 1-45, playedAt, max 5 per user)
- `charities` - Charity listings (name, description, category, totalRaised)
- `user_charity_selections` - Which charity a user supports + donation %
- `draws` - Monthly prize draws (status: pending/open/completed/published)
- `draw_entries` - User entries for each draw (numbers, matchCount, isWinner)
- `winners` - Winner records (matchType: 3/4/5-match, paymentStatus, proofUrl)

## Key Features

1. **Subscription System** - Monthly ($9.99) / Yearly ($99.99) plans. Demo mode activates subscription directly.
2. **Score Tracking** - Up to 5 scores per user (range 1-45). New score replaces oldest.
3. **Draw System** - Monthly draws with 5 numbers (1-45). 3/4/5 matches win. Jackpot rolls over if no 5-match.
4. **Prize Distribution** - 5-match: 40%, 4-match: 35%, 3-match: 25%
5. **Charity System** - Min 10% donation. Users choose from 8 seeded charities.
6. **Winner Verification** - Users submit proof URL. Admins approve/reject.
7. **User Dashboard** - Subscription, scores, draws, charities, winnings.
8. **Admin Dashboard** - Analytics, users, draw management, charity CRUD, winner verification.

## Routes

### Frontend (golf-platform at /)
- `/` - Landing page
- `/dashboard` - User dashboard
- `/charities` - Charity selection
- `/draws` - Draw history
- `/winnings` - My winnings
- `/admin` - Admin panel

### API (api-server at /api)
- `/api/auth/user` - Get current user
- `/api/login`, `/api/callback`, `/api/logout` - Auth flow
- `/api/users/me` - User profile CRUD
- `/api/subscriptions/*` - Subscription management
- `/api/scores` - Golf score CRUD
- `/api/draws/*` - Draw info
- `/api/charities/*` - Charity listing
- `/api/winners/*` - Winner management
- `/api/admin/*` - Admin endpoints

## Development

- Run codegen after spec changes: `pnpm --filter @workspace/api-spec run codegen`
- Push DB schema: `pnpm --filter @workspace/db run push`
- Run API server: `pnpm --filter @workspace/api-server run dev`
- Run frontend: `pnpm --filter @workspace/golf-platform run dev`

## Admin Access

Any logged-in user can access `/admin`. For production, set the `role` field to `"admin"` in `user_profiles` table to restrict access.
