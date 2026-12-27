# Kith — Social Discovery & Real-Life Connection Platform

> **"Find your people. Discover your world. Make memories together."**

Kith is a friendship, local community, and real-world activity discovery platform built to help adults step outside their comfort zones, meet like-minded people around shared interests, and experience real-life events together. **Strictly platonic — not a dating app.**

---

## Tech Stack

### Frontend (`client/`)
- **React.js + Vite** (JavaScript / JSX, no TypeScript)
- **Tailwind CSS v4** (Warm paper neutral `#FAF8F5`, deep ink `#141413`, electric violet `#6D28D9`, cobalt `#2563EB`, acid lime `#A3E635`)
- **Framer Motion** for tactile micro-interactions and transitions
- **Lucide React** icons
- **Mapbox GL JS** (`VITE_MAPBOX_TOKEN`) with interactive coordinate map fallback
- **Socket.IO Client** for real-time messaging, presence, and notifications

### Backend (`server/`)
- **Node.js + Express.js**
- **PostgreSQL + Prisma ORM** (`server/prisma/schema.prisma`) with automatic local JSON persistence fallback (`server/data/store.json`) when PostgreSQL isn't running locally
- **Socket.IO** for real-time 1-to-1, community, and event chats + typing indicators + presence
- **JWT + bcryptjs** authentication, email & phone verification, password reset flow
- **Cloudinary** (`multer` + Cloudinary SDK, local `/uploads` fallback)
- **Razorpay** INR checkout integration (live SDK when keys are configured, transparent demo simulation otherwise)

---

## Core Features Implemented

1. **Editorial Landing Page (`/`)**: Sticky navigation, expressive collage hero with floating live-activity cards, interactive 12-interest discovery grid, 3-step horizontal timeline, trending events, communities, demo social proof & testimonials, and safe-meetup footer.
2. **Authentication & Interactive Onboarding (`/auth`, `/onboarding`)**: Signup, Login, Forgot/Reset Password, Email Verification, and a 4-step interactive onboarding flow (18+ age check, photo upload, city/neighborhood, bio, social preference, interests, preferred activities).
3. **Personalized Dashboard (`/dashboard`)**: Recommended people, upcoming events, nearby city activities, recently joined groups, and suggested communities.
4. **People Discovery (`/discover`)**: Community-first profile cards (no swiping) with shared interests, mutual communities, activity filters, intro-note connection requests, and profile detail modals.
5. **Event Discovery & Details (`/events`, `/events/:id`)**: Search, category, city, date, free/paid filters, List & interactive Map views, shared participant interests, RSVP/Leave, automatic Event Group Chat access, and Razorpay checkout flow.
6. **Host Meetups & Management (`/create-event`)**: Create public/community/connections-only meetups, upload cover photos, set capacity and optional INR pricing, and manage/cancel hosted events.
7. **Communities (`/communities`, `/communities/:id`)**: Browse by category, create communities, join/leave, post updates & meetup photos, browse members, and jump into community group chats.
8. **Real-Time Messaging (`/messages`)**: 3-pane desktop & mobile-responsive messaging interface supporting 1-to-1 DMs, Community Lounges, Event Chats, connection requests (Accept/Decline), typing indicators, photo attachments, and online status respecting privacy settings.
9. **Safety, Privacy & Admin Moderation (`/profile`, `/admin`)**: Public-venue-only guidelines modal, location privacy (`CITY_ONLY` vs `NEIGHBORHOOD`), profile visibility controls, online-status toggle, optional phone verification, Report & Block actions, and an Admin Moderation Console.

---

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `.env.example` to `server/.env` and `client/.env` as needed:
- Set `DATABASE_URL` to enable PostgreSQL via Prisma ORM (otherwise the backend automatically persists data to `server/data/store.json`).
- Optionally set `CLOUDINARY_*`, `RAZORPAY_*`, and `VITE_MAPBOX_TOKEN`.

### 3. Optional: Setup PostgreSQL with Prisma
```bash
npx prisma migrate dev --schema=server/prisma/schema.prisma
npm --prefix server run prisma:seed
```

### 4. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API & Socket.IO: `http://localhost:5000`

### Demo Accounts (Available on `/auth`)
- **Member**: `arjun@kith.social` / `Demo@1234`
- **Admin Moderator**: `admin@kith.social` / `Admin@1234`
