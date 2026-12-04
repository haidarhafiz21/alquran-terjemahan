/* Al-Qur'an Terjemahan — interaksi situs (tanpa dependensi).
   Ditulis dengan sintaks ES5 agar tetap jalan di peramban lama (iOS 12+, Android 5+). */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var ROOT = doc.getAttribute('data-root') || '';
  var reduceMotion = function () {
    return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  // ---------------------------------------------------------------- storage
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* mode privat / diblokir */ }
  }

  // ---------------------------------------------------------- preferensi
  var DEFAULTS = { theme: 'auto', ar: 1, tr: 1, arOn: true, lt: false, trOn: true, fn: true, rec: 'alafasy', cont: true, follow: true };
  var AR_STEPS = [0.85, 1, 1.15, 1.3, 1.5];
  var TR_STEPS = [0.9, 1, 1.1, 1.2];
  var prefs = Object.assign({}, DEFAULTS, load('qt:prefs', {}));
  var prefHooks = [];

  function applyPrefs() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') doc.setAttribute('data-theme', prefs.theme);
    else doc.removeAttribute('data-theme');
    doc.style.setProperty('--ar-scale', prefs.ar);
    doc.style.setProperty('--tr-scale', prefs.tr);
    doc.setAttribute('data-ar', prefs.arOn ? 'on' : 'off');
    doc.setAttribute('data-lt', prefs.lt ? 'on' : 'off');
    doc.setAttribute('data-tr', prefs.trOn ? 'on' : 'off');
    doc.setAttribute('data-fn', prefs.fn ? 'on' : 'off');
  }
  function setPref(k, v) {
    prefs[k] = v;
    save('qt:prefs', prefs);
    applyPrefs();
    syncSettings();
    prefHooks.forEach(function (fn) { fn(k, v); });
  }

  // ------------------------------------------------------- panel pengaturan
  var panel = document.getElementById('settings');
  var toggleBtn = document.querySelector('[data-action="settings"]');
  var backdrop = document.querySelector('[data-settings-backdrop]');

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
    panel.querySelectorAll('[data-pref-select]').forEach(function (sel) {
      sel.value = prefs[sel.getAttribute('data-pref-select')];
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
    if (backdrop) backdrop.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      syncSettings();
      var f = panel.querySelector('button');
      if (f) try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
    }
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
      var sk = e.target.getAttribute('data-pref-select');
      if (sk) { setPref(sk, e.target.value); return; }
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
    // Tutup saat mengetuk di luar panel. Safari iOS tidak mengirim "click" dari elemen
    // yang tidak bisa diklik, jadi dipakai pointerdown/touchstart.
    var outside = function (e) {
      // Ketukan pada latar ditangani oleh "click" latar itu sendiri, supaya ketukan
      // penutup tidak ikut membuka tautan di bawahnya (ghost click).
      if (e.target === backdrop) return;
      if (!panel.hidden && !panel.contains(e.target) && !toggleBtn.contains(e.target)) openSettings(false);
    };
    document.addEventListener(window.PointerEvent ? 'pointerdown' : 'touchstart', outside, true);
    if (!window.PointerEvent) document.addEventListener('mousedown', outside, true);
    // Latar di belakang panel menangkap ketukan di mana pun di luar panel
    // (penting di layar sempit, tempat panel hampir memenuhi layar).
    if (backdrop) backdrop.addEventListener('click', function (e) { e.preventDefault(); openSettings(false); });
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
        try { history.replaceState(null, '', '#juz-' + n); } catch (err) { /* abaikan */ }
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
      arClone.querySelectorAll('.ayah__end').forEach(function (n) { n.parentNode.removeChild(n); });
      arText = arClone.textContent.trim();
    }
    var trText = '';
    if (tr) {
      var clone = tr.cloneNode(true);
      clone.querySelectorAll('.fnref').forEach(function (n) { n.parentNode.removeChild(n); });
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
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { ta.setSelectionRange(0, text.length); } catch (e) { /* abaikan */ }
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.parentNode.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy'));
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
      if (navigator.share && window.matchMedia && matchMedia('(hover: none)').matches) {
        navigator.share({ title: el.getAttribute('data-cite'), url: url }).catch(function () {});
      } else {
        copy(url).then(function () { toast('Tautan ayat ' + el.id + ' disalin'); }, function () { toast('Gagal menyalin tautan'); });
      }
    }
  });

  // Penanda posisi baca + "terakhir dibaca"
  var where = document.querySelector('[data-where]');
  var jump = document.querySelector('[data-jump]');
  var current = ayahs[0];
  var saveTimer;
  function citeName(el) { return (/^QS (.+)\/\d+:/.exec(el.getAttribute('data-cite')) || [])[1] || ''; }
  function setCurrent(el) {
    if (!el || el === current) return;
    current = el;
    if (where) {
      where.innerHTML = '';
      var strong = document.createElement('strong');
      strong.textContent = citeName(el);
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
    var visible = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = visible.indexOf(en.target);
        if (en.isIntersecting && i === -1) visible.push(en.target);
        if (!en.isIntersecting && i !== -1) visible.splice(i, 1);
      });
      var top = null;
      visible.forEach(function (el) {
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
      try { history.replaceState(null, '', '#' + jump.value); } catch (err) { /* abaikan */ }
      el.scrollIntoView();
      flash(el);
    });
  }
  function flash(el) {
    el.classList.add('is-flash');
    setTimeout(function () { el.classList.remove('is-flash'); }, 1600);
  }

  // ------------------------------------------------------------ audio murattal
  // Satu elemen <audio> dipakai ulang untuk semua ayat. Di iOS, pemutaran pertama
  // harus dipicu langsung oleh ketukan; setelah itu elemen yang sama boleh lanjut
  // otomatis ke ayat berikutnya. Sumber utama everyayah.com, cadangan
  // cdn.islamic.network (berkas rekaman yang sama, penomoran ayat global).
  var bar = document.getElementById('player');
  if (!bar || typeof Audio === 'undefined') return;

  var RECITERS = {
    alafasy: { name: 'Misyari Rasyid Al-Afasi', ea: 'Alafasy_128kbps', isn: '128/ar.alafasy' },
    sudais: { name: 'Abdurrahman As-Sudais', ea: 'Abdurrahmaan_As-Sudais_192kbps', isn: '192/ar.abdurrahmaansudais' },
    husary: { name: 'Mahmud Khalil Al-Husari', ea: 'Husary_128kbps', isn: '128/ar.husary' },
    minshawi: { name: 'Muhammad Siddiq Al-Minsyawi', ea: 'Minshawy_Murattal_128kbps', isn: '128/ar.minshawi' },
    maher: { name: 'Maher Al-Mu’aiqly', ea: 'MaherAlMuaiqly128kbps', isn: '128/ar.mahermuaiqly' }
  };
  var counts = (bar.getAttribute('data-counts') || '').split(',').map(Number);
  var offsets = [0];
  for (var c = 0; c < counts.length; c++) offsets.push(offsets[c] + counts[c]);
  var pad3 = function (n) { return ('00' + n).slice(-3); };
  var globalIndex = function (s, a) { return offsets[s - 1] + a; };
  var reciter = function () { return RECITERS[prefs.rec] || RECITERS.alafasy; };
  var sources = function (s, a) {
    var r = reciter();
    return [
      'https://everyayah.com/data/' + r.ea + '/' + pad3(s) + pad3(a) + '.mp3',
      'https://cdn.islamic.network/quran/audio/' + r.isn + '/' + globalIndex(s, a) + '.mp3'
    ];
  };

  var list = Array.prototype.map.call(ayahs, function (el) {
    var p = el.id.split(':');
    return { el: el, s: Number(p[0]), a: Number(p[1]) };
  });
  var indexOf = function (el) {
    for (var i = 0; i < list.length; i++) if (list[i].el === el) return i;
    return -1;
  };
  var needsBasmalah = function (it) { return it.a === 1 && it.s !== 1 && it.s !== 9; };

  var audio = new Audio();
  audio.preload = 'auto';
  var st = { i: -1, basmalah: false, attempt: 0, active: false };
  var titleEl = bar.querySelector('[data-audio-title]');
  var subEl = bar.querySelector('[data-audio-sub]');
  var progEl = bar.querySelector('[data-audio-progress]');
  var mainBtn = bar.querySelector('[data-audio="toggle"]');
  var hereBtn = document.querySelector('[data-play-here]');
  var hereLabel = hereBtn && hereBtn.querySelector('[data-play-label]');
  var playingEl = null;

  function setState(s) {
    doc.setAttribute('data-audio', s);
    var busy = s === 'playing' || s === 'loading';
    if (mainBtn) mainBtn.setAttribute('aria-label', busy ? 'Jeda' : 'Putar');
    if (hereLabel) hereLabel.textContent = busy ? 'Jeda' : 'Putar';
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = s === 'playing' ? 'playing' : (s === 'paused' ? 'paused' : 'none'); } catch (e) { /* abaikan */ }
    }
  }
  function showBar() {
    if (bar.hidden) {
      bar.hidden = false;
      document.body.classList.add('has-player');
    }
  }
  function mark(it) {
    if (playingEl && playingEl !== it.el) playingEl.classList.remove('is-playing');
    playingEl = it.el;
    playingEl.classList.add('is-playing');
  }
  function follow(it) {
    if (!prefs.follow) return;
    var r = it.el.getBoundingClientRect();
    var topLimit = 110;
    var bottomLimit = (window.innerHeight || doc.clientHeight) - bar.offsetHeight - 60;
    if (r.top < topLimit || r.top > bottomLimit) {
      try { it.el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) { it.el.scrollIntoView(); }
    }
  }
  function setText(title, sub) {
    titleEl.textContent = title;
    subEl.textContent = sub;
  }
  function updateSession(it) {
    if (!('mediaSession' in navigator) || typeof window.MediaMetadata === 'undefined') return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: st.basmalah ? 'Basmalah — ' + citeName(it.el) : it.el.getAttribute('data-cite'),
        artist: reciter().name,
        album: 'Al-Qur’an Terjemahan',
        artwork: [{ src: new URL(ROOT + 'assets/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }]
      });
    } catch (e) { /* abaikan */ }
  }
  function loadAndPlay() {
    var it = list[st.i];
    var src = st.basmalah ? sources(1, 1) : sources(it.s, it.a);
    audio.src = src[st.attempt];
    setState('loading');
    setText(st.basmalah ? 'Basmalah · ' + citeName(it.el) : it.el.getAttribute('data-cite'), reciter().name);
    if (progEl) progEl.style.width = '0%';
    updateSession(it);
    var p;
    try { p = audio.play(); } catch (e) { setState('paused'); return; }
    if (p && typeof p.then === 'function') {
      p.catch(function (err) {
        // NotAllowedError: diblokir kebijakan autoplay (perlu ketukan). AbortError: sumber diganti cepat.
        if (err && err.name === 'NotAllowedError') setState('paused');
      });
    }
  }
  function playAt(i, withBasmalah) {
    var it = list[i];
    if (!it) return;
    st.i = i;
    st.attempt = 0;
    st.basmalah = !!(withBasmalah && needsBasmalah(it));
    st.active = true;
    showBar();
    mark(it);
    follow(it);
    loadAndPlay();
  }
  function resume() {
    if (st.i < 0) { playHere(); return; }
    if (doc.getAttribute('data-audio') === 'error' || doc.getAttribute('data-audio') === 'ended') {
      if (doc.getAttribute('data-audio') === 'ended' && st.i >= list.length - 1 && !st.basmalah && prefs.cont) { playAt(0, true); return; }
      st.attempt = 0;
      loadAndPlay();
      return;
    }
    var p = audio.play();
    if (p && typeof p.catch === 'function') p.catch(function () { setState('paused'); });
  }
  function pause() { audio.pause(); }
  function toggle() {
    if (st.i < 0) { playHere(); return; }
    var s = doc.getAttribute('data-audio');
    if (s === 'playing' || s === 'loading') pause(); else resume();
  }
  function next() {
    if (st.i + 1 < list.length) playAt(st.i + 1, true);
  }
  function prev() {
    if (audio.currentTime > 3 && !st.basmalah) { audio.currentTime = 0; resume(); return; }
    if (st.i > 0) playAt(st.i - 1, false); else playAt(0, true);
  }
  function close() {
    st.active = false;
    audio.pause();
    try { audio.removeAttribute('src'); audio.load(); } catch (e) { /* abaikan */ }
    setState('idle');
    if (playingEl) playingEl.classList.remove('is-playing');
    playingEl = null;
    st.i = -1;
    bar.hidden = true;
    document.body.classList.remove('has-player');
  }
  function playHere() {
    var i = indexOf(current);
    playAt(i < 0 ? 0 : i, true);
  }
  function endOfPage() {
    setState('ended');
    var href = document.body.getAttribute('data-next-href');
    var lbl = document.body.getAttribute('data-next-label');
    titleEl.textContent = 'Selesai diputar';
    subEl.textContent = '';
    if (href) {
      var a = document.createElement('a');
      a.href = href;
      a.textContent = 'Lanjut ke ' + lbl + ' →';
      subEl.appendChild(a);
    }
  }

  audio.addEventListener('playing', function () { setState('playing'); });
  audio.addEventListener('waiting', function () { if (st.active) setState('loading'); });
  audio.addEventListener('pause', function () {
    if (st.active && !audio.ended && doc.getAttribute('data-audio') !== 'error') setState('paused');
  });
  audio.addEventListener('timeupdate', function () {
    if (progEl && audio.duration && isFinite(audio.duration)) progEl.style.width = (audio.currentTime / audio.duration * 100) + '%';
  });
  audio.addEventListener('ended', function () {
    if (!st.active) return;
    if (st.basmalah) { st.basmalah = false; st.attempt = 0; loadAndPlay(); return; }
    if (!prefs.cont) { setState('ended'); return; }
    var n = st.i + 1;
    if (n >= list.length) { endOfPage(); return; }
    st.i = n;
    st.attempt = 0;
    st.basmalah = needsBasmalah(list[n]);
    mark(list[n]);
    follow(list[n]);
    loadAndPlay();
  });
  audio.addEventListener('error', function () {
    if (!st.active || !audio.getAttribute('src')) return;
    if (st.attempt === 0) { st.attempt = 1; loadAndPlay(); return; } // coba sumber cadangan
    setState('error');
    setText('Audio gagal dimuat', 'Periksa koneksi internet, lalu tekan putar untuk mencoba lagi.');
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-play]');
    if (!b) return;
    var i = indexOf(b.closest('.ayah'));
    if (i === st.i && st.active) toggle(); else playAt(i, true);
  });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-audio]');
    if (!b) return;
    var act = b.getAttribute('data-audio');
    if (act === 'toggle') toggle();
    else if (act === 'next') next();
    else if (act === 'prev') prev();
    else if (act === 'close') close();
  });
  if (hereBtn) hereBtn.addEventListener('click', function () { if (st.active) toggle(); else playHere(); });

  // Ganti qari saat sedang memutar: ulangi ayat yang sama dengan qari baru.
  prefHooks.push(function (k) {
    if (k === 'rec' && st.active && st.i >= 0) { st.attempt = 0; loadAndPlay(); }
  });

  // Kontrol dari layar kunci / notifikasi (Android & iOS).
  if ('mediaSession' in navigator) {
    [['play', resume], ['pause', pause], ['previoustrack', prev], ['nexttrack', next], ['stop', close]].forEach(function (h) {
      try { navigator.mediaSession.setActionHandler(h[0], h[1]); } catch (e) { /* aksi tidak didukung */ }
    });
  }

  // Pegangan untuk pengujian otomatis.
  window.__qtPlayer = { audio: audio, state: st, sources: sources, globalIndex: globalIndex, playAt: playAt };
})();
