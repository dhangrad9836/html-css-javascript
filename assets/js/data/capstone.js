(function () {
  "use strict";

  window.SCANLAB_CAPSTONE = {
    title: "NeuroView — an MRI study viewer",
    summary:
      "Build a responsive, keyboard-friendly MRI review workstation in vanilla HTML, CSS and JavaScript: synthetic studies, a canvas slice viewer, window/level controls, and millimetre measurements. Then ship it on GitHub Pages.",
    goals: [
      "Structure a multi-file vanilla JavaScript app without a framework",
      "Render grayscale pixel data on canvas and manipulate it with a lookup table",
      "Design a dense, dark workstation UI that still works at 320px",
      "Apply the accessibility and responsive checklist to a real interface",
      "Publish a portfolio piece you can explain line by line"
    ],
    blocks: [
      {
        type: "prose",
        html:
          "<p>You have refreshed layout, learned the mobile menu pattern twice, and gone through the JavaScript language, the DOM, events, forms, async and canvas. This is where those threads meet.</p>" +
          "<h2>What NeuroView is</h2>" +
          "<p>A single-page workstation with three regions: a study panel for choosing a patient and sequence, a viewer that renders one slice at a time, and a findings panel for measurements. It uses generated grayscale data — no network, no accounts, no build step — so the whole project can live on GitHub Pages.</p>" +
          "<p>The interaction target is modest and specific: change patient, change sequence, scrub slices, adjust window and level, drag a measurement, clear measurements. Six behaviours, done properly, are a better portfolio piece than twenty half-finished features.</p>"
      },
      {
        type: "callout",
        tone: "warn",
        title: "Synthetic data only — this is not medical software",
        html:
          "<p>Generate your slices in code, or use openly licensed sample images. Never put real patient data in a public repository, and never present the result as a diagnostic tool. Real DICOM parsing, PHI handling and clinical validation are far outside this project's scope.</p>"
      },
      {
        type: "prose",
        html:
          "<h2>The must-have feature set</h2>" +
          "<ul>" +
          "<li><strong>Study selection:</strong> three patients, each with T1 and T2 series of 24 slices, plus metadata (date, age/sex, thickness, finding text).</li>" +
          "<li><strong>Slice navigation:</strong> a range input, previous/next buttons and arrow keys, all driving the same state.</li>" +
          "<li><strong>Canvas rendering:</strong> crisp at any width and device pixel ratio, with window and level sliders plus three presets.</li>" +
          "<li><strong>Measurements:</strong> drag on the image to draw a line; show the length in millimetres; keep measurements per slice; list and clear them.</li>" +
          "<li><strong>Responsive workstation:</strong> three columns on desktop, two on tablet, one on a phone with the viewer first.</li>" +
          "<li><strong>Accessibility:</strong> labelled controls, visible focus, keyboard shortcuts, live announcements for measurements, reduced-motion support.</li>" +
          "</ul>" +
          "<p>The reference build in <code>capstone/</code> implements this exact scope. Build yours from the brief first; read its source when you get stuck or want to compare approaches.</p>"
      },
      {
        type: "code",
        lang: "js",
        title: "the data model",
        code:
          "const study = {\n" +
          "  id: 'S-1042',\n" +
          "  patient: { name: 'A. Okafor', age: 58, sex: 'F' },\n" +
          "  studyDate: '2026-11-18',\n" +
          "  modality: 'MR',\n" +
          "  region: 'Brain',\n" +
          "  series: [\n" +
          "    { id: 't1', label: 'T1 axial', slices: 24, thicknessMm: 3.2 },\n" +
          "    { id: 't2', label: 'T2 axial', slices: 24, thicknessMm: 3.2 }\n" +
          "  ],\n" +
          "  finding: '2.1 cm ring-enhancing lesion in the left frontal lobe.'\n" +
          "};"
      },
      {
        type: "prose",
        html:
          "<h2>Architecture: one state, one render</h2>" +
          "<p>Keep all mutable state in one object: patient index, sequence, slice, window, level, tool, measurements. Every event handler changes that object and calls <code>render()</code>. The render function reads state and paints the DOM and canvas. No handler should update a widget directly and hope the rest stays in sync.</p>" +
          "<p>Split by responsibility, and let dependencies point one way:</p>"
      },
      {
        type: "code",
        lang: "text",
        title: "suggested file tree",
        code:
          "mri-viewer/\n" +
          "  index.html\n" +
          "  css/\n" +
          "    base.css        tokens, typography, focus styles\n" +
          "    layout.css      workstation grid + breakpoints\n" +
          "    viewer.css      canvas stage, overlays, controls\n" +
          "  js/\n" +
          "    main.js         wire events, own state, call render\n" +
          "    data/\n" +
          "      studies.js    patient and series metadata\n" +
          "      phantom.js    generates the grayscale volumes\n" +
          "    viewer/\n" +
          "      render.js     canvas drawing + overlays\n" +
          "      window-level.js  lookup tables and presets\n" +
          "    ui/\n" +
          "      controls.js   study panel, sliders, tools\n" +
          "      measurements.js  drag, list, mm conversion\n" +
          "  README.md"
      },
      {
        type: "prose",
        html:
          "<h2>The one piece of image math you need</h2>" +
          "<p>A window and level map a range of stored values to black through white. <code>level</code> is the centre of the range, <code>window</code> is its width. Values below the range become 0; above become 255. Build the lookup table once per change, then apply it to every pixel — that is what makes the sliders feel instant.</p>"
      },
      {
        type: "code",
        lang: "js",
        title: "window/level lookup table",
        code:
          "export function buildLut(window, level) {\n" +
          "  const lut = new Uint8ClampedArray(256);\n" +
          "  const low = level - window / 2;\n\n" +
          "  for (let i = 0; i < 256; i += 1) {\n" +
          "    // Uint8ClampedArray clamps to 0-255 automatically\n" +
          "    lut[i] = ((i - low) / window) * 255;\n" +
          "  }\n\n" +
          "  return lut;\n" +
          "}\n\n" +
          "// then, per pixel: out[i] = lut[slice[i]];"
      },
      {
        type: "prose",
        html:
          "<h2>Build order</h2>" +
          "<ol>" +
          "<li>Static shell and responsive grid — placeholder blocks, no canvas yet.</li>" +
          "<li>Generate one volume, wire patient/sequence/slice state, render a dumb canvas rectangle.</li>" +
          "<li>Real pixel rendering with window/level and overlays.</li>" +
          "<li>Pointer measurements with a live preview and a list.</li>" +
          "<li>Persistence, performance and resize behaviour.</li>" +
          "<li>Audit pass, README and GitHub Pages deployment.</li>" +
          "</ol>" +
          "<p>Each milestone below has explicit deliverables and a “done when” test. Do not move on until the test passes; that is exactly how professional work is staged.</p>"
      },
      {
        type: "callout",
        tone: "tip",
        title: "Scale is a decision, not a guess",
        html:
          "<p>Pick a field of view (for example 240 mm across a 256-pixel image) and write the conversion down: <code>mmPerPixel = fovMm / imageWidth</code>. Then a 100-pixel line is 93.75 mm. Keep the constant in one module so the measurement list and the on-canvas label can never disagree.</p>"
      },
      {
        type: "prose",
        html:
          "<h2>Deploy to GitHub Pages</h2>" +
          "<ol>" +
          "<li>Create a repository and push the project. Keep <code>index.html</code> at the root.</li>" +
          "<li>In repository Settings → Pages, deploy from the <code>main</code> branch, root folder.</li>" +
          "<li>Wait for the URL, open it on your phone, and run the audit checklist again on the real origin.</li>" +
          "<li>Add the live link and two screenshots to the README.</li>" +
          "</ol>" +
          "<p>If you use ES modules, they work over HTTPS on Pages. For local development use VS Code Live Server or <code>python -m http.server</code>; opening <code>index.html</code> from the filesystem will block module imports.</p>"
      },
      {
        type: "callout",
        tone: "info",
        title: "Stretch goals, after it ships",
        html:
          "<p>Cine playback with <code>requestAnimationFrame</code>; saved annotations per study; a true multiplanar layout (axial, sagittal, coronal); exportable report with measured findings; importing a real DICOM sample with a library. Pick one, finish it, then stop.</p>"
      }
    ],
    milestones: [
      {
        title: "Shell and responsive workstation",
        detail:
          "Set up the repository and the page skeleton. Three regions that collapse cleanly, before any medical logic exists.",
        deliverables: [
          "Semantic page: header, study panel, viewer, findings panel, footer",
          "CSS grid with three columns that reflows to one column below 860px",
          "Viewer appears first on a phone",
          "No horizontal scroll at 320, 375, 768 and 1280px"
        ],
        done: "You can navigate every control with a keyboard and nothing overlaps at 320px."
      },
      {
        title: "Synthetic studies and slice state",
        detail:
          "Create three patients with T1/T2 volumes and wire patient, sequence and slice changes through one state object.",
        deliverables: [
          "Generated 24-slice volumes for both sequences (or an equivalent fixture)",
          "Patient select, sequence toggle, slice range and prev/next buttons",
          "Metadata panel updates with the current selection",
          "Changing patient or sequence resets slice and measurements safely"
        ],
        done: "Every control shows the same current slice, and the URL-less page never gets out of sync."
      },
      {
        title: "Canvas renderer and window/level",
        detail:
          "Render the current slice on a device-pixel-ratio-aware canvas and map values through a lookup table.",
        deliverables: [
          "Crisp rendering at every width and on a 2× display",
          "Window and level sliders with numeric readouts",
          "Three presets (brain, soft tissue, bone)",
          "Corner overlays: patient, series, W/L, field of view"
        ],
        done: "Dragging the sliders changes contrast instantly, with no flicker, blur or layout shift."
      },
      {
        title: "Measurement tool",
        detail:
          "Drag across the image to measure, convert to millimetres, and manage a list of measurements.",
        deliverables: [
          "Pointer drag with a live dashed preview",
          "One documented mm-per-pixel conversion",
          "Measurements stored per slice and listed with size",
          "Clear-all button and click-to-jump from the list",
          "Touch drag works without scrolling the page"
        ],
        done: "Measurements on two different slices survive navigation and reappear in the right place."
      },
      {
        title: "State, persistence and performance",
        detail:
          "Consolidate rendering around state, cache the expensive work, and respect the layout when it changes.",
        deliverables: [
          "One <code>render()</code> driven by a single state object",
          "Preferences (tool, sequence, window/level) restored from localStorage",
          "Volumes generated once and cached",
          "ResizeObserver redraws at the right size",
          "No console errors or warnings during a full pass"
        ],
        done: "Switching studies and resizing stays responsive on a mid-range phone."
      },
      {
        title: "Polish, accessibility and ship",
        detail:
          "Run the audit checklist, write the README, and publish the project.",
        deliverables: [
          "Keyboard-only pass with visible focus and documented shortcuts",
          "Reduced-motion handling and correctly labelled controls",
          "README with what it does, how it works, and two screenshots",
          "Live GitHub Pages URL",
          "Lighthouse accessibility score of at least 95"
        ],
        done: "Someone can open the link on a phone and use it without you explaining anything."
      }
    ],
    rubric: [
      {
        criterion: "Structure & semantics",
        weight: "15",
        excellent:
          "Landmarks, one h1, labelled controls, logical heading order, no div buttons.",
        adequate: "Mostly semantic with a few shortcuts that hurt keyboard or screen reader use."
      },
      {
        criterion: "Responsive layout",
        weight: "20",
        excellent:
          "Works from 320 to 1440, panels reflow intentionally, viewer first on mobile, no overflow.",
        adequate: "Works at common widths with some cramped controls or a hidden scrollbar."
      },
      {
        criterion: "JavaScript architecture",
        weight: "25",
        excellent:
          "Small modules, one state object, pure helpers, no globals, events delegated where sensible.",
        adequate: "Works but logic is mixed into handlers and state is duplicated in the DOM."
      },
      {
        criterion: "Canvas & interaction",
        weight: "25",
        excellent:
          "Crisp at any DPR, instant window/level, accurate measurements, cached volumes, clean resize.",
        adequate: "Renders correctly with some interaction or performance gaps."
      },
      {
        criterion: "Accessibility & polish",
        weight: "15",
        excellent:
          "Keyboard shortcuts, visible focus, live announcements, reduced motion, empty states.",
        adequate: "Basic keyboard access and labels, incomplete feedback."
      }
    ]
  };
})();
