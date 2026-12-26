/* Hany Speaks English — app shell, router and views. */
(function () {
  'use strict';

  var S = window.HSEStore;
  var D = window.HSEData;
  var main = document.getElementById('main');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  /* a line with no Arabic in it is an English line: give it its own direction,
     otherwise the trailing punctuation jumps to the other end of the line */
  function dirAttr(s) {
    return /[\u0600-\u06FF]/.test(String(s || '')) ? '' : ' dir="ltr"';
  }
  /* Inside a block that mixes Arabic with English, every Latin run is isolated
     with <bdi dir="ltr"> so a question mark or full stop inside the English
     stays with its own phrase, wherever the line breaks. Pure strings are
     escaped exactly as before. */
  function latinChunk(s) {
    if (!/[A-Za-z0-9]/.test(s)) return esc(s);
    var lead = (s.match(/^[\s:;.،؛؟—–\-«\"'()]*/) || [''])[0];
    var trail = (s.match(/\s*$/) || [''])[0];
    var core = s.slice(lead.length, s.length - trail.length);
    return esc(lead) + '<bdi dir="ltr">' + esc(core) + '</bdi>' + esc(trail);
  }
  function escMix(s) {
    var t = String(s == null ? '' : s);
    if (!/[\u0600-\u06FF]/.test(t)) return esc(t);
    var out = '', idx = 0, m;
    var re = /[\u0600-\u06FF]+/g;
    while ((m = re.exec(t))) {
      out += latinChunk(t.slice(idx, m.index)) + esc(m[0]);
      idx = m.index + m[0].length;
    }
    return out + latinChunk(t.slice(idx));
  }
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function scrollTop() { window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' }); }

  function setNav(name) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('data-nav') === name);
    });
  }

  function readingBar() {
    var bar = document.getElementById('readbar');
    var fill = bar.firstElementChild;
    if (!document.body.classList.contains('in-reader')) { bar.hidden = true; return; }
    bar.hidden = false;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 100;
    fill.style.width = pct + '%';
    return pct;
  }

  /* ---------------- home ---------------- */
  function viewHome() {
    var idx = D.index();
    var site = D.site();
    var st = S.all();
    var done = S.doneCount();
    var total = idx.parts.reduce(function (n, p) { return n + p.chapters.length; }, 0);
    var qs = S.quizStats();
    var last = st.meta.lastChapter ? findChapter(st.meta.lastChapter) : null;

    setNav('home');
    document.body.classList.remove('in-reader');

    var cards = [
      { href: '#/book', ico: 'ico-book', t: 'الكتاب كامل', p: '٢٥٧ صفحة، مقسومة على أجزاء وقوالب — تقراها على الموقع زي كتاب، بتقدم محفوظ.', meta: [total + ' فصل'] },
      { href: '#/plan', ico: 'ico-cal', t: '٣٠ يوم وتتكلم إنجليزي', p: '٢٥ كلمة و٦ شانك كل يوم، خطة يوم بيوم مع تشيك ليست بتتحفظ.', meta: ['٣٠ يوم'] },
      { href: '#/quiz', ico: 'ico-check', t: 'الاختبارات', p: 'اختبار لكل قالب من قوالب الكتاب: اختيار، إكمال، وترجمة — بتصحيح وشرح فوري.', meta: [qs.taken + ' اتعمل'] },
      { href: '#/chunks', ico: 'ico-cards', t: '١٠٠ شانك', p: 'جمل جاهزة تتقال زي ما هي، مقسومة حسب الموقف، ومعاها مثال لكل واحدة.', meta: ['١٠٠ شانك'] }
    ];

    main.innerHTML = '';
    main.appendChild(el(
      '<section class="hero">' +
        '<div class="hero-grid">' +
          '<div class="hero-copy">' +

            '<div class="lockup"><span class="l1">Hany</span><span class="l2">Speaks</span><span class="l3">English</span></div>' +
            '<h1 class="ar">' + esc(site.headline || 'اللي ناقصك مش كلمات. اللي ناقصك تكوين الجملة.') + '</h1>' +
            '<p class="lead">' + esc(site.lead || '') + '</p>' +
            '<div class="hero-cta">' +
              '<a class="btn btn-gold" href="#/book">ابدأ من الكتاب</a>' +
              '<a class="btn btn-ghost" href="#/plan">خطة الـ٣٠ يوم</a>' +
            '</div>' +
          '</div>' +
          '<div class="hero-art">' +
            '<figure class="hero-photo"><img src="assets/img/cover.jpg" alt="محمد هاني — Hany Speaks English" fetchpriority="high" decoding="async"></figure>' +
          '</div>' +
        '</div>' +
        '<div class="stats">' +
          '<div class="stat"><b>٢٥٧</b><span>صفحة في الكتاب</span></div>' +
          '<div class="stat"><b>٣٦</b><span>قالب جملة</span></div>' +
          '<div class="stat"><b>١٠٠</b><span>شانك جاهزة</span></div>' +
          '<div class="stat"><b>٧٥٠</b><span>كلمة في ٣٠ يوم</span></div>' +
        '</div>' +
      '</section>'
    ));

    if (last) {
      main.appendChild(el(
        '<a class="continue" href="#/book/' + esc(last.ch.id) + '">' +
          '<div class="cc-txt"><div class="cc-k">كمّل من حيث وقفت</div>' +
          '<div class="cc-t">' + esc(last.ch.title) + '</div>' +
          '<div class="cc-s">' + esc(last.part.title) + ' · ' + ar(S.getReading(last.ch.id) ? S.getReading(last.ch.id).pct : 0) + '٪</div></div>' +
          '<span class="btn btn-sm btn-ghost">افتح</span>' +
        '</a>'
      ));
    }

    var sec = el('<section class="sec"><div class="sec-head"><h2>أقسام الموقع</h2></div><div class="cards"></div></section>');
    var grid = sec.querySelector('.cards');
    cards.forEach(function (c) {
      grid.appendChild(el(
        '<a class="card" href="' + c.href + '">' +
          '<div class="card-ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><use href="#' + c.ico + '"/></svg></div>' +
          '<h3>' + esc(c.t) + '</h3><p>' + esc(c.p) + '</p>' +
          '<div class="meta">' + c.meta.map(function (m) { return '<i>' + esc(m) + '</i>'; }).join('') + '</div>' +
        '</a>'
      ));
    });
    main.appendChild(sec);

    var prog = el(
      '<section class="sec"><div class="sec-head"><h2>تقدمك</h2><a href="#/book">الكتاب كله</a></div>' +
      '<div class="cards three">' +
        '<div class="card"><h3>' + ar(done) + ' / ' + ar(total) + '</h3><p>فصل خلصته من الكتاب</p></div>' +
        '<div class="card"><h3>' + ar(qs.passed) + ' / ' + ar(qs.taken || 0) + '</h3><p>اختبار عدّيته</p></div>' +
        '<div class="card"><h3>' + ar(S.chunksLearned()) + '</h3><p>شانك حفظتها</p></div>' +
      '</div></section>'
    );
    main.appendChild(prog);
  }

  function findChapter(id) {
    var idx = D.index();
    for (var i = 0; i < idx.parts.length; i++) {
      var p = idx.parts[i];
      for (var j = 0; j < p.chapters.length; j++) {
        if (p.chapters[j].id === id) return { part: p, ch: p.chapters[j], pi: i, ci: j };
      }
    }
    return null;
  }

  /* ---------------- book index ---------------- */
  function viewBook() {
    var idx = D.index();
    setNav('book');
    document.body.classList.remove('in-reader');
    main.innerHTML = '';
    main.appendChild(el(
      '<section class="sec" style="margin-top:26px">' +
        '<div class="sec-head"><h2>الكتاب <em>كامل</em></h2></div>' +
        '<p class="sec-sub">كل صفحة من الـ٢٥٧ صفحة موجودة هنا كنص حقيقي — بتقراها، بتعمل بحث جواها، وبتتقدم بيتحفظ على جهازك.</p>' +
      '</section>'
    ));

    var list = el('<div></div>');
    idx.parts.forEach(function (p, i) {
      var doneN = p.chapters.filter(function (c) { return S.isDone(c.id); }).length;
      var d = el(
        '<details class="part"' + (i === 0 ? ' open' : '') + '>' +
          '<summary><span class="p-num">' + ar(i + 1) + '</span>' +
            '<span class="p-t"><b>' + esc(p.title) + '</b><span>' + esc(p.subtitle || '') + ' · ' + ar(p.chapters.length) + ' فصل' + (doneN ? ' · خلصت ' + ar(doneN) : '') + '</span></span>' +
            '<span class="chev"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 6 6 6-6 6"/></svg></span>' +
          '</summary><div class="part-body"></div></details>'
      );
      var body = d.querySelector('.part-body');
      p.chapters.forEach(function (c) {
        var done = S.isDone(c.id);
        var r = S.getReading(c.id);
        var row = el(
          '<button class="chap-row' + (done ? ' done' : '') + '" data-ch="' + esc(c.id) + '">' +
            '<span class="ci">' + (done ? '✓' : '') + '</span>' +
            '<span class="ct"><b>' + esc(c.title) + '</b>' +
              (r && !done ? '<span class="cm"> · وقفت عند ' + ar(r.pct) + '٪</span>' : '') +
              (c.minutes ? '<span class="cm"> · ' + ar(c.minutes) + ' دقايق</span>' : '') +
            '</span>' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m15 6-6 6 6 6"/></svg>' +
          '</button>'
        );
        body.appendChild(row);
      });
      list.appendChild(d);
    });
    main.appendChild(list);
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ch]');
      if (b) location.hash = '#/book/' + b.getAttribute('data-ch');
    }, { once: true });
  }

  /* ---------------- reader ---------------- */
  function renderBlocks(blocks) {
    var out = document.createElement('div');
    out.className = 'blocks';
    (blocks || []).forEach(function (b) {
      var node = null;
      if (b.t === 'pairs') {
        node = el('<div class="pairs"></div>');
        b.items.forEach(function (it) {
          node.appendChild(el(
            '<div class="pair">' +
              (it.n ? '<span class="pn">' + esc(it.n) + '</span>' : '<span></span>') +
              '<span class="pt"><span class="pen">' + escMix(it.en) + '</span><span class="par">' + escMix(it.ar) + '</span></span>' +
            '</div>'
          ));
        });
      } else if (b.t === 'dialogue') {
        node = el('<div class="dialog"></div>');
        b.items.forEach(function (it) {
          node.appendChild(el(
            '<div class="dline ' + (it.who === 'B' ? 'b' : 'a') + '">' +
              '<span class="who">' + escMix(it.who) + '</span>' +
              '<div><div class="den">' + escMix(it.en) + '</div>' + (it.ar ? '<div class="dar">' + escMix(it.ar) + '</div>' : '') + '</div>' +
            '</div>'
          ));
        });
      } else if (b.t === 'list') {
        node = el('<ul class="list"></ul>');
        b.items.forEach(function (it) {
          node.appendChild(el('<li><span class="n">' + escMix(it.n) + '</span><span' + dirAttr(it.text) + '>' + escMix(it.text) + '</span></li>'));
        });
      } else if (b.t === 'row') {
        node = el('<div class="row-t"></div>');
        b.cells.forEach(function (c) {
          node.appendChild(el('<span class="cell ' + (c.kind === 'en' ? 'en' : '') + '"' + dirAttr(c.text) + '>' + escMix(c.text) + '</span>'));
        });
      } else if (b.t === 'h1') {
        node = el('<div class="blk"><div class="formula">' + escMix(b.v) + '</div></div>');
      } else if (b.t === 'h2') {
        node = el('<div class="blk"><h2' + dirAttr(b.v) + '>' + escMix(b.v) + '</h2></div>');
      } else if (b.t === 'h3') {
        node = el('<div class="blk"><h3' + dirAttr(b.v) + '>' + escMix(b.v) + '</h3></div>');
      } else if (b.t === 'note') {
        node = el('<div class="blk"><div class="note"' + dirAttr(b.v) + '>' + escMix(b.v) + '</div></div>');
      } else if (b.t === 'drill') {
        node = el('<div class="blk"><div class="drill" dir="ltr">' + escMix(b.v) + '</div></div>');
      } else if (b.t === 'en') {
        node = el('<div class="blk"><div class="en" dir="ltr">' + escMix(b.v) + '</div></div>');
      } else {
        node = el('<div class="blk"><p' + dirAttr(b.v) + '>' + escMix(b.v) + '</p></div>');
      }
      if (node) out.appendChild(node);
    });
    return out;
  }

  function viewChapter(id) {
    document.body.classList.add('in-reader');
    setNav('book');
    main.innerHTML = '<div class="loading"><span class="spinner"></span><span>بيحمّل الفصل…</span></div>';

    D.chapter(id).then(function (ch) {
      if (!ch) { main.innerHTML = '<div class="empty">الفصل ده مش موجود.</div>'; return; }
      var loc = findChapter(id);
      var idx = D.index();
      var flat = [];
      idx.parts.forEach(function (p) { p.chapters.forEach(function (c) { flat.push({ part: p, ch: c }); }); });
      var pos = flat.findIndex(function (f) { return f.ch.id === id; });
      var prev = pos > 0 ? flat[pos - 1] : null;
      var next = pos >= 0 && pos < flat.length - 1 ? flat[pos + 1] : null;

      main.innerHTML = '';
      var art = el(
        '<article class="reader narrow">' +
          '<div class="crumbs">' +
            '<a href="#/book">الكتاب</a><span>/</span>' +
            (loc ? '<span>' + esc(loc.part.title) + '</span><span>/</span>' : '') +
            '<span>' + esc(ch.title) + '</span>' +
          '</div>' +
          '<header class="reader-head"><h1>' + esc(ch.title) + '</h1>' +
            '<div class="rh-sub">' +
              (loc ? '<i>' + esc(loc.part.title) + '</i>' : '') +
              (ch.pages ? '<i>· صفحة ' + esc(ch.pages) + '</i>' : '') +
              (ch.minutes ? '<i>· ' + ar(ch.minutes) + ' دقايق</i>' : '') +
            '</div>' +
          '</header>' +
          '<div class="body"></div>' +
        '</article>'
      );
      art.querySelector('.body').appendChild(renderBlocks(ch.blocks));

      var doneBtn = el('<button class="btn btn-ghost done-btn' + (S.isDone(id) ? ' on' : '') + '">' +
        (S.isDone(id) ? '✓ خلصت الفصل ده' : 'علّمه كمقروء') + '</button>');
      doneBtn.addEventListener('click', function () {
        var on = !S.isDone(id);
        S.markDone(id, on);
        doneBtn.classList.toggle('on', on);
        doneBtn.textContent = on ? '✓ خلصت الفصل ده' : 'علّمه كمقروء';
        toast(on ? 'تمام، اتحفظ' : 'شلنا العلامة');
      });
      art.querySelector('.body').appendChild(doneBtn);

      var nav = el('<div class="reader-nav"></div>');
      if (prev) nav.appendChild(el('<a class="btn btn-ghost" href="#/book/' + esc(prev.ch.id) + '">→ ' + esc(prev.ch.title) + '</a>'));
      if (next) nav.appendChild(el('<a class="btn btn-gold" href="#/book/' + esc(next.ch.id) + '">' + esc(next.ch.title) + ' ←</a>'));
      art.querySelector('.body').appendChild(nav);

      main.appendChild(art);
      scrollTop();

      var r = S.getReading(id);
      if (r && r.pct > 3 && r.pct < 96) {
        var h = document.documentElement.scrollHeight;
        window.scrollTo({ top: (r.pct / 100) * (h - window.innerHeight) });
        toast('رجّعتك لمكان وقوفك');
      }
      saveProgressThrottled(id);
    }).catch(function (e) {
      main.innerHTML = '<div class="empty">مش عارف أحمّل الفصل. جرّب تحدّث الصفحة.</div>';
    });
  }

  var progTimer = null;
  function saveProgressThrottled(id) {
    window.addEventListener('scroll', function onScroll() {
      if (!document.body.classList.contains('in-reader')) return;
      clearTimeout(progTimer);
      progTimer = setTimeout(function () {
        var pct = readingBar();
        if (typeof pct === 'number') S.setReading(id, pct);
      }, 400);
    }, { passive: true });
  }

  /* ---------------- quizzes ---------------- */
  function viewQuizList() {
    setNav('quiz');
    document.body.classList.remove('in-reader');
    main.innerHTML = '<div class="loading"><span class="spinner"></span><span>بيحمّل الاختبارات…</span></div>';
    D.quizzes().then(function (pack) {
      main.innerHTML = '';
      main.appendChild(el(
        '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>الاختبارات</h2></div>' +
        '<p class="sec-sub">كل اختبار مبني على محتوى القالب نفسه. تصحيح فوري، وشرح لكل إجابة، وتقدر تعيده.</p></section>'
      ));
      var grid = el('<div class="cards"></div>');
      pack.quizzes.forEach(function (q) {
        var rec = S.getQuiz(q.id);
        var best = rec ? Math.round((rec.best / rec.total) * 100) : null;
        grid.appendChild(el(
          '<a class="card" href="#/quiz/' + esc(q.id) + '">' +
            '<h3>' + esc(q.title) + '</h3>' +
            '<p>' + esc(q.subtitle || '') + '</p>' +
            '<div class="meta"><i>' + ar(q.count) + ' سؤال</i>' +
            (best !== null ? '<i style="color:var(--gold)">أفضل نتيجة ' + ar(best) + '٪</i>' : '<i>لسه ما اتعملش</i>') +
            '</div>' +
          '</a>'
        ));
      });
      main.appendChild(grid);
    });
  }

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[.,!?;:،؛؟]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function viewQuiz(id) {
    setNav('quiz');
    document.body.classList.remove('in-reader');
    main.innerHTML = '<div class="loading"><span class="spinner"></span><span>بيحمّل…</span></div>';
    D.quiz(id).then(function (quiz) {
      if (!quiz) { main.innerHTML = '<div class="empty">الاختبار ده مش موجود.</div>'; return; }
      var qi = 0, score = 0, answered = false;
      var wrong = [];

      function render() {
        var q = quiz.questions[qi];
        main.innerHTML = '';
        var wrap = el(
          '<section class="reader narrow" style="padding-top:26px">' +
            '<div class="crumbs"><a href="#/quiz">الاختبارات</a><span>/</span><span>' + esc(quiz.title) + '</span></div>' +
            '<div class="quiz-head"><h1 style="font-size:22px">' + esc(quiz.title) + '</h1></div>' +
            '<div class="qbar"><i style="width:' + ((qi / quiz.questions.length) * 100) + '%"></i></div>' +
            '<div class="q"></div>' +
          '</section>'
        );
        var box = wrap.querySelector('.q');
        box.appendChild(el('<div class="q-tag">سؤال ' + ar(qi + 1) + ' من ' + ar(quiz.questions.length) + ' · ' + esc(q.kindLabel || '') + '</div>'));
        box.appendChild(el('<div class="q-text">' + q.prompt + '</div>'));

        var opts = null, input = null;
        if (q.type === 'mcq') {
          opts = el('<div class="opts"></div>');
          q.options.forEach(function (o, k) {
            var b = el('<button class="opt" data-k="' + k + '"><span class="k">' + 'ABCD'[k] + '</span><span class="' + (o.en ? 'en' : '') + '">' + esc(o.text || o) + '</span></button>');
            b.addEventListener('click', function () {
              if (answered) return;
              answered = true;
              var correct = k === q.answer;
              b.classList.add(correct ? 'ok' : 'bad');
              if (!correct) {
                box.querySelectorAll('.opt')[q.answer].classList.add('ok');
                wrong.push(q);
              } else score++;
              finishQuestion();
            });
            opts.appendChild(b);
          });
          box.appendChild(opts);
        } else {
          input = el('<input type="text" placeholder="' + esc(q.placeholder || 'اكتب بالإنجليزي…') + '" autocomplete="off" autocapitalize="off" spellcheck="false">');
          box.appendChild(input);
          var check = el('<div class="q-actions"><button class="btn btn-gold">صحّح</button></div>');
          check.querySelector('button').addEventListener('click', function () {
            if (answered) return;
            answered = true;
            var ok = (q.accept || [q.answer]).some(function (a) { return norm(a) === norm(input.value); });
            input.style.borderColor = ok ? 'rgba(52,201,138,.6)' : 'rgba(239,107,94,.6)';
            if (ok) score++; else wrong.push(q);
            finishQuestion();
          });
          input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check.querySelector('button').click(); });
          box.appendChild(check);
        }

        function finishQuestion() {
          box.appendChild(el('<div class="explain"><b>الشرح:</b> ' + (q.explain || '') + (q.model ? '<div style="margin-top:8px" class="en">' + escMix(q.model) + '</div>' : '') + '</div>'));
          var last = qi === quiz.questions.length - 1;
          var act = el('<div class="q-actions"><button class="btn btn-gold">' + (last ? 'شوف النتيجة' : 'السؤال اللي بعده') + '</button></div>');
          act.querySelector('button').addEventListener('click', function () {
            if (last) return showScore();
            qi++; answered = false; render();
          });
          box.appendChild(act);
          act.querySelector('button').focus();
        }
        main.appendChild(wrap);
        scrollTop();
      }

      function showScore() {
        var rec = S.saveQuiz(id, score, quiz.questions.length);
        var pct = Math.round((score / quiz.questions.length) * 100);
        main.innerHTML = '';
        main.appendChild(el(
          '<section class="reader narrow" style="padding-top:30px">' +
            '<div class="score-card">' +
              '<div class="score-big">' + ar(pct) + '٪</div>' +
              '<p style="color:var(--silver-2);margin:10px 0 4px">' + ar(score) + ' صح من ' + ar(quiz.questions.length) + '</p>' +
              '<p style="color:var(--muted);font-size:14px">أفضل نتيجة ليك: ' + ar(Math.round((rec.best / rec.total) * 100)) + '٪ · عدد المحاولات: ' + ar(rec.attempts) + '</p>' +
            '</div>' +
            '<div class="q-actions" style="margin-top:18px">' +
              '<button class="btn btn-gold" id="again">جرّب تاني</button>' +
              '<a class="btn btn-ghost" href="#/quiz">الاختبارات التانية</a>' +
            '</div>' +
          '</section>'
        ));
        document.getElementById('again').addEventListener('click', function () {
          qi = 0; score = 0; answered = false; wrong = []; render();
        });
        scrollTop();
      }

      render();
    });
  }

  /* ---------------- 30-day plan ---------------- */
  function viewPlan() {
    setNav('plan');
    document.body.classList.remove('in-reader');
    main.innerHTML = '<div class="loading"><span class="spinner"></span><span>بيحمّل الخطة…</span></div>';
    D.plan().then(function (plan) {
      var days = plan.days || [];
      var prog = S.planProgress(days.length);
      var pct = days.length ? Math.round((prog.days / days.length) * 100) : 0;
      var current = Math.min(days.length, prog.days + 1);

      main.innerHTML = '';
      main.appendChild(el(
        '<section class="sec" style="margin-top:26px">' +
          '<div class="sec-head"><h2>٣٠ يوم <em>وتتكلم إنجليزي</em></h2></div>' +
          '<p class="sec-sub">' + esc(plan.intro || '') + '</p>' +
          '<div class="plan-top">' +
            '<div class="ring" style="--p:' + pct + '"><span>' + ar(pct) + '٪</span></div>' +
            '<div><div style="font-family:var(--ar-display);font-size:18px">يوم ' + ar(current) + ' من ' + ar(days.length) + '</div>' +
            '<div style="color:var(--muted);font-size:14px">' + ar(prog.days) + ' يوم بدأته · ' + ar(prog.tasks) + ' مهمة خلصتها</div></div>' +
          '</div>' +
          '<div class="days"></div>' +
        '</section>'
      ));

      var grid = main.querySelector('.days');
      days.forEach(function (d) {
        var rec = S.getDay(d.day);
        var done = rec.tasks.length >= (d.tasks || []).length && (d.tasks || []).length > 0;
        var b = el('<button class="day' + (done ? ' done' : '') + (d.day === current && !done ? ' now' : '') + '" data-day="' + d.day + '" aria-label="يوم ' + d.day + '">' + ar(d.day) + '<small>' + (done ? 'خلص' : 'يوم') + '</small></button>');
        grid.appendChild(b);
      });

      var panel = el('<div id="dayPanel"></div>');
      main.appendChild(panel);

      function openDay(n, scroll) {
        var d = days[n - 1];
        var rec = S.getDay(n);
        panel.innerHTML = '';
        var box = el(
          '<div class="day-panel">' +
            '<div class="day-head"><h3>اليوم ' + ar(d.day) + ' من ٣٠</h3>' +
              '<p>' + escMix(d.subtitle || '') + '</p></div>' +
            '<div class="day-body"></div>' +
          '</div>'
        );
        var body = box.querySelector('.day-body');
        (d.tasks || []).forEach(function (t, i) {
          var on = rec.tasks.indexOf(i) >= 0;
          var row = el(
            '<div class="task' + (on ? ' on' : '') + '">' +
              '<span class="box">✓</span>' +
              '<span class="tx"><b>' + (t.en ? '<span class="en">' + escMix(t.en) + '</span>' : escMix(t.title)) + '</b>' +
              (t.detail ? '<span>' + escMix(t.detail) + '</span>' : '') + '</span>' +
            '</div>'
          );
          row.addEventListener('click', function () {
            var r2 = S.toggleTask(n, i);
            row.classList.toggle('on', r2.tasks.indexOf(i) >= 0);
            var dd = box.querySelector('.day-head');
            toast(r2.tasks.length === (d.tasks || []).length ? 'اليوم ده خلص كله' : 'اتحفظ');
          });
          body.appendChild(row);
        });
        if ((d.words || []).length) {
          var wl = el('<div style="margin-top:18px"><h3 style="font-family:var(--ar-display);font-size:16px;color:var(--gold);margin-bottom:10px">كلمات النهاردة — ' + ar(d.words.length) + '</h3><div class="rows"></div></div>');
          var rows = wl.querySelector('.rows');
          d.words.forEach(function (w) {
            rows.appendChild(el('<div class="row-t"><span class="cell en">' + escMix(w.en) + '</span><span class="cell">' + escMix(w.ar) + '</span>' +
              (w.example ? '<span class="cell ex">' + escMix(w.example) + '</span>' : '') + '</div>'));
          });
          body.appendChild(wl);
        }
        if ((d.chunks || []).length) {
          var cl = el('<div style="margin-top:20px"><h3 style="font-family:var(--ar-display);font-size:16px;color:var(--gold);margin-bottom:10px">شانك النهاردة — ' + ar(d.chunks.length) + '</h3><div class="chunk-grid"></div></div>');
          var cg = cl.querySelector('.chunk-grid');
          d.chunks.forEach(function (c) {
            cg.appendChild(el('<div class="chunk"><div class="cen">' + escMix(c.en) + '</div><div class="car">' + escMix(c.ar) + '</div>' +
              (c.example ? '<div class="cex">' + escMix(c.example) + '</div>' : '') + '</div>'));
          });
          body.appendChild(cl);
        }
        if (d.note) body.appendChild(el('<div class="note" style="margin-top:14px">' + escMix(d.note) + '</div>'));
        panel.appendChild(box);
        if (scroll) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      grid.addEventListener('click', function (e) {
        var b = e.target.closest('[data-day]');
        if (b) openDay(parseInt(b.getAttribute('data-day'), 10), true);
      });
      openDay(current, false);
    });
  }

  /* ---------------- chunks ---------------- */
  function viewChunks() {
    setNav('chunks');
    document.body.classList.remove('in-reader');
    main.innerHTML = '<div class="loading"><span class="spinner"></span><span>بيحمّل الشانك…</span></div>';
    D.chunks().then(function (pack) {
      var chunks = pack.chunks || [];
      var tags = ['الكل'].concat(Array.from(new Set(chunks.map(function (c) { return c.tag; }))).filter(Boolean));
      var active = 'الكل';

      main.innerHTML = '';
      main.appendChild(el(
        '<section class="sec" style="margin-top:26px">' +
          '<div class="sec-head"><h2>١٠٠ <em>شانك</em></h2></div>' +
          '<p class="sec-sub">جملة كاملة قصيرة بتتقال زي ما هي. اقرا المثال بصوت عالي، وبعدين قولها في موقف من حياتك.</p>' +
          '<div class="filters"></div><div class="chunk-grid"></div>' +
        '</section>'
      ));
      var filters = main.querySelector('.filters');
      var grid = main.querySelector('.chunk-grid');

      function draw() {
        grid.innerHTML = '';
        chunks.filter(function (c) { return active === 'الكل' || c.tag === active; }).forEach(function (c) {
          var learned = S.isChunkLearned(c.id);
          var card = el(
            '<div class="chunk">' +
              '<div class="cen">' + escMix(c.en) + '</div>' +
              '<div class="car">' + escMix(c.ar) + '</div>' +
              (c.example ? '<div class="cex">' + escMix(c.example) + '</div>' : '') +
              '<div class="foot"><span class="tag">' + esc(c.tag || '') + '</span>' +
                '<button class="btn btn-sm ' + (learned ? 'btn-ghost' : 'btn-ghost') + '" data-learn="' + esc(c.id) + '">' + (learned ? '✓ محفوظة' : 'حفظتها') + '</button>' +
              '</div>' +
            '</div>'
          );
          grid.appendChild(card);
        });
      }
      tags.forEach(function (t) {
        var b = el('<button class="chip' + (t === active ? ' on' : '') + '">' + esc(t) + '</button>');
        b.addEventListener('click', function () {
          active = t;
          filters.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          draw();
        });
        filters.appendChild(b);
      });
      grid.addEventListener('click', function (e) {
        var b = e.target.closest('[data-learn]');
        if (!b) return;
        var id = b.getAttribute('data-learn');
        var on = !S.isChunkLearned(id);
        S.learnChunk(id, on);
        b.textContent = on ? '✓ محفوظة' : 'حفظتها';
      });
      draw();
    });
  }

  /* ---------------- about ---------------- */
  function viewAbout() {
    setNav('about');
    document.body.classList.remove('in-reader');
    var site = D.site();
    var a = site.about || {};
    main.innerHTML = '';
    main.appendChild(el(
      '<section class="about-hero">' +
        '<div class="about-photo"><img src="assets/img/cover.jpg" alt="محمد هاني" loading="lazy"></div>' +
        '<div class="about-txt">' +
          '<h1>' + esc(a.name || 'محمد هاني') + '</h1>' +
          '<p style="color:var(--gold);margin-top:-6px">' + esc(a.role || '') + '</p>' +
          (a.paragraphs || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          (a.quote ? '<div class="quote"><span class="en">' + esc(a.quote.en) + '</span>' + esc(a.quote.ar) + '</div>' : '') +
          '<div class="hero-cta" style="margin-top:18px">' +
            '<a class="btn btn-gold" href="#/book">اقرا الكتاب</a>' +
            '<a class="btn btn-ghost" href="#/plan">ابدأ خطة الـ٣٠ يوم</a>' +
          '</div>' +
        '</div>' +
      '</section>'
    ));
  }

  /* ---------------- search ---------------- */
  var searchOpen = false;
  function openSearch() {
    var sheet = document.getElementById('searchSheet');
    sheet.hidden = false;
    searchOpen = true;
    var input = document.getElementById('searchInput');
    input.value = '';
    input.focus();
    document.getElementById('searchResults').innerHTML = '<p class="hint">اكتب كلمة وانتظر…</p>';
    D.search().then(function (pack) {
      input.addEventListener('input', function () { runSearch(pack, input.value); });
      runSearch(pack, input.value);
    });
  }
  function closeSearch() {
    document.getElementById('searchSheet').hidden = true;
    searchOpen = false;
  }
  function runSearch(pack, q) {
    var box = document.getElementById('searchResults');
    q = (q || '').trim();
    if (q.length < 2) { box.innerHTML = '<p class="hint">اكتب حرفين على الأقل.</p>'; return; }
    var needle = q.toLowerCase();
    var hits = [];
    (pack.items || []).forEach(function (it) {
      var i = it.text.toLowerCase().indexOf(needle);
      if (i >= 0) hits.push({ it: it, i: i });
    });
    if (!hits.length) { box.innerHTML = '<p class="hint">مفيش نتائج لـ«' + esc(q) + '».</p>'; return; }
    box.innerHTML = '';
    hits.slice(0, 40).forEach(function (h) {
      var t = h.it.text;
      var start = Math.max(0, h.i - 50), end = Math.min(t.length, h.i + 90);
      var snip = (start > 0 ? '…' : '') + esc(t.slice(start, h.i)) + '<mark>' + esc(t.slice(h.i, h.i + q.length)) + '</mark>' + esc(t.slice(h.i + q.length, end)) + (end < t.length ? '…' : '');
      var b = el('<button class="res"><div class="rt">' + snip + '</div><div class="rm">' + esc(h.it.chapter) + '</div></button>');
      b.addEventListener('click', function () {
        closeSearch();
        location.hash = '#/book/' + h.it.id;
      });
      box.appendChild(b);
    });
  }

  /* ---------------- router ---------------- */
  function route() {
    var h = location.hash.replace(/^#/, '') || '/';
    var parts = h.split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (!parts.length) return viewHome();
    switch (parts[0]) {
      case 'book':
        if (parts[1]) return viewChapter(parts[1]);
        return viewBook();
      case 'quiz':
        if (parts[1]) return viewQuiz(parts[1]);
        return viewQuizList();
      case 'plan': return viewPlan();
      case 'chunks': return viewChunks();
      case 'about': return viewAbout();
      default: return viewHome();
    }
  }

  /* ---------------- wiring ---------------- */
  document.getElementById('searchBtn').addEventListener('click', openSearch);
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  document.getElementById('searchSheet').addEventListener('click', function (e) {
    if (e.target.id === 'searchSheet') closeSearch();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && searchOpen) closeSearch();
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openSearch(); }
  });

  document.getElementById('clearProgress').addEventListener('click', function () {
    if (!confirm('هتمسح كل تقدمك على الجهاز ده: الفصول المقروءة، نتايج الاختبارات، وخطة الـ٣٠ يوم. متأكد؟')) return;
    S.clearAll();
    toast('اتمسح كله');
    route();
  });

  S.onChange(function (type) {
    var st = document.getElementById('saveState');
    if (!st) return;
    if (type === 'save') {
      st.textContent = 'محفوظ على الجهاز ده · ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    }
  });

  window.addEventListener('scroll', readingBar, { passive: true });
  window.addEventListener('hashchange', route);
  route();
})();
