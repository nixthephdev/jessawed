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

Edit only `src/weddingConfig.ts`. It contains both names, wedding date, timezone, ceremony and reception details, directions links, attire, RSVP link, photo path, and focal point.

- Leave an unconfirmed text field blank to show “To be announced.”
- The countdown appears when a valid `date` and IANA `timezone` are set. It counts down to midnight on the wedding date in the venue’s timezone, for example `Asia/Singapore`.
- Each directions button appears only when its matching URL is filled.
- The RSVP button appears only when `rsvpUrl` is filled.
- `welcomeMessage` is the short line that lights up word by word as guests scroll. Clear it to hide that section.
- Use `YYYY-MM-DD` for the date.

## Add the real couple photo

1. Place the image in `public/photos/`, for example `public/photos/jessa-and-groom.jpg`.
2. Set `photoPath` to `/photos/jessa-and-groom.jpg` in `src/weddingConfig.ts`.
3. Adjust `photoFocalPoint` from `0` to `100`. `x` moves left/right and `y` moves up/down. For example, `{ x: 50, y: 30 }` keeps faces near the upper center on mobile.

If the path is empty or the image cannot load, the original botanical illustration returns automatically.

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
