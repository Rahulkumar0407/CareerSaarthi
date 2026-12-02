---
name: CareerSaarthi
description: A monochrome career field guide — black ink, white paper, real maps, and one clear next step.
colors:
  paper: "#fafafa"
  card: "#ffffff"
  ink: "#0a0a0a"
  ink-secondary: "#171717"
  muted: "#f4f4f5"
  muted-ink: "#6b7280"
  line: "#e5e5e5"
  field-rule: "#d4d4d4"
  action: "#0a0a0a"
  action-text: "#fafafa"
  status-ink: "#171717"
typography:
  display:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.15rem"
    fontWeight: 500
    lineHeight: 1.01
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  ui:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0em"
  body-small:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  caption:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.13em"
  micro:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.13em"
  wordmark:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  document:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0em"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  card: "24px"
  panel: "40px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.action}"
    textColor: "{colors.action-text}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "44px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  nav-link-active:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
---

# Design System: CareerSaarthi

## Overview

**Creative North Star: "The Monochrome Field Guide"**

CareerSaarthi is a career guide drawn on white paper with black ink. The interface is built on a single monochrome scale: near-white ground, pure white surfaces, black actions, gray rules, and archival survey maps rendered in grayscale. The restraint is the point. The visitor should feel that the product is a precise instrument, not a colourful dashboard of disconnected AI generators.

The system is derived from the Watchline reference: Google Sans Flex, generous 24px cards with one soft shadow, 12px controls, pill-shaped actions, and a large centered landing panel. The grid and product patterns stay familiar. Expression lives in the archival map imagery, the plotted route, and the typographic scale — never in colour, gradients, glass, or invented proof.

Light is the default and the intended first impression. A dark monochrome theme mirrors the same tokens for users who choose it. The résumé output documents are the one exception: they keep their own editorial template accents because they are documents, not app chrome.

**Key Characteristics:**
- Monochrome ink and paper: #0a0a0a on #fafafa, white cards, gray rules.
- One action style: a black pill; white outline pills for secondary actions.
- Google Sans Flex for the product; Playfair Display only inside résumé documents.
- 24px cards with a single soft shadow; 12px inputs; 40px marketing panels.
- Real archival survey maps in grayscale, with a plotted route line.
- Tabular numerals for every score, date, count and salary.

## Colors

**The Monochrome Rule.** The product uses black, white and gray only. If a screen needs emphasis, use weight, size, position or a surface step — never a hue.

### Primary
- **Ink Action** (#0a0a0a): the primary button fill, the active route, the logo mark. In dark mode it inverts to near-white (#fafafa).
- **Ink** (#171717): icons, links, control points and strong type.

### Neutral
- **Paper** (#fafafa): the page ground.
- **Card White** (#ffffff): cards, popovers and document paper.
- **Mist** (#f4f4f5): secondary surfaces, active nav and quiet chips.
- **Graphite** (#6b7280): secondary text and metadata.
- **Rule** (#e5e5e5): card borders, dividers and table rules.
- **Field Rule** (#d4d4d4): input borders, one step darker than a card rule.
- Dark mode swaps paper for #0a0a0a, cards for #141414, ink for #fafafa, and rules for #262626.

### Status
Status is communicated with icon, label and weight, not hue. Success and error both use ink; warning uses graphite. The only non-monochrome pixels are third-party brand marks such as Google's sign-in button and the colours inside résumé documents, which are content.

## Typography

**Display Font:** Google Sans Flex (variable 300–800; with ui-sans-serif, system-ui)
**Body Font:** Google Sans Flex
**Document Font:** Playfair Display 700, inside résumé documents only.

**Character:** Google Sans Flex is geometric, calm and highly legible; it carries the entire product with one voice. Weight 500 is the display weight, 400 for body, 600 only for small labels and wordmarks. Playfair belongs to the document output, where a serif signals "this is a résumé".

### Hierarchy
- **Display** (500, 66px max, 1.01, -0.035em): the landing hero only.
- **Headline** (500, 36px desktop / 30px mobile, 1.06, -0.03em): page titles, one per route.
- **Title** (500, 24px, 1.25): card and section titles.
- **Body** (400, 16px, 1.55): paragraphs, capped at 65–75ch.
- **Body small** (400, 15px, 1.5): dense rows, card notes.
- **Caption** (400, 13px, 1.45): metadata, image credits, helper text.
- **Label** (600, 12px, 0.13em uppercase): field groups and footer column titles.
- **Micro** (600, 11px, 0.13em uppercase): legend chips and dense metadata.

### Named Rules
**The One Voice Rule.** Google Sans Flex runs the product. Playfair appears only inside a résumé document. Any other serif on a product screen is a bug.

## Layout

The product is a centered column: 1280px of content inside a 1360px max container with 20/28/40px side padding. The marketing landing uses a 1280px hero panel with 40px corner radius; the app uses a 64px sticky header and a shared footer. Page content uses 32px vertical padding, cards 24px internal padding, and sections 64–144px of separation.

The shell keeps four destinations: Dashboard; Résumé, Interview and Explore as menus. From 980px up the destinations are visible in the bar; below that they move into a right-hand sheet with 44px rows. The app footer is a centered 1152px block with four equal columns. The landing footer is a centered 1024px block with a centered, fading wordmark.

The responsive contract: 390px phone, 768px tablet, 1024px laptop and 1440px desktop. Every route was checked at all four widths with no horizontal overflow; headings stay within two lines; the primary actions keep 44px targets.

## Elevation & Depth

The system uses exactly one shadow: a soft card shadow (`0 1px 2px rgba(13,15,13,0.04), 0 18px 44px rgba(13,15,13,0.05)`). It separates white cards from the near-white ground without a heavy border. In dark mode the same geometry uses black shadow. Buttons, inputs and the header are flat. There are no glows, coloured halos or stacked shadow systems.

**The One Shadow Rule.** A card may sit on the paper with the card shadow. Nothing else casts one.

## Shapes

Actions are pills; controls are 12px rounded; cards are 24px; the landing hero and closing panels are 40px. Dividers are 1px. The route line is a 1px dark line with a white casing on a grayscale map. The system never uses blobs, 3D forms, glass panels or coloured gradient text. The one gradient allowed is the neutral paper gradient of the landing hero, plus the footer wordmark's fade to transparent.

## Components

### Buttons
- **Shape:** pill, 44px default height, 48px for large, 44px icon.
- **Primary:** black fill, white text. In dark mode it inverts to white fill with black text. One per view.
- **Secondary:** white pill with a 1px rule; hover to mist. Ghost controls use mist on hover.
- **Focus:** 2px ink ring at 2px offset. Disabled at 50%.

### Chips
- **Style:** pill, 12px label, mist background for neutral; white with a rule for metadata. Active states use ink, not colour.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** white on paper; #141414 on #0a0a0a in dark.
- **Shadow Strategy:** the single card shadow.
- **Border:** 1px rule.
- **Internal Padding:** 24px; 20px on phone.

### Inputs / Fields
- **Style:** 44px tall on touch, 40px from 640px up; 12px radius; 1px field rule; transparent or faint mist ground.
- **Focus:** ink border plus a 3px ink ring at 20%.
- **Labels:** sentence case 14px medium; hints and errors below the field.

### Navigation
- **Style:** 64px solid paper bar with a 1px rule, 17px semibold wordmark, black circular compass mark.
- **Active:** mist pill in the app; a 2px ink underline on the landing. Menus use white popovers with a 1px rule.
- **Mobile:** the wordmark, theme toggle and a 44px sheet trigger. The sheet uses 44px rows.

### Signature: The Plotted Route
A grayscale archival survey map with a black route line, white casing, numbered control points and a dashed run to a diamond destination. On the landing it is interactive: the four stage buttons and the map points update the route overview. The route is the product's one expressive move; it is never repeated as a decorative background on app pages.

## Do's and Don'ts

### Do:
- **Do** keep the interface monochrome; use weight, size and surface tone for emphasis.
- **Do** use the black pill for the single primary action and white pills for everything secondary.
- **Do** use Google Sans Flex everywhere; Playfair only in a résumé document.
- **Do** keep cards at 24px with the one card shadow and a 1px rule.
- **Do** show real data or an honest empty state; label generated and sample content.
- **Do** keep touch targets at least 44px on mobile and 24px minimum on desktop.
- **Do** verify every route at 390, 768, 1024 and 1440.

### Don't:
- **Don't** introduce a brand colour, gradient button, coloured glow or coloured icon set.
- **Don't** colour the archival map; it ships in grayscale.
- **Don't** use Playfair or any serif outside a résumé document.
- **Don't** add a second shadow or a hard offset shadow.
- **Don't** invent testimonials, outcome numbers, match scores or salary data.
- **Don't** use a card grid as the page structure when a simple list or statement does the job.
