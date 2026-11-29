---
name: Fichaje
description: A one-button work clock set like a Swiss railway timetable, with red only for the live session.
colors:
  paper: "#ffffff"
  ink: "#1a1a1a"
  muted: "#595959"
  rule: "#d9d9d9"
  past: "#8c8c8c"
  signal: "#d8232a"
typography:
  clock:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "64px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-punch:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    height: "68px"
    typography: "{typography.title}"
  button-punch-live:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.paper}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 14px"
  button-danger:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.signal}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 14px"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "44px"
    padding: "0 10px"
---

# Design System: Fichaje

## Overview

**Creative North Star: "The Timetable Row"**

The day is a row in a railway Fahrplan. Hours read like departures: tabular columns, hairline rules, one grotesque face. White paper and near-black ink carry everything; red appears only for the journey that is running now and for the action that ends it. It is light on purpose, because the app is used outdoors at the work door in daylight.

Density is calm and operational. One 480px column, one full-width action, rules instead of cards. Depth, decoration and gradients are absent; structure comes from 1px lines and weight changes.

**Key Characteristics:**
- White ground, ink text, grey hairlines, a single signal red.
- One workhorse grotesque, tabular numerals on every figure.
- 2px corners at most, 1px rules, no shadows.
- Red means live, or end-the-live-session; never decoration.
- Mobile-first, thumb-reach controls (44px minimum, 68px for the main action).

## Colors

A near-monochrome print palette with one railway red.

### Primary
- **Signal Red** (#d8232a): the running session (status dot, live bar, open-entry marker), the Salida button, error notices, destructive buttons, text selection, and the input caret.

### Neutral
- **Paper White** (#ffffff): page ground, button and input fill, tab bar.
- **Timetable Ink** (#1a1a1a): body text, Entrada button, strong rules, focus rings, current tab, completed-today bars.
- **Fahrplan Grey** (#595959): secondary text, labels, date line, inactive tabs, chart axis text.
- **Hairline Grey** (#d9d9d9): row dividers, grid lines, column borders.
- **Past Grey** (#8c8c8c): bars for past periods in charts.

### Named Rules
**The Live Red Rule.** Red marks only what is running now or what ends it. If nothing is live, the screen has no red except an error.

**The Ink Rule.** Emphasis is ink and weight 700, not extra colors. Past is grey, present is ink, live is red.

## Typography

**Display Font:** Hanken Grotesk, self-hosted variable woff2 (with Helvetica Neue, Helvetica, Arial, sans-serif)
**Body Font:** same stack
**Label/Mono Font:** none; tabular figures via `font-variant-numeric: tabular-nums` set on body.

**Character:** One neutral grotesque used at few sizes, separated by weight and scale rather than by a second face. Numerals align in columns like a printed timetable.

### Hierarchy
- **Clock** (400, 64px, 1, -0.03em): elapsed time on Hoy; 52px under 360px width.
- **Title / Status** (700, 28px, -0.01em): view titles and the Dentro/Fuera status.
- **Total value** (700, 22px): Hoy, Semana, Mes figures.
- **Action** (700, 20px): the punch button label.
- **Body** (400, 16px, 1.4): default text; 17px in history rows; inputs 16px.
- **Headline** (700, 15px): section headings (h2) and 15px notices and buttons.
- **Label** (400-700, 12-13px): totals captions, day headers (700, muted), field labels, tab captions, chart text (11px).

### Named Rules
**The Tabular Rule.** Every number sits in tabular figures so columns of time and totals line up.

## Layout

A single centered column, max 480px, with 24px top and 16px side padding, framed by 1px hairlines on both sides on wider screens. Bottom padding clears a fixed 60px tab bar plus safe-area inset. Spacing rhythm is 4, 8, 12, 16, 24, 32px: 32px above section headings, 8px below, 24px around the totals row. Totals are a three-column grid with hairline column dividers between an ink top and bottom rule. History is a list of 52px summary rows with expandable edit forms. Under 360px the clock shrinks to 52px. Print swaps the app for a plain table report.

## Elevation & Depth

Flat. There are no shadows; depth is conveyed by 1px rules (ink for structure, grey for rows), fill inversion on press, and a 1px press-down translate on the main button. Overlays do not exist.

### Named Rules
**The Flat Paper Rule.** Surfaces sit on the page with rules, never lifted. Hierarchy is made with weight, size and line strength.

## Shapes

Square and hairline. Controls use a 2px radius; everything else is 0. Status dot is a 12px square, not a circle. Bars in charts are rectangles. Borders are 1px; the only heavier strokes are the 3px focus ring and the 3px current-tab marker. Icons are 24px line glyphs, 1.75px stroke, square caps, inline SVG.

## Components

### Buttons
- **Shape:** 2px radius (2px).
- **Punch:** full width, 68px minimum height, 20px bold white label. Ink (#1a1a1a) for Entrada; Signal Red (#d8232a) for Salida. Background fades in 160ms with an expo-out curve; presses down 1px.
- **Secondary (.btn):** 44px minimum height, 14px side padding, paper fill, 1px ink border, 15px bold ink text. Active inverts to ink fill and white text. A filled variant starts ink.
- **Danger:** same shape with red border and text; active fills red.
- **Focus:** 3px ink outline offset 3px, on all interactive elements.

### Inputs / Fields
- **Style:** 44px height, 10px side padding, 1px ink border, 2px radius, paper fill, 16px text, red caret. Labels sit above in 13px muted.
- **Focus:** same 3px ink outline with 3px offset.

### Navigation
Fixed bottom tab bar, three equal columns (Hoy, GrÃ¡ficos, Historial), 60px tall, paper ground, 1px ink top rule. Each tab is a 24px line icon over a 12px label in muted grey. The current tab turns ink, bold, with a 3px ink marker at its top edge.

### Timetable Strip (signature)
A 06 to 22 hour axis, 342x64 viewBox, hairline grid, 11px muted tick text. Completed sessions are ink bars; the running session is a red bar growing to now, animating width over 400ms (disabled under reduced motion).

### Totals Row
Three columns with a ink 1px top and bottom rule; 13px muted caption over 22px bold value, 12px vertical padding, 1px hairline column dividers.

### Charts
SVG bar charts on the same grid: past periods in Past Grey, current period ink, live period red, bold ink value labels, ink 1px baseline.

### History Rows
Day header (13px bold muted, ink bottom rule), then 52px expandable rows with hairline dividers: time range bold, open entries in red bold.

## Do's and Don'ts

### Do:
- **Do** use red (#d8232a) only for live state, the clock-out action, errors and destructive actions.
- **Do** use tabular figures and right-weight (700) for every number that carries meaning.
- **Do** separate content with 1px rules (#d9d9d9 for rows, #1a1a1a for structure).
- **Do** keep controls at 44px minimum and the primary action at 68px, full width.
- **Do** keep corners at 0 or 2px.
- **Do** keep a 3px ink focus ring with 3px offset on every interactive element.

### Don't:
- **Don't** build rounded-card dashboards with a hero number and a progress ring; the timetable row is the form.
- **Don't** add shadows, gradients or glass effects.
- **Don't** add a second typeface or a second accent color.
- **Don't** use red for decoration, hover states or emphasis when nothing is live.
- **Don't** use color alone to signal state; pair it with the label, weight or position.


## Themes

Light is the default token set. Dark follows `prefers-color-scheme` and can be forced from Historial (Tema: automático / claro / oscuro, stored in localStorage `fichaje.theme`). Dark tokens: paper #141414, ink #f2f2f2, muted #a6a6a6, rule #353535, past #6e6e6e, signal #ff5a63; text on ink and on signal is #141414. Charts and the timetable strip use only these tokens (past = muted grey, current = ink, live = signal), so both themes read the same way. Print always renders light.