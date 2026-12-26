/* Data loader.
   Content ships as plain <script> packs (window.HSE_*) instead of fetch(), so
   the site also works when index.html is opened straight from a folder with no
   server. Packs are loaded on demand and cached. */
(function () {
  'use strict';

  var loaded = {};
  var pending = {};

  function loadScript(src) {
    if (loaded[src]) return Promise.resolve();
    if (pending[src]) return pending[src];
    pending[src] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { loaded[src] = true; resolve(); };
      s.onerror = function () { reject(new Error('failed: ' + src)); };
      document.head.appendChild(s);
    });
    return pending[src];
  }

  var Data = {
    site: function () { return window.HSE_SITE || {}; },
    index: function () { return window.HSE_BOOK_INDEX || { parts: [] }; },

    chapter: function (id) {
      if (window.HSE_PAGES && window.HSE_PAGES[id]) return Promise.resolve(window.HSE_PAGES[id]);
      return loadScript('data/book/' + id + '.js').then(function () {
        return (window.HSE_PAGES || {})[id] || null;
      });
    },

    quizzes: function () {
      if (window.HSE_QUIZZES) return Promise.resolve(window.HSE_QUIZZES);
      return loadScript('data/quiz/index.js').then(function () { return window.HSE_QUIZZES || { quizzes: [] }; });
    },
    quiz: function (id) {
      if (window.HSE_QUIZ && window.HSE_QUIZ[id]) return Promise.resolve(window.HSE_QUIZ[id]);
      return loadScript('data/quiz/' + id + '.js').then(function () {
        return (window.HSE_QUIZ || {})[id] || null;
      });
    },

    plan: function () {
      if (window.HSE_PLAN) return Promise.resolve(window.HSE_PLAN);
      return loadScript('data/plan.js').then(function () { return window.HSE_PLAN || { days: [] }; });
    },
    chunks: function () {
      if (window.HSE_CHUNKS) return Promise.resolve(window.HSE_CHUNKS);
      return loadScript('data/chunks.js').then(function () { return window.HSE_CHUNKS || { chunks: [] }; });
    },
    search: function () {
      if (window.HSE_SEARCH) return Promise.resolve(window.HSE_SEARCH);
      return loadScript('data/search.js').then(function () { return window.HSE_SEARCH || { items: [] }; });
    }
  };

  window.HSEData = Data;
})();
