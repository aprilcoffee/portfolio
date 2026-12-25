/* Layout a: only acts when document.documentElement.dataset.layout === "a".
   Catalogue variant: regroups the work and workshop pages into a head strip (.a-head: title | lead | data),
   a first plate (.a-hero, still inside a .plates box so site.js keeps click-to-enlarge), the text column and the
   other plates; on workshop pages the text is grouped by its sub-headings (.a-sec) so they can sit in the margin.
   Keeps the text column sticky only when it fits in the window. No visible text is added. */
(function () {
  if (document.documentElement.dataset.layout !== "a") return;
  var root = document.documentElement, page = document.body && document.body.getAttribute("data-page");

  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; return e; }
  function child(parent, sel) {
    for (var i = 0; i < parent.children.length; i++) if (parent.children[i].matches(sel)) return parent.children[i];
    return null;
  }

  // height of the sticky top bar, for everything that sticks under it
  var bar = document.getElementById("side");
  function setTop() { if (bar) root.style.setProperty("--a-top", (bar.offsetHeight + 16) + "px"); }
  setTop();

  if (page !== "work" && page !== "workshop") {
    window.addEventListener("resize", setTop);
    return;
  }
  var art = document.querySelector("article.work"), info = art && child(art, ".work-info"), plates = art && child(art, ".plates");
  if (!info) return;

  var head = el("header", "a-head"), t = el("div", "a-t"), l = el("div", "a-l"), m = el("div", "a-m");
  [".kicker", "h1", ".zh"].forEach(function (s) { var x = child(info, s); if (x) t.appendChild(x); });
  var lead = child(info, ".work-lead") || child(info, ".shop-sum");
  if (lead) l.appendChild(lead); else head.classList.add("no-lead");
  var meta = child(info, "dl.meta");
  if (meta) m.appendChild(meta);
  var tool = child(info, ".shop-tool");
  if (tool) m.appendChild(tool);
  head.appendChild(t);
  if (lead) head.appendChild(l);
  if (m.children.length) head.appendChild(m);
  art.insertBefore(head, art.firstChild);

  if (plates && plates.firstElementChild) {
    var hero = el("div", "plates a-hero");
    hero.appendChild(plates.firstElementChild);
    art.insertBefore(hero, info);
    if (!plates.children.length) plates.remove();
  } else if (plates && !plates.children.length) plates.remove();
  if (!art.querySelector(".plates")) art.classList.add("a-noplates");

  // workshop text: one group per sub-heading
  if (page === "workshop") {
    var prose = child(info, ".prose");
    if (prose) {
      var kids = Array.prototype.slice.call(prose.children), sec = null;
      kids.forEach(function (k) {
        if (!sec || k.tagName === "H3") { sec = el("div", "a-sec"); prose.appendChild(sec); }
        sec.appendChild(k);
      });
    }
  }

  // the text column sticks beside the pictures; when it is taller than the window it scrolls until its end is
  // in view and then stays (a negative top), so no empty strip opens beside a long run of pictures
  function stick() {
    setTop();
    info.classList.remove("a-stick");
    info.style.removeProperty("top");
    if (page !== "work" || window.innerWidth < 1025) return;
    var top = (bar ? bar.offsetHeight : 0) + 16;
    var pics = art.querySelectorAll(".plates"), h = 0;
    for (var i = 0; i < pics.length; i++) h += pics[i].offsetHeight;
    if (h < info.offsetHeight + 120) return;
    info.classList.add("a-stick");
    info.style.top = Math.min(top, window.innerHeight - info.offsetHeight - 32) + "px";
  }
  stick();
  window.addEventListener("load", stick);
  window.addEventListener("resize", stick);
})();
