# Sinura's portfolio

A dark, type-led portfolio. The home screen lines my projects and photos up in 3D like books on a shelf. Scrolling unrolls them into a curved ribbon, which then settles into a grid of projects. Further down, project pictures soak in like ink, the photos hang in a room you walk through, and an old computer sits on a hill of text characters.

![The home page](README.png)

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Change the content

All text, projects, awards, photos and links live in `src/content.js`, including the age shown in the intro. Pictures are in `public/media`, and the résumé is `public/files/resume.pdf`.

## How it's built

- React and Vite
- `src/fx` holds the motion, written by hand with WebGL 2 and canvas, with no 3D or animation library:
  - `shelf.js`: the opening. Each picture has three places to be (shelf, ribbon, grid) and scrolling blends between them
  - `boot.js`: the first second, when my name types itself out in terminal characters, glitches and turns into the real lettering
  - `Name.jsx` and `stickers.js`: stickers that appear when you pass over a letter of my name
  - `ink.js` and `InkText.jsx`: ink for project pictures and headings
  - `AsciiPortrait.jsx`, `AsciiSky.jsx` and `AsciiHill.jsx`: the text-character pictures. `sky.js` draws the stars for both skies
  - `scenes.js`: the moving drawing beside each role in About
  - `brands.js`: the skill icons, from [Simple Icons](https://simpleicons.org) (CC0)
  - `Logo.jsx`: the logo. `public/logo.svg` is the mark alone and `public/icon.svg` is the tile
- `src/sections/Photos.jsx` is the photo room, and `src/sections/Timeline.jsx` is the draggable strip above the awards
- Lenis for smooth scrolling
- Inter with optical sizing. One background tone and two inks, set at the top of `src/index.css`

Visitors who prefer reduced motion get the same content standing still, with the photos in a plain grid. Animations stop when they are off screen.

## Credits

Layout and motion ideas come from templates on [motionsites.ai](https://motionsites.ai): folio-books-hero, vante-ribbon-hero, year-recap, photo-room, sticker-type, ascii-studio, ink-portfolio and offline-footer. All code and artwork here is original. Event photographers are credited when you open a photo.

## The old design

The macOS-style version is on the `old-design-macos` branch.
