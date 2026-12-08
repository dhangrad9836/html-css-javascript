(function () {
  "use strict";

  var flatCache = null;

  function store() {
    return window.ScanLabStore;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tracks() {
    return window.SCANLAB_TRACKS || [];
  }

  function flatten() {
    if (flatCache) return flatCache;
    var out = [];
    tracks().forEach(function (track) {
      track.lessons.forEach(function (lesson, index) {
        out.push({ lesson: lesson, track: track, indexInTrack: index });
      });
    });
    flatCache = out;
    return out;
  }

  function findLesson(id) {
    return flatten().filter(function (item) {
      return item.lesson.id === id;
    })[0] || null;
  }

  function langLabel(lang) {
    if (lang === "html") return "HTML";
    if (lang === "css") return "CSS";
    if (lang === "js") return "JavaScript";
    if (lang === "json") return "JSON";
    return String(lang || "Code").toUpperCase();
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "0";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (error) {
        reject(error);
      }
      document.body.removeChild(area);
    });
  }

  /* ---------- blocks ---------- */

  function codeBlock(block) {
    var figure = document.createElement("figure");
    figure.className = "code";
    figure.innerHTML =
      '<div class="code__bar"><span class="code__file">' +
      esc(block.title || langLabel(block.lang)) +
      '</span><button class="code__copy" type="button">Copy</button></div>' +
      "<pre><code></code></pre>";

    var codeEl = figure.querySelector("code");
    codeEl.innerHTML = window.ScanLabHighlight.highlight(block.code, block.lang);

    var button = figure.querySelector(".code__copy");
    button.addEventListener("click", function () {
      copyText(String(block.code || ""))
        .then(function () {
          button.textContent = "Copied";
          window.setTimeout(function () {
            button.textContent = "Copy";
          }, 1600);
        })
        .catch(function () {
          button.textContent = "Press Ctrl+C";
        });
    });

    return figure;
  }

  function callout(block) {
    var aside = document.createElement("aside");
    aside.className = "callout callout--" + (block.tone || "info");
    var icon = block.tone === "warn" ? "!" : block.tone === "tip" ? "→" : "i";
    aside.innerHTML =
      '<span class="callout__icon" aria-hidden="true">' + icon + "</span>" +
      "<div>" +
      (block.title ? "<h3>" + esc(block.title) + "</h3>" : "") +
      (block.html || "") +
      "</div>";
    return aside;
  }

  function quizBlock(block) {
    var section = document.createElement("section");
    section.className = "quiz";
    section.innerHTML =
      '<p class="quiz__label">Check yourself</p>' +
      '<h3 class="quiz__q">' + block.question + "</h3>" +
      '<div class="quiz__opts" role="group" aria-label="Answer options"></div>' +
      '<p class="quiz__explain" hidden></p>';

    var options = section.querySelector(".quiz__opts");
    var explain = section.querySelector(".quiz__explain");

    (block.options || []).forEach(function (text, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "quiz__opt";
      button.innerHTML =
        '<span class="quiz__key" aria-hidden="true">' +
        String.fromCharCode(65 + index) +
        "</span><span>" + text + "</span>";

      button.addEventListener("click", function () {
        var correct = index === block.answer;
        options.querySelectorAll(".quiz__opt").forEach(function (other) {
          other.classList.remove("is-correct", "is-wrong");
        });
        button.classList.add(correct ? "is-correct" : "is-wrong");
        if (!correct) options.children[block.answer].classList.add("is-correct");
        if (correct) store().setQuiz(block.id, true);

        explain.hidden = false;
        explain.innerHTML =
          "<strong>" + (correct ? "Correct." : "Not quite.") + "</strong> " +
          (block.explain || "");
      });

      options.appendChild(button);
    });

    return section;
  }

  function taskBlock(block, owner) {
    var section = document.createElement("section");
    section.className = "task";
    section.innerHTML =
      "<h3>" + esc(block.title || "Practice checklist") + "</h3>" +
      (block.note ? '<p class="task__sub">' + block.note + "</p>" : '<ul class="task__list"></ul>');

    var list = section.querySelector(".task__list") || document.createElement("ul");
    if (!section.querySelector(".task__list")) {
      list.className = "task__list";
      section.appendChild(list);
    }

    (block.items || []).forEach(function (text, index) {
      var key = block.id + ":" + index;
      var li = document.createElement("li");
      li.className = "task__item";

      var input = document.createElement("input");
      input.type = "checkbox";
      input.id = "task-" + key.replace(/[^\w-]/g, "-");
      input.checked = store().taskDone(owner, key);

      var label = document.createElement("label");
      label.htmlFor = input.id;
      label.innerHTML = text;

      input.addEventListener("change", function () {
        store().toggleTask(owner, key);
      });

      li.append(input, label);
      list.appendChild(li);
    });

    return section;
  }

  function renderBlock(block, owner) {
    if (!block) return document.createElement("div");

    if (block.type === "prose") {
      var prose = document.createElement("section");
      prose.className = "prose";
      prose.innerHTML = block.html || "";
      return prose;
    }

    if (block.type === "code") return codeBlock(block);
    if (block.type === "callout") return callout(block);
    if (block.type === "quiz") return quizBlock(block);
    if (block.type === "task") return taskBlock(block, owner);

    if (block.type === "lab") {
      var host = document.createElement("div");
      var config = {};
      Object.keys(block).forEach(function (key) {
        config[key] = block[key];
      });
      config.title = block.title || "Live lab";
      window.ScanLabSandbox.create(host, config);
      return host;
    }

    var unknown = document.createElement("div");
    unknown.className = "empty";
    unknown.textContent = "Unknown block type: " + block.type;
    return unknown;
  }

  /* ---------- shared pieces ---------- */

  function crumbs(label) {
    return (
      '<nav class="crumbs" aria-label="Breadcrumb">' +
      '<a href="#/">Curriculum</a><span aria-hidden="true">/</span>' +
      "<span>" + esc(label) + "</span></nav>"
    );
  }

  function lessonChips(entry) {
    var track = entry.track;
    return (
      '<div class="meta-row">' +
      '<span class="chip chip--brand">' + esc(track.label) + "</span>" +
      "<span class=\"chip\">" + (entry.lesson.minutes || 20) + " min</span>" +
      '<span class="chip">Lesson ' + (entry.indexInTrack + 1) + " of " + track.lessons.length + "</span>" +
      "</div>"
    );
  }

  /* ---------- home ---------- */

  function home(main, ctx) {
    var all = flatten();
    var done = all.filter(function (item) {
      return store().lessonDone(item.lesson.id);
    }).length;
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;
    var next = all.filter(function (item) {
      return !store().lessonDone(item.lesson.id);
    })[0] || all[0];
    var minutes = all.reduce(function (sum, item) {
      return sum + (item.lesson.minutes || 0);
    }, 0);
    var cssCount = all.filter(function (item) {
      return item.track.id === "foundations" || item.track.id === "responsive";
    }).length;
    var jsCount = all.filter(function (item) {
      return item.track.id === "javascript";
    }).length;

    var trackCards = tracks().map(function (track, index) {
      var finished = track.lessons.filter(function (lesson) {
        return store().lessonDone(lesson.id);
      }).length;
      var percent = Math.round((finished / track.lessons.length) * 100);
      var target = track.lessons.filter(function (lesson) {
        return !store().lessonDone(lesson.id);
      })[0] || track.lessons[0];

      return (
        '<a class="track-card" href="#/lesson/' + target.id + '">' +
        '<div class="track-card__top"><span class="track-card__num">0' + (index + 1) + "</span>" +
        '<span class="track-card__count">' + finished + " / " + track.lessons.length + " complete</span></div>" +
        "<h3>" + esc(track.title) + "</h3>" +
        "<p>" + esc(track.blurb) + "</p>" +
        '<div class="track-card__foot"><span class="bar bar--soft"><span style="width:' + percent + '%"></span></span>' +
        "<span>" + percent + "%</span></div>" +
        "</a>"
      );
    }).join("");

    main.innerHTML =
      '<section class="hero">' +
      '<p class="hero__eyebrow">Refresh → go deep → ship</p>' +
      "<h1>Rebuild your front end. Then build an <em>MRI viewer</em>.</h1>" +
      '<p class="hero__lede">A focused path from semantic HTML and responsive layout to closures, events, async and canvas — ending with a portfolio-ready medical imaging app you build yourself.</p>' +
      '<div class="hero__actions">' +
      '<a class="btn btn--light" href="#/lesson/' + next.lesson.id + '">' +
      (done ? "Continue" : "Start") + " · " + esc(next.lesson.title) + "</a>" +
      '<a class="btn btn--outline" href="#/capstone">Read the capstone brief</a>' +
      "</div>" +
      '<ul class="hero__meta">' +
      "<li><strong>" + all.length + "</strong> lessons</li>" +
      "<li><strong>" + cssCount + "</strong> HTML/CSS + responsive</li>" +
      "<li><strong>" + jsCount + "</strong> JavaScript deep dives</li>" +
      "<li><strong>" + Math.round(minutes / 60) + "h</strong> of guided practice</li>" +
      "<li><strong>" + pct + "%</strong> complete</li>" +
      "</ul></section>" +

      '<section class="section">' +
      '<div class="section__head"><h2>The three tracks</h2><p>Work in order — each track feeds the next.</p></div>' +
      '<div class="track-grid">' + trackCards + "</div></section>" +

      '<section class="section">' +
      '<div class="section__head"><h2>How to work through it</h2><p>Short sessions beat marathon watching.</p></div>' +
      '<div class="plan-grid">' +
      '<article class="plan-step"><span class="plan-step__num">STEP 01</span><h3>Read, then run</h3><p>Every lesson has a lab. Change the code before you move on — prediction first, then Run.</p></article>' +
      '<article class="plan-step"><span class="plan-step__num">STEP 02</span><h3>Type it yourself</h3><p>Rebuild each lab in VS Code without copy-paste. That is where muscle memory comes from.</p></article>' +
      '<article class="plan-step"><span class="plan-step__num">STEP 03</span><h3>Commit per lesson</h3><p>One git commit per lesson turns your learning history into proof of work.</p></article>' +
      '<article class="plan-step"><span class="plan-step__num">STEP 04</span><h3>Finish with the capstone</h3><p>Apply every track to one real app: patient data, canvas rendering, responsive UI.</p></article>' +
      "</div></section>" +

      '<section class="section">' +
      '<div class="capstone-teaser">' +
      '<div class="capstone-teaser__body">' +
      '<p class="eyebrow">Capstone</p>' +
      "<h2>NeuroView — an MRI study viewer</h2>" +
      "<p>Load a patient, scrub through slices, adjust window and level, measure a lesion, and keep the whole workstation usable on a phone. Vanilla HTML, CSS and JavaScript only.</p>" +
      '<div class="capstone-teaser__actions">' +
      '<a class="btn btn--primary" href="#/capstone">Open the brief &amp; milestones</a>' +
      '<a class="btn btn--ghost" href="capstone/index.html" target="_blank" rel="noopener">Launch reference app ↗</a>' +
      "</div></div>" +
      '<div class="capstone-teaser__art" aria-hidden="true">' +
      '<svg viewBox="0 0 240 200" role="presentation">' +
      '<defs><radialGradient id="brainGlow" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#1c5b63"/><stop offset="100%" stop-color="#081420"/></radialGradient></defs>' +
      '<rect width="240" height="200" fill="url(#brainGlow)"/>' +
      '<g fill="none" stroke="#7ce7d4" stroke-opacity="0.55">' +
      '<ellipse cx="120" cy="100" rx="64" ry="76" stroke-width="1.5"/>' +
      '<ellipse cx="120" cy="100" rx="52" ry="63" stroke-width="1"/>' +
      '<ellipse cx="120" cy="100" rx="38" ry="46" stroke-width="0.8"/>' +
      '<path d="M120 24v-8M120 184v-8M44 100h-10M206 100h-10" stroke-width="1.2"/>' +
      '<path d="M96 92c8-10 20-10 26 0M120 112c8-9 18-9 24 2" stroke-width="1.4"/>' +
      "</g>" +
      '<circle cx="137" cy="86" r="6" fill="#7ce7d4" fill-opacity="0.75"/>' +
      '<text x="120" y="192" fill="#6f93a8" font-family="monospace" font-size="8" text-anchor="middle">AX T2 · SLICE 12 / 24</text>' +
      "</svg></div></div></section>" +

      '<footer class="home-foot">' +
      "<p>Progress is saved in this browser only — no account, no server.</p>" +
      '<p><a href="#/playground">Open the playground</a></p>' +
      "</footer>";
  }

  /* ---------- lesson ---------- */

  function lesson(main, ctx, id) {
    var entry = findLesson(id);
    if (!entry) {
      main.innerHTML =
        '<div class="empty">That lesson does not exist. <a href="#/">Back to the curriculum</a>.</div>';
      return;
    }

    var all = flatten();
    var position = all.indexOf(entry);
    var prev = position > 0 ? all[position - 1] : null;
    var next = position < all.length - 1 ? all[position + 1] : null;
    var lessonData = entry.lesson;

    var goals = lessonData.goals && lessonData.goals.length
      ? '<section class="goals"><h2>You will be able to</h2><ul>' +
        lessonData.goals.map(function (goal) {
          return "<li>" + goal + "</li>";
        }).join("") +
        "</ul></section>"
      : "";

    var prevLink = prev
      ? '<a class="is-prev" href="#/lesson/' + prev.lesson.id + '">' +
        '<span class="lesson-nav__label">← Previous</span>' +
        '<span class="lesson-nav__title">' + esc(prev.lesson.title) + "</span></a>"
      : "";
    var nextLink = next
      ? '<a class="is-next" href="#/lesson/' + next.lesson.id + '">' +
        '<span class="lesson-nav__label">Next →</span>' +
        '<span class="lesson-nav__title">' + esc(next.lesson.title) + "</span></a>"
      : '<a class="is-next" href="#/capstone"><span class="lesson-nav__label">Next →</span>' +
        '<span class="lesson-nav__title">Capstone brief</span></a>';

    main.innerHTML =
      crumbs(entry.track.title) +
      '<header class="lesson-head">' +
      '<p class="eyebrow">' + esc(entry.track.label) + " · Lesson " + (position + 1) + " of " + all.length + "</p>" +
      "<h1>" + esc(lessonData.title) + "</h1>" +
      '<p class="lede">' + esc(lessonData.summary) + "</p>" +
      lessonChips(entry) +
      "</header>" +
      goals +
      '<div class="lesson-body" id="lessonBody"></div>' +
      '<footer class="lesson-foot">' +
      '<button class="complete-btn" type="button" data-complete aria-pressed="false">Mark lesson complete</button>' +
      '<div class="lesson-nav">' + prevLink + nextLink + "</div>" +
      "</footer>";

    var body = main.querySelector("#lessonBody");
    (lessonData.blocks || []).forEach(function (block) {
      body.appendChild(renderBlock(block, lessonData.id));
    });

    var completeButton = main.querySelector("[data-complete]");
    function syncComplete() {
      var done = store().lessonDone(lessonData.id);
      completeButton.textContent = done ? "✓ Completed" : "Mark lesson complete";
      completeButton.classList.toggle("is-done", done);
      completeButton.setAttribute("aria-pressed", done ? "true" : "false");
    }
    completeButton.addEventListener("click", function () {
      var done = store().toggleLesson(lessonData.id);
      syncComplete();
      ctx.toast(done ? "Lesson marked complete" : "Lesson reopened");
    });
    syncComplete();
  }

  /* ---------- capstone ---------- */

  function capstone(main, ctx) {
    var data = window.SCANLAB_CAPSTONE;
    if (!data) {
      main.innerHTML = '<div class="empty">The capstone brief has not loaded.</div>';
      return;
    }

    var milestones = data.milestones || [];
    var totalDeliverables = milestones.reduce(function (sum, milestone) {
      return sum + (milestone.deliverables || []).length;
    }, 0);

    main.innerHTML =
      crumbs("Capstone") +
      '<header class="lesson-head">' +
      '<p class="eyebrow">Track 04 · Capstone</p>' +
      "<h1>" + esc(data.title) + "</h1>" +
      '<p class="lede">' + esc(data.summary) + "</p>" +
      '<div class="meta-row">' +
      '<span class="chip chip--brand">Vanilla HTML · CSS · JS</span>' +
      "<span class=\"chip\">" + milestones.length + " milestones</span>" +
      '<span class="chip">No frameworks, no build step</span>' +
      "</div></header>" +
      (data.goals && data.goals.length
        ? '<section class="goals"><h2>What this proves</h2><ul>' +
          data.goals.map(function (goal) {
            return "<li>" + goal + "</li>";
          }).join("") +
          "</ul></section>"
        : "") +
      '<div class="lesson-body" id="capBody"></div>' +
      '<section class="section">' +
      '<div class="section__head"><h2>Milestones</h2><p id="milestoneCount"></p></div>' +
      '<div class="milestones" id="milestones"></div></section>' +
      '<section class="section">' +
      '<div class="section__head"><h2>Self-assessment rubric</h2><p>Score yourself honestly after each milestone.</p></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Criterion</th><th>Weight</th><th>Excellent looks like</th><th>Adequate looks like</th></tr></thead><tbody>' +
      (data.rubric || []).map(function (row) {
        return "<tr><td><strong>" + esc(row.criterion) + "</strong></td><td>" + esc(row.weight) +
          "</td><td>" + row.excellent + "</td><td>" + row.adequate + "</td></tr>";
      }).join("") +
      "</tbody></table></div></section>" +
      '<section class="section">' +
      '<div class="ref-card"><div><h3>Study the reference build</h3>' +
      "<p>A complete NeuroView implementation with synthetic scans, window/level, measurements and keyboard shortcuts. Read its source, then build your own from the brief — do not copy it wholesale.</p></div>" +
      '<a class="btn btn--primary" href="capstone/index.html" target="_blank" rel="noopener">Open NeuroView ↗</a></div>' +
      "</section>";

    var body = main.querySelector("#capBody");
    (data.blocks || []).forEach(function (block) {
      body.appendChild(renderBlock(block, "capstone"));
    });

    var milestoneList = main.querySelector("#milestones");
    var countLabel = main.querySelector("#milestoneCount");

    function refreshCount() {
      var done = 0;
      milestones.forEach(function (milestone, mi) {
        (milestone.deliverables || []).forEach(function (item, di) {
          if (store().taskDone("capstone", "m" + mi + "-d" + di)) done += 1;
        });
      });
      countLabel.textContent = done + " of " + totalDeliverables + " deliverables checked";
    }

    milestones.forEach(function (milestone, mi) {
      var card = document.createElement("article");
      card.className = "milestone";
      card.innerHTML =
        '<div class="milestone__num" aria-hidden="true">0' + (mi + 1) + "</div>" +
        "<div><h3>" + esc(milestone.title) + "</h3>" +
        "<p>" + milestone.detail + "</p>" +
        '<ul class="milestone__deliverables"></ul>' +
        (milestone.done ? '<p class="milestone__meta"><strong>Done when:</strong> ' + milestone.done + "</p>" : "") +
        "</div>";

      var list = card.querySelector(".milestone__deliverables");
      (milestone.deliverables || []).forEach(function (item, di) {
        var key = "m" + mi + "-d" + di;
        var li = document.createElement("li");
        var input = document.createElement("input");
        input.type = "checkbox";
        input.id = "capstone-" + key;
        input.checked = store().taskDone("capstone", key);
        var label = document.createElement("label");
        label.htmlFor = input.id;
        label.innerHTML = item;
        input.addEventListener("change", function () {
          store().toggleTask("capstone", key);
          refreshCount();
        });
        li.append(input, label);
        list.appendChild(li);
      });

      milestoneList.appendChild(card);
    });

    refreshCount();
  }

  /* ---------- playground ---------- */

  var PLAYGROUND_FILES = {
    html:
      '<main class="card">\n' +
      '  <p class="label">Scan queue</p>\n' +
      '  <h1>Today&rsquo;s studies</h1>\n' +
      '  <p id="count">0 scans reviewed</p>\n' +
      '  <button id="review" type="button">Mark one reviewed</button>\n' +
      "</main>",
    css:
      ":root { --brand: #0d6b63; }\n" +
      "body { background: #f4f6f9; }\n\n" +
      ".card {\n" +
      "  max-width: 420px;\n" +
      "  margin: 40px auto;\n" +
      "  padding: 28px;\n" +
      "  border: 1px solid #dfe6ef;\n" +
      "  border-radius: 16px;\n" +
      "  background: #fff;\n" +
      "  box-shadow: 0 20px 40px -30px #0f1b2d;\n" +
      "}\n\n" +
      ".label {\n" +
      "  margin: 0 0 8px;\n" +
      "  font: 700 11px/1.4 monospace;\n" +
      "  letter-spacing: 0.1em;\n" +
      "  text-transform: uppercase;\n" +
      "  color: var(--brand);\n" +
      "}\n\n" +
      "h1 { margin: 0 0 8px; font-size: 28px; }\n\n" +
      "button {\n" +
      "  margin-top: 12px;\n" +
      "  padding: 10px 16px;\n" +
      "  border: 0;\n" +
      "  border-radius: 9px;\n" +
      "  background: var(--brand);\n" +
      "  color: #fff;\n" +
      "  font: 600 14px system-ui, sans-serif;\n" +
      "  cursor: pointer;\n" +
      "}\n",
    js:
      "var reviewed = 0;\n" +
      "var count = document.getElementById('count');\n" +
      "var button = document.getElementById('review');\n\n" +
      "button.addEventListener('click', function () {\n" +
      "  reviewed += 1;\n" +
      "  count.textContent = reviewed + ' scans reviewed';\n" +
      "  console.log('Reviewed a scan. Total:', reviewed);\n" +
      "});\n"
  };

  function playground(main, ctx) {
    main.innerHTML =
      '<header class="playground-head">' +
      '<p class="eyebrow">Sandbox</p>' +
      "<h1>Playground</h1>" +
      "<p>One page, three files, instant feedback. Use it to test an idea from a lesson, break something on purpose, then fix it. Your code is saved in this browser as you type.</p>" +
      "</header>" +
      '<div id="playgroundHost"></div>';

    var saved = null;
    try {
      saved = JSON.parse(window.localStorage.getItem("scanlab.playground.v1") || "null");
    } catch (error) {
      saved = null;
    }

    var files = saved && typeof saved.html === "string" ? saved : PLAYGROUND_FILES;

    window.ScanLabSandbox.create(main.querySelector("#playgroundHost"), {
      title: "Playground",
      mode: "both",
      height: 320,
      files: files,
      brief: "Press <strong>Run</strong> (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>) to execute. Console output from your code appears below the preview.",
      onChange: function (value) {
        try {
          window.localStorage.setItem("scanlab.playground.v1", JSON.stringify(value));
        } catch (error) {
          /* ignore storage failures */
        }
      }
    });
  }

  window.ScanLabViews = {
    home: home,
    lesson: lesson,
    capstone: capstone,
    playground: playground,
    flatten: flatten,
    findLesson: findLesson
  };
})();
