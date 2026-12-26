/* Storage layer — the only place that touches localStorage.
   Records are shaped like rows a server would hold, so swapping this file for
   a Supabase-backed one later is a drop-in change:
     { id, value, updated_at }
   Nothing else in the app reads or writes storage directly. */
(function () {
  'use strict';

  var KEY = 'hse.v1';
  var listeners = [];

  function nowISO() { return new Date().toISOString(); }

  function blank() {
    return {
      v: 1,
      reading: {},   // chapterId -> { id, pct, at }
      done: {},      // chapterId -> { id, at }
      quizzes: {},   // quizId    -> { id, best, total, attempts, at }
      plan: {},      // day       -> { id, tasks: [idx], at }
      chunks: {},    // chunkId   -> { id, at }
      meta: { lastChapter: null, lastPart: null, startedAt: nowISO() }
    };
  }

  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      var parsed = JSON.parse(raw);
      var base = blank();
      for (var k in base) if (!(k in parsed)) parsed[k] = base[k];
      return parsed;
    } catch (e) {
      return blank();
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      emit('save', { ok: true });
    } catch (e) {
      emit('save', { ok: false });
    }
  }

  function emit(type, detail) {
    listeners.forEach(function (fn) { try { fn(type, detail); } catch (e) {} });
  }

  var store = {
    onChange: function (fn) { listeners.push(fn); },

    all: function () { return state; },

    /* reading position, 0..100 */
    setReading: function (chapterId, pct) {
      state.reading[chapterId] = { id: chapterId, pct: Math.round(pct), at: nowISO() };
      state.meta.lastChapter = chapterId;
      save();
    },
    getReading: function (chapterId) {
      return state.reading[chapterId] || null;
    },

    markDone: function (chapterId, on) {
      if (on === false) delete state.done[chapterId];
      else state.done[chapterId] = { id: chapterId, at: nowISO() };
      save();
    },
    isDone: function (chapterId) { return !!state.done[chapterId]; },
    doneCount: function () { return Object.keys(state.done).length; },

    saveQuiz: function (quizId, score, total) {
      var prev = state.quizzes[quizId];
      var best = prev ? Math.max(prev.best, score) : score;
      state.quizzes[quizId] = {
        id: quizId, best: best, total: total,
        attempts: (prev ? prev.attempts : 0) + 1, at: nowISO()
      };
      save();
      return state.quizzes[quizId];
    },
    getQuiz: function (quizId) { return state.quizzes[quizId] || null; },
    quizStats: function () {
      var ids = Object.keys(state.quizzes);
      var passed = ids.filter(function (id) {
        var q = state.quizzes[id];
        return q.total && q.best / q.total >= 0.7;
      }).length;
      return { taken: ids.length, passed: passed };
    },

    toggleTask: function (day, idx) {
      var rec = state.plan[day] || { id: day, tasks: [], at: null };
      var pos = rec.tasks.indexOf(idx);
      if (pos >= 0) rec.tasks.splice(pos, 1);
      else rec.tasks.push(idx);
      rec.at = nowISO();
      state.plan[day] = rec;
      save();
      return rec;
    },
    getDay: function (day) { return state.plan[day] || { id: day, tasks: [], at: null }; },
    planProgress: function (totalDays) {
      var doneDays = 0, tasks = 0;
      for (var d = 1; d <= totalDays; d++) {
        var rec = state.plan[d];
        if (!rec) continue;
        tasks += rec.tasks.length;
        if (rec.tasks.length) doneDays++;
      }
      return { days: doneDays, tasks: tasks };
    },

    learnChunk: function (chunkId, on) {
      if (on === false) delete state.chunks[chunkId];
      else state.chunks[chunkId] = { id: chunkId, at: nowISO() };
      save();
    },
    isChunkLearned: function (chunkId) { return !!state.chunks[chunkId]; },
    chunksLearned: function () { return Object.keys(state.chunks).length; },

    setLastPart: function (partId) { state.meta.lastPart = partId; save(); },

    clearAll: function () {
      state = blank();
      try { localStorage.removeItem(KEY); } catch (e) {}
      emit('clear', {});
      save();
    },

    /* rough byte size of what we keep, for the "what is saved" line */
    footprint: function () {
      try { return (localStorage.getItem(KEY) || '').length; } catch (e) { return 0; }
    }
  };

  window.HSEStore = store;
})();
