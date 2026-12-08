(function () {
  "use strict";
  window.SCANLAB_TRACKS = window.SCANLAB_TRACKS || [];

  var advancedLessons = [
      {
        id: "json-storage",
        navTitle: "JSON & browser storage",
        title: "JSON & browser storage",
        summary:
          "Persist small state across reloads with localStorage, and learn the sharp edges: strings only, versioned schemas, parse failures and shared tabs.",
        minutes: 30,
        goals: [
          "Round-trip data through JSON.stringify and JSON.parse",
          "Design a versioned storage key and merge loaded state with defaults",
          "Handle corrupt data and quota errors without crashing",
          "Know when sessionStorage or IndexedDB is the better choice"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>JSON is a text format, not a JavaScript object. It supports strings, numbers, booleans, null, arrays and objects. It has no functions, no <code>undefined</code>, no dates (they become ISO strings) and no comments. <code>JSON.stringify</code> silently drops keys whose value is a function or <code>undefined</code>, and throws on circular references.</p>" +
              "<p><code>localStorage</code> stores strings synchronously and persists until cleared. That is enough for preferences, draft notes and progress. It is not a database: roughly 5 MB per origin, no queries, and a synchronous API that blocks the main thread on large writes. IndexedDB is the right tool for scans, images or thousands of records.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a safe load/save pair",
            code:
              "const KEY = 'scanlab.settings.v1';\n" +
              "const DEFAULTS = { theme: 'light', perPage: 12 };\n\n" +
              "function loadSettings() {\n" +
              "  try {\n" +
              "    const raw = localStorage.getItem(KEY);\n" +
              "    if (!raw) return { ...DEFAULTS };\n" +
              "    const parsed = JSON.parse(raw);\n" +
              "    // old or partial data still produces a usable object\n" +
              "    return { ...DEFAULTS, ...parsed };\n" +
              "  } catch (error) {\n" +
              "    console.warn('Settings were corrupt, using defaults');\n" +
              "    return { ...DEFAULTS };\n" +
              "  }\n" +
              "}\n\n" +
              "function saveSettings(settings) {\n" +
              "  try {\n" +
              "    localStorage.setItem(KEY, JSON.stringify(settings));\n" +
              "  } catch (error) {\n" +
              "    console.warn('Could not save settings', error);\n" +
              "  }\n" +
              "}"
          },
          {
            type: "callout",
            tone: "tip",
            title: "Version your keys",
            html:
              "<p>Include a schema version in the key or inside the payload: <code>scanlab.settings.v1</code>. When the shape changes, either migrate the old object or start a new key and ignore the old one. Never assume yesterday's saved object matches today's code.</p>"
          },
          {
            type: "lab",
            id: "lab-storage",
            title: "Remember the worklist settings",
            mode: "both",
            sameOrigin: true,
            height: 340,
            brief:
              "Implement <code>loadSettings</code> and <code>saveSettings</code> so the name and slices-per-page survive a reload of the preview. Reload the lab after saving to prove it works.",
            hint:
              "Use <code>localStorage.setItem(KEY, JSON.stringify(settings))</code>, and <code>JSON.parse(localStorage.getItem(KEY))</code> inside a try/catch. Merge with the defaults so missing fields cannot break the UI.",
            files: {
              html:
                '<form class="settings" id="settings">\n' +
                "  <h1>Worklist settings</h1>\n" +
                '  <label for="reader">Reader name</label>\n' +
                '  <input id="reader" name="reader" type="text" value="Dr. Okafor">\n\n' +
                '  <label for="perPage">Slices per page</label>\n' +
                '  <select id="perPage" name="perPage">\n' +
                '    <option value="6">6</option>\n' +
                '    <option value="12" selected>12</option>\n' +
                '    <option value="24">24</option>\n' +
                "  </select>\n\n" +
                '  <button type="submit">Save</button>\n' +
                '  <p id="status" role="status"></p>\n' +
                "</form>\n",
              css:
                "body { margin: 0; padding: 20px; background: #f4f6f9; font-family: system-ui, sans-serif; }\n" +
                ".settings { max-width: 360px; margin: 0 auto; padding: 20px;\n" +
                "  background: #fff; border: 1px solid #dfe6ef; border-radius: 14px; }\n" +
                "h1 { font-size: 18px; margin: 0 0 14px; }\n" +
                "label { display: block; font-size: 13px; font-weight: 600; margin: 10px 0 4px; }\n" +
                "input, select { width: 100%; padding: 8px 10px; border: 1px solid #c9d4e2; border-radius: 8px; font: 14px system-ui; }\n" +
                "button { margin-top: 14px; padding: 9px 14px; border: 0; border-radius: 8px;\n" +
                "  background: #0d6b63; color: #fff; font: 600 14px system-ui; cursor: pointer; }\n" +
                "#status { font-size: 13px; color: #0d6b63; min-height: 18px; }\n",
              js:
                "const KEY = 'scanlab.lab.settings.v1';\n" +
                "const DEFAULTS = { reader: 'Dr. Okafor', perPage: '12' };\n\n" +
                "const form = document.getElementById('settings');\n" +
                "const reader = document.getElementById('reader');\n" +
                "const perPage = document.getElementById('perPage');\n" +
                "const status = document.getElementById('status');\n\n" +
                "function loadSettings() {\n" +
                "  // read, parse, merge with DEFAULTS\n" +
                "  return { ...DEFAULTS };\n" +
                "}\n\n" +
                "function saveSettings(settings) {\n" +
                "  // stringify and store\n" +
                "}\n\n" +
                "const saved = loadSettings();\n" +
                "reader.value = saved.reader;\n" +
                "perPage.value = saved.perPage;\n\n" +
                "form.addEventListener('submit', function (event) {\n" +
                "  event.preventDefault();\n" +
                "  saveSettings({ reader: reader.value.trim(), perPage: perPage.value });\n" +
                "  status.textContent = 'Saved for this browser.';\n" +
                "});\n"
            }
          },
          {
            type: "quiz",
            id: "q-json-throw",
            question: "What happens when <code>JSON.parse</code> receives invalid JSON?",
            options: [
              "It returns null",
              "It returns an empty object",
              "It throws a SyntaxError that you should catch",
              "It retries automatically"
            ],
            answer: 2,
            explain:
              "Parsing is all-or-nothing and throws. Any data from storage or the network is untrusted until it has been parsed successfully."
          },
          {
            type: "task",
            id: "task-storage",
            title: "Persistence practice",
            items: [
              "Store one piece of app state and restore it on load",
              "Use a versioned key",
              "Survive a manual edit that makes the stored JSON invalid",
              "Decide where IndexedDB would be required instead of localStorage"
            ]
          }
        ]
      },
      {
        id: "async-promises",
        navTitle: "Async JavaScript & promises",
        title: "Async JavaScript & promises",
        summary:
          "One thread, one call stack, an event loop and a queue. Promises give that model a usable shape — once you can predict the order callbacks run in.",
        minutes: 40,
        goals: [
          "Explain why JavaScript can be single-threaded and still handle I/O",
          "Predict microtask versus macrotask ordering",
          "Chain promises and handle errors in the right place",
          "Choose between Promise.all, allSettled and race"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>JavaScript runs one statement at a time on a single thread. When a timer, network request or user event completes, its callback is queued. The event loop runs queued work when the current stack is empty. That is why a long loop freezes the page, and why <code>setTimeout(fn, 0)</code> does not run immediately.</p>" +
              "<p>There are two important queues. <strong>Microtasks</strong> — promise callbacks and <code>queueMicrotask</code> — drain completely after the current task. <strong>Macrotasks</strong> — timers, I/O, events — run one at a time between microtask drains. So a resolved promise's <code>.then</code> runs before a <code>setTimeout</code> scheduled at the same time.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "the ordering puzzle",
            code:
              "console.log('1 script start');\n\n" +
              "setTimeout(() => console.log('2 timeout'), 0);\n\n" +
              "Promise.resolve().then(() => console.log('3 promise'));\n\n" +
              "console.log('4 script end');\n\n" +
              "// 1, 4, 3, 2"
          },
          {
            type: "prose",
            html:
              "<h2>Combining work</h2>" +
              "<p><code>Promise.all</code> resolves when every promise resolves, and rejects as soon as one fails. <code>Promise.allSettled</code> waits for all of them and gives you a status per item — the right choice when three panels should load independently. <code>Promise.race</code> settles with the first result, which is useful for timeouts but easy to misuse.</p>" +
              "<p>Sequential requests are not automatically wrong. Use <code>for...of</code> with <code>await</code> when each request depends on the previous one, or when you must not hammer a server. Otherwise start them together and await once.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "sequential vs parallel",
            code:
              "async function loadAll(ids) {\n" +
              "  // parallel: both requests start immediately\n" +
              "  const [study, report] = await Promise.all([\n" +
              "    fetchStudy(ids.study),\n" +
              "    fetchReport(ids.report)\n" +
              "  ]);\n" +
              "  return { study, report };\n" +
              "}\n\n" +
              "async function loadInOrder(ids) {\n" +
              "  // sequential: the second waits for the first\n" +
              "  const study = await fetchStudy(ids.study);\n" +
              "  const report = await fetchReport(study.reportId);\n" +
              "  return { study, report };\n" +
              "}"
          },
          {
            type: "lab",
            id: "lab-promises",
            title: "Predict the order, then measure",
            mode: "console",
            height: 340,
            brief:
              "Read the top block and write down the order before running. Then complete <code>loadSlice</code> so it resolves after a delay, and compare sequential loading with parallel loading using <code>Promise.all</code>.",
            hint:
              "Wrap <code>setTimeout</code> in a promise: <code>return new Promise((resolve) => setTimeout(() => resolve(n), delay))</code>. For parallel, start all promises first, then await <code>Promise.all</code>.",
            files: {
              js:
                "// A. Predict the order before pressing Run.\n" +
                "console.log('1 script start');\n" +
                "setTimeout(() => console.log('2 timeout'), 0);\n" +
                "Promise.resolve().then(() => console.log('3 promise'));\n" +
                "console.log('4 script end');\n\n" +
                "// B. Implement loadSlice, then compare timings.\n" +
                "function loadSlice(n, delay) {\n" +
                "  // return a Promise that resolves with n after delay ms\n" +
                "}\n\n" +
                "async function sequential() {\n" +
                "  const started = Date.now();\n" +
                "  const a = await loadSlice(1, 200);\n" +
                "  const b = await loadSlice(2, 200);\n" +
                "  console.log('sequential', Date.now() - started, 'ms', a, b);\n" +
                "}\n\n" +
                "async function parallel() {\n" +
                "  const started = Date.now();\n" +
                "  const slices = await Promise.all([loadSlice(1, 200), loadSlice(2, 200)]);\n" +
                "  console.log('parallel', Date.now() - started, 'ms', slices);\n" +
                "}\n\n" +
                "sequential().then(parallel);\n"
            }
          },
          {
            type: "quiz",
            id: "q-microtask",
            question: "Which runs first after the current script finishes?",
            options: [
              "A <code>setTimeout(…, 0)</code> callback",
              "A <code>.then</code> callback of an already-resolved promise",
              "A click event that happened during the script",
              "They run in the order they were registered"
            ],
            answer: 1,
            explain:
              "The microtask queue (promise callbacks) drains completely before the event loop moves to the next macrotask such as a timer or input event."
          },
          {
            type: "task",
            id: "task-async",
            title: "Async practice",
            items: [
              "Predict the output of the ordering puzzle before running it",
              "Rewrite two independent awaits as one <code>Promise.all</code>",
              "Handle a rejected promise with <code>catch</code> and show a retry path",
              "Use <code>allSettled</code> where one failing panel should not hide the others"
            ]
          }
        ]
      },
      {
        id: "fetch-apis",
        navTitle: "fetch & working with APIs",
        title: "fetch & working with APIs",
        summary:
          "fetch resolves for 404s, JSON parsing is a second promise, and users can navigate away mid-request. Build a client that handles all three.",
        minutes: 40,
        goals: [
          "Write an async function that fetches and validates a JSON response",
          "Distinguish HTTP errors from network errors",
          "Cancel stale requests with AbortController",
          "Render loading, empty, error and success states"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p><code>fetch</code> returns a promise that resolves as soon as the response headers arrive. It does <em>not</em> reject on HTTP 404 or 500 — those are successful network exchanges with an unhappy status. Rejection means the request failed at the network layer: DNS, offline, CORS, aborted. So check <code>response.ok</code> yourself.</p>" +
              "<p>Reading the body is a second async step: <code>await response.json()</code>. It throws a <code>SyntaxError</code> if the body is not valid JSON, which happens more often than you would like — proxies and error pages return HTML.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a small API client",
            code:
              "async function getJSON(url, options = {}) {\n" +
              "  const response = await fetch(url, options);\n" +
              "  if (!response.ok) {\n" +
              "    throw new Error('HTTP ' + response.status + ': ' + response.statusText);\n" +
              "  }\n" +
              "  return response.json();\n" +
              "}\n\n" +
              "async function loadStudy(id, signal) {\n" +
              "  try {\n" +
              "    const study = await getJSON('/api/studies/' + id, { signal });\n" +
              "    return { status: 'success', study };\n" +
              "  } catch (error) {\n" +
              "    if (error.name === 'AbortError') return { status: 'cancelled' };\n" +
              "    return { status: 'error', message: error.message };\n" +
              "  }\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>Stale responses and cancellation</h2>" +
              "<p>When the user clicks patient A, then B, the response for A may arrive after B. Without protection, the page shows A's data under B's name. Keep a request counter or an <code>AbortController</code> per view and abort the previous request when a new one starts. Aborting rejects the promise with <code>AbortError</code>, which you should ignore rather than show as a failure.</p>" +
              "<p>Always render the four states: loading, empty, error with a retry, and success. Most “the app is broken” reports are a missing error state.</p>"
          },
          {
            type: "lab",
            id: "lab-fetch",
            title: "Fetch with a fake server",
            mode: "console",
            height: 340,
            brief:
              "A fake fetch is provided so this lab works offline. Implement <code>loadStudy</code> for the three cases: success, a 404 and an aborted request. Log a readable result for each call.",
            hint:
              "Check <code>response.ok</code> before parsing. Wrap in try/catch and check <code>error.name === 'AbortError'</code>. In <code>getJSON</code>, throw an Error with the status when the response is not ok.",
            files: {
              js:
                "// A stand-in for the real fetch API, for practice.\n" +
                "function fakeFetch(url, options) {\n" +
                "  var signal = options && options.signal;\n" +
                "  return new Promise(function (resolve, reject) {\n" +
                "    var timer = setTimeout(function () {\n" +
                "      if (url.indexOf('missing') !== -1) {\n" +
                "        resolve({ ok: false, status: 404, statusText: 'Not Found',\n" +
                "          json: function () { return Promise.resolve({ error: 'No study' }); } });\n" +
                "        return;\n" +
                "      }\n" +
                "      resolve({ ok: true, status: 200, statusText: 'OK',\n" +
                "        json: function () { return Promise.resolve({ id: 'S-1042', slices: 24 }); } });\n" +
                "    }, 250);\n\n" +
                "    if (signal) {\n" +
                "      signal.addEventListener('abort', function () {\n" +
                "        clearTimeout(timer);\n" +
                "        var error = new Error('Aborted');\n" +
                "        error.name = 'AbortError';\n" +
                "        reject(error);\n" +
                "      });\n" +
                "    }\n" +
                "  });\n" +
                "}\n\n" +
                "async function loadStudy(url, signal) {\n" +
                "  // fetch, check ok, parse json, handle errors\n" +
                "}\n\n" +
                "loadStudy('/api/studies/1042').then((r) => console.log('success case', r));\n" +
                "loadStudy('/api/studies/missing').then((r) => console.log('404 case', r));\n\n" +
                "var controller = new AbortController();\n" +
                "loadStudy('/api/studies/9', controller.signal).then((r) => console.log('abort case', r));\n" +
                "controller.abort();\n\n" +
                "// Replace fakeFetch with the real fetch in your own project:\n" +
                "// const response = await fetch(url, { signal });\n"
            }
          },
          {
            type: "quiz",
            id: "q-fetch-404",
            question: "Does <code>fetch</code> reject when the server returns 404?",
            options: [
              "Yes, 4xx and 5xx reject the promise",
              "No — it resolves with <code>ok: false</code>, so you must check the status",
              "Only for 500 errors",
              "Only if the response has no body"
            ],
            answer: 1,
            explain:
              "HTTP errors are still successful HTTP exchanges. Check <code>response.ok</code> or <code>response.status</code> and throw your own error."
          },
          {
            type: "task",
            id: "task-fetch",
            title: "Client hardening",
            items: [
              "A fetch wrapper checks <code>response.ok</code> before parsing",
              "The UI has loading, empty, error and success states",
              "A new selection cancels the previous request",
              "A retry button exists for the error state",
              "Non-JSON error bodies are handled without a crash"
            ]
          }
        ]
      },
      {
        id: "classes-this",
        navTitle: "Classes, prototypes & this",
        title: "Classes, prototypes & this",
        summary:
          "Classes are sugar over prototypes, but the sugar is useful. Learn the `this` rules, private fields, and when a factory function is the better design.",
        minutes: 35,
        goals: [
          "Write a class with a constructor, methods, getters and private fields",
          "Predict what this refers to in methods, callbacks and arrows",
          "Use static members and factory functions",
          "Choose composition over inheritance when it fits"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Every object has a prototype chain. A class puts methods on the prototype once, not on every instance, and gives you readable syntax for the same thing. <code>class</code> declarations are not hoisted like functions, and their bodies run in strict mode.</p>" +
              "<p><code>this</code> is decided by how a function is called, not where it is defined. Calling <code>study.describe()</code> sets <code>this</code> to the study. Passing <code>study.describe</code> as a callback loses it. Arrow functions do not get their own <code>this</code> — they capture the enclosing one, which is why they are the usual fix inside methods.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a study class",
            code:
              "class Study {\n" +
              "  #reviewed = false;\n\n" +
              "  constructor(id, series) {\n" +
              "    this.id = id;\n" +
              "    this.series = series;\n" +
              "  }\n\n" +
              "  get sliceCount() {\n" +
              "    return this.series.reduce((sum, s) => sum + s.slices, 0);\n" +
              "  }\n\n" +
              "  get reviewed() {\n" +
              "    return this.#reviewed;\n" +
              "  }\n\n" +
              "  markReviewed() {\n" +
              "    this.#reviewed = true;\n" +
              "  }\n\n" +
              "  describe() {\n" +
              "    return this.id + ' — ' + this.sliceCount + ' slices';\n" +
              "  }\n\n" +
              "  static fromJSON(raw) {\n" +
              "    return new Study(raw.id, raw.series || []);\n" +
              "  }\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>Inheritance or composition?</h2>" +
              "<p><code>extends</code> is fine when there is a genuine is-a relationship and the parent is stable. Most of the time it is not. A <code>Study</code> is not a <code>Fetcher</code>, it <em>uses</em> one. Passing collaborators in through the constructor, or returning objects from factory functions, keeps changes local and testing simple.</p>" +
              "<p>Private fields with <code>#</code> are real privacy at runtime — not just a naming convention. They are readable only inside the class body.</p>"
          },
          {
            type: "lab",
            id: "lab-classes",
            title: "Build the Study class",
            mode: "console",
            height: 340,
            brief:
              "Implement <code>Study</code>: a private reviewed flag, a <code>sliceCount</code> getter that totals the series, <code>markReviewed()</code>, and a static <code>fromJSON</code>. Confirm that the private field cannot be read from outside.",
            hint:
              "Declare the field as <code>#reviewed = false;</code>. In <code>fromJSON(raw)</code> return <code>new Study(raw.id, raw.series || [])</code>. Inside the class, use <code>this.#reviewed</code>.",
            files: {
              js:
                "class Study {\n" +
                "  // 1. private reviewed flag\n\n" +
                "  constructor(id, series) {\n" +
                "    this.id = id;\n" +
                "    this.series = series || [];\n" +
                "  }\n\n" +
                "  // 2. get sliceCount()\n" +
                "  // 3. get reviewed()\n" +
                "  // 4. markReviewed()\n" +
                "  // 5. static fromJSON(raw)\n" +
                "}\n\n" +
                "var raw = { id: 'S-1042', series: [{ slices: 24 }, { slices: 12 }] };\n" +
                "var study = Study.fromJSON ? Study.fromJSON(raw) : new Study(raw.id, raw.series);\n\n" +
                "console.log('slices', study.sliceCount);\n" +
                "if (typeof study.markReviewed === 'function') study.markReviewed();\n" +
                "console.log('reviewed', study.reviewed);\n" +
                "console.log('private?', study.reviewedFlag);\n"
            }
          },
          {
            type: "quiz",
            id: "q-arrow-this",
            question: "What does <code>this</code> refer to inside an arrow function used as a method?",
            options: [
              "The object the method was called on",
              "The enclosing function or module scope where the arrow was created",
              "Always <code>window</code>",
              "Always <code>undefined</code>"
            ],
            answer: 1,
            explain:
              "Arrow functions have no own <code>this</code>; they resolve it lexically. That is why they are great for callbacks inside methods and unsuitable for object methods that need the object."
          },
          {
            type: "task",
            id: "task-classes",
            title: "Class practice",
            items: [
              "Write a class with one private field and one getter",
              "Add a static factory that validates its input",
              "Convert a class with deep inheritance into two small collaborators",
              "Explain why passing <code>obj.method</code> as a callback loses <code>this</code>"
            ]
          }
        ]
      },
      {
        id: "errors-debugging",
        navTitle: "Errors & debugging",
        title: "Errors & debugging",
        summary:
          "Errors are data. Throw the right kind, catch only what you can handle, and use the tools that show you the actual state instead of guessing.",
        minutes: 30,
        goals: [
          "Throw, catch and rethrow without swallowing context",
          "Create custom error types for domain failures",
          "Use console.table, console.assert and debugger deliberately",
          "Debug from a stack trace instead of adding logs everywhere"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p><code>throw</code> accepts any value, but throw <code>Error</code> objects — they carry a stack. Catch only where you can do something useful: recover, show a message, add context, or clean up. A catch block that logs and continues hides bugs.</p>" +
              "<p>Custom errors make failure modes legible. Extend <code>Error</code>, set a stable <code>name</code>, and add the fields the UI needs. Callers can then branch on the type instead of matching message strings.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a typed error and a safe parser",
            code:
              "class ValidationError extends Error {\n" +
              "  constructor(field, message) {\n" +
              "    super(message);\n" +
              "    this.name = 'ValidationError';\n" +
              "    this.field = field;\n" +
              "  }\n" +
              "}\n\n" +
              "function parseSlices(value) {\n" +
              "  const n = Number(value);\n" +
              "  if (!Number.isInteger(n) || n < 1 || n > 200) {\n" +
              "    throw new ValidationError('slices', 'Expected 1–200 slices');\n" +
              "  }\n" +
              "  return n;\n" +
              "}\n\n" +
              "try {\n" +
              "  parseSlices('24');\n" +
              "} catch (error) {\n" +
              "  if (error instanceof ValidationError) {\n" +
              "    // show it next to error.field\n" +
              "  } else {\n" +
              "    throw error; // not ours: do not swallow it\n" +
              "  }\n" +
              "} finally {\n" +
              "  // cleanup that must happen either way\n" +
              "}"
          },
          {
            type: "prose",
            html:
              "<h2>Tools that beat guessing</h2>" +
              "<ul>" +
              "<li><code>console.table(array)</code> — see a collection as a grid.</li>" +
              "<li><code>console.assert(cond, msg)</code> — logs only when the assumption fails.</li>" +
              "<li><code>console.time</code> / <code>timeEnd</code> — rough timing of a block.</li>" +
              "<li><code>debugger</code> — pauses execution when devtools is open, letting you inspect real values.</li>" +
              "<li>Devtools breakpoints — click a line, step over, step into, inspect the call stack.</li>" +
              "</ul>" +
              "<p>Read the stack trace bottom-up: the last line is where the error was thrown, the line above is its caller. Async stacks are less linear, but the first frames usually identify the function you own.</p>"
          },
          {
            type: "lab",
            id: "lab-errors",
            title: "Return results, not crashes",
            mode: "console",
            height: 320,
            brief:
              "Implement <code>safeParse</code> so it returns <code>{ ok: true, value }</code> or <code>{ ok: false, error }</code>. Then loop over the mixed inputs and print a table of results — no uncaught exceptions allowed.",
            hint:
              "Wrap the parse call in try/catch and return the custom error in the failure branch. Use <code>console.table</code> on a mapped array of <code>{ input, ok, value }</code>.",
            files: {
              js:
                "class ValidationError extends Error {\n" +
                "  constructor(field, message) {\n" +
                "    super(message);\n" +
                "    this.name = 'ValidationError';\n" +
                "    this.field = field;\n" +
                "  }\n" +
                "}\n\n" +
                "function parseSlices(value) {\n" +
                "  var n = Number(value);\n" +
                "  if (!Number.isInteger(n) || n < 1 || n > 200) {\n" +
                "    throw new ValidationError('slices', 'Expected 1-200 slices');\n" +
                "  }\n" +
                "  return n;\n" +
                "}\n\n" +
                "function safeParse(value) {\n" +
                "  // return { ok: true, value } or { ok: false, error }\n" +
                "}\n\n" +
                "var inputs = ['24', '12.5', 'abc', '', '0', '200'];\n" +
                "console.table(inputs.map(function (input) {\n" +
                "  var result = safeParse(input);\n" +
                "  return {\n" +
                "    input: input,\n" +
                "    ok: result.ok,\n" +
                "    value: result.ok ? result.value : '-',\n" +
                "    error: result.ok ? '' : result.error.message\n" +
                "  };\n" +
                "}));\n"
            }
          },
          {
            type: "quiz",
            id: "q-finally",
            question: "When does a <code>finally</code> block run?",
            options: [
              "Only when <code>try</code> succeeds",
              "Only when <code>catch</code> runs",
              "Always, even if <code>try</code> returns or throws",
              "Only if you call it manually"
            ],
            answer: 2,
            explain:
              "It runs on every exit path of the try/catch, which is why it is the place for cleanup such as re-enabling a button or closing a stream."
          },
          {
            type: "task",
            id: "task-errors",
            title: "Error practice",
            items: [
              "Create one custom error type with a useful field",
              "Rethrow an error you cannot handle instead of logging and continuing",
              "Replace a pile of console.logs with one console.table",
              "Set a breakpoint and inspect a real value at the moment of failure"
            ]
          }
        ]
      },
      {
        id: "modules-testing",
        navTitle: "Modules, structure & testing",
        title: "Modules, structure & testing",
        summary:
          "Split code by responsibility, keep logic pure, and verify it without a browser. A tiny assert harness is all you need to start testing seriously.",
        minutes: 35,
        goals: [
          "Organise a project into ES modules with one direction of dependency",
          "Keep rendering at the edges and logic in pure functions",
          "Write a minimal test harness with assert",
          "Recognise what makes a function easy to test"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>ES modules give each file its own scope and an explicit public surface. Named exports are easier to refactor than default exports, and imports are live bindings, not copies. Browsers load them when you use <code>&lt;script type=\"module\"&gt;</code>, which also implies deferred execution and strict mode.</p>" +
              "<p>A workable structure for a vanilla app: <code>data/</code> for raw fixtures, <code>lib/</code> for pure functions, <code>ui/</code> for DOM rendering, and one <code>main.js</code> that wires it together. Dependencies should point one way — UI may import lib, lib must never import UI.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "one module, one job",
            code:
              "// lib/format.js\n" +
              "export function formatMm(value) {\n" +
              "  return Number(value).toFixed(1) + ' mm';\n" +
              "}\n\n" +
              "export function clamp(value, min, max) {\n" +
              "  return Math.min(Math.max(value, min), max);\n" +
              "}\n\n" +
              "// main.js\n" +
              "import { formatMm, clamp } from './lib/format.js';\n" +
              "import { renderWorklist } from './ui/worklist.js';\n\n" +
              "renderWorklist(clamp(visible, 1, 24), formatMm(3.2));"
          },
          {
            type: "prose",
            html:
              "<h2>Testing without a framework</h2>" +
              "<p>A test is a claim about behaviour plus a check. <code>assert(actual === expected)</code> is enough to start. Test pure functions — same input, same output, no DOM, no network — and the cases get cheap enough to write. Push DOM and network work to the edges and keep the calculations inside.</p>" +
              "<p>When the project grows, move to Vitest or the Node test runner. The concepts do not change: arrange, act, assert; one behaviour per test; test names describe the rule, not the implementation.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a four-line harness",
            code:
              "function assertEqual(actual, expected, label) {\n" +
              "  if (Object.is(actual, expected)) {\n" +
              "    console.log('PASS', label);\n" +
              "  } else {\n" +
              "    console.error('FAIL', label, 'expected', expected, 'got', actual);\n" +
              "  }\n" +
              "}\n\n" +
              "assertEqual(formatMm(3.25), '3.3 mm', 'formats one decimal');\n" +
              "assertEqual(clamp(-5, 0, 10), 0, 'clamps below range');\n" +
              "assertEqual(clamp(50, 0, 10), 10, 'clamps above range');"
            },
          {
            type: "lab",
            id: "lab-testing",
            title: "Write the tests first",
            mode: "console",
            height: 340,
            brief:
              "Implement <code>formatMm</code> and <code>clamp</code>, then make every assertion pass. Add two more cases of your own — including one edge case the starter misses.",
            hint:
              "Use <code>Number(value).toFixed(1) + ' mm'</code>. For clamp, <code>Math.min(Math.max(value, min), max)</code>. Remember a test harness should count failures, not just log them.",
            files: {
              js:
                "function assertEqual(actual, expected, label) {\n" +
                "  if (Object.is(actual, expected)) {\n" +
                "    console.log('PASS', label);\n" +
                "  } else {\n" +
                "    console.error('FAIL', label, 'expected', expected, 'got', actual);\n" +
                "  }\n" +
                "}\n\n" +
                "function formatMm(value) {\n" +
                "  // '3.2' -> '3.2 mm'\n" +
                "}\n\n" +
                "function clamp(value, min, max) {\n" +
                "  // never below min, never above max\n" +
                "}\n\n" +
                "assertEqual(formatMm(3.25), '3.3 mm', 'formats one decimal');\n" +
                "assertEqual(formatMm(0), '0.0 mm', 'handles zero');\n" +
                "assertEqual(clamp(-5, 0, 10), 0, 'clamps below range');\n" +
                "assertEqual(clamp(50, 0, 10), 10, 'clamps above range');\n" +
                "assertEqual(clamp(5, 0, 10), 5, 'keeps in-range values');\n"
            }
          },
          {
            type: "quiz",
            id: "q-pure",
            question: "Which function is pure?",
            options: [
              "A function that reads <code>localStorage</code> and returns a number",
              "A function that adds a row to the DOM",
              "A function that returns <code>a + b</code> and touches nothing else",
              "A function that logs to the console and returns <code>true</code>"
            ],
            answer: 2,
            explain:
              "No side effects, no hidden inputs: same arguments always produce the same result. Those are the functions worth testing first and keeping at the centre of the app."
          },
          {
            type: "task",
            id: "task-testing",
            title: "Restructure something small",
            items: [
              "Move a calculation out of a click handler into a named function",
              "Export it from a module and import it in two places",
              "Write three assertions for it, including an edge case",
              "Confirm dependencies point one way: UI imports lib, not the reverse"
            ]
          }
        ]
      },
      {
        id: "canvas-apis",
        navTitle: "Canvas & browser APIs",
        title: "Canvas & browser APIs",
        summary:
          "The capstone's viewer is a canvas. Learn the coordinate system, device pixel ratio, ImageData and requestAnimationFrame — plus the observers that make responsive drawing practical.",
        minutes: 40,
        goals: [
          "Draw shapes, text and images on a 2D canvas",
          "Scale for high-DPI screens without blurry output",
          "Manipulate pixels with ImageData",
          "Use ResizeObserver and requestAnimationFrame responsibly"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>A canvas is a bitmap with a 2D drawing context. Coordinates start at the top-left, x grows right and y grows down. You draw imperatively: set a fill style, define a path, fill or stroke it. Text, images and raw pixel buffers are all available.</p>" +
              "<p>The canvas has a <strong>backing store</strong> size (the <code>width</code> and <code>height</code> attributes) and a <strong>CSS</strong> size. If those differ, the browser scales the bitmap. On a 2× display, a 512-pixel canvas stretched to 512 CSS pixels looks soft. Multiply the backing store by <code>devicePixelRatio</code> and scale the context once.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "sharp canvas setup",
            code:
              "const canvas = document.getElementById('scan');\n" +
              "const ctx = canvas.getContext('2d');\n" +
              "const dpr = window.devicePixelRatio || 1;\n\n" +
              "function resize() {\n" +
              "  const rect = canvas.getBoundingClientRect();\n" +
              "  canvas.width = Math.round(rect.width * dpr);\n" +
              "  canvas.height = Math.round(rect.height * dpr);\n" +
              "  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);\n" +
              "  draw();\n" +
              "}\n\n" +
              "function draw() {\n" +
              "  ctx.clearRect(0, 0, canvas.width, canvas.height);\n" +
              "  ctx.fillStyle = '#0b1220';\n" +
              "  ctx.fillRect(0, 0, canvas.width, canvas.height);\n" +
              "  ctx.strokeStyle = '#7ce7d4';\n" +
              "  ctx.beginPath();\n" +
              "  ctx.arc(256, 256, 120, 0, Math.PI * 2);\n" +
              "  ctx.stroke();\n" +
              "}\n\n" +
              "new ResizeObserver(resize).observe(canvas);"
          },
          {
            type: "prose",
            html:
              "<h2>Pixels and animation</h2>" +
              "<p>An <code>ImageData</code> is a flat RGBA byte array. For a grayscale scan, compute a lookup table from window and level, then fill one channel the same value for R, G and B. That is exactly what medical viewers do. Reading and writing a 256×256 buffer is fast; doing it every frame for a 4K canvas is not.</p>" +
              "<p>Use <code>requestAnimationFrame</code> for visual updates; it syncs to the display and pauses in background tabs. Do not animate at 60fps if nothing changed — draw on interaction instead. <code>IntersectionObserver</code> is for knowing when something enters the viewport; <code>ResizeObserver</code> for when its box changes; <code>matchMedia</code> for JS decisions that depend on a CSS breakpoint.</p>"
          },
          {
            type: "lab",
            id: "lab-canvas",
            title: "Draw a synthetic slice",
            mode: "preview",
            height: 360,
            brief:
              "The canvas is set up. Add a filled head ellipse, a darker skull ring, a crosshair, and redraw when the window slider changes. Keep the drawing crisp when the panel is resized.",
            hint:
              "Use <code>ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)</code> then <code>fill()</code> or <code>stroke()</code>. Draw the crosshair with two <code>moveTo</code>/<code>lineTo</code> paths. Add <code>input</code> listeners on the range to call <code>draw()</code>, and use <code>ResizeObserver</code> for size changes.",
            files: {
              html:
                '<main class="viewer">\n' +
                '  <canvas id="scan" aria-label="Synthetic MRI slice"></canvas>\n' +
                '  <label for="window">Window: <output id="windowOut">220</output></label>\n' +
                '  <input id="window" type="range" min="60" max="320" value="220">\n' +
                "</main>\n",
              css:
                "body { margin: 0; padding: 18px; background: #081420; font-family: system-ui, sans-serif; }\n" +
                ".viewer { max-width: 420px; margin: 0 auto; color: #cfe4ef; }\n" +
                "canvas { width: 100%; aspect-ratio: 1; display: block; border-radius: 12px;\n" +
                "  background: #050b12; }\n" +
                "label { display: block; margin: 12px 0 4px; font-size: 12px; color: #8faec2; }\n" +
                "input { width: 100%; accent-color: #2f8f7f; }\n",
              js:
                "var canvas = document.getElementById('scan');\n" +
                "var ctx = canvas.getContext('2d');\n" +
                "var slider = document.getElementById('window');\n" +
                "var output = document.getElementById('windowOut');\n" +
                "var dpr = window.devicePixelRatio || 1;\n\n" +
                "function resize() {\n" +
                "  var rect = canvas.getBoundingClientRect();\n" +
                "  canvas.width = Math.round(rect.width * dpr);\n" +
                "  canvas.height = Math.round(rect.height * dpr);\n" +
                "  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);\n" +
                "  draw();\n" +
                "}\n\n" +
                "function draw() {\n" +
                "  var w = canvas.width / dpr;\n" +
                "  var h = canvas.height / dpr;\n" +
                "  ctx.clearRect(0, 0, w, h);\n" +
                "  ctx.fillStyle = '#050b12';\n" +
                "  ctx.fillRect(0, 0, w, h);\n\n" +
                "  var cx = w / 2;\n" +
                "  var cy = h / 2;\n" +
                "  var radius = Math.min(w, h) * 0.3;\n\n" +
                "  // 1. fill the head with a soft grey\n" +
                "  // 2. stroke a skull ring\n" +
                "  // 3. draw a horizontal + vertical crosshair\n" +
                "  output.textContent = slider.value;\n" +
                "}\n\n" +
                "slider.addEventListener('input', draw);\n" +
                "new ResizeObserver(resize).observe(canvas);\n" +
                "resize();\n"
            }
          },
          {
            type: "quiz",
            id: "q-dpr",
            question: "Why multiply a canvas backing store by <code>devicePixelRatio</code>?",
            options: [
              "To make it load faster",
              "So the bitmap has enough pixels to look sharp on high-density displays",
              "To enable animations",
              "Because canvas ignores CSS width otherwise"
            ],
            answer: 1,
            explain:
              "A CSS-pixel-sized canvas on a 2× screen draws at half the physical resolution and looks blurry. Scaling the backing store and the context keeps the drawing crisp."
          },
          {
            type: "task",
            id: "task-canvas",
            title: "Canvas practice",
            items: [
              "Draw a shape and text at a fixed coordinate, then resize the container and confirm it stays sharp",
              "Redraw only on interaction, not in a constant loop",
              "Use ResizeObserver to respond to layout changes",
              "Read the mouse position with getBoundingClientRect and account for scaling"
            ]
          }
        ]
      }
  ];

  const jsTrack = window.SCANLAB_TRACKS.filter(function (track) {
    return track.id === "javascript";
  })[0];

  if (jsTrack) jsTrack.lessons = jsTrack.lessons.concat(advancedLessons);
})();
