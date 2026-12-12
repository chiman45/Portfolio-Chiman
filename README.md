# Chiman Esda — Portfolio

Personal portfolio for Chiman Esda: AI engineer, full-stack developer and founder.
A single-page, editorial-style site with interactive 3D robots built from procedural geometry.

Built with React, Vite, TypeScript and Tailwind CSS v4, with React Three Fiber for 3D and GSAP + Lenis for scroll and motion.

## Run it

```bash
npm install      # first time only
npm run dev      # dev server at http://localhost:5173
npm run build    # typecheck + production build to dist/
npm run preview  # serve the production build at http://localhost:4173
```

Requires Node 20 or newer.

> **`vite:command-lock` error on `npm run dev`?** Vite allows one dev server per project. Stop the other
> one (`Ctrl+C`), or if it was force-closed, delete the `node_modules/.vite/lock` folder and start again.

## What's on the page

| Section | What it does |
| --- | --- |
| **Hero** | The mech CHIMAN-01 assembles from flying parts after the loader. Its head tracks the cursor and the camera moves on scroll. **Click the mech** (or the "Click unit to open" button) to slide the armour apart and reveal the reactor, skeleton, logic boards, power cells and processor; click again to reassemble. |
| **About** | A second robot bust that follows the cursor, intro copy and animated counters. |
| **Projects** | Editorial case studies, each with an animated SVG illustration, a tilt-on-hover art panel, an expandable "case file" (problem, solution, highlights) and a GitHub button. |
| **Experience** | Timeline whose spine fills as you scroll. |
| **Stack** | A solar system of technologies: scrolling zooms the camera in and speeds up the orbits (scrolling up reverses them). Pick a category, then hover a node or chip to inspect it. |
| **Contact** | A mechanical hand that assembles from loose parts like the hero mech. Drag it to rotate it in any direction; click it to open it up and see the inner frame, tendons and power core, and click again to close it. The fingers open toward the cursor. Plus social links and the contact form. |

Also: boot loader, custom cursor on desktop, full-screen menu, smooth scrolling and scroll-triggered reveals.

## Editing content

All copy lives in `src/data/`, separate from the UI. You should not need to touch components to change text.

| File | What it controls |
| --- | --- |
| `site.ts` | Name, roles, tagline, telemetry panel, email and social links, about text and stats |
| `projects.ts` | Case studies |
| `achievements.ts` | Timeline entries (optional `when` field for dates) |
| `stack.ts` | Toolkit categories, technologies and their one-line notes |

### Still to fill in

- `site.ts` → `email` is a placeholder (`your-email@example.com`). "Email me" and the contact form use it.
- `site.ts` → `links.linkedin` is a placeholder.
- `projects.ts` → BRTS Raipur, Robotics & Hardware and Experimental Builds have no `github` URL, so their
  GitHub buttons fall back to the profile link.

### Adding a project

Append an object to `projects` in `src/data/projects.ts`:

```ts
{
  id: 'my-project',
  title: 'My Project',
  kind: 'Category / Type',
  description: 'One-line summary.',
  stack: ['React', 'FastAPI'],
  problem: '…',
  solution: '…',
  highlights: ['…', '…'],
  art: 'experiments',   // which illustration to use
  tone: 'fog',          // panel colour: 'accent' | 'fog' | 'coal'
  github: 'https://github.com/you/repo',  // optional; falls back to links.github
  live: 'https://…',                      // optional; hidden when empty
}
```

Project numbers, the case-file count and layout alternate automatically.

To give a project its own illustration, add a key to `ArtKey` in `projects.ts` and a matching
`{art === 'your-key' && (…)}` block in `src/components/projects/Artwork.tsx`.

## Contact form

The form sends mail through [EmailJS](https://www.emailjs.com) (free tier: 200 emails a month, and each
submission uses two). Each message is emailed to you, and the sender gets a confirmation email.

Set it up once:

1. Create an EmailJS account and add an **Email Service** connected to the mailbox that should receive
   messages (for example Gmail). Note its **Service ID**.
2. Create two **Email Templates**. Both can use `{{name}}`, `{{email}}`, `{{subject}}` and `{{message}}`.
   - *Message to you*: To Email = your own address, Reply To = `{{email}}`,
     subject e.g. `Portfolio: {{subject}}`, body with `{{name}}`, `{{email}}` and `{{message}}`.
   - *Confirmation*: To Email = `{{email}}`, subject e.g. `I received your message`,
     body e.g. `Hi {{name}}, thanks for reaching out. I have received your message and will reply soon.`
3. Copy `.env.example` to `.env.local` and fill in the Service ID, both Template IDs and your
   **Public Key** (EmailJS → Account). Restart `npm run dev`.

These values are public identifiers, not secrets; your email address stays in your EmailJS account and
is not in the site's code. In EmailJS → Account → Security you can restrict sending to your site's
domain. If the values are not set, submitting opens the visitor's mail app with the message pre-filled.

## Project structure

```
src/
  data/                 content (see above)
  lib/                  gsap setup, smooth scroll, shared pointer / hero / armour state
  hooks/                media queries, in-view detection
  components/
    layout/             Loader, Nav (rail + menu), Cursor, Footer
    ui/                 Reveal + Lines (scroll animation), buttons, glyphs, grid lines, counter
    sections/           Hero, About, Projects, Experience, Stack, Contact
    projects/           SVG illustration per project
    three/              3D scenes
      parts.tsx         procedural mech kit: part constructors, shared materials, <Parts/>
      Stage.tsx         canvas wrapper and studio lighting
      LazyScene.tsx     mounts a scene only when it nears the viewport
      HeroScene.tsx     CHIMAN-01 and its internals
      BustScene.tsx     about-section bust
      StackScene.tsx    technology solar system
      HandScene.tsx     contact-section hand
```

## 3D notes

The robots are procedural, not imported models. Each is a list of parts (`box`, `taper`, `plate`, `cyl`,
`tor`, `sph`) in its scene file, rendered by `<Parts/>` with shared geometry and materials.

`<Parts/>` takes two optional animation inputs:

- `explode` — scatters parts outward with spin; drives the hero's assembly intro.
- `open` (0–1) — slides parts straight outward in their own plane; drives the click-to-open armour.

To use a real GLB instead, load it with drei's `useGLTF` inside the scene and replace the `<Parts/>`
groups. The camera, lighting, cursor tracking and lazy loading stay the same.

Useful tuning points:

| What | Where |
| --- | --- |
| Stack zoom range | `FAR` / `NEAR` in `StackScene.tsx` |
| Stack scroll sensitivity | `velocity / 260` in `StackScene.tsx` |
| How far the hero armour opens | `reach` on each `<Parts/>` in `HeroScene.tsx` |
| Lighting | `StudioLight` in `Stage.tsx` |
| Colours, fonts, easing | `@theme` block in `src/index.css` |

## Performance and accessibility

- Each 3D scene is code-split, mounts only near the viewport and stops rendering when off screen.
- Pixel ratio is capped (lower on mobile); there are no shadow maps or post-processing passes.
- `prefers-reduced-motion` skips the loader animation, smooth scrolling, the custom cursor and scroll
  reveals, and holds the 3D scenes still. Click-to-open on the mech still works, without the transition.
- If WebGL is unavailable, each scene shows a static emblem instead of an empty canvas.
- The custom cursor and cursor tracking only run on devices with a fine pointer; touch devices get a
  slow idle motion instead.

## Deploying

`npm run build` outputs a static site to `dist/`. Host it on any static host (Vercel, Netlify,
GitHub Pages, Cloudflare Pages). Set the four `VITE_EMAILJS_*` values in the host's environment settings so the
contact form works there too. Before deploying, replace the placeholders listed above and update the Open Graph image
at `public/og.svg` if you want a custom share preview.
