# Jessa's Wedding Invitation

A mobile-first React + TypeScript wedding invitation with a motion-based envelope reveal and configuration-driven event details.

## Local preview

Use Node.js 24.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production output locally:

```bash
npm run build
npm run preview
```

## Update wedding details

Edit only `src/weddingConfig.ts`. It contains both names, parents' names, wedding date, timezone, ceremony and reception details, directions links, attire and colour swatches, the day's schedule, gallery photos, RSVP link, gift message, music, photo path, and focal point.

**The date, venues, times and schedule in it now are sample values** for previewing the design. Replace them before sharing the link.

- Leave an unconfirmed text field blank to show “To be announced.”
- The countdown, calendar and Add to Calendar links appear when a valid `date` and IANA `timezone` are set. The countdown runs to `ceremonyTime` (or midnight if no time is set) in the venue’s timezone, for example `Asia/Manila`.
- The venue map embeds Google Maps for the venue name and address; guests can switch between ceremony and reception.
- Each directions button appears only when its matching URL is filled.
- The Confirm Attendance button appears only when `rsvpUrl` is filled, for example with a Google Form link.
- `welcomeMessage` is the line on the ceremony card that lights up word by word as guests scroll.
- `schedule` lists the day's timeline; each entry's `icon` is one of arrival, ceremony, photos, cocktails, dinner, toasts, cake, dance, sendoff. An empty list hides the section.
- `gallery` lists photos for the 3D carousel (put the files in `public/photos/`). While empty, it shows details of the botanical artwork.
- `giftMessage` is revealed when guests open the gift box. Clear it to hide the section.
- The guestbook has no server: wishes are saved only in each guest's own browser. Connect a form or database service before relying on it to collect wishes.
- Use `YYYY-MM-DD` for the date.

## Add the real couple photo

1. Place the image in `public/photos/`, for example `public/photos/jessa-and-groom.jpg`.
2. Set `photoPath` to `/photos/jessa-and-groom.jpg` in `src/weddingConfig.ts`.
3. Adjust `photoFocalPoint` from `0` to `100`. `x` moves left/right and `y` moves up/down. For example, `{ x: 50, y: 30 }` keeps faces near the upper center on mobile.

The photo appears tucked into the envelope under “Save the date”. If the path is empty or the image cannot load, a monogram card takes its place.

## Change the music

The opening click plays “Tahanan (Wedding Version).” The music button on the opened invitation lets guests pause or resume it. To change the song, place an MP3 in `public/assets/` and set `musicPath` in `src/weddingConfig.ts`. Clear the path to turn off music.

## Checks

```bash
npm test
npm run build
npm run test:browser
```

The browser checks require Chrome or Edge. Set `CHROME_PATH` if your browser is installed in a custom location. The script saves screenshots under `.impeccable/review/`.

## Deploy to Vercel Hobby

1. Push this project to a Git repository.
2. Import it into your Vercel Hobby account and set the project name to `jessa-wedding` if available. Use the Vite preset and Node.js 24. `vercel.json` sets the build command and `dist` output.
3. Deploy and confirm the assigned `.vercel.app` address under **Project Settings → Domains**. See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

No server or environment variables are required.
