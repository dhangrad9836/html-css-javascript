(function () {
  "use strict";
  window.SCANLAB_TRACKS = window.SCANLAB_TRACKS || [];

  window.SCANLAB_TRACKS.push({
    id: "javascript",
    label: "Track 03",
    title: "JavaScript, in depth",
    blurb: "Values, closures, loops, arrays, objects, the DOM, events and forms — the parts that separate copy-paste from understanding.",
    lessons: [
      {
        id: "values-types",
        navTitle: "Values, types & truthiness",
        title: "Values, types & truthiness",
        summary:
          "Seven primitive types, objects by reference, two kinds of equality and a handful of famous quirks. Get precise about what a value is before building on it.",
        minutes: 30,
        goals: [
          "Tell primitives from objects and know what copying means for each",
          "Predict truthiness without guessing",
          "Choose === over == and explain why",
          "Recognise NaN, floating point surprises and typeof quirks"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>JavaScript has seven primitive types: <code>string</code>, <code>number</code>, <code>bigint</code>, <code>boolean</code>, <code>undefined</code>, <code>symbol</code> and <code>null</code>. Everything else — arrays, functions, dates, DOM nodes — is an object.</p>" +
              "<p>Primitives are copied by value. Objects are copied by reference: assigning an object to a second variable gives you two names for the same thing. Mutating through either name is visible through both. This is the root of most “why did my array change?” bugs.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "reference versus value",
            code:
              "var a = { slices: 24 };\n" +
              "var b = a;          // same object\n" +
              "b.slices = 30;\n" +
              "console.log(a.slices); // 30\n\n" +
              "var c = { slices: 24 };\n" +
              "var d = { ...c };   // new object, shallow copy\n" +
              "d.slices = 30;\n" +
              "console.log(c.slices); // 24"
          },
          {
            type: "prose",
            html:
              "<h2>Truthiness</h2>" +
              "<p>Only these are falsy: <code>false</code>, <code>0</code>, <code>-0</code>, <code>0n</code>, <code>\"\"</code>, <code>null</code>, <code>undefined</code> and <code>NaN</code>. Everything else is truthy — including empty arrays <code>[]</code>, empty objects <code>{}</code> and the string <code>\"0\"</code>. That last one bites people constantly.</p>" +
              "<p>Use <code>===</code> unless you have a specific reason not to. <code>==</code> coerces types with rules almost nobody remembers accurately: <code>0 == \"\"</code> is true, <code>null == undefined</code> is true, and <code>[] == false</code> is true. Strict equality has one rule: same type, same value.</p>" +
              "<p><code>NaN</code> is the only value not equal to itself. Check it with <code>Number.isNaN(value)</code>, not <code>value === NaN</code>. And remember binary floating point: <code>0.1 + 0.2</code> is not exactly <code>0.3</code>. For money, work in integer cents.</p>"
          },
          {
            type: "callout",
            tone: "warn",
            title: "const does not make objects immutable",
            html:
              "<p><code>const patient = { name: \"A. Okafor\" }</code> prevents reassigning <code>patient</code>, but <code>patient.name = \"B. Adeyemi\"</code> still works. Use <code>Object.freeze</code> for shallow immutability, and treat state as replace-don't-mutate in application code.</p>"
          },
          {
            type: "lab",
            id: "lab-types",
            title: "Predict, then run",
            mode: "console",
            height: 300,
            brief:
              "Write your prediction next to each line before pressing Run. Being wrong is useful — that is the lesson. Then change a few values and see if your mental model holds.",
            hint:
              "<code>typeof null</code> is the famous exception: <code>\"object\"</code>. Empty arrays and objects are truthy. <code>0 == \"0\"</code> coerces the string, <code>0 === \"0\"</code> does not. Use <code>Number.isNaN</code> for NaN.",
            files: {
              js:
                "// Predict each result before you run the lab.\n" +
                'console.log(typeof "slice");       // ?\n' +
                "console.log(typeof 24);            // ?\n" +
                "console.log(typeof null);          // ?\n" +
                "console.log(typeof []);            // ?\n" +
                'console.log(Boolean(0));           // ?\n' +
                'console.log(Boolean(""));          // ?\n' +
                "console.log(Boolean([]));          // ?\n" +
                'console.log(0 == "0");             // ?\n' +
                'console.log(0 === "0");            // ?\n' +
                "console.log(0.1 + 0.2);            // ?\n" +
                "console.log(Number.isNaN(0 / 0));  // ?\n"
            }
          },
          {
            type: "quiz",
            id: "q-typeof-null",
            question: "What does <code>typeof null</code> return?",
            options: ['"null"', '"object"', '"undefined"', '"number"'],
            answer: 1,
            explain:
              "A bug from the first version of the language, kept for compatibility forever. Use <code>value === null</code> to test for null."
          },
          {
            type: "quiz",
            id: "q-falsy",
            question: "Which value is falsy?",
            options: ["[]", '"0"', "0", "{}"],
            answer: 2,
            explain:
              "Only <code>0</code> is falsy here. Empty arrays and objects are truthy, and the string <code>\"0\"</code> is a non-empty string."
          }
        ]
      },
      {
        id: "functions-closures",
        navTitle: "Functions, scope & closures",
        title: "Functions, scope & closures",
        summary:
          "Functions are values. Closures are what happen when a function keeps its birthplace alive. Together they explain modules, hooks, event handlers and half of modern JavaScript.",
        minutes: 35,
        goals: [
          "Choose between declarations, expressions and arrow functions deliberately",
          "Explain block scope versus function scope",
          "Write a closure that keeps private state",
          "Use closures for once, memoise and event handler patterns"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>A function declaration is hoisted, so you can call it before it appears. A function expression assigned to <code>const</code> is not — the variable exists but is in its temporal dead zone. Arrow functions are shorter and, importantly, do not get their own <code>this</code>; they capture it from the surrounding scope.</p>" +
              "<p><code>let</code> and <code>const</code> are block scoped: every <code>{}</code> is a new world. <code>var</code> is function scoped and hoisted as <code>undefined</code>. New code should use <code>const</code> by default and <code>let</code> when reassigned.</p>"
          },
          {
            type: "prose",
            html:
              "<h2>Closures in one sentence</h2>" +
              "<p>A closure is a function plus the scope it was created in. If an inner function references a variable from its outer function, that variable stays alive as long as the inner function exists — even after the outer function has returned.</p>" +
              "<p>This is how private state works without classes, and how a factory can give every instance its own counter without collisions.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "three closures worth knowing",
            code:
              "function makeCounter(start) {\n" +
              "  var count = start || 0;\n" +
              "  return function () {\n" +
              "    count += 1;\n" +
              "    return count;\n" +
              "  };\n" +
              "}\n\n" +
              "var next = makeCounter(0);\n" +
              "next(); // 1\n" +
              "next(); // 2\n\n" +
              "function once(fn) {\n" +
              "  var called = false;\n" +
              "  var result;\n" +
              "  return function () {\n" +
              "    if (!called) {\n" +
              "      called = true;\n" +
              "      result = fn.apply(this, arguments);\n" +
              "    }\n" +
              "    return result;\n" +
              "  };\n" +
              "}\n\n" +
              "function memoize(fn) {\n" +
              "  var cache = new Map();\n" +
              "  return function (n) {\n" +
              "    if (!cache.has(n)) cache.set(n, fn(n));\n" +
              "    return cache.get(n);\n" +
              "  };\n" +
              "}"
          },
          {
            type: "callout",
            tone: "tip",
            title: "The loop bug you will meet",
            html:
              "<p>With <code>var</code>, every callback in a loop shares one <code>i</code>, so they all see the final value. With <code>let</code>, each iteration gets a fresh binding. This is the clearest practical difference between the two.</p>"
          },
          {
            type: "lab",
            id: "lab-closures",
            title: "Fix the loop, build the tools",
            mode: "console",
            height: 320,
            brief:
              "First fix the callbacks so they log 0, 1, 2 instead of 3, 3, 3. Then implement <code>once</code> so the wrapped function only ever runs one time, and verify with the calls below.",
            hint:
              "Change <code>var i</code> to <code>let i</code>. For <code>once</code>, keep a boolean and the first result in the closure; use <code>fn.apply(this, arguments)</code> to forward arguments.",
            files: {
              js:
                "// 1. All three callbacks log 3. Fix it with one keyword.\n" +
                "var handlers = [];\n" +
                "for (var i = 0; i < 3; i++) {\n" +
                "  handlers.push(function () {\n" +
                "    console.log('slice', i);\n" +
                "  });\n" +
                "}\n" +
                "handlers.forEach(function (fn) { fn(); });\n\n" +
                "// 2. Implement once using a closure.\n" +
                "function once(fn) {\n" +
                "  // your code here\n" +
                "  return fn;\n" +
                "}\n\n" +
                "var load = once(function (studyId) {\n" +
                "  console.log('loading study', studyId);\n" +
                "  return studyId;\n" +
                "});\n\n" +
                "load(1042);\n" +
                "load(1042);\n" +
                "load(9999);\n"
            }
          },
          {
            type: "quiz",
            id: "q-closure",
            question: "What is a closure?",
            options: [
              "A function that returns another function",
              "A function together with the lexical scope where it was created",
              "A way to close the browser tab",
              "A variable declared with const"
            ],
            answer: 1,
            explain:
              "The key is not returning a function — it is that the inner function keeps access to the outer scope's variables, even after the outer call has finished."
          },
          {
            type: "task",
            id: "task-closures",
            title: "Closure drills",
            items: [
              "Write a counter factory where two counters do not share state",
              "Write <code>once(fn)</code> without looking at the lesson",
              "Write a memoise wrapper for a slow square function",
              "Explain out loud why <code>var</code> in a loop produces identical callbacks"
            ]
          }
        ]
      },
      {
        id: "arrays",
        navTitle: "Arrays & iteration",
        title: "Arrays & iteration",
        summary:
          "Stop writing for loops for everything. Map, filter and reduce are a vocabulary — once they click, data transformation becomes declarative and testable.",
        minutes: 35,
        goals: [
          "Transform, filter and aggregate with map, filter and reduce",
          "Choose find, some and every correctly",
          "Sort without mutating the original array",
          "Know when a plain loop is still the right tool"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Arrays are ordered lists with a large method vocabulary. The important split is <strong>mutating</strong> methods (<code>push</code>, <code>pop</code>, <code>splice</code>, <code>sort</code>, <code>reverse</code>) and <strong>returning new arrays</strong> (<code>map</code>, <code>filter</code>, <code>slice</code>, <code>concat</code>, <code>flat</code>).</p>" +
              "<p>Three methods cover most transformation:</p>" +
              "<ul>" +
              "<li><code>map</code> — same length, one output per input.</li>" +
              "<li><code>filter</code> — shorter or equal, keep the items that pass.</li>" +
              "<li><code>reduce</code> — collapse to one value: a total, a count, an object, another array.</li>" +
              "</ul>" +
              "<p>For searching, use <code>find</code> (first match or <code>undefined</code>), <code>findIndex</code>, <code>some</code> (any match?) and <code>every</code> (all match?). <code>forEach</code> is for side effects, not for building values.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a slicing pipeline",
            code:
              "var slices = [\n" +
              "  { n: 1, series: 'T1', mm: 3.0, reviewed: true },\n" +
              "  { n: 2, series: 'T2', mm: 3.5, reviewed: false },\n" +
              "  { n: 3, series: 'T2', mm: 3.5, reviewed: true },\n" +
              "  { n: 4, series: 'T2', mm: 4.0, reviewed: false }\n" +
              "];\n\n" +
              "var t2 = slices.filter(function (s) {\n" +
              "  return s.series === 'T2';\n" +
              "});\n\n" +
              "var labels = t2.map(function (s) {\n" +
              "  return 'Slice ' + s.n + ' (' + s.mm + ' mm)';\n" +
              "});\n\n" +
              "var total = slices.reduce(function (sum, s) {\n" +
              "  return sum + s.mm;\n" +
              "}, 0);\n\n" +
              "var thickestFirst = slices.slice().sort(function (a, b) {\n" +
              "  return b.mm - a.mm;\n" +
              "});"
          },
          {
            type: "callout",
            tone: "warn",
            title: "sort mutates, and sorts strings by default",
            html:
              "<p><code>slices.sort()</code> changes the original array. Copy first with <code>slice()</code> or spread. And without a comparator, <code>[10, 9, 100].sort()</code> becomes <code>[10, 100, 9]</code> — values are compared as text.</p>"
          },
          {
            type: "lab",
            id: "lab-arrays",
            title: "Array workout",
            mode: "console",
            height: 340,
            brief:
              "Implement the five functions below against the slice data. Log a result for each one, and check that the original array never changes.",
            hint:
              "T2: <code>filter</code>. Labels: <code>map</code>. Total: <code>reduce</code> with an initial <code>0</code>. Sort copy: <code>slices.slice().sort(...)</code>. First unreviewed: <code>find</code>. Last item: <code>.at(-1)</code>.",
            files: {
              js:
                "var slices = [\n" +
                "  { n: 1, series: 'T1', mm: 3.0, reviewed: true },\n" +
                "  { n: 2, series: 'T2', mm: 3.5, reviewed: false },\n" +
                "  { n: 3, series: 'T2', mm: 3.5, reviewed: true },\n" +
                "  { n: 4, series: 'T2', mm: 4.0, reviewed: false }\n" +
                "];\n\n" +
                "function t2Slices(items) {\n" +
                "  // your code\n" +
                "}\n\n" +
                "function labels(items) {\n" +
                "  // 'Slice 2 (3.5 mm)' style\n" +
                "}\n\n" +
                "function totalThickness(items) {\n" +
                "  // sum of mm\n" +
                "}\n\n" +
                "function thickestFirst(items) {\n" +
                "  // return a sorted copy, original unchanged\n" +
                "}\n\n" +
                "function firstUnreviewed(items) {\n" +
                "  // the object or undefined\n" +
                "}\n\n" +
                "console.log(t2Slices(slices));\n" +
                "console.log(labels(t2Slices(slices)));\n" +
                "console.log(totalThickness(slices));\n" +
                "console.log(thickestFirst(slices));\n" +
                "console.log(firstUnreviewed(slices));\n" +
                "console.log('original order:', slices.map(function (s) { return s.n; }));\n"
            }
          },
          {
            type: "quiz",
            id: "q-reduce",
            question: "What are the arguments of the <code>reduce</code> callback?",
            options: [
              "item, index, array",
              "accumulator, item, index, array",
              "previous, next",
              "value, total"
            ],
            answer: 1,
            explain:
              "The first argument is the accumulator — the value carried between iterations. Always pass an initial value (<code>0</code>, <code>[]</code>, <code>{}</code>) so empty arrays behave predictably."
          },
          {
            type: "task",
            id: "task-arrays",
            title: "Rewrite a loop",
            items: [
              "Find a <code>for</code> loop in your own code that builds an array — rewrite it with map or filter",
              "Compute a total with reduce and an explicit initial value",
              "Sort an array without mutating the source",
              "Use some and every to answer two real questions about your data"
            ]
          }
        ]
      },
      {
        id: "loops-iteration",
        navTitle: "Loops & iteration",
        title: "Loops & iteration",
        summary:
          "Repeat work deliberately: for, for...of, while and do...while — plus the break, continue and off-by-one traps that cause real bugs.",
        minutes: 30,
        goals: [
          "Choose the loop form that makes its stopping condition obvious",
          "Iterate arrays, strings, Maps and object entries correctly",
          "Use break and continue without turning a loop into spaghetti",
          "Recognise and fix off-by-one and infinite loops",
          "Know when map, filter or reduce is clearer than a loop"
        ],
        blocks: [
          {
            type: "prose",
            html: `<p>A loop repeats a block until something stops it. The syntax is easy; choosing a form whose exit condition is obvious is the skill. JavaScript has four loops you will use regularly, plus one you should avoid for arrays.</p>
              <div class="table-wrap"><table><thead><tr><th>Loop</th><th>Use it for</th><th>Stops when</th></tr></thead><tbody>
              <tr><td><code>for</code></td><td>Counting, or when you need the index</td><td>The condition becomes false</td></tr>
              <tr><td><code>for...of</code></td><td>Arrays, strings, Maps, Sets, NodeLists</td><td>The iterator is exhausted or you <code>break</code></td></tr>
              <tr><td><code>while</code></td><td>An unknown number of passes</td><td>The condition becomes false</td></tr>
              <tr><td><code>do...while</code></td><td>At least one pass, then check</td><td>The condition after the body becomes false</td></tr>
              <tr><td><code>for...in</code></td><td>Object keys, with care</td><td>All enumerable keys are read</td></tr>
              </tbody></table></div>
              <p>Every loop needs three things: a starting point, a condition that can become false, and a step that moves toward it. Remove any one and you have an infinite loop.</p>`
          },
          {
            type: "prose",
            html: `<h2>The classic for loop</h2>
              <p>Three clauses, separated by semicolons: initialise, test, step. Start at <code>0</code>, continue while <code>i &lt; items.length</code>, and increment. Using <code>&lt;=</code> reads one element past the end and gives you <code>undefined</code>.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "counting and early exit",
            code: `const slices = [
  { id: 'S-1', mm: 3.0, reviewed: true },
  { id: 'S-2', mm: 3.5, reviewed: false },
  { id: 'S-3', mm: 4.0, reviewed: false }
];

let total = 0;
for (let i = 0; i < slices.length; i += 1) {
  total += slices[i].mm;
}

// stop as soon as the first unreviewed slice is found
let pending = null;
for (let i = 0; i < slices.length; i += 1) {
  if (!slices[i].reviewed) {
    pending = slices[i];
    break;
  }
}`
          },
          {
            type: "prose",
            html: `<h2>for...of: the default for collections</h2>
              <p><code>for...of</code> asks the collection for an iterator and pulls values until it is done. You never manage an index, so there is no off-by-one to get wrong, and <code>break</code> and <code>continue</code> work normally. Use it for arrays, strings, Maps, Sets and NodeLists.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "iterating values, entries and strings",
            code: `for (const slice of slices) {
  console.log(slice.id);
}

// index + value without managing a counter
for (const [index, slice] of slices.entries()) {
  console.log(index, slice.id);
}

for (const letter of 'MRI') {
  console.log(letter);
}

const modalityCounts = new Map([
  ['T2', 2],
  ['T1', 1]
]);

for (const [modality, count] of modalityCounts) {
  console.log(modality, count);
}`
          },
          {
            type: "prose",
            html: `<h2>while and do...while</h2>
              <p>A <code>while</code> loop is right when you do not know how many passes you need: retry until success, read until empty, walk a linked structure. The condition is checked <em>before</em> the body, so it can run zero times.</p>
              <p><code>do...while</code> checks <em>after</em> the body, so it always runs at least once. That makes it a good fit for prompting for input, or for any first attempt that must happen regardless.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "unknown counts and guaranteed first passes",
            code: `let attempts = 0;
let study = null;

while (!study && attempts < 3) {
  attempts += 1;
  study = loadStudy(attempts); // null until it succeeds
}

// always asks once, even if the first answer is empty
let answer = '';
do {
  answer = askForStudyId();
} while (answer === '');`
          },
          {
            type: "callout",
            tone: "warn",
            title: "for...in is for object keys, not arrays",
            html: `<p><code>for...in</code> walks enumerable property names, including inherited and custom ones, and does not promise array order. On an array it will happily visit a <code>note</code> property you attached. Use <code>for...of</code> for values, or <code>Object.entries()</code> for own keys.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "keys done safely",
            code: `const patient = { name: 'A. Okafor', age: 58 };

for (const key in patient) {
  console.log(key, patient[key]); // inherited keys can appear
}

// own keys only, stable and explicit
for (const [key, value] of Object.entries(patient)) {
  console.log(key, value);
}

const letters = ['a', 'b'];
letters.note = 'custom property';
for (const index in letters) {
  console.log(index); // "0", "1", "note"
}`
          },
          {
            type: "prose",
            html: `<h2>break, continue, and the occasional label</h2>
              <p><code>continue</code> skips the rest of the current pass; <code>break</code> leaves the loop entirely. Both are clear when the intent is “skip this one” or “stop now”. A loop with five exits is not a loop any more — extract a function and return early instead.</p>
              <p>Labels can break out of nested loops, but they are rare in application code. If you reach for one, consider whether the inner work belongs in its own function.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "leaving a nested loop",
            code: `outer: for (const row of rows) {
  for (const cell of row) {
    if (cell === target) break outer;
  }
}

// intentional forever loop with a clear exit
while (true) {
  const next = queue.shift();
  if (!next) break;
  processItem(next);
}`
          },
          {
            type: "prose",
            html: `<h2>When a loop is the wrong tool</h2>
              <p>If the loop exists to build a new array, filter one, or total something, an array method names the intent better and is harder to get wrong. Keep loops for side effects, early exit, and sequences that must be awaited one at a time.</p>
              <p>If the browser freezes, suspect a loop first: a forgotten step, a condition that never changes, or an update that does not affect the thing being tested.</p>`
          },
          {
            type: "code",
            lang: "js",
            title: "same result, clearer intent",
            code: `// loop: mechanical, easy to get wrong
const ids = [];
for (const slice of slices) {
  ids.push(slice.id);
}

// map: says what it produces
const ids2 = slices.map((slice) => slice.id);`
          },
          {
            type: "lab",
            id: "lab-loops",
            title: "Loop workout",
            mode: "console",
            height: 340,
            brief:
              "Implement each function with the loop named in the comment. Log the results and check the outputs against the data. Keep the original array unchanged.",
            hint:
              "Classic for: start at 0, run while <code>i &lt; items.length</code>. <code>for...of</code> with <code>break</code> stops at the first match; with <code>continue</code> it skips. Object entries: <code>Object.entries(obj)</code>. <code>do...while</code> checks after the body, so shift first, then test.",
            files: {
              js: `var slices = [
  { n: 1, mm: 3.0, reviewed: true },
  { n: 2, mm: 3.5, reviewed: false },
  { n: 3, mm: 3.5, reviewed: true },
  { n: 4, mm: 4.0, reviewed: false }
];

var settings = { window: 210, level: 105, invert: false };

// 1. Classic for: return the total thickness.
function totalThickness(items) {
  // your code
}

// 2. for...of + break: first unreviewed slice, or null.
function firstUnreviewed(items) {
  // your code
}

// 3. for...of + continue: labels only for unreviewed slices.
function unreviewedLabels(items) {
  // your code
}

// 4. Object.entries: ['window: 210', 'level: 105', ...]
function describeSettings(obj) {
  // your code
}

// 5. do...while: keep shifting until an all-digit id appears.
var queue = ['', 'abc', '1042'];
function firstValidId(input) {
  // your code
}

console.log(totalThickness(slices));
console.log(firstUnreviewed(slices));
console.log(unreviewedLabels(slices));
console.log(describeSettings(settings));
console.log(firstValidId(queue.slice()));
console.log('original order:', slices.map(function (s) { return s.n; }));`
            }
          },
          {
            type: "quiz",
            id: "q-do-while",
            question: "Which loop guarantees its body runs at least once?",
            options: ["<code>for</code>", "<code>for...of</code>", "<code>do...while</code>", "<code>while</code>"],
            answer: 2,
            explain:
              "<code>do...while</code> runs the body first and tests the condition afterwards. A <code>while</code> whose condition starts false never runs at all."
          },
          {
            type: "quiz",
            id: "q-for-in",
            question: "Why should you avoid <code>for...in</code> for iterating an array?",
            options: [
              "It is slower than every other loop",
              "It visits enumerable property names, including custom or inherited ones, and does not guarantee index order",
              "It cannot use break or continue",
              "It only works on strings"
            ],
            answer: 1,
            explain:
              "It iterates keys, not values, and the set of keys includes anything enumerable on the object or its prototype. <code>for...of</code> gives you array values in order."
          },
          {
            type: "quiz",
            id: "q-off-by-one",
            question: "What happens with <code>for (let i = 0; i &lt;= items.length; i += 1)</code>?",
            options: [
              "It skips the last item",
              "It runs once too many, so the last pass reads undefined",
              "It is an infinite loop",
              "It is correct"
            ],
            answer: 1,
            explain:
              "The last valid index is <code>length - 1</code>. Using <code>&lt;=</code> adds one extra pass, and <code>items[length]</code> is <code>undefined</code>."
          },
          {
            type: "task",
            id: "task-loops",
            title: "Loop practice",
            items: [
              "Rewrite a <code>forEach</code> as a <code>for...of</code> loop with an early <code>break</code>",
              "Total a list of numbers with a classic <code>for</code> loop, then again with <code>reduce</code> and compare readability",
              "Iterate an object with <code>Object.entries</code> and print key/value pairs",
              "Write a <code>while</code> loop that retries three times and then gives up",
              "Deliberately create an off-by-one on a four-item array, then fix it"
            ]
          }
        ]
      },
      {
        id: "objects",
        navTitle: "Objects & modern syntax",
        title: "Objects & modern syntax",
        summary:
          "Destructuring, spread, optional chaining, Map and Set. Small syntax that removes defensive noise and makes data flow readable.",
        minutes: 30,
        goals: [
          "Destructure safely with defaults and renaming",
          "Copy objects without accidentally sharing nested state",
          "Use optional chaining and nullish coalescing correctly",
          "Choose Map and Set when an object is the wrong tool"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>Objects are key–value collections. Dot access is for known keys; bracket access is for dynamic ones: <code>patient[field]</code>. Destructuring pulls values out in one line, with defaults for missing keys and renaming to avoid collisions.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "destructuring and optional chaining",
            code:
              "var study = {\n" +
              "  id: 'S-1042',\n" +
              "  patient: { name: 'A. Okafor', age: 58 },\n" +
              "  series: [{ modality: 'T2', slices: 24 }]\n" +
              "};\n\n" +
              "var { id, patient: { name, age = 0 } } = study;\n" +
              "var { series = [] } = study;\n\n" +
              "// 404-safe reads\n" +
              "var firstModality = study.series?.[0]?.modality;\n" +
              "var notes = study.report?.notes ?? 'No report yet';\n\n" +
              "// copy, then override\n" +
              "var updated = { ...study, status: 'reviewed' };\n\n" +
              "// iterate entries\n" +
              "Object.entries(study.patient).forEach(function (pair) {\n" +
              "  console.log(pair[0], '=', pair[1]);\n" +
              "});"
          },
          {
            type: "prose",
            html:
              "<h2>Shallow means shallow</h2>" +
              "<p>Spread copies the top level only. Nested objects are still shared, so mutating <code>updated.patient.name</code> also changes <code>study.patient.name</code>. For real immutability you need to copy each level you change, or use a library. Recognising this is more important than memorising deep-clone tricks.</p>" +
              "<p><strong>Map</strong> is for keyed collections with any key type and predictable insertion order. <strong>Set</strong> is for unique values. Both are iterable and have <code>size</code>, unlike plain objects.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "Map and Set",
            code:
              "var counts = new Map();\n" +
              "counts.set('T2', 2);\n" +
              "counts.get('T2');      // 2\n" +
              "counts.has('T1');      // false\n\n" +
              "var modalities = new Set(['T1', 'T2', 'T2']);\n" +
              "modalities.size;       // 2\n" +
              "Array.from(modalities); // ['T1', 'T2']"
          },
          {
            type: "lab",
            id: "lab-objects",
            title: "Normalise a patient record",
            mode: "console",
            height: 320,
            brief:
              "Write <code>normalise</code> to return a clean summary with a full name, an age that defaults to 0, and a series count that defaults to 0. Then count how many studies belong to each modality.",
            hint:
              "Destructure with defaults: <code>var { patient: { first, last, age = 0 }, series = [] } = study</code>. For counting, use <code>reduce</code> with an empty object and <code>acc[modality] = (acc[modality] || 0) + 1</code>.",
            files: {
              js:
                "var studies = [\n" +
                "  { id: 'S-1', patient: { first: 'Ada', last: 'Okafor', age: 58 },\n" +
                "    series: [{ modality: 'T2' }, { modality: 'T1' }] },\n" +
                "  { id: 'S-2', patient: { first: 'Mika', last: 'Lindqvist' },\n" +
                "    series: [{ modality: 'T2' }] },\n" +
                "  { id: 'S-3', patient: { first: 'Jonas', last: 'Rahman', age: 71 } }\n" +
                "];\n\n" +
                "function normalise(study) {\n" +
                "  // return { id, name, age, seriesCount }\n" +
                "}\n\n" +
                "function countByModality(items) {\n" +
                "  // return { T2: 3, T1: 1 }\n" +
                "}\n\n" +
                "console.log(studies.map(normalise));\n" +
                "console.log(countByModality(studies));\n"
            }
          },
          {
            type: "quiz",
            id: "q-optional",
            question: "What does <code>study.report?.notes</code> return when <code>report</code> is missing?",
            options: [
              "It throws a TypeError",
              "undefined, without throwing",
              "null",
              "An empty string"
            ],
            answer: 1,
            explain:
              "Optional chaining short-circuits the whole expression to <code>undefined</code>. Pair it with <code>??</code> when you want a real default: <code>study.report?.notes ?? \"None\"</code>."
          },
          {
            type: "task",
            id: "task-objects",
            title: "Object drills",
            items: [
              "Destructure a nested object with a default value and a rename",
              "Copy an object at the level you need to change — verify the original stays untouched",
              "Replace a “does this key exist” object with a Set or Map where it fits",
              "Use <code>??</code> instead of <code>||</code> for a numeric default of 0"
            ]
          }
        ]
      },
      {
        id: "dom",
        navTitle: "The DOM & safe rendering",
        title: "The DOM & safe rendering",
        summary:
          "Query, create, update and remove elements without innerHTML soup. Build a render function you could point at any data without creating an injection hole.",
        minutes: 35,
        goals: [
          "Select and update elements with the modern DOM API",
          "Render data safely with createElement and textContent",
          "Batch insertions with a DocumentFragment",
          "Use classList and dataset instead of string juggling"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>The DOM is a live tree of nodes. <code>document.querySelector</code> takes any CSS selector and returns the first match; <code>querySelectorAll</code> returns a static NodeList you can <code>forEach</code>. Both are newer and nicer than <code>getElementById</code> chains, though the id version is still the fastest lookup.</p>" +
              "<p>Updating: <code>textContent</code> for text, <code>classList.add/remove/toggle</code> for state, <code>dataset</code> for data attributes, <code>style.setProperty</code> for CSS custom properties. Removing: <code>element.remove()</code> or <code>parent.replaceChildren()</code>.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "a small render function",
            code:
              "var list = document.querySelector('#patientList');\n\n" +
              "function renderPatients(patients) {\n" +
              "  var fragment = document.createDocumentFragment();\n\n" +
              "  patients.forEach(function (patient) {\n" +
              "    var item = document.createElement('li');\n" +
              "    item.className = 'patient';\n" +
              "    item.dataset.id = patient.id;\n\n" +
              "    var name = document.createElement('h2');\n" +
              "    name.textContent = patient.name;\n\n" +
              "    var meta = document.createElement('p');\n" +
              "    meta.textContent = patient.modality + ' · ' + patient.slices + ' slices';\n\n" +
              "    item.append(name, meta);\n" +
              "    fragment.appendChild(item);\n" +
              "  });\n\n" +
              "  list.replaceChildren(fragment);\n" +
              "}"
          },
          {
            type: "callout",
            tone: "warn",
            title: "innerHTML is a parser, not a template engine",
            html:
              "<p>Interpolating user data into <code>innerHTML</code> is an XSS vulnerability. Names, notes and filenames come from somewhere. Use <code>textContent</code>, or build elements and set text. Reserve <code>innerHTML</code> for static markup you control.</p>"
          },
          {
            type: "prose",
            html:
              "<p>A DocumentFragment is a lightweight container: append children to it, then insert it once. The browser reflows once instead of after every item. <code>replaceChildren(fragment)</code> also clears the old contents in the same operation.</p>"
          },
          {
            type: "lab",
            id: "lab-dom",
            title: "Render the patient list",
            mode: "preview",
            height: 340,
            brief:
              "Finish <code>render</code>: clear the list, update the summary line, create one list item per patient, and show the empty-state paragraph when the array is empty. Try emptying the array to test it.",
            hint:
              "Use <code>list.replaceChildren()</code>, then create <code>li</code> elements with <code>document.createElement</code> and <code>textContent</code>. Toggle <code>empty.hidden</code> based on <code>items.length</code>.",
            files: {
              html:
                '<main class="app">\n' +
                "  <h1>Patients</h1>\n" +
                '  <p id="summary" class="summary"></p>\n' +
                '  <p id="empty" class="empty" hidden>No patients in the worklist.</p>\n' +
                '  <ul id="list" class="list"></ul>\n' +
                "</main>\n",
              css:
                "body { margin: 0; padding: 20px; background: #f4f6f9; font-family: system-ui, sans-serif; }\n" +
                ".app { max-width: 560px; margin: 0 auto; }\n" +
                "h1 { font-size: 24px; margin: 0 0 4px; }\n" +
                ".summary { color: #5a6c83; font-size: 14px; margin: 0 0 16px; }\n" +
                ".list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }\n" +
                ".list li {\n" +
                "  padding: 14px 16px; border: 1px solid #dfe6ef; border-radius: 12px;\n" +
                "  background: #fff;\n" +
                "}\n" +
                ".list h2 { margin: 0 0 2px; font-size: 15px; }\n" +
                ".list p { margin: 0; color: #5a6c83; font-size: 13px; }\n" +
                ".empty { color: #5a6c83; font-size: 14px; }\n",
              js:
                "var patients = [\n" +
                "  { id: 'P-1', name: 'A. Okafor', modality: 'MRI', slices: 24 },\n" +
                "  { id: 'P-2', name: 'M. Lindqvist', modality: 'MRI', slices: 18 },\n" +
                "  { id: 'P-3', name: 'J. Rahman', modality: 'CT', slices: 32 }\n" +
                "];\n\n" +
                "var list = document.getElementById('list');\n" +
                "var empty = document.getElementById('empty');\n" +
                "var summary = document.getElementById('summary');\n\n" +
                "function render(items) {\n" +
                "  // 1. clear the list\n" +
                "  // 2. summary: '3 patients in worklist'\n" +
                "  // 3. one li per patient: h2 + p\n" +
                "  // 4. show or hide the empty state\n" +
                "}\n\n" +
                "render(patients);\n" +
                "// render([]);\n"
            }
          },
          {
            type: "quiz",
            id: "q-textcontent",
            question: "You are inserting a patient name that came from a form. Which approach is safe?",
            options: [
              "element.innerHTML = name",
              "element.textContent = name",
              "element.outerHTML = name",
              "element.insertAdjacentHTML('beforeend', name)"
            ],
            answer: 1,
            explain:
              "textContent treats the string as text. Every other option parses it as HTML, so a name containing a tag or script becomes executable markup."
          },
          {
            type: "task",
            id: "task-dom",
            title: "DOM practice",
            items: [
              "Render a list from an array with createElement and textContent",
              "Add a click handler using <code>data-id</code> to identify the item",
              "Use <code>replaceChildren</code> to re-render without leftover nodes",
              "Show an empty state when the array has no items"
            ]
          }
        ]
      },
      {
        id: "events",
        navTitle: "Events & delegation",
        title: "Events & delegation",
        summary:
          "Everything in a browser is an event. Understand the capture/bubble path and you can handle a thousand list items with one listener — and know exactly why the click happened.",
        minutes: 35,
        goals: [
          "Read the event object: target, currentTarget, key and default behaviour",
          "Explain bubbling and use event delegation",
          "Cancel default behaviour without breaking accessibility",
          "Dispatch and subscribe to custom events"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>When you click a button, the event travels down the tree (capture), reaches the target, then bubbles back up. A listener on a parent sees events from all its descendants. <code>event.target</code> is the element that was actually clicked; <code>event.currentTarget</code> is where your listener sits.</p>" +
              "<p>Delegation uses that: attach one listener to the list, read <code>event.target.closest('button')</code>, and act on the item. It survives re-renders and new items, and it uses one listener instead of a hundred.</p>" +
              "<p><code>preventDefault()</code> stops the browser's built-in action (form submit, link navigation). <code>stopPropagation()</code> stops the event travelling further — useful rarely, harmful often.</p>"
          },
          {
            type: "code",
            lang: "js",
            title: "delegate, then announce",
            code:
              "var list = document.querySelector('#worklist');\n\n" +
              "list.addEventListener('click', function (event) {\n" +
              "  var button = event.target.closest('button[data-id]');\n" +
              "  if (!button) return;\n\n" +
              "  var id = button.dataset.id;\n" +
              "  button.closest('li').remove();\n\n" +
              "  // a custom event other code can listen for\n" +
              "  list.dispatchEvent(new CustomEvent('study:removed', {\n" +
              "    bubbles: true,\n" +
              "    detail: { id: id }\n" +
              "  }));\n" +
              "});\n\n" +
              "document.addEventListener('study:removed', function (event) {\n" +
              "  console.log('removed', event.detail.id);\n" +
              "});"
          },
          {
            type: "prose",
            html:
              "<h2>Keyboard is not optional</h2>" +
              "<p>Click handlers on real buttons get Enter and Space for free. If you handle a keydown on a custom control, accept both <code>Enter</code> and <code>Space</code>, and call <code>preventDefault</code> on Space so the page does not scroll. Listen for <code>pointerdown</code> rather than <code>mousedown</code> when you want touch, pen and mouse in one path.</p>"
          },
          {
            type: "lab",
            id: "lab-events",
            title: "One listener for the whole list",
            mode: "preview",
            height: 340,
            brief:
              "The starter attaches a listener to every delete button. Rewrite it as one delegated listener on <code>#worklist</code>, remove the row, and dispatch a <code>study:removed</code> CustomEvent that updates the counter. Add a study with the button to prove delegation still works.",
            hint:
              "Use <code>event.target.closest('button[data-id]')</code> and return early if it is null. Dispatch from the list with <code>new CustomEvent('study:removed', { detail: { id: id } })</code>, then listen on <code>document</code>.",
            files: {
              html:
                '<main class="app">\n' +
                "  <h1>Worklist</h1>\n" +
                '  <p id="count" class="count">3 studies</p>\n' +
                '  <ul id="worklist" class="list">\n' +
                '    <li><span>Study 1042</span><button data-id="1042" type="button">Remove</button></li>\n' +
                '    <li><span>Study 1043</span><button data-id="1043" type="button">Remove</button></li>\n' +
                '    <li><span>Study 1044</span><button data-id="1044" type="button">Remove</button></li>\n' +
                "  </ul>\n" +
                '  <button id="add" type="button">Add study</button>\n' +
                "</main>\n",
              css:
                "body { margin: 0; padding: 20px; font-family: system-ui, sans-serif; background: #f4f6f9; }\n" +
                ".app { max-width: 460px; margin: 0 auto; }\n" +
                "h1 { font-size: 22px; margin: 0 0 4px; }\n" +
                ".count { color: #5a6c83; font-size: 14px; margin: 0 0 14px; }\n" +
                ".list { list-style: none; padding: 0; margin: 0 0 14px; display: grid; gap: 8px; }\n" +
                ".list li {\n" +
                "  display: flex; align-items: center; justify-content: space-between; gap: 10px;\n" +
                "  padding: 12px 14px; border: 1px solid #dfe6ef; border-radius: 10px; background: #fff;\n" +
                "}\n" +
                "button { padding: 7px 12px; border: 1px solid #c9d4e2; border-radius: 8px;\n" +
                "  background: #fff; font: 600 13px system-ui, sans-serif; cursor: pointer; }\n",
              js:
                "var list = document.getElementById('worklist');\n" +
                "var count = document.getElementById('count');\n" +
                "var add = document.getElementById('add');\n" +
                "var nextId = 1045;\n\n" +
                "// Starter: one listener per button. Refactor it.\n" +
                "Array.from(list.querySelectorAll('button')).forEach(function (button) {\n" +
                "  button.addEventListener('click', function () {\n" +
                "    button.closest('li').remove();\n" +
                "  });\n" +
                "});\n\n" +
                "document.addEventListener('study:removed', function (event) {\n" +
                "  console.log('removed', event.detail.id);\n" +
                "  count.textContent = list.children.length + ' studies';\n" +
                "});\n\n" +
                "add.addEventListener('click', function () {\n" +
                "  var li = document.createElement('li');\n" +
                "  var label = document.createElement('span');\n" +
                "  label.textContent = 'Study ' + nextId;\n" +
                "  var button = document.createElement('button');\n" +
                "  button.type = 'button';\n" +
                "  button.dataset.id = String(nextId);\n" +
                "  button.textContent = 'Remove';\n" +
                "  li.append(label, button);\n" +
                "  list.appendChild(li);\n" +
                "  nextId += 1;\n" +
                "  count.textContent = list.children.length + ' studies';\n" +
                "});\n"
            }
          },
          {
            type: "quiz",
            id: "q-delegation",
            question: "What is the main advantage of event delegation?",
            options: [
              "Events fire faster on the parent",
              "One listener can handle current and future children, including re-rendered ones",
              "It disables bubbling",
              "It removes the need for buttons"
            ],
            answer: 1,
            explain:
              "A single listener on a stable ancestor keeps working when list items are added or replaced, and uses far fewer listeners."
          },
          {
            type: "task",
            id: "task-events",
            title: "Event practice",
            items: [
              "Replace per-item click listeners with one delegated listener",
              "Use <code>closest()</code> to find the control that was clicked",
              "Dispatch a CustomEvent with a <code>detail</code> payload",
              "Confirm a link with a click handler still works with the keyboard and middle-click"
            ]
          }
        ]
      },
      {
        id: "forms",
        navTitle: "Forms & validation",
        title: "Forms & validation",
        summary:
          "Forms are the highest-risk part of most apps. Learn the constraint validation API, FormData, and how to show errors that people can actually act on.",
        minutes: 35,
        goals: [
          "Connect every input to a label and a helpful error",
          "Use built-in constraint validation before writing custom rules",
          "Read submitted values with FormData",
          "Prevent double submits and keep focus in a usable place"
        ],
        blocks: [
          {
            type: "prose",
            html:
              "<p>A form is a contract. Every field needs a visible label — a placeholder is not a label. Use the right <code>type</code> (<code>email</code>, <code>date</code>, <code>number</code>) so mobile keyboards and browsers help. Mark required fields with <code>required</code>, add <code>minlength</code>, <code>min</code>, <code>pattern</code> where they apply.</p>" +
              "<p>The browser validates on submit for free. <code>form.checkValidity()</code> tells you the aggregate state; <code>field.validity</code> gives details; <code>form.reportValidity()</code> shows the native bubbles. Custom messages go through <code>setCustomValidity</code>, but the native messages are often good enough — spend your effort on clear structure and error placement instead.</p>"
          },
          {
            type: "code",
            lang: "html",
            title: "accessible form structure",
            code:
              '<form id="requestForm" novalidate>\n' +
              '  <label for="patient">Patient name</label>\n' +
              '  <input id="patient" name="patient" type="text" required minlength="2"\n' +
              '         aria-describedby="patientError">\n' +
              '  <p class="error" id="patientError" hidden>Enter at least two characters.</p>\n\n' +
              '  <label for="sequence">Sequence</label>\n' +
              '  <select id="sequence" name="sequence" required>\n' +
              '    <option value="">Choose one</option>\n' +
              '    <option value="t1">T1</option>\n' +
              '    <option value="t2">T2</option>\n' +
              "  </select>\n\n" +
              '  <button type="submit">Request scan</button>\n' +
              "</form>"
          },
          {
            type: "prose",
            html:
              "<p><code>novalidate</code> on the form turns off native bubbles so you can render your own messages consistently. You still get the validation API — call <code>checkValidity()</code> yourself. If you leave native validation on, do not also listen for <code>invalid</code> and fight the browser.</p>" +
              "<p>On submit: call <code>preventDefault()</code>, read values with <code>new FormData(form)</code>, validate, then either show errors or take the action. Disable the submit button while the request is in flight and re-enable it in a <code>finally</code> block — that is how you stop duplicate orders and duplicate scans.</p>"
          },
          {
            type: "lab",
            id: "lab-forms",
            title: "Validate the scan request",
            mode: "preview",
            height: 380,
            brief:
              "Wire the submit handler: prevent the reload, check validity, show a message for each invalid field, and print the submitted values. Try submitting empty, then with a name and no sequence.",
            hint:
              "Use <code>event.preventDefault()</code>, then <code>form.checkValidity()</code>. Iterate <code>form.querySelectorAll('input, select')</code> and set each error paragraph's <code>hidden</code> based on <code>field.validity.valid</code>. Use <code>new FormData(form)</code> to read values.",
            files: {
              html:
                '<form id="requestForm" novalidate>\n' +
                '  <h1>Request an MRI</h1>\n\n' +
                '  <div class="field">\n' +
                '    <label for="patient">Patient name</label>\n' +
                '    <input id="patient" name="patient" type="text" required minlength="2">\n' +
                '    <p class="error" data-error-for="patient" hidden>Enter at least two characters.</p>\n' +
                "  </div>\n\n" +
                '  <div class="field">\n' +
                '    <label for="sequence">Sequence</label>\n' +
                '    <select id="sequence" name="sequence" required>\n' +
                '      <option value="">Choose one</option>\n' +
                '      <option value="t1">T1</option>\n' +
                '      <option value="t2">T2</option>\n' +
                "    </select>\n" +
                '    <p class="error" data-error-for="sequence" hidden>Choose a sequence.</p>\n' +
                "  </div>\n\n" +
                '  <button type="submit">Request scan</button>\n' +
                '  <p id="status" class="status" role="status"></p>\n' +
                "</form>\n",
              css:
                "body { margin: 0; padding: 22px; background: #f4f6f9; font-family: system-ui, sans-serif; }\n" +
                "form { max-width: 420px; margin: 0 auto; padding: 22px; background: #fff;\n" +
                "  border: 1px solid #dfe6ef; border-radius: 14px; }\n" +
                "h1 { margin: 0 0 16px; font-size: 20px; }\n" +
                ".field { margin-bottom: 14px; }\n" +
                "label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 4px; }\n" +
                "input, select { width: 100%; padding: 9px 10px; border: 1px solid #c9d4e2;\n" +
                "  border-radius: 8px; font: 14px system-ui, sans-serif; }\n" +
                ".error { margin: 5px 0 0; color: #b3261e; font-size: 12px; }\n" +
                ".status { margin: 12px 0 0; color: #0d6b63; font-size: 13px; }\n" +
                "button { width: 100%; padding: 11px; border: 0; border-radius: 9px;\n" +
                "  background: #0d6b63; color: #fff; font: 600 14px system-ui, sans-serif; cursor: pointer; }\n",
              js:
                "var form = document.getElementById('requestForm');\n" +
                "var status = document.getElementById('status');\n\n" +
                "form.addEventListener('submit', function (event) {\n" +
                "  event.preventDefault();\n\n" +
                "  // 1. validate each field\n" +
                "  // 2. show or hide the matching [data-error-for] message\n" +
                "  // 3. if valid, read FormData and print a confirmation\n" +
                "});\n"
            }
          },
          {
            type: "quiz",
            id: "q-prevent-default",
            question: "Why call <code>event.preventDefault()</code> in a submit handler?",
            options: [
              "To stop the form from validating",
              "To stop the browser navigating or reloading the page so you can handle it in JS",
              "To disable the submit button",
              "To clear the form fields"
            ],
            answer: 1,
            explain:
              "The default submit navigates (or reloads, on a single-page demo). Preventing it keeps your state and lets you send data yourself."
          },
          {
            type: "task",
            id: "task-forms",
            title: "Form audit",
            items: [
              "Every input has a label linked by <code>for</code>/<code>id</code>",
              "Required fields use the native <code>required</code> attribute",
              "Error messages are linked with <code>aria-describedby</code> and announced",
              "The submit button disables during an in-flight request",
              "Tab order follows the visual order and focus goes to the first error"
            ]
          }
        ]
      }
    ]
  });
})();
