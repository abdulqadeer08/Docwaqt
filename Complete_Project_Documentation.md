# DoctorWaqt - Complete Project Documentation

This document provides a comprehensive overview of the **DoctorWaqt** project. It is designed to explain the architecture, tech stack, current status, existing problems, and proposed solutions. You can share this document with Claude for further suggestions and architectural improvements.

---

## 1. Project Overview

**DoctorWaqt** is Pakistan's doctor timetable and AI chatbot platform. Its goal is to provide a seamless scheduling system for doctors and an AI-powered interface for patients to interact with. 

**Current Phase Status:**
- ✅ Phase 0: Project Setup + DB + Auth + Layout
- ✅ Phase 1: Login Page
- ✅ Phase 2: Admin Panel
- ✅ Phase 3: Public Pages
- ✅ Phase 4: AI Chatbot
- ⬜ Phase 5: Voice Support (Pending)
- ⬜ Phase 6: PWA + Polish (Pending)

---

## 2. Tech Stack Breakdown (Konsi Cheez Kis Liye Istamal Ki Hai)

Here is a complete breakdown of every major technology and its purpose in the project:

### Frontend & Core Framework
*   **Next.js 14 (App Router)**: The core framework used for routing, server-side rendering (SSR), static site generation (SSG), and API backend routes (`/app/api`).
*   **React 18**: The foundational UI library used to build all components.
*   **TypeScript**: Used for static typing across the entire project to prevent runtime errors and ensure reliable code (e.g., in `types/`, `lib/`).

### UI, Styling, and Animations
*   **Tailwind CSS**: Utility-first CSS framework used for all styling. It allows for rapid UI development without writing custom CSS classes.
*   **Radix UI Primitives**: Unstyled, accessible UI components (Dialogs, Dropdowns, Tabs, Tooltips, Select, etc.). It handles the complex logic and accessibility (a11y) while Tailwind is used to style them.
*   **Framer Motion**: Used for adding smooth micro-animations and page transitions.
*   **Lucide React**: Used for scalable, clean SVG icons throughout the app.

### State Management & Forms
*   **Zustand**: A lightweight, fast state management library used for global client-side state (e.g., `useAuthStore.ts` for managing user sessions on the client).
*   **React Hook Form**: Used to manage complex forms efficiently without unnecessary re-renders.
*   **Zod**: Used alongside React Hook Form for strict schema validation (ensuring the user enters correct email, passwords, text formats, etc., before submitting).

### Backend, Database & Authentication
*   **Supabase**: The complete backend-as-a-service (BaaS) replacing a custom Node.js backend.
    *   **PostgreSQL**: The underlying relational database where all data (Cities, Doctors, Schedules, Reviews) is stored.
    *   **Supabase Auth**: Manages user registration, login, JWT tokens, and sessions. Integrates closely with Next.js using `@supabase/ssr`.
    *   **Row Level Security (RLS)**: Database-level security ensuring users can only read/write data they are authorized to access.
*   **Next.js Server Actions / API Routes**: Used as secure middle layers to communicate with Supabase securely from the server side.

### Artificial Intelligence & Chatbot
*   **AI SDK (`ai`) & Claude API / OpenAI**: Used to power the intelligent chatbot assistant that interacts with patients. The Vercel AI SDK handles streaming the AI's responses directly to the React frontend.

---

## 3. Database Schema Architecture

The database is built on PostgreSQL (via Supabase) and is fully typed. Here is the relational structure:

1.  **`cities`**: Stores predefined cities (mostly Pakistani cities like Lahore, Karachi, Islamabad) with English and Urdu names.
2.  **`doctors`**: Links directly to `auth.users` via `user_id`. Stores doctor profiles, PMDC numbers, qualifications, and specialties.
3.  **`doctor_schedules`**: Links to `doctors`. Stores availability slots (clinic name, day of the week, start time, end time).
4.  **`reviews`**: Links to `doctors` and `patients` (`auth.users`). Includes a rating (1-5) and comment. An auto-updating trigger calculates the `avg_rating` on the `doctors` table when a review is approved.
5.  **`user_roles`**: Admin access control, linking `auth.users` to roles like `super_admin` or `doctor_admin`.

*All tables are protected by RLS (Row Level Security).*

---

## 4. Existing Problems and Solutions (Masail aur unke Hal)

Here is a list of current architectural gaps, missing features, and their respective solutions for Claude to review:

### Problem 1: Voice Support is Pending (Phase 5)
*   **Problem**: The AI Chatbot currently only supports text input/output. The project roadmap requires Voice Support.
*   **Solution**: Implement the native **Web Speech API** for capturing user voice and transcribing it to text. For the AI's response (Text-to-Speech), integrate the **ElevenLabs API** or OpenAI's TTS for high-quality voice generation.

### Problem 2: Progressive Web App (PWA) Support (Phase 6)
*   **Problem**: The app currently relies on an active internet connection and cannot be "installed" on mobile devices natively.
*   **Solution**: Utilize the installed `@ducanh2912/next-pwa` package. Configure it in `next.config.mjs`, create a `manifest.json` file, and generate service workers to cache static assets and pages for offline fallback.

### Problem 3: Doctor Profile Pictures
*   **Problem**: The `doctors` table has a `photo_url` column, but there's no defined mechanism for securely uploading and storing these images.
*   **Solution**: Set up a **Supabase Storage Bucket** (e.g., `doctor_avatars`). Implement storage RLS policies so only the doctor can upload their own photo, but the public can read it. Use `@supabase/supabase-js` to upload the image file and save the resulting public URL to the `photo_url` column.

### Problem 4: Server-Side Rendering (SSR) Caching & Stale Data
*   **Problem**: Next.js App Router aggressively caches data. When a doctor updates their schedule or a review is posted, the frontend might show stale data until the cache expires.
*   **Solution**: Implement Next.js `revalidatePath` and `revalidateTag` in the Server Actions (e.g., inside `app/auth/actions.ts` or similar mutation files) immediately after a Supabase insert/update operation to instantly purge the cache.

### Problem 5: Missing Real-time UI Updates
*   **Problem**: Currently, if a doctor's schedule changes while a user is viewing the page, they won't see the update until they refresh.
*   **Solution**: Leverage **Supabase Realtime**. Subscribe to PostgreSQL changes on the `doctor_schedules` table using the Supabase client inside a `useEffect` hook, and update the React state dynamically.

---

## 5. Notes for Claude (Further Suggestions)

When analyzing this document, please provide suggestions on:
1.  **Security**: Are there any potential flaws in handling Supabase SSR cookies or RLS policies?
2.  **Performance**: Best practices for optimizing the AI Chatbot's streaming latency.
3.  **Scalability**: How to handle database indexing efficiently as the `doctor_schedules` table grows.
4.  **UX Improvements**: Suggestions for the best UI patterns when implementing the pending Voice Chat feature using Framer Motion.
