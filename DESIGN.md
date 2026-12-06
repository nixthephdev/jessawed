---
status: built
surface: wedding-invitation
---

# Jessa Wedding Invitation — Design System

## Visual idea

A sealed oxblood letter gives way to an ivory keepsake. The design’s single expressive move is the envelope-opening ritual; the invitation itself becomes quiet, typographic, and easy to read.

## Color

- Oxblood `#4D0718`: cover, primary action, strong ink
- Wine `#6E1028`: envelope planes and pressed states
- Warm ivory `#F4EBDD`: paper ground
- Pale parchment `#E9D8C2`: secondary paper and borders
- Antique gold `#B58A42`: rules, seal, small accents
- Olive ink `#48513A`: botanical-adjacent secondary detail

## Type

- Italiana 400: names, large dates and numerals
- Libre Caslon Text 400/italic/700: body copy, labels, and bold uppercase section titles
- Pinyon Script 400: small script accents (ampersands, “Cordially invite you”, calendar month)

## Layout

Mobile-first, centered reading column with a framed botanical plate offset on wider screens. Square paper edges and fine rules organize the invitation and schedule.

## Interaction

Rebuilt in December 2026 to follow the section flow of the client's reference recording, drawn with this project's own artwork.

- Cover: hearts drift over oxblood; an ivory card with floral corners, heart seal, names and an Open button. Opening pulses the seal, parts the flowers, lifts the card away in a blur and throws a burst of hearts.
- Save the Date: a CSS envelope with an opened flap, a tilted photo (or monogram card) rising from the pocket, flowers beside it and a gold wax seal pressing down; names rise letter by letter over a faint church sketch.
- Burgundy cards (ceremony, reception, schedule) lift into place; florals grow from their stems and sway with the scroll; the welcome line brightens word by word.
- Gallery: a 3D coverflow with arrows, swipe, keyboard and gentle autoplay while in view.
- Reception: rolling countdown digits, a month calendar with a beating heart on the date, Google and .ics calendar links.
- Venue map with ceremony/reception toggle, dress code swatches, a timeline whose line draws down as entries arrive, a guestbook, and a gift box whose lid flies off to reveal the message.
- Desktop extras: gold cursor ring with labels and magnetic buttons.

Reduced motion skips every scripted effect and keeps short crossfades. Focus moves to the invitation once the cover is gone. Markup opts into scroll effects with data attributes; see src/motion/useInvitationMotion.ts.

## Assets

`public/assets/botanical-placeholder.png` was created with the built-in image generator for this invitation. `public/assets/florals/branch.png`, `bouquet.png` and `spray.png` are transparent sprigs cut from it with an ffmpeg colour key (paper `#EDD8BE`). Cuts run through stems, which fade out; the bouquet's left side is the painting's own edge and sits flush with the page edge; the gallery frames details of it until real photos are added.

Artwork generation prompt:

> Use case: illustration-story
> Asset type: portrait-frame placeholder for a formal wedding invitation website
> Primary request: an original vertical botanical still life, elegant and romantic, featuring a sweeping asymmetrical arrangement of deep burgundy ranunculus, wine-red hellebore, slender olive leaves, tiny ivory blossoms, and a few antique-gold dried stems
> Scene/backdrop: warm ivory handmade paper with subtle natural fibers, no frame
> Style/medium: refined gouache and botanical engraving hybrid, detailed real illustration with restrained painterly texture, sophisticated editorial stationery artwork, not clip art
> Composition/framing: portrait 4:5; botanical mass rises from lower left and arcs toward upper right; generous calm negative space through the center-right; all flowers fully inside frame
> Lighting/mood: soft museum-paper warmth, formal, intimate, timeless
> Color palette: deep burgundy, oxblood, muted olive, warm ivory, antique gold
> Materials/textures: pressed petals, fine engraved veins, subtle paper tooth
> Constraints: no people, no text, no letters, no monogram, no border, no watermark; seamless single artwork suitable behind a website portrait frame
> Avoid: photorealistic wedding bouquet photography, pink pastels, bright green, modern vector clip art, watercolor splashes, busy all-over pattern
