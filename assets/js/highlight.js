(function () {
  "use strict";

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /*
   * Paint a raw string with a single-pass tokenizer.
   * `classes` aligns with the capture groups of `re` (group 1 => classes[0]).
   * Requires the `d` flag so we can style just the captured token while
   * keeping any prefix/suffix that the pattern had to consume.
   */
  function paint(raw, re, classes) {
    var out = "";
    var last = 0;
    var match;

    re.lastIndex = 0;

    while ((match = re.exec(raw)) !== null) {
      if (match[0].length === 0) {
        re.lastIndex += 1;
        continue;
      }

      var cls = null;
      var start = 0;
      var end = match[0].length;

      for (var i = 1; i < match.length; i += 1) {
        if (match[i] !== undefined && classes[i - 1]) {
          cls = classes[i - 1];
          if (match.indices && match.indices[i]) {
            start = match.indices[i][0] - match.index;
            end = match.indices[i][1] - match.index;
          }
          break;
        }
      }

      if (match.index > last) out += esc(raw.slice(last, match.index));

      var before = match[0].slice(0, start);
      var token = match[0].slice(start, end);
      var after = match[0].slice(end);

      out += esc(before);
      out += cls ? '<span class="tok-' + cls + '">' + esc(token) + "</span>" : esc(token);
      out += esc(after);

      last = match.index + match[0].length;
    }

    out += esc(raw.slice(last));
    return out;
  }

  var JS_RE =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|typeof|instanceof|in|of|try|catch|finally|throw|async|await|import|export|from|default|delete|void|yield|static|get|set|true|false|null|undefined)\b)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*(?=\s*\())/gd;

  var JS_CLASSES = ["com", "str", "kw", "num", "fn"];

  var CSS_RE =
    /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(@[a-zA-Z-]+)|(#[0-9a-fA-F]{3,8}\b)|(--[a-zA-Z][\w-]*)|(^|[{;])([ \t]*)([a-zA-Z-]+)([ \t]*:)|(\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|dvh|s|ms|fr|deg|ch|vmin|vmax)?\b)/gm;

  var CSS_CLASSES = ["com", "str", "at", "num", "var", null, null, "prop", null, "num"];

  function tagMarkup(tagText) {
    var open = tagText.indexOf("</") === 0 ? "</" : "<";
    var rest = tagText.slice(open.length);
    var closing = ">";
    if (/\/>$/.test(rest)) {
      closing = "/>";
      rest = rest.slice(0, -2);
    } else {
      rest = rest.slice(0, -1);
    }

    var nameMatch = /^[a-zA-Z][\w:-]*/.exec(rest);
    var name = nameMatch ? nameMatch[0] : "";
    rest = rest.slice(name.length);

    var out = '<span class="tok-tag">' + esc(open + name) + "</span>";
    var attrRe = /([^\s=]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s]+)?/g;
    var last = 0;
    var match;

    while ((match = attrRe.exec(rest)) !== null) {
      if (match.index > last) out += esc(rest.slice(last, match.index));
      out += '<span class="tok-attr">' + esc(match[1]) + "</span>";
      if (match[2]) out += esc(match[2]);
      if (match[3]) out += '<span class="tok-str">' + esc(match[3]) + "</span>";
      last = match.index + match[0].length;
    }

    out += esc(rest.slice(last));
    out += '<span class="tok-tag">' + esc(closing) + "</span>";
    return out;
  }

  function html(raw) {
    var out = "";
    var last = 0;
    var re = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>/g;
    var match;

    while ((match = re.exec(raw)) !== null) {
      if (match.index > last) out += esc(raw.slice(last, match.index));
      var token = match[0];
      out +=
        token.indexOf("<!--") === 0
          ? '<span class="tok-com">' + esc(token) + "</span>"
          : tagMarkup(token);
      last = match.index + token.length;
    }

    out += esc(raw.slice(last));
    return out;
  }

  function highlight(code, lang) {
    var source = String(code == null ? "" : code);
    var language = String(lang || "html").toLowerCase();

    try {
      if (language === "html" || language === "xml" || language === "svg") return html(source);
      if (language === "css") return paint(source, CSS_RE, CSS_CLASSES);
      if (language === "js" || language === "javascript" || language === "json") {
        return paint(source, JS_RE, JS_CLASSES);
      }
      return esc(source);
    } catch (error) {
      return esc(source);
    }
  }

  window.ScanLabHighlight = { highlight: highlight, escape: esc };
})();
