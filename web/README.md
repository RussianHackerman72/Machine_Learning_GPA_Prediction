# GradeOwl — web app

The GradeOwl Streamlit app, rebuilt as a static Next.js site so it can be hosted
free and always-warm on Vercel.

**Nothing runs on a server.** The trained XGBoost booster is exported to JSON at
build time and evaluated in TypeScript in the visitor's browser; the EDA
statistics are precomputed from the training CSV. Every route is prerendered to
static HTML, so there are no cold starts, no function size limits, and no
dependency on Python at request time.

## Deploying to Vercel

The app lives in a subdirectory, so Vercel needs to be pointed at it:

1. Push this branch to GitHub (`RussianHackerman72/Machine_Learning_GPA_Prediction`).
2. In Vercel, **Add New → Project** and import that repo.
3. Set **Root Directory** to `web`.
   Everything else (framework, build command, output directory) is detected
   automatically.
4. Deploy.

Or from the command line, run from this directory:

```bash
npx vercel
```

Because `next.config.ts` sets `output: "export"`, the build produces a plain
static bundle in `out/` — it will also host as-is on Netlify, Cloudflare Pages,
or GitHub Pages.

## Local development

```bash
npm install
npm run dev
```

## Regenerating the model and EDA data

`public/data/` is generated from the trained artefacts one directory up. After
retraining the model or changing the dataset:

```bash
npm run export-data
```

This rewrites `public/data/model.json` (the booster), `public/data/eda.json`
(every dashboard statistic) and `public/data/features.json` (the feature-order
contract).

## Verifying prediction parity

The TypeScript predictor must agree with the Python model exactly. The parity
check scores 2,000 random profiles through both and fails on any drift:

```bash
npm run verify-parity
```

Requires Python with `xgboost`, `pandas`, `numpy` and `scipy` available — the
same environment the notebooks use. Run it after touching `src/lib/xgboost.ts`,
`src/lib/features.ts`, or `app/Utils/predictor.py`.

Two details make the match bit-exact rather than merely close:

- Split thresholds are read back through a `Float32Array`, and feature values
  through `Math.fround`. XGBoost trained and compares them in float32, so a
  value sitting exactly on a split would otherwise take the wrong branch.
- Leaf values accumulate in float32 too, matching how the booster sums them.

## Layout

```
src/lib/          model + business logic, ported 1:1 from app/Utils/
  xgboost.ts        booster parsing and tree traversal
  features.ts       feature engineering and one-hot encoding
  advisor.ts        strengths / weaknesses / recommendations
  simulator.ts      improvement plans and what-if simulation
src/components/   sidebar and the hand-rolled SVG charts
src/app/          the four pages (home, EDA, prediction, methodology)
public/data/      generated model + EDA JSON
```

There is no chart library and no CSS framework — the charts are SVG components
and the ocean theme is plain CSS in `src/app/globals.css`. That keeps the
dependency list to Next and React, so builds don't break on an upstream change.
