# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS, no build step, no server. Data in browser localStorage. Deploy target: GitHub Pages (not yet confirmed).

Mobile-first: the primary device is a phone (installable PWA-style web app, one-thumb use, ~390px wide). Desktop is secondary.

## Users

Single user (the owner), tracking their own work hours. Opens the app at the start and end of each workday, often for a few seconds; later reviews hours by day, week and month.

## Product Purpose

Record time at work with one button: clock in, clock out. Show hours worked in several charts and let the user export the records to files. Success: clocking takes one click and the totals are trustworthy.

## Positioning

Personal time clock with no account, no backend and no tracking: data stays in the user's browser and leaves only as an exported file.

## Operating Context

Used on desktop and phone browsers around arriving at and leaving work. Records are timestamped entries (in/out) per day. Exports are files the user keeps or sends (CSV, PDF).

## Capabilities and Constraints

- Single button toggles clock in / clock out.
- Stores sessions locally (localStorage).
- Charts of hours worked: by day, week and month.
- Export to CSV and PDF.
- Out of scope for now: overtime/target-hours calculation, multi-user, accounts, sync.
- Open: language (assumed Spanish UI), app name (provisional: "fichaje-horas").

## Evidence on Hand

No real data, branding or assets exist. Repo: https://github.com/Lawas-44/fichaje-horas (empty at start).

## Product Principles

- One tap to clock; nothing between the user and the button.
- Numbers are exact and editable; a forgotten clock-out must be fixable.
- Data belongs to the user: local first, exportable always.
- Charts answer "how many hours did I do?" at a glance, not decoration.
