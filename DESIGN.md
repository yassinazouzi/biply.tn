---
name: Biply.tn
description: A clear digital service counter for Tunisian businesses.
colors:
  orange: "#FF6B35"
  orange-dark: "#DF4E23"
  ink: "#18212C"
  ink-soft: "#465160"
  muted: "#697584"
  paper: "#F7F8FA"
  white: "#FFFFFF"
  line: "#E4E7EB"
  green: "#22C55E"
  green-ink: "#166534"
typography:
  display:
    fontFamily: "Georgia, Times New Roman, serif"
    fontSize: "clamp(48px, 6vw, 76px)"
    fontWeight: 500
    lineHeight: 1.03
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    letterSpacing: "0.13em"
rounded:
  control: "8px"
  button: "9px"
  surface: "14px"
spacing:
  xs: "6px"
  sm: "9px"
  md: "14px"
  lg: "18px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "46px"
    padding: "0 18px"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    height: "46px"
    padding: "0 18px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "10px 12px"
  surface:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
---

# Design System: Biply.tn

## Overview

**Creative North Star: “The Living Service Ticket”** — an observed description of the implemented interface, not a user-selected concept.

Biply's visual system turns a familiar numbered paper ticket into a calm digital service counter. The landing page gives that ticket a generous editorial stage; working screens use denser, practical panels so a team can read queue state quickly during service. Orange carries the action and the ticket number, while dark ink anchors the kitchen and dashboard surfaces.

The underlying product commitment is a quick customer handoff: scan, follow, return when ready. Small orbit lines, notched ticket edges, thin dividers, and restrained movement support that idea without filling the page with decoration. French, English, and Arabic are supported; the Arabic choice changes the document direction to RTL.

**Key Characteristics:**
- A distinctive paper-ticket motif inside a light, operational interface.
- Editorial serif display headlines paired with a readable sans-serif interface face.
- Orange is reserved for actions, ticket identifiers, and selected accents.

## Colors

The orange and anthracite pairing is the requested brand palette; the additional neutrals, darker orange, and green are the values implemented in `src/app/globals.css`.

### Primary
- **Signal Orange** (`{colors.orange}`): Primary actions, ticket numbers, and small emphasis marks.
- **Deep Orange** (`{colors.orange-dark}`): Hover state and orange text on pale surfaces where the base orange needs stronger contrast.

### Neutral
- **Service Anthracite** (`{colors.ink}`): Main type, the kitchen feature surface, and customer-facing ticket detail.
- **Slate Ink** (`{colors.ink-soft}`): Supporting labels and secondary body copy.
- **Quiet Slate** (`{colors.muted}`): Helper text and metadata.
- **Counter Paper** (`{colors.paper}`): Light page background and ticket notch cut-outs.
- **Clean White** (`{colors.white}`): Cards, forms, and elevated small surfaces.
- **Divider Gray** (`{colors.line}`): Fine borders and separators.
- **Ready Green** (`{colors.green}`): Positive state indicators.
- **Ready Ink** (`{colors.green-ink}`): Legible text on pale ready-state fills.

**The Signal Rule.** Use orange for a clear action or queue signal; keep large reading surfaces neutral.

## Typography

- **Display Font:** Georgia (with Times New Roman, serif fallback)
- **Body Font:** Avenir Next (with Avenir, Segoe UI, sans-serif fallbacks)
- **Label/Mono Font:** No separate mono face is defined.

**Character:** The serif headline brings an editorial tone to the public landing page; the sans-serif stack keeps operational labels and forms familiar. The display style is not used as the working dashboard body face.

### Hierarchy
- **Display** (500, `clamp(48px, 6vw, 76px)`, line-height 1.03): Landing hero, with a smaller mobile clamp.
- **Headline** (700–850, 32–52px in section and page headings): Section titles and operational page headings.
- **Title** (650–750, 15–19px): Panel titles and compact card headings.
- **Body** (400, 15px, line-height 1.55): Default interface text; supporting public-page copy grows to 17px on wide screens.
- **Label** (700–800, 10–13px): Status and navigation labels. Eyebrows use 11px, 800 weight, 0.13em tracking, and uppercase.

**The Two-Voice Rule.** Keep Georgia for display headlines and the sans-serif stack for product controls, body copy, and metadata.

## Layout

The public site uses a centered shell capped at 1180px. Its desktop hero pairs copy with the ticket illustration; at 800px and below it becomes one column. The operational shell caps at 1160px and changes dashboard, kitchen, and two-column forms to a single column at the same breakpoint. The 480px breakpoint tightens ticket, metric, and location controls. Section spacing is generous on the marketing page and compact inside the service screens. RTL comes from the selected locale at the document root, while the responsive grids continue to use CSS grid and flex.

**The Service-Gaze Rule.** Keep live counts, ticket numbers, and status labels visible before secondary detail on work screens.

## Elevation & Depth

Depth is a restrained hybrid: hairline dividers and alternate surface fills establish structure; diffuse shadows lift the paper ticket and small floating status cards. Hover lift is subtle and reserved for buttons. Do not turn the default work panels into a stack of heavily shadowed cards.

### Shadow Vocabulary
- **Soft floating surface** (`0 14px 40px rgb(24 33 44 / 8%)`): Small floating labels and overlays.
- **Paper ticket** (`0 14px 40px rgb(24 33 44 / 12%)`): The signature ticket illustration.
- **Action hover** (`0 7px 16px rgb(223 78 35 / 18%)`): Primary button hover feedback.

**The Quiet-Lift Rule.** Use shadow to separate a floating ticket or transient control; use borders and tonal shifts for ordinary app panels.

## Shapes

Controls use gently rounded corners (8–9px); app surfaces use 14px corners, and the CTA band uses 16px. Pills and status tags are fully rounded. Borders remain thin and neutral. The public ticket is the signature silhouette: a slightly rotated card with semicircular side notches and a dashed divider.

## Components

### Buttons
- **Shape:** 9px corners, 46px minimum height, and 18px horizontal padding.
- **Primary:** Signal orange with white, bold text; on hover it deepens, lifts one pixel, and receives a restrained shadow.
- **Secondary:** White with a fine neutral border and anthracite text; hover changes the fill to pale gray.
- **Quiet:** Transparent with supporting ink; hover adds a pale gray fill.
- **Focus:** A visible 3px orange outline with a 3px offset.

### Chips
- **Tag:** White, thin neutral border, fully rounded, compact slate text.
- **Status:** State-specific pale fills; green marks ready, amber marks preparing, and gray marks waiting, picked-up, or cancelled.

### Cards / Containers
- **Corner Style:** 14px for ordinary surfaces; 9px for compact nested panes.
- **Background:** White on the pale page; the live product preview uses the light app surface.
- **Shadow Strategy:** Flat with a thin border for working panels; use the Elevation section's soft lift for the ticket and overlays.
- **Internal Padding:** Common surface padding is 21px; dense panes use 13–18px.

### Inputs / Fields
- **Style:** White fill, 1px light border, 8px corners, 44px minimum height, and 10px by 12px padding.
- **Focus:** Orange border and a soft orange 3px focus ring.
- **Disabled:** Gray fill and muted text; no shadow or hover lift.

### Navigation
- **Marketing:** A slim top bar with centered section links and grouped locale/account/actions; links turn deep orange on hover.
- **App:** A sticky white bar with compact links; the active destination receives a pale orange fill and deep orange text. At tablet widths, link text gives way to icon-only navigation.
- **Locale:** Three compact buttons; the selected language uses anthracite fill and white text.

### Paper Ticket
Use the tilted, white ticket card for the customer handoff preview. Place the ticket number in deep orange, divide the order details with a dashed line, and keep supporting status cards small and legible. Preserve its cut-out side notches and orbit backdrop where this signature illustration is used.

## Do's and Don'ts

### Do:
- **Do** use the requested orange, anthracite, light background, and green roles already expressed in the stylesheet.
- **Do** retain clear focus rings and respect reduced-motion preferences.
- **Do** keep the queue legible at narrow widths and use RTL document direction for Arabic.
- **Do** preserve the distinction between display serif and sans-serif interface typography.

### Don't:
- **Don't** make green the primary call-to-action color; it is the ready-state signal.
- **Don't** add strong shadows to every dashboard panel; the working interface uses borders and tonal fills for most grouping.
- **Don't** remove the ticket's own notched shape or the subdued orbit geometry from the ticket illustration.
