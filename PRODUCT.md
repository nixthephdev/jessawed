# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, TypeScript, and Vite, explicitly selected by the client. Static deployment on Vercel Hobby.

## Users

Wedding guests opening the invitation primarily on a phone, often from a shared link. Jessa or a friend maintains the details in one configuration file.

## Product Purpose

Deliver a personal wedding invitation that turns the act of opening an envelope into a memorable digital welcome, then makes all confirmed event details easy to find.

## Operating Context

Guests first encounter a sealed invitation, open it by touch or keyboard, and then scroll through portrait, schedule, venues, attire, directions, countdown, and RSVP information.

## Capabilities and Constraints

- Static build deployable to Vercel Hobby.
- All wedding details live in `src/weddingConfig.ts`.
- Unknown schedule, location, and link values remain blank in configuration and display as “To be announced.”
- Countdown, directions, and RSVP controls render only when their corresponding values exist.
- A generated botanical illustration occupies the photo frame until a real photo path is configured, and returns if that photo fails to load.
- Motion respects reduced-motion preferences; controls must work by keyboard.

## Brand Commitments

The names are “Jessa” and “[Groom’s Name]” until updated. The invitation is formal, romantic, and tactile, grounded in deep burgundy, warm ivory, antique gold, elegant serif typography, and asymmetrical botanicals. The supplied screenshots and Chungdoi minimalism dark-red demo set the craft and mood reference, not a template to copy.

## Evidence on Hand

Two reference screenshots and the referenced public demo. Couple photography and confirmed wedding logistics are not yet available and must not be fabricated.

## Product Principles

- Make opening feel ceremonial, not like dismissing a modal.
- Let unconfirmed details remain graceful and honest.
- Keep future updates safe for a non-developer.
- Preserve a clear, comfortable reading experience on a small phone.

## Accessibility & Inclusion

The primary action works with touch, Enter, and Space through a native button. Focus remains visible, reduced motion receives a simple reveal, and content uses semantic landmarks and readable contrast.
