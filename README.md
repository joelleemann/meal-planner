# Meal Rotation — Android app

A dairy-free, family-of-four weekly meal rotation generator with an editable meal
library, per-night lock / reroll / tight-night controls, seasonal swapping, and an
auto-generated grocery list. Built with Expo (React Native). Data persists on-device
via AsyncStorage — your edits, added meals, and locked plan survive restarts.

## What's here

```
meal-rotation/
├─ App.js                      # navigation + providers
├─ index.js                    # Expo entry
├─ app.json                    # Expo config (Android package, etc.)
├─ package.json                # deps (Expo SDK 56)
├─ babel.config.js
└─ src/
   ├─ AppContext.js            # state: meals + plan + CRUD, persistence
   ├─ logic.js                 # pure generator + grocery logic
   ├─ storage.js               # AsyncStorage read/write
   ├─ theme.js                 # colors
   ├─ data/defaultMeals.js     # seed library (30 meals) + config
   ├─ components/ui.js         # Chip / Button / EffortBadge
   └─ screens/
      ├─ PlannerScreen.js
      ├─ MealsScreen.js
      ├─ EditMealScreen.js
      └─ GroceryScreen.js
```

## Run it (most reliable path)

Expo is picky about native dependency versions, so the surest setup is to scaffold a
fresh SDK 56 project and drop these files in:

```bash
# 1. scaffold a clean Expo project (gets correct SDK 56 versions)
npx create-expo-app@latest meal-rotation --template blank
cd meal-rotation

# 2. copy this repo's App.js, index.js, app.json, babel.config.js, and the whole src/
#    folder over the generated ones

# 3. add the navigation + storage deps (expo install picks compatible versions)
npx expo install @react-navigation/native @react-navigation/native-stack \
  @react-navigation/bottom-tabs react-native-screens \
  react-native-safe-area-context @react-native-async-storage/async-storage

# 4. start the dev server
npx expo start
```

Install **Expo Go** from the Play Store on your phone, then scan the QR code from the
terminal. The app loads instantly — no Android Studio needed for development.

(If you'd rather not scaffold, you can `npm install` against the included package.json
and run `npx expo start`, then `npx expo install --fix` to reconcile versions.)

## Build an installable APK

For a real APK you can sideload (or hand to family), use EAS Build — it runs in the
cloud on Expo's free tier, so you still don't need a local Android SDK:

```bash
npm install -g eas-cli
eas login                       # create a free Expo account if needed
eas build:configure
eas build -p android --profile preview
```

The `preview` profile produces an `.apk`. When the cloud build finishes, EAS gives you
a download link. To later publish to the Play Store, switch to a `production` profile
(which builds an `.aab`). See https://docs.expo.dev/build/setup/ for the current flow.

## Using the app

- **Planner** — the week. 🔒 locks a meal so rerolls skip it, 🎲 rerolls one night,
  ⏱ flags a tight night (quick or slow-cooker meals only). "Reroll the week" rerolls
  everything unlocked. The season chips swap out-of-season meals automatically.
- **Meals** — your whole library, grouped by which night each meal belongs to. Tap any
  meal to edit it; "Add a meal" to create one. "Reset to original library" restores the
  seed set.
- **Grocery** — the shopping list for the current plan, grouped by store section, with a
  Share button (sends to Messages, Keep, email, anywhere).

## Notes / next steps

- Every seed meal is dairy-free. To allow lactose-free dairy for the one adult who can
  have it, just add those meals in the editor.
- State is local to the device. If you ever want it synced across phones, the clean swap
  is to replace `src/storage.js` with calls to a small API (your Postgres/NestJS comfort
  zone) — the rest of the app talks only to that module and `AppContext`, so nothing else
  changes.
- Written in plain JS for first-run reliability. Converting to TypeScript is mechanical:
  rename to `.tsx`, add types for the `Meal`/`Ingredient` shapes in `data`, and the
  context value. Happy to provide a typed version.
```
