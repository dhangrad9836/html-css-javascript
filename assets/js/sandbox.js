(function () {
  "use strict";

  var channels = new Map();
  var seq = 0;

  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.__scanlab !== true) return;
    var handler = channels.get(data.key);
    if (handler) handler(data);
  });

  function prelude(key) {
    return `(function () {
  var KEY = ${JSON.stringify(key)};
  function send(type, payload) {
    var message = { __scanlab: true, key: KEY, type: type };
    if (payload) {
      for (var name in payload) {
        if (Object.prototype.hasOwnProperty.call(payload, name)) message[name] = payload[name];
      }
    }
    parent.postMessage(message, "*");
  }
  function fmt(value) {
    if (value === null) return "null";
    var type = typeof value;
    if (type === "string") return value;
    if (type === "undefined") return "undefined";
    if (type === "number" || type === "boolean" || type === "bigint") return String(value);
    if (type === "function") return "function " + (value.name || "anonymous") + "()";
    if (type === "symbol") return value.toString();
    if (value instanceof Error) return value.name + ": " + value.message;
    try {
      if (typeof Node !== "undefined" && value instanceof Node) {
        return "<" + value.nodeName.toLowerCase() + ">";
      }
    } catch (error) {}
    try {
      var seen = [];
      var text = JSON.stringify(value, function (k, v) {
        if (typeof v === "object" && v !== null) {
          if (seen.indexOf(v) !== -1) return "[Circular]";
          seen.push(v);
        }
        return v;
      });
      return text === undefined ? String(value) : text;
    } catch (error) {
      return String(value);
    }
  }
  function join(args) {
    var parts = [];
    for (var i = 0; i < args.length; i += 1) parts.push(fmt(args[i]));
    return parts.join(" ");
  }
  ["log", "info", "warn", "error"].forEach(function (level) {
    var original = console[level] ? console[level].bind(console) : function () {};
    console[level] = function () {
      send("console", { level: level, text: join(arguments) });
      original.apply(null, arguments);
    };
  });
  window.addEventListener("error", function (event) {
    send("error", { text: event.message + (event.lineno ? " (line " + event.lineno + ")" : "") });
  });
  window.addEventListener("unhandledrejection", function (event) {
    send("error", { text: "Unhandled promise rejection: " + fmt(event.reason) });
  });
  var boot = document.getElementById("__scanlab_boot");
  var config = { js: "" };
  if (boot) {
    try { config = JSON.parse(boot.textContent); } catch (error) {}
    boot.parentNode.removeChild(boot);
  }
  if (config.js) {
    try {
      (0, eval)(config.js);
    } catch (error) {
      send("error", {
        text: (error && error.name ? error.name + ": " : "") +
          (error && error.message ? error.message : String(error))
      });
    }
  }
})();`;
  }

  function buildDoc(files, key) {
    var css = String(files.css || "").replace(/<\/style/gi, "<\\/style");
    var payload = JSON.stringify({ js: files.js || "" }).replace(/</g, "\\u003c");
    var baseHref = new URL(".", window.location.href).href;
    var base =
      "html{font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
      "body{margin:0;padding:18px;line-height:1.5;color:#0f1b2d}" +
      "*{box-sizing:border-box}";

    return (
      '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<base href="' + baseHref + '">' +
      "<style>" + base + "</style><style>" + css + "</style></head><body>" +
      String(files.html || "") +
      '<script type="application/json" id="__scanlab_boot">' + payload + "<\/script>" +
      "<script>" + prelude(key) + "<\/script>" +
      "</body></html>"
    );
  }

  function labelFor(name) {
    if (name === "html") return "index.html";
    if (name === "css") return "styles.css";
    if (name === "js") return "app.js";
    return name;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function create(host, config) {
    if (!host) return null;
    config = config || {};

    var files = config.files || { html: "" };
    var names = Object.keys(files);
    if (!names.length) names = ["html"];

    var initial = {};
    names.forEach(function (name) {
      initial[name] = String(files[name] == null ? "" : files[name]);
    });

    var mode = config.mode === "console" ? "console" : config.mode === "both" ? "both" : "preview";
    var height = Number(config.height) || 300;
    var uid = "lab-" + (seq += 1);
    var sandboxValue =
      "allow-scripts allow-forms allow-modals allow-popups" +
      (config.sameOrigin === true ? " allow-same-origin" : "");

    var tabs = names
      .map(function (name, i) {
        return (
          '<button class="lab__tab" type="button" role="tab" data-file="' + name + '"' +
          ' id="' + uid + "-tab-" + name + '"' +
          ' aria-controls="' + uid + "-panel-" + name + '"' +
          ' aria-selected="' + (i === 0 ? "true" : "false") + '"' +
          ' tabindex="' + (i === 0 ? "0" : "-1") + '">' +
          labelFor(name) +
          "</button>"
        );
      })
      .join("");

    var areas = names
      .map(function (name, i) {
        return (
          '<textarea class="lab__textarea" data-editor="' + name + '"' +
          ' id="' + uid + "-panel-" + name + '"' +
          ' role="tabpanel" aria-labelledby="' + uid + "-tab-" + name + '"' +
          ' spellcheck="false" aria-label="' + labelFor(name) + ' code"' +
          (i === 0 ? "" : " hidden") + ">" +
          escapeHtml(initial[name]) +
          "</textarea>"
        );
      })
      .join("");

    var root = document.createElement("div");
    root.className = "lab lab--" + mode;
    root.style.setProperty("--lab-h", height + "px");

    root.innerHTML =
      '<div class="lab__head">' +
      '<p class="lab__title">' + (config.title || "Live lab") + "</p>" +
      '<div class="lab__actions">' +
      '<button class="lab__btn" type="button" data-reset>Reset</button>' +
      '<button class="lab__btn lab__btn--run" type="button" data-run>Run <kbd>Ctrl ↵</kbd></button>' +
      "</div></div>" +
      '<div class="lab__grid">' +
      '<div class="lab__col--editor">' +
      '<div class="lab__tabs" role="tablist" aria-label="Lab files">' + tabs + "</div>" +
      '<div class="lab__area">' + areas + "</div>" +
      "</div>" +
      '<div class="lab__output">' +
      '<div class="lab__framewrap"><iframe class="lab__frame" title="Live preview of your code"' +
      ' sandbox="' + sandboxValue + '"></iframe></div>' +
      '<div class="lab__console" role="log" aria-live="polite" aria-label="Console output"></div>' +
      "</div></div>" +
      '<div class="lab__foot">' +
      "<p>" + (config.brief || "Edit the code, then press Run.") + "</p>" +
      (config.hint
        ? '<details class="lab__hint"><summary>Need a hint?</summary><p>' + config.hint + "</p></details>"
        : "") +
      "</div>";

    host.appendChild(root);

    var consoleEl = root.querySelector(".lab__console");
    var tabButtons = Array.prototype.slice.call(root.querySelectorAll(".lab__tab"));
    var frame = root.querySelector(".lab__frame");
    var currentKey = null;
    var changeTimer = null;

    function readFiles() {
      var out = { html: "", css: "", js: "" };
      root.querySelectorAll("[data-editor]").forEach(function (area) {
        out[area.getAttribute("data-editor")] = area.value;
      });
      return out;
    }

    function addLine(level, text) {
      var line = document.createElement("div");
      line.className = "console-line" + (level && level !== "log" ? " console-line--" + level : "");

      var mark = document.createElement("span");
      mark.className = "console-line__mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = level === "error" ? "✕" : level === "warn" ? "!" : "›";

      var body = document.createElement("p");
      body.className = "console-line__msg";
      body.textContent = String(text);

      line.append(mark, body);
      consoleEl.appendChild(line);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    }

    function handleMessage(message) {
      if (message.type === "console") addLine(message.level, message.text);
      else if (message.type === "error") addLine("error", message.text);
    }

    function run() {
      consoleEl.textContent = "";
      if (currentKey) channels.delete(currentKey);
      currentKey = "lab-" + (seq += 1);
      channels.set(currentKey, handleMessage);

      var fresh = document.createElement("iframe");
      fresh.className = "lab__frame";
      fresh.title = "Live preview of your code";
      fresh.setAttribute("sandbox", sandboxValue);
      fresh.srcdoc = buildDoc(readFiles(), currentKey);
      frame.replaceWith(fresh);
      frame = fresh;
    }

    function activate(name) {
      tabButtons.forEach(function (button) {
        var on = button.getAttribute("data-file") === name;
        button.setAttribute("aria-selected", on ? "true" : "false");
        button.tabIndex = on ? 0 : -1;
      });
      root.querySelectorAll("[data-editor]").forEach(function (area) {
        area.hidden = area.getAttribute("data-editor") !== name;
      });
    }

    tabButtons.forEach(function (button, index) {
      button.addEventListener("click", function () {
        activate(button.getAttribute("data-file"));
      });
      button.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        var step = event.key === "ArrowRight" ? 1 : -1;
        var nextIndex = (index + step + tabButtons.length) % tabButtons.length;
        tabButtons[nextIndex].focus();
        activate(tabButtons[nextIndex].getAttribute("data-file"));
      });
    });

    root.querySelectorAll("[data-editor]").forEach(function (area) {
      area.addEventListener("keydown", function (event) {
        if (event.key === "Tab" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          var start = area.selectionStart;
          var end = area.selectionEnd;
          area.value = area.value.slice(0, start) + "  " + area.value.slice(end);
          area.selectionStart = area.selectionEnd = start + 2;
          return;
        }
        if (event.key === "Escape") {
          area.blur();
          return;
        }
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          run();
        }
      });

      area.addEventListener("input", function () {
        if (!config.onChange) return;
        window.clearTimeout(changeTimer);
        changeTimer = window.setTimeout(function () {
          config.onChange(readFiles());
        }, 300);
      });
    });

    root.querySelector("[data-run]").addEventListener("click", run);

    root.querySelector("[data-reset]").addEventListener("click", function () {
      root.querySelectorAll("[data-editor]").forEach(function (area) {
        area.value = initial[area.getAttribute("data-editor")] || "";
      });
      run();
    });

    run();
    return root;
  }

  window.ScanLabSandbox = { create: create };
})();
