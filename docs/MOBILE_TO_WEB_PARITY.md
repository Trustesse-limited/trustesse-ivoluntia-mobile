# Mobile → Web parity analysis

**Purpose:** everything the volunteer mobile app does (features, UI patterns, data
methods, business rules) that must be replicated on the web app
(`trustesse-ivoluntia-spa`), with a gap list of what the SPA currently has and
what is missing.

**Sources analysed:**
- Mobile repo commit history (42 commits, flows 1–10 + decisions D1–D33).
- `docs/SCREENS.md` (screen inventory, decisions), `docs/DESIGN_TOKENS.md`,
  `docs/API_NOTES.md` (endpoint contract), `docs/WEB_PORTAL.md` (web requirements).
- Mobile source: `app/` routes, `src/services/*` (mock services that model the API),
  `src/components/*`, `src/features/*`, `src/types/models.ts`.
- SPA repo: `src/app/**` routes, `src/app/actions/auth.ts` (server actions),
  `src/lib/api-config.ts` (endpoint map), `src/components/**`.

Status legend: ✅ implemented · 🟡 partial / mocked / simplified · ❌ missing / stub.

---

## 1. Mobile app architecture (patterns to mirror on web)

| Concern | Mobile implementation | Web equivalent to build |
|---|---|---|
| Routing | Expo Router, file-based; `(auth)`, `(app)/(tabs)` groups | Next.js App Router groups already exist: `(auth)`, `(volunteer)`, `org`, `admin` |
| Data layer | TanStack Query + `src/services/*` services that mock the future REST API 1:1 | Server actions in `src/app/actions/auth.ts` + `src/lib/api-config.ts` endpoint map; keep the same response shapes |
| Mock DB | `src/services/mockDb.ts` shared in-memory store | N/A — real API |
| Theme | `src/theme/` tokens (`colors.ts`, `typography.ts`, `spacing.ts`), `makeStyles`, light + dark palettes, Inter font | Tailwind + CSS vars in `globals.css`; SPA already has a `.dark` variant but `--primary` is `#42A5F5`, **not** the brand `#0E68DC` |
| Global states | Every data screen: skeleton → empty → error+retry; offline strip; session-expired modal (D30) | SPA has `LoadingSpinner`, `ErrorState`, `Skeleton`, `SessionExpiredModal`; needs consistent empty/offline states |
| Feedback | Toasts, confirmation modals, bottom sheets for filters/contact | `react-hot-toast` `Toaster`, `Modal`, `sheet.tsx` already exist |
| Lists | Paginated `Paginated<T> { items, page, pageSize, totalCount, hasNextPage }` | `getPaginated` + `Pagination` component exist |
| Optimistic updates | Favourites toggle optimistically with rollback | Same pattern already used on Home/Favourites |

### Design tokens (must match)
- Primary/CTA: **`#0E68DC`** (Blue 500), pressed `#0C59BB`. The Figma "PRIMARY"
  swatch `#42A5F5` is unused on screens — SPA currently uses `#42A5F5` as
  `--primary` in `globals.css`, which is a **token mismatch to fix**.
- Background `#F5F5F5`, surface `#FFFFFF`, text primary `#141218`,
  secondary `#322F35`, tertiary `#79767D`, borders `#C9C9C9` / `#E6E0E9`.
- Semantic: success `#66BB6A`, warning `#FFA726`, error `#EF5350`, star `#F2C94C`.
- Dark palette (D31/D32): page `#121214`, cards `#1E1E22`, `primaryText`
  (Blue 400) for blue text/icons on dark, white logos tile, certificate stays
  white, photo viewer stays black. Mobile setting: `theme: system | light | dark`,
  persisted on device + `PATCH /api/me/preferences`.
- Font: **Inter everywhere** (D1).

### Component inventory (mobile `src/components`)
Reusable pieces the web needs equivalents for: `Button`, `TextField`,
`SelectField`, `DateField`, `OtpInput`, `Chip`/`ChipSelector`, `Checkbox`,
`Card`, `Avatar`, `ProgressBar`, `RatingStars`, `ImageGallery` (swipe + dots,
1–5 photos), `PhotoViewer` (fullscreen), `BottomSheet`, `Dialog`, `Menu` /
`PopoverMenu`, `ScreenHeader`, `Skeleton`, `StateView` (empty/error/offline),
`InfoBanner`, `Divider`, `TabBar`, `StepProgress`, icons registry.
Feature components: `ProgramCard`, `ActivityCard`, `NotificationBell`,
`BadgeEarnedDialog`, `ShareSheet`, `ContactSheet`, `DirectionsSheet`,
`ImageGallery`, `DonationProgress`, `GoalsSection`, `MeetingCard`,
`RequirementsSection`, `ChallengeCard`, `AvailabilityField`, filter sheets
(`FilterBar`, `DateFilterSheet`, `OptionFilterSheet`).

---

## 2. Feature-by-feature: what mobile does → what SPA has

### Flow 1 — Onboarding & Auth
Mobile screens: splash → intro carousel ×3 → Choose role (Volunteer selectable;
Organization = muted "Web only" card linking to portal, D3) → Login / Sign up /
Verify OTP (6 digits) / Forgot password → New password → success modal.
Google/Apple sign-in mocked (D5). Mock rules: OTP `123456`;
`fail@ivoluntia.com` login error; `taken@ivoluntia.com` email taken; social
signup = new account → setup, social login = existing → Home.

| Piece | Mobile | SPA status |
|---|---|---|
| Login / signup / OTP / forgot/reset password | ✅ | ✅ pages exist (`(auth)/login`, `signup`, `verify`, `forgotpassword`, `resetpassword`) + server actions |
| Social login buttons | mocked | 🟡 `SocialLogin.tsx` component exists; verify backend support |
| Intro carousel | ✅ | 🟡 `app/onboarding` exists (volunteer + org step configs) |
| Choose role → web-only org card | ✅ | N/A on web (orgs have own portal) |

### Flow 2 — Volunteer profile setup (onboarding)
Steps, each **saving as it goes** (`PATCH`-style per step): Bio data
(first/last name, gender, DOB — **min age 13** enforced, phone) → Location
(country → state → city → address, cascading lookups) → Interests (multi-select
chip cloud) → Skills (chip cloud) → Profile photo + bio (skippable) → Complete.
New social-login accounts are routed through this flow.

SPA: `src/app/onboarding/OnboardingClient.tsx` + step components under
`components/{volunteer,organization}/onboardingScreens/` with
`onboardingStore` (persisted step). Endpoints: `Onboarding/volunteer-onboarding`,
`organization-onboarding`; lookups: countries, states, causes, interests,
skills, qualifications, file uploads.

| Piece | Mobile | SPA status |
|---|---|---|
| 5-step volunteer setup + save-per-step | ✅ | 🟡 steps exist; verify per-step save + min-age-13 + skippable photo/bio |
| Org onboarding (separate step set) | n/a (web-only) | 🟡 exists |

### Flow 3 — Home feed / discovery
- Greeting header, **Donate** button (→ donate to iVoluntia), notification bell
  with unread dot.
- Search box; **filter bottom sheets**: Date (Any/Today/Tomorrow/This week/
  custom range via calendar), Location, Interest (multi), Foundation/org.
- Program cards: cover image **swipeable gallery with dots** (D22), title, org,
  date range, location, rating (only shown when `ratingsCount ≥ 3`, else
  "New"), participants/donors count, favourite heart, status badges
  (Joined / Under review / Waiting list / Not approved / Promoted), "N new"
  unread-updates badge.
- Feed order: **promoted programs first** (dormant until Release 2, `isPromoted`),
  then active/upcoming, completed last; cancelled excluded unless involved.
- Empty states offer **Program alerts** signup (D33).

SPA `home/page.tsx`: search + filters (search, single date, location, interest,
foundation) synced to URL query params; server-side `search`/`dateRange`/
`foundationId` + client-side safety-net filtering; pagination 12/page;
skeleton cards; favourite hearts with optimistic toggle.

| Piece | Mobile | SPA status |
|---|---|---|
| Program grid + search | ✅ | ✅ |
| Date/location/interest/foundation filters | ✅ bottom sheets | 🟡 dropdowns/inputs; **no date-range presets, no multi-interest** |
| Gallery swipe on cards + dots | ✅ | ❌ single image |
| Status badges (joined/pending/waitlist/rejected/promoted), unread-updates badge, "N new" | ✅ | ❌ |
| Donate-to-iVoluntia entry point | ✅ header button | ❌ |
| Promoted-first ordering | ✅ dormant | ❌ (needs `isPromoted` field) |
| Program alerts prompt in feed/empty states | ✅ | ❌ |
| Bell with unread count | ✅ | 🟡 nav link exists; notifications page is a stub |

### Flow 4/4b — Program details & participation
Tabs: **Overview · Updates · Events · Resources** (D11).
- Overview (everyone): hero gallery, rating, dates, location, joined avatars,
  "Joined on …" / "Requested on … · under review" line, goals with status
  (○/◐/✅/⊘ closed) + measurable progress bars, donation progress, "What you'll
  need" (required qualifications D8), skills, meeting card, directions/
  preparations, description.
- Updates/Events/Resources: **approved participants only** (donors on donation
  programs, D26); others see "For participants only" / donation prompt.
  Updates: pinned-first, max 3 pins, unread count, mark-read on open.
  Events: no RSVP, Join online / Directions. Resources: files + links.
- States: open / pending / participant / completed / cancelled / donation-closed.
  CTA pinned bottom: Join Now / Join waiting list / Program full (disabled) /
  Program ended (disabled) / Leave / Withdraw.
- **Join flow**: availability first (hours + per day/week/month/year, required,
  D25) → upload required qualification documents (saved to profile) → confirm
  modal → "Request pending" / "Waiting list" states. Invite codes (`?invite=`)
  can auto-approve once docs are in (D33); challenge programs join instantly
  with photo proof instead (D33).
- **Withdraw**: reason radio (schedule_conflict | personal | location |
  found_other | other; details required for other) → confirm → success.
- **Joined volunteers**: searchable approved-volunteer list (respects privacy).
- **Meetings (D9)**: status card awaiting_schedule → scheduled (date, time,
  Join meeting link) → held → missed (admin-marked; volunteer sees notice, org
  decides). Past meetings show "Meeting held · waiting for decision".
- **Ratings (D15)**: only `completed` volunteers; one rating, editable 14 days;
  private comments; program avg feeds org rating.
- Cancelled programs stay visible to involved users with reason; completed-early
  banner "Completed early 🎉"; ended-early banner + reason.

SPA `programs/[id]/page.tsx`: single-page detail — title, Active/Pending badge,
dates, location, volunteers count, description, donation progress bar, goals as
chips, Join/Leave buttons (instant join, **no review flow, no availability, no
documents, no meeting, no tabs, no ratings, no volunteers list, no withdraw
reason, no gallery, no cancelled/completed-early states**).

| Piece | Mobile | SPA status |
|---|---|---|
| Details hero + metadata | ✅ | 🟡 minimal, no gallery |
| Tabs Overview/Updates/Events/Resources + gating | ✅ | ❌ |
| Goals with status/progress/closed | ✅ | 🟡 flat chips only |
| Join → availability → documents → confirm → pending/waitlist | ✅ | ❌ instant join only |
| Withdraw with reason | ✅ | 🟡 bare leave, no reason/statuses |
| Meeting status card | ✅ | ❌ |
| Required qualifications display + upload-on-join | ✅ | ❌ (qualification API actions exist; no UI in join flow) |
| Joined volunteers list | ✅ | ❌ |
| Ratings (rate/edit within 14d) | ✅ | ❌ |
| Cancelled/completed-early/waiting-list/full/ended states + banners | ✅ | ❌ |
| Donation progress + Donate CTA on any program | ✅ | 🟡 shows target bar only, no donate action |
| Organisation link → org page | ✅ | ❌ no org detail page for volunteers |
| Report organization | ✅ | ❌ |
| Share (LinkedIn tracked link + system share) | ✅ | ❌ |
| Invite links/QR + auto-approve + challenge proof | ✅ | ❌ |

### Flow 6 — Donations
Donate to a program (donation programs + volunteer programs accepting
donations) or to iVoluntia. Presets ₦500–₦20,000 (tapping fills amount box),
custom amount min **₦100**, optional message, payment method (Paystack /
bank transfer / Flutterwave / Interswitch — mocked v1). Flow: Continue →
"redirecting to provider" interstitial → success modal (Close / View my
donations) or failure modal (Close / Try again). Real flow: API returns
`checkoutUrl` → in-app browser → verify on return. Donors on donation programs
see Updates/Resources + get update pushes. Donations appear as Activity rows;
receipt view + share.

SPA: no volunteer donation UI at all (only org/admin donation *tables* for the
portal side). `Donation/donate` endpoint exists in `api-config` but unused.

| Piece | Mobile | SPA status |
|---|---|---|
| Donate screen (amount presets, message, method) | ✅ mocked | ❌ |
| Payment redirect + verify | ✅ mocked flow | ❌ |
| Success/failure modals | ✅ | ❌ |
| My donations (activity rows) + receipt | ✅ | ❌ |
| Donor access to updates/resources | ✅ | ❌ (tied to tabs) |

### Flow 7 — Notifications
List grouped Today / Yesterday / Last week / Earlier; per-type icon; unread
green dot; ⋮/long-press menu (mark read/unread, delete); header menu (mark all
read, delete read); details screen with per-type primary action (View badge →
badge-earned popup w/ Share Achievements, View program, Read update, Rate
program, View certificate); badge-earned popup also from My Impact; opening
marks read. Push via `expo-notifications` (dev build needed).

SPA: `app/notifications/page.tsx` is a **stub** ("UI to be built"). Only
`Notifications/compose` endpoint exists (org→volunteer broadcast, not the
volunteer inbox).

| Piece | Mobile | SPA status |
|---|---|---|
| Notifications list + grouping + unread | ✅ | ❌ stub |
| Details + deep-link actions | ✅ | ❌ |
| Badge-earned popup + share | ✅ | ❌ |
| Mark read/unread/delete/all | ✅ | ❌ |
| Push tokens | ✅ (expo) | ❌ web push not built |

### Flow 8 — Activity
Two tabs: **Active** (approved programs ongoing/upcoming + donations to running
programs) and **History** (completed, left, cancelled + all donations incl.
iVoluntia). Header stats: Total Programs, Total Donations. Activity details by
status: ongoing/upcoming (role, date/time, location, hours offered, meeting
card, About, Directions & Preparations sheet — address + Open in Maps +
checklist, Chat with Organizers → WhatsApp/email/call sheet, Withdraw); left →
**Join again** (new reviewed request); completed (Your Impact, Your Rating,
Download Certificate, Rate/Edit Rating); cancelled (reason); donation
(amount, date, recipient, method label, message, View Impact Report = program
Updates, Download receipt). Log volunteering done elsewhere (self-reported,
D33).

SPA `activity/page.tsx`: **100% hardcoded mock data**, type filter dropdown,
stats cards — no API, no details pages, no actions.

| Piece | Mobile | SPA status |
|---|---|---|
| Active/History lists + totals | ✅ API-shaped | ❌ mock data |
| Activity details per status | ✅ | ❌ |
| Directions & preparations sheet | ✅ | ❌ |
| Contact organizers (WhatsApp/email/call) | ✅ | ❌ |
| Join again / Withdraw / Rate / Certificate / Receipt | ✅ | ❌ |
| Self-reported activity log + delete | ✅ | ❌ |

### Flow 9 — More, profile & settings
More menu groups: Profile & Identity → Edit profile; My Programs (chips All ·
Joined · Waiting list · Under review · Favourites · Not approved, with counts —
replaces separate Favourites, D10/D18); Impact & Achievements; Preferences;
Security & Privacy; Support & Legal; Log out; Program Alerts (D33); Invite an
organization (D33); My Volunteer Profile (D33); Qualifications (D8).
- Profile: avatar, completeness, personal info, skills/interests.
- Edit profile: full name (first word = first name), **email read-only**,
  cascading location, photo, bio, skills/interests chips.
- Preferences: theme (system/light/dark — applied instantly, D32), email/push/
  SMS toggles, content preferences `showDonationPrograms`/`showVolunteerPrograms`
  (filter Home feed, min one on), `matchNotifications`, `locationPreference`,
  language (not v1). Saves instantly.
- Security: change password (errors `wrong_password`/`weak_password`, revokes
  other sessions), 2FA toggle, privacy (`profileVisibility:
  public|volunteers|private`, `showJoinedPrograms`, `shareActivityProgress`,
  `allowInvites`), Download My Data (email link ≤48h), Delete Account (confirm →
  sign out).
- Qualifications: list + add (type from lookup, "Other" needs title, file upload
  per `upload-rules` mime/size) + delete; files uploaded at join are saved.
- Support: FAQs (search + accordion, admin-managed), Contact Support, Report a
  Problem (category + description), Terms/Privacy/Guidelines rendered from API,
  legal docs with "last updated".

SPA: `profile/page.tsx` has tabs (Profile info / My History — **hardcoded** /
Skills — local state only, not persisted / Account Settings — local toggles,
not persisted). `settings/page.tsx` is a **stub**. Nav has Favourites (real),
Achievements (empty-state only), Notifications (stub), Settings (stub).
**No**: My Programs multi-filter, edit-profile page wired to API (a
`/profile/edit` link exists but check route), qualifications UI, preferences/
privacy persistence, change password, 2FA flow, data export, delete account,
support/FAQ/legal pages (`legal-support` exists — check content), program
alerts, invite-organization, volunteer profile, dark mode toggle.

### Flow 10 — Impact & certificates
My Impact tabs: **Achievement** (impact totals: programs, donations, hours,
certificates, badges count, per-metric totals; badges grid earned/locked with
progress) · **Certification** (certificate list) · **Activity** (impact history
per program/donation). Certificate: preview/download PDF/share; badge earned
popup → Share Achievements (LinkedIn sheet). Public share pages need OG tags.

SPA `achievements/page.tsx`: static "No achievements yet" empty state only.
No certificates, no badges, no impact.

### Global / cross-cutting (D30–D33)
- **Offline**: strip "You're offline. Showing saved information." under header;
  cached data stays; actions fail fast with "You're offline"; auto-reload on
  reconnect. → Web: `navigator.onLine`/online-offline events + same UX.
- **Session expired**: refresh once, then sign out → Login shows "Your session
  has expired". SPA has `SessionExpiredModal` + `tokenRefresh` action — verify
  the distinct `session_expired` code handling.
- **Dark mode** (D31/D32): full client-side theme, `theme` preference.
  SPA has `.dark` CSS vars but no toggle found → ❌.
- **Sharing (D19)**: `POST /share-links` tracked `ref` tokens; public pages
  `/programs/{id}`, `/badges/{shareId}`, `/certificates/{shareId}`,
  `/organizations/{id}/impact`, `/volunteers/{id}` with OG tags + "Open in app".
  → SPA ❌ all public share pages missing.
- **Growth (D33)**: program alerts, org suggestions, self-reported hours,
  volunteer public profile, iVoluntia challenges + photo proof, invitation
  links/QR + auto-approve, program matching notifications, 100 invites/org/day.
  → SPA ❌ entirely.

---

## 3. Organisation admin side (SPA `org/`)

Mobile is volunteer-only, but `WEB_PORTAL.md` defines the org/admin scope.
SPA current state:

| Area | SPA status | Mobile/doc requirement |
|---|---|---|
| Org dashboard | ✅ `org/dashboard` | stats, notifications for admins (D28) |
| Programs list / create / edit / detail | 🟡 exists | Needs: kind (volunteer/donation), 1–5 ordered photos, schedule, structured location, interests+skills, directions/preparations, goals (simple vs measurable + impact metric), required qualifications, requiresMeeting, maxVolunteers, acceptsDonations+goal, draft/publish, start-now, complete (reason, unmet→closed), cancel (reason) |
| Join-request review / waiting list | ❌ stub (`org/volunteers`) | Per-request review: profile, hours offered, documents, meeting status, approve/decline, limit enforcement, "Invited" marker, earlier-participation history |
| Meetings scheduling (Google Calendar, offer times, links, missed) | ❌ | D9/D21 |
| Updates/events/resources management + pinning | ❌ stubs (`broadcast`, `events`) | D11/D12: updates (1 image+1 link, pin ≤3, pin-until), events (no RSVP, reminders), resources |
| Attendance + contributions + goal achievement + Top Volunteer | ❌ | D20 |
| Impact corrections w/ reason, audit, 30-day review rule | ❌ | D21 |
| Ratings read-only + per-cause | ❌ stub (`reviews`) | D15 |
| Invite links/QR + volunteer search/invite + matching report | ❌ | D33 |
| Donations list/totals/export | ❌ stub | D24 |
| Sharing programs + rating/impact card + stats | ❌ | D19 |
| Boosts (Release 2) | ❌ | D23 — defer |
| Org profile (logo, type, since, causes, achievements, contact) | 🟡 `org/settings` (967 lines, locations + qualification types) | §2.1 of WEB_PORTAL |

## 4. iVoluntia super admin (SPA `admin/`)

| Area | SPA status |
|---|---|
| Dashboard | 🟡 (contains stub text) |
| Programs / Organizations / Users / Roles / Donations / Broadcast / Reviews / Help / Settings | 🟡 pages exist, mostly list UIs — verify each against WEB_PORTAL §3 |
| Volunteers | ❌ stub |
| Analytics | ❌ stub |
| Missing entirely: lookups mgmt (qualification types, upload rules, impact metrics), badge catalogue, boosts mgmt, impact-correction review queue, report queue, help content (FAQ/legal), support inbox, data requests/deletions, org verification/suspension, challenges + proof review, org-suggestion inbox, program-alerts demand report | ❌ |

---

## 5. Backend/API gaps (contract the SPA must consume)

The mobile `src/services/*` mocks define the target API (`docs/API_NOTES.md`).
The SPA currently calls a **different, older endpoint style**
(`Programs/get-programs`, `Programs/join-program`, `FavoritePrograms/*`,
`Onboarding/*`, `Otp/*`, `Auth/*` — mixed versioned/non-versioned,
`api-config.ts`). Before parity work, decide: adopt the API_NOTES contract
(`/api/programs`, `/api/me/*`, `/api/me/activity`, etc.) or map the old endpoints.
Notable mismatches:

- SPA join = instant (`Programs/join-program`); target = reviewed request with
  `availability` + `qualificationIds` → `myParticipation.status`.
- SPA favourites = `FavoritePrograms/*`; target = `PUT/DELETE /api/me/favourites/{id}`.
- No SPA endpoints for: activity, impact, badges, certificates, notifications
  inbox, donations, meetings, program content (updates/events/resources),
  ratings, qualifications (profile), preferences/privacy, support/legal/FAQ,
  share-links, program alerts, org suggestions, external activities,
  volunteer profile, challenges/proofs, invite links/invitations.
- Error contract: RFC 7807 + `code` (`session_expired`, `already_joined`,
  `program_full`, `not_participant`, `rating_locked`, …) — SPA `handleError`
  only surfaces `message`, must branch on `code`.
- Auth: SPA uses HTTP-only cookie JWT + `refresh-token`; mobile uses bearer +
  `AuthTokens`. Align refresh + `session_expired` semantics.

---

## 6. Prioritised implementation checklist (web)

**P0 — core volunteer loop**
1. Fix `--primary` to `#0E68DC` + align text/surface/border tokens; Inter font;
   wire dark-mode toggle (`system|light|dark`) to `.dark` vars.
2. Program details rebuild: gallery, tabs (Overview/Updates/Events/Resources),
   gating, goals status, all participation states, meeting card, ratings,
   withdraw reasons, joined-volunteers, org link, report, share.
3. Join flow: availability → documents → confirm → pending/waitlist; cancel
   request; join-again.
4. My Programs screen (all/joined/waitlist/pending/favourites/rejected + counts)
   — replaces/merges Favourites.
5. Activity tab: real `GET /me/activity` + details pages + receipt.
6. Notifications inbox (list/grouping/actions/deep links) + unread bell.
7. Donations flow + my-donations rows + receipt.

**P1 — account & content**
8. Edit profile (email read-only, cascading location), qualifications manager,
   preferences + privacy persistence, change password, 2FA, download-my-data,
   delete account.
9. Impact page (achievement/certification/activity), certificates viewer,
   badges grid + badge-earned modal.
10. Support: FAQ, contact, report-problem, legal docs from API.
11. Self-reported activity, program alerts, invite-organization, volunteer
    profile + share.

**P2 — org portal parity**
12. Program form v2 (all fields above) + lifecycle actions (publish, start
    now, complete/cancel with reasons).
13. Request review + waiting list + meetings + invite links/QR + volunteer
    invites.
14. Updates/events/resources + pinning; attendance/contributions/Top Volunteer;
    ratings view; donations list; org profile fields.

**P3 — admin + growth**
15. Admin queues (reports, corrections >30d, proofs, suggestions, support
    inbox, data requests), lookups/badge catalogue, challenges.
16. Public share pages + OG tags + `ref` tracking; web push; boosts (R2).

**Cross-cutting**: consistent skeleton/empty/error/offline states; URL-synced
filters (already done on Home — extend); toast + modal patterns; idempotent
mutations for retry safety.
