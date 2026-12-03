# Town Team Plan Builder (concept)

An unofficial concept by Brandon Jewell for Town's Design Engineer (Growth) role. Not affiliated with Town.

**The idea:** Town for Business deals start with one champion who loves their Townie. This gives them a 60-second builder that produces a shareable plan for their team, with a different version for each person who has to say yes (team lead, IT, finance).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and click **Growth toolbar** (bottom left) to watch events and switch experiment arms.

## What's where

| Path | What |
|---|---|
| `app/page.tsx` | Condensed Town for Business page: hero CTA experiment + "Send this to IT" experiment |
| `app/build` + `components/Builder.tsx` | 3-step builder with live preview |
| `app/plan/page.tsx` | Plan page; `?for=lead\|it\|finance` reorders it for each approver |
| `app/api/og/route.tsx` | Per-plan share image |
| `app/contact-sales` | Sales form, prefilled from the plan (experiment) |
| `app/memo` | Growth memo |
| `lib/data.ts` | Routines, tools, pricing from town.com + illustrative assumptions |
| `lib/plan.ts` | Parse params → recommend routines → estimate hours, credits, plan |
| `lib/experiments.ts` | Experiment config (Statsig-shaped). Edit here to launch a test |
| `proxy.ts` | Stable visitor cookie + `?exp_<name>=<variant>` overrides |
| `lib/track.ts` | Typed `track()`; feeds toasts + inspector, Statsig adapter stubbed |

## Notes

- **No database.** A plan is its query string, so the same answers always render the same page.
- **Experiments are assigned on the server**, so there's no flicker. Pin an arm with e.g. `/?exp_business_hero_cta=build`.
- **Fonts:** Town's are licensed, so this uses Geist / Roboto Slab / Caveat as stand-ins.
- Town illustrations and Townies © Town.com, Inc.
