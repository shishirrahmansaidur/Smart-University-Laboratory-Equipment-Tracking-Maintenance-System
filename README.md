# UniLab Tracker

Smart University Laboratory Equipment Tracking & Maintenance System. Phase 1: a working website with sample data, for any university and department in Bangladesh.

```
npm install
npm run dev     # http://localhost:3210
npm run build
```

- `app/page.tsx`: sign in and create account
- `app/labs`: lab explorer
- `app/dashboard`: overview, availability, equipment, issue & return, damage, maintenance, people
- `lib/store.tsx`: every rule and action. Phase 1 saves to the browser; Phase 2 replaces these bodies with API calls.
- `lib/universities.ts`, `lib/departments.ts`, `lib/labs.ts`, `lib/seed.ts`: reference and sample data

Accounts and records stay in one browser and are not secure storage. Don't enter real passwords or student data until Phase 2.
