# iVoluntia API notes (draft for the ASP.NET Core API)

**For:** whoever builds the ASP.NET Core API.
**Status:** working notes, collected while building the mobile app. In Stage 4 they become the full specification, `docs/ENDPOINTS.md` (request and response examples, auth per route, entities).
**Sources:**
- Decisions **D1–D20** in `docs/SCREENS.md` §4.
- The planned-endpoint comments at the top of each file in `src/services/`. The mock services behave like the API should.
- The exact JSON shapes the app expects: `src/types/models.ts` and `src/types/api.ts`.

**Related:** `docs/WEB_PORTAL.md` (the organization and super-admin side of each feature).

Status: ✅ decided · ❓ open question. "Me" = the logged-in volunteer.

---

## 0. Conventions

- **JSON:** camelCase. IDs are strings (GUIDs). Dates are ISO-8601 strings. Money is `{ amount, currency: "NGN" }` in whole naira.
- **Auth:** JWT access token + refresh token (`AuthTokens { accessToken, refreshToken, expiresAt }`). Mobile endpoints are volunteer-only unless noted.
- **Pagination:** `?page=&pageSize=` → `{ items, page, pageSize, totalCount, hasNextPage }` (`Paginated<T>`).
- **Errors:** RFC 7807 ProblemDetails, plus a machine-readable `code` and optional `fieldErrors { field: message }`. The app shows the `title`/`detail` text and branches on `code`. Codes used so far are listed per area below.
- **Per-user fields** are resolved for the caller on program responses: `isFavourite`, `myParticipation { id, status, requestedAt, joinedAt?, meeting? }`, `unreadUpdatesCount`.
- **Visibility:** draft programs are never returned to mobile.
- **Expired sessions (D30):** on a 401 the app calls `POST /api/auth/refresh { refreshToken }` once and retries. If refresh fails, the API must answer **401 with `code: "session_expired"`**; the app then signs out and Login shows "Your session has expired". Other 401s (e.g. `invalid_credentials` on Login) don't sign out, so keep the codes distinct. Revoked or suspended accounts can use `session_expired` too, or a 403 `account_suspended` ❓.
- **Offline (D30):** no server code; the app turns a failed `fetch` (no network) into a local `offline` error. Requests that change data are **not queued** offline; they fail with "You're offline" and the user retries. Endpoints should still be **idempotent where possible** (join, favourite, mark read), so a retry after a lost response is safe.

---

## 1. Auth & account
Endpoints: `POST /api/auth/login`, `/register`, `/social` (Google, Apple), `/otp/send`, `/otp/verify`, `/password/forgot`, `/password/reset`, `/logout`; token refresh.
- No account approval after sign-up. Volunteers are `active` once onboarding is complete (D7). `AccountStatus`: `pending_verification | active | suspended`.
- New social-login users go through onboarding.
- OTP codes are **6 digits** (D21).
- Minimum age **13**: validate `dateOfBirth` on the server too (D21).

## 2. Profile & onboarding
`PATCH /api/me` (bio data, location, bio) · `PUT /api/me/interests { ids }` · `PUT /api/me/skills { ids }` · `POST /api/me/avatar` (multipart) · `POST /api/me/onboarding/complete`.
- Each onboarding step saves as it goes.

## 2b. Settings, security, support (D27)
- `PUT /api/me/profile { firstName, lastName, phone?, location?, bio?, interestIds, skillIds }` (Edit Profile; email is not editable here) · avatar via `POST /api/me/avatar`.
- `GET` / `PATCH /api/me/preferences` → `UserPreferences { theme: system | light | dark (D32; replaces darkMode), emailNotifications, pushNotifications, smsNotifications, language, locationPreference: nearby | any | remote, showDonationPrograms, showVolunteerPrograms }`.
  - **The Home feed honours** `showDonationPrograms` / `showVolunteerPrograms` (and, server-side, `locationPreference`: nearby = the user's state ❓ radius).
  - Notification sending honours the email / push / SMS switches.
- `GET` / `PATCH /api/me/privacy` → `PrivacySettings { profileVisibility: public | volunteers | private, twoFactorEnabled, showJoinedPrograms, shareActivityProgress }`.
  - `profileVisibility` and `showJoinedPrograms` decide what other volunteers see (e.g. the joined-volunteers list, shared badge pages).
  - ❓ Turning 2FA on: confirm with an OTP first? Login then asks for an OTP when 2FA is on.
- `POST /api/me/password { currentPassword, newPassword }` → 204. Errors: 400 `wrong_password` · 422 `weak_password`. Revoke other sessions' refresh tokens.
- `POST /api/me/data-export` → 202; email a download link within 48 hours.
- `DELETE /api/me` → 204; revoke tokens; erase personal data; keep what the law requires (donation records) ❓.
- `GET /api/faqs` · `POST /api/support/messages { subject, message }` · `POST /api/support/problems { category: bug | account | payment | program | other, description }` · `GET /api/legal/{terms|privacy|guidelines}` → `{ slug, title, updatedAt, sections[] { heading, body } }`.

## 3. Lookups
- `GET /api/lookups/countries`, `/countries/{code}/states`, `/countries/{code}/states/{state}/cities`
- `GET /api/lookups/interests`, `/skills`
- `GET /api/lookups/qualification-types` (D8), each with `requiresTitle` for "Other"
- `GET /api/lookups/upload-rules` → `{ allowedMimeTypes, allowedLabels, maxSizeBytes }` (D8)
- `GET /api/lookups/impact-metrics` → `{ id, name, unit, icon? }` (D20)

## 4. Qualifications (D8)
`GET /api/me/qualifications` · `POST /api/me/qualifications` (multipart: `typeId`, `title?`, `file`) · `DELETE /api/me/qualifications/{id}`
- Errors: 400 `file_too_large` · 415 `unsupported_file_type` · 400 `title_required`.
- Files uploaded while joining a program are saved to the profile.

## 5. Programs & discovery
- `GET /api/programs?page=&pageSize=&search=&from=&to=&state=&interestIds=&organizationIds=` (Home feed)
  - Active and upcoming first, completed last.
  - **Cancelled programs are excluded unless the caller is involved** (D16).
- `GET /api/programs/{id}`
- `PUT` / `DELETE /api/me/favourites/{programId}`
- `GET /api/organizations?minimal=true` (Foundation filter)

**Program shape (main fields):**
- `kind: volunteer | donation`; `status: upcoming | active | completed | cancelled`, computed from the dates (D14).
- `goals[] { id, title, status: not_started | in_progress | achieved | closed, target?, current?, unit?, metricId?, achievedAt? }` (D11, D16, D20).
- `acceptsDonations`, `donationGoal?`, `donationRaised?` (D11).
- `requiredQualifications[]` (D8), `requiresMeeting` (D9), `maxVolunteers?` (D17), `participantsCount` (approved only).
- `averageRating?`, `ratingsCount` (D15); `closure? { kind: goals_achieved | ended_early | cancelled, reason?, at }` (D16).
- `coverImageUrl` (first photo) and `images[]` (1–5 highlight photos, ordered) (D22).
- `donorsCount` (people with a successful donation) and per-user `hasDonated` (D26). Donation programs show donors instead of `participantsCount`.
- `isPromoted`: true while a paid boost is live (D23). The Home feed returns promoted programs **first** (ongoing/upcoming only).

## 6. Participation: join, waiting list, withdraw (D7, D14, D17)
- `POST /api/programs/{id}/participations { qualificationIds, availability: { hours, per: day | week | month | year } }` → Program with `myParticipation.status = pending`.
  - `availability` is required (D25): `hours` ≥ 1 and ≤ the hours in the period (24 / 168 / 744 / 8760).
  - Errors: 409 `already_joined` · 422 `availability_required` · 422 `qualifications_missing` · 409 `program_ended` · 409 `program_full`.
- `POST /api/participations/{id}/withdraw { reason?, details? }` → Program.
  - `reason`: `schedule_conflict | personal | location | found_other | other`; `details` required for `other`.
  - Also used to cancel a pending request or leave the waiting list.
- `GET /api/programs/{id}/volunteers?search=&page=&pageSize=` (approved volunteers: name, avatar, location).
- `GET /api/me/programs?filter=all|approved|waitlist|pending|favourite|rejected&page=&pageSize=` → page + `counts` per filter (My Programs, D10).
  - `waitlist` = active requests on programs that haven't started.
  - `approved` / `pending` = programs that have started.

**Rules**
- **Every request is reviewed** by the organization admin; there are no instant joins (D7).
- Before the start date, a request = **waiting-list** entry, with the same documents and review (D14).
- At the start, approved entries become volunteers (store `joinedViaWaitlist = true`); unreviewed ones stay `pending`.
- Joining is allowed any time until the program ends (D17).
- `maxVolunteers` counts approved volunteers only. Approval past the limit is blocked.
- Withdrawn and declined records are **never deleted** (interest statistics).
- `ParticipationStatus`: `pending | approved | rejected | withdrawn | completed`. On program completion, `approved` → `completed` (D16).

## 7. Meetings (D9)
- Created and scheduled on the web (Google Calendar sync; the volunteer picks a slot by email or on the web).
- Returned on `myParticipation.meeting { status: awaiting_schedule | scheduled | completed | missed, scheduledAt?, durationMinutes?, joinUrl? }`.
- `missed` is set by the admin. No automatic action follows; the request stays `pending` until the admin decides (D21).
- The app treats a scheduled meeting whose slot has ended as "held".

## 8. Program content: Updates, Events, Resources (D11, D12)
All return 403 `not_participant` unless the caller's participation is `approved` or `completed`, **or** the program is a donation program and the caller has a successful donation to it (D26). Donation programs have no events.
- `GET /api/programs/{id}/updates?page=&pageSize=` → `ProgramUpdate { id, title, body, imageUrl?, link? { title, url }, pinned, postedAt, isRead }`, pinned first (newest pin on top), then newest.
- `POST /api/programs/{id}/updates/read` → 204; marks all read and sets `unreadUpdatesCount = 0`.
- `GET /api/programs/{id}/events` → `ProgramEvent { id, title, description?, startsAt, endsAt, isOnline, address?, joinUrl?, myAttendance?: attended | missed }`, sorted by start.
- `GET /api/programs/{id}/resources` → `ProgramResource` (`kind: file` with `file { name, url, mimeType, sizeBytes }`, or `kind: link` with `url`), newest first.
- Pinning: max 3 per program, optional `pinnedUntil`, pinning doesn't re-send a push (D12).

## 9. Organizations & reports (D13)
- `GET /api/organizations/{id}` → organization with `achievements[]`, `programsCount`, `averageRating?`, `ratingsCount` (combined from all its programs, weighted, D15).
- `GET /api/organizations/{id}/programs?page=&pageSize=` (ongoing first, completed last).
- `POST /api/organizations/{id}/reports { reason: fraud | misuse_of_funds | harassment | spam | other, details? }` → 201.
  - `details` required for `other`.
  - Errors: 409 `already_reported` (one open report per volunteer per organization).
  - Reviewed by the iVoluntia team.

## 10. Ratings (D15)
- `GET /api/programs/{id}/my-rating` → `MyRating { canRate, reason?, rating?: { stars, comment?, createdAt }, editableUntil? }`.
- `PUT /api/programs/{id}/my-rating { stars 1–5, comment? }` → `MyRating` (the app's mock uses these routes; one rating per volunteer per program).
  - Errors: 403 `not_completed` · 409 `rating_locked` (more than 14 days after the first rating).
  - Editing keeps the original `createdAt`, so the 14-day window doesn't restart.
  - Recalculate `program.averageRating/ratingsCount` and the organization's aggregate on every change.
  - Only allowed when the participation is `completed`.
  - One per participation; editable for 14 days.
- Comments are private (organization + iVoluntia team) and **can't be hidden or deleted** by moderators (D21).
- Aggregates: `program.averageRating/ratingsCount`; `organization.averageRating/ratingsCount` = all its programs' ratings combined; also **per cause** for organization sharing (D19).
- The app shows an average only when `ratingsCount ≥ 3`.

## 10a. Growth (D33)
- **Program alerts:** `GET /api/me/program-alerts` · `POST /api/me/program-alerts { state?, interestIds }` (409 `alert_exists`, 422 `too_many_alerts`, max 10) · `DELETE /api/me/program-alerts/{id}`.
- **Organization suggestions:** `POST /api/organization-suggestions { name, contactName?, email?, phone?, city?, note? }` → `{ inviteUrl }` (422 `contact_required`: email or phone). The sign-up link credits the volunteer (`ref`).
- **Self-reported volunteering:** `POST /api/me/external-activities { title, organizationName, date, hours, causeId?, description? }` → `ExternalActivity` (422 `invalid_hours` 0.5–24, 422 `date_in_future`) · `DELETE /api/me/external-activities/{id}`. Listed in `GET /api/me/activity?tab=history` as `kind: external`, `status: self_reported`. **Never** counted in verified hours, certificates or hours badges.
- **Volunteer profile:** `GET /api/me/volunteer-profile` → `VolunteerProfile { user, visibility, verifiedHours, selfReportedHours, programsCompleted, topVolunteer, badges, experience[], selfReported[] }` · public `GET /api/volunteers/{id}/profile` only when `profileVisibility = public` (404 otherwise; no email / phone / address). Share target type `profile`.
- **Challenges:** `Program.isChallenge`. Joining approves straight away, `availability` not required. `POST /api/programs/{id}/challenge-proof` multipart `{ photo, hours, note? }` → Program with `myParticipation.proof { status: submitted | verified | rejected, photoUrl, hours, note?, submittedAt, reviewNote? }` (409 `not_joined`, 409 `proof_already_verified`, 422 `invalid_hours`). Verified proof → hours become verified impact.
- **Invitations:** join body accepts `inviteCode`; a valid code (and the program's auto-approve setting on) → `myParticipation.status = approved` (waiting list: approved, becomes volunteer at the start). Invalid / expired → a normal pending request, no error. Organizations: `POST /api/programs/{id}/invite-links` (regenerate) · `POST /api/programs/{id}/invitations { volunteerIds }` (only volunteers with `allowInvites`; ✅ max **100 per organization per day** → 429 `invitation_limit_reached` with `remainingToday`; 409 `already_invited` for the same volunteer + program). Auto-approve (✅ default on) still requires the program's required qualifications (422 `qualifications_missing`) and availability.
- **Settings:** `UserPreferences.matchNotifications` (default on) · `PrivacySettings.allowInvites` (default on).

## 10b. Activity (D18, D29)
- `GET /api/me/activity?tab=active|history&page=&pageSize=` → `ActivityPage { items: ActivityItem[], …paging, totals: { programsCount, donationsTotal } }`.
  - `ActivityItem { id, kind: volunteer | donation, status: ongoing | upcoming | completed | left | cancelled | donated, program?, summary, date }`.
  - `id` = participation id or donation id. `program` missing = donation to iVoluntia.
  - **active**: approved participations in `active` / `upcoming` programs + successful donations to programs not ended. Sorted by program start (soonest first).
  - **history**: completed, withdrawn-after-approval (`left`), approved in a cancelled program, other successful donations. Newest first.
  - Never included: pending, rejected, cancelled-before-approval requests, failed / pending donations.
  - `summary`: the impact record's summary if any; else server-generated ("Starts Nov 20", "Giving 6 hours a week", "Contributed ₦25,000", "You left on …").
  - `date`: joined (ongoing / upcoming), program end or closure (completed / cancelled), withdrawn (left), paid (donation).
  - `totals.programsCount` = distinct programs with an ongoing, upcoming or completed participation; `donationsTotal` = all successful donations.
- `GET /api/me/activity/{id}` → `ActivityDetails` = the item + full `program`, `participation` (role, availability, meeting, impact, rating, certificateId, withdrawnAt) or `donation`.
- Withdrawing after approval keeps the participation (status `withdrawn`, same id) so it shows as **Left**; rejoining creates a **new** participation (pending, reviewed as usual).

## 11. Impact & badges (D20)
- `GET /api/me/impact` → `ImpactStats { programsCount, donationsTotal, certificatesCount, hoursTotal, badgesCount, topVolunteer, totals[] { metric, amount } }`.
- `GET /api/me/impact/history?page=` → per program: impact record `{ hours, eventsAttended, eventsTotal, contributions[] { goalId, metric, amount }, summary, topVolunteer }`; per donation: amount + program.
- `GET /api/me/badges` → every catalogue badge `{ id, name, description, category, imageUrl?, earnedAt? | progress? { current, target } }`.
- `GET /api/me/certificates` · `GET /api/me/certificates/{id}` → `Certificate { id, program, recipientName, hours, issuedAt, previewUrl?, downloadUrl (PDF) }`. The PDF is generated when the program ends (and re-issued after impact corrections, D21).
- Hours = the length of the events the volunteer attended (attendance is marked by the admin). A goal's `current` = the sum of contributions.
- **Corrections after the program ends** (D21): require a `reason`; write an audit record `{ participationId, field, before, after, reason, changedBy, changedAt }`; notify the volunteer; re-issue the certificate and re-run the badge engine. **More than 30 days after the program ends**, the change is stored as a correction request (`pending_review`) and only applies once the iVoluntia team approves it.

## 12. Sharing (D19)
- `POST /api/share-links { targetType: program | badge | certificate | organizationImpact, targetId, channel: linkedin | other }` → `{ url }`.
  - The URL is public and has a unique `ref` token per sharer.
- Track `share_created`, `link_clicked`, `signed_up_via_ref`, `joined_via_ref`; stats per program, organization and volunteer.

## 12b. Boosts (D23, web portal only) — Release 2
Not called by the mobile app; the app only reads `program.isPromoted`.
- `GET /api/boost-packages` → `{ id, name, platforms[]: linkedin | facebook | instagram | whatsapp, durationDays, estimatedReach, price: Money, isPopular }`.
- `POST /api/programs/{id}/boosts { packageId, headline, text, imageUrl? }` → boost `{ id, status: awaiting_payment, ... }`.
  - Errors: 409 `program_not_boostable` (draft / ended / cancelled) · 409 `boost_already_active` ❓.
- Payment: Paystack initialise and verify (same pattern as donations); webhook moves the boost to `in_review`.
- `GET /api/programs/{id}/boosts` · `GET /api/boosts/{id}` (status timeline + results) · `POST /api/boosts/{id}/cancel` (before live) ❓ refunds.
- Super admin: `POST /api/admin/boosts/{id}/approve` · `/reject { reason }` (refund) · `/results` (per platform: impressions, reach, clicks).
- Boost links use the share-link tracking (§12) with `channel = boost_<platform>`, so sign-ups and joins are attributed to the boost.
- **Status:** `awaiting_payment → in_review → live → ended`, or `rejected` / `cancelled`. `program.isPromoted = true` only while `live`.
- **Background job:** start and end boosts on their dates; stop a live boost if its program is cancelled or completed.

## 13. Donations (D24)
Mocked in the app for v1 (D5); the mock service (`src/services/donations.ts`) behaves like this.
- `POST /api/donations { programId?, amount: Money, message?, paymentMethod: paystack | bank_transfer | flutterwave | interswitch }` → `DonationIntent { donationId, checkoutUrl, reference }`.
  - No `programId` = a donation to iVoluntia.
  - Errors: 422 `amount_too_low` (minimum ₦100) · 409 `donations_closed` (program ended, cancelled, or `acceptsDonations = false`).
- The app opens `checkoutUrl` in an in-app browser, then calls `GET /api/donations/{reference}/verify` → `Donation { id, program?, amount, message?, paymentMethod, status: pending | successful | failed | cancelled, reference, createdAt }`.
- The provider's **webhook** is the source of truth (the payment may complete after the app closes); verify reads the stored status, or asks the provider if still pending.
- On success: add to `program.donationRaised`; notify the donor (type `donation`); the donation counts towards impact (`ImpactStats.donationsTotal`) and donor badges (D20).
- `paidWith` on `Donation`: the provider's label for the payment, e.g. "Card (•••• •••• •••• 1234)" or "Bank transfer" (Activity details, receipt). Never store full card numbers.
- `GET /api/me/donations/{id}/receipt` → `Donation` (my successful donations only; 404 otherwise). Later: `receiptUrl` (PDF) on the same response.
- My donations are rows in `GET /api/me/activity` (§10b).
- Each provider needs a server-side integration (initialise + verify + webhook): Paystack, Flutterwave, Interswitch; bank transfer = dedicated virtual account or transfer instructions ❓.

## 14. Notifications
- `GET /api/me/notifications?page=&pageSize=` (newest first) · `GET /api/me/notifications/unread-count` · `GET /api/me/notifications/{id}`
- `POST /api/me/notifications/{id}/read` · `/{id}/unread` · `POST /api/me/notifications/read-all` · `DELETE /api/me/notifications/{id}` · `DELETE /api/me/notifications?read=true`
- `AppNotification { id, type, title, body, read, createdAt, link?, actionLabel?, badge? }`: `link` is an app path (e.g. `/programs/{id}?tab=updates`, `/certificates/{id}`); `actionLabel` is the details button text; `badge` is set for `badge` notifications (D28).
- `NotificationType`: `badge | certificate | participation_approved | participation_rejected | meeting_scheduled | program_starting | program_update | program_reminder | program_impact | program_ended | program_cancelled | rate_reminder | program_match | program_invite | donation | security | system`.
- Push: `POST /api/me/push-tokens { token, platform }` / `DELETE` on logout (Expo push token); the push payload carries the notification `id` and `link` so tapping it opens the right screen. Honour the user's push / email / SMS preferences (D27).
- Also send: **password changed** (`security`), **certificate issued** (`certificate`), **goal progress milestones** (`program_impact`, e.g. "200 trees planted").

**Triggers**
| Event | Who | Channels |
|---|---|---|
| Request approved / declined | The volunteer | push + in-app (+ email ❓) |
| New program matches interests / an alert (D33) | Matching volunteers | push + in-app (`program_match`, max 1 a day) |
| Organization invites a volunteer (D33) | That volunteer | push + in-app (`program_invite`, with the invitation link) |
| Meeting offered / scheduled | The volunteer | email (offer), push + in-app (scheduled) |
| Program starting (start date or "Start now") | Everyone on the waiting list | email + push + in-app |
| New update posted (not on pin) | Approved volunteers; **donors** on donation programs (D26) | push + in-app |
| Event reminder (a day and an hour before) | Approved volunteers | push |
| Program completed early: all goals achieved | Everyone involved | push + in-app |
| Program ended early (with reason) / cancelled (with reason) | Everyone involved | email + push + in-app |
| Program completed → "Rate your experience" | Completed volunteers | push + in-app |
| Badge earned | The volunteer | push + in-app (opens the "Badge earned" popup) |

## 15. Background jobs
- **Start scheduler:** starts programs on their start date; converts the waiting list (§6); sends "starting" notifications.
- **End scheduler:** completes programs on their end date: participations `approved` → `completed`, impact records finalised, rating reminders sent.
- **Goal watcher:** when the last goal is achieved, complete the program (`closure.kind = goals_achieved`).
- **Pin expiry:** unpin updates past their `pinnedUntil`.
- **Event reminders.**
- **Badge engine:** re-evaluate badge rules on: participation completed, attendance saved, contribution saved, donation succeeded, referral joined, Top Volunteer awarded. Award a badge and notify.

- **Program matching (D33):** when a program is published (or a waiting list opens), find volunteers with a matching program alert, or matching interests + state when `matchNotifications` is on, and send `program_match` (at most 1 per volunteer per day; never for programs they're already in).
- **Challenge proofs (D33):** reminder to volunteers who joined a challenge 3 days ago without sending proof; alert the team when the proof queue is older than 48 h.
