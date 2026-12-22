# VivahOps — Local Indian Wedding SaaS & Command Center

**VivahOps** is a multi-tenant Next.js + MongoDB SaaS application designed for families and local wedding coordinators to plan and run multi-day Indian weddings (*Tilak, Haldi, Mehendi, Sangeet, Wedding Day, Reception*).

## Key Features

- **Multi-Wedding SaaS Workspaces**: Manage multiple weddings from a single account with instant workspace switching.
- **Authentication & Role-Based Invites**: Sign up / log in with HTTP-only JWT sessions (`jose` + `bcryptjs`) and invite family members or local planners via shareable `/invite/[token]` links.
- **Guests & Digital E-Vites (`/rsvp/[code]`)**: Track Bride, Groom, and Mutual families, headcounts, physical card status, and copy unique RSVP links for guests to confirm attendance and share arrival notes.
- **What to Bring & Where**: Track Banarasi sarees, pooja samagri, dry fruit hampers, local bazaar sources, and assigned buyers.
- **Tasks & Duty Roster**: Assign ceremony-wise responsibilities with priorities, deadlines, and live status updates.
- **Expenses & Vendor Bookings (₹ INR)**: Track target budget, committed vendor quotes, advance payments, and balance due.
- **Gifts & Shagun**: Manage Tilak, Milni, Bidai neg, and outstation mithai gift boxes.
- **JSON Backup & Restore**: Export any wedding workspace to JSON or restore from a backup directly into MongoDB.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + `lucide-react` icons
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: `bcryptjs` password hashing + `jose` HS256 JWT stored in HTTP-only cookies

---

## Getting Started

### 1. Prerequisites

- **Node.js** 18+ (tested on Node 24)
- **MongoDB** (local `mongod` instance or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string)

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and update the values:

```bash
cp .env.example .env.local
```

```env
MONGODB_URI=mongodb://127.0.0.1:27017/vivahops
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-chars
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Cloudflare R2 Object Storage
R2_ACCOUNT_ID=your-cloudflare-account-id
R2_BUCKET_NAME=vivah-ops
R2_ENDPOINT=https://your-cloudflare-account-id.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://your-r2-public-url.r2.dev
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build

```bash
npx tsc --noEmit
npm run build
npm start
```

---

## Role Permissions

| Role | View Data | Edit Guests / Tasks / Expenses / Shopping / Gifts | Invite Collaborators | Clear / Load Sample & Manage Members |
| :--- | :---: | :---: | :---: | :---: |
| `owner` | Yes | Yes | Yes | Yes |
| `planner` | Yes | Yes | Yes | Yes (Clear/Sample/Import) |
| `family` | Yes | Yes | No | No |
| `viewer` | Yes | No | No | No |

---

## API Routes Overview

### Authentication
- `POST /api/auth/register` — Create user account (auto-joins invited wedding if `inviteToken` is provided, or seeds a starter Vivah workspace)
- `POST /api/auth/login` — Authenticate and set `vivah_session` cookie
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Get current user profile and accessible wedding workspaces

### Workspaces & Invites
- `GET /api/weddings` — List user's wedding workspaces
- `POST /api/weddings` — Create a new wedding workspace
- `GET /api/weddings/[weddingId]` — Fetch full workspace data (details, collections, members, pending invites)
- `PATCH /api/weddings/[weddingId]` — Update wedding details/budget or run `clear_all` / `load_sample`
- `POST /api/weddings/[weddingId]/import` — Restore JSON backup into MongoDB
- `POST /api/weddings/[weddingId]/invites` — Create a collaborator invite link
- `DELETE /api/weddings/[weddingId]/invites` — Revoke an invite or remove a member
- `GET /api/invites/[token]` — Public invite preview
- `POST /api/invites/[token]/accept` — Accept invite for the logged-in user

### Wedding Resources
All resource routes are scoped and authorized by `[weddingId]`:
- `POST /api/weddings/[weddingId]/{guests,shopping,tasks,expenses,gifts}`
- `PATCH /api/weddings/[weddingId]/{guests,shopping,tasks,expenses,gifts}/[id]`
- `DELETE /api/weddings/[weddingId]/{guests,shopping,tasks,expenses,gifts}/[id]`

### Public Guest RSVP
- `GET /api/rsvp/[code]` — Fetch guest Digital E-Vite details
- `POST /api/rsvp/[code]` — Submit guest RSVP status, headcount, and arrival notes

---

## Project Structure

```text
src/
├── app/
│   ├── api/                 # Next.js API route handlers
│   ├── dashboard/           # Multi-wedding SaaS command center
│   ├── invite/[token]/      # Collaborator invite acceptance page
│   ├── login/               # Sign-in page
│   ├── register/            # Sign-up page
│   ├── rsvp/[code]/         # Public guest Digital E-Vite & RSVP page
│   └── page.tsx             # SaaS landing page
├── components/vivah/        # Modular dashboard views & team invite modal
├── lib/                     # MongoDB connection, auth helpers, CRUD & seed utils
├── models/                  # Mongoose schemas (User, Wedding, WorkspaceInvite, etc.)
└── types/                   # Shared TypeScript interfaces
```
