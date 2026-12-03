---
name: SkillBridge
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#3e4944'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#6e7a74'
  outline-variant: '#bdc9c3'
  surface-tint: '#006b55'
  primary: '#00644f'
  on-primary: '#ffffff'
  primary-container: '#087f65'
  on-primary-container: '#d1ffed'
  inverse-primary: '#78d8b9'
  secondary: '#006b5f'
  on-secondary: '#ffffff'
  secondary-container: '#6df5e1'
  on-secondary-container: '#006f64'
  tertiary: '#8d4134'
  on-tertiary: '#ffffff'
  tertiary-container: '#ab584a'
  on-tertiary-container: '#fff2f0'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#94f5d5'
  primary-fixed-dim: '#78d8b9'
  on-primary-fixed: '#002118'
  on-primary-fixed-variant: '#00513f'
  secondary-fixed: '#71f8e4'
  secondary-fixed-dim: '#4fdbc8'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005048'
  tertiary-fixed: '#ffdad4'
  tertiary-fixed-dim: '#ffb4a7'
  on-tertiary-fixed: '#3d0602'
  on-tertiary-fixed-variant: '#783025'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes a modern, welcoming, and trustworthy visual language for a SaaS skill-exchange and peer-to-peer learning platform. The target audience comprises lifelong learners, professionals, and mentors seeking structured yet approachable ways to share expertise and acquire new skills. The interface should evoke confidence, clarity, and collaborative warmth.

The aesthetic blends **Clean Minimalism** with **Corporate / Modern** SaaS sensibilities: generous whitespace, crisp typographic hierarchy, rounded cards, and subtle elevation. Visual noise is minimized so that peer profiles, skill listings, and learning sessions remain the focal point.

## Colors

The palette is anchored in a calm, light-mode canvas that pairs deep, trustworthy teal with crisp neutrals and clear semantic indicators.

- **Primary (`#087F65`) & Primary Hover (`#066B55`):** Used for primary calls to action, active navigation states, key interactive controls, and brand accents.
- **Secondary (`#14B8A6`):** Used for secondary highlights, skill category accents, progress indicators, and supportive badges.
- **Surfaces:** The main application canvas uses `#F8FAFC`, while elevated cards, modals, and containers use pure white (`#FFFFFF`) to create clean separation.
- **Text & Borders:** Primary copy and headings use deep slate-teal (`#172B2A`) for high legibility; secondary metadata, captions, and placeholders use `#64748B`. Structural dividers and subtle outlines use `#E2E8F0`.
- **Semantic Colors:**
  - **Success (`#16A34A`):** Completed sessions, verified skills, and positive confirmations.
  - **Warning (`#F59E0B`):** Upcoming session reminders, pending requests, and attention states.
  - **Error (`#DC2626`):** Validation errors, destructive actions, and failed states.
  - **Information (`#3B82F6`):** Neutral system notices, tooltips, and learning tips.

## Typography

**Inter** is used across all typographic roles to ensure a clean, systematic, and highly legible reading experience across dense skill directories, session schedules, and peer profiles.

- **Hierarchy:** Headings use SemiBold (`600`) to Bold (`700`) weights with tight negative letter-spacing to anchor sections clearly. Body copy uses Regular (`400`) weight with generous line-height (`1.5x`) for comfortable scanning.
- **Responsive Scaling:** Display headings above `32px` scale down to `display-lg-mobile` (`32px`) on phone viewports to preserve layout balance and prevent awkward wrapping.
- **Labels & Metadata:** UI labels, tags, and timestamps use Medium (`500`) weight with slight positive tracking for crisp legibility at small sizes.

## Layout & Spacing

The layout uses a **12-column fluid grid** with generous spacing to maintain an airy, uncluttered SaaS interface.

- **Desktop (`>= 1024px`):** 12-column grid with `24px` (`1.5rem`) gutters and `24px`–`32px` outer margins, constrained to a comfortable maximum content width (e.g., `1280px`) centered on the `#F8FAFC` canvas.
- **Tablet (`768px – 1023px`):** 8-column grid with `24px` gutters and `24px` margins. Multi-column card grids reflow from 3–4 columns to 2 columns.
- **Mobile (`< 768px`):** 4-column grid with `16px` gutters and `16px` margins. Cards and sidebars stack vertically into a single-column flow.
- **Spacing Rhythm:** Component padding and internal element gaps adhere strictly to the `4px` base scale (`space-xs` through `space-xl`), ensuring consistent breathing room between headings, form fields, and card sections.

## Elevation & Depth

Visual hierarchy is achieved through a combination of **tonal surface contrast**, **low-contrast outlines**, and **subtle ambient shadows**:

- **Surface Separation:** Pure white (`#FFFFFF`) cards sit on the `#F8FAFC` canvas, framed by a `1px` `#E2E8F0` border.
- **Ambient Shadows:** Cards and interactive containers use a soft, diffused shadow (`0 1px 3px rgba(23, 43, 42, 0.06), 0 1px 2px rgba(23, 43, 42, 0.04)`) to gently lift content off the page without heavy visual weight.
- **Interactive & Floating Layers:** Hover states on clickable cards slightly deepen the shadow (`0 4px 12px rgba(23, 43, 42, 0.08)`). Dropdowns, popovers, and modals use a higher ambient shadow (`0 10px 25px rgba(23, 43, 42, 0.1)`) to establish clear foreground priority.

## Shapes

This design system uses a **Rounded** shape language (`roundedness: 2`) to reinforce a welcoming, approachable peer-to-peer experience while maintaining SaaS precision.

- **Cards & Containers:** Primary content cards, skill-exchange tiles, and modal dialogs use a `12px` (`0.75rem`) border radius.
- **Interactive Controls:** Buttons, input fields, and dropdowns use an `8px` (`0.5rem`) border radius.
- **Badges & Chips:** Skill tags, status pills, and avatars use full pill rounding (`9999px`) for soft, scannable differentiation.

## Components

- **Buttons:**
  - *Primary:* Solid `#087F65` background, `#FFFFFF` text, `8px` radius, `label-lg` typography. Hover transitions smoothly to `#066B55`.
  - *Secondary:* `#FFFFFF` background, `1px` `#E2E8F0` border, `#172B2A` text, `8px` radius. Hover shifts background to `#F8FAFC`.
  - *Ghost / Text:* Transparent background, `#087F65` text; used for tertiary actions and inline links.
- **Chips & Skill Tags:** Pill-shaped (`9999px` radius) with `space-xs` vertical and `space-sm` horizontal padding. Default skill tags use `#F8FAFC` background with `#E2E8F0` border and `#172B2A` text; active or featured tags use a soft `#14B8A6` tint (`10%` opacity) with `#087F65` text.
- **Lists:** Clean vertical stacks separated by `1px` `#E2E8F0` dividers or `space-sm` gaps, with `space-md` row padding and clear left-aligned primary titles and right-aligned metadata.
- **Checkboxes & Radio Buttons:** `18px` controls with `#E2E8F0` borders in resting state; checked state fills with `#087F65` and a crisp `#FFFFFF` checkmark or inner dot.
- **Input Fields:** `#FFFFFF` background, `1px` `#E2E8F0` border, `8px` radius, `space-md` horizontal padding, and `#172B2A` text with `#64748B` placeholders. Focus state applies a `#087F65` border with a subtle `2px` `#14B8A6` (`20%` opacity) focus ring.
- **Cards:** `#FFFFFF` background, `12px` radius, `1px` `#E2E8F0` border, subtle ambient shadow, and `space-lg` (`24px`) internal padding.
- **Skill-Exchange & Peer Cards:** Combine a circular peer avatar, `title-md` name, `body-sm` role/bio, skill-offered/skill-wanted chips, and a primary or secondary action button for booking a session.