/* Layout b: only acts when document.documentElement.dataset.layout === "b".
   "Readout": the page title decodes from characters (once per visit), a thermal image filter, a plain works
   index built from the cards, link rows, and re-composed work and workshops pages. No charts, gauges, counters
   or readouts (2026-12, the artist: no strange info graphics); at most one thing moves at a time. No libraries, no requests, no new words: everything shown is taken from
   the page itself. Runs before site.js (both deferred). */
(function () {
  var root = document.documentElement;
  if (root.dataset.layout !== "b") return;
  root.classList.add("b-js");

  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var still = mm("(prefers-reduced-motion: reduce)");
  var page = document.body.getAttribute("data-page") || "other";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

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

  /* ---- the page title decodes from characters, only on the first page of a visit ---- */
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

  /* ===================== page compositions ===================== */

  /* works: a plain sticky list of the titles beside the pictures; a row and its card light up together */
  if (page === "works") (function () {
    var grid = $(".grid.mosaic"), head = $(".page-head");
    if (!grid || !head) return;
    var nav = el("nav", "b-index"), ol = el("ol");
    nav.setAttribute("aria-label", head.querySelector("h1").textContent);
    $$(":scope > .card", grid).forEach(function (c) {
      var t = $(".cap .t", c), tt = "";
      if (t) Array.prototype.forEach.call(t.childNodes, function (n) { if (n.nodeType === 3) tt += n.nodeValue; });
      var ym = $(".cap > .mono:not(.with)", c);
      var li = el("li"), a = el("a");
      a.href = c.getAttribute("href");
      a.appendChild(el("span", "t", tt.trim()));
      a.appendChild(el("span", "y", ym ? (ym.textContent.match(/(?:19|20)\d\d(?:[–-](?:19|20)\d\d)?/) || [""])[0] : ""));
      li.appendChild(a); ol.appendChild(li);
      a.addEventListener("mouseenter", function () { c.classList.add("b-hot"); });
      a.addEventListener("mouseleave", function () { c.classList.remove("b-hot"); });
      c.addEventListener("mouseenter", function () { a.classList.add("b-hot"); });
      c.addEventListener("mouseleave", function () { a.classList.remove("b-hot"); });
    });
    nav.appendChild(ol);
    head.parentNode.insertBefore(nav, head.nextSibling);
  })();

  /* work page: title band, a screen (the first picture or video), the text with the details in a sticky
     column, then the rest of the pictures */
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
    if (meta) $$(":scope > dd", meta).forEach(function (dd) {
      var links = $$("a[href^='http']", dd);
      if (!links.length || dd.textContent.replace(/[\s·]/g, "") !== links.map(function (a) { return a.textContent; }).join("").replace(/\s/g, "")) return;
      var box = el("div", "b-go-list"), dt = dd.previousElementSibling;
      links.forEach(function (a) {
        var u = el("span", "u");
        try { var x = new URL(a.href); u.textContent = x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch (e) {}
        a.classList.add("b-go");
        a.appendChild(u);
        box.appendChild(a);
      });
      text.appendChild(box);
      if (dt && dt.tagName === "DT") meta.removeChild(dt);
      meta.removeChild(dd);
    });

    var screen = null, first = plates.firstElementChild;
    if (first) { screen = el("div", "plates b-screen"); screen.appendChild(first); }
    plates.classList.add("b-rest");

    $$("figure", screen || plates).concat(screen ? $$("figure", plates) : []).forEach(function (f) { f.classList.add("b-fig", "b-scan"); });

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

  /* decode the page title (after the re-compositions, so it sees the final DOM), once per visit */
  var seen = false;
  try { seen = sessionStorage.getItem("b-decoded") === "1"; sessionStorage.setItem("b-decoded", "1"); } catch (e) { seen = true; }
  if (!still && !seen) {
    var h = $(".page-title, .b-head h1, .work-info h1, .post-info h1");
    if (h) decode(h);
  }
})();
