# iVoluntia Mobile — Design Tokens

Taken from the Figma file `KodFdXP25OImC03piObvVs`: the screens actually used (Home 1775:63, Login 2619:17002, Choose role 2619:17055, Program details 1867:302, My activity 4341:1284, More 2640:929, Join modal 3198:8034), Figma variables, and the Style Guide page (`0:1`, Typescale `56:92`).

Rule: **screens win over the style guide.** Where they disagree, I note it.
Values marked *(est.)* were read from screenshots, not exact layer data. I'll confirm them per screen during Stage 3.

These map 1:1 to `src/theme/` in Stage 2.

---

## Colors

### Brand: Blue (primary)
The style-guide swatch labelled "PRIMARY" is `#42A5F5`, but **no screen uses it**. All CTAs, links and active tabs use `#0E68DC`, which is "Blue 500" in the style guide's blue scale.

| Token | Hex | Usage |
|---|---|---|
| `blue50` | `#E6F0FB` | Subtle tint backgrounds |
| `blue100` | `#BFD8F7` | |
| `blue200` | `#99C0F2` | |
| `blue300` | `#73A7EE` | |
| `blue400` | `#4D8FE9` | |
| **`blue500` / `primary`** | **`#0E68DC`** | Buttons, links, active tab, stats card, selected chips, radio |
| `blue600` | `#0C59BB` | Pressed state |
| `blue700` | `#0A4A9A` | |
| `blue800` | `#073B78` | |
| `blue900` | `#052C57` | |
| `primaryLink` | `rgba(14,104,220,0.9)` | "Create an Account" / "Log in" inline links |
| `primaryBorderSubtle` | `rgba(14,104,220,0.2)` | Selected radio outer ring |

### Text (Material 3 neutral refs used as Figma variables)
| Token | Hex | Figma name | Usage |
|---|---|---|---|
| `textPrimary` | `#141218` | M3/ref/neutral/neutral6 | Titles, card headings, body on cards |
| `textSecondary` | `#322F35` | neutral20 | Card meta (org, location, date), descriptions |
| `textTertiary` | `#79767D` | neutral50 | Placeholders in search, modal body (italic) |
| `textTabInactive` | `#211F26` | neutral12 | Inactive tab labels |
| `textOnSurface` | `#1D1B20` | neutral10 | |
| `textAuthHeading` | `#303030` | — | Auth/onboarding titles |
| `textAuthSubtitle` | `rgba(48,48,48,0.8)` | — | Auth subtitles |
| `textLabel` | `#4D4D4D` | — | Form field labels |
| `textPlaceholder` | `rgba(77,77,77,0.5)` | — | Input placeholders |
| `textMuted` | `rgba(0,0,0,0.5)` | — | "Or with" divider text |
| `textStrong` | `#0D0D0D` | Grey /20 | Activity card dates |
| `textOnPrimary` | `#FFFFFF` | — | Text on blue |
| `black` | `#000000` | Label Color/Light/Primary | Section titles on More |

### Surfaces & borders
| Token | Hex | Usage |
|---|---|---|
| `background` | `#F5F5F5` | Screen background (Home, details, More) |
| `backgroundAlt` | `#F9F9F9` | My activity background |
| `surface` | `#FFFFFF` | Cards, headers, tab bar, auth screens, chips on grey |
| `surfaceInput` | `#FEFEFE` | Radio cards (Choose role) |
| `borderInput` | `#C9C9C9` | Text inputs, social buttons (0.5 px). Figma var "Grey 800" |
| `borderChip` | `#AEA9B1` | Filter chips, outline segmented tab (1 px). neutral70 |
| `borderSearch` | `#79767D` | Search field (1 px) |
| `borderCard` | `#E9EBED` | Radio cards (1 px) |
| `divider` | `#E6E0E9` | List dividers. neutral90 |
| `dividerAlt` | `#C0C0C0` | Section dividers on details. Figma var "Grey /30" |
| `imagePlaceholder` | `#D9D9D9` | Behind images while loading |
| `overlay` | `rgba(0,0,0,0.5)` *(est.)* | Modal backdrop |

### Semantic (style guide, Base row)
| Token | Hex | Notes |
|---|---|---|
| `success` | `#66BB6A` | Success-modal check icon *(est.)* |
| `successTint` | `#E0F1E1` | |
| `warning` | `#FFA726` | "Pending" states |
| `warningTint` | `#FFEDD4` | |
| `error` | `#EF5350` | Validation, destructive buttons |
| `errorTint` | `#FCDDDC` | |
| `danger` | `#FF0000` | "Log Out" text uses pure red in Figma. I recommend mapping it to `error` |
| `star` | `#F2C94C` *(est.)* | Rating stars |
| `notificationDot` | `#FF0000` *(est.)* | Bell badge dot |
| `disabledBg` | `#E0E0E0` *(est.)* | Disabled button (Donation Continue) |
| `disabledText` | `#A1A1A1` *(est.)* | |

Each semantic colour has a full 10–100% tint ramp in the style guide (`#D9EDFD`…`#0D2131` blue-ish, `#E0F1E1`…`#142515` green, `#FFEDD4`…`#332108` orange, `#FCDDDC`…`#301110` red, `#D9D9D9`…`#0D0D0D` grey). I'll only add ramp steps when a screen needs them.

> Also in the style guide but **unused on mobile**: a purple ramp (`#C70CE7` normal) and the M3 purple scheme (`#EADDFF`). Not included.

---

## Typography

**Font family: Inter** (Regular 400, Medium 500, SemiBold 600, Bold 700, Light 300, Italic).
- **Decision 2026-11-09:** the product owner chose **Inter** over Figma's Open Sans after reviewing it on device (Open Sans felt off and too heavy/light). This intentionally departs from Figma.
- Loaded with `@expo-google-fonts/inter`.
- Sizes and line heights still follow the Figma text styles. **Weights and letter-spacing are re-balanced for Inter** (Medium for labels, tighter tracking), as in the table.
- SF Pro appears only in the fake iOS status bar. Ignored, since the real OS status bar is used.

### Type scale (Figma text styles → theme names)
| Theme token | Figma style | Weight (Inter) | Size / Line height | Letter spacing | Used for |
|---|---|---|---|---|---|
| `headline` | Headline Emphasized/30 | 700 | 24 / 32 | -0.3 | Large numbers, rare headings |
| `titleLarge` | Title Emphasized/Title/10 | 600 | 20 / 28 | -0.2 | Auth titles ("Login"), stat values |
| `titleModal` | — | 600 | 18 / 24 | -0.1 | Modal titles ("Join Program?") |
| `title` | Title Emphasized/Title/20 | 600 | 16 / 24 | -0.1 | Screen header titles, card titles, section headings |
| `button` | Body Large Emphasis/10 | 600 | 16 / 24 | 0 | Modal & auth buttons |
| `buttonCompact` | Label Emphasis/10 | 600 | 14 / 20 | 0 | In-app primary buttons ("Join Now") |
| `bodyLarge` | Bodycopy/10 | 400 | 16 / 24 | 0 | |
| `body` | Bodycopy/20 | 400 | 14 / 20 | 0 | Card meta, list rows, descriptions |
| `bodyLong` | — | 400 | 14 / 22 | 0 | Multi-line paragraphs |
| `bodyStrong` | Body Large Emphasis/20 | 500 | 14 / 20 | 0 | Emphasised body text |
| `inputLabel` | — | 500 | 14 / 20 | 0 | Form field labels |
| `label` | Label/10 | 500 | 14 / 18 | 0 | Chips, "View details", "Search", Donate |
| `labelSmall` | Label/20 | 500 | 12 / 16 | 0.1 | Tab labels, status pills, skill chips |
| `caption` | Bodycopy/30 | 400 | 12 / 16 | 0.1 | Placeholders, helper text, "10+ already joined" |
| `captionLight` | — | 400 | 12 / 16 | 0.1 | "Forgot password?", "Don't have an account?" |
| `overline` | Label/30 | 400 | 11 / 16 | 0.2 | Tiny meta |

Sizes in use: **11, 12, 13, 14, 16, 18, 20, 24**.

---

## Spacing

Base unit 4. Values seen in auto-layout gaps and paddings:

| Token | px | Typical use |
|---|---|---|
| `xxs` | 2 | Logo-to-text gap |
| `xs` | 4 | Icon-to-label inside chips |
| `sm` | 8 | Card inner gaps, chip padding, header items |
| `md` | 12 | Section inner gaps, chip rows |
| `lg` | 16 | **Screen gutter (app)**, card gaps, More card gaps |
| `xl` | 24 | Section separation on details, button horizontal padding |
| `xxl` | 32 | Modal body → buttons |
| `xxxl` | 40 | Auth form → "Or with" |
| `huge` | 60 | Details content → CTA |

- **Screen gutter:** 16 px on in-app screens (358 content on 390), **19 px** on auth/onboarding (337 on 375).
- **Card padding:** ~10–11 px horizontal, 9–17 px top (program cards 11/17, More cards 10, activity cards 7/9).
- **List item gap:** 8–16 px between cards.
- **Tab bar:** padding 10, icon-to-label 5, items spaced ~50–55.
- **Header:** white, ~105 px including status bar (content row ≈ 24 px tall); Home header 160 px with search.

## Sizes
| Token | px | Use |
|---|---|---|
| `inputHeight` | 45 | Text inputs, social buttons, radio cards |
| `buttonHeight` | 48 | In-app & modal buttons (auth uses 45; recommend 48 everywhere) |
| `chipHeight` | 40 | Filter chips |
| `pillHeight` | 25–30 | Status / skill chips |
| `icon` | 24 | Default icon |
| `iconSm` | 16–20 | Inline meta icons |
| `avatarSm` | 25 | Joined-volunteer stack (overlap 11–12) |
| `avatarMd` | 35 | Home greeting |
| `avatarLg` | ~85 *(est.)* | Profile |
| `thumb` | 56 | Activity card image |
| `cardImageHeight` | 130 | Program card image (244 on details) |
| `modalWidth` | 320 | Confirmation modals (340 for Delete Account) |

---

## Border radii
| Token | px | Use |
|---|---|---|
| `xs` | 6 | Social buttons, some chips, card images (6.5–7) |
| `sm` | 7 | Text inputs, radio cards |
| `md` | 8 | **Buttons**, filter chips, skill chips, thumbnails |
| `lg` | 12 | More cards, search field, stats card, status pill |
| `xl` | 16 | **Program/activity cards**, modals, "Active" pill on details |
| `full` | 1000 | Avatars, radio buttons, progress bar |

---

## Shadows / elevation
Most surfaces are **flat** (white cards on `#F5F5F5`, no shadow). The only explicit effect:

| Token | CSS (Figma) | React Native |
|---|---|---|
| `modal` | `0 4px 8px rgba(0,0,0,0.2)` | iOS: `shadowColor #000, shadowOffset {0,4}, shadowOpacity 0.2, shadowRadius 8`; Android: `elevation 6` |
| `sheet` *(proposed)* | same as modal, with negative y offset | For filter dropdowns / bottom sheets |

The style guide also defines a "Blur" effect component (2728:6767), used for the dimmed backdrop behind success modals.

---

## Iconography
Figma mixes Iconify sets: `mdi`, `uil`, `iconamoon`, `material-symbols`, `mingcute`, `solar`, `humbleicons`, `eva`, `prime`, `ci`, `weui`, `flowbite`.
**Plan for Stage 2:** export the specific SVGs used into `assets/icons/` and render them with `react-native-svg`, so they match Figma exactly. The alternative is `@expo/vector-icons`, which includes MaterialCommunityIcons (= `mdi`) but not most of the other sets.

## Imagery
- Program cover photos, org logos, avatars: dynamic (from the API / mocks). Figma placeholders are exported only as mock assets.
- Onboarding illustrations (3), success check, certificate artwork, badge art, payment-provider logos (Paystack, Flutterwave, Interswitch), Google/Apple logos: static, exported to `assets/images/`.

## Dark mode palette (decisions 31–32)

Not in Figma. Derived from the light tokens; the full list is `darkColors` in `src/theme/colors.ts`. Every token has a dark value, so screens keep using the same names.

| Role | Light | Dark | Why |
|---|---|---|---|
| Page background | `#F5F5F5` | `#121214` | Near-black, not pure black: less glare, cards can sit above it |
| Cards / headers / tab bar | `#FFFFFF` | `#1E1E22` | Lighter than the page, since shadows don't show on dark |
| Inputs | `#FEFEFE` | `#232328` | |
| Main text | `#141218` | `#ECEAF0` | 13.9:1 on cards |
| Secondary text | `#322F35` | `#CAC5CD` | 9.8:1 |
| Hints, dates | `#79767D` | `#938F99` | 5.2:1 (AA) |
| Buttons (fill) | `#0E68DC` | `#0E68DC` | Brand blue kept; white text 5.2:1 |
| Blue text, links, icons (`primaryText`, new) | `#0E68DC` | `#4D8FE9` | Brand blue is only 3.2:1 on dark cards; Blue 400 gives 5.1:1 |
| Blue tint (pills, icon circles) | `#E6F0FB` | `#16294A` | Dark, low-saturation so it doesn't glow |
| Success / tint | `#66BB6A` / `#E0F1E1` | `#81C784` / `#1E3321` | Lighter tone on a dark tint (6.7:1) |
| Warning / tint | `#FFA726` / `#FFEDD4` | `#FFB74D` / `#3D2C12` | 7.7:1 |
| Error, Log Out / tint | `#EF5350` / `#FCDDDC` | `#F28B82` / `#3D1A1A` | 6.5:1 |
| Dividers / card borders | `#E6E0E9` / `#E9EBED` | `#2E2C33` / `#2C2C31` | |
| Header icons (`black`) | `#000000` | `#ECEAF0` | `black` is the default icon colour, so it turns light |
| Offline strip (`inverseSurface`, new) | `#0D0D0D` + white text | `#ECEAF0` + dark text | Stays the opposite of the screen |
| Logo tiles (`logoTile`, new) | `#FFFFFF` | `#FFFFFF` | Organization logos are often dark on transparent |
| Photo viewer (`photoBackdrop`, new) | `#000000` | `#000000` | Photos always on black |

Rules:
- Blue **text and icons** use `primaryText`; blue **fills** use `primary`.
- Organization logos sit on a white tile (many are dark on transparent backgrounds).
- The certificate stays white, like paper (`<ThemeScope scheme="light">`).

### Using colours in code
- Styles with colours: `const useStyles = makeStyles((colors) => ({ ... }))`, then `const styles = useStyles()` inside the component (both themes are built once; the hook picks the current one).
- Colours in JSX (spinners, placeholders): `const { colors } = useTheme()`.
- Components that take a token name (`<Text color="textSecondary">`, `<Icon color="primaryText">`) follow the theme by themselves.
- Never import a palette directly in screens; `lightColors` / `darkColors` are for the theme itself.
- Photos are not dimmed.
