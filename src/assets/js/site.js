/* Al-Qur'an Terjemahan — interaksi situs (tanpa dependensi). */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var ROOT = doc.getAttribute('data-root') || '';

  // ---------------------------------------------------------------- storage
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* mode privat / diblokir */ }
  }

  // ---------------------------------------------------------- preferensi
  var DEFAULTS = { theme: 'auto', ar: 1, tr: 1, arOn: true, lt: false, trOn: true, fn: true };
  var AR_STEPS = [0.85, 1, 1.15, 1.3, 1.5];
  var TR_STEPS = [0.9, 1, 1.1, 1.2];
  var prefs = Object.assign({}, DEFAULTS, load('qt:prefs', {}));

  function applyPrefs() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') doc.setAttribute('data-theme', prefs.theme);
    else doc.removeAttribute('data-theme');
    doc.style.setProperty('--ar-scale', prefs.ar);
    doc.style.setProperty('--tr-scale', prefs.tr);
    doc.setAttribute('data-ar', prefs.arOn ? 'on' : 'off');
    doc.setAttribute('data-lt', prefs.lt ? 'on' : 'off');
    doc.setAttribute('data-tr', prefs.trOn ? 'on' : 'off');
    doc.setAttribute('data-fn', prefs.fn ? 'on' : 'off');
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute('content', getComputedStyle(document.body).backgroundColor);
  }
  function setPref(k, v) { prefs[k] = v; save('qt:prefs', prefs); applyPrefs(); syncSettings(); }

  // ------------------------------------------------------- panel pengaturan
  var panel = document.getElementById('settings');
  var toggleBtn = document.querySelector('[data-action="settings"]');

  function syncSettings() {
    if (!panel) return;
    panel.querySelectorAll('[data-theme-choice]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-choice') === prefs.theme));
    });
    var arOut = panel.querySelector('[data-out="ar"]');
    var trOut = panel.querySelector('[data-out="tr"]');
    if (arOut) arOut.textContent = Math.round(prefs.ar * 100) + '%';
    if (trOut) trOut.textContent = Math.round(prefs.tr * 100) + '%';
    panel.querySelectorAll('[data-pref]').forEach(function (input) {
      input.checked = !!prefs[input.getAttribute('data-pref')];
    });
  }
  function step(list, current, dir) {
    var i = list.indexOf(current);
    if (i < 0) i = list.indexOf(1);
    return list[Math.max(0, Math.min(list.length - 1, i + dir))];
  }
  function openSettings(open) {
    if (!panel || !toggleBtn) return;
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) { syncSettings(); var f = panel.querySelector('button, input'); if (f) f.focus(); }
  }
  if (panel && toggleBtn) {
    toggleBtn.addEventListener('click', function () { openSettings(panel.hidden); });
    panel.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-theme-choice')) setPref('theme', t.getAttribute('data-theme-choice'));
      var s = t.getAttribute('data-step');
      if (s) {
        var parts = s.split(':');
        var key = parts[0], dir = Number(parts[1]);
        setPref(key, step(key === 'ar' ? AR_STEPS : TR_STEPS, prefs[key], dir));
      }
      if (t.hasAttribute('data-close')) { openSettings(false); toggleBtn.focus(); }
    });
    panel.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-pref');
      if (!k) return;
      // Minimal satu dari teks Arab / terjemahan tetap tampil.
      if ((k === 'arOn' || k === 'trOn') && !e.target.checked && !(k === 'arOn' ? prefs.trOn : prefs.arOn)) {
        e.target.checked = true;
        toast('Teks Arab atau terjemahan harus tetap tampil');
        return;
      }
      setPref(k, e.target.checked);
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !toggleBtn.contains(e.target)) openSettings(false);
    });
  }
  applyPrefs();

  // ----------------------------------------------------------------- toast
  var toastEl;
  var toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }

  // ---------------------------------------------------------------- pintasan
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel && !panel.hidden) { openSettings(false); if (toggleBtn) toggleBtn.focus(); }
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var box = document.querySelector('.bigsearch input, .topsearch input');
    if (box && box.offsetParent !== null) { e.preventDefault(); box.focus(); box.select(); }
  });

  // ------------------------------------------------------- beranda: juz
  var juzLinks = document.querySelectorAll('[data-juz-link]');
  if (juzLinks.length) {
    var panels = document.querySelectorAll('[data-juz-panel]');
    var juzNav = document.querySelector('.juzlist');
    // Gulir hanya di dalam daftar juz — jangan menggeser halaman.
    var revealInList = function (a) {
      if (!juzNav) return;
      var r = a.getBoundingClientRect(), n = juzNav.getBoundingClientRect();
      if (juzNav.scrollWidth > juzNav.clientWidth + 1) {
        juzNav.scrollLeft += (r.left + r.width / 2) - (n.left + n.width / 2);
      } else if (juzNav.scrollHeight > juzNav.clientHeight + 1 && (r.top < n.top || r.bottom > n.bottom)) {
        juzNav.scrollTop += (r.top + r.height / 2) - (n.top + n.height / 2);
      }
    };
    var showJuz = function (n, scroll) {
      var found = false;
      panels.forEach(function (p) {
        var on = p.getAttribute('data-juz-panel') === String(n);
        p.classList.toggle('is-active', on);
        if (on) found = true;
      });
      if (!found) return false;
      juzLinks.forEach(function (a) {
        var on = a.getAttribute('data-juz-link') === String(n);
        if (on) { a.setAttribute('aria-current', 'true'); revealInList(a); }
        else a.removeAttribute('aria-current');
      });
      if (scroll) {
        var target = document.getElementById('juz');
        if (target && target.getBoundingClientRect().top < 0) target.scrollIntoView();
      }
      return true;
    };
    juzLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var n = a.getAttribute('data-juz-link');
        showJuz(n, true);
        history.replaceState(null, '', '#juz-' + n);
      });
    });
    var m = /^#juz-(\d+)$/.exec(location.hash);
    showJuz(m ? m[1] : 1, false);
    if (m) { var j = document.getElementById('juz'); if (j) j.scrollIntoView(); }
  }

  // ---------------------------------------------- beranda: saring surah
  var filter = document.querySelector('[data-surah-filter]');
  if (filter) {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-surah-item]'));
    var empty = document.querySelector('[data-surah-empty]');
    var fold = function (s) {
      return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[‘’ʻ'`]/g, '').replace(/[^a-z0-9]+/g, '');
    };
    filter.addEventListener('input', function () {
      var q = fold(filter.value);
      var shown = 0;
      items.forEach(function (li) {
        var ok = !q || li.getAttribute('data-surah-item').indexOf(q) !== -1;
        li.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  }

  // --------------------------------------------- beranda: terakhir dibaca
  var resume = document.querySelector('[data-resume]');
  if (resume) {
    var last = load('qt:last', null);
    if (last && last.href && last.label) {
      resume.querySelector('[data-resume-label]').textContent = last.label;
      resume.querySelector('[data-resume-link]').setAttribute('href', ROOT + last.href);
      resume.hidden = false;
    }
  }

  // ------------------------------------------------------- halaman baca
  var ayahs = document.querySelectorAll('.ayah');
  if (!ayahs.length) return;
  var page = document.body.getAttribute('data-page') || '';

  function ayahText(el) {
    var ar = el.querySelector('.ayah__ar');
    var tr = el.querySelector('.ayah__tr');
    var arText = '';
    if (ar) {
      var arClone = ar.cloneNode(true);
      arClone.querySelectorAll('.ayah__end').forEach(function (n) { n.remove(); });
      arText = arClone.textContent.trim();
    }
    var trText = '';
    if (tr) {
      var clone = tr.cloneNode(true);
      clone.querySelectorAll('.fnref').forEach(function (n) { n.remove(); });
      trText = clone.textContent.trim();
    }
    return arText + '\n\n' + trText + '\n\n(' + el.getAttribute('data-cite') + ')';
  }
  function canonicalUrl(el) {
    var key = el.id;
    var s = key.split(':')[0];
    try { return new URL(ROOT + 'surah/' + s + '.html#' + key, location.href).href; } catch (e) { return location.href.split('#')[0] + '#' + key; }
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy], [data-link]');
    if (!btn) return;
    var el = btn.closest('.ayah');
    if (btn.hasAttribute('data-copy')) {
      copy(ayahText(el)).then(function () { toast('Ayat ' + el.id + ' disalin'); }, function () { toast('Gagal menyalin'); });
    } else {
      var url = canonicalUrl(el);
      if (navigator.share && matchMedia('(hover: none)').matches) {
        navigator.share({ title: el.getAttribute('data-cite'), url: url }).catch(function () {});
      } else {
        copy(url).then(function () { toast('Tautan ayat ' + el.id + ' disalin'); }, function () { toast('Gagal menyalin tautan'); });
      }
    }
  });

  // Penanda posisi baca + "terakhir dibaca"
  var where = document.querySelector('[data-where]');
  var jump = document.querySelector('[data-jump]');
  var current = null;
  var saveTimer;
  function setCurrent(el) {
    if (!el || el === current) return;
    current = el;
    if (where) {
      var name = (/^QS (.+)\/\d+:/.exec(el.getAttribute('data-cite')) || [])[1] || '';
      where.innerHTML = '';
      var strong = document.createElement('strong');
      strong.textContent = name;
      where.appendChild(strong);
      where.appendChild(document.createTextNode(' · ayat ' + el.id.split(':')[1]));
    }
    if (jump && jump.value !== el.id) jump.value = el.id;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      save('qt:last', { href: page + '#' + el.id, label: el.getAttribute('data-cite') + (document.body.getAttribute('data-juz-label') ? ' · ' + document.body.getAttribute('data-juz-label') : ''), t: Date.now() });
    }, 800);
  }
  if ('IntersectionObserver' in window) {
    var visible = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.set(en.target, true); else visible.delete(en.target); });
      var top = null;
      visible.forEach(function (_, el) {
        if (!top || el.compareDocumentPosition(top) & Node.DOCUMENT_POSITION_FOLLOWING) top = el;
      });
      if (top) setCurrent(top);
    }, { rootMargin: '-' + Math.round(window.innerHeight * 0.18) + 'px 0px -60% 0px' });
    ayahs.forEach(function (el) { io.observe(el); });
  }
  if (jump) {
    jump.addEventListener('change', function () {
      var el = document.getElementById(jump.value);
      if (!el) return;
      history.replaceState(null, '', '#' + jump.value);
      el.scrollIntoView();
      flash(el);
    });
  }
  function flash(el) {
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1600);
  }
})();
