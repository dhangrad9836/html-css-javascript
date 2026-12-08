/*
 * NeuroView — reference build for the ScanLab capstone.
 *
 * One state object, one render function. Volumes are generated once per
 * patient + sequence and cached. No frameworks, no build step.
 */
(function () {
  "use strict";

  var SIZE = 256;
  var SLICES = 24;
  var FOV_MM = 240;
  var MM_PER_PX = FOV_MM / SIZE;
  var MAX_DPR = 2;

  var PRESETS = {
    brain: { window: 210, level: 105 },
    tissue: { window: 330, level: 150 },
    bone: { window: 480, level: 230 }
  };

  var STUDIES = [
    {
      id: "S-1042",
      name: "A. Okafor",
      age: 58,
      sex: "F",
      date: "18 Nov 2026",
      modality: "MR",
      region: "Brain",
      thickness: 3.2,
      lesion: true,
      ventricles: 1,
      finding:
        "2.1 cm ring-enhancing lesion in the left frontal lobe with mild surrounding oedema. Ventricles normal for age. No midline shift."
    },
    {
      id: "S-1051",
      name: "M. Lindqvist",
      age: 34,
      sex: "M",
      date: "02 Nov 2026",
      modality: "MR",
      region: "Brain",
      thickness: 3.0,
      lesion: false,
      ventricles: 1,
      finding:
        "No acute intracranial abnormality. Grey–white differentiation preserved. No mass effect, midline shift or restricted diffusion."
    },
    {
      id: "S-1063",
      name: "J. Rahman",
      age: 71,
      sex: "M",
      date: "21 Oct 2026",
      modality: "MR",
      region: "Brain",
      thickness: 3.5,
      lesion: false,
      ventricles: 1.35,
      finding:
        "Age-related volume loss with prominent lateral ventricles. No acute infarct. No intracranial mass or abnormal enhancement."
    }
  ];

  var state = {
    studyIndex: 0,
    sequence: "t1",
    slice: 12,
    window: 200,
    level: 100,
    tool: "inspect",
    measurements: [],
    drag: null
  };

  var measureId = 0;
  var volumeCache = new Map();

  var els = {
    patient: document.getElementById("patientSelect"),
    meta: document.getElementById("studyMeta"),
    seqButtons: Array.prototype.slice.call(document.querySelectorAll("[data-seq]")),
    toolButtons: Array.prototype.slice.call(document.querySelectorAll("[data-tool]")),
    stage: document.getElementById("stage"),
    canvas: document.getElementById("scan"),
    ovPatient: document.getElementById("ovPatient"),
    ovSeries: document.getElementById("ovSeries"),
    ovWL: document.getElementById("ovWL"),
    hint: document.getElementById("hint"),
    sliceRange: document.getElementById("sliceRange"),
    sliceOut: document.getElementById("sliceOut"),
    prev: document.getElementById("prevSlice"),
    next: document.getElementById("nextSlice"),
    windowRange: document.getElementById("windowRange"),
    windowOut: document.getElementById("windowOut"),
    levelRange: document.getElementById("levelRange"),
    levelOut: document.getElementById("levelOut"),
    resetWL: document.getElementById("resetWL"),
    presetButtons: Array.prototype.slice.call(document.querySelectorAll("[data-preset]")),
    measureCount: document.getElementById("measureCount"),
    measureList: document.getElementById("measureList"),
    measureEmpty: document.getElementById("measureEmpty"),
    clear: document.getElementById("clearMeasures"),
    live: document.getElementById("live"),
    finding: document.getElementById("findingText")
  };

  var context = els.canvas.getContext("2d");
  var scratch = document.createElement("canvas");
  var scratchContext;

  scratch.width = SIZE;
  scratch.height = SIZE;
  scratchContext = scratch.getContext("2d");

  var frame = scratchContext.createImageData(SIZE, SIZE);

  /* ---------------- helpers ---------------- */

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function currentStudy() {
    return STUDIES[state.studyIndex];
  }

  function distance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function defaultWL(sequence) {
    return sequence === "t2"
      ? { window: 250, level: 125 }
      : { window: 200, level: 100 };
  }

  function announce(message) {
    els.live.textContent = "";
    window.setTimeout(function () {
      els.live.textContent = message;
    }, 30);
  }

  /* ---------------- synthetic volume ---------------- */

  function mulberry32(seed) {
    var a = seed;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildSlice(study, sequence, z, rand) {
    var data = new Uint8ClampedArray(SIZE * SIZE);
    var t = (z - (SLICES - 1) / 2) / ((SLICES - 1) / 2);
    var profile = Math.sqrt(Math.max(0.06, 1 - t * t * 0.94));
    var cx = SIZE / 2;
    var cy = 126;
    var rx = 92 * profile;
    var ry = 106 * profile;
    var isT2 = sequence === "t2";
    var ventricleScale = study.ventricles || 1;
    var showLesion = Boolean(study.lesion) && z >= 9 && z <= 17;

    for (var y = 0; y < SIZE; y += 1) {
      for (var x = 0; x < SIZE; x += 1) {
        var dx = (x - cx) / rx;
        var dy = (y - cy) / ry;
        var d = Math.sqrt(dx * dx + dy * dy);
        var value = 4 + rand() * 5;

        if (d <= 1.01) {
          if (d > 0.965) {
            /* scalp */
            value = 138 + rand() * 28;
          } else if (d > 0.905) {
            /* skull table: dark on MRI */
            value = 22 + rand() * 16;
          } else {
            /* brain parenchyma with cortical texture */
            value = 92 + rand() * 14;
            var angle = Math.atan2(dy, dx);

            if (d > 0.68) value += Math.sin(angle * 12 + z * 0.6) * 7;
            if (d > 0.885) value = 34 + rand() * 18;

            var vx1 = (x - (cx - 11 * profile * ventricleScale)) / (9 * profile * ventricleScale);
            var vy1 = (y - (cy - 6)) / (20 * profile * ventricleScale);
            var vx2 = (x - (cx + 11 * profile * ventricleScale)) / (9 * profile * ventricleScale);
            var vy2 = (y - (cy - 6)) / (20 * profile * ventricleScale);

            if (vx1 * vx1 + vy1 * vy1 < 1 || vx2 * vx2 + vy2 * vy2 < 1) {
              value = isT2 ? 176 + rand() * 16 : 28 + rand() * 10;
            }

            if (Math.abs(x - cx) < 1.1 && d < 0.72) value = 76;

            if (showLesion) {
              var lx = (x - (cx + 27 * profile)) / (10 * profile);
              var ly = (y - (cy - 14 * profile)) / (10 * profile);
              var ld = lx * lx + ly * ly;

              if (ld < 1) {
                value = isT2 ? 196 + rand() * 18 : 64 + rand() * 12;
              } else if (ld < 2.2) {
                value += isT2 ? 26 : 8;
              }
            }
          }
        }

        data[y * SIZE + x] = value;
      }
    }

    return data;
  }

  function getVolume() {
    var key = state.studyIndex + ":" + state.sequence;

    if (!volumeCache.has(key)) {
      var study = currentStudy();
      var seed = (state.studyIndex + 1) * 7717 + (state.sequence === "t2" ? 131 : 17);
      var volume = [];

      for (var z = 0; z < SLICES; z += 1) {
        volume.push(buildSlice(study, state.sequence, z, mulberry32(seed + z * 97)));
      }

      volumeCache.set(key, volume);
    }

    return volumeCache.get(key);
  }

  /* ---------------- rendering ---------------- */

  function buildLut(window, level) {
    var lut = new Uint8ClampedArray(256);
    var low = level - window / 2;

    for (var i = 0; i < 256; i += 1) {
      lut[i] = ((i - low) / window) * 255;
    }

    return lut;
  }

  function drawLine(c, x1, y1, x2, y2, mm, dashed) {
    c.strokeStyle = dashed ? "rgba(124, 231, 212, 0.65)" : "#7ce7d4";
    c.setLineDash(dashed ? [5, 4] : []);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.setLineDash([]);

    c.fillStyle = "#7ce7d4";

    [[x1, y1], [x2, y2]].forEach(function (point) {
      c.beginPath();
      c.arc(point[0], point[1], 2.6, 0, Math.PI * 2);
      c.fill();
    });

    var label = mm.toFixed(1) + " mm";
    var width = c.measureText(label).width + 12;
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;

    c.fillStyle = "rgba(4, 10, 17, 0.85)";
    c.fillRect(mx - width / 2, my - 19, width, 15);
    c.fillStyle = "#dff8f2";
    c.fillText(label, mx, my - 11);
  }

  function drawMeasurements(cssSize) {
    var scale = cssSize / SIZE;

    context.save();
    context.lineWidth = 1.5;
    context.lineCap = "round";
    context.font = "600 11px ui-monospace, Menlo, Consolas, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";

    state.measurements.forEach(function (m) {
      if (m.slice !== state.slice) return;
      drawLine(
        context,
        m.x1 * scale,
        m.y1 * scale,
        m.x2 * scale,
        m.y2 * scale,
        m.mm,
        false
      );
    });

    if (state.drag) {
      var live = distance(state.drag.start, state.drag.end) * MM_PER_PX;
      drawLine(
        context,
        state.drag.start.x * scale,
        state.drag.start.y * scale,
        state.drag.end.x * scale,
        state.drag.end.y * scale,
        live,
        true
      );
    }

    context.restore();
  }

  function render() {
    var rect = els.stage.getBoundingClientRect();
    var cssSize = Math.round(rect.width);
    if (!cssSize) return;

    var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    var backing = Math.round(cssSize * dpr);

    if (els.canvas.width !== backing) {
      els.canvas.width = backing;
      els.canvas.height = backing;
    }

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, cssSize, cssSize);

    var volume = getVolume();
    var slice = volume[clamp(state.slice, 1, SLICES) - 1];
    var lut = buildLut(state.window, state.level);

    for (var i = 0; i < slice.length; i += 1) {
      var v = lut[slice[i]];
      var o = i * 4;
      frame.data[o] = v;
      frame.data[o + 1] = v;
      frame.data[o + 2] = v;
      frame.data[o + 3] = 255;
    }

    scratchContext.putImageData(frame, 0, 0);

    context.imageSmoothingEnabled = true;
    context.drawImage(scratch, 0, 0, SIZE, SIZE, 0, 0, cssSize, cssSize);

    drawMeasurements(cssSize);
  }

  /* ---------------- chrome ---------------- */

  function updateMeasureUI() {
    els.measureCount.textContent = String(state.measurements.length);
    els.clear.disabled = state.measurements.length === 0;
    els.measureEmpty.hidden = state.measurements.length > 0;
    els.measureList.textContent = "";

    state.measurements.forEach(function (m) {
      var item = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "measure";

      var value = document.createElement("span");
      value.className = "measure__value";
      value.textContent = m.mm.toFixed(1) + " mm";

      var meta = document.createElement("span");
      meta.className = "measure__meta";
      meta.textContent = "Slice " + m.slice + " · " + (m.sequence === "t2" ? "T2" : "T1");

      button.append(value, meta);
      button.addEventListener("click", function () {
        state.slice = m.slice;
        updateChrome();
        render();
      });

      item.appendChild(button);
      els.measureList.appendChild(item);
    });
  }

  function updateChrome() {
    var study = currentStudy();
    var sequence = state.sequence === "t2" ? "T2" : "T1";

    els.patient.value = String(state.studyIndex);
    els.sliceRange.value = String(state.slice);
    els.sliceOut.textContent = state.slice + " / " + SLICES;

    els.windowRange.value = String(state.window);
    els.windowOut.textContent = String(state.window);
    els.levelRange.value = String(state.level);
    els.levelOut.textContent = String(state.level);

    els.seqButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.seq === state.sequence));
    });
    els.toolButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.tool === state.tool));
    });

    els.ovPatient.textContent = study.name + " · " + study.age + study.sex;
    els.ovSeries.textContent = sequence + " AXIAL · " + SLICES + " slices";
    els.ovWL.textContent = "W " + state.window + " / L " + state.level;

    els.canvas.setAttribute(
      "aria-label",
      "Axial " + sequence + " MRI slice " + state.slice + " of " + SLICES + " for " + study.name
    );

    els.hint.textContent =
      state.tool === "measure"
        ? "Drag across the slice to measure in millimetres."
        : "Switch to Measure, then drag across the slice.";

    els.finding.textContent = study.finding;

    els.meta.textContent = "";

    [
      ["Study", study.id],
      ["Date", study.date],
      ["Modality", study.modality + " · " + study.region],
      ["Slices", SLICES + " × " + study.thickness.toFixed(1) + " mm"]
    ].forEach(function (row) {
      var dt = document.createElement("dt");
      dt.textContent = row[0];
      var dd = document.createElement("dd");
      dd.textContent = row[1];
      els.meta.append(dt, dd);
    });
  }

  function commit() {
    updateChrome();
    render();
  }

  /* ---------------- state changes ---------------- */

  function setSlice(value) {
    var next = clamp(Math.round(value), 1, SLICES);
    if (next === state.slice) return;
    state.slice = next;
    state.drag = null;
    commit();
  }

  function setWL(windowValue, levelValue) {
    state.window = clamp(Math.round(windowValue), 40, 520);
    state.level = clamp(Math.round(levelValue), 0, 255);
    commit();
  }

  function setTool(tool) {
    if (state.tool === tool) return;
    state.tool = tool;
    els.canvas.classList.toggle("is-measuring", tool === "measure");
    if (tool !== "measure") state.drag = null;
    commit();
  }

  function selectStudy(index) {
    if (index === state.studyIndex) return;

    state.studyIndex = index;
    state.slice = 12;
    state.measurements = [];
    state.drag = null;

    var defaults = defaultWL(state.sequence);
    state.window = defaults.window;
    state.level = defaults.level;

    updateMeasureUI();
    commit();
    announce("Loaded study for " + currentStudy().name + ".");
  }

  function selectSequence(sequence) {
    if (sequence === state.sequence) return;

    state.sequence = sequence;
    state.measurements = [];
    state.drag = null;

    var defaults = defaultWL(sequence);
    state.window = defaults.window;
    state.level = defaults.level;

    updateMeasureUI();
    commit();
  }

  function applyPreset(name) {
    var preset = PRESETS[name];
    if (preset) setWL(preset.window, preset.level);
  }

  /* ---------------- measurement input ---------------- */

  function toImage(event) {
    var rect = els.canvas.getBoundingClientRect();
    var x = ((event.clientX - rect.left) / rect.width) * SIZE;
    var y = ((event.clientY - rect.top) / rect.height) * SIZE;
    return { x: clamp(x, 0, SIZE), y: clamp(y, 0, SIZE) };
  }

  els.canvas.addEventListener("pointerdown", function (event) {
    if (state.tool !== "measure") return;
    event.preventDefault();

    if (els.canvas.setPointerCapture) {
      try {
        els.canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        /* Synthetic or already-released pointers can reject capture. */
      }
    }

    var point = toImage(event);
    state.drag = { start: point, end: point };
    render();
  });

  els.canvas.addEventListener("pointermove", function (event) {
    if (!state.drag) return;
    state.drag.end = toImage(event);
    render();
  });

  els.canvas.addEventListener("pointerup", function (event) {
    if (!state.drag) return;

    var start = state.drag.start;
    var end = toImage(event);
    state.drag = null;

    var pixels = distance(start, end);

    if (pixels >= 3) {
      var mm = Math.round(pixels * MM_PER_PX * 10) / 10;
      state.measurements.push({
        id: (measureId += 1),
        slice: state.slice,
        sequence: state.sequence,
        x1: start.x,
        y1: start.y,
        x2: end.x,
        y2: end.y,
        mm: mm
      });
      updateMeasureUI();
      announce(mm.toFixed(1) + " millimetres on slice " + state.slice + ".");
    }

    render();
  });

  els.canvas.addEventListener("pointercancel", function () {
    if (!state.drag) return;
    state.drag = null;
    render();
  });

  /* ---------------- controls ---------------- */

  els.patient.addEventListener("change", function () {
    selectStudy(Number(els.patient.value));
  });

  els.seqButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectSequence(button.dataset.seq);
    });
  });

  els.toolButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      setTool(button.dataset.tool);
    });
  });

  els.sliceRange.addEventListener("input", function () {
    state.slice = clamp(Number(els.sliceRange.value), 1, SLICES);
    state.drag = null;
    commit();
  });

  els.prev.addEventListener("click", function () {
    setSlice(state.slice - 1);
  });

  els.next.addEventListener("click", function () {
    setSlice(state.slice + 1);
  });

  els.windowRange.addEventListener("input", function () {
    setWL(Number(els.windowRange.value), state.level);
  });

  els.levelRange.addEventListener("input", function () {
    setWL(state.window, Number(els.levelRange.value));
  });

  els.presetButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyPreset(button.dataset.preset);
    });
  });

  els.resetWL.addEventListener("click", function () {
    var defaults = defaultWL(state.sequence);
    setWL(defaults.window, defaults.level);
  });

  els.clear.addEventListener("click", function () {
    state.measurements = [];
    updateMeasureUI();
    announce("All measurements cleared.");
    render();
  });

  document.addEventListener("keydown", function (event) {
    var tag = event.target && event.target.tagName;

    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSlice(state.slice - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setSlice(state.slice + 1);
    } else if (event.key === "m" || event.key === "M") {
      setTool("measure");
    } else if (event.key === "i" || event.key === "I") {
      setTool("inspect");
    } else if (event.key === "1") {
      applyPreset("brain");
    } else if (event.key === "2") {
      applyPreset("tissue");
    } else if (event.key === "3") {
      applyPreset("bone");
    } else if (event.key === "r" || event.key === "R") {
      var defaults = defaultWL(state.sequence);
      setWL(defaults.window, defaults.level);
    }
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      render();
    }).observe(els.stage);
  } else {
    window.addEventListener("resize", render);
  }

  /* ---------------- boot ---------------- */

  STUDIES.forEach(function (study, index) {
    var option = document.createElement("option");
    option.value = String(index);
    option.textContent = study.name + " · " + study.age + study.sex + " · " + study.id;
    els.patient.appendChild(option);
  });

  var initial = defaultWL(state.sequence);
  state.window = initial.window;
  state.level = initial.level;

  updateMeasureUI();
  commit();
})();
