(function () {
  "use strict";

  var views = window.ScanLabViews;
  var store = window.ScanLabStore;

  var main = document.getElementById("main");
  var sidebar = document.getElementById("sidebar");
  var scrim = document.getElementById("scrim");
  var navToggle = document.getElementById("navToggle");
  var drawerClose = document.getElementById("drawerClose");
  var curriculumNav = document.getElementById("curriculumNav");
  var toastEl = document.getElementById("toast");
  var topProgress = document.getElementById("topProgress");
  var sideProgressText = document.getElementById("sideProgressText");
  var sideProgressBar = document.getElementById("sideProgressBar");
  var sideProgressNote = document.getElementById("sideProgressNote");
  var resetButton = document.getElementById("resetProgress");

  var mq = window.matchMedia("(min-width: 1024px)");
  var navOpen = false;
  var lastFocused = null;
  var toastTimer = null;
  var BASE_TITLE = "ScanLab · HTML, CSS & JavaScript for MRI-grade apps";

  /* ---------------- mobile navigation ---------------- */

  function focusables() {
    return Array.prototype.slice
      .call(
        sidebar.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      )
      .filter(function (node) {
        return node.offsetParent !== null || node === document.activeElement;
      });
  }

  function onKeydown(event) {
    if (!navOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeNav();
      return;
    }

    if (event.key !== "Tab") return;

    var nodes = focusables();
    if (!nodes.length) return;

    var first = nodes[0];
    var last = nodes[nodes.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openNav() {
    if (mq.matches || navOpen) return;
    navOpen = true;
    lastFocused = document.activeElement;

    sidebar.classList.add("is-open");
    sidebar.inert = false;
    main.inert = true;
    scrim.hidden = false;
    document.body.classList.add("nav-open");
    navToggle.setAttribute("aria-expanded", "true");
    document.addEventListener("keydown", onKeydown);

    window.requestAnimationFrame(function () {
      var close = sidebar.querySelector(".drawer-close");
      if (close) close.focus();
    });
  }

  function closeNav(options) {
    options = options || {};

    if (!navOpen) {
      if (mq.matches) {
        sidebar.classList.remove("is-open");
        sidebar.inert = false;
        main.inert = false;
        scrim.hidden = true;
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
      return;
    }

    navOpen = false;
    sidebar.classList.remove("is-open");
    main.inert = false;
    scrim.hidden = true;
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.removeEventListener("keydown", onKeydown);

    if (!mq.matches) sidebar.inert = true;

    if (options.restoreFocus !== false && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  navToggle.addEventListener("click", function () {
    if (navOpen) closeNav();
    else openNav();
  });

  drawerClose.addEventListener("click", function () {
    closeNav();
  });

  scrim.addEventListener("click", function () {
    closeNav();
  });

  sidebar.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link || mq.matches) return;
    closeNav({ restoreFocus: false });
  });

  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", function () {
      if (mq.matches) {
        closeNav({ restoreFocus: false });
        sidebar.classList.remove("is-open");
        sidebar.inert = false;
        main.inert = false;
        scrim.hidden = true;
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      } else {
        sidebar.inert = !navOpen;
      }
    });
  }

  sidebar.inert = !mq.matches;
  scrim.hidden = true;

  /* ---------------- toast ---------------- */

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  /* ---------------- curriculum navigation ---------------- */

  function buildNav() {
    var tracks = window.SCANLAB_TRACKS || [];
    var html =
      '<section class="nav-group"><h2 class="nav-group__title">Start here</h2>' +
      '<ul class="nav-list">' +
      '<li><a class="nav-link" href="#/" data-nav="home"><span class="nav-link__dot" aria-hidden="true"></span><span>Overview</span></a></li>' +
      '<li><a class="nav-link" href="#/playground" data-nav="playground"><span class="nav-link__dot" aria-hidden="true"></span><span>Playground</span></a></li>' +
      "</ul></section>";

    tracks.forEach(function (track) {
      html +=
        '<section class="nav-group"><h2 class="nav-group__title">' +
        track.label +
        '<span data-track-count="' + track.id + '">0 / ' + track.lessons.length + "</span></h2>" +
        '<ul class="nav-list">';

      track.lessons.forEach(function (lesson) {
        html +=
          '<li><a class="nav-link" href="#/lesson/' + lesson.id + '" data-lesson-id="' + lesson.id + '">' +
          '<span class="nav-link__dot" aria-hidden="true"></span><span>' + lesson.navTitle + "</span></a></li>";
      });

      html += "</ul></section>";
    });

    html +=
      '<section class="nav-group"><h2 class="nav-group__title">Finish line</h2>' +
      '<ul class="nav-list">' +
      '<li><a class="nav-link" href="#/capstone" data-nav="capstone"><span class="nav-link__dot" aria-hidden="true"></span><span>Capstone brief</span></a></li>' +
      "</ul></section>";

    curriculumNav.innerHTML = html;
  }

  function refreshProgress() {
    var all = views.flatten();
    var done = all.filter(function (item) {
      return store.lessonDone(item.lesson.id);
    }).length;
    var pct = all.length ? Math.round((done / all.length) * 100) : 0;

    topProgress.textContent = done + " of " + all.length + " lessons";
    sideProgressText.textContent = pct + "%";
    sideProgressBar.style.width = pct + "%";

    var next = all.filter(function (item) {
      return !store.lessonDone(item.lesson.id);
    })[0];

    sideProgressNote.textContent =
      done === all.length
        ? "All lessons complete. Build the capstone."
        : next
        ? "Next up: " + next.lesson.title
        : "";

    curriculumNav.querySelectorAll("[data-lesson-id]").forEach(function (link) {
      link.classList.toggle("is-done", store.lessonDone(link.getAttribute("data-lesson-id")));
    });

    (window.SCANLAB_TRACKS || []).forEach(function (track) {
      var count = track.lessons.filter(function (lesson) {
        return store.lessonDone(lesson.id);
      }).length;
      var label = curriculumNav.querySelector('[data-track-count="' + track.id + '"]');
      if (label) label.textContent = count + " / " + track.lessons.length;
    });
  }

  /* ---------------- routing ---------------- */

  function parseRoute() {
    var raw = window.location.hash.replace(/^#\/?/, "");
    var parts = raw.split("/");
    return {
      name: parts[0] || "home",
      id: parts[1] ? decodeURIComponent(parts[1]) : ""
    };
  }

  function setActive(route) {
    curriculumNav.querySelectorAll(".nav-link").forEach(function (link) {
      var isCurrent = false;
      if (route.name === "lesson") {
        isCurrent = link.getAttribute("data-lesson-id") === route.id;
      } else {
        isCurrent = link.getAttribute("data-nav") === route.name;
      }
      link.classList.toggle("is-current", isCurrent);
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function route() {
    var current = parseRoute();

    closeNav({ restoreFocus: false });

    if (current.name === "lesson" && current.id) {
      views.lesson(main, { toast: toast }, current.id);
      var entry = views.findLesson(current.id);
      document.title = entry ? entry.lesson.title + " · ScanLab" : BASE_TITLE;
    } else if (current.name === "capstone") {
      views.capstone(main, { toast: toast });
      document.title = "Capstone: NeuroView · ScanLab";
    } else if (current.name === "playground") {
      views.playground(main, { toast: toast });
      document.title = "Playground · ScanLab";
    } else {
      views.home(main, { toast: toast });
      document.title = BASE_TITLE;
    }

    setActive(current);
    refreshProgress();
    window.scrollTo(0, 0);

    window.requestAnimationFrame(function () {
      main.focus({ preventScroll: true });
    });
  }

  resetButton.addEventListener("click", function () {
    var ok = window.confirm(
      "Reset all lesson, quiz and checklist progress in this browser? This cannot be undone."
    );
    if (!ok) return;
    store.reset();
    refreshProgress();
    route();
    toast("Progress reset");
  });

  store.subscribe(refreshProgress);
  buildNav();
  refreshProgress();
  window.addEventListener("hashchange", route);
  route();
})();
