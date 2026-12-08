(function () {
  "use strict";
  window.SCANLAB_TRACKS = window.SCANLAB_TRACKS || [];

  window.SCANLAB_TRACKS.push({
    id: "foundations",
    label: "Track 01",
    title: "HTML & CSS foundations",
    blurb: "The document skeleton, the box model, flexbox, grid and the modern CSS you will use in every project.",
    lessons: [
      {
        id: "document-structure",
        navTitle: "Document structure & semantics",
        title: "Document structure & semantics",
        summary:
          "A page is a tree of meaning, not a pile of divs. Fix the skeleton once and CSS selectors, JavaScript queries and screen readers all get easier.",
        minutes: 25,
        goals: [
          "Write a complete, valid HTML document skeleton",
          "Choose semantic landmarks instead of div soup",
          "Use headings, links and buttons for the job each one does",
          "Add labels and alt text that assistive tech can actually use"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>HTML is the contract between your content and everything else: CSS selectors, <code>querySelector</code>, screen readers, search engines, even your future self. When the structure is right, styling and scripting get easier. When it is wrong, you spend the rest of the project working around it.</p>" +
              "<h2>The skeleton</h2>" +
              "<p>Four pieces do most of the work. The doctype switches the browser into standards mode. <code>lang</code> tells assistive tech which language rules to use. The <code>viewport</code> meta tag makes mobile browsers report a usable width instead of pretending to be a 980px desktop. The charset keeps characters readable.</p>"
          },
          {
            type: "code",
            lang: "html",
            title: "index.html",
            code:
              '<!doctype html>\n' +
              '<html lang="en">\n' +
              "<head>\n" +
              '  <meta charset="utf-8">\n' +
              '  <meta name="viewport" content="width=device-width, initial-scale=1">\n' +
              "  <title>NeuroView — MRI review</title>\n" +
              '  <meta name="description" content="Review MRI studies in the browser.">\n' +
              "</head>\n" +
              "<body>\n" +
              "  <header>…</header>\n" +
              '  <nav aria-label="Primary">…</nav>\n' +
              '  <main id="main">…</main>\n' +
              "  <footer>…</footer>\n" +
              "</body>\n" +
              "</html>"
          },
          {
            type: "prose",
            html:
              "<h2>Landmarks are for people, too</h2>" +
              "<p>A screen reader user can jump straight to <code>main</code>, list all links in <code>nav</code>, or skip the <code>header</code>. Those shortcuts only exist when you use the real elements. One <code>main</code> per page, one <code>h1</code> that names the page, and headings in order — <code>h2</code> for sections, <code>h3</code> inside them — is 90% of the job.</p>" +
              "<p>The other 10% is choosing controls by behaviour. Navigating somewhere is a link with an <code>href</code>. Doing something on the page is a <code>button</code>. A clickable <code>div</code> gets neither keyboard activation nor the right announcement.</p>" +
              "<table><thead><tr><th>Need</th><th>Use</th><th>Why</th></tr></thead><tbody>" +
              "<tr><td>Go to another page or URL</td><td><code>&lt;a href&gt;</code></td><td>Works with middle-click, copy link, history</td></tr>" +
              "<tr><td>Open a menu, submit, toggle</td><td><code>&lt;button&gt;</code></td><td>Enter and Space work for free</td></tr>" +
              "<tr><td>A card of related content</td><td><code>&lt;article&gt;</code></td><td>Meaningful standalone unit</td></tr>" +
              "<tr><td>A labelled group of content</td><td><code>&lt;section&gt;</code></td><td>Becomes a landmark when it has a heading</td></tr>" +
              "</tbody></table>"
          },
          {
            type: "callout",
            tone: "tip",
            title: "The viewport meta tag is a prerequisite",
            html:
              "<p>Without <code>&lt;meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"&gt;</code>, phones lay the page out at roughly 980px and zoom out. Every media query you write afterwards will feel wrong. Add it before you debug anything responsive.</p>"
          },
          {
            type: "lab",
            id: "lab-semantics",
            title: "Refactor div soup",
            mode: "preview",
            height: 280,
            brief:
              "The markup below works, but it is all divs. Rewrite it with <code>header</code>, <code>nav</code>, a list of links, <code>main</code>, <code>h1</code>, <code>p</code> and a real <code>button</code>. Keep the class names so the styles still apply.",
            hint:
              "Wrap the links in <code>&lt;ul&gt;</code> with one <code>&lt;li&gt;</code> per <code>&lt;a&gt;</code>. The CSS targets <code>.link</code>, so move that class onto each link. Replace the clickable div with a button and remove the inline <code>onclick</code>.",
            files: {
              html:
                '<div class="top">\n' +
                '  <div class="logo">NeuroView</div>\n' +
                '  <div class="links">\n' +
                '    <div class="link">Studies</div>\n' +
                '    <div class="link">Patients</div>\n' +
                "  </div>\n" +
                "</div>\n" +
                '<div class="content">\n' +
                '  <div class="big">Today&rsquo;s worklist</div>\n' +
                '  <div class="text">Three studies are waiting for review.</div>\n' +
                '  <div class="btn" onclick="alert(\'Opening worklist...\')">Open worklist</div>\n' +
                "</div>\n",
              css:
                "body { margin: 0; font-family: system-ui, sans-serif; color: #0f1b2d; }\n" +
                ".top {\n" +
                "  display: flex; align-items: center; gap: 18px;\n" +
                "  padding: 14px 20px; border-bottom: 1px solid #e3e9f1;\n" +
                "}\n" +
                ".logo { font-weight: 700; }\n" +
                ".links { display: flex; gap: 14px; }\n" +
                ".link { color: #5a6c83; text-decoration: none; font-size: 14px; }\n" +
                ".content { padding: 24px 20px; }\n" +
                ".big { font-size: 24px; font-weight: 700; margin-bottom: 6px; }\n" +
                ".text { color: #5a6c83; margin-bottom: 18px; }\n" +
                ".btn {\n" +
                "  display: inline-block; padding: 9px 16px; border: 0;\n" +
                "  border-radius: 8px; background: #0d6b63; color: #fff;\n" +
                "  font: 600 14px system-ui, sans-serif; cursor: pointer;\n" +
                "}"
            }
          },
          {
            type: "quiz",
            id: "q-semantics-main",
            question: "Which element should wrap the unique content of this page?",
            options: ["&lt;section&gt;", "&lt;main&gt;", "&lt;article&gt;", "&lt;div class=\"main\"&gt;"],
            answer: 1,
            explain:
              "<code>main</code> marks the one primary content region and gives screen reader users a direct shortcut. <code>section</code> and <code>article</code> are for content <em>inside</em> it."
          },
          {
            type: "quiz",
            id: "q-semantics-button",
            question: "A control that opens a drawer on the same page should be which element?",
            options: [
              "&lt;a href=\"#\"&gt;",
              "&lt;button type=\"button\"&gt;",
              "&lt;div role=\"button\"&gt;",
              "&lt;span class=\"button\"&gt;"
            ],
            answer: 1,
            explain:
              "A real <code>button</code> is focusable, activates with Enter and Space, and is announced correctly. Roles on divs imitate this badly — and a link to <code>#</code> lies about what it does."
          },
          {
            type: "task",
            id: "task-semantics",
            title: "Audit a page you already built",
            note: "Open an old project in VS Code and check it against this list.",
            items: [
              "It has a doctype, <code>lang</code> and the viewport meta tag",
              "One <code>main</code> and one <code>h1</code> that describe the page",
              "Nav links are in a <code>nav</code> with an <code>aria-label</code> if there is more than one nav",
              "Every interactive control is a real <code>a</code> or <code>button</code>",
              "Every image has meaningful <code>alt</code> text (or <code>alt=\"\"</code> if decorative)"
            ]
          }
        ]
      },
      {
        id: "box-model",
        navTitle: "The box model & spacing",
        title: "The box model & spacing",
        summary:
          "Every layout surprise you have had is a box-model surprise. Learn what width really means, why margins collapse, and how to space things without fighting them.",
        minutes: 25,
        goals: [
          "Explain content-box versus border-box sizing",
          "Use padding for inside space and margin or gap for outside space",
          "Stop accidental overflows caused by width plus padding",
          "Use logical properties so spacing works in any writing direction"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Every element is a box with four layers: content, padding, border, margin. Padding is inside the border and takes the background colour. Margin is outside and transparent. Border sits between them.</p>" +
              "<p>The default <code>content-box</code> sizing is the source of endless bugs: <code>width: 320px</code> plus 20px padding on each side and a 1px border actually paints 362px. Two of those cannot fit in a 700px column, no matter what the numbers in your head say.</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "the one reset worth memorising",
            code:
              "*, *::before, *::after {\n" +
              "  box-sizing: border-box;\n" +
              "}\n\n" +
              "/* width: 320px now includes padding and border. */\n" +
              ".card {\n" +
              "  width: 320px;\n" +
              "  padding: 20px;\n" +
              "  border: 1px solid #dfe6ef;\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>Spacing rules that keep layouts calm</h2>" +
              "<ul>" +
              "<li><strong>Inside the box:</strong> padding.</li>" +
              "<li><strong>Between siblings:</strong> <code>gap</code> on the flex or grid parent, not margins on every child.</li>" +
              "<li><strong>Between sections:</strong> one margin direction, usually <code>margin-block-end</code>, or a stack layout with <code>gap</code>.</li>" +
              "<li><strong>Centring a fixed-width box:</strong> <code>margin-inline: auto</code>.</li>" +
              "</ul>" +
              "<p>Adjacent vertical margins collapse: a 24px bottom margin next to a 16px top margin becomes 24px, not 40. That is a feature of normal flow, but it surprises people. Using <code>gap</code> in flex and grid gives you exact spacing with no collapsing.</p>" +
              "<p>Logical properties like <code>margin-inline</code>, <code>padding-block</code> and <code>border-inline-start</code> describe direction rather than top or left, so a right-to-left language flips your layout for free.</p>"
          },
          {
            type: "lab",
            id: "lab-box-model",
            title: "Fix the overflowing card",
            mode: "preview",
            height: 300,
            brief:
              "The card below is <code>width: 280px</code> with padding and a border, so it is wider than its 280px parent and gets clipped on narrow screens. Fix the sizing, then add <code>gap</code> between the two cards instead of margins.",
            hint:
              "Add the universal <code>box-sizing: border-box</code> rule. Then make the container <code>display: grid; gap: 14px</code> and remove the card margins.",
            files: {
              html:
                '<div class="frame">\n' +
                '  <article class="card">\n' +
                "    <h2>Study 1042</h2>\n" +
                "    <p>Axial T2 · 24 slices</p>\n" +
                "  </article>\n" +
                '  <article class="card">\n' +
                "    <h2>Study 1043</h2>\n" +
                "    <p>Sagittal T1 · 18 slices</p>\n" +
                "  </article>\n" +
                "</div>\n",
              css:
                ".frame {\n" +
                "  width: 280px;\n" +
                "  margin: 20px auto;\n" +
                "  padding: 12px;\n" +
                "  border: 2px dashed #c9d4e2;\n" +
                "}\n\n" +
                ".card {\n" +
                "  width: 280px;\n" +
                "  padding: 18px;\n" +
                "  border: 1px solid #dfe6ef;\n" +
                "  border-radius: 12px;\n" +
                "  background: #fff;\n" +
                "  margin-bottom: 14px;\n" +
                "}\n\n" +
                "h2 { margin: 0 0 4px; font-size: 16px; }\n" +
                "p { margin: 0; color: #5a6c83; font-size: 14px; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-box-total",
            question:
              "With the default <code>box-sizing: content-box</code>, a box has width 200px, padding 20px and border 5px. How wide is it on screen?",
            options: ["200px", "240px", "250px", "260px"],
            answer: 2,
            explain:
              "Width 200 + padding 20 on each side (40) + border 5 on each side (10) = 250px. With <code>border-box</code>, the 200px would already include padding and border."
          },
          {
            type: "task",
            id: "task-box",
            title: "Spacing audit",
            items: [
              "The project has a global <code>box-sizing: border-box</code> rule",
              "Flex and grid containers use <code>gap</code> instead of child margins",
              "No horizontal scrolling at 320px wide",
              "Margins are not used to vertically centre content inside a flex or grid parent — alignment is"
            ]
          }
        ]
      },
      {
        id: "flexbox",
        navTitle: "Flexbox layout",
        title: "Flexbox layout",
        summary:
          "One axis, distribution, alignment and wrapping. Flexbox is the right tool for toolbars, media objects, chip rows and card content that must line up.",
        minutes: 30,
        goals: [
          "Control distribution on the main axis and alignment on the cross axis",
          "Build a responsive app bar without floats or magic margins",
          "Use flex-wrap and min-width to prevent squashed content",
          "Know when a layout should be grid instead"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p><code>display: flex</code> turns children into flex items and lays them out along the <strong>main axis</strong>. With the default <code>flex-direction: row</code>, the main axis is horizontal; <code>column</code> makes it vertical. <code>justify-content</code> distributes along that axis, <code>align-items</code> aligns across it.</p>" +
              "<p>Use <code>gap</code> for spacing. Use <code>flex-wrap: wrap</code> when items should move to a second line instead of shrinking forever. And remember that flex items refuse to shrink below their content width by default — that is why a long filename or URL can blow out a row. Set <code>min-width: 0</code> on the item, then <code>overflow: hidden</code> and <code>text-overflow: ellipsis</code> if you want truncation.</p>"
          },
          {
            type: "code",
            lang: "html",
            title: "An app bar that survives small screens",
            code:
              '<header class="bar">\n' +
              '  <a class="brand" href="/">NeuroView</a>\n' +
              '  <nav class="links" aria-label="Primary">\n' +
              '    <a href="#/studies">Studies</a>\n' +
              '    <a href="#/patients">Patients</a>\n' +
              '    <a href="#/reports">Reports</a>\n' +
              "  </nav>\n" +
              '  <button class="cta" type="button">New study</button>\n' +
              "</header>"
          },
          {
            type: "code",
            lang: "css",
            title: "styles.css",
            code:
              ".bar {\n" +
              "  display: flex;\n" +
              "  flex-wrap: wrap;\n" +
              "  align-items: center;\n" +
              "  gap: 12px 20px;\n" +
              "  padding: 12px 20px;\n" +
              "  border-bottom: 1px solid #dfe6ef;\n" +
              "}\n\n" +
              ".links {\n" +
              "  display: flex;\n" +
              "  flex-wrap: wrap;\n" +
              "  gap: 16px;\n" +
              "  font-size: 14px;\n" +
              "}\n\n" +
              ".cta {\n" +
              "  margin-inline-start: auto; /* push to the far end */\n" +
              "}\n\n" +
              "@media (max-width: 520px) {\n" +
              "  .links { order: 3; width: 100%; }\n" +
              "}"
          },
          {
            type: "callout",
            tone: "info",
            title: "auto margins are the alignment tool",
            html:
              "<p><code>margin-inline-start: auto</code> on a flex item eats all free space before it. That is the clean way to push a button or an avatar to the opposite end without absolute positioning.</p>"
          },
          {
            type: "lab",
            id: "lab-flex",
            title: "Build the app bar",
            mode: "preview",
            height: 240,
            brief:
              "The markup is done. Add flex layout to <code>.bar</code>, space the links with <code>gap</code>, align everything vertically, push the button to the right, and let the row wrap below 520px.",
            hint:
              "<code>display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px</code> on <code>.bar</code>, then <code>margin-inline-start: auto</code> on <code>.cta</code>. Make <code>.links</code> a flex row with <code>gap: 16px</code>.",
            files: {
              html:
                '<header class="bar">\n' +
                '  <a class="brand" href="#">NeuroView</a>\n' +
                '  <nav class="links" aria-label="Primary">\n' +
                '    <a href="#">Studies</a>\n' +
                '    <a href="#">Patients</a>\n' +
                '    <a href="#">Reports</a>\n' +
                "  </nav>\n" +
                '  <button class="cta" type="button">New study</button>\n' +
                "</header>\n",
              css:
                "body { margin: 0; font-family: system-ui, sans-serif; }\n" +
                ".bar {\n" +
                "  padding: 12px 20px;\n" +
                "  border-bottom: 1px solid #dfe6ef;\n" +
                "  /* add flex layout here */\n" +
                "}\n" +
                ".brand { font-weight: 700; color: #0f1b2d; text-decoration: none; }\n" +
                ".links a { color: #5a6c83; text-decoration: none; font-size: 14px; }\n" +
                ".cta {\n" +
                "  padding: 8px 14px; border: 0; border-radius: 8px;\n" +
                "  background: #0d6b63; color: #fff;\n" +
                "  font: 600 14px system-ui, sans-serif; cursor: pointer;\n" +
                "}\n"
            }
          },
          {
            type: "quiz",
            id: "q-flex-justify",
            question: "Which property distributes free space along the main axis?",
            options: ["align-items", "justify-content", "gap", "flex-wrap"],
            answer: 1,
            explain:
              "<code>justify-content</code> works along the main axis (horizontal by default). <code>align-items</code> aligns items across that axis."
          },
          {
            type: "task",
            id: "task-flex",
            title: "Flexbox practice",
            items: [
              "Rebuild the app bar in a local file without looking at the lesson",
              "Push the last item to the end with an auto margin",
              "Make a media object: avatar, text block that can truncate, action button",
              "Set <code>min-width: 0</code> on a flex child with long text to stop overflow"
            ]
          }
        ]
      },
      {
        id: "css-grid",
        navTitle: "CSS Grid",
        title: "CSS Grid",
        summary:
          "Grid handles the page skeleton and repeating card layouts. One line of auto-fit/minmax replaces three media queries — and named areas make complex dashboards readable.",
        minutes: 30,
        goals: [
          "Create responsive columns with repeat(auto-fit, minmax(...))",
          "Place items across rows and columns intentionally",
          "Use grid-template-areas for a page-level layout",
          "Choose between flexbox and grid with a reason"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Grid is two-dimensional. You define tracks (columns and rows), set a gap, and children fill them. The single most useful pattern in responsive UI is this:</p>" +
              "<pre><code>grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));</code></pre>" +
              "<p>Read it as: fit as many columns as possible that are at least 240px, then share the leftover space equally. At 320px you get one column; at 1024px you get four. No breakpoints required.</p>" +
              "<p><code>auto-fill</code> keeps empty tracks; <code>auto-fit</code> collapses them so a single card stretches. That is usually what you want for card grids.</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "Responsive worklist",
            code:
              ".worklist {\n" +
              "  display: grid;\n" +
              "  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n" +
              "  gap: 14px;\n" +
              "}\n\n" +
              ".worklist .featured {\n" +
              "  grid-column: span 2;\n" +
              "}\n\n" +
              "@media (max-width: 560px) {\n" +
              "  .worklist .featured { grid-column: auto; }\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>Page-level layout with areas</h2>" +
              "<p>When the regions of a page are known, named areas beat column counting. The template is a visual map, repeated strings across rows:</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "A workstation layout",
            code:
              ".workstation {\n" +
              "  display: grid;\n" +
              "  grid-template-columns: 260px minmax(0, 1fr) 280px;\n" +
              "  grid-template-areas: \"study viewer findings\";\n" +
              "  gap: 14px;\n" +
              "}\n\n" +
              ".study    { grid-area: study; }\n" +
              ".viewer   { grid-area: viewer; }\n" +
              ".findings { grid-area: findings; }\n\n" +
              "@media (max-width: 900px) {\n" +
              "  .workstation {\n" +
              "    grid-template-columns: 1fr;\n" +
              "    grid-template-areas: \"viewer\" \"study\" \"findings\";\n" +
              "  }\n" +
              "}"
          },
          {
            type: "callout",
            tone: "tip",
            title: "Grid or flex?",
            html:
              "<p>If the layout flows in one direction and the size comes from the content, flexbox is the natural fit (toolbars, chips, button groups). If you are defining a container and placing things into it in two dimensions, reach for grid. Real pages use both.</p>"
          },
          {
            type: "lab",
            id: "lab-grid",
            title: "Make the card grid responsive",
            mode: "preview",
            height: 300,
            brief:
              "Turn the stack into a responsive grid: cards at least 200px wide, as many per row as fit, 14px gaps. Make the first card span two columns on wide screens and only one on narrow screens.",
            hint:
              "<code>display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px</code>. Then <code>.featured { grid-column: span 2; }</code> and remove that span inside a <code>max-width: 560px</code> media query.",
            files: {
              html:
                '<section class="grid">\n' +
                '  <article class="card featured">\n' +
                "    <h2>Study 1042</h2>\n" +
                "    <p>Axial T2 · 24 slices · 3.2 mm</p>\n" +
                "  </article>\n" +
                '  <article class="card"><h2>Study 1043</h2><p>Sagittal T1</p></article>\n' +
                '  <article class="card"><h2>Study 1044</h2><p>Axial FLAIR</p></article>\n' +
                '  <article class="card"><h2>Study 1045</h2><p>Coronal T2</p></article>\n' +
                "</section>\n",
              css:
                "body { margin: 0; padding: 18px; font-family: system-ui, sans-serif; }\n" +
                ".grid {\n" +
                "  /* build the grid here */\n" +
                "}\n" +
                ".card {\n" +
                "  padding: 16px;\n" +
                "  border: 1px solid #dfe6ef;\n" +
                "  border-radius: 12px;\n" +
                "  background: #fff;\n" +
                "}\n" +
                ".card h2 { margin: 0 0 4px; font-size: 15px; }\n" +
                ".card p { margin: 0; color: #5a6c83; font-size: 13px; }\n"
            }
          },
          {
            type: "quiz",
            id: "q-grid-autofit",
            question: "What does <code>repeat(auto-fit, minmax(240px, 1fr))</code> do?",
            options: [
              "Creates exactly one 240px column",
              "Creates as many 240px-or-wider columns as fit, then shares the free space",
              "Creates a fixed 12-column grid",
              "Makes every child exactly 240px wide"
            ],
            answer: 1,
            explain:
              "The track is at least 240px and at most 1 fraction of the free space. The browser fits as many as possible, then stretches them evenly."
          },
          {
            type: "task",
            id: "task-grid",
            title: "Grid practice",
            items: [
              "Build a 3-column workstation that collapses to one column below 900px",
              "Build a card grid with no media queries at all",
              "Use <code>grid-column: span 2</code> for one highlighted card",
              "Name one layout where flexbox is the better choice, and say why"
            ]
          }
        ]
      },
      {
        id: "modern-css",
        navTitle: "Modern CSS toolkit",
        title: "Modern CSS toolkit",
        summary:
          "Custom properties, fluid type with clamp, aspect-ratio, focus-visible and reduced motion. Small modern features that remove a lot of JavaScript and a lot of bugs.",
        minutes: 30,
        goals: [
          "Theme a UI with custom properties",
          "Scale type fluidly with clamp() instead of a dozen breakpoints",
          "Reserve image space with aspect-ratio to prevent layout shift",
          "Respect keyboard users and motion preferences"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p><strong>Custom properties</strong> are variables that participate in the cascade. Define them on <code>:root</code> for global tokens, override them on a component or a media query. They are live: change <code>--brand</code> on the body and every rule using it updates.</p>" +
              "<p><strong>clamp(min, preferred, max)</strong> gives you fluid type with hard limits. A preferred value built from <code>vw</code> plus a base keeps text readable at both ends. Combined with <code>rem</code>, it still responds to the user's browser font size — which pure <code>vw</code> does not.</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "tokens + fluid type",
            code:
              ":root {\n" +
              "  --brand: #0d6b63;\n" +
              "  --ink: #0f1b2d;\n" +
              "  --surface: #ffffff;\n" +
              "  --line: #dfe6ef;\n" +
              "  --radius: 14px;\n" +
              "}\n\n" +
              "body {\n" +
              "  color: var(--ink);\n" +
              "  background: var(--surface);\n" +
              "}\n\n" +
              "h1 {\n" +
              "  font-size: clamp(1.8rem, 1.2rem + 3vw, 3rem);\n" +
              "  line-height: 1.1;\n" +
              "}\n\n" +
              ".card {\n" +
              "  border: 1px solid var(--line);\n" +
              "  border-radius: var(--radius);\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>The accessibility defaults you should not skip</h2>" +
              "<p><code>:focus-visible</code> draws a focus ring for keyboard users without showing it after every mouse click. Never remove the outline without replacing it. <code>prefers-reduced-motion</code> lets people who get motion sick turn off your animations; honour it for anything larger than a hover colour change.</p>" +
              "<p><code>aspect-ratio</code> reserves space before an image loads, which prevents the page jumping around (cumulative layout shift). It also lets a canvas or video scale without fixed pixel heights.</p>"
          },
          {
            type: "code",
            lang: "css",
            title: "focus, motion, media",
            code:
              ":where(a, button, input, summary):focus-visible {\n" +
              "  outline: 2px solid var(--brand);\n" +
              "  outline-offset: 2px;\n" +
              "}\n\n" +
              ".scan {\n" +
              "  width: 100%;\n" +
              "  aspect-ratio: 1;\n" +
              "  object-fit: cover;\n" +
              "}\n\n" +
              "@media (prefers-reduced-motion: reduce) {\n" +
              "  *, *::before, *::after {\n" +
              "    animation-duration: 0.01ms !important;\n" +
              "    transition-duration: 0.01ms !important;\n" +
              "  }\n" +
              "}"
          },
          {
            type: "lab",
            id: "lab-modern-css",
            title: "Theme it with tokens",
            mode: "preview",
            height: 300,
            brief:
              "Refactor the hard-coded colours and font sizes into custom properties on <code>:root</code>. Make the heading fluid with <code>clamp()</code>, give the image a fixed <code>aspect-ratio</code>, and add a visible keyboard focus ring.",
            hint:
              "Try <code>--brand: #0d6b63</code>, then use <code>var(--brand)</code> in the button. For the heading: <code>font-size: clamp(1.6rem, 1.1rem + 2.4vw, 2.4rem)</code>. Add <code>aspect-ratio: 16 / 9</code> and <code>object-fit: cover</code> to the image.",
            files: {
              html:
                '<main class="panel">\n' +
                "  <p class=\"eyebrow\">Study 1042</p>\n" +
                "  <h1>Axial T2 review</h1>\n" +
                "  <p>24 slices · 3.2 mm · no contrast</p>\n" +
                '  <img class="scan" src="' +
                "assets/img/sample-scan.svg" +
                '" alt="Synthetic axial MRI slice">\n' +
                '  <button type="button">Open full study</button>\n' +
                "</main>\n",
              css:
                "body { margin: 0; padding: 20px; background: #f4f6f9; }\n" +
                ".panel {\n" +
                "  max-width: 520px;\n" +
                "  margin: 0 auto;\n" +
                "  padding: 24px;\n" +
                "  border: 1px solid #dfe6ef;\n" +
                "  border-radius: 16px;\n" +
                "  background: #fff;\n" +
                "}\n" +
                ".eyebrow { color: #0d6b63; font: 700 12px monospace; }\n" +
                "h1 { font-size: 34px; margin: 4px 0 8px; }\n" +
                "p { color: #5a6c83; }\n" +
                ".scan { width: 100%; height: 220px; margin: 8px 0 16px; }\n" +
                "button {\n" +
                "  padding: 10px 16px; border: 0; border-radius: 9px;\n" +
                "  background: #0d6b63; color: #fff;\n" +
                "  font: 600 14px system-ui, sans-serif; cursor: pointer;\n" +
                "}\n"
            }
          },
          {
            type: "quiz",
            id: "q-clamp-order",
            question: "What is the argument order of <code>clamp()</code>?",
            options: [
              "minimum, preferred, maximum",
              "maximum, preferred, minimum",
              "preferred, minimum, maximum",
              "minimum, maximum, preferred"
            ],
            answer: 0,
            explain:
              "<code>clamp(1rem, 0.9rem + 1vw, 1.6rem)</code> never goes below 1rem or above 1.6rem, and scales in between."
          },
          {
            type: "task",
            id: "task-modern",
            title: "Modernise one component",
            items: [
              "Replace repeated colours with custom properties",
              "Make one heading fluid with <code>clamp()</code> and test at 320px and 1440px",
              "Give every image an intrinsic size (width/height or aspect-ratio)",
              "Tab through the page and confirm the focus ring is always visible",
              "Enable reduced motion at the OS level and confirm animations stop"
            ]
          }
        ]
      }
    ]
  });
})();
