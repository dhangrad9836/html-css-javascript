(function () {
  "use strict";

  var KEY = "scanlab.progress.v1";

  function emptyState() {
    return { lessons: {}, quizzes: {}, tasks: {} };
  }

  function readState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return emptyState();
      var parsed = JSON.parse(raw);
      return {
        lessons: parsed && parsed.lessons ? parsed.lessons : {},
        quizzes: parsed && parsed.quizzes ? parsed.quizzes : {},
        tasks: parsed && parsed.tasks ? parsed.tasks : {}
      };
    } catch (error) {
      return emptyState();
    }
  }

  var state = readState();
  var subscribers = [];

  function persist() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      /* Private mode or quota: progress just won't survive a reload. */
    }
  }

  function notify() {
    subscribers.forEach(function (fn) {
      try {
        fn();
      } catch (error) {
        /* A broken subscriber must not block the rest. */
      }
    });
  }

  function commit() {
    persist();
    notify();
  }

  window.ScanLabStore = {
    lessonDone: function (id) {
      return Boolean(state.lessons[id]);
    },

    toggleLesson: function (id) {
      if (state.lessons[id]) {
        delete state.lessons[id];
        commit();
        return false;
      }
      state.lessons[id] = true;
      commit();
      return true;
    },

    quizDone: function (id) {
      return Boolean(state.quizzes[id]);
    },

    setQuiz: function (id, passed) {
      state.quizzes[id] = Boolean(passed);
      commit();
    },

    taskDone: function (owner, key) {
      return Boolean(state.tasks[owner] && state.tasks[owner][key]);
    },

    toggleTask: function (owner, key) {
      if (!state.tasks[owner]) state.tasks[owner] = {};
      if (state.tasks[owner][key]) {
        delete state.tasks[owner][key];
        commit();
        return false;
      }
      state.tasks[owner][key] = true;
      commit();
      return true;
    },

    doneCount: function () {
      return Object.keys(state.lessons).length;
    },

    reset: function () {
      state = emptyState();
      commit();
    },

    subscribe: function (fn) {
      subscribers.push(fn);
      return function () {
        subscribers = subscribers.filter(function (item) {
          return item !== fn;
        });
      };
    }
  };
})();
