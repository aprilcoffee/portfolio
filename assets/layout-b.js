/* Layout b: only acts when document.documentElement.dataset.layout === "b".
   "Readout": a heat engine (scroll and pointer warm the page from 41 °C, like the ASCII GPU on the home page),
   headings that decode from characters, a thermal image filter, a works index built from the cards, and
   re-composed work, workshop, about and workshops pages. No libraries, no requests, no new words: everything
   shown is taken from the page itself (numbers and symbols aside). Runs before site.js (both deferred). */
(function () {
  var root = document.documentElement;
  if (root.dataset.layout !== "b") return;
  root.classList.add("b-js");

  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var still = mm("(prefers-reduced-motion: reduce)");
  var fine = mm("(hover: hover) and (pointer: fine)");
  var page = document.body.getAttribute("data-page") || "other";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  var COOL = [64, 182, 230], HOT = [255, 66, 88];
  function heatRGB(t) {
    t = Math.max(0, Math.min(1, t));
    return "rgb(" + COOL.map(function (v, k) { return Math.round(v + (HOT[k] - v) * t); }).join(",") + ")";
  }

  /* ---- thermal filter (ironbow palette), used by CSS as filter: url(#b-thermal) ---- */
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  svg.innerHTML = '<filter id="b-thermal" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>' +
    '<feComponentTransfer><feFuncR type="table" tableValues="0 .12 .5 .88 1 1 1"/>' +
    '<feFuncG type="table" tableValues="0 0 .02 .2 .55 .85 1"/>' +
    '<feFuncB type="table" tableValues=".05 .45 .62 .3 0 .1 .9"/></feComponentTransfer></filter>';
  document.body.appendChild(svg);

  /* ---- header height (sticky elements sit under it) ---- */
  var side = $(".side");
  function measure() { if (side) root.style.setProperty("--b-top", side.offsetHeight + "px"); }
  measure();
  window.addEventListener("resize", measure, { passive: true });

  /* ---- years coloured by heat: old = cool blue, recent = hot red ---- */
  var NOW = new Date().getFullYear(), Y0 = 2012;
  function yearOf(s) { var m = String(s).match(/(?:19|20)\d\d/g); return m ? +m[m.length - 1] : 0; }
  function yearColor(y) { return heatRGB((y - Y0) / (NOW + 1 - Y0)); }
  $$(".card .cap > .mono:not(.with), .cv-row > .mono, .perf .by, .year-group > .mono, .text-row .y").forEach(function (e) {
    var y = yearOf(e.textContent);
    if (y) e.style.setProperty("--b-y", yearColor(y));
  });

  /* ---- index numbers on cards (decorative) ---- */
  function number(cards) {
    cards.forEach(function (c, i) {
      var t = $(".thumb", c);
      if (t && !$(".b-n", t)) { var n = el("span", "b-n", pad(i + 1)); n.setAttribute("aria-hidden", "true"); t.appendChild(n); }
    });
  }
  number($$(".grid.mosaic > .card"));
  number($$("#workshop-list .card"));
  number($$(".grid.friends > .card"));
  number($$(".home-selected .card"));

  /* ---- heat engine + readout ---- */
  var heat = 41, raf = 0, mx = 0, my = 0, lastY = window.scrollY;
  var ro = null;
  if (fine && window.innerWidth > 1024) {
    ro = el("div", "b-readout");
    ro.setAttribute("aria-hidden", "true");
    var langs = side && side.querySelector(".langs");
    if (langs) side.insertBefore(ro, langs); else ro = null;
  }
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    return h > 0 ? Math.max(0, Math.min(1, window.scrollY / h)) : 0;
  }
  function paint() {
    var t = (heat - 41) / (87 - 41), p = progress();
    root.style.setProperty("--b-heat", t.toFixed(3));
    root.style.setProperty("--b-heat-c", heatRGB(t));
    root.style.setProperty("--b-prog", p.toFixed(4));
    if (ro) {
      ro.innerHTML = "x " + ("000" + Math.round(mx)).slice(-4) + "  y " + ("000" + Math.round(my + window.scrollY)).slice(-5) +
        "  \u2195" + ("  " + Math.round(p * 100)).slice(-3) + "%  <i></i> <b>" + Math.round(heat) + "\u00b0C</b>";
    }
  }
  function loop() {
    raf = 0;
    heat += (41 - heat) * 0.025;
    if (heat < 41.2) heat = 41;
    paint();
    if (heat > 41) raf = requestAnimationFrame(loop);
  }
  function warm(d) {
    if (!still) heat = Math.min(87, heat + d);
    if (!raf) raf = requestAnimationFrame(loop);
  }
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    warm(Math.min(4, Math.abs(y - lastY) * 0.012));
    lastY = y;
  }, { passive: true });
  if (ro) window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; warm(0.08); }, { passive: true });
  paint();

  /* ---- headings decode from characters when they come into view ---- */
  var GLYPHS = "\u2593\u2592\u2591#%&@$01<>/\\_=+*:;";
  function decode(h) {
    var nodes = [], w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, null);
    while (w.nextNode()) if (w.currentNode.nodeValue.trim()) nodes.push(w.currentNode);
    if (!nodes.length) return;
    var orig = nodes.map(function (n) { return n.nodeValue; });
    var total = orig.join("").length, f = 0, steps = Math.min(28, 10 + total / 3);
    h.setAttribute("aria-label", h.textContent);
    function frame() {
      f++;
      var shown = Math.floor(total * f / steps), k = 0;
      nodes.forEach(function (n, j) {
        var s = orig[j], out = "";
        for (var i = 0; i < s.length; i++, k++) {
          var c = s[i];
          out += (k < shown || c === " " || c === "\n") ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        n.nodeValue = out;
      });
      if (f < steps) requestAnimationFrame(frame);
      else { nodes.forEach(function (n, j) { n.nodeValue = orig[j]; }); h.removeAttribute("aria-label"); }
    }
    requestAnimationFrame(frame);
  }

  /* ---- images drawn line by line as they come into view ---- */
  function reveal(list) {
    if (still || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.remove("b-wait");
        e.target.classList.add("b-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    list.forEach(function (x) {
      if (x.getBoundingClientRect().top > window.innerHeight) { x.classList.add("b-wait"); io.observe(x); }
    });
  }

  /* ===================== page compositions ===================== */

  /* works: a sticky index (histogram of years, sort, list) built from the cards */
  if (page === "works") (function () {
    var grid = $(".grid.mosaic"), head = $(".page-head");
    if (!grid || !head) return;
    var cards = $$(":scope > .card", grid);
    var data = cards.map(function (c, i) {
      var t = $(".cap .t", c), tt = "";
      if (t) Array.prototype.forEach.call(t.childNodes, function (n) { if (n.nodeType === 3) tt += n.nodeValue; });
      var ym = $(".cap > .mono:not(.with)", c), img = $(".thumb img", c);
      var src = img ? ((img.getAttribute("srcset") || "").split(",")[0].trim().split(" ")[0] || img.getAttribute("src")) : "";
      return { card: c, i: i, title: tt.trim(), year: ym ? yearOf(ym.textContent) : 0, src: src };
    });
    var nav = el("nav", "b-index");
    nav.setAttribute("aria-label", head.querySelector("h1").textContent);

    // histogram of works per year: a bar per year, click to filter
    var years = {}, maxc = 0;
    data.forEach(function (d) { if (d.year) { years[d.year] = (years[d.year] || 0) + 1; maxc = Math.max(maxc, years[d.year]); } });
    var ys = Object.keys(years).map(Number).sort();
    var hist = el("div", "b-hist"), active = 0;
    ys.forEach(function (y) {
      var b = el("button");
      b.type = "button";
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--h", years[y] / maxc);
      b.style.setProperty("--b-y", yearColor(y));
      var bar = el("i"); bar.setAttribute("aria-hidden", "true");
      b.appendChild(bar);
      b.appendChild(el("span", "", "'" + String(y).slice(2)));
      b.setAttribute("aria-label", y + " (" + years[y] + ")");
      b.addEventListener("click", function () {
        active = active === y ? 0 : y;
        $$("button", hist).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b && active === y)); });
        apply();
      });
      hist.appendChild(b);
    });

    // sort: original order, newest first, oldest first (labels are numbers only)
    var sorts = [["01\u2013" + pad(data.length), null],
                 [ys[ys.length - 1] + "\u2192" + ys[0], function (a, b) { return b.year - a.year || a.i - b.i; }],
                 [ys[0] + "\u2192" + ys[ys.length - 1], function (a, b) { return a.year - b.year || a.i - b.i; }]];
    var sortBox = el("div", "b-sort"), mode = 0;
    sorts.forEach(function (s, k) {
      var b = el("button", "", s[0]);
      b.type = "button";
      b.setAttribute("aria-pressed", String(k === 0));
      b.addEventListener("click", function () {
        mode = k;
        $$("button", sortBox).forEach(function (o, j) { o.setAttribute("aria-pressed", String(j === k)); });
        apply();
      });
      sortBox.appendChild(b);
    });

    var ol = el("ol");
    data.forEach(function (d) {
      var li = el("li"), a = el("a");
      a.href = d.card.getAttribute("href");
      var n = el("span", "n", pad(d.i + 1)); n.setAttribute("aria-hidden", "true");
      var y = el("span", "y", d.year || "");
      if (d.year) y.style.setProperty("--b-y", yearColor(d.year));
      a.appendChild(n); a.appendChild(el("span", "t", d.title)); a.appendChild(y);
      li.appendChild(a); ol.appendChild(li);
      d.li = li; d.a = a;
      // hovering a row lights its card (and shows a thermal preview); hovering a card lights its row
      a.addEventListener("mouseenter", function () { d.card.classList.add("b-hot"); peekOn(d); });
      a.addEventListener("mouseleave", function () { d.card.classList.remove("b-hot"); peekOff(); });
      a.addEventListener("focus", function () { d.card.classList.add("b-hot"); });
      a.addEventListener("blur", function () { d.card.classList.remove("b-hot"); });
      d.card.addEventListener("mouseenter", function () { a.classList.add("b-hot"); });
      d.card.addEventListener("mouseleave", function () { a.classList.remove("b-hot"); });
    });
    nav.appendChild(hist); nav.appendChild(sortBox); nav.appendChild(ol);
    head.parentNode.insertBefore(nav, head.nextSibling);

    var peek = null;
    function peekOn(d) {
      if (!fine || !d.src) return;
      if (!peek) { peek = el("div", "b-peek"); peek.setAttribute("aria-hidden", "true"); peek.appendChild(el("img")); document.body.appendChild(peek); }
      peek.firstChild.src = d.src;
      var r = d.a.getBoundingClientRect();
      peek.style.left = Math.round(r.right + 16) + "px";
      peek.style.top = Math.round(Math.min(window.innerHeight - 200, Math.max(70, r.top - 60))) + "px";
      peek.classList.add("on");
    }
    function peekOff() { if (peek) peek.classList.remove("on"); }

    function apply() {
      var list = data.slice();
      if (sorts[mode][1]) list.sort(sorts[mode][1]);
      list.forEach(function (d, k) {
        var show = !active || d.year === active;
        d.card.hidden = !show; d.li.hidden = !show;
        d.card.style.order = k;
        ol.appendChild(d.li);
      });
    }
  })();

  /* work page: title band, a screen (the first picture or video), the text with a sticky readout and a
     frame index, then the rest of the pictures as a contact sheet */
  if (page === "work") (function () {
    var art = $("article.work"), info = $(".work-info", art), plates = $(".plates", art);
    if (!art || !info || !plates) return;
    var head = el("header", "b-head"), hl = el("div"), body = el("div", "b-body"), text = el("div", "b-text"), aside = el("aside", "b-side");
    var h1 = $(":scope > h1", info), zh = $(":scope > .zh", info), lead = $(":scope > .work-lead", info), meta = $(":scope > dl.meta", info);
    if (h1) hl.appendChild(h1);
    if (zh) hl.appendChild(zh);
    head.appendChild(hl);
    if (lead) head.appendChild(lead);
    while (info.firstChild) text.appendChild(info.firstChild);
    if (meta) aside.appendChild(meta);

    var screen = null, first = plates.firstElementChild;
    if (first) { screen = el("div", "plates b-screen"); screen.appendChild(first); }
    plates.classList.add("b-rest");

    // frame numbers on every picture, and a small index of them in the readout column
    var figs = $$("figure", screen || plates).concat(screen ? $$("figure", plates) : []);
    var frames = el("nav", "b-frames");
    frames.setAttribute("aria-hidden", "true");
    figs.forEach(function (f, i) {
      var img = $("img", f);
      f.id = f.id || "b-f" + (i + 1);
      f.classList.add("b-fig", "b-scan");
      var n = el("span", "b-n", pad(i + 1) + "/" + pad(figs.length)); n.setAttribute("aria-hidden", "true");
      f.appendChild(n);
      if (!img || figs.length < 3) return;
      var a = el("a"), t = el("img");
      a.href = "#" + f.id; a.tabIndex = -1;
      t.src = (img.getAttribute("srcset") || "").split(",")[0].trim().split(" ")[0] || img.getAttribute("src");
      t.alt = ""; t.loading = "lazy"; t.decoding = "async";
      a.appendChild(t); a.appendChild(el("span", "", pad(i + 1)));
      frames.appendChild(a);
    });
    if (frames.children.length) aside.appendChild(frames);

    body.appendChild(text);
    if (aside.children.length) body.appendChild(aside);
    art.insertBefore(head, info);
    if (screen) art.insertBefore(screen, info);
    art.insertBefore(body, info);
    art.removeChild(info);
    art.insertBefore(plates, body.nextSibling);
    art.classList.add("b-re");
  })();

  if (page === "workshop") $$(".plates figure").forEach(function (f) { f.classList.add("b-scan"); f.style.position = "relative"; });

  /* talks, workshops & writing: the jump bar marks the section in view */
  if (page === "workshops" && "IntersectionObserver" in window) (function () {
    var links = $$(".jump-bar a[href^='#']"), map = {};
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) map[s.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("on", a === map[e.target.id]); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  })();

  /* about: each CV link shows how much of its section has been read */
  if (page === "about") (function () {
    var links = $$(".about-side .cv-nav a[href^='#']").map(function (a) { return [a, document.getElementById(a.getAttribute("href").slice(1))]; })
      .filter(function (x) { return x[1]; });
    if (!links.length) return;
    var tick = 0;
    function upd() {
      tick = 0;
      var line = window.innerHeight * 0.6;
      links.forEach(function (x) {
        var r = x[1].getBoundingClientRect();
        x[0].style.setProperty("--p", Math.max(0, Math.min(1, (line - r.top) / Math.max(1, r.height))).toFixed(3));
      });
    }
    window.addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true });
    upd();
  })();

  /* decode and reveal (after the re-compositions, so they see the final DOM) */
  if (!still && "IntersectionObserver" in window) {
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { decode(e.target); dio.unobserve(e.target); } });
    });
    $$(".page-title, .b-head h1, .work-info h1, .post-info h1, .sub-head h2, .cv .cv-sec h2, .b-text .version h2").forEach(function (h) { dio.observe(h); });
  }
  reveal($$(".card .thumb, .plates > figure, .plates > .prow, .plates .cols figure, .perf-card .thumb"));
})();
