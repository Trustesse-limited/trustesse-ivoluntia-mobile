# iVoluntia web portal: what it needs to support the mobile app

**For:** whoever builds the web portal (organization dashboard + iVoluntia super-admin).
**Source:** decisions made while building the volunteer mobile app (`docs/SCREENS.md` §4, decisions numbered **D1–D20**). The mobile app is volunteer-only; everything an organization or the iVoluntia team does happens here.
**Related:** `docs/API_NOTES.md` (endpoints, rules, jobs, notifications).

Status: ✅ decided · ❓ open question.

---

## 1. Roles

| Role | Who | Where |
|---|---|---|
| Volunteer | Members of the public | Mobile app (web pages only for public shared links) |
| Organization admin | Staff of an NGO / foundation | This portal. The "Organization" role on the mobile sign-up screen is a "Web only" card that links here (D3) |
| iVoluntia super admin | The iVoluntia team | This portal (admin area) |

❓ Real portal URL: needed by the mobile app (the "Go to web dashboard" link and `EXPO_PUBLIC_WEB_URL`). Placeholder today: `https://ivoluntia.com`.

---

## 2. Organization admin

### 2.1 Organization profile
Shown in the app on **Organization details**:
- Name, logo, type (e.g. "Non-profit/NGO"), founded year ("Since 2002"), location, email, phone.
- **Causes** (from the interests lookup) → "Cause of Interest" chips.
- **Achievements**: short lines with a kind (people / volunteers / other) for the icon, e.g. "200+ Families got clean water".
- The **phone** powers "Contact admin" in the app: WhatsApp (`wa.me`), call. The **email** powers "Email" (D6, D13). Volunteers contact the organization outside iVoluntia; there is no in-app chat.

### 2.2 Creating and managing programs
**Create / edit form**
- Title, description, **highlight photos: 1–5 images** (drag to reorder; the first is the cover) (D22), start and end dates, optional daily schedule ("9:00 AM – 4:00 PM"), location (country / state / city / address) or remote, interests (causes), skills required, directions, preparations checklist.
- **Kind:** volunteer program or donation program. A volunteer program can **also accept donations** (checkbox + donation goal amount) (D11).
- **Goals** (D11, D16, D20): a list of goals. Each goal is either:
  - *simple* (e.g. "Raise awareness"): just a status, or
  - *measurable*: target number + an **impact metric picked from the lookup** (e.g. 500 × "Trees planted"). No free-text units, so totals add up across programs.
- **Required documents** (D8): pick qualification types from the lookup (CV, Certification, ...). Volunteers must attach them when requesting to join.
- **Requires a meeting** (D9): checkbox. Requests then include a meeting step before approval.
- **Volunteer limit** (D17): checkbox "Limit the number of volunteers" + number. Unchecked = no limit. Only approved volunteers count.

**Lifecycle** (D14, D16)
- Programs are saved as **Draft** (only the organization sees it, whatever its dates) and **Published** when ready. The app never shows drafts.
- Once published, status comes from the dates: **Upcoming** (before the start date), **Active** (between start and end), **Completed**.
- **Start now** button: starts a program before its start date. The start date becomes today.
- **Complete program** button:
  - Unmet goals become **Closed** (grey, shows the progress reached, not counted as achieved). Not "achieved".
  - If it's before the end date and not every goal is achieved (or the program has no goals), a **reason is required**. Everyone involved is told, with regret and the reason.
- A program **completes automatically** on its end date, or as soon as **every goal is marked achieved** (shown in the app as "Completed early 🎉").
- **Cancel program** button: **reason required**; everyone involved is notified. Cancelled programs disappear from the app's Home feed but stay visible (with a "Cancelled" badge and the reason) to people who joined or requested.

### 2.3 Join requests and the waiting list
Every join request is reviewed; nobody joins instantly (D7).
- **Before the start date**, requests form the **waiting list** (D14). The admin can review them any time before the start.
- **At the start**, approved waiting-list people become volunteers; unreviewed ones stay "under review". Everyone on the waiting list gets an email + push + in-app notification that the program is starting.
- **After the start**, requests are reviewed the same way.
- **Review screen** per request: volunteer profile, **the hours they offered (e.g. 5 per week, D25)**, the documents they attached (D8), meeting status (D9), Approve / Decline. Approving is blocked when the volunteer limit is reached (D17).
- Withdrawn and declined requests are **kept** (never deleted), so interest in programs and the organization can be reported.
- Volunteers who left after approval can send a new request ("Join again" in the app, D29). Show the earlier participation (left on …, reason) next to the new request.

### 2.3b Inviting volunteers (D33)
- **Invitation link + QR code** per program, for the organization's own members (staff, church, alumni...). Copy link, download the QR code (print for events), or send by email / WhatsApp from the portal.
  - App link: `ivoluntia://programs/{id}?invite={code}`; web link `https://<domain>/programs/{id}?invite={code}` (opens the app when installed, otherwise the public program page with app store buttons).
  - Setting per program: **approve invited members automatically** (✅ default on). Invited volunteers must still provide the program's **required documents** (and hours offered); approval happens only once those are in. Off = invited requests go to review, marked "Invited".
  - Codes can be **regenerated** (old ones stop working) and can **expire** (optional date). Show how many joined through each link.
- **Find volunteers:** search volunteers who allow it (privacy "Let Organizations Invite Me" on, profile public or volunteers-only) by cause, skills, location, verified hours. Shows name, photo, city, causes, verified hours, badges; never email or phone.
  - **Invite to a program** → the volunteer gets a `program_invite` notification with the invitation link. ✅ Limit: **100 volunteers per organization per day** (counter shown: "64 of 100 invitations left today"); never the same volunteer to the same program twice.
- **Matching** is automatic: when a program is published, volunteers whose interests / location / program alerts match get a `program_match` notification (see API_NOTES §14).

### 2.4 Meetings with volunteers (D9)
For programs that require a meeting:
- The admin syncs with **Google Calendar**, then from a request clicks **"Offer times"**. The volunteer receives the available slots **by email / on the web** and picks one.
- The meeting is then scheduled and the **link is shared with everyone involved**.
- The app only shows the status: *being scheduled* → *date, time, "Join meeting"* → after the slot, *"Meeting held · waiting for the organizer's decision"*.
- **Missed meetings** (D21): the admin marks the meeting as *missed*. The volunteer sees "You missed the meeting on …" in the app. Nothing happens automatically; the admin then approves, declines, or offers new times (the card goes back to "being scheduled").

### 2.5 Program content for participants (D11, D12)
Only **approved** volunteers see these in the app (including approved waiting-list people before the start). On **donation programs**, **everyone who has donated** sees Updates and Resources (there are no Events), so post progress news there (D26).
- **Updates** (broadcasts): title, text, **at most one image and one link**.
  - Posting one sends a push notification. Volunteers can't reply.
  - **Pin to top** when posting, or Pin / Unpin from the update's menu. **Max 3 pinned** per program (pinning a 4th unpins the oldest). Optional **"Pin until"** date. Pinning does **not** re-send a push.
- **Events:** title, description, start/end, in person (address → "Directions" in the app) or online (meeting link → "Join online"). Informational only, **no RSVP**. Reminders are sent before each event (default: a day and an hour before).
- **Resources:** files (PDF, images, documents) and links, each with a title and an optional description.

### 2.6 Recording volunteer impact (D20)
- **Attendance:** after each event or session, tick who attended (with a bulk "mark all present"). Hours come from the attended events' length.
- **Contributions:** per volunteer, enter amounts against each measurable goal (e.g. *Amaka: 10 trees*), or one value applied to all attendees. A goal's progress = the sum of contributions.
- Mark a goal **achieved** (simple goals) or let measurable goals complete when the target is reached.
- **Top Volunteer:** mark standout volunteers in a program (any number, optional note). It shows as a badge on the volunteer's profile in the app.
- **Corrections after the program ends** (D21) are allowed **with caution and regulation**:
  - each change needs a **reason**;
  - every change is kept in an **audit trail** (who, when, before → after), visible to the iVoluntia team;
  - the volunteer is **notified** of the change;
  - a certificate already issued is **re-issued** with the new figures, and badges are re-checked.
  - **More than 30 days after the program ends**, a change is only a **request**: it goes to the iVoluntia team for **review** (approve / reject) before it applies.

### 2.7 Ratings received (D15)
- Read-only: the program's average, the count, and **private comments** from volunteers who completed it.
- A volunteer can change their rating for 14 days (D29); show the latest version and an "edited" mark.
- The organization's overall rating = all ratings of all its programs combined (weighted).
- Rating **per cause** (e.g. "4.5 on Women Empowerment") = the ratings of its programs tagged with that cause.

### 2.7b Notifications for organization admins (D28)
Not in the volunteer app: e.g. "5 new volunteers have joined your program", new join requests to review, new reports of meetings to schedule, donations received. Shown in the portal (and by email).

### 2.8 Boosting a program (paid, D23) — Release 2
**Not in v1.** Recorded now so Release 2 can pick it up.
Organizations pay iVoluntia to promote a program with **paid posts on LinkedIn, Facebook, Instagram and WhatsApp**. iVoluntia creates and runs the posts; the price includes iVoluntia's fee.

**Pages (follow the portal's design system: same cards, buttons, steps as the program forms)**
1. **Boost entry point:** a "Boost program" button on a published program that hasn't ended (program list row menu + program page header).
2. **Choose a package:** cards for each package (e.g. Basic / Standard / Premium) showing platforms (logos), duration, estimated reach, price (fee included), "Most popular" highlight. One selected at a time; "Continue".
3. **Preview the posts:** a mock-up of the post per platform (program cover photo, title, short text, "Volunteer now" / "Learn more" button, the program's public link). Editable headline and text (character limits per platform); optional pick of which highlight photo to use.
4. **Review & pay:** summary (program, package, platforms, dates, price breakdown: package price incl. iVoluntia fee, VAT ❓), Pay with Paystack. Terms checkbox (ad content rules, no refunds once live).
5. **Status:** a boost timeline: *Paid → In review → Live (start–end dates) → Ended*, or *Rejected* (with the reason; full refund). Cancel is possible before it goes live ❓ refund rules.
6. **Results:** per platform: impressions / reach, clicks, and **sign-ups and join requests that came through the boost links** (tracked like shared links, D19). Downloadable report.
7. **Boost history:** all boosts for the organization, with spend and results; invoices / receipts.

**Rules**
- Only published programs that haven't ended can be boosted; one active boost per program at a time ❓.
- iVoluntia reviews the post content before it goes live.
- While a boost is live, the app shows the program as **"Promoted"** and features it at the top of Home (D23).
- If the program is cancelled while a boost is live, the boost stops ❓ refund of the unused part.

### 2.9 Donations received (D24)
- List of donations to the organization's programs: date, amount, program, donor name, message, payment method, reference, status.
- Totals per program (the "raised so far" shown in the app) and export (CSV).
- ❓ Anonymous donations (hide the donor's name)? Not in Figma.
- ❓ Payouts: how and when iVoluntia transfers program donations to the organization, and any iVoluntia fee on donations.

### 2.10 Sharing (D19)
- Share a program to LinkedIn (tracked link).
- Share a **rating / impact card**: a generated image such as "★ 4.5 on Women Empowerment · 1,200 volunteers".
- Stats: shares, clicks, sign-ups and joins that came through shared links, per program.

---

## 3. iVoluntia super admin

- **Lookups:** countries / states / cities (D: countries come from an endpoint), interests (causes), skills, **qualification types** (D8), **upload rules** (allowed file types + max size, D8), **impact metrics** (D20).
- **Badge catalogue** (D20): one fixed list for everyone. Each badge has a name, description, image, category (milestone, hours, impact, cause, recruiter, donor, recognition), rule + threshold, and active / inactive. Badges are awarded automatically by the system; organizations can't create badges.
- **Donations to iVoluntia** (D24): list and totals of donations made to iVoluntia itself (Home → Donate), with messages.
- **Boost packages** (D23, Release 2): create and edit packages (name, platforms, duration, estimated reach, price, iVoluntia fee share, active / inactive, "most popular").
- **Boost review queue** (D23, Release 2): approve or reject boost posts (reason required; rejection refunds), mark live and ended, enter or import results from each ad platform.
- **Impact correction reviews** (D21): queue of changes requested more than 30 days after a program ended (volunteer, program, before → after, reason, requested by); approve or reject; the organization is told the outcome.
- **Reports** (D13): queue of organization reports from volunteers (reason, details, reporter, date). Reports are reviewed by the iVoluntia team, not by the reported organization. One open report per volunteer per organization.
- **Help content** (D27): manage **FAQs** (question, answer, category, order) and the **legal documents** (Terms & Conditions, Privacy Policy, Community Guidelines: sections + "last updated"), shown in the app without an app update.
- **Support inbox** (D27): messages from Contact Support (subject, message, user) and **problem reports** (category, description, app version / device ❓); reply by email; status open / resolved.
- **Data requests** (D27): "Download My Data" exports (generated and emailed within 48 h) and **account deletions** (what is erased vs kept, e.g. donation records for tax/legal reasons ❓ retention period).
- **Ratings** (D15, D21): the team can read all ratings and comments. Comments **can't be hidden** by anyone.
- Organizations: verification (the `verified` flag), suspension.

---

### 3b. Growth tools for the iVoluntia team (D33)
- **Challenges:** create and edit iVoluntia challenges (programs owned by the iVoluntia organization, `isChallenge = true`): no review, no hours to offer.
- **Proof review queue:** photo, hours claimed, note, volunteer → **Accept** (hours added as verified, counts towards badges) or **Not accepted** with a reason (the volunteer can resend). Flag suspicious patterns (same photo, too many hours).
- **Organization suggestions inbox:** suggestions from volunteers (name, contact, city, note, who suggested it), status *New → Contacted → Joined / Declined*; credit the volunteer when the organization signs up through their link.
- **Program alerts report:** where and for which causes volunteers are waiting (demand map), to guide which organizations to sign up first.

## 4. Public web pages (no login) (D19)

These are the pages that shared links open. Each needs **Open Graph tags** (`og:title`, `og:description`, `og:image` 1200×627, `og:url`) so LinkedIn shows a preview card, plus "Open in the app" / "Get the app" buttons.
- `/programs/{id}`: program summary.
- `/badges/{shareId}` and `/certificates/{shareId}`: only exist once the volunteer shares them (share token, not the raw id); respect the volunteer's profile visibility.
- `/organizations/{id}/impact`: rating and impact card.
- Shared links carry `?ref=<token>`. Sign-ups and joins that follow are credited to the sharer (this feeds the "Recruiter" badge).
- **Later:**
  - Host `apple-app-site-association` and `assetlinks.json`, so shared links open the app directly when it's installed.
  - LinkedIn **"Add to profile"** button on certificate pages.

---

- **Volunteer profile** `/volunteers/{id}` (D33): only when the volunteer's profile is public. Name, photo, city, about, verified experience, self-reported entries (labelled), badges, skills, causes; LinkedIn preview card. Never email, phone or address.
- **Organization sign-up via a volunteer's invitation** `/organizations/join?ref=…` (D33): the normal organization sign-up, crediting the volunteer.

## 5. Open questions (portal)
1. Portal URL / domain (needed by the app).
2. Donations: anonymous giving? Payout schedule and fees for organizations?
3. Boosts (Release 2): VAT on the price, refunds when cancelled before going live or when a program is cancelled mid-boost, one active boost per program?
4. Boosts on WhatsApp (Release 2): WhatsApp has no "paid post" as such; options are Click-to-WhatsApp ads (run through Meta Ads) or broadcasts via the WhatsApp Business API to opted-in contacts. Which one?
