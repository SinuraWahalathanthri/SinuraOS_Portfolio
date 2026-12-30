# Sinura's portfolio

A 3D portfolio that scrolls through one day of sky, from dawn to a starry night. My name stands in the middle of a turning ring of my work. Drag it to spin it, or scroll and the ring brings each project to the front.

![The home page](README.png)

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Change the content

All text, projects, awards, photos and links live in `src/content.js`. Pictures are in `public/media`, and the résumé is `public/files/resume.pdf`.

## How it's built

- React and Vite
- three.js with React Three Fiber for the ring, letters and stars (`src/scene/Scene.jsx`)
- GSAP ScrollTrigger and Lenis for scroll motion
- `src/stage.js` turns the scroll position into the scene's state

Visitors who prefer reduced motion get a calmer version, and browsers without WebGL get plain pictures.

## Credits

The bending card ring is adapted from the free "Ombry" template on [motionsites.ai](https://motionsites.ai/templates/free), and the drag physics and sphere layout from the free "Renn" template.

## The old design

The macOS-style version is on the `old-design-macos` branch.
