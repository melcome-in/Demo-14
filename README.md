# Sahal & Nisila — "Emerald Nocturne" redesign

Static site, no build step. Open `index.html` directly, or serve the folder:

    npx serve .        # or: python -m http.server 8080

## What changed from the original
- **Look:** deep emerald + champagne gold palette (was maroon/ivory); Bodoni Moda, Italiana, Jost,
  Pinyon Script and Reem Kufi (was Cormorant/Amiri/Playfair). New arches, wax-seal opening, glass nav,
  full-bleed Ken Burns hero, slanted marquee, ring countdown, ticket-style event cards, arch family cards.
- **Photos:** every original photo is gone. Dummy wedding photos are loaded from Unsplash
  (`images.unsplash.com`). If one ever fails, an emerald gradient shows instead of a broken icon.
  Gallery photos are listed in `GALLERY` at the top of `js/app.js`; hero/blessing photos are in `index.html`.
- **Photo uploads (admin):** now saved under Firebase `sahal-nisila/media-v2`, so photos uploaded for the
  old design do not replace the new ones.
- **New sections:** Gallery (with lightbox, swipe, arrow keys) and RSVP (saves to Firebase `sahal-nisila/rsvp`).
- **Music:** a bundled ambient track (`assets/audio/ambient-nikah.mp3`, synthesized, royalty-free) plays after
  "Open Invitation". If an admin track is saved at `sahal-nisila/media/bgm_track`, that one plays instead.
- **Generated images:** `wedding-card.jpg` (download button) and `og-thumb.jpg` (link preview) were redrawn
  in the new style.

## Kept as before
Opening screen, countdown (hides at 11:00 AM 27 Dec 2026), events with calendar + map links, dress code,
families, blessing, wishes wall (likes, couple replies), admin PIN mode, BGM upload/library, PDF download,
auto-scroll, progress bar, scroll reveals, domain lock.

## Files
    index.html            markup
    css/style.css         all styles (responsive breakpoints at 1000 / 860 / 600 px)
    js/app.js             opening, slideshow, countdown, gallery, wishes, RSVP, admin, PDF
    js/music.js           music toggle, BGM library sheet, pause on minimise
    js/autoscroll.js      gentle auto-scroll after opening
    assets/               favicon + ambient music
