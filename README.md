# Nigeria Decides: The Voter Challenge

An offline-first civic education game for Nigerian voters, built with **React + TypeScript + Vite + Tailwind CSS + React Three Fiber (3D) + Dexie.js (IndexedDB) + Capacitor (Android)**.

> **Independent Educational App:** Not affiliated with INEC or any political party. All simulation parties and candidates are fictional. Core learning works 100% offline in Guest Mode without collecting personal or political data.

## Features in Phase 1 MVP
- **Onboarding & Bilingual UI:** Switch seamlessly between **English (`en`)** and **Nigerian Pidgin (`pcm`)**.
- **3D Unity Town + 2D Lite Fallback:** Interactive low-poly 3D Town Square (`@react-three/fiber`, `frameloop="demand"`) with automatic 2D Map fallback for 2 GB RAM devices and a manual toggle.
- **Voter Academy (Offline Quiz Engine):** 4 civic categories (*Democracy & Rights*, *Electoral Process*, *Spotting Misinformation*, *Government & Accountability*) with source-backed explanations and XP rewards.
- **Election Day Simulator (Mission #1):** Guided 6-step fictional polling unit walkthrough from PVC verification to secret balloting.
- **Offline-First Persistence:** Local progress, civic levels (1–5), badges, and idempotent UUID sync queue stored in IndexedDB (`Dexie.js`), ready for Phase 3 Supabase cloud sync (`supabase/migrations/0001_init.sql`).

## Development
```bash
npm install
npm run dev
```

## Production Web / PWA Build
```bash
npm run build
npm run preview
```

## Android APK / AAB Packaging (Capacitor)
```bash
npm install @capacitor/android
npx cap add android
npm run cap:sync
npx cap open android
```
