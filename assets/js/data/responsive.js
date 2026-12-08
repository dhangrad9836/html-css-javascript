(function () {
  "use strict";
  window.SCANLAB_TRACKS = window.SCANLAB_TRACKS || [];

  window.SCANLAB_TRACKS.push({
    id: "responsive",
    label: "Track 02",
    title: "Responsive design & mobile menus",
    blurb: "Mobile-first layout, responsive images, and the mobile navigation pattern from both directions: CSS-only, then JavaScript with real focus management.",
    lessons: [
      {
        id: "mobile-first",
        navTitle: "Mobile-first responsive layout",
        title: "Mobile-first responsive layout",
        summary:
          "Start with the smallest screen, then add layout as space appears. This keeps your CSS additive instead of a pile of overrides fighting each other.",
        minutes: 30,
        goals: [
          "Write mobile-first styles with min-width media queries",
          "Choose breakpoints from content, not device names",
          "Use em-based queries that respect user font size",
          "Avoid the mobile viewport unit trap with dvh"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Desktop-first CSS starts wide and subtracts. Mobile-first starts narrow and adds. The second approach produces less code and fewer specificity fights, because every query only introduces what the larger screen needs.</p>" +
              "<pre><code>/* base: phone */\n.cards { display: grid; gap: 12px; }\n\n/* tablet and up */\n@media (min-width: 40em) { … }\n\n/* desktop and up */\n@media (min-width: 62em) { … }</code></pre>" +
              "<p>Order matters: at 1200px, <em>all</em> matching queries apply in source order, so the 62em rules win. If you mix max-width and min-width queries carelessly, the cascade turns against you.</p>"
          },
          {
            type: "prose",
            html:
              "<h2>Breakpoints follow content</h2>" +
              "<p>There is no list of device widths to memorise. Resize the window until the layout stops working — a line of text gets too long, cards get too narrow, a toolbar wraps badly — and put a breakpoint there. Common ranges: around 40em for two columns, 60–64em for a sidebar layout, 75em for a wide workstation.</p>" +
              "<p>Use <code>em</code> in queries. Media query <code>em</code> values are relative to the browser's default font size, so they scale with the user's text-size preference. <code>px</code> does not.</p>"
          },
          {
            type: "callout",
            tone: "warn",
            title: "100vh is not the visible screen on phones",
            html:
              "<p>Mobile browsers show and hide toolbars while you scroll, so <code>100vh</code> can be taller than what is visible. Use <code>100dvh</code> for app shells, with <code>100vh</code> first as a fallback for older browsers.</p>"
          },
          {
            type: "lab",
            id: "lab-mobile-first",
            title: "Stack, then split",
            mode: "preview",
            height: 300,
            brief:
              "The profile card is one column on phones. From 640px it should become two columns — a scan on the left, details on the right — using a single min-width query. Do not change the mobile base layout.",
            hint:
              "Set <code>.profile { display: grid; gap: 16px; }</code> at the base. Then inside <code>@media (min-width: 640px)</code> add <code>grid-template-columns: 180px 1fr</code> and make the image fill its cell.",
            files: {
              html:
                '<article class="profile">\n' +
                '  <img src="assets/img/sample-scan.svg" alt="Synthetic axial MRI slice">\n' +
                '  <div class="details">\n' +
                "    <h1>A. Okafor</h1>\n" +
                "    <p>58F · Axial T2 · 24 slices</p>\n" +
                "    <p>Referred for headache and left-sided weakness.</p>\n" +
                "  </div>\n" +
                "</article>\n",
              css:
                "body { margin: 0; padding: 20px; background: #f4f6f9; }\n" +
                ".profile {\n" +
                "  padding: 20px;\n" +
                "  border: 1px solid #dfe6ef;\n" +
                "  border-radius: 16px;\n" +
                "  background: #fff;\n" +
                "}\n" +
                ".profile img { width: 100%; border-radius: 12px; }\n" +
                ".details h1 { margin: 0 0 4px; font-size: 22px; }\n" +
                ".details p { margin: 0 0 8px; color: #5a6c83; font-size: 14px; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-mobile-first",
            question: "Which query matches a mobile-first stylesheet?",
            options: [
              "@media (max-width: 640px) { … }",
              "@media (min-width: 640px) { … }",
              "@media (width: 640px) { … }",
              "@media (device-width: 640px) { … }"
            ],
            answer: 1,
            explain:
              "Mobile-first means the base styles already serve small screens, and <code>min-width</code> queries add rules as the viewport grows."
          },
          {
            type: "task",
            id: "task-mobile-first",
            title: "Resize with intent",
            items: [
              "Pick one page and write down where the layout actually breaks",
              "Place breakpoints at those widths, not at device names",
              "Confirm the page has no horizontal scroll from 320px to 1440px",
              "Test at 200% browser zoom and check that nothing overlaps"
            ]
          }
        ]
      },
      {
        id: "responsive-images",
        navTitle: "Responsive images",
        title: "Responsive images",
        summary:
          "Serve the right pixels, reserve the space before load, and keep images from destroying your layout or your load time.",
        minutes: 25,
        goals: [
          "Use srcset and sizes to let the browser choose a file",
          "Use picture for art direction, not just resolution",
          "Prevent layout shift with intrinsic dimensions or aspect-ratio",
          "Load off-screen images lazily"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>A phone does not need a 2400px wide hero image, and a 4K monitor does not want a 400px one. <code>srcset</code> offers candidates, <code>sizes</code> tells the browser how wide the image will actually render, and the browser picks. You are giving hints, not commands.</p>" +
              "<p><strong>Reserve the box before the bytes arrive.</strong> Either set <code>width</code> and <code>height</code> attributes (the browser derives the aspect ratio) or set <code>aspect-ratio</code> in CSS. Without this, content jumps when images load and you get a poor Cumulative Layout Shift score.</p>"
          },
          {
            type: "code",
            lang: "html",
            title: "resolution switching + art direction",
            code:
              '<img\n' +
              '  src="scans/axial-800.jpg"\n' +
              '  srcset="scans/axial-480.jpg 480w,\n' +
              '          scans/axial-800.jpg 800w,\n' +
              '          scans/axial-1400.jpg 1400w"\n' +
              '  sizes="(min-width: 900px) 640px, 100vw"\n' +
              '  width="800" height="800"\n' +
              '  alt="Axial T2 slice showing a left frontal lesion"\n' +
              '  loading="lazy" decoding="async">\n\n' +
              '<picture>\n' +
              '  <source media="(min-width: 900px)" srcset="hero-wide.jpg">\n' +
              '  <img src="hero-square.jpg" alt="MRI scanner room" width="600" height="600">\n' +
              "</picture>"
          },
          {
            type: "prose",
            html:
              "<h2>Cropping without distortion</h2>" +
              "<p><code>object-fit: cover</code> fills a fixed box and crops the overflow; <code>contain</code> fits the whole image and leaves bars. For a scan thumbnail grid, cover is usually right. For a diagnostic view, contain is mandatory — never crop the anatomy you are asking someone to inspect.</p>" +
              "<p>Use <code>loading=\"lazy\"</code> for images below the fold. Do not lazy-load the main scan that is visible on load; that delays the one thing the page exists for.</p>"
          },
          {
            type: "lab",
            id: "lab-responsive-images",
            title: "A thumbnail that cannot jump",
            mode: "preview",
            height: 300,
            brief:
              "Make the image fill a 16:9 box without distortion, reserve its space, and add a caption. Then resize the preview panel: the card should stay stable while the image scales.",
            hint:
              "Add <code>aspect-ratio: 16 / 9; object-fit: cover; width: 100%</code> to the image and a <code>figure</code> wrapper with <code>margin: 0</code>. Add <code>overflow: hidden</code> to the card if the corners poke out.",
            files: {
              html:
                '<figure class="card">\n' +
                '  <img src="assets/img/sample-scan.svg" alt="Synthetic axial MRI slice" loading="lazy">\n' +
                "  <figcaption>Axial T2 · slice 12 of 24 · 3.2 mm</figcaption>\n" +
                "</figure>\n",
              css:
                "body { margin: 0; padding: 20px; background: #f4f6f9; }\n" +
                ".card {\n" +
                "  max-width: 420px;\n" +
                "  padding: 12px;\n" +
                "  border: 1px solid #dfe6ef;\n" +
                "  border-radius: 14px;\n" +
                "  background: #fff;\n" +
                "}\n" +
                ".card img {\n" +
                "  height: 220px; /* forces distortion — fix me */\n" +
                "  border-radius: 10px;\n" +
                "}\n" +
                "figcaption { margin-top: 8px; color: #5a6c83; font-size: 13px; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-sizes",
            question: "What does the <code>sizes</code> attribute tell the browser?",
            options: [
              "The exact file size in kilobytes",
              "How wide the image will render at different viewport widths",
              "Which image format to download",
              "The maximum resolution the screen supports"
            ],
            answer: 1,
            explain:
              "The browser combines <code>sizes</code> with the device pixel ratio to estimate the rendered pixel width, then chooses the smallest candidate in <code>srcset</code> that covers it."
          },
          {
            type: "task",
            id: "task-images",
            title: "Image hygiene",
            items: [
              "Every image has width and height attributes or a CSS aspect ratio",
              "Below-the-fold images use <code>loading=\"lazy\"</code>",
              "Decorative images use <code>alt=\"\"</code>; informative images describe the finding",
              "No image is stretched by a fixed width and height without object-fit"
            ]
          }
        ]
      },
      {
        id: "css-mobile-menu",
        navTitle: "Mobile menu: CSS-only",
        title: "Mobile menu: CSS-only",
        summary:
          "Sometimes you do not need JavaScript at all. The details element gives you expand/collapse with keyboard support, focus handling and a no-JS fallback for free.",
        minutes: 30,
        goals: [
          "Build a disclosure menu with details and summary",
          "Style summary as a proper control without losing its semantics",
          "Show a full nav on desktop and the disclosure on mobile",
          "Recognise when CSS-only is not enough"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Before reaching for a script, ask what the menu actually does. If it is a small site nav that expands in place, <code>details</code> and <code>summary</code> are a strong answer. The browser handles Enter and Space, focus stays sensible, and the content remains in the DOM when closed.</p>" +
              "<p>The older <em>checkbox hack</em> — a hidden checkbox plus <code>:checked</code> selectors — also works without JS, but the label is not announced as an expandable control and the state is invisible to assistive tech. Use <code>details</code> instead.</p>"
          },
          {
            type: "code",
            lang: "html",
            title: "Disclosure navigation",
            code:
              '<header class="bar">\n' +
              '  <a class="brand" href="/">NeuroView</a>\n\n' +
              '  <nav class="desktop" aria-label="Primary">\n' +
              '    <a href="/studies">Studies</a>\n' +
              '    <a href="/patients">Patients</a>\n' +
              "  </nav>\n\n" +
              '  <details class="mobile">\n' +
              "    <summary>Menu</summary>\n" +
              '    <nav aria-label="Primary mobile">\n' +
              '      <a href="/studies">Studies</a>\n' +
              '      <a href="/patients">Patients</a>\n' +
              "    </nav>\n" +
              "  </details>\n" +
              "</header>"
          },
          {
            type: "code",
            lang: "css",
            title: "styles.css",
            code:
              ".desktop { display: none; }\n\n" +
              ".mobile summary {\n" +
              "  list-style: none;\n" +
              "  display: inline-flex;\n" +
              "  align-items: center;\n" +
              "  gap: 8px;\n" +
              "  padding: 8px 14px;\n" +
              "  border: 1px solid #c9d4e2;\n" +
              "  border-radius: 8px;\n" +
              "  cursor: pointer;\n" +
              "}\n\n" +
              ".mobile summary::-webkit-details-marker { display: none; }\n" +
              ".mobile summary::after { content: \"▾\"; }\n" +
              ".mobile[open] summary::after { transform: rotate(180deg); }\n\n" +
              ".mobile nav {\n" +
              "  display: grid;\n" +
              "  gap: 4px;\n" +
              "  padding: 8px;\n" +
              "  border: 1px solid #dfe6ef;\n" +
              "  border-radius: 10px;\n" +
              "  background: #fff;\n" +
              "}\n\n" +
              "@media (min-width: 760px) {\n" +
              "  .desktop { display: flex; gap: 16px; }\n" +
              "  .mobile { display: none; }\n" +
              "}"
          },
          {
            type: "callout",
            tone: "info",
            title: "Do not use role=\"menu\" for site navigation",
            html:
              "<p>The ARIA <code>menu</code> role describes an application menu with arrow-key navigation, like a desktop menu bar. A list of links is just a nav with links. Adding menu roles without implementing the keyboard contract makes the page worse.</p>"
          },
          {
            type: "lab",
            id: "lab-css-menu",
            title: "Ship the CSS-only menu",
            mode: "preview",
            height: 320,
            brief:
              "Style the summary as a real button, hide the mobile disclosure on wide screens, and show the desktop nav instead. Then open the menu and tab through it — note that the browser handles all of it.",
            hint:
              "Hide the marker with <code>list-style: none</code> and <code>summary::-webkit-details-marker { display: none }</code>. Use <code>@media (min-width: 760px)</code> to swap <code>.desktop</code> and <code>.mobile</code>.",
            files: {
              html:
                '<header class="bar">\n' +
                '  <a class="brand" href="#">NeuroView</a>\n' +
                '  <nav class="desktop" aria-label="Primary">\n' +
                '    <a href="#">Studies</a>\n' +
                '    <a href="#">Patients</a>\n' +
                '    <a href="#">Reports</a>\n' +
                "  </nav>\n" +
                '  <details class="mobile">\n' +
                "    <summary>Menu</summary>\n" +
                '    <nav aria-label="Primary mobile">\n' +
                '      <a href="#">Studies</a>\n' +
                '      <a href="#">Patients</a>\n' +
                '      <a href="#">Reports</a>\n' +
                "    </nav>\n" +
                "  </details>\n" +
                "</header>\n",
              css:
                "body { margin: 0; font-family: system-ui, sans-serif; }\n" +
                ".bar {\n" +
                "  display: flex; align-items: center; justify-content: space-between;\n" +
                "  gap: 16px; padding: 12px 18px; border-bottom: 1px solid #dfe6ef;\n" +
                "}\n" +
                ".brand { font-weight: 700; color: #0f1b2d; text-decoration: none; }\n" +
                ".desktop { display: none; }\n" +
                ".mobile summary {\n" +
                "  padding: 8px 14px; border: 1px solid #c9d4e2;\n" +
                "  border-radius: 8px; cursor: pointer;\n" +
                "}\n" +
                ".mobile nav {\n" +
                "  display: grid; gap: 4px; padding: 8px; margin-top: 8px;\n" +
                "  border: 1px solid #dfe6ef; border-radius: 10px; background: #fff;\n" +
                "}\n" +
                ".mobile nav a { padding: 6px; color: #0f1b2d; text-decoration: none; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-details",
            question: "Why is <code>details</code> usually better than the checkbox hack for a menu?",
            options: [
              "It is faster to render",
              "The summary is announced as an expandable control and works with the keyboard out of the box",
              "It supports more CSS selectors",
              "It always animates smoothly"
            ],
            answer: 1,
            explain:
              "Native disclosure semantics include the expanded state and keyboard activation. A styled checkbox label looks similar but communicates none of that to assistive technology."
          },
          {
            type: "task",
            id: "task-css-menu",
            title: "Test the disclosure",
            items: [
              "Open and close the menu with a keyboard only",
              "Confirm the summary has a visible focus ring",
              "Check that links inside the menu are reachable with Tab while open",
              "Confirm the desktop nav appears above 760px and the disclosure disappears"
            ]
          }
        ]
      },
      {
        id: "js-mobile-menu",
        navTitle: "Mobile menu: JavaScript drawer",
        title: "Mobile menu: JavaScript drawer",
        summary:
          "A slide-in drawer with a scrim is the pattern most apps use. Do it properly: aria-expanded, Escape, focus trap, scroll lock, focus return, and cleanup when the viewport changes.",
        minutes: 40,
        goals: [
          "Wire a toggle button to a drawer with correct ARIA state",
          "Close on Escape and on scrim click, and return focus",
          "Trap focus inside the open drawer without breaking keyboard flow",
          "Reset state when switching to the desktop layout"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>A CSS-only disclosure expands in place. A drawer covers the page and needs more care: the user's focus is now inside an overlay, the background must not be reachable, and the page behind should not scroll.</p>" +
              "<p>The contract is small but every part matters:</p>" +
              "<ul>" +
              "<li>The trigger is a real <code>button</code> with <code>aria-expanded</code> and <code>aria-controls</code>.</li>" +
              "<li>Escape closes the drawer. Clicking the scrim closes it.</li>" +
              "<li>Tab cycles inside the open drawer; the background is <code>inert</code>.</li>" +
              "<li>Closing returns focus to the trigger.</li>" +
              "<li>Resizing to desktop clears the open state so nothing is left hidden.</li>" +
              "</ul>"
          },
          {
            type: "code",
            lang: "html",
            title: "index.html",
            code:
              '<button class="nav-toggle" id="navToggle" type="button"\n' +
              '        aria-expanded="false" aria-controls="siteNav">\n' +
              "  Menu\n" +
              "</button>\n\n" +
              '<nav class="drawer" id="siteNav" aria-label="Primary">\n' +
              '  <a href="/studies">Studies</a>\n' +
              '  <a href="/patients">Patients</a>\n' +
              "</nav>\n" +
              '<div class="scrim" id="scrim" hidden></div>'
          },
          {
            type: "code",
            lang: "js",
            title: "app.js",
            code:
              "var toggle = document.getElementById('navToggle');\n" +
              "var drawer = document.getElementById('siteNav');\n" +
              "var scrim = document.getElementById('scrim');\n" +
              "var wide = window.matchMedia('(min-width: 880px)');\n" +
              "var isOpen = false;\n" +
              "var lastFocus = null;\n\n" +
              "function setOpen(open) {\n" +
              "  isOpen = open;\n" +
              "  drawer.classList.toggle('is-open', open);\n" +
              "  toggle.setAttribute('aria-expanded', String(open));\n" +
              "  scrim.hidden = !open;\n" +
              "  document.body.classList.toggle('no-scroll', open);\n" +
              "  if (open) {\n" +
              "    lastFocus = document.activeElement;\n" +
              "    drawer.querySelector('a').focus();\n" +
              "  } else if (lastFocus) {\n" +
              "    lastFocus.focus();\n" +
              "  }\n" +
              "}\n\n" +
              "toggle.addEventListener('click', function () {\n" +
              "  setOpen(!isOpen);\n" +
              "});\n\n" +
              "scrim.addEventListener('click', function () { setOpen(false); });\n\n" +
              "document.addEventListener('keydown', function (event) {\n" +
              "  if (event.key !== 'Escape' || !isOpen) return;\n" +
              "  setOpen(false);\n" +
              "});\n\n" +
              "wide.addEventListener('change', function (event) {\n" +
              "  if (event.matches && isOpen) setOpen(false);\n" +
              "});"
          },
          {
            type: "prose",
            html:
              "<h2>The focus trap</h2>" +
              "<p>A trap is a loop around the drawer's focusable elements. On Tab from the last element, move to the first; on Shift+Tab from the first, move to the last. The Escape handler is what keeps this humane — never build a trap with no exit.</p>" +
              "<p>If you can, prefer <code>inert</code> on the rest of the page over manual traps. It removes the background from the tab order, pointer events and the accessibility tree in one attribute. Safari, Chrome, Firefox and Edge all support it now.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "minimal focus trap",
            code:
              "drawer.addEventListener('keydown', function (event) {\n" +
              "  if (event.key !== 'Tab') return;\n" +
              "  var nodes = drawer.querySelectorAll('a, button');\n" +
              "  var first = nodes[0];\n" +
              "  var last = nodes[nodes.length - 1];\n\n" +
              "  if (event.shiftKey && document.activeElement === first) {\n" +
              "    event.preventDefault();\n" +
              "    last.focus();\n" +
              "  } else if (!event.shiftKey && document.activeElement === last) {\n" +
              "    event.preventDefault();\n" +
              "    first.focus();\n" +
              "  }\n" +
              "});\n\n" +
              "/* and in setOpen(): */\n" +
              "document.getElementById('main').inert = open;"
          },
          {
            type: "lab",
            id: "lab-js-menu",
            title: "Implement the drawer",
            mode: "preview",
            height: 340,
            brief:
              "The markup and styles are ready. Finish <code>setOpen</code>: toggle the class, update <code>aria-expanded</code>, show the scrim, lock body scroll, move focus in, and restore focus on close. Then add Escape and the scrim click.",
            hint:
              "Use <code>drawer.classList.toggle('is-open', open)</code>, <code>toggle.setAttribute('aria-expanded', String(open))</code>, <code>scrim.hidden = !open</code> and <code>document.body.classList.toggle('no-scroll', open)</code>. On open, focus the first link; on close, focus the toggle.",
            files: {
              html:
                '<header class="bar">\n' +
                '  <a class="brand" href="#">NeuroView</a>\n' +
                '  <button class="nav-toggle" id="navToggle" type="button"\n' +
                '          aria-expanded="false" aria-controls="siteNav">Menu</button>\n' +
                "</header>\n\n" +
                '<nav class="drawer" id="siteNav" aria-label="Primary">\n' +
                '  <a href="#">Studies</a>\n' +
                '  <a href="#">Patients</a>\n' +
                '  <a href="#">Reports</a>\n' +
                '  <a href="#">Settings</a>\n' +
                "</nav>\n" +
                '<div class="scrim" id="scrim" hidden></div>\n\n' +
                '<main class="content">\n' +
                "  <h1>Worklist</h1>\n" +
                "  <p>Resize the preview narrow, then open the menu.</p>\n" +
                "</main>\n",
              css:
                "body { margin: 0; font-family: system-ui, sans-serif; }\n" +
                "body.no-scroll { overflow: hidden; }\n" +
                ".bar {\n" +
                "  display: flex; align-items: center; justify-content: space-between;\n" +
                "  padding: 12px 18px; border-bottom: 1px solid #dfe6ef;\n" +
                "}\n" +
                ".brand { font-weight: 700; color: #0f1b2d; text-decoration: none; }\n" +
                ".nav-toggle {\n" +
                "  padding: 8px 14px; border: 1px solid #c9d4e2; border-radius: 8px;\n" +
                "  background: #fff; font: 600 14px system-ui, sans-serif; cursor: pointer;\n" +
                "}\n" +
                ".drawer {\n" +
                "  position: fixed; inset: 0 auto 0 0; width: min(80vw, 300px);\n" +
                "  display: grid; align-content: start; gap: 4px; padding: 70px 16px 16px;\n" +
                "  background: #fff; border-right: 1px solid #dfe6ef;\n" +
                "  transform: translateX(-102%); transition: transform 0.25s ease;\n" +
                "  z-index: 20;\n" +
                "}\n" +
                ".drawer.is-open { transform: translateX(0); }\n" +
                ".drawer a { padding: 10px 8px; color: #0f1b2d; text-decoration: none; }\n" +
                ".scrim { position: fixed; inset: 0; background: rgba(8, 18, 32, 0.45); z-index: 10; }\n" +
                ".content { padding: 22px; }\n",
              js:
                "var toggle = document.getElementById('navToggle');\n" +
                "var drawer = document.getElementById('siteNav');\n" +
                "var scrim = document.getElementById('scrim');\n" +
                "var isOpen = false;\n\n" +
                "function setOpen(open) {\n" +
                "  isOpen = open;\n" +
                "  // 1. toggle the drawer class\n" +
                "  // 2. reflect state on the button\n" +
                "  // 3. show or hide the scrim\n" +
                "  // 4. lock page scroll while open\n" +
                "  // 5. move focus in, restore it on close\n" +
                "}\n\n" +
                "toggle.addEventListener('click', function () {\n" +
                "  setOpen(!isOpen);\n" +
                "});\n\n" +
                "// TODO: close when the scrim is clicked\n" +
                "// TODO: close on Escape\n"
            }
          },
          {
            type: "quiz",
            id: "q-aria-expanded",
            question: "What should <code>aria-expanded</code> on the toggle button reflect?",
            options: [
              "Always <code>true</code> so screen readers announce a button",
              "<code>true</code> while the drawer is open, <code>false</code> while it is closed",
              "<code>true</code> while the drawer is closed",
              "Nothing — it is only needed for accordions"
            ],
            answer: 1,
            explain:
              "It is a state, not a label. Screen reader users hear “Menu, collapsed” or “Menu, expanded”, which tells them what pressing it will do."
          },
          {
            type: "task",
            id: "task-js-menu",
            title: "Drawer accessibility checklist",
            items: [
              "The toggle is a real button with <code>aria-expanded</code> and <code>aria-controls</code>",
              "Escape closes the drawer and focus returns to the toggle",
              "Tab never escapes into the page behind the open drawer",
              "The page behind does not scroll while the drawer is open",
              "Resizing to desktop closes the drawer and removes any hidden state",
              "Animations are disabled under <code>prefers-reduced-motion</code>"
            ]
          }
        ]
      },
      {
        id: "responsive-audit",
        navTitle: "Responsive audit & debugging",
        title: "Responsive audit & debugging",
        summary:
          "A repeatable pass that finds the bugs before a user does: overflow, tap targets, zoom, contrast, motion and keyboard access.",
        minutes: 30,
        goals: [
          "Test a page at the widths that actually matter",
          "Diagnose horizontal overflow instead of hiding it",
          "Check tap target sizes and text zoom",
          "Run a keyboard-only and reduced-motion pass"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Responsive work is not finished when it looks right on your monitor. Use a width sweep — 320, 375, 414, 640, 768, 1024, 1280, 1440 — and watch for horizontal scrollbars, overlapping text, clipped controls and unreadably long lines.</p>" +
              "<p>Note that 320px is the real minimum for modern phones, and 200% zoom on a 1280px screen behaves like a 640px viewport. If your layout only works at the four widths where you took screenshots, it is not responsive yet.</p>"
          },
          {
            type: "prose",
            html:
              "<h2>Horizontal overflow: find the culprit</h2>" +
              "<p><code>overflow-x: hidden</code> hides the symptom and breaks sticky positioning. Instead, find the element wider than the viewport: run a quick script in the console that lists elements whose <code>scrollWidth</code> exceeds the document width, or select elements one by one in devtools and look for the box that extends past the right edge.</p>" +
              "<p>Usual suspects: <code>width: 100vw</code> plus padding, a fixed-width image or table, a long unbreakable string, and a flex or grid child that refuses to shrink below its content.</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "the overflow fixes that actually work",
            code:
              "/* 100vw includes the scrollbar and ignores parent padding */\n" +
              ".hero { width: 100%; }\n\n" +
              "/* let flex children shrink */\n" +
              ".row > * { min-width: 0; }\n\n" +
              "/* long strings and URLs */\n" +
              ".meta { overflow-wrap: anywhere; }\n\n" +
              "/* media never wider than its container */\n" +
              "img, video, canvas { max-width: 100%; height: auto; }\n\n" +
              "/* wide tables scroll inside their own box */\n" +
              ".table-wrap { overflow-x: auto; }"
          },
          {
            type: "prose",
            html:
              "<h2>The pre-ship checklist</h2>" +
              "<ul>" +
              "<li><strong>Tap targets:</strong> at least 24×24 CSS pixels per WCAG 2.2 AA; 44×44 is the comfortable target.</li>" +
              "<li><strong>Text zoom:</strong> 200% with no loss of content or function.</li>" +
              "<li><strong>Contrast:</strong> 4.5:1 for body text, 3:1 for large text and UI boundaries.</li>" +
              "<li><strong>Focus:</strong> every interactive element has a visible ring, in order, with no keyboard traps.</li>" +
              "<li><strong>Motion:</strong> animations can be disabled by the OS preference.</li>" +
              "<li><strong>Content:</strong> headings stay in order and the reading order still makes sense when the visual order changes.</li>" +
              "</ul>" +
              "<p>Lighthouse is useful as a smoke test, not a certificate. It cannot tell you whether the layout makes sense at 320px, or whether the drawer traps focus.</p>"
          },
          {
            type: "lab",
            id: "lab-audit",
            title: "Fix three overflow bugs",
            mode: "preview",
            height: 320,
            brief:
              "This mini page scrolls sideways. Find and fix all three causes: a <code>100vw</code> hero with padding, a flex row that will not shrink, and an image with a fixed width. Then check the result at a narrow width.",
            hint:
              "Change the hero to <code>width: 100%</code>. Add <code>min-width: 0</code> to the row's text block (or let the row wrap). Give the image <code>max-width: 100%; height: auto</code>.",
            files: {
              html:
                '<section class="hero">\n' +
                "  <h1>NeuroView</h1>\n" +
                "  <p>An MRI review workstation that works on a phone.</p>\n" +
                "</section>\n\n" +
                '<div class="row">\n' +
                '  <img src="assets/img/sample-scan.svg" alt="Synthetic MRI slice">\n' +
                '  <div class="text">\n' +
                "    <h2>Study 1042</h2>\n" +
                "    <p>Axial T2 series with a long, unbreakable identifier: STUDY-2026-12-05-AXIAL-T2-0001042-REVIEW.</p>\n" +
                "  </div>\n" +
                "</div>\n",
              css:
                "body { margin: 0; font-family: system-ui, sans-serif; }\n" +
                ".hero {\n" +
                "  width: 100vw;\n" +
                "  padding: 24px;\n" +
                "  background: #0b1220;\n" +
                "  color: #eaf2f7;\n" +
                "}\n" +
                ".hero h1 { margin: 0 0 4px; }\n" +
                ".hero p { margin: 0; color: #a7c0d2; }\n" +
                ".row { display: flex; gap: 16px; padding: 20px; }\n" +
                ".row img { width: 320px; border-radius: 10px; }\n" +
                ".text h2 { margin: 0 0 6px; font-size: 18px; }\n" +
                ".text p { margin: 0; color: #5a6c83; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-overflow",
            question: "A page scrolls sideways on a 375px phone. What is the most likely cause?",
            options: [
              "Too many media queries",
              "An element is wider than the viewport",
              "The page has too much text",
              "The footer is missing"
            ],
            answer: 1,
            explain:
              "Horizontal scroll means the layout box is wider than the visual viewport. Find the widest element and fix its sizing instead of hiding overflow on the body."
          },
          {
            type: "task",
            id: "task-audit",
            title: "The full audit pass",
            items: [
              "Width sweep 320 → 1440 with no horizontal scroll",
              "200% zoom keeps all content and controls usable",
              "Every tap target is at least 44px, or clearly spaced",
              "Keyboard-only pass: visible focus, logical order, Escape closes overlays",
              "Reduced-motion setting removes non-essential animation",
              "Text contrast checked against the real background",
              "The mobile menu works with JavaScript disabled or fails gracefully"
            ]
          }
        ]
      }
    ]
  });
})();
