/* Layout a: only acts when document.documentElement.dataset.layout === "a".
   Catalogue variant: regroups the work and workshop pages into a head strip (.a-head: title | lead | data),
   a first plate (.a-hero, still inside a .plates box so site.js keeps click-to-enlarge), the text column and the
   other plates; on workshop pages the text is grouped by its sub-headings (.a-sec) so they can sit in the margin.
   Upcoming rows get a year column; the work page title gets one grey line from its own data. */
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

  // upcoming dates (home, talks page), as on annaridler.com/upcoming: the year in its own column, then a grey
  // line with day, month and kind, then the description
  Array.prototype.forEach.call(document.querySelectorAll("#upcoming .ev-list .cv-row, .home-news .ev-list .cv-row"), function (row) {
    var when = child(row, ".when"), desc = when && when.nextElementSibling;
    if (!when || !desc) return;
    var year = child(when, "small"), kind = child(desc, ".kind");
    if (year) { year.classList.add("a-year"); row.insertBefore(year, when); }
    if (kind) when.appendChild(kind);
    row.classList.add("a-ev");
  });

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
  // work pages: one grey line under the title, "type, year", made from the first two rows of the data table
  // (philippschmitt.com); those two rows then leave the table, unless nothing else would be left in it
  if (page === "work" && meta) {
    var dd = meta.querySelectorAll(":scope > dd"), dt = meta.querySelectorAll(":scope > dt");
    if (dd.length >= 2 && dt.length >= 2) {
      var line = el("p", "a-line");
      line.textContent = dd[1].textContent + (/^zh/.test(root.lang) ? "，" : ", ") + dd[0].textContent;
      t.appendChild(line);
      if (dd.length > 2) [dt[0], dd[0], dt[1], dd[1]].forEach(function (x) { x.classList.add("a-dup"); });
    }
  }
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

  // credits read as a short section (label over a hairline, then the text), open from the start; still a toggle
  var credits = child(art, "details.credits");
  if (credits) credits.open = true;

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

  window.addEventListener("resize", setTop);
})();
