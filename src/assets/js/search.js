/* Al-Qur'an Terjemahan — pencarian di sisi browser.
   Indeks (assets/data/search-index.js) dimuat lewat <script> agar juga
   berfungsi saat situs dibuka langsung dari file (file://). */
(function () {
  'use strict';

  var doc = document.documentElement;
  var ROOT = doc.getAttribute('data-root') || '';
  var form = document.querySelector('[data-search-form]');
  var input = form && form.querySelector('input[name="q"]');
  var out = document.getElementById('results');
  var status = document.getElementById('search-status');
  if (!form || !input || !out) return;

  var PAGE = 40;
  var params = new URLSearchParams(location.search);
  var state = { q: params.get('q') || '', juz: params.get('juz') || '', limit: PAGE, ltOpen: false };
  input.value = state.q;

  // ------------------------------------------------------------- normalisasi
  var DROP = /[‘’ʻʼ`'"“”]/g;
  var DROP_ONE = /[‘’ʻʼ`'"“”]/;
  function fold(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(DROP, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // Sama dengan fold(), tetapi menyimpan posisi asal tiap karakter (untuk <mark>).
  function foldMap(str) {
    var text = '', map = [], space = true;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (DROP_ONE.test(ch)) continue;
      var base = ch.charCodeAt(0) < 128 ? ch.toLowerCase() : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      for (var k = 0; k < base.length; k++) {
        var c = base[k];
        if ((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')) { text += c; map.push(i); space = false; }
        else if (!space) { text += ' '; map.push(i); space = true; }
      }
    }
    return { text: text, map: map };
  }
  // Varian ejaan transliterasi untuk nama surah (ṡ→ts, ż→dz, …).
  function digraph(s) {
    return String(s || '').replace(/ṡ/g, 'ts').replace(/Ṡ/g, 'Ts').replace(/ż/g, 'dz').replace(/Ż/g, 'Dz')
      .replace(/ṣ/g, 'sh').replace(/Ṣ/g, 'Sh').replace(/ḍ/g, 'dh').replace(/Ḍ/g, 'Dh')
      .replace(/ṭ/g, 'th').replace(/Ṭ/g, 'Th').replace(/ẓ/g, 'zh').replace(/Ẓ/g, 'Zh');
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------------------------------------------------------------- indeks
  var IDX = null;
  var verses = [];   // { s, a, juz, tr, lt, ftr, flt }
  var surahs = [];   // { n, name, translit, meaning, count, place, keys[] }
  var themes = [];   // { g, name, s, from, to, juz, f }

  function prepare(raw) {
    surahs = raw.surahs.map(function (x) {
      var keys = [x[1], x[2], digraph(x[1])].map(function (v) { return fold(v).replace(/ /g, ''); });
      // Tanpa kata sandang: "albaqarah" → "baqarah", "asysyuara" → "syuara".
      keys = keys.concat(keys.map(function (k) { return k.replace(/^(asy|al|an|ar|as|at|az|ad)(?=[a-z]{3,})/, ''); }));
      return { n: x[0], name: x[1], translit: x[2], meaning: x[3], count: x[4], place: x[5], keys: keys, fm: fold(x[3]) };
    });
    themes = raw.themes.map(function (x) { return { g: x[0], name: x[1], s: x[2], from: x[3], to: x[4], juz: x[5], f: fold(x[1]) }; });
    verses = raw.verses.map(function (x) { return { s: x[0], a: x[1], juz: x[2], tr: x[3], lt: x[4], ftr: ' ' + fold(x[3]) + ' ', flt: ' ' + fold(x[4]) + ' ' }; });
  }

  function loadIndex(cb) {
    if (window.QT_INDEX) { prepare(window.QT_INDEX); return cb(); }
    var src = document.querySelector('script[data-index]').getAttribute('data-index');
    var s = document.createElement('script');
    s.src = ROOT + src;
    s.onload = function () { prepare(window.QT_INDEX); cb(); };
    s.onerror = function () { setStatus('Indeks pencarian gagal dimuat. Muat ulang halaman ini.'); };
    document.head.appendChild(s);
  }

  // -------------------------------------------------------------- pencocokan
  function termTest(term) {
    // Kata pendek harus cocok di awal kata; kata ≥4 huruf boleh di tengah (imbuhan: ke-sabar-an).
    return term.length <= 3 ? ' ' + term : term;
  }
  function matchAll(haystack, tests) {
    for (var i = 0; i < tests.length; i++) if (haystack.indexOf(tests[i]) === -1) return false;
    return true;
  }
  function surahUrl(s, a) { return ROOT + 'surah/' + s + '.html' + (a ? '#' + s + ':' + a : ''); }
  function surahOf(n) { return surahs[n - 1]; }

  function findSurahs(fq) {
    var compact = fq.replace(/ /g, '');
    if (compact.length < 2) return [];
    var hits = [];
    surahs.forEach(function (s) {
      var score = 0;
      s.keys.forEach(function (k) {
        if (k === compact) score = Math.max(score, 3);
        else if (compact.length >= 3 && k.indexOf(compact) === 0) score = Math.max(score, 2);
        // Ejaan populer dengan vokal tambahan: "kahfi" → Al-Kahf (tetapi "sabar" ≠ Saba').
        else if (k.length >= 4 && compact.indexOf(k) === 0 && /^[aiu]$/.test(compact.slice(k.length))) score = Math.max(score, 2);
      });
      if (!score && compact.length >= 3 && (' ' + s.fm + ' ').indexOf(' ' + fq + ' ') !== -1) score = 1;
      if (score) hits.push({ s: s, score: score });
    });
    hits.sort(function (x, y) { return y.score - x.score || x.s.n - y.s.n; });
    return hits.slice(0, 6).map(function (h) { return h.s; });
  }

  function parseReference(raw) {
    var q = raw.trim().replace(/^(q\.?\s?s\.?|surah|surat)\s*/i, '');
    var m = /^(\d{1,3})\s*[:/.\s]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?$/.exec(q);
    if (m) return { s: +m[1], a: +m[2], to: m[3] ? +m[3] : null };
    m = /^juz\s*(\d{1,2})$/i.exec(q);
    if (m) return { juz: +m[1] };
    m = /^(\d{1,3})$/.exec(q);
    if (m) return { s: +m[1], a: null, bare: true };
    m = /^(.+?)\s*[:\s/]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?$/.exec(q);
    if (m) {
      var found = findSurahs(fold(m[1]));
      if (found.length) return { s: found[0].n, a: +m[2], to: m[3] ? +m[3] : null, named: true };
    }
    return null;
  }

  // ------------------------------------------------------------ tampilan hasil
  function highlight(original, fq, terms, phrase) {
    var fm = foldMap(original);
    var needles = phrase ? [fq] : terms;
    var ranges = [];
    needles.forEach(function (n) {
      var from = 0, idx;
      while ((idx = fm.text.indexOf(n, from)) !== -1) {
        var ok = n.length > 3 || idx === 0 || fm.text[idx - 1] === ' ';
        if (ok) ranges.push([fm.map[idx], fm.map[idx + n.length - 1] + 1]);
        from = idx + 1;
      }
    });
    if (!ranges.length) return { html: esc(original), first: -1 };
    ranges.sort(function (x, y) { return x[0] - y[0]; });
    var merged = [ranges[0]];
    for (var i = 1; i < ranges.length; i++) {
      var last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]); else merged.push(ranges[i]);
    }
    // Potong ayat panjang di sekitar kecocokan pertama.
    var start = 0, end = original.length, LIM = 340;
    if (original.length > LIM) {
      start = Math.max(0, merged[0][0] - 110);
      if (start > 0) { var sp = original.indexOf(' ', start); start = sp === -1 ? start : sp + 1; }
      end = Math.min(original.length, start + LIM);
      if (end < original.length) { var sp2 = original.lastIndexOf(' ', end); end = sp2 > start ? sp2 : end; }
    }
    var html = start > 0 ? '… ' : '';
    var pos = start;
    merged.forEach(function (r) {
      if (r[1] <= start || r[0] >= end) return;
      var a = Math.max(r[0], start), b = Math.min(r[1], end);
      html += esc(original.slice(pos, a)) + '<mark>' + esc(original.slice(a, b)) + '</mark>';
      pos = b;
    });
    html += esc(original.slice(pos, end)) + (end < original.length ? ' …' : '');
    return { html: html, first: merged[0][0] };
  }

  function verseItem(v, text, fq, terms, phrase, cls) {
    var s = surahOf(v.s);
    var h = highlight(text, fq, terms, phrase);
    return '<li><a href="' + surahUrl(v.s, v.a) + '">' +
      '<span class="hit__ref">QS ' + esc(s.name) + '/' + v.s + ': ' + v.a + '<span>Juz ' + v.juz + '</span></span>' +
      '<span class="hit__text' + (cls ? ' ' + cls : '') + '">' + h.html + '</span></a></li>';
  }

  function setStatus(msg) { if (status) status.innerHTML = msg; }

  function render() {
    var raw = state.q.trim();
    document.title = (raw ? '“' + raw + '” — ' : '') + 'Cari — Al-Qur\'an Terjemahan';
    if (!raw) { out.innerHTML = ''; setStatus(''); return; }
    var fq = fold(raw);
    var html = '';
    var total = 0;

    // 1. Rujukan langsung (2:255, al-baqarah 255, juz 30)
    var ref = parseReference(raw);
    if (ref) {
      var jumps = [];
      if (ref.juz && ref.juz >= 1 && ref.juz <= 30) {
        jumps.push('<div class="jump"><a class="button button--ghost" href="' + ROOT + 'juz/' + ref.juz + '.html">Buka Juz ' + ref.juz + '</a></div>');
      }
      if (ref.s >= 1 && ref.s <= 114) {
        var s = surahOf(ref.s);
        if (ref.a && ref.a >= 1 && ref.a <= s.count) {
          var to = ref.to && ref.to > ref.a ? Math.min(ref.to, s.count) : ref.a;
          var items = '';
          for (var a = ref.a; a <= to && a - ref.a < 20; a++) {
            var v = verses.find(function (x) { return x.s === ref.s && x.a === a; });
            if (v) items += '<li><a href="' + surahUrl(v.s, v.a) + '"><span class="hit__ref">QS ' + esc(s.name) + '/' + v.s + ': ' + v.a + '<span>Juz ' + v.juz + '</span></span><span class="hit__text">' + esc(v.tr) + '</span></a></li>';
          }
          jumps.push('<ol class="hits">' + items + '</ol>');
        } else if (ref.a) {
          jumps.push('<p class="empty">Surah ' + esc(s.name) + ' hanya memiliki ' + s.count + ' ayat.</p>');
        } else if (ref.bare) {
          jumps.push('<div class="jump"><a class="button button--ghost" href="' + surahUrl(s.n) + '">Buka surah ' + s.n + ' · ' + esc(s.name) + '</a>' + (ref.s <= 30 ? '<a class="button button--ghost" href="' + ROOT + 'juz/' + ref.s + '.html">Buka Juz ' + ref.s + '</a>' : '') + '</div>');
        }
      }
      if (jumps.length) {
        html += '<section class="results-group"><div class="results-group__head"><h2>Lompat ke ayat</h2></div>' + jumps.join('') + '</section>';
        total++;
      }
    }

    // 2. Surah
    if (!ref || !ref.named) {
      var ss = /\d/.test(fq) ? [] : findSurahs(fq);
      if (ss.length) {
        total += ss.length;
        html += '<section class="results-group"><div class="results-group__head"><h2>Surah<span>' + ss.length + '</span></h2></div><ol class="surahlist" style="border-top:0">' +
          ss.map(function (s) {
            return '<li><a href="' + surahUrl(s.n) + '"><span class="num">' + s.n + '</span><span><span class="surahlist__name">' + esc(s.name) + '</span><span class="surahlist__meta">' + esc(s.meaning) + ' · ' + esc(s.place) + ' · ' + s.count + ' ayat</span></span></a></li>';
          }).join('') + '</ol></section>';
      }
    }

    var terms = fq.split(' ').filter(function (t, i, arr) { return t && arr.indexOf(t) === i; });
    if (!terms.length || (ref && !ref.named && /^\d/.test(raw.trim()))) {
      out.innerHTML = html;
      setStatus('');
      return;
    }
    var tests = terms.map(termTest);
    var phraseNeedle = terms.length > 1 ? ' ' + fq : null;
    var juzFilter = Number(state.juz) || 0;

    // 3. Tema
    var th = themes.filter(function (t) { return matchAll(' ' + t.f + ' ', tests); });
    if (th.length) {
      total += th.length;
      var showAll = th.length <= 12;
      html += '<section class="results-group"><div class="results-group__head"><h2>Tema<span>' + th.length + ' judul tema Kemenag</span></h2></div><ol class="toc__list hits-themes">' +
        th.map(function (t, i) {
          var s = surahOf(t.s);
          var refTxt = t.s + ':' + t.from + (t.to > t.from ? '–' + t.to : '');
          return '<li' + (!showAll && i >= 12 ? ' hidden data-more-theme' : '') + '><a href="' + surahUrl(t.s) + '#tema-' + t.g + '"><span class="toc__title">' + highlight(t.name, fq, terms, false).html + ' <span class="muted">· ' + esc(s.name) + '</span></span><span class="toc__dots" aria-hidden="true"></span><span class="toc__ref">' + refTxt + '</span></a></li>';
        }).join('') + '</ol>' +
        (showAll ? '' : '<button class="button button--ghost more" type="button" data-show-themes>Tampilkan semua ' + th.length + ' tema</button>') + '</section>';
    }

    // 4. Ayat — terjemahan
    var exact = [], loose = [];
    verses.forEach(function (v) {
      if (juzFilter && v.juz !== juzFilter) return;
      if (!matchAll(v.ftr, tests)) return;
      if (phraseNeedle && v.ftr.indexOf(phraseNeedle) !== -1) exact.push(v); else loose.push(v);
    });
    var hits = exact.concat(loose);
    var juzOptions = '<option value="">Semua juz</option>';
    for (var j = 1; j <= 30; j++) juzOptions += '<option value="' + j + '"' + (juzFilter === j ? ' selected' : '') + '>Juz ' + j + '</option>';

    if (hits.length || juzFilter) {
      total += hits.length;
      var label = hits.length + ' ayat' + (phraseNeedle && exact.length ? ' · ' + exact.length + ' memuat frasa utuh' : '');
      html += '<section class="results-group"><div class="results-group__head"><h2>Ayat<span>' + label + '</span></h2>' +
        '<label><span class="visually-hidden">Saring juz</span><select data-juz-filter>' + juzOptions + '</select></label></div>' +
        (hits.length ? '<ol class="hits">' + hits.slice(0, state.limit).map(function (v) {
          return verseItem(v, v.tr, fq, terms, phraseNeedle && exact.indexOf(v) !== -1);
        }).join('') + '</ol>' : '<p class="empty">Tidak ada ayat yang cocok di Juz ' + juzFilter + '.</p>') +
        (hits.length > state.limit ? '<button class="button button--ghost more" type="button" data-more>Tampilkan ' + Math.min(PAGE, hits.length - state.limit) + ' ayat berikutnya</button>' : '') +
        '</section>';
    }

    // 5. Ayat — transliterasi Latin (yang belum muncul di atas)
    var inTr = new Set(hits.map(function (v) { return v.s + ':' + v.a; }));
    var lt = verses.filter(function (v) {
      if (juzFilter && v.juz !== juzFilter) return false;
      return !inTr.has(v.s + ':' + v.a) && matchAll(v.flt, tests);
    });
    if (lt.length) {
      total += lt.length;
      html += '<section class="results-group"><div class="results-group__head"><h2>Cocok pada transliterasi Latin<span>' + lt.length + ' ayat</span></h2></div>' +
        (state.ltOpen || !hits.length
          ? '<ol class="hits">' + lt.slice(0, PAGE).map(function (v) { return verseItem(v, v.lt, fq, terms, false, 'hit__text--lt'); }).join('') + '</ol>'
          : '<button class="button button--ghost more" type="button" data-open-lt>Tampilkan ' + Math.min(PAGE, lt.length) + ' ayat</button>') +
        '</section>';
    }

    if (!total) {
      html = '<div class="empty"><strong>Tidak ditemukan hasil untuk “' + esc(raw) + '”.</strong><ul>' +
        '<li>Periksa ejaan, atau coba kata dasarnya (mis. <em>sabar</em>, bukan <em>bersabarlah</em>).</li>' +
        '<li>Kata yang terlalu umum digabung dengan kata lain mempersempit hasil.</li>' +
        '<li>Untuk membuka ayat tertentu, ketik nomornya, mis. <em>2:255</em> atau <em>yasin 1</em>.</li>' +
        '<li>Pencarian teks Arab belum didukung; gunakan terjemahan atau transliterasi Latin.</li></ul></div>';
    }
    out.innerHTML = html;
    setStatus('');
  }

  // ----------------------------------------------------------------- event
  var timer;
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.juz) p.set('juz', state.juz);
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      state.q = input.value; state.limit = PAGE; state.ltOpen = false;
      syncUrl();
      if (IDX) render();
    }, 160);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    state.q = input.value; state.limit = PAGE;
    syncUrl();
    if (IDX) render();
  });
  out.addEventListener('click', function (e) {
    if (e.target.closest('[data-more]')) { state.limit += PAGE; render(); }
    if (e.target.closest('[data-open-lt]')) { state.ltOpen = true; render(); }
    if (e.target.closest('[data-show-themes]')) {
      out.querySelectorAll('[data-more-theme]').forEach(function (li) { li.hidden = false; });
      e.target.closest('[data-show-themes]').remove();
    }
  });
  out.addEventListener('change', function (e) {
    if (e.target.matches('[data-juz-filter]')) { state.juz = e.target.value; state.limit = PAGE; syncUrl(); render(); }
  });
  document.querySelectorAll('[data-example]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      input.value = a.textContent; state.q = a.textContent; state.limit = PAGE; state.juz = '';
      syncUrl(); if (IDX) render(); input.focus();
    });
  });

  setStatus('Memuat indeks pencarian…');
  loadIndex(function () {
    IDX = true;
    setStatus('');
    render();
    if (!state.q) input.focus();
  });
})();
