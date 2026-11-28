# FitFlow — fitness & nutrition MVP

Prototype responsive React + Vite app. It uses browser LocalStorage and a sample JSON exercise/meal catalog. Nutrition numbers are illustrative estimates and not medical advice.

## Start locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev` and open the URL Vite displays.
4. Production build: `npm run build`.

## Features

- Profile setup: age, sex (for BMR formula), weight, height, goal, activity and equipment.
- Approximate BMR/maintenance calories and macro estimates.
- Exercise catalog and random home/equipment workout generation.
- Session reader, set completion, per-set reps/load logging, rest timer (+/- 15 sec, pause, skip).
- Sample meal cards and responsive mobile bottom navigation.
- Profile/session data saved in LocalStorage.

## Deployment

The production site is published with GitHub Actions from the Vite `dist` directory. GitHub Pages source should be set to **GitHub Actions** in repository Settings → Pages.

## Planned improvements

- Replace demonstration placeholders with licensed exercise media.
- Improve workout generation and exercise substitutions.
- Add meal preferences, dietary/allergy filters and meal regeneration.
- Backend/auth/database with Supabase.
- AI recommendations through a server-side API route; never expose API keys in browser code.

## Safety note

Calorie and macro figures are generalized estimates, not medical advice or strict prescriptions. Seek professional guidance for individual medical or nutritional needs.
