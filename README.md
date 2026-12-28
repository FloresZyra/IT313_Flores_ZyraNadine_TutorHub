# TutorHub CDO Campus

A mobile app built with React Native (Expo) that lets students sign in, browse and search peer tutoring sessions, book a slot with conflict checking, check in when they're near the room, set reminders, and add a profile photo.

## Screenshots
| Login | Sessions | Session Details |
| :---: | :---: | :---: |
| <img src="screenshots/LogIn.jpg" width="220" alt="Login screen" /> | <img src="screenshots/Sessions.jpg" width="220" alt="Sessions screen" /> | <img src="screenshots/SessionDetails.jpg" width="220" alt="Session Details screen" /> |

| Book Session | My Bookings | Profile |
| :---: | :---: | :---: |
| <img src="screenshots/Book.jpg" width="220" alt="Book Session screen" /> | <img src="screenshots/Bookings.jpg" width="220" alt="My Bookings screen" /> | <img src="screenshots/profile.jpg" width="220" alt="Profile screen" /> |

## Features
- Browse sessions, search by subject or tutor, and filter by category chips.
- View session details and book a spot using a validated form (10-digit Student ID and topic).
- Shows a schedule conflict warning if you try to book a session that overlaps with one you already booked on the same day.
- Check in to a booked session when you're within 200 meters of the tutoring room.
- Set and cancel local notification reminders for booked sessions.
- Pick a profile photo from your gallery or take one with the camera (saved on the device).
- See your bookings grouped by weekday (`SectionList`), protected by Supabase Row Level Security so each account only sees its own bookings.

## Tools I Used
- **Expo & TypeScript (strict mode):** Runs the app across devices and catches type mistakes early.
- **React Navigation 7:** Handles the root stack, bottom tabs, and typed route params.
- **Zustand + AsyncStorage:** Keeps the search/category filter and profile photo URI saved even after closing the app.
- **TanStack Query:** Loads sessions and bookings from Supabase, handles loading/error/empty states, pull-to-refresh, and refreshes data after mutations.
- **Supabase (Database & Auth):** Stores the data, handles login/signup, and enforces Row Level Security (`bookings` policies).
- **expo-image-picker, expo-location, expo-notifications:** Used for the profile photo, 200 m check-in, and local reminders.
- **Jest & React Native Testing Library:** Used for unit, component, and mocked screen tests.
- **EAS Build:** Builds the preview APK so the app can be installed and tested on an Android phone.

## Navigation & Route Params
- **RootNavigator:** Shows `SplashScreen` while checking the saved Supabase session, then switches automatically between:
  - **AuthStack:** `Login`, `Register`
  - **RootStack (signed in):**
    - `AppTabs` (`Sessions`, `MyBookings` with a badge count, `Profile`)
    - `SessionDetails`: `{ sessionId: number }`
    - `BookSession` (modal): `{ sessionId: number }`

## Where State Lives
- **Zustand (`useFilterStore`, `useProfileStore`):** Search text, selected category, and profile photo URI, saved locally with AsyncStorage.
- **TanStack Query (`useSessions`, `useBookings`):** Sessions and bookings fetched from Supabase, invalidated automatically when you book, check in, or cancel.
- **AuthContext (`useAuth`):** Current Supabase session and loading state.

## Conflict Check & Enhancement
- **Conflict Rule (F21):** `hasConflict(candidate, bookedSessions)` flags a conflict if two sessions are on the same day and actually overlap (`cStart < bEnd && cEnd > bStart`). Sessions that just touch (like `13:00–14:30` and `14:30–16:00`) do not count as a conflict.
- **My Enhancement (F22):** Updated `MyBookingsScreen` to use a `SectionList` that groups bookings by weekday (`Mon` to `Sat`) in order so it's easier to scan your week.

## How to Run
1. Install packages: `npm install`
2. Copy `.env.example` to `.env` and put in your Supabase URL and public anon key.
3. Start the app: `npx expo start`
4. **Demo Account:** demo@ustp.edu.ph / tutorhub123 (or register a new account from the Register screen).

## How to Run Tests & Type Check
```bash
npm test
npx tsc --noEmit
```

## Debugging Story (4 Steps)

1. **Reproduce:** Running `npx tsc --noEmit` (and viewing `src/screens/MyBookingsScreen.tsx` in VS Code) flagged two TypeScript errors: `ListFooterComponent` rejected returning `null` (`ts(2322)`), and `RefreshControl`'s `onRefresh={refetch}` failed with a no-overload-matches error.
2. **Locate:** VS Code pointed directly to the `FlatList` props in `src/screens/MyBookingsScreen.tsx`—the ternary fallback on `ListFooterComponent` and the `onRefresh` prop on `RefreshControl`.
3. **Explain:** React Native's `FlatList` type definition expects `ListFooterComponent` to be `Element | ComponentType<any> | undefined` (not `null`), while `RefreshControl`'s `onRefresh` expects `() => void | Promise<void>` rather than TanStack Query's `refetch` return type (`Promise<QueryObserverResult<Booking[], Error>>`).
4. **Fix & Verify:** Changed the `ListFooterComponent` fallback from `: null` to `: undefined`, and wrapped `refetch()` inside an arrow function (`onRefresh={() => { refetch(); }}`). Re-ran `npx tsc --noEmit` to confirm zero type errors, committed the fix (fixed ListFooterComponent and onRefresh types in MyBookingsScreen).



## Preview APK Build
- EAS Preview Build Link: https://expo.dev/accounts/zifushika/projects/tutorhub-cdo/builds/02654970-e491-495a-bdd3-49f4e6c5f89c


