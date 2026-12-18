# Web implementation guide — volunteer app parity

**Purpose:** the working to-do list for bringing `trustesse-ivoluntia-spa` to
parity with the mobile app. Each feature below is self-contained: what to
build, the exact behaviour to replicate, the UI pattern, the data/API
contract, and acceptance criteria. Implement top to bottom; add new feature
sections as we scope them.

**Companion docs:** `MOBILE_TO_WEB_PARITY.md` (full gap analysis),
`SCREENS.md` (mobile screen inventory + decisions D1–D33),
`API_NOTES.md` (target API contract), `WEB_PORTAL.md` (org/admin scope),
`DESIGN_TOKENS.md` (exact colours/spacing/typography).

**Scope rule:** this guide covers the **volunteer-facing** app
(`src/app/(volunteer)/**`). We do **not** redesign or rebuild existing headers
— page headers stay as they are. The only chrome-level change is the
**filter chip bar** pattern (see §0), which becomes the shared pattern used
wherever filters appear in the app.

---

## 0. Shared patterns (build once, reuse everywhere)

These components/patterns are used by multiple features below. Build them
first.

### 0.1 Filter chip bar (app-wide pattern)
Replicates `src/features/home/FilterBar.tsx` + `filters.ts`. Used on Home now;
reuse wherever a filterable list appears.

- A **horizontally scrollable row** of chips (`overflow-x-auto`, hide
  scrollbar). It must scroll when chips overflow — never wrap or shrink.
- Chips: leading icon + label; **active** = primary blue (`#0E68DC`) fill/tint
  + shows the selected value; inactive = neutral outline.
- Multi-select chips show a count: `Interest (2)`; single-value chips show the
  value (e.g. the chosen location name, or the date label).
- Tapping a chip opens its sheet (0.2). Only one sheet open at a time.
- Option lists load **lazily** — only when their sheet is first opened.

### 0.2 Filter sheet — responsive container
Replicates `OptionFilterSheet.tsx` / `DateFilterSheet.tsx`.

- **Mobile / narrow screens:** bottom sheet (slide up, drag handle, ~90% max
  height). The SPA already has `src/components/ui/sheet.tsx` — use it.
- **Tablet / desktop (≥ `md` breakpoint):** centred modal card (max-width
  ~28–32rem, rounded, overlay). Same content, same footer.
- Shared content rules (exact mobile behaviour):
  - Title = filter name; footer = **Clear** (outline; resets draft to empty)
    + **Apply** (primary; label **"Apply (n)"** for multi-select with n
    chosen). Apply closes; Clear does not.
  - Selections live in a **draft** — closing without Apply discards them.
    Draft resets to current values each time the sheet opens.
  - Search input only when **options > 8**, filters by label
    (case-insensitive substring).
  - States: loading → "Loading…"; error → error message + **Try again**
    (refetch); filtered-empty → "Nothing found".
  - Multi-select rows = checkboxes; single-select rows = label + check icon
    when selected (radio semantics).

### 0.3 Date filter sheet
Replicates `DateFilterSheet.tsx` (Figma 3568:8006 + calendar 2913:1083).

- Radio list: **Any date · Today · Tomorrow · This week · This month ·
  Choose dates…**
- "Choose dates…" reveals an inline **range calendar** (min date = today).
  Two taps pick start then end; tapping after both starts a new range.
- Helper text under the calendar:
  - nothing picked → "Tap a start date"
  - start only → "Tap an end date (or Apply for a single day)"
  - both → "Tap a date to start a new range"
- **Apply disabled** for custom until a start date is chosen; a single day
  (start = end) is valid.
- Clear resets draft to "Any date" (does not close).

### 0.4 Program card
Replicates `src/components/ProgramCard.tsx` as used on Home/My Programs.
Needed for Features 1, 3 (My Programs), and anywhere programs are listed.

- Cover image with **swipeable gallery + dot indicators** (D22): 1–5
  `images[]` (first = cover); swipe (touch/drag) or arrows on desktop; dots
  show position. On web: horizontal scroll-snap carousel or a lightbox
  gallery — pick one and reuse.
- Content: title, organisation name (links to org page later), date range,
  location, rating, participants/donors count, favourite heart (top corner).
- **Rating rule (D15):** show `★ {average}` only when `ratingsCount ≥ 3`;
  otherwise show **"New"**.
- **Count:** `donorsCount` + "donors" on donation programs; otherwise
  participants count + "joined"/"volunteers" wording per status.
- **Status badges** (from `myParticipation`): Joined (approved), Under review
  (pending), Waiting list (pending on a not-yet-started program), Not
  approved (rejected), Promoted (`isPromoted`, dormant until Release 2).
- **"N new"** unread-updates badge when `unreadUpdatesCount > 0`.
- Tapping the card opens program details; heart toggles favourite
  (optimistic + rollback).

### 0.5 Filter state type & date semantics
```ts
type HomeFilters = {
  date: 'any' | 'today' | 'tomorrow' | 'this_week' | 'this_month'
      | { from: string; to: string };        // ISO dates, inclusive
  location?: string;                          // state or city name
  interestIds: string[];
  organizationIds: string[];
};
```
- `activeFilterCount` = (date ≠ any) + location? + interestIds.length>0 +
  organizationIds.length>0.
- Date presets → ranges (`dateRangeFor` in `src/services/programs.ts`), all
  computed client-side against today:
  - today → [today, tomorrow)
  - tomorrow → [tomorrow, day after)
  - this_week → [today, through Sunday] (`7 - dayOfWeek + 1` days)
  - this_month → [today, 1st of next month)
  - custom `{from,to}` → [from 00:00, to+1day 00:00) — **inclusive both ends**
- **Overlap rule:** a program matches when `[startDate, endDate]` **intersects**
  the range — not only when it starts inside.
- Search matches title + organisation name + city + state (case-insensitive).
- Location matches `state` OR `city` equality.
- Interest matches if **any** program interest id ∈ `interestIds`.
- Foundation matches if program's organisation id ∈ `organizationIds`.
- Feed excludes cancelled programs unless the user is involved; content
  preferences (`showDonationPrograms`/`showVolunteerPrograms`) filter by
  `kind`; sort = promoted first (dormant) → non-completed by soonest
  `startDate` → completed last.

### 0.6 Global states (apply to every data screen)
Skeleton loaders while pending · empty state (icon + title + hint + optional
CTA) · error + **Try again** · offline notice · "Couldn't load more. Retry"
on pagination failure. The SPA has `LoadingSpinner`, `ErrorState`,
`skeleton.tsx` — standardise them into one `QueryState`-like wrapper.

---

## Feature 1 — Home feed: search, filters, cards, ordering, empty states

**Target:** `src/app/(volunteer)/home/page.tsx` (+ rework
`components/volunteer/SearchBar.tsx` into the chip bar + sheets).
**Status:** 🟡 partial — search + basic filters exist; needs the mobile
pattern and the card/ordering/badge work.

**Do NOT touch the page header** (greeting/actions stay as-is). The search
box stays functionally but adopts the mobile behaviour: submit via Enter or a
"Search" action; **clearing the box resets results immediately**; the query
is part of the results row ("N programs for "{q}"").

### Build
1. **Filter chip bar** per §0.1 under the search area.
2. **Three sheets** per §0.2/0.3: Date (presets + custom range), Location
   (single-select; options = states/cities that have programs, most programs
   first), Interest (multi; interests lookup), Foundation (multi;
   organisations `?minimal=true`).
3. **Program cards** per §0.4 (gallery, rating rule, counts, badges, heart).
4. **Results row** when search/filters active: left `"{total} programs"`
   (+ `for "{query}"`), right **"Clear all"** (resets search + filters, page 1).
5. **Feed ordering** per §0.5 (server-side; keep client safety-net only for
   params the API ignores).
6. **Empty states:**
   - filtered → "No programs match" / "Try a different search or remove some
     filters." + Clear all + suggestions card
   - unfiltered → "No programs yet" / "New volunteering opportunities will
     appear here." + suggestions card
   - end of list → "You've seen all programs" + suggestions card
7. **Suggestions card** (D33): "Not finding what you're looking for?" —
   primary-tint card, bell icon, copy "Get notified when a matching program
   opens, or invite an organisation you know to post on iVoluntia.", buttons
   **Notify me** (→ program-alerts create prefilled with current location) and
   **Invite an NGO** (→ suggest-organisation). Stub routes OK until those
   features land.
8. Keep filters + search **in the URL** (existing behaviour — extend keys:
   `date`, `location`, `interest`, `foundation` multi-values, `page`).

### API
`GET /api/programs?page=&pageSize=&search=&from=&to=&state=&interestIds=&organizationIds=`
(`docs/API_NOTES.md` §5). Response must include per-user fields
(`isFavourite`, `myParticipation`, `unreadUpdatesCount`) and `isPromoted`,
`donorsCount`/`participantsCount`, `averageRating`/`ratingsCount`,
`images[]`.
**Decision needed:** extend the existing `Programs/get-programs` endpoint or
switch to `/api/programs`. Current SPA sends `dateRange=start,end`; target
sends `from`/`to` ISO datetimes.

### Acceptance criteria
- [ ] Chip bar scrolls on overflow; active chips blue with values; counts on multi.
- [ ] All sheets match §0.2/0.3 exactly (draft-until-Apply, Clear, Apply (n),
      search >8, loading/error/empty).
- [ ] Cards: gallery dots, rating rule, badges, "N new", heart optimistic.
- [ ] Results row + Clear all; correct empty states + suggestions card.
- [ ] Server-side filtering for every param; sort order correct.
- [ ] URL-synced filters; skeletons; error+retry; lazy option loading.

---

## Feature 2 — My Programs
**Target:** new route e.g. `src/app/(volunteer)/my-programs/page.tsx`; link
from the volunteer nav (replaces/merges Favourites — favourites become a chip).
**Replicates:** `app/(app)/my-programs.tsx`.

- Horizontally scrollable chip row (same chip pattern as §0.1):
  **All · Joined · Waiting list · Under review · Favourites · Not approved**,
  each with a count from the response (`counts` per filter).
- Program cards per §0.4 with `showParticipationDate` ("Joined on …" /
  "Requested on …").
- Per-filter empty states (exact copy in mobile `FILTERS` array — port it):
  e.g. Joined → "Not joined yet" / "Once an organizer approves your request,
  the program shows up here."; each has a **Browse programs** CTA → `/home`.
- Infinite scroll / pagination; skeletons; error+retry; pull-refresh
  equivalent.

### API
`GET /api/me/programs?filter=all|approved|waitlist|pending|favourite|rejected&page=&pageSize=`
→ page + `counts` per filter.
**SPA gap:** only favourites exist (`FavoritePrograms/*`); need the full
`my-programs` endpoint.

---

## Feature 3 — Program details (full)
**Target:** rework `src/app/(volunteer)/home/programs/[id]/page.tsx` (or move
to a top-level `programs/[id]` route; keep URL stable for links).
**Replicates:** `app/(app)/programs/[id]/{index,join,withdraw,volunteers,rate}.tsx`
+ `src/features/programs/*`.

### 3.1 Layout & header actions
- Header: back + "Program Details" + actions **share icon** (opens share
  sheet) and **favourite heart**.
- Hero: gallery per §0.4 (full-width, dots), then ClosureBanner, invite
  banner, challenge card, rejection banner (see states below).
- **Tabs:** Overview · Updates (badge = `unreadUpdatesCount`) · Events ·
  Resources. **Donation programs have no Events tab** (D26).
  `?tab=` query param opens a tab directly (used by notification deep links).

### 3.2 Overview tab (visible to everyone)
- Description first, then: goals list with status icons
  (○ not started · ◐ in progress + progress bar when measurable · ✅ achieved
  + date · ⊘ closed greyed, "X of Y achieved"), donation progress
  (`DonationProgress`), "What you'll need" (required qualifications), skills,
  meeting card, directions/preparations.
- "Joined on …" / "Requested on … · under review" line under the hero.
- Joined volunteers avatars row → volunteers page.

### 3.3 Updates / Events / Resources tabs — gated
- Visible only when participation is `approved`/`completed`, **or** the
  program is a donation program and the user has donated (D26). Others see
  "For participants only" / "Make a donation to see updates…".
- **Updates:** pinned first (max 3 pins server-side), title + body + at most
  one image + one link, `isRead` state; opening the tab marks all read
  (`POST .../updates/read`) and clears `unreadUpdatesCount`.
- **Events:** no RSVP. Upcoming (next highlighted) / Past lists; Join online
  (`joinUrl`) or Directions (`address`). Past meetings on the meeting card
  show "Meeting held on … · waiting for the organizer's decision".
- **Resources:** files (open/download) and links, newest first.

### 3.4 Participation states & bottom CTA (pinned footer)
`ParticipationFooter` logic — replicate exactly:
- Not joined, program open & not full → **Join Now** / **Join waiting list**
  (before start date; D14) → opens join flow.
- `pending` before start → "Waiting list · under review" + **Cancel
  request**; `pending` after start → "Under review" + **Cancel request**.
- `approved` → "You're a participant" + **Leave** (withdraw flow) +
  **Donate** when `acceptsDonations`.
- `rejected` → error banner "Your last request wasn't approved. You can send
  a new request." + Join again.
- `completed` → **Program ended** (disabled).
- `cancelled` → cancelled banner with reason.
- Full (`maxVolunteers` reached, approved count) → disabled **"Program
  full"**.
- ClosureBanner variants: "Completed early 🎉" / "This program ended early on
  {date} — {reason}" / "Cancelled on {date} — {reason}".
- Invite param: `?invite={code}` shows success banner "{Org} invited you …
  approved straight away" (auto-approve still requires required docs +
  availability); challenges (`isChallenge`) show challenge explainer card.

### 3.5 Join flow (`/programs/[id]/join`)
Multi-step on one screen (mobile: single scroll + footer Continue):
1. **Availability (always, except challenges):** hours number + period
   selector day/week/month/year (default week). Validation: hours ≥ 1 and ≤
   hours in the period (24/168/744/8760); error text under field.
2. **Documents (only if `requiredQualifications` non-empty):** one picker per
   required type; each shows saved qualifications of that type (newest
   default-selected) + upload new (respect `upload-rules`: mime types + max
   size; "Other" type requires a title). Uploads are saved to the profile.
   Footer button reads **"Add N more documents"** until all satisfied.
3. **Confirm dialog** (Join confirm): summary → Confirm/Cancel.
4. Result dialogs: **Request pending** ("Got it") / **Waiting list** /
   **Already joined** (Close / View My Participation) / instant **approved**
   for challenges & valid invites.
- Errors: `already_joined` → already-joined dialog; `program_full`,
  `program_ended`, `qualifications_missing`, `availability_required` →
  inline/toast messages.

### 3.6 Withdraw flow
`/programs/[id]/withdraw`: reason radio —
`schedule_conflict | personal | location | found_other | other`
(`details` required for `other`) → confirm-leaving dialog → success dialog
("Ok"; rating comes later via Activity). Also used to **cancel a pending
request / leave the waiting list** (from details footer: confirm dialog
"Leave Waiting List?" / "Cancel Request?").

### 3.7 Joined volunteers
`/programs/[id]/volunteers`: searchable list of approved volunteers
(name, avatar, location); respects privacy settings.

### 3.8 Rate program
`/programs/[id]/rate`: 5 stars + optional private comment; Submit / Skip for
now. Only for `completed` participations; editable within 14 days ("Edit
Rating"); keeps original `createdAt`.

### 3.9 Share
Share icon → share sheet: **Share on LinkedIn** (tracked link via
`POST /api/share-links`, `channel: linkedin`) + **More options** (system
share). Message differs by participation state (see mobile `shareMessage`).

### API
`GET /api/programs/{id}` (full program incl. `myParticipation`,
`unreadUpdatesCount`, `images`, `goals`, `closure`, `isChallenge`,
`requiredQualifications`, `requiresMeeting`, `maxVolunteers`,
`donationRaised`, `isPromoted`) · content endpoints §8 of API_NOTES ·
`POST /api/programs/{id}/participations` ·
`POST /api/participations/{id}/withdraw` ·
`GET /api/programs/{id}/volunteers` ·
`GET|PUT /api/programs/{id}/my-rating` · share-links §12.

### Acceptance criteria
- [ ] All four tabs + gating + unread badge + `?tab=` deep link.
- [ ] Every participation state renders the correct CTA/banner.
- [ ] Join flow: availability validation, doc pickers w/ upload rules,
      confirm + result dialogs, invite/challenge paths.
- [ ] Withdraw reasons + cancel-request variant.
- [ ] Rate screen + 14-day edit rule.
- [ ] Share sheet (LinkedIn tracked + native).

---

## Feature 4 — Donations
**Target:** new route `src/app/(volunteer)/donate/page.tsx`
(`?programId=` optional → donate to iVoluntia). Entry points: program details
Donate CTA, Home header Donate (header untouched — add the button only if a
slot exists; otherwise wire from program pages first).
**Replicates:** `app/(app)/donate.tsx`.

- Recipient banner: program → org banner (title + org logo); none → iVoluntia
  logo + "Your donation keeps iVoluntia running".
- **Choose Amount:** preset tags ₦500 / 1,000 / 2,000 / 5,000 / 10,000 /
  20,000 — tapping fills the amount box (editable); custom amount digits
  only, min **₦100** (inline error "The minimum is ₦100.").
- **Message** (optional, max 300): "Leave a message for {recipient}
  (Optional)".
- **Payment method** radio: Paystack · Bank Transfer · Flutterwave ·
  Interswitch.
- Footer **Continue · ₦{amount}** disabled until valid amount + method.
- On submit: **"You're almost there!"** interstitial ("We're redirecting you
  to {provider} to complete your donation.") → real flow opens `checkoutUrl`
  (redirect/new tab) then verify; mock until payments integrate (D5).
- Result dialog: success → **"Donation Successful"** "Thank you for
  supporting {recipient}." [Close / View my donations → Activity];
  failure/cancel → **"Payment Not Completed"** "Your payment didn't go
  through and you haven't been charged. You can try again."
  [Close / Try again].
- Ended/cancelled/`acceptsDonations=false` programs → "Donations closed".
- Donations appear in Activity (Feature 6) with receipt.

### API
`POST /api/donations { programId?, amount: Money, message?, paymentMethod }`
→ `{ donationId, checkoutUrl, reference }` ·
`GET /api/donations/{reference}/verify` ·
`GET /api/me/donations/{id}/receipt`.

---

## Feature 5 — Notifications
**Target:** replace stub `src/app/notifications/page.tsx` + detail route
`notifications/[id]`; bell unread dot wherever it appears.
**Replicates:** `app/(app)/notifications/{index,[id]}.tsx`,
`src/features/notifications/*`.

### List
- Grouped **Today / Yesterday / Last week / Earlier**; each row: type icon
  (blue per type), title, body snippet, time, unread indicator.
- Row ⋮ menu + right-click/long-press equivalent → **Mark as read / Mark as
  unread / Delete**. Header ⋮ → **Mark all as read / Delete read**.
- Opening a notification marks it read and navigates via its `link`
  (e.g. `/programs/{id}?tab=updates`, `/certificates/{id}`).

### Details
- Icon (medal for badge type), title, time, full message.
- **Primary action per type** (`actionLabel`): View badge → badge-earned
  dialog; View program; Read update; Rate program; View certificate; etc.
- "Marked as read" indicator; **Delete Notification** button.

### Badge-earned dialog
Shown when a `badge` notification is opened (and from Impact): badge artwork,
name, description, **Share Achievements** → share sheet (LinkedIn).

### API
`GET /api/me/notifications` (paged) · `GET .../unread-count` ·
`GET .../{id}` · `POST .../{id}/read` `/unread` · `POST .../read-all` ·
`DELETE .../{id}` · `DELETE ...?read=true` · push-token registration later.

---

## Feature 6 — Activity
**Target:** rework `src/app/(volunteer)/activity/page.tsx` (currently mock
data) + new `activity/[id]` detail + `activity/[id]/receipt` +
`activity/log` (self-reported). Nav label stays "Activity".
**Replicates:** `app/(app)/(tabs)/activity.tsx`,
`app/(app)/activity/[id]/{index,receipt}.tsx`, `app/(app)/activity/log.tsx`.

### List
- Segmented tabs **Active | History**.
- Header stats: **Total Programs** (ongoing+upcoming+completed) and
  **Total Donations** (all successful).
- Active = approved programs running/upcoming + donations to running
  programs; History = completed, left, cancelled + all donations (incl.
  iVoluntia). Never: pending/rejected/waiting-list/cancelled-before-approval,
  failed/pending donations.
- Card per `ActivityItem`: kind icon, summary line, date; statuses
  ongoing/upcoming/completed/left/cancelled/donated/self_reported.

### Activity details (`/activity/[id]`)
By status:
- **ongoing/upcoming:** role, date & time, location, hours offered
  ("6 hours a week"), meeting card, About, **Directions & Preparations**
  sheet (address + Open in Maps + directions + checklist), **Chat with
  Organizers** sheet (WhatsApp `wa.me` / email / call — D6), **Withdraw from
  program**, View program.
- **left:** "Join again" (new reviewed request while program open & not
  full) + View program.
- **completed:** Your Impact (hours, events attended, Top Volunteer), Your
  Rating, **Download Certificate**, **Rate Experience** / Edit Rating.
- **cancelled:** organizer's reason.
- **donation:** amount, date, recipient, payment method label
  (`paidWith`, e.g. "Card (•••• 1234)"), message, **View Impact Report**
  (= program Updates tab), **Download receipt**.
- **self_reported:** title, org, date, hours, cause; delete button.

### Receipt (`/activity/[id]/receipt`)
Receipt card drawn in-app (donation amount, date, recipient, method,
reference) + Share; PDF download when API provides `receiptUrl`.

### Log volunteering (D33)
Form: title, organization name, date, hours (0.5–24), cause (optional),
description → listed in History as "Self-reported"; deletable; never counts
toward verified hours/certificates/badges.

### API
`GET /api/me/activity?tab=active|history&page=&pageSize=` (+`totals`) ·
`GET /api/me/activity/{id}` · `GET /api/me/donations/{id}/receipt` ·
`POST|DELETE /api/me/external-activities`.

---

## Feature 7 — More menu, profile & settings
**Target:** rework `src/app/(volunteer)/{profile,settings,favourites}` +
nav; new routes for my-programs (F2), qualifications, preferences, security,
support/legal, program alerts, suggest-organization, volunteer profile.
**Replicates:** `app/(app)/(tabs)/more.tsx`, `profile/*`, `settings/*`,
`support/*`, `alerts/*`, `suggest-organization.tsx`, `profile/volunteer.tsx`,
`qualifications/*`.

### 7.1 More menu
Grouped sections (icons + rows):
- **Profile and Account:** Profile & Identity · My Programs · Qualifications
- **Impact:** Impact & Achievements · My Volunteer Profile
- **Community:** Program Alerts · Invite an Organization
- **Preference:** Preferences
- **Security:** Security & Privacy
- **Help & Legal:** Support & Legal
- Red **Log Out** → confirm dialog ("Log Out?" / Cancel / Log Out).

### 7.2 Profile & identity (`/profile`)
Avatar, completeness, personal info (name, email read-only, phone,
location), bio, skills & interests chips. → Edit profile.

### 7.3 Edit profile (`/profile/edit`)
Change photo; **Full Name** (first word = first name); **email read-only**
("change via support"); cascading location country→state→city; bio;
skills/interests chip clouds (from lookups). Save → `PUT /api/me/profile`.

### 7.4 Qualifications (`/qualifications`)
List of uploaded items (type, file name, date) with view/replace/delete;
"Add qualification" → type select (lookup; "Other" requires title) + file
upload validated by `GET /api/lookups/upload-rules` (mime + max size).
Files uploaded during join are saved here too.

### 7.5 Preferences (`/settings/preferences`)
Save instantly on change:
- **App theme:** Same as phone / Light / Dark (D32 — applies instantly,
  persisted locally + `theme` in preferences).
- Toggles: email / push / SMS notifications; `matchNotifications`
  ("New programs matching my interests"); `allowInvites` ("Let
  Organizations Invite Me").
- Location preference: nearby / any / remote.
- Content preferences: `showDonationPrograms`, `showVolunteerPrograms` —
  **at least one must stay on** (toggling one off flips logic so the other
  stays enabled); these filter the Home feed.
- Language: not in v1.

### 7.6 Security & privacy (`/settings/security`)
- Change password: current + new + confirm; errors `wrong_password`,
  `weak_password`; revokes other sessions.
- Two-factor authentication toggle (OTP confirm flow — ❓ confirm spec).
- Privacy: `profileVisibility` public / volunteers / private;
  `showJoinedPrograms`; `shareActivityProgress`; `allowInvites`.
- **Download My Data** → `POST /api/me/data-export` (email link ≤48 h).
- **Delete Account** → confirm dialog → `DELETE /api/me` → sign out.

### 7.7 Support & legal (`/support`)
Menu → FAQ (search + accordion, admin-managed via `GET /api/faqs`) ·
Contact Support (subject + message → `POST /api/support/messages`) ·
Report a Problem (category bug/account/payment/program/other + description →
`POST /api/support/problems`) · Terms / Privacy Policy / Community Guidelines
(`GET /api/legal/{slug}` → titled sections + "last updated").

### 7.8 Program alerts (`/alerts`)
List of alerts (state + causes, max 10) + New alert form (state select +
interest multi-select) → `GET|POST|DELETE /api/me/program-alerts`.
Errors: `alert_exists`, `too_many_alerts`.

### 7.9 Invite an organization (`/suggest-organization`)
Form: org name (required), contact name, email or phone (**at least one
required** — `contact_required`), city, note → returns shareable sign-up
`inviteUrl` credited to the volunteer.

### 7.10 My volunteer profile (`/profile/volunteer`)
Public-facing profile: verified experience, self-reported entries (labelled),
badges, skills, causes, verified hours. **Share button only when
`profileVisibility = public`.**

### API
`PATCH /api/me/profile` · `GET|PATCH /api/me/preferences` ·
`GET|PATCH /api/me/privacy` · `POST /api/me/password` ·
`POST /api/me/data-export` · `DELETE /api/me` · qualifications §4 ·
lookups §3 · support/legal §2b of API_NOTES.

---

## Feature 8 — Impact, certificates & badges
**Target:** rework `src/app/(volunteer)/achievements/page.tsx` (currently a
static empty state) → Impact page + certificates + badge dialog.
**Replicates:** `app/(app)/impact.tsx`, `certificates/{index,[id]}`,
`src/features/impact/*`.

### Impact page — tabs
- **Achievement:** impact totals (programs, donations total, hours, badges
  count) + per-metric totals + **badges grid** (earned with date; locked
  greyed with progress `current/target`). Tapping earned badge → badge
  dialog → Share Achievements.
- **Certification:** certificates list (program, issued date, hours).
- **Activity:** impact history — per program: impact record (hours, events
  attended/total, contributions per metric, summary sentence, Top Volunteer
  badge); per donation: amount + program.

### Certificate view (`/certificates/[id]`)
Preview (drawn/rendered certificate), **Download** PDF (`downloadUrl`),
**Share** (share-link → public `/certificates/{shareId}` page with OG tags,
Feature 12).

### API
`GET /api/me/impact` · `GET /api/me/impact/history` · `GET /api/me/badges` ·
`GET /api/me/certificates` · `GET /api/me/certificates/{id}`.

---

## Feature 9 — Growth features (D33) — partially covered above
Program alerts (7.8), invite-organization (7.9), self-reported activity (6),
volunteer profile (7.10), challenges + invitation links — the **program-side**
parts land with Feature 3 (invite banner, challenge card, proof upload on
program page for `isChallenge`: photo + hours + note →
`POST /api/programs/{id}/challenge-proof`).

## Feature 10 — Org portal parity
See `WEB_PORTAL.md` §2 and `MOBILE_TO_WEB_PARITY.md` §3. Major items: program
form v2 (kind, 1–5 photos, schedule, structured location, goals w/ metrics,
required quals, meeting flag, volunteer limit, donations, draft/publish,
start-now, complete/cancel w/ reasons) · request review + waiting list +
meetings (Google Calendar, offer times, missed) · updates/events/resources +
pinning · attendance/contributions/Top Volunteer · impact corrections (reason,
audit, 30-day review) · ratings view · invite links/QR + volunteer search &
invites (100/org/day) · donations list/export · org profile fields · sharing +
boosts (R2).

## Feature 11 — Admin parity
See `WEB_PORTAL.md` §3 / parity doc §4. Queues: org reports, impact-correction
reviews (>30 days), challenge proofs, org suggestions, support inbox,
data requests/deletions; catalogues: lookups (countries/states/cities,
interests, skills, qualification types, upload rules, impact metrics), badge
catalogue, boost packages; challenges CRUD; org verification/suspension.

## Feature 12 — Public share pages + growth plumbing
`WEB_PORTAL.md` §4: `/programs/{id}`, `/badges/{shareId}`,
`/certificates/{shareId}`, `/organizations/{id}/impact`, `/volunteers/{id}` —
OG tags (1200×627 image), "Open in app"/"Get the app" buttons, `?ref=`
tracking → sign-up/join attribution. Later: apple-app-site-association +
assetlinks.json, LinkedIn "Add to profile".

---

## Cross-cutting checklist (every feature)
- [ ] Loading skeleton / empty / error+retry states per §0.6.
- [ ] Offline awareness + session-expired handling (`session_expired` code).
- [ ] URL-synced state where relevant (filters, tabs, pagination).
- [ ] Toasts for actions; confirm dialogs for destructive ones.
- [ ] Idempotent mutations; branch on API error `code`, not just message.
- [ ] `npx tsc --noEmit` + `npx expo lint`-equivalent (`npm run lint`) clean.
