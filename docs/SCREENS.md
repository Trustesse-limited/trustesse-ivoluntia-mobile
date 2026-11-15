# iVoluntia Mobile — Screen Inventory

Source: Figma file [iVoluntia-app](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app), page **Mobile UI Designs** (`36:273`).
Audit date: 2026-11-09. Scope: the **volunteer** mobile app (the page header reads "IVOLUNTIA VOLUNTEER MOBILE").

`F(x-y)` links open the frame in Figma:
`https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=x-y`

> Not in scope: the **Web UI Designs** page (admin and foundation dashboards), the **Design system** page (used only for tokens), and the **RANDOM IDEAS** strip at x≈-28 000 on the mobile page. That strip looks like discarded explorations; see [Open questions](#open-questions).

---

## 1. Navigation map

```
Root (Stack)
├── (onboarding)     Splash → Intro carousel ×3 → Choose role
├── (auth)           Login ⇄ Sign up → Verify email/phone → Success
│                    Login → Forgot password* → Verify → New password → Reset success*
├── (setup)          Bio data → Location → Interests → Skills → Profile photo & bio → Done
└── (app)  Bottom Tabs ─────────────────────────────────────────────
    ├── Home tab (Stack)
    │   Programs list ──filter sheets (Date / Location / Interest / Foundation)
    │   ├── Program details (state: open / pending / participant / completed / donation)
    │   │   ├── Joined volunteers
    │   │   ├── Organization details → Report organization → Report submitted
    │   │   ├── Join modal → Pending-approval modal | Already-joined modal
    │   │   ├── Withdraw → Confirm-leaving modal → Leaving-success modal → Rate program
    │   │   └── Donate → Paystack redirect → Donation-success modal
    │   ├── "Donate" (header) → Donate to iVoluntia → same donation flow
    │   └── Bell → Notifications list → Notification details (→ badge modal)
    ├── Activity tab (Stack)
    │   My activity [Active | History] → Activity details (ongoing / upcoming / completed / donation)
    │   └── Rate experience · Download certificate · Withdraw · Receipt*
    └── More tab (Stack)
        More menu
        ├── Profile & Identity → Edit profile
        ├── My Programs [All | Joined | Under review | Favourites | Not approved]
        ├── Impact & Achievements [Achievement | Certification | Activity]
        │   └── Certificates list → Certificate → Certificate preview
        ├── Preferences (theme, notifications, language*)
        ├── Security & Privacy → Change password · 2FA* · Privacy* · Delete account modal
        ├── Support & Legal → FAQ* · Contact* · Report problem* · Terms* · Privacy policy*
        └── Log out modal
```

`*` = missing from the design (see section 3).

**Tabs:** Home, Activity, More, each with its own stack. The bell (notifications) sits in the header on Home and More, so Notifications is a stack screen and not a tab.
**Modals:** confirmation dialogs (320 px cards, centred) and filter dropdowns. Everything else is pushed onto a stack.

---

## 2. Screens by flow (implementation order)

### Flow 1 — Onboarding & Auth
| # | Screen | Figma | Notes |
|---|---|---|---|
| 1.1 | Splash | [2619-17524](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17524) | Blank white in Figma; I'll add the logo |
| 1.2 | Intro slide 1 | [2619-17536](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17536) | Illustration, lorem copy, Skip, Continue |
| 1.3 | Intro slide 2 | [3023-7245](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3023-7245) | |
| 1.4 | Intro slide 3 | [3023-7284](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3023-7284) | "Get Started" |
| 1.5 | Choose role | [2619-17055](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17055) | Volunteer / Organization radio cards |
| 1.6 | Login | [2619-17002](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17002) | Email, password, forgot link, Google/Apple |
| 1.7 | Sign up | [2619-16937](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-16937) | Social buttons, email, password, confirm, terms |
| 1.8 | Verify email (OTP) | [2619-16862](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-16862) | OTP boxes, resend, "Use Phone Number" |
| 1.9 | Verify phone (OTP) | [2619-17126](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17126) | "Use Email" |
| 1.10 | New password | [2619-17090](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17090) | Reset-password step |
| 1.11 | Account created | [2619-17161](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17161) | Success modal on a dimmed background |

### Flow 2 — Volunteer profile setup
| # | Screen | Figma | Notes |
|---|---|---|---|
| 2.1 | Bio data | [2619-17175](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17175) | First/last name, gender, DOB, phone. Step progress bar |
| 2.2 | Location | [2619-17227](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17227) | Country, state, city, address |
| 2.3 | Interests | [2619-17290](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17290) + dropdown [2619-17452](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17452) | Multi-select chips |
| 2.4 | Skills & strengths | [2619-17350](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17350) + dropdown [2619-17475](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17475) | Multi-select chips |
| 2.5 | Profile photo & bio | [2619-17410](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17410) | Upload photo, short bio |
| 2.6 | Onboarding complete | [2619-17510](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2619-17510) | "Go ahead and explore" (Figma's "account under review" line dropped: decision 7) |

### Flow 3 — Home / browse programs
| # | Screen | Figma | Notes |
|---|---|---|---|
| 3.1 | Programs list (Home) | [1775-63](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=1775-63) | Greeting, Donate, bell, search, filter chips, program cards, favourite heart |
| 3.2 | Date filter | [3568-8006](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3568-8006), calendar [2913-1083](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2913-1083) | Any date / Today / Tomorrow / This week / custom range |
| 3.3 | Location filter | [3568-8218](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3568-8218) | Dropdown |
| 3.4 | Interest filter | [3572-8285](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3572-8285) | Dropdown, multi-select |
| 3.5 | Foundation filter | [3572-8472](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3572-8472) | Dropdown |

### Flow 4 — Program details & participation
| # | Screen | Figma | Notes |
|---|---|---|---|
| 4.1 | Program details: open | [1867-302](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=1867-302) | Image, rating, dates, location, joined avatars, goals, description, skills, "Join Now" |
| 4.2 | Program details: pending | [2040-1709](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2040-1709) | "Pending request" |
| 4.3 | Program details: participant | [3229-8214](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3229-8214) | "You're a participant", Leave |
| 4.4 | Program details: completed | [5187-1493](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5187-1493) | ⚠ still shows "Join Now" (see questions) |
| 4.5 | Joined volunteers | [4810-1674](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4810-1674) | Searchable list |
| 4.6 | Join confirm modal | [3198-8034](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3198-8034) | Cancel / Confirm |
| 4.7 | Request pending modal | [1942-186](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=1942-186) | "Got it" |
| 4.8 | Already joined modal | [3201-8052](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3201-8052) | Close / View My Participation |
| 4.9 | Withdraw screen | [3020-1410](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3020-1410) | Reason + confirm |
| 4.10 | Confirm leaving modal | [3229-8308](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3229-8308) | |
| 4.11 | Leaving success modal | [4977-8262](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4977-8262) | "Rate your experience" / Ok |

### Flow 5 — Organization & reporting
| # | Screen | Figma | Notes |
|---|---|---|---|
| 5.1 | Organization details | [5083-8887](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5083-8887) | Profile, contact, causes, programs, report link |
| 5.2 | Report organization (empty) | [4804-1473](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4804-1473) | Reason radio list + details |
| 5.3 | Report organization (filled) | [4806-1580](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4806-1580) | Same screen, filled-in state |
| 5.4 | Report submitted modal | [4808-1658](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4808-1658) | |

### Flow 6 — Donations
| # | Screen | Figma | Notes |
|---|---|---|---|
| 6.1 | Program details: donation | [3174-7846](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3174-7846) | "Donation Needed" variant with progress |
| 6.2 | Make a donation | [3014-1189](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3014-1189) | Preset amounts, custom amount, payment method; Continue disabled until valid |
| 6.3 | Make a donation (filled) | [4761-8169](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4761-8169) | With message |
| 6.4 | Donate to iVoluntia | [4977-8274](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4977-8274) | Opened from the Home header "Donate" button |
| 6.5 | Redirecting to payment | [3277-7912](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3277-7912) | Loading interstitial |
| 6.6 | Donation success modal | [4977-8246](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4977-8246) | Close / View my donations |

### Flow 7 — Notifications
| # | Screen | Figma | Notes |
|---|---|---|---|
| 7.1 | Notifications list | [5064-8413](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5064-8413) | Grouped by Today / Earlier; long-press menu [5078-8719](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5078-8719) (Delete / Mark as read) |
| 7.2 | Notification details | [5299-8476](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5299-8476) | Delete button |
| 7.3 | Badge earned modal | [5403-8536](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5403-8536) | "Share Achievements" |

### Flow 8 — Activity
| # | Screen | Figma | Notes |
|---|---|---|---|
| 8.1 | My activity: Active | [4341-1284](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4341-1284) | Stats card (programs, donations), segmented tabs, activity cards |
| 8.2 | My activity: History | [4571-8979](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4571-8979) | |
| 8.3 | Activity details: ongoing | [3731-8233](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3731-8233) | Role, date, location, directions, chat, Withdraw |
| 8.4 | Activity details: left | [3854-1625](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3854-1625) | "Join" = rejoin a program you left (decision 29) |
| 8.5 | Activity details: completed | [3854-1544](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3854-1544) | Rate Experience, Download Certificate |
| 8.6 | Activity details: donation | [3854-1706](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3854-1706) | View Impact Report, Download receipt |
| 8.7 | Rate program | [2991-1053](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2991-1053) | Stars + text |

### Flow 9 — More, profile & settings
| # | Screen | Figma | Notes |
|---|---|---|---|
| 9.1 | More menu | [2640-929](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=2640-929) | Grouped cards, Log Out |
| 9.2 | Profile & identity | [1249-272](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=1249-272) | Avatar, completeness bar, personal info, skills |
| 9.3 | Edit profile | [4339-1130](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4339-1130) | Change photo, fields, skills/interests, Save |
| 9.4 | ~~Favourites~~ → **My Programs** | [4582-9168](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4582-9168) | Merged into My Programs (decision 10): chips All · Joined · Under review · Favourites · Not approved |
| 9.5 | Preferences | [4610-8279](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4610-8279) | Dark mode, email/push toggles, location preference [4791-1364](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4791-1364) |
| 9.6 | Security & privacy | [4686-1220](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4686-1220) | Change password, 2FA, profile visibility [4785-1335](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4785-1335), Delete account |
| 9.7 | Change password | [4761-10162](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4761-10162) | (Duplicate at [4761-9989](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4761-9989)) |
| 9.8 | Support & legal | [4695-1329](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4695-1329) | Links menu only |
| 9.9 | Log out modal | [4987-8272](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4987-8272) | |
| 9.10 | Delete account modal | [4994-8270](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4994-8270) | |

### Flow 10 — Impact & certificates
| # | Screen | Figma | Notes |
|---|---|---|---|
| 10.1 | My impact | [3861-1256](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3861-1256) | Stats, tabs, impact goals, history, "Join more programs" |
| 10.2 | Certificates list | [3952-1276](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=3952-1276) | |
| 10.3 | Certificate | [4032-1262](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4032-1262) | Preview / Download / Share |
| 10.4 | Certificate preview | [5185-1393](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=5185-1393) | |

---

## 3. Missing screens & states

You said I can improvise these. Each one will match the existing style (same header, card, button and modal patterns). Tick ✅ to approve, or cross one out to drop it.

### Missing screens
| ✔ | Screen | Why it's needed | Proposed design |
|---|---|---|---|
| ✔ | **Forgot password: enter email** | Login has "Forgot password?" and a New-password screen exists, but no screen collects the email first | Same layout as Login: title, subtitle, email input, "Send code" |
| ✔ | **Password reset success** | The only success screen says "account created" | Reuse the success modal with "Password changed. Log in" |
| ✔ | **Splash with logo** | The Figma splash frame is empty | Centred iVoluntia logo on white, Blue 500 accent |
| ✔ | **Search results** | The search box has a "Search" action but no results screen | Reuse the program list with the query echoed; empty state when nothing matches |
| ✔ | **My donations** | "View my donations" button has no target | Built: donations are rows in the Activity tab (D29) |
| ✔ | **Donation receipt** | "Download receipt" has no target | Built: receipt card + Share; PDF download later |
| ✔ | **Impact report** | "View Impact Report" has no target | Opens the program's Updates tab (goal progress + organizer updates, D29) |
| ✔ | **Achievements / badges list** | My Impact "Achievement" tab + badge modal | Grid of badge cards, locked badges greyed out |
| ✔ | **Directions & preparations** | Link on activity details | Built: sheet with address, Open in Maps, directions, checklist |
| ✔ | **Chat with organizers** | Link on activity details | **Suggest:** open email/WhatsApp link for v1 instead of building in-app chat (needs a decision) |
| ☐ | **Change language** | Only exists in the RANDOM IDEAS strip ([4579-9062](https://www.figma.com/design/KodFdXP25OImC03piObvVs/iVoluntia-app?node-id=4579-9062)) | Use that design from Preferences |
| ☐ | **Two-factor authentication setup** | Toggle exists in Security | Explainer → OTP verify → enabled confirmation |
| ✔ | **Privacy settings** | Row exists in Security | Profile-visibility radio list (Public / Volunteer only / Private, from 4785-1335) |
| ✔ | **Help centre / FAQs** | Row in Support & Legal | Search + accordion list |
| ✔ | **Contact support** | Row in Support & Legal | Subject, message, Send (same form style as Report Org) |
| ✔ | **Report a problem** | Row in Support & Legal | Category radio list + description + optional screenshot |
| ✔ | **Terms / Privacy policy** | Legal links, plus the Sign-up terms checkbox | Scrollable text screen |
| ✔ | **Account deleted / goodbye** | What happens after "Delete account" is confirmed | Success-style modal → back to Login |
| ✔ | **Qualifications (BRD, not in Figma)** | More → Profile → Qualifications (Flow 9) | List of uploaded items (type, file name, date) with view / replace / delete; "Add qualification" sheet: type select + file upload |
| ✔ | **Join: provide qualifications (BRD)** | Join flow for programs with `requiredQualifications` (Flow 4) | Step before confirm: one row per required type → pick a saved file or upload a new one (also saved to profile); Join disabled until all are provided |
| ✔ | **Meet-up status (BRD)** | Program details / Activity details for programs with `requiresMeeting` (Flow 4 + 8) | Details shows "Includes a meeting with the organizer". On the request: "Meeting being scheduled" → date, time and **Join meeting** link once the web sets it |
| ✖ | ~~**Account under review banner**~~ | Dropped: no account approval (decision 7) | |
| ✔ | **Session expired** | Needed once JWT refresh fails | Modal "Please log in again" → Login |

### Missing states (apply across screens)
| ✔ | State | Where | Proposed design |
|---|---|---|---|
| ✔ | **Loading (skeletons)** | Programs, details, activity, notifications, profile, impact, certificates | Grey (#E6E0E9) shimmering placeholder blocks shaped like the cards |
| ✔ | **Empty** | No programs / no search results / no activity / no history / no notifications / no favourites / no certificates / no volunteers joined | Centred icon + title + one-line hint + optional CTA (e.g. "Browse programs") |
| ✔ | **Error + retry** | Every data screen | Icon, "Something went wrong", Retry button (primary outline) |
| ✔ | **No internet** | Global | Built (D30): strip under the header "You're offline. Showing saved information." + saved data; "You're offline" screen when nothing was loaded |
| ✔ | **Form validation errors** | All forms | Red border (#EF5350) + 12px helper text under the field |
| ✔ | **Wrong / expired OTP** | Verification screens | Red boxes + "Invalid code" + resend countdown |
| ✔ | **Login failed** | Login | Inline error above the button |
| ✔ | **Button loading** | All submit buttons | Spinner replaces the label; button disabled |
| ✔ | **Disabled button** | Donation Continue (already in design), forms | Grey fill, grey text (as in 3014-1189) |
| ✔ | **Pull-to-refresh** | Lists | Native RefreshControl in primary blue |
| ✔ | **Payment failed / cancelled** | After the Paystack redirect | Error modal mirroring Donation Successful: "Try again" / "Close" |
| ☐ | **Permission prompts** | Photo upload, push notifications | Native OS prompts; short explainer before asking |

---

## 4. Decisions (2026-11-09)

Each new decision gets a row here (what the volunteer sees), its web part in [WEB_PORTAL.md](WEB_PORTAL.md) and its server part in [API_NOTES.md](API_NOTES.md).

| # | Decision |
|---|---|
| 1 | **Inter everywhere.** Initially Open Sans; switched to Inter after the on-device review (replaces Open Sans, Clash Display and Poppins from Figma) |
| 2 | Primary colour **`#0E68DC`** |
| 3 | Choose role redesigned as animated role cards: **Volunteer** is the only selectable role (pre-selected); **Organization** is a muted, non-selectable "Web only" card with a "Go to web dashboard" link |
| 4 | Completed program: CTA **disabled**, label **"Program ended"** |
| 5 | Payments & Google/Apple sign-in **mocked** until the API integration phase |
| 6 | Chat with organizers opens **WhatsApp** (`https://wa.me/<org phone>`) for v1 |
| 7 | **No account approval** after sign-up: volunteers are active once onboarding is done. Approval only happens when **joining a program**: **every** join request is reviewed by the organization's admin (no instant joins), and program cards show a **Joined / Under review / Not approved** badge |
| 8 | **Qualifications (BRD, not in Figma).** Volunteers add qualifications (type + file) under Profile, and can upload on the spot when joining a program that requires them (saved to the profile too). Types: CV / Resume, Certification, Degree / Transcript, Professional licence, ID document, Other (named), from a lookup endpoint (mocked). Allowed file types and max size also come from the backend (mock: PDF, JPG, PNG, 5 MB). Uses `expo-document-picker` |
| 9 | **Meet-ups are scheduled off the app.** Some programs require a meeting; the admin offers times and schedules it (Google-synced) on the web, and the volunteer picks a slot **by email / on the web**. The app only shows the status: "Meeting being scheduled" → date, time and meeting link once set |
| 10 | **My Programs** (More menu, not in Figma) is the central list of my programs: joined, under review, favourites and not approved, with counts per chip. It **replaces the separate Favourites screen**. Built early (before Flow 9) on request |
| 11 | **Program details has tabs (Flow 4b, not in Figma):** Overview (everyone) · Updates · Events · Resources (**approved participants only**; others see "For participants only"). **Overview:** description first, then goals with status/progress (○ not started · ◐ in progress with a bar when measurable · ✅ achieved + date · ⊘ closed (program ended first), "X of Y achieved"), donations progress, needs, skills, meeting card. **Updates:** read-only broadcasts from the organizer (text + at most **one image and one link**), pinned first, unread count on the tab and a "N new" badge on program cards; opening the tab marks them read. **Events:** a plain list (**no RSVP**), Upcoming (next one highlighted) / Past, Join online or Directions. **Resources:** files and links, opened with the phone. **Any program can accept donations** (Donate beside Join). Hero shows **"Joined on …" / "Requested on … · under review"**. **Past meetings** show "Meeting held on … · waiting for the organizer's decision" (no Join button); the meeting card only shows while the request is under review |
| 12 | **Pinning updates is web-only (admin).** "Pin to top" when posting, or Pin / Unpin from the update's menu. Up to **3 pinned per program** (pinning a 4th unpins the oldest); optional "Pin until" date. Pinning doesn't re-send a push. The app only reads `pinned` and sorts pinned first (newest pin on top) |
| 13 | **Organization page extras (requested):** "Contact admin" opens WhatsApp / email / phone (no in-app chat); "See all programs (N)" when an organization has more than 3. Reports are reviewed by the **iVoluntia team**, not the organization; one open report per volunteer per organization |
| 14 | **Program lifecycle & waiting list.** Programs are **Draft** (web only, never sent to the app) or **Published**. A published program **starts on its start date** (a scheduler starts it; if the admin starts it early, the start date becomes that day). **Before the start**, "Join" means **Join waiting list**: same flow (documents uploaded now, admin reviews and may hold a meeting, then approves or declines). Approved waiting-list people see Updates / Events / Resources before the start (e.g. orientation). **At the start**, approved people become volunteers; unreviewed ones stay "under review"; everyone on the waiting list gets an email + push + in-app notification. **After the start**, joining is the normal reviewed request. Waiting-list records are kept for statistics. App wording: button "Join waiting list", badge "Waiting list" (✓ when approved), details "On the waiting list · under review · starts Nov 20" / "Approved · you'll be a volunteer from Nov 20", "Leave waiting list", My Programs chip "Waiting list" |
| 15 | **Ratings.** Only volunteers who **completed** a program can rate it (not early leavers, waiting list, pending or rejected), so the leaving-success popup has no "Rate your experience" (Figma 4.11 changed). Entry points: completed activity details + a push reminder when the program ends. One rating per volunteer per program (stars + optional comment), editable for 14 days. Optional: certificates are never held back. Comments are **private** (organization + iVoluntia team). **Program ratings make up the organization's rating:** all ratings of its programs combined (weighted, not an average of averages), shown on Organization details. Averages show once there are **3+ ratings**, otherwise "New". Built in Flow 8 (Rate screen 2991:1053) |
| 16 | **How programs end.** On the **end date**, or **automatically when every goal is marked achieved**, or when the **admin marks it completed**. If the admin completes it while goals are unmet, those goals become **Closed** (grey, shows the progress reached, **not counted as achieved** in totals or impact) and the program ends. Ending **before the end date** without all goals met (or with no goals) requires a **reason**, and everyone involved gets a regretful notice with it. **Cancelled** programs also need a reason; everyone involved is notified; they stay visible to those people (My Programs, "Cancelled" badge) but leave the Home feed. App: banner on details ("Completed early 🎉" / "This program ended early on … + reason" / "Cancelled on … + reason"). When a program ends, its approved volunteers become **completed** (can rate, get certificates) |
| 17 | **Optional volunteer limit** set by the admin when creating a program (checkbox + number; unchecked = no limit). Only approved volunteers count. App: "6 of 40 spots left" on details; when full, a disabled **"Program full"** button. Joining stays open at any time until the program ends (no registration close date) |
| 18 | **Activity vs My Programs.** **Activity** tab = what I'm doing: approved programs (Active / History) + my donations. **My Programs** (More) = everything I'm connected to: joined, waiting list, under review, favourites, not approved |
| 19 | **LinkedIn sharing (to bring people in).** **Mobile (volunteers):** share a program from Program details (share icon in the header → "Share on LinkedIn" or "More options" = the phone's share menu); share **badges** (and certificates) once the badge system exists. **Web portal (organizations):** share their programs, and share their **rating / impact** (e.g. "We have a 4.5 rating on Women Empowerment"). Every share uses a **tracked public link** to a web page with a LinkedIn preview; clicks, sign-ups and joins through it are credited to the sharer. No LinkedIn SDK or login: LinkedIn's share page + React Native `Share` |
| 20 | **Volunteer impact & badges.** Measurable goals use a standard **impact metric** (fixed lookup: trees planted, people reached, doses delivered...) so totals add up on My Impact. The **admin records on the web** each volunteer's **contribution** to goals ("Amaka: 10 trees"; goal progress = sum of contributions) and **attendance per event** (hours = attended events' length). When the program ends, each completed volunteer gets an **impact record** (hours, contributions, auto sentence "Helped plant 10 trees") → My Impact, certificates, badges. **Badges** come from a **fixed catalogue managed by iVoluntia**, awarded automatically: milestones, hours, impact, cause specialist, recruiter (via shared links), donor, and **Top Volunteer** (awarded by organizations per program). Earning one shows the "Badge earned" popup (7.3) with Share → LinkedIn. App now: past events show **Attended / Missed** |
| 21 | **Settled open questions (2026-11-12).** OTP is **6 digits** (mock code `123456`). Minimum age **13** (already enforced in onboarding). **Missed meetings:** the admin marks the meeting as missed; the volunteer just sees "You missed the meeting on …" and the organizer decides (no automatic reschedule or decline). **Rating comments can't be hidden** by anyone. **Impact corrections after a program ends** are allowed with caution and regulation (reason, audit trail, volunteer notified; **after 30 days the iVoluntia team must review and approve** the change; see WEB_PORTAL.md) |
| 22 | **Program photo gallery.** A program has **1–5 highlight photos** (the first is the cover). The program picture **swipes wherever it appears**: Home / My Programs cards and Program details, with white page dots. On details, tapping a photo opens a full-screen viewer ("2 / 5", swipe, close). Thumbnails (organization page rows, share previews) use the cover |
| 23 | **Boosting a program (paid) — Release 2.** Not in v1. **Organizations only, on the web.** They buy a **package** (platforms, duration, estimated reach; the price includes iVoluntia's fee); iVoluntia creates and runs **paid posts on LinkedIn, Facebook, Instagram and WhatsApp** pointing to the program's public page. In the app, a boosted program shows **"Promoted"** on its card and is **featured at the top of Home** while the boost runs. No boost screens in the app. The app's "Promoted" label and Home ordering are already built and stay dormant (`isPromoted` is always false in v1) |
| 24 | **Donations (Flow 6).** Donate to a program (donation programs and volunteer programs that accept donations) or to **iVoluntia** (Home header). Preset amounts or a custom amount (minimum **₦100**), optional message to the organization, payment method (Paystack, Bank Transfer, Flutterwave, Interswitch; all mocked in v1). Flow: Continue → "You're almost there… redirecting to <provider>" → **Donation Successful** (Close / View my donations) or **Payment Not Completed** (Close / Try again; not charged). Real payments: the API returns a checkout URL opened in an in-app browser (`expo-web-browser`, to approve then), and the app verifies on return. Ended or cancelled programs: "Donations closed" |
| 25 | **Availability when joining.** Every join asks **how many hours** the volunteer can give, **per day / week / month / year** (required; at least 1 hour, no more than the hours in that period). So **Join Now always opens the Join Program screen**: availability first, then documents if the program needs them, then the confirm popup. The organizer sees it when reviewing. Also: tapping a preset donation amount **fills the amount box** (one amount, editable) |
| 26 | **Donation programs and donors.** Donation-only programs show **"25 donors"** instead of "already joined". **Anyone who has donated** to a donation program can see its **Updates and Resources** (no Events tab on donation programs) and gets **push notifications for new updates**; before donating, those tabs say "Make a donation to see updates…". Volunteer programs that also accept donations keep their tabs for approved volunteers only |
| 27 | **More, profile, settings, impact (Flows 9–10, built from the Figma exports).** More menu: "Favourites" → **My Programs** (D10), **Qualifications** added (D8). **Edit Profile:** one "Full Name" field (first word = first name), **email read-only** (change via support), location as country → state → city. **Preferences** save instantly; **dark mode is saved but applied in a later release**; the **content preference filters the Home feed** (at least one of donation / volunteering stays on). **Security:** 2FA toggle, profile visibility, joined-programs and activity sharing, **Download My Data** (emailed link within 48 h), **Delete Account** (confirm popup improvised; signs out). **Support & Legal:** FAQs (search + expand), Contact Support and Report a Problem forms, Terms / Privacy / Guidelines shown in the app from the API. **My Impact:** tabs **Achievement** (impact totals + badges), **Certification** (certificates), **Activity** (impact history); certificate popup → Preview screen; **Download opens the PDF** (saving files needs `expo-file-system` / `expo-sharing`, not approved yet); Share → LinkedIn sheet |
| 28 | **Notifications (Flow 7, from the Figma exports).** List grouped **Today / Yesterday / Last week / Earlier**, blue icon per type, green dot = unread. Each card's **⋮ or a long press** → Mark as read / unread, Delete; header ⋮ → Mark all as read, Delete read. **Details:** icon (medal for badges), title, time, full message + a **main button per type** (View badge → "Badge earned" popup, View program, Read update, Rate program, View certificate...), "marked as read", **Delete Notification**; opening marks it read. **Badge earned popup** with **Share Achievements** (LinkedIn sheet); also opens when tapping an earned badge in My Impact. Organization-only notifications (e.g. "5 new volunteers have joined your program") stay on the web. **Push notifications** (`expo-notifications`) come with the API integration: remote push doesn't work in Expo Go and needs a development build |
| 29 | **Activity (Flow 8, from the Figma exports).** **Active** = approved programs that are running ("Active") or about to start ("Upcoming") + donations to programs still running; **History** = Completed, **Left** (approved, then withdrew), Cancelled + other donations (incl. to iVoluntia). Pending, waiting-list-under-review and not-approved requests stay in My Programs (D18). Header: **Total Programs** (ongoing + upcoming + completed) and **Total Donations**. **Activity details** by status: *ongoing / upcoming* → participation (role, date & time, location, hours offered), meeting card, About, **Directions & Preparations** (sheet: address + Open in Maps, directions, checklist), **Chat with Organizers** (WhatsApp / email / call sheet), **Withdraw from program**; *completed* → Your Impact (hours, events, Top Volunteer), Your Rating, **Download Certificate**, **Rate Experience** (or Edit Rating within 14 days); *left* → **Join again** (Figma "Join": rejoin a program you left, while it's still open and not full; a new request is reviewed as usual; answers open question 5); *cancelled* → the organizer's reason; *donation* → amount, date, recipient, payment method, message, **View Impact Report** (= the program's Updates, which donors can read, D26), **Download receipt** (receipt drawn in the app + Share; the PDF comes with the API and expo-file-system). Every details screen also has **View program**. **Rate screen** (2991:1053): stars + optional private comment, Submit / Skip for now; editing keeps the original date so the 14-day window doesn't restart |
| 30 | **Global states.** **Offline:** detected with `expo-network` (an Expo module that works in Expo Go; the netinfo library isn't needed). A dark strip **"You're offline. Showing saved information."** under every header (not a top banner over the header, which would cover the title and back arrow). Screens keep what's already loaded; a screen that never loaded shows **"You're offline"** (wifi icon) with Try again; everything on screen **reloads by itself** when the connection returns. Actions (join, donate, save...) **fail straight away** with "You're offline…" instead of spinning; nothing is queued. **Session expired:** when the API says the session is over (after a failed token refresh), the app signs out, clears cached data and Login shows **"Your session has expired"**. A wrong password on Login is not treated as an expired session. Offline and expired-session errors are not retried. **Developer tools** (More, debug builds only): Simulate offline, Make 30% of requests fail, Expire my session, Component gallery |
| 31 | **Dark mode palette.** No dark design in Figma, so the palette is derived from the light tokens (`darkColors` in `src/theme/colors.ts`, table in DESIGN_TOKENS.md). Near-black page `#121214`, lighter cards `#1E1E22`, brand blue kept for buttons, a lighter blue (`primaryText`, Blue 400) for blue text and icons, since brand blue fails contrast on dark. Text and status colours checked against WCAG AA. Needs the designer's approval; switching dark mode on (theme provider, converting styles, Light / Dark / Follow phone setting, saved on the phone + `PATCH /api/me/preferences`) is still to do |
| 32 | **Dark mode on (client side).** Preferences → App Theme → **Appearance: Same as phone (default) / Light / Dark**. Applies instantly, everywhere, including the phone's own pop-ups, date picker and keyboard. Saved **on the phone** (`expo-secure-store`), so it's right at launch and on the login screens, and in the account preferences (`theme: system | light | dark`, mocked until the endpoint exists). When the endpoint arrives: after login, if the phone has never been set, take the account value; afterwards the phone's choice wins and is sent to the server. Colour fixes: blue text and icons use `primaryText`; logos sit on a white tile; the photo viewer stays black; the certificate stays white; the radio border used a raw colour (now a token) |
| 33 | **Keeping both sides when the other is thin (growth).** *Volunteers:* (a) **Program alerts**: "Notify me" by state + causes (max 10), offered at the end of the Home feed and in its empty states, managed in More → Program Alerts; matching programs trigger a `program_match` notification. (b) **Invite an organization**: name + email or phone (+ optional contact, city, note); the team follows up and the volunteer gets a shareable sign-up link credited to them. (c) **Log volunteering done elsewhere** (Activity +): title, organization, date, hours (0.5–24), cause, details; shown as **Self-reported**, never counted as verified hours, certificates or hours badges; deletable. (d) **My Volunteer Profile** (More → Impact): verified experience, self-reported entries, badges, skills and causes; **shareable only when the profile is public**. (e) **iVoluntia challenges**: programs run by iVoluntia ("iVoluntia Challenge · join instantly"), no hours to offer, no review; done = **photo proof + hours**, verified by the iVoluntia team. *Organizations:* (f) **invitation links / QR codes** for their own members: opening one shows "X invited you" and the request is **approved straight away** once the program's required documents are provided (organizations can turn auto-approval off; invalid or expired codes fall back to a normal request); links opened while logged out reopen after login. (g) **Matching**: new programs notify volunteers whose interests, location or alerts match (preference "New programs matching my interests"), and organizations can **invite volunteers** who allow it (max **100 per organization per day**) (privacy "Let Organizations Invite Me") → `program_invite` notification |
| — | Missing screens/states in §3: **approved**, to be improvised in the existing style |

## 4a. Original questions (for reference)

1. **Font:** most screens use **Open Sans**, but "Choose role" (1.5) uses **Clash Display** and a couple of stray layers use Inter. Should I use Open Sans everywhere? *(Recommended.)*
2. **Primary colour:** the style-guide swatch labelled PRIMARY is `#42A5F5`, but every screen uses `#0E68DC` (the "Blue 500" scale). I'm going with `#0E68DC`.
3. **"Organization" option on Choose role:** this is a volunteer app. If someone picks Organization, should the app show a "Use the web dashboard" message, or should the option be removed?
4. **Completed program (4.4)** shows a "Join Now" button. Should it be disabled, or replaced with "Program ended"?
5. **Activity details "Join" (8.4):** does this mean an upcoming program the user saved but hasn't joined? Or is it an approved request that needs a final confirmation? → **Answered:** it rejoins a program you left (decision 29).
6. **Button height:** auth screens use 45 px and in-app screens use 48 px. Should I standardise on 48? *(Recommended for touch targets.)*
7. **More tab icon:** the hamburger on Home vs the grid on More. Which one?
8. **RANDOM IDEAS strip:** OK to ignore it, apart from borrowing the Change-language screen?
9. **Payments and social login:** for this phase I'll mock Paystack/Flutterwave/Interswitch/bank transfer and Google/Apple sign-in (fake success after a delay). Real integration comes with the API phase. OK?
10. **Chat with organizers:** in-app chat (big scope) or an external link?
11. **Frame widths:** onboarding is drawn at 375 px and the app at 390 px. I'll build fluid layouts with a 16 px gutter (19 px on auth) so this doesn't matter. Just flagging it.

---

## 5. Implementation checklist

### Flow 1 — Onboarding & Auth ✅ built (awaiting device review; real illustrations/logo pending export)
- [x] 1.1 Splash · [x] 1.2–1.4 Intro carousel · [x] 1.5 Choose role (+ Organization info dialog)
- [x] 1.6 Login · [x] 1.7 Sign up · [x] 1.8 Verify email · [x] 1.9 Verify phone
- [x] Forgot password* · [x] 1.10 New password · [x] Reset success* · [x] 1.11 Account created
- Routes: `app/index.tsx` (splash), `app/(auth)/{intro,choose-role,login,sign-up,verify,forgot-password,new-password}.tsx`
- Mock rules: OTP `123456` (6 digits since D21); `fail@ivoluntia.com` → login error; `taken@ivoluntia.com` → email taken; Google/Apple from Sign up = new account (→ profile setup), from Login = existing account (→ Home)
- Copy changes vs Figma: intro lorem replaced with real copy; "Don’t an account?" → "Don’t have an account?"; Sign-up subtitle "Welcome back…" → "Join iVoluntia…"

### Flow 2 — Profile setup ✅ built (awaiting device review)
- [x] 2.1 Bio data · [x] 2.2 Location · [x] 2.3 Interests · [x] 2.4 Skills · [x] 2.5 Photo & bio · [x] 2.6 Complete
- Routes: `app/(app)/setup/{bio-data,location,interests,skills,photo,complete}.tsx` (only reachable while setup is unfinished)
- Each step saves through `profileService` as you go; locations/interests/skills come from `lookupService` (mocked; API endpoint to replace)
- Changes vs Figma: interests/skills use a searchable chip cloud instead of a dropdown list; photo/bio step is optional ("Skip for now"); minimum age 13 for date of birth

### Flow 3 — Home ✅ built (awaiting device review)
- [x] 3.1 Programs list · [x] 3.2 Date filter (+ calendar range) · [x] 3.3 Location filter · [x] 3.4 Interest filter · [x] 3.5 Foundation filter · [x] Search results*
- [x] Bottom tabs (Home / Activity / More) · ~~Account-under-review banner~~ (removed, decision 7) · [x] Unread dot on bell
- Routes: `app/(app)/(tabs)/{home,activity,more}.tsx`; placeholders for `programs/[id]`, `notifications`, `donate`, Activity and More until their flows
- Changes vs Figma: filters open as bottom sheets (not small dropdowns) for easier tapping; search results reuse the feed with a "N programs for …  · Clear all" row; tab icon for More uses the hamburger (as on Home/Activity)

### Flow 4 — Program details ✅ built (awaiting device review)
- [x] 4.1–4.4 Details (open / pending / participant / completed) · [x] 4.5 Joined volunteers · [x] 4.6–4.8 Join modals · [x] 4.9–4.11 Withdraw flow
- [x] Join: provide documents* (BRD) · [x] "What you’ll need" section* (BRD) · [x] Meeting status card* (BRD) · [x] Cancel pending request*
- Routes: `app/(app)/programs/[id]/{index,join,withdraw,volunteers}.tsx`
- Services: `participationService` (joinProgram, withdraw, getProgramVolunteers), `qualificationService` (types, upload rules, my qualifications, upload, delete); shared in-memory mock DB in `src/services/mockDb.ts`
- Mock data to try: **Vaccine Equity** (CV & Certification + meeting; a CV is already saved) · **Girls in STEM** (CV) · **Mental Health Walk** (Certification & ID, nothing saved) · **Tree Planting** (no documents → request sent) · **Youth Digital Skills** (already a participant) · **Elderly Care** (pending, meeting scheduled) · **Books for Change** (completed) · donation programs show "Donate"
- Changes vs Figma: CTA pinned at the bottom of the screen (always reachable on long pages); favourite heart added to the header; "Request Pending Approval" shows a success tick and mentions the meeting when relevant; "Already joined" second button reads "View Activity" (fits the 2-button modal); leaving success shows "Ok" only: "Rate your experience" comes with the Rate screen in Flow 8

### Flow 5 — Organization ✅
- [x] 5.1 Org details · [x] 5.2–5.3 Report · [x] 5.4 Submitted · [x] Contact admin* · [x] All programs by organization*
- Routes: `app/(app)/organizations/[id]/{index,report,programs}.tsx`; opened by tapping the organization name on Program details
- Changes vs Figma: **Contact admin** button (sheet: WhatsApp / Email / Call, opens the phone's apps) · **"See all programs (N)"** after the first 3 programs · the email row is tappable · "Other" makes the details box required · reports go to the iVoluntia team, and reporting the same organization twice shows "already reported"
- Mock data: HopeSpring (4 programs) and The Gates Foundation (5) show "See all programs"; Green Earth has 3

### Flow 6 — Donations ✅
- [x] 6.1 Donation details ("Donation Needed" + progress; "Donations closed" once ended) · [x] 6.2–6.3 Make a donation (program) · [x] 6.4 Donate to iVoluntia · [x] 6.5 Redirecting · [x] 6.6 Success · [x] Payment failed* · [ ] My donations* and [ ] Receipt* → Flow 8 (Activity)
- Route: `app/(app)/donate.tsx` (`?programId=` for a program; none = iVoluntia)
- Changes vs Figma: presets ₦500 / 1,000 / 2,000 / 5,000 / 10,000 / 20,000 (Figma repeats ₦5,000); payment logos left out until we have the brand assets; Continue shows the amount ("Continue · ₦5,000")
- Mock rules: minimum ₦100; **₦4,040 fails** (to see "Payment Not Completed"); every method goes through the same mocked redirect, no browser opens

### Flow 7 — Notifications ✅ (decision 28)
- [x] 7.1 List (grouped, unread dot, ⋮ / long-press menu, header menu) · [x] 7.2 Details (main button per type, delete) · [x] 7.3 Badge earned popup + share · [ ] Push notifications (with the API; needs a development build)
- Changes vs Figma: menu also has Mark as unread; header ⋮ = Mark all as read / Delete read; badge medal is an icon until the artwork is exported; "New Volunteers Joined" left out (organization notification)

### Flow 4b — Program tabs (decision 11)
- [x] Tabs: Overview · Updates · Events · Resources (`?tab=` opens one directly) · [x] Goals with progress · [x] Donations progress + Donate on volunteer programs · [x] Joined / requested date · [x] Past-meeting state · [x] "N new" badge on cards
- Links, files, directions and meeting links open with React Native `Linking` (no new library). Later options: `expo-web-browser` (in-app browser), `expo-calendar` (Add to calendar), event reminders with Flow 7 notifications
- Mock data: **Youth Digital Skills** (joined, 2 unread updates, accepts donations) · **Greening the Future** (Join Now + Donate) · **Girls in STEM** (under review, meeting held yesterday) · **Elderly Care** (under review, meeting upcoming) · **Vaccine Equity** (goals: 1 achieved, 1 in progress, 1 not started)

### Decision 14 — Waiting list ✅
- [x] Waiting-list wording on button, popups, card badge, details line and footer · [x] "Waiting list" chip in My Programs
- Mock data: **Food Bank** (waiting list, approved) · **Girls in STEM** and **Elderly Care** (waiting list, under review) · **Community Health Outreach** (started today, under review) · **Youth Digital Skills** (started, joined)

### Decision 19 — Sharing (mobile part) ✅
- [x] Share icon on Program details → Share sheet: **Share on LinkedIn** (opens LinkedIn's share page with the tracked link) · **More options** (system share menu)
- [x] Reusable `ShareSheet` (program now; badges / certificates later) · `sharingService.createShareLink` (mocked) · `WEB_BASE_URL` (placeholder `https://ivoluntia.com`, set `EXPO_PUBLIC_WEB_URL`)
- Previews on LinkedIn only appear once the web pages below exist

### Decisions 22–23 — Gallery & Promoted ✅
- [x] `ImageGallery` (swipe, dots) on program cards and details · [x] `PhotoViewer` full screen from details · [x] "Promoted" label on cards + promoted programs first on Home (**dormant until Release 2**)
- Mock data: most programs have 4 photos; **Books for Change** 2; **Food Bank** 1 (no swiping). No promoted programs in v1

### Extra — My Programs (built early)
- [x] My Programs screen (`app/(app)/my-programs.tsx`), reached from the temporary More screen; Flow 9 puts it in the real More menu
- Mock data: Youth Digital Skills (joined) · Elderly Care (under review) · Beach Clean-up (not approved) · Vaccine Equity + Food Bank (favourites)

### Flow 8 — Activity ✅ (decision 29)
- [x] 8.1–8.2 My activity / My history · [x] 8.3–8.6 Activity details (ongoing, upcoming, completed, left, cancelled, donation) · [x] 8.7 Rate · [x] Receipt* · [x] Impact report* (program Updates) · [x] Directions*
- Routes: `app/(app)/(tabs)/activity.tsx`, `app/(app)/activity/[id]/{index,receipt}.tsx`, `app/(app)/programs/[id]/rate.tsx`
- Changes vs Figma: "Join" on a left program reads **Join again**; Activity details add **View program**, hours offered, the meeting card, Your Impact and Your Rating; donation "Payment Method" uses the provider's label; the "How was …?" notification opens the Rate screen
- Mock: Active = Youth Digital Skills (ongoing), Food Bank (upcoming), Clean Water donation · History = Books for Change (completed, rate it), Greening the Future (left, Join again), Marathon (cancelled), donation to iVoluntia

### Flow 9 — More ✅ (decision 27)
- [x] 9.1 More · [x] 9.2 Profile · [x] 9.3 Edit profile · ~~9.4 Favourites~~ (My Programs, D10) · [x] Qualifications* (D8) · [x] 9.5 Preferences · [ ] Language* (not in v1)
- [x] 9.6 Security · [x] 9.7 Change password · [x] 2FA toggle* · [x] Privacy settings*
- [x] 9.8 Support & legal · [x] FAQ* · [x] Contact* · [x] Report problem* · [x] Terms / Privacy / Guidelines*
- [x] 9.9 Log out · [x] 9.10 Delete account (improvised popup) · [x] Download my data*
- Mock rules: current password `wrongpass` is rejected; turning both content preferences off keeps the other one on

### Flow 10 — Impact ✅ (decision 27)
- [x] 10.1 My impact (Achievement / Certification / Activity) · [x] Badges* · [x] 10.2 Certificates · [x] 10.3 Certificate popup · [x] 10.4 Preview (certificate drawn in the app)
- Changes vs Figma: Achievement shows impact totals + badges; the history moved to the Activity tab; the certificate is drawn from real data instead of the placeholder drawing

### Decision 33 — Growth features ✅ (mobile part)
- [x] Program alerts (list, new, Home feed card + empty states) · [x] Invite an organization · [x] Log volunteering (self-reported) + details/delete · [x] My Volunteer Profile + share · [x] iVoluntia challenges (instant join, proof card) · [x] Invitation links (banner, instant approval, kept through login) · [x] `program_match` / `program_invite` notifications · [x] Preference + privacy switches
- Routes: `alerts/{index,new}`, `suggest-organization`, `activity/log`, `profile/volunteer`, `app/+native-intent.tsx`
- Mock: challenges = Clean Your Street, Read to a Child, Design a Flyer (iVoluntia); invitation = the "You're invited!" notification (Vaccine Equity, code INV-GATES7); one self-reported entry (Sunday school teaching)
- Not in Figma: all of it; designs can replace these screens later without changing the services

### Global states ✅ (decision 30)
- [x] Skeleton loaders · [x] Empty states · [x] Error/retry (offline version included) · [x] Offline strip · [x] Session expired* · [x] Developer tools (debug builds)
- Consistency pass: every data screen has loading / empty / error states; filter sheets and the Edit Profile country list now show errors too (they looked empty before)
- Still open: permission prompts with a short explainer (photo upload asks the OS directly today; push comes with expo-notifications)

---

## 6. Web portal and API

Web and backend parts of these decisions live in their own documents, for their own readers:
- [WEB_PORTAL.md](WEB_PORTAL.md): what organization admins and the iVoluntia super admin do on the web (program setup and lifecycle, request review, meetings, updates/events/resources, attendance and impact, ratings, sharing, catalogues, reports).
- [API_NOTES.md](API_NOTES.md): endpoints, rules and error codes by area, background jobs and notification triggers. Becomes `ENDPOINTS.md` in Stage 4.
