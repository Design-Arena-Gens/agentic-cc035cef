# Gym Scheduler Studio

Plan, customise, and track your gym weeks without leaving the browser. Gym Scheduler Studio layers curated programming templates with your own sessions so you can keep training organised and accountable.

## ✨ Features

- Three goal-driven templates (muscle gain, fat loss, athletic performance) with ready-to-run weekly splits
- Interactive weekly grid highlighting session focus, intensity, and notes
- Local persistence for custom sessions and completion tracking (stored in `localStorage`)
- Quick-add builder for new workouts with time, duration, focus, and notes controls
- Live volume / intensity breakdowns plus upcoming session highlights, tips, and focus distribution

## 🧱 Tech Stack

- [Next.js 16](https://nextjs.org/) App Router
- [React 19](https://react.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) via the new `@import "tailwindcss"` layer

## 🚀 Getting Started

Install dependencies and launch the dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 to explore the planner. Edits to `src/app/page.tsx` hot-reload automatically.

## 🧪 Useful Scripts

- `npm run lint` – ESLint with the Next.js config
- `npm run build` – production build used for Vercel deployments
- `npm run start` – serve the production build locally

## 📦 Deployment

The project is ready for Vercel. A production deployment is available at https://agentic-cc035cef.vercel.app.

To redeploy manually:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN
```

## 📝 Customising

- Adjust default programming in `src/app/page.tsx` by editing the `goalTemplates` object.
- Extend the planner with more metadata (e.g., RPE targets, exercise lists) by updating the `ScheduledWorkout` type and UI sections.

Happy training and planning!
