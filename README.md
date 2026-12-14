# Loigen Lariosa · Portfolio 2026

An interactive portfolio built as a neon 3D desk scene. A developer sits at a desk with a flip book on it. Scroll or click the book to open it, then read it page by page while the desk stays in view behind it.

Built with **React 19**, **Vite** and **three.js**. The scene is made from primitives only, so there are no model or texture files to load.

## Features

- **Desk scene**: a seated developer with idle glances and blinks, a routine that pushes the keyboard aside and works on the MacBook, two monitors, a holo screen and a coffee mug.
- **Flip book**: 3D CSS page turns covering Cover, Contents, About, Skills, Career, Projects, Services, Education, Contact and Back cover. You can turn pages with the keyboard, swipes or the page dots. The URL hash follows the current page, but every visit starts at the desk; links like `#projects` don't skip it.
- **Desk panels**: click the mug for **Hobbies**, or the monitors for **Setup**.
- **Robot face**: its eyes and head follow the cursor, and it blinks.
- **Neon cursor**: a dot with a trailing ring, sparks and click ripples. It only appears on mouse or trackpad devices.
- **Copy protection**: blocks select-all, copy, cut and drag. Form fields still work.
- **Responsive**: works on every screen size.
  - Phones and small tablets show one page at a time, sliding between pages in 2D (iOS Safari cannot scroll inside 3D-flipped pages).
  - Phones turned sideways get a wide page and a compact intro.
  - Desktops show a two-page spread, and a larger book on 1440p and 4K screens.
  - Touch devices see "swipe / tap" hints.
- **Reduced motion**: the custom cursor and CSS animations turn off when the OS asks for reduced motion.

## Getting started

```bash
npm install
npm run dev       # dev server
npm run build     # production build → dist/
npm run preview   # serve the build
npm run lint      # ESLint
```

## Project structure

```
src/
├── main.jsx              entry: copy protection + <App/>
├── App.jsx               open/close state, panels, layout
├── noCopy.js             select-all / copy / drag blocking
├── index.css             theme, book, panels, cursor styles
├── data/
│   └── content.js        ALL portfolio text lives here
├── components/
│   ├── ThreeBackground.jsx   mounts the 3D scene
│   ├── Intro.jsx             landing overlay (name + buttons)
│   ├── Book.jsx              flip-book engine (navigation, hash, swipe)
│   ├── DeskPanel.jsx         Hobbies / Setup panels
│   ├── Cursor.jsx            canvas cursor + trail
│   └── pages/
│       ├── index.js          page order and chapter intros
│       ├── Pages.jsx         page components
│       └── hooks.js          useCountUp, useTypewriter
└── three/
    ├── Experience.js     builds the scene and runs the loop
    ├── config.js         camera, rig, intro, robot settings
    ├── core/             camera + renderer
    ├── systems/          input: intro (open/close/pick), mouse, pages, resize
    └── world/            desk + person, robot, camera rig, lights, stars, grid
```

## Editing content

All text is in [`src/data/content.js`](src/data/content.js), so you don't need to edit any component. Optional fields are hidden when left empty:

| Field | Hidden when empty |
| --- | --- |
| `profile.phone`, `profile.replyTime` | Contact page rows |
| `profile.resumeUrl` | Résumé button. Put the PDF in `public/` and set `'/resume.pdf'`. |
| `profile.socials` | Social links. GitHub and LinkedIn entries are commented out and ready to fill. |
| `projects[].year`, `.metric`, `.links.live`, `.links.code` | Their project-card parts |
| `education.certifications`, `education.learning` | Their Education sections |
| `experience[].current` | Shows the **CURRENT** tag when `true` |

`hobbies` and `setup` fill the two desk panels. To add or reorder book pages, edit `src/components/pages/index.js`.

## How the 3D scene and React talk

They communicate through `window` CustomEvents:

| Event | Sent by | Meaning |
| --- | --- | --- |
| `desk:request-open` | Intro button | Ask the scene to open the book |
| `desk:open` | scene | Camera reached the book, so show it |
| `desk:close` | App | Book closed, so move the camera back to the desk |
| `desk:request-panel` `{name}` | Intro buttons | Ask for the `hobbies` or `setup` panel |
| `desk:panel` `{name}` | scene | Show that panel |
| `desk:panel-close` | DeskPanel | Panel closed, so return the camera |
| `book:page` `{progress}` | Book | Current page, used for the camera sway |

The scene also sets the `--intro` CSS variable (0 to 1 while opening) and adds `body.hover-3d` while the pointer is over something clickable.

## Tuning

- **`src/three/config.js`**:
  - `rig`: the desk and book camera shots, and the parallax.
  - `intro`: scroll sensitivity, the point where a scroll commits to opening (`commitAt`), and the animation duration.
  - `robot`: its position and scale.
  - Also the stars, grid and fog settings.
- **`src/three/world/desk.js`**:
  - `MUG_SIZE`: the mug scale.
  - `CYCLE` / `R`: timing in seconds of the laptop routine (keyboard push, carry, use, return).
  - `KB_PARK`: how far the keyboard slides.
  - `GLANCES`: where the person looks while idle.
- **Book size**: `--page-w` / `--page-h` in `src/index.css`, set per breakpoint: the default, single-page (`max-width: 860px` or short landscape), short landscape, and large displays. The single-page query is also in `SINGLE_PAGE` in `Book.jsx`, so keep the two the same.

## Notes

- Copy protection only stops casual copying. Anyone with dev tools can still read the text.
- `public/favicon.svg` is the neon "LL" mark.
