(function () {
  'use strict';

  var me = document.currentScript;

  // Links from the first version of the site used #/works/slug style URLs.
  var m = location.hash.match(/^#\/(.*)$/);
  if (m) {
    var base = document.querySelector('.brand').getAttribute('href');
    location.replace(base + (m[1] ? m[1].replace(/\/?$/, '/') : ''));
    return;
  }

  var side = document.getElementById('side');
  var btn = document.getElementById('menuBtn');
  var setMenu = function (open) {
    side.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  btn.setAttribute('aria-controls', 'nav');
  btn.addEventListener('click', function () { setMenu(!side.classList.contains('open')); });
  // phones: Escape or a tap outside the header closes the menu
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && side.classList.contains('open')) { setMenu(false); btn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (side.classList.contains('open') && !side.contains(e.target)) setMenu(false);
  });

  // German and Chinese pages: the first time, say that the site is written in English and parts were translated with AI
  // (one flag per language; German keeps its original key so earlier visitors are not asked again)
  var mt = document.getElementById('mtNote');
  if (mt) {
    var seen = false, lang = document.documentElement.lang || '';
    var key = lang.indexOf('de') === 0 ? 'mt-note' : 'mt-note-' + lang;
    try { seen = localStorage.getItem(key) === 'seen'; } catch (e) {}
    if (!seen) {
      mt.hidden = false;
      mt.querySelector('button').addEventListener('click', function () {
        mt.hidden = true;
        try { localStorage.setItem(key, 'seen'); } catch (e) {}
      });
    }
  }

  // About: copy the short bio (the button stays hidden where the clipboard API is missing)
  var copy = document.querySelector('.bio-copy'), bio = document.getElementById('bio');
  if (copy && bio && navigator.clipboard) {
    var label = copy.textContent;
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(bio.textContent.trim()).then(function () {
        copy.textContent = copy.dataset.done;
        setTimeout(function () { copy.textContent = label; }, 2000);
      });
    });
  }

  // Google Analytics: which videos people open (talk recordings and performance records open in a new
  // tab, players on work pages start in place). gtag exists unless the visitor turned analytics off.
  function videoEvent(title, href, section) {
    var host = '';
    try { host = new URL(href, location.href).hostname.replace(/^www\./, ''); } catch (e) {}
    try {
      if (window.gtag) window.gtag('event', 'video_open', {
        video_title: (title || '').trim().slice(0, 100), video_host: host, video_section: section, link_url: href
      });
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.perf-card');
    if (!card) return;
    var h = card.querySelector('h3'), sec = card.closest('section[id]');
    videoEvent(card.dataset.title || (h ? h.textContent : ''), card.href, sec ? sec.id : 'videos');
  });

  // Video thumbnails turn into the player on click.
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.embed.lite');
    if (!el) return;
    videoEvent((el.getAttribute('aria-label') || document.title).replace(/^[^:：]*[:：]\s*/, ''), el.getAttribute('data-src'), 'work');
    var f = document.createElement('iframe');
    f.src = el.getAttribute('data-src');
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.title = el.getAttribute('aria-label') || 'Video';
    var wrap = document.createElement('div');
    wrap.className = 'embed';
    wrap.appendChild(f);
    el.replaceWith(wrap);
  });

  // Images on work, workshop and blog pages open large on click; arrows / Esc to move and close.
  var pics = Array.prototype.filter.call(
    document.querySelectorAll('.plates figure img, .post-body figure img, .post-body p > img'),
    function (img) { return !img.closest('a'); });
  if (pics.length) {
    var box = document.createElement('div'), big = document.createElement('img'), at = 0, back = null;
    box.className = 'zoom';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.tabIndex = -1;
    var zl = { zh: ['關閉', '上一張', '下一張'], de: ['Schließen', 'Zurück', 'Weiter'] }[(document.documentElement.lang || 'en').slice(0, 2)] || ['Close', 'Previous', 'Next'];
    box.innerHTML = '<button type="button" class="zoom-x" aria-label="' + zl[0] + '">×</button>' +
      (pics.length > 1 ? '<button type="button" class="zoom-prev" aria-label="' + zl[1] + '">‹</button>' +
        '<button type="button" class="zoom-next" aria-label="' + zl[2] + '">›</button>' : '');
    box.appendChild(big);
    document.body.appendChild(box);
    var show = function (i) {
      at = (i + pics.length) % pics.length;
      var img = pics[at];
      big.src = img.getAttribute('src');  // src is the full-size file; srcset only holds smaller copies
      big.alt = img.alt;
    };
    var close = function () {
      box.hidden = true;
      document.documentElement.classList.remove('zoomed');
      if (back) back.focus();
    };
    pics.forEach(function (img, i) {
      img.classList.add('zoomable');
      img.tabIndex = 0;
      var open = function () {
        back = img;
        show(i);
        box.hidden = false;
        document.documentElement.classList.add('zoomed');
        box.focus();
      };
      img.addEventListener('click', open);
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (t.classList.contains('zoom-prev')) show(at - 1);
      else if (t.classList.contains('zoom-next')) show(at + 1);
      else close();
    });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && pics.length > 1) show(at - 1);
      else if (e.key === 'ArrowRight' && pics.length > 1) show(at + 1);
    });
  }

  // p5.js effects: loaded only when a page shows one (phones hide the signal line), after everything else is done,
  // so they never compete with the content for bandwidth.
  var shown = Array.prototype.some.call(document.querySelectorAll('[data-effect]'), function (el) { return el.getClientRects().length; });
  if (!me || !shown) return;
  function load(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = cb;
    document.body.appendChild(s);
  }
  function start() {
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
    idle(function () {
      load(me.getAttribute('data-p5'), function () { load(me.getAttribute('data-effects')); });
    });
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();

// About: the longer introduction is folded on phones and tablets, open beside the bio on wide screens
(function () {
  var d = document.getElementById("about-more");
  if (!d || !window.matchMedia) return;
  var wide = window.matchMedia("(min-width: 1025px)");
  function apply() { if (wide.matches) d.open = true; }
  apply();
  if (wide.addEventListener) wide.addEventListener("change", apply);
})();

// About: the list of CV sections on the left marks the section being read: the last one whose top has passed
// 30% of the window, the last one at the bottom of the page, none above the CV
(function () {
  var nav = document.querySelector(".about-side .cv-nav");
  if (!nav) return;
  var items = [];
  Array.prototype.forEach.call(nav.querySelectorAll("a[href^='#']"), function (a) {
    var el = document.getElementById(a.getAttribute("href").slice(1));
    if (el) items.push([a, el]);
  });
  if (!items.length) return;
  var cur = null, queued = false;
  var mark = function () {
    queued = false;
    var line = window.innerHeight * (nav.closest(".shops-grid") ? 0.5 : 0.3), on = null;
    items.forEach(function (it) { if (it[1].getBoundingClientRect().top <= line) on = it[0]; });
    if (on && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) on = items[items.length - 1][0];
    if (on !== cur) {
      if (cur) cur.classList.remove("on");
      if (on) on.classList.add("on");
      cur = on;
    }
  };
  var ask = function () { if (!queued) { queued = true; requestAnimationFrame(mark); } };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  mark();
})();

// Work pages: a text section that fits the window stays in view beside its images (.pin in style.css)
(function () {
  var texts = document.querySelectorAll(".band > .work-info"), bar = document.querySelector(".side");
  if (!texts.length || !bar || !window.ResizeObserver) return;
  var fit = function () {
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var room = window.innerHeight - bar.offsetHeight - 2 * rem;
    Array.prototype.forEach.call(texts, function (t) { t.classList.toggle("pin", t.offsetHeight <= room); });
  };
  var seen = new ResizeObserver(fit);
  Array.prototype.forEach.call(texts, function (t) { seen.observe(t); });
  window.addEventListener("resize", fit);
  fit();
})();

// Talk recordings and writing: the slot beside the list moves level with the hovered row (kept inside the list),
// and the first time a row is hovered its note settles in from its own letters, shuffled, left to right
// (Chinese only fades in: it does not read as a wave of letters)
(function () {
  var fine = window.matchMedia("(hover: hover) and (min-width: 1200px)");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  Array.prototype.forEach.call(document.querySelectorAll(".talk-list"), function (list) {
    Array.prototype.forEach.call(list.querySelectorAll(".talk-row"), function (row) {
      var note = row.querySelector(".press-note"), pk = row.querySelector(".peek");
      var text = note ? note.textContent : "", done = false, run = 0;
      var place = function () {
        var h = (pk ? pk.offsetHeight : 0) + (note ? note.offsetHeight + 8 : 0);
        var top = Math.max(0, Math.min(row.offsetTop + 14, list.clientHeight - h));
        list.style.setProperty("--top", top + "px");
      };
      var settle = function () {
        if (done || !note || still.matches || /[\u2e80-\u9fff]/.test(text)) return;
        done = true;
        var pool = text.replace(/\s/g, "").split(""), id = ++run, t0 = performance.now();
        var step = function (now) {
          if (id !== run) return;
          var k = Math.min(1, (now - t0) / 400), n = Math.floor((1 - Math.pow(1 - k, 3)) * text.length), out = text.slice(0, n);
          for (var i = n; i < text.length; i++) out += /\s/.test(text[i]) ? text[i] : pool[(Math.random() * pool.length) | 0];
          note.textContent = out;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      var enter = function () { if (!fine.matches) return; place(); settle(); };
      row.addEventListener("mouseenter", enter);
      row.addEventListener("focusin", enter);
      row.addEventListener("mouseleave", function () { if (note && note.textContent !== text) { run++; note.textContent = text; } });
    });
  });
})();
