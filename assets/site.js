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

  // works: the crack sketch fills the empty cells after the last performance, at a thumbnail's height;
  // with none free (or on phones) it stays hidden
  var fx = document.querySelector('.perf-fx');
  function fitFx() {
    var grid = fx.parentNode, n = grid.querySelectorAll('.perf-item').length;
    var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length, free = n % cols ? cols - n % cols : 0;
    var thumb = grid.querySelector('.perf-item .thumb');
    var ok = free && thumb && window.matchMedia('(min-width: 801px) and (hover: hover)').matches;
    fx.style.display = ok ? 'block' : '';
    if (!ok) return;
    fx.style.gridColumn = 'span ' + free;
    fx.style.height = thumb.offsetHeight + 'px';
  }
  if (fx) { fitFx(); window.addEventListener('resize', fitFx); }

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
  var nav = document.querySelector(".about-side .cv-nav:not(.kind-nav)");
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

// Talks, workshops and writing: the list on the left switches the table between recordings and texts (default), past dates and
// all rows; #talks and #writing open the default view at the first row of that kind, #past the past dates
(function () {
  var list = document.querySelector(".ix-list"), links = document.querySelectorAll("a[data-view]");
  if (!list) return;
  var head = document.querySelector(".ix-h");
  var show = function (view) {
    if (head && head.dataset[view]) head.textContent = head.dataset[view];
    list.classList.remove("f-sel", "f-past");
    list.dispatchEvent(new Event("ixview"));
    if (view !== "all") list.classList.add("f-" + view);
    Array.prototype.forEach.call(links, function (a) { a.classList.toggle("on", a.dataset.view === view); });
  };
  var go = function () {
    var h = location.hash.slice(1), at = document.getElementById(h === "past" || h === "all" ? "index" : h);
    if (!/^(index|talks|writing|past|all)$/.test(h)) return;
    show(h === "past" || h === "all" ? h : "sel");
    // on phones land on the filters, clear of the sticky header, so the next tap reaches them
    var nav = document.querySelector(".kind-nav"), hd = document.querySelector("header.side");
    if (nav && h !== "talks" && h !== "writing" && window.matchMedia("(max-width: 800px)").matches) at = nav;
    if (at) window.scrollTo(0, at.getBoundingClientRect().top + window.scrollY - (hd ? hd.offsetHeight : 0) - 16);
  };
  Array.prototype.forEach.call(links, function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); go(); });
  });
  window.addEventListener("hashchange", go);
  show("sel");
  go();
})();

// Talks and writing table: with a mouse on a wide screen, the hovered text's title, picture, venue and summary show in a fixed
// slot in the left column under the filters, so nothing in the table is covered. It swaps at once, stays on over other rows
// while the pointer is in the table, hides a moment after the pointer leaves, and shows only where its place is in view
(function () {
  var list = document.querySelector(".ix-list"), side = document.querySelector(".ix-page .ix-dock");
  if (!list || !side || !window.matchMedia("(hover: hover) and (min-width: 1025px)").matches) return;
  var peek = document.createElement("div"), title = document.createElement("p"), pic = document.createElement("img"),
    where = document.createElement("p"), sum = document.createElement("p");
  peek.className = "ix-peek"; peek.setAttribute("aria-hidden", "true"); title.className = "t"; where.className = "w";
  pic.alt = ""; [title, pic, where, sum].forEach(function (e) { peek.appendChild(e); }); side.appendChild(peek);
  list.classList.add("has-peek");
  var hide = 0, on = null;
  var off = function () { clearTimeout(hide); peek.classList.remove("on", "dim"); if (on) on.classList.remove("cur"); on = null; };
  // each new summary settles in from its own letters, shuffled, left to right, in 0.4 s (Chinese, and reduced motion, only fade)
  var still = window.matchMedia("(prefers-reduced-motion: reduce)"), run = 0;
  var settle = function (el, text) {
    var id = ++run;
    el.classList.remove("fade"); void el.offsetWidth;
    if (still.matches || /[\u2e80-\u9fff]/.test(text)) { el.textContent = text; if (!still.matches) el.classList.add("fade"); return; }
    var pool = text.replace(/\s/g, "").split(""), t0 = performance.now();
    var step = function (now) {
      if (id !== run) return;
      var k = Math.min(1, (now - t0) / 400), n = Math.floor((1 - Math.pow(1 - k, 3)) * text.length), out = text.slice(0, n);
      for (var i = n; i < text.length; i++) out += /\s/.test(text[i]) ? text[i] : pool[(Math.random() * pool.length) | 0];
      el.textContent = out;
      if (k < 1) requestAnimationFrame(step);
    };
    step(t0);
  };
  pic.addEventListener("load", function () { pic.classList.remove("fade"); void pic.offsetWidth; pic.classList.add("fade"); });
  // the filters and the slot stay in view together once Upcoming has scrolled away; before that the slot shows only where it fits
  var fits = function () { var b = peek.getBoundingClientRect(); return b.top >= 0 && b.bottom <= window.innerHeight; };
  var show = function (row) {
    clearTimeout(hide);
    var im = row.querySelector(".pic img"), s = row.querySelector(".sum"), w = row.querySelector(".w > span"), t = row.querySelector(".t");
    if (!s || !fits()) return off();
    peek.classList.remove("dim");
    if (on !== row) {
      if (on) on.classList.remove("cur");
      row.classList.add("cur");
      title.textContent = t ? t.textContent.replace(/\s*↗\s*$/, "") : "";
      pic.src = im ? (im.currentSrc || im.src) : ""; pic.hidden = !im;
      where.textContent = w ? w.textContent : ""; on = row;
      settle(sum, s.textContent);
    }
    peek.classList.add("on");
  };
  // over other rows the last text stays, dimmed, so the slot does not blink
  Array.prototype.forEach.call(list.querySelectorAll(".ix:not(.txt)"), function (row) {
    row.addEventListener("mouseenter", function () { if (on) peek.classList.add("dim"); });
  });
  Array.prototype.forEach.call(list.querySelectorAll(".ix.txt"), function (row) {
    row.addEventListener("mouseenter", function () { show(row); });
    row.addEventListener("focusin", function () { show(row); });
    row.addEventListener("focusout", off);
  });
  list.addEventListener("mouseleave", function () { clearTimeout(hide); hide = setTimeout(off, 140); });
  list.addEventListener("ixview", off);
  window.addEventListener("scroll", function () { if (on && !fits()) off(); }, { passive: true });
})();
