# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Visitors:** clients, recruiters and peers browsing Keshav Divate's work as a UI/UX designer and frontend developer. The public site is designed for desktop (phones see a "desktop only" notice).
- **Admin (one person, Keshav):** updates the portfolio's content without touching code, on a laptop or a phone (for example, uploading a new graphic straight from the camera roll).

## Product Purpose

A personal portfolio that shows Keshav's projects, graphic design work, services and what people say about working with him, and leads visitors to get in touch. The admin panel exists so new work can be published in minutes instead of hand-uploading files to Firebase and pasting links into code.

## Operating Context

- React 19 + Vite + Tailwind 4 single-page app, deployed on Vercel.
- Content lives in Firebase (project `portfolio-keshav-93f5b`): Firestore for records, Cloud Storage for images.
- Admin panel lives at `/login` and `/admin`; it is not linked from the public site.

## Capabilities and Constraints

- Admin manages: projects, graphics (poster gallery), "Through my lens" photos (with captions), testimonials, client logos, skill icons and the resume PDF (linked from "View resume" on the Connect page). About-page hover images stay in Firestore but are not edited in the admin.
- Only one admin account. Access is enforced by Firebase security rules on the server; the admin's identity must never appear in frontend code. Public sign-up is disabled.
- Existing Firestore field names must be kept because the public pages read them (including the misspelt `mainDiscription` on projects).

## Brand Commitments

- Name: Keshav Divate. Typeface: TWKEverett (self-hosted in `public/fonts`).

## Evidence on Hand

- Five projects and six graphics already in Firestore; four testimonials in `src/data/home-content.js`; four client logos in Cloud Storage.

## Product Principles

- Publishing new work should take one form and one upload, with no code changes.
- The admin always sees what is live on the site, in the order it appears.
- Destructive actions are deliberate and clearly confirmed.
- Security is enforced on the server, never by hiding things in the browser.
