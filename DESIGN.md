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

- Italiana 400: names and ceremonial headings
- Libre Caslon Text 400/italic: body copy, dates, labels, and detail text

## Layout

Mobile-first, centered reading column with a framed botanical plate offset on wider screens. Square paper edges and fine rules organize the invitation and schedule.

## Interaction

The client asked for the invitation to feel interactive throughout (December 2026), so motion now carries past the envelope while reading stays calm.

- Cover: names rise letter by letter, gold dust drifts, the envelope floats and leans toward the mouse, and a ring pulses around the seal.
- Opening: the seal pops, the flap rotates, the card rises, then grows into the ivory page with the monogram before the invitation settles in.
- Invitation (GSAP ScrollTrigger and SplitText, Lenis wheel smoothing): hero choreography, crossed ribbons that react to scroll speed, a portrait that wipes open with gentle parallax, a welcome line that brightens word by word, schedule cards from alternate sides, a traced dress-code border, RSVP letters over gold dust, and a gold reading-progress thread.
- Desktop extras: gold cursor ring with labels and magnetic buttons.

Reduced motion skips every scripted effect and keeps the short crossfade. Focus moves to the invitation once the cover is gone. Markup opts into scroll effects with data attributes; see src/motion/useInvitationMotion.ts.

## Assets

`public/assets/botanical-placeholder.png` was created with the built-in image generator for this invitation. A configured photo takes its place in the frame, with the illustration retained as the fallback.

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
