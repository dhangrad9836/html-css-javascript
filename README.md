# ScanLab

A no-build learning app for refreshing front-end fundamentals and going deep on JavaScript, ending with a real capstone: **NeuroView**, an MRI study viewer built with vanilla HTML, CSS and JavaScript.

Everything runs from static files, so it deploys directly to GitHub Pages. No frameworks, no npm install, no build step.

## Run it locally

Open the folder in VS Code and either:

- use the **Live Server** extension and open `index.html`, or
- run a local server from the project root:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Double-clicking `index.html` usually works too, because everything is plain scripts rather than ES modules — but a local server behaves like GitHub Pages and avoids browser file:// quirks with storage.

## Deploy to GitHub Pages

1. Create a repository and push this folder so `index.html` is at the repository root.
2. On GitHub: **Settings → Pages → Build and deployment**.
3. Source: **Deploy from a branch**. Branch: `main`, folder: `/ (root)`. Save.
4. Wait for the published URL (usually `https://<user>.github.io/<repo>/`).
5. Open it on a phone and run the responsive checklist from Lesson 10 on the real URL.

`.nojekyll` is included so GitHub Pages serves the folders as-is. All links are relative, so the site works under a repository subpath as well as a user site.

## What is inside

| Path | Purpose |
| --- | --- |
| `index.html` | App shell: top bar, curriculum sidebar, main region |
| `assets/css/app.css` | Design system and all platform components |
| `assets/js/app.js` | Hash router, sidebar mobile drawer, focus trap, progress UI |
| `assets/js/views.js` | Home, lesson, capstone and playground rendering |
| `assets/js/sandbox.js` | Live lab runner (iframe + captured console) |
| `assets/js/highlight.js` | Small dependency-free HTML/CSS/JS highlighter |
| `assets/js/store.js` | localStorage progress (lessons, quizzes, checklists) |
| `assets/js/data/` | The curriculum: four data files plus the capstone brief |
| `capstone/` | Working reference build of the MRI viewer |
| `assets/img/sample-scan.svg` | Synthetic scan used in the CSS/image labs |

## Curriculum

**Track 1 — HTML & CSS foundations (5 lessons, about 2.3 hours)**

1. Document structure & semantics
2. The box model & spacing
3. Flexbox layout
4. CSS Grid
5. Modern CSS toolkit

**Track 2 — Responsive design & mobile menus (5 lessons, about 2.5 hours)**

6. Mobile-first responsive layout
7. Responsive images
8. Mobile menu: CSS-only (details/summary)
9. Mobile menu: JavaScript drawer (ARIA, Escape, focus trap, scroll lock)
10. Responsive audit & debugging

**Track 3 — JavaScript (15 lessons, about 8 hours)**

11. Values, types & truthiness
12. Functions, scope & closures
13. Arrays & iteration
14. Loops & iteration
15. Objects & modern syntax
16. The DOM & safe rendering
17. Events & delegation
18. Forms & validation
19. JSON & browser storage
20. Async JavaScript & promises
21. fetch & working with APIs
22. Classes, prototypes & `this`
23. Errors & debugging
24. Modules, structure & testing
25. Canvas & browser APIs

**Track 4 — Capstone**

The brief lives inside the app at **Capstone brief**: feature set, data model, architecture, six milestones with deliverables and "done when" tests, deployment steps, and a self-assessment rubric. The working reference implementation is in `capstone/` and is linked from the app.

## How the lessons work

Each lesson has short explanations, real code, and at least one interactive lab:

- **Preview labs** run HTML/CSS/JS in a sandboxed iframe.
- **Console labs** capture `console.log`, warnings and errors in a console panel.
- **Quizzes** explain the answer immediately.
- **Checklists** are saved per lesson.

Progress is stored in `localStorage` under `scanlab.progress.v1`. It is per browser and per origin; use **Reset progress** in the sidebar to start over. The playground auto-saves its code under `scanlab.playground.v1`.

The app's own navigation is the accessible mobile drawer from Lesson 9 — on a narrow window, the menu button opens a drawer with a scrim, Escape to close, a focus trap, and focus returned to the trigger.

## Edit or extend the curriculum

Lessons are plain objects in `assets/js/data/*.js`. A minimal lesson:

```js
{
  id: "my-lesson",
  navTitle: "Sidebar label",
  title: "Lesson title",
  summary: "One paragraph shown under the title.",
  minutes: 20,
  goals: ["What the learner can do afterwards"],
  blocks: [
    { type: "prose", html: "<p>Explanatory HTML.</p>" },
    { type: "code", lang: "js", title: "example.js", code: "console.log('hi');" },
    {
      type: "lab",
      id: "lab-my-lab",
      title: "Try it",
      mode: "both",            // "preview" | "console" | "both"
      height: 300,
      brief: "What to do.",
      hint: "Optional nudge.",
      files: { html: "", css: "", js: "" }
    },
    {
      type: "quiz",
      id: "q-my-question",
      question: "Question?",
      options: ["A", "B", "C"],
      answer: 1,
      explain: "Why B is right."
    },
    {
      type: "task",
      id: "task-my-lesson",
      title: "Practice",
      items: ["A checklist item"]
    },
    { type: "callout", tone: "tip", title: "Note", html: "<p>…</p>" }
  ]
}
```

Add it to a track's `lessons` array. Quiz and task ids must be unique; the sidebar and progress counts update automatically from the data.

## Reference build notes

`capstone/app.js` generates 24 synthetic 256×256 slices per sequence in the browser, caches them per patient, maps them through a window/level lookup table, and draws them on a device-pixel-ratio-aware canvas. Measurements use a documented 240 mm field of view (`0.9375 mm` per pixel) and are stored per slice.

All scan data is synthetic. The project is a teaching reference, **not** a medical device, and must never be used with real patient data or for diagnosis.
