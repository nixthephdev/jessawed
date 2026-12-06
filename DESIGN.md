---
status: built
surface: wedding-invitation
---

# Jessa & Mark Wedding Invitation — Design System

## Visual idea

An engraved stationery suite. A sealed ivory card on oxblood opens onto an arched portrait, then the invitation reads like printed cards laid out in order: the invitation, ceremony and reception cards, the order of events, a reply card. Restraint is the point: one display family, gold only as hairlines and foil, florals in two places, slow motion.

Redesigned in December 2026 after the client found the first build (modelled on a template recording) not premium enough: the stacked burgundy boxes, falling hearts, cartoon gift box and three competing fonts were removed.

## Color

- Oxblood `#3B0B17` (deep `#24060E`): cover, hero panel, order of events, footer, filled buttons
- Paper `#F6F0E6` and card stock `#FBF8F2`: page and stationery panels
- Ink `#36171D`, soft ink `#57373A`, muted `#876A60`: text
- Gold `#A8843F` (dark `#8D6A2F`, light `#D8BE85`): hairlines, labels, foil gradient on the crest

## Type

- Cormorant Garamond 300/400/500 with italics: names, titles, body, numerals. Light weight for display; italic for times, places and asides.
- Jost 500, 0.54–0.72rem with 0.24–0.38em tracking, uppercase: labels, dates in numerals, buttons.
- No script face; the ampersand is Cormorant italic in gold.

## Components

- Section header: Jost label, light Cormorant title, hairline rule with a small diamond. Every section uses it.
- Stationery panel: card stock with a 1px gold border and an inset hairline 8px inside (event cards, calendar, reply card, gift note).
- Buttons: square, tracked caps. Primary is oxblood with a fine inner gold rule; ghost is a gold hairline outline.
- Crest: monogram in a double ring held by generated laurel branches, gold foil gradient (`Crest` in src/components/Ornaments.tsx).
- Arch: the portrait in a round-topped window with a double gold outline.

## Layout

Mobile-first single column. From 1024px the hero becomes a pinned oxblood panel on the left half while the suite scrolls on the right. A translucent top bar (monogram, RSVP) sticks to the top of the scrolling column with a gold progress hairline.

## Interaction

- Cover: drifting gold dust; the card leans slightly toward a mouse. Opening sweeps light across the card and lifts it away in a blur.
- Hero: the arch unveils from the bottom while the image settles, then the names rise letter by letter.
- Scroll: headings rise line by line, content fades up out of a soft blur, florals grow from the page edge they are anchored to, the order of events arrives row by row. Countdown digits ease in.
- Gallery: native scroll-snap strip with arrows, keyboard and a progress line.
- Gift note: breaking the wax seal unfolds the message.
- Desktop extras: gold cursor ring with labels and magnetic buttons.

Reduced motion skips every scripted effect and keeps short crossfades. Focus moves to the invitation once the cover is gone. Markup opts into scroll effects with data attributes; see src/motion/useInvitationMotion.ts.

## Assets

`public/assets/botanical-placeholder.png` was created with the built-in image generator for this invitation and fills the arch until a photo is set; the gallery frames details of it until real photos are added. `public/assets/florals/branch.png` and `bouquet.png` are transparent sprigs cut from it with an ffmpeg colour key (paper `#EDD8BE`). Cuts run through stems, which fade out; the bouquet's left side is the painting's own edge and sits flush with a page edge.
