/* Small p5.js sketches used as quiet graphic elements.
   field  — home: a drifting field of characters. The characters are ordered by how much of
            their box they fill, measured with the Monte Carlo method from the 2019 post
            "Processing 蒙地卡羅演算法做文字動畫". The mouse raises the density locally,
            and uncovers titles hidden in the field (site.hidden_links), in water blue;
            a revealed title can be clicked and opens its page.
   tree   — About: a tree of characters grown from a model of the bio (the sketch fractalWords).
   crack  — works: a performance thumbnail cut into tiles that slide apart and snap back (the crackRect sketches).
   waves  — blog list: one of the sine and cosine sketches (atanLines, opArt, lineSping, sinwave) per visit,
            named underneath; a click shows the next.
   grid   — 404: a grid of points thrown into depth and called back, a few crosshairs reading out
            where they are (the 2019 sketches Hello / cw, first driven by sound).
   signal — footer: a thin noise line, like an oscilloscope left running. */
(function () {
  'use strict';
  if (!window.p5) return;

  var INK = [20, 20, 20];
  var RED = [228, 3, 46];
  var BLUE = [22, 170, 222];   // water blue, only for the hidden keywords
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // characters and their ink density (% of the glyph box), from the post
  var CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ~!@#$%^&*()-+ '.split('');
  var DENS = [4.595, 5.98, 3.475, 5.964, 4.46, 3.819, 6.538, 5.446, 2.25, 3.421, 5.131, 2.788, 7.01, 4.547, 4.703,
    5.808, 5.809, 2.502, 3.456, 3.181, 4.626, 3.487, 6.27, 3.945, 4.296, 4.2, 6.145, 7.078, 5.328, 7.283, 5.367,
    4.456, 6.068, 6.606, 2.782, 3.793, 5.865, 3.744, 9.116, 7.354, 7.154, 5.516, 8.077, 6.755, 4.99, 4.363, 5.898,
    4.961, 9.212, 5.624, 4.408, 5.674, 1.737, 2.119, 7.047, 5.383, 5.19, 6.321, 2.727, 7.452, 1.506, 2.689, 2.71,
    1.173, 2.911, 0.0];
  var RAMP = CHARS.map(function (c, i) { return [DENS[i], c]; })
    .sort(function (a, b) { return a[0] - b[0]; })
    .map(function (d) { return d[1]; });

  // p5 quotes a font value that has a space in it, so keep only the family names without one
  function monoFont() {
    return (getComputedStyle(document.body).getPropertyValue('--mono') || '').split(',')
      .map(function (f) { return f.trim().replace(/["']/g, ''); }).filter(function (f) { return f && !/\s/.test(f); }).join(',') || 'monospace';
  }

  // pause sketches that are off screen
  function watch(el, p) {
    if (!('IntersectionObserver' in window) || still) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) p.loop(); else p.noLoop(); });
    }).observe(el);
  }

  var sketches = {
    field: function (el) {
      return function (p) {
        var cell, cols, rows, t = 0, mx = -9999, my = -9999, font;
        var WORDS = [], placed = [], at = {};
        try { WORDS = JSON.parse(el.getAttribute('data-words') || '[]'); } catch (e) {}

        // scatter the keywords over the grid, a few cells apart, same layout on every visit
        function place() {
          placed = []; at = {};
          p.randomSeed(85227);
          var taken = {}, o = el.getBoundingClientRect();
          // titles under the chat box or the statement could not be read
          Array.prototype.forEach.call(el.parentNode.querySelectorAll('.ask, .home-statement span'), function (b) {
            var r = b.getBoundingClientRect(), rh = cell * 1.25;
            for (var j = Math.floor((r.top - o.top) / rh); j <= Math.ceil((r.bottom - o.top) / rh); j++)
              for (var i = Math.floor((r.left - o.left) / cell); i <= Math.ceil((r.right - o.left) / cell); i++) taken[j + ',' + i] = 1;
          });
          WORDS.forEach(function (w) {
            if (typeof w === 'string') w = { t: w };
            var chars = Array.from(w.t || ''), n = chars.length;
            if (!n) return;
            if (n + 4 > cols) return;
            for (var tries = 0; tries < 400; tries++) {
              var j = 2 + Math.floor(p.random(Math.max(1, rows - 4)));
              var i = 2 + Math.floor(p.random(Math.max(1, cols - n - 4)));
              var free = true;
              for (var dj = -2; dj <= 2 && free; dj++)
                for (var di = -2; di < n + 2 && free; di++) if (taken[(j + dj) + ',' + (i + di)]) free = false;
              if (!free) continue;
              var word = { x: (i + (n - 1) / 2) * cell, y: j * cell * 1.25, a: 0, w: n * cell, u: w.u || '' };
              chars.forEach(function (c, k) { taken[j + ',' + (i + k)] = 1; at[j + ',' + (i + k)] = [word, c]; });
              placed.push(word);
              return;
            }
          });
          el.setAttribute('data-placed', placed.length);  // how many titles fit on this screen
        }
        // the page is sized in rem (87.5% on desktop), so the field scales with it
        var k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
        function size() {
          cell = (el.clientWidth / k < 700 ? 13 : 16) * k;
          p.resizeCanvas(el.clientWidth, el.clientHeight);
          cols = Math.ceil(p.width / cell) + 1;
          rows = Math.ceil(p.height / (cell * 1.25)) + 1;
          place();
        }
        p.setup = function () {
          var c = p.createCanvas(el.clientWidth, el.clientHeight);
          c.parent(el);
          font = (getComputedStyle(document.body).getPropertyValue('--mono') || 'monospace').trim();
          p.textFont(font);
          p.textAlign(p.CENTER, p.CENTER);
          p.frameRate(24);
          p.noiseDetail(3, 0.45);
          size();
          if (still) p.noLoop();
          watch(el, p);
        };
        p.windowResized = size;
        p.mouseMoved = function () { mx = p.mouseX; my = p.mouseY; };
        p.touchMoved = function () { mx = p.mouseX; my = p.mouseY; };
        p.touchStarted = function () { mx = p.mouseX; my = p.mouseY; };

        // the revealed title under a point (canvas coordinates), if it has a link
        function linkAt(x, y) {
          for (var q = 0; q < placed.length; q++) {
            var w = placed[q];
            if (w.u && w.a > 0.5 && Math.abs(x - w.x) < w.w / 2 + cell * 0.3 && Math.abs(y - w.y) < cell * 0.9) return w;
          }
          return null;
        }
        // clicks pass through the text and the chat box above the field, so listen on the whole hero
        // and leave real controls (links, buttons, the chat input) alone
        var hero = el.parentNode;
        hero.addEventListener('click', function (e) {
          if (e.target.closest && e.target.closest('a, button, input, textarea, select, label, form')) return;
          var r = el.getBoundingClientRect(), w = linkAt(e.clientX - r.left, e.clientY - r.top);
          if (w) window.location.href = w.u;
        });
        p.draw = function () {
          p.clear();
          p.textSize(cell * 0.78);
          // a keyword fades in while the pointer is near it, and fades out again
          placed.forEach(function (w) {
            var d = Math.sqrt((w.x - mx) * (w.x - mx) + (w.y - my) * (w.y - my));
            var target = Math.max(0, Math.min(1, (190 * k - d) / (110 * k)));
            w.a += (target - w.a) * 0.18;
          });
          var rh = cell * 1.25, hot = null, best = 1e9;
          for (var j = 0; j < rows; j++) {
            for (var i = 0; i < cols; i++) {
              var x = i * cell, y = j * rh;
              var kw = at[j + ',' + i];
              if (kw && kw[0].a > 0.03) {
                p.fill(BLUE[0], BLUE[1], BLUE[2], 255 * kw[0].a);
                p.text(kw[1], x, y);
                continue;
              }
              var v = p.noise(i * 0.06, j * 0.075, t);
              var d2 = (x - mx) * (x - mx) + (y - my) * (y - my);
              v += 0.55 * Math.exp(-d2 / (2 * 130 * 130));
              v = Math.min(1, Math.max(0, (v - 0.32) * 1.7));
              if (v < 0.04) continue;
              var ch = RAMP[Math.min(RAMP.length - 1, Math.floor(v * v * RAMP.length))];
              p.fill(INK[0], INK[1], INK[2], 14 + v * 115);
              p.text(ch, x, y);
              if (d2 < best) { best = d2; hot = [x, y, ch]; }
            }
          }
          // the one red character sits under the pointer
          if (hot && best < cell * cell * 4) {
            p.fill(RED[0], RED[1], RED[2]);
            p.text(hot[2] === ' ' ? '#' : hot[2], hot[0], hot[1]);
          }
          hero.style.cursor = linkAt(mx, my) ? 'pointer' : '';
          t += 0.006;
        };
      };
    },

    // About, under the list of CV sections: a tree whose nodes are characters (the sketch "fractalWords").
    // Each node is drawn from a small two-character model of the bio above, so a path from the root reads
    // almost like that bio; one path at a time is traced in red and spelled out below the tree.
    tree: function (el) {
      return function (p) {
        var text = (el.getAttribute('data-text') || '').replace(/\s+/g, ' ');
        var chars = Array.from(text), model = {}, nodes = [], path = [], k = 0, font, fs, room;
        for (var i = 0; i + 2 < chars.length; i++) {
          var key = chars[i] + chars[i + 1];
          (model[key] = model[key] || []).push(chars[i + 2]);
        }
        function next(a, b) {
          var m = model[a + b];
          if (!m) { var s = Math.floor(p.random(chars.length - 2)); return [chars[s + 1], 0.02]; }
          var c = m[Math.floor(p.random(m.length))], n = 0;
          m.forEach(function (x) { if (x === c) n++; });
          return [c, n / m.length];
        }
        // grow like the original roots: each branch walks, thins and now and then forks into a new node
        function build() {
          var s = Math.floor(p.random(chars.length - 2));
          nodes = [{ x: p.width / 2, y: p.height - 2 * fs, c: chars[s + 1], a: chars[s], f: -1, r: 1, w: 1 }];
          var R = [{ x: p.width / 2, y: p.height - 2 * fs, R: p.height / 9, ang: 270, i: 0 }];
          for (var step = 0; step < 500 && R.length && nodes.length < 110; step++) {
            for (var j = R.length - 1; j >= 0; j--) {
              var r = R[j];
              r.x += r.R * 0.1 * Math.cos(p.radians(r.ang + p.random(-5, 5)));
              r.y += r.R * 0.1 * Math.sin(p.radians(r.ang + p.random(-5, 5)));
              r.R *= p.random(0.985, 0.995);
              if (r.x < fs || r.x > p.width - fs || r.y < fs) { R.splice(j, 1); continue; }
              if (p.random(50) > 48.2) {
                var par = nodes[r.i], nx = next(par.a, par.c);
                nodes.push({ x: r.x, y: r.y, c: nx[0], a: par.c, f: r.i, r: r.R, w: nx[1] });
                R.push({ x: r.x, y: r.y, R: r.R - 0.03, ang: r.ang + p.random(-42, 42), i: nodes.length - 1 });
                r.i = nodes.length - 1;
              }
              if (r.R < 2) R.splice(j, 1);
            }
          }
          pick();
        }
        function pick() {
          path = [];
          var n = Math.floor(p.random(nodes.length * 0.6, nodes.length));
          while (n >= 0) { path.unshift(n); n = nodes[n].f; }
          k = 0;
        }
        // only where the column has room below the list; the column itself never grows
        function size() {
          var side = el.parentNode, max = parseFloat(getComputedStyle(side).maxHeight) || side.clientHeight;
          el.style.height = '0px';
          el.style.marginTop = '';
          room = Math.floor(max - (el.getBoundingClientRect().top - side.getBoundingClientRect().top + side.scrollTop) - 8);
          var h = room >= 150 ? Math.min(room, 320) : 0;
          el.style.height = h + 'px';
          el.style.marginTop = h ? '' : '0';
          p.resizeCanvas(Math.max(1, el.clientWidth), Math.max(1, h));
          if (h) build();
        }
        p.setup = function () {
          p.createCanvas(1, 1).parent(el);
          font = monoFont();
          fs = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.75;
          p.textFont(font);
          p.frameRate(20);
          size();
          if (still) { k = 1e9; p.redraw(); p.noLoop(); }
          watch(el, p);
        };
        p.windowResized = size;
        p.draw = function () {
          p.clear();
          if (!nodes.length || p.height < 2) return;
          p.textAlign(p.CENTER, p.CENTER);
          nodes.forEach(function (n) {
            if (n.f < 0) return;
            var f = nodes[n.f];
            // a likelier next character draws a heavier branch
            p.stroke(INK[0], INK[1], INK[2], 30 + 60 * n.w);
            p.strokeWeight(0.5 + 0.9 * n.w);
            p.line(n.x, n.y, f.x, f.y);
          });
          p.noStroke();
          nodes.forEach(function (n) {
            p.fill(INK[0], INK[1], INK[2], 110);
            p.textSize(fs * (0.8 + 0.3 * n.w));
            p.text(n.c, n.x, n.y);
          });
          var shown = Math.min(path.length, Math.floor(k)), word = '';
          for (var i = 0; i < shown; i++) {
            var n = nodes[path[i]];
            if (i) {
              var f = nodes[path[i - 1]];
              p.stroke(RED[0], RED[1], RED[2]);
              p.strokeWeight(1.5);
              p.line(n.x, n.y, f.x, f.y);
              p.noStroke();
            }
            p.fill(255);
            p.rect(n.x - fs * 0.45, n.y - fs * 0.55, fs * 0.9, fs * 1.1);
            p.fill(RED[0], RED[1], RED[2]);
            p.textSize(fs);
            p.text(n.c, n.x, n.y);
            word += n.c;
          }
          p.textAlign(p.LEFT, p.BOTTOM);
          p.textSize(fs);
          p.fill(RED[0], RED[1], RED[2]);
          p.text(word, 0, p.height - 2);
          k += 0.12;
          if (k > path.length + 24) { if (p.random() < 0.25) build(); else pick(); }
        };
      };
    },

    // Works, the empty cells after the last performance: a recording's thumbnail cut into tiles that slide
    // along tan() curves and snap back (the "crack" sketches). Hovering a recording queues it next.
    crack: function (el) {
      return function (p) {
        var pics = [], cur = 0, queued = -1, img = null, tiles = [], cols, rows, fix, t0 = 0;
        var thumbs = Array.prototype.slice.call(el.parentNode.querySelectorAll('.perf-item .thumb img'));
        function loadPic(i) {
          var im = thumbs[i], set = im && (im.getAttribute('srcset') || '').split(',').pop().trim().split(' ')[0];
          var src = set || (im && (im.currentSrc || im.src));  // the largest file: the cell is wider than a thumbnail
          if (!src) return;
          p.loadImage(src, function (im) { img = im; cur = i; if (still) p.redraw(); });
        }
        function grid() {
          var w = p.width, h = p.height;
          fix = Math.max(8, Math.round(w / 48));
          cols = Math.ceil(w / fix); rows = Math.ceil(h / fix);
          tiles = [];
          for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++)
            tiles.push({ x: x, y: y, cx: x * fix, cy: y * fix, e: p.random(0.1, 1) });
        }
        function size() {
          p.resizeCanvas(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight));
          grid();
        }
        p.setup = function () {
          p.createCanvas(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)).parent(el);
          p.frameRate(30);
          p.noStroke();
          grid();
          loadPic(0);
          thumbs.forEach(function (im, i) {
            var card = im.closest('.perf-item');
            if (card) card.addEventListener('mouseenter', function () { queued = i; });
          });
          if (still) p.noLoop();
          watch(el, p);
        };
        p.windowResized = size;
        p.draw = function () {
          p.background(INK[0], INK[1], INK[2]);
          if (!img) return;
          var f = p.frameCount - t0, cycle = 150, go = !still && (f % cycle) < 60;
          // the next recording comes in while the tiles are apart
          if (f % cycle === 30) { var n = queued >= 0 ? queued : (cur + 1) % thumbs.length; queued = -1; loadPic(n); }
          // cover the cell with the picture, cropped like the thumbnails
          p.tint(255, 150);  // sits back on the dark band, behind the recordings themselves
          var s = Math.max(p.width / img.width, p.height / img.height), ox = (img.width - p.width / s) / 2, oy = (img.height - p.height / s) / 2;
          tiles.forEach(function (q) {
            var tx = q.x * fix, ty = q.y * fix;
            if (go) {
              tx -= 0.03 * p.width * Math.tan(p.radians(q.y * 3 + f / 0.37));
              ty -= 0.03 * p.width * Math.tan(p.radians(q.y * 3 + f / 0.7));
            }
            q.cx += (tx - q.cx) * q.e;
            q.cy += (ty - q.cy) * q.e;
            p.image(img, q.cx, q.cy, fix + 0.5, fix + 0.5, ox + q.x * fix / s, oy + q.y * fix / s, fix / s, fix / s);
          });
        };
      };
    },

    // Blog list: one of the artist's sine and cosine sketches per visit, a click shows the next
    waves: function (el) {
      return function (p) {
        var cap, pick, fade = function (w, r0) {
          // fade out towards the edge, so no square shows
          var ctx = p.drawingContext, g = ctx.createRadialGradient(w / 2, w / 2, r0, w / 2, w / 2, w / 2);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalCompositeOperation = 'destination-in';
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, w);
          ctx.globalCompositeOperation = 'source-over';
        };
        var spin = [];
        var SET = [
          { name: 'atanLines', year: 2015, draw: function (w, f) {
            // a line along each tangent of a circle; at this size few, darker lines keep the weave visible
            var R = w * 0.2, L = w * 0.75, o = f * 0.15, lean = p.radians(20 * Math.sin(f * 0.01));
            p.stroke(INK[0], INK[1], INK[2], 55);
            p.strokeWeight(0.6);
            for (var i = 0; i < 360; i += 3) {
              var a = p.radians(i + o), x = w / 2 + R * Math.sin(a), y = w / 2 + R * Math.cos(a), t = Math.atan2(-Math.sin(a), Math.cos(a)) + lean;
              var c = Math.cos(t + p.QUARTER_PI) * L, s = Math.sin(t + p.QUARTER_PI) * L;
              p.line(x - c, y - s, x + c, y + s);
            }
            fade(w, w * 0.3);
          } },
          { name: 'opArt', year: 2015, draw: function (w, f) {
            // a dot grid, each dot circling with a phase taken from its x and y
            var g = w / 9, r = g * 0.45, d = Math.max(2, w * 0.016);
            p.noStroke();
            p.fill(INK[0], INK[1], INK[2]);
            for (var i = -1; i <= 10; i++) for (var j = -1; j <= 10; j++)
              p.ellipse(i * g + r * Math.sin(p.radians(f + j * 30)), j * g + r * Math.cos(p.radians(f + i * 30)), d, d);
            fade(w, w * 0.32);
          } },
          { name: 'lineSping', year: 2016, draw: function (w, f) {
            // two spiral spheres of points; each point of the first is tied to a partner that slides along
            var N = 240, k = w / 640, ry = f * 0.006, c = Math.cos(ry), sn = Math.sin(ry);
            if (!spin.length) for (var r = 0; r < 2; r++) for (var s0 = 0; s0 < N; s0++) spin.push({ R: r ? 150 : 350, I: s0 * 6 });
            spin.forEach(function (q) {
              var a = p.radians(q.I + f), t = p.radians(4 * q.I + f * 0.25), R = q.R + 30 * Math.sin(p.radians(f + q.I));
              var x = R * Math.sin(a) * Math.cos(t), y = R * Math.sin(t), z = R * Math.cos(a) * Math.cos(t);
              var X = x * c + z * sn, Z = -x * sn + z * c, m = 900 / (1300 - Z);
              q.x = w / 2 + X * m * k; q.y = w / 2 + y * m * k;
            });
            var off = Math.floor(Math.abs(Math.sin(p.radians(f * 0.15))) * N);
            p.strokeWeight(0.6);
            for (var i = 0; i < N; i++) {
              if (i < N / 2) p.stroke(INK[0], INK[1], INK[2], 40); else p.stroke(RED[0], RED[1], RED[2], 45);
              p.line(spin[i].x, spin[i].y, spin[i + off].x, spin[i + off].y);
            }
          } },
          { name: 'sinwave', year: 2026, draw: function (w, f) {
            // a hundred lines, their two ends each driven by its own pair of sin and cos
            var k = w / 820;
            p.strokeWeight(0.7);
            for (var i = 0; i < 100; i++) {
              p.stroke(INK[0], INK[1], INK[2], 20 + i * 1.6);
              p.line(w / 2 + k * 300 * Math.sin(i * 0.01 + f * 0.13), w / 2 + k * 240 * Math.cos(i * 0.035 + f * 0.073),
                w / 2 + k * 123 * Math.sin(i * 0.03 + f * 0.239), w / 2 + k * 394 * Math.cos(i * 0.01 + f * 0.12));
            }
          } }
        ];
        function show(i) {
          pick = (i + SET.length) % SET.length;
          if (cap) cap.textContent = SET[pick].name + ', ' + SET[pick].year;
          if (still) p.redraw();
        }
        function size() { var w = Math.max(1, el.clientWidth); p.resizeCanvas(w, w); }
        p.setup = function () {
          var w = Math.max(1, el.clientWidth);
          p.createCanvas(w, w).parent(el);
          cap = document.createElement('span');
          cap.className = 'fx-cap mono';
          el.appendChild(cap);
          p.canvas.addEventListener('click', function () { show(pick + 1); });
          p.frameRate(30);
          show(Math.floor(Math.random() * SET.length));
          if (still) p.noLoop();
          watch(el, p);
        };
        p.windowResized = size;
        p.draw = function () {
          p.clear();
          SET[pick].draw(p.width, still ? 60 : p.frameCount);
        };
      };
    },

    // 404: the grid holds still first, so the links are read; then it is thrown and called back
    grid: function (el) {
      return function (p) {
        var P = [], marks = [], cons = [], G, fs, t = 0, out = false, cam = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 };
        function build() {
          var w = p.width, h = p.height;
          G = w < 600 ? 14 : 18;
          P = [];
          for (var x = G / 2; x < w; x += G) for (var y = G / 2; y < h; y += G)
            P.push({ gx: x, gy: y, x: x, y: y, z: 0, tx: x, ty: y, tz: 0 });
          // six crosshairs, one in each sixth of the width
          var rows = Math.ceil((h - G / 2) / G);
          marks = [];
          for (var i = 0; i < 6; i++) {
            var col = Math.floor((i + p.random(0.2, 0.8)) * P.length / rows / 6);
            marks.push(Math.min(P.length - 1, col * rows + Math.floor(p.random(1, Math.max(2, rows - 2)))));
          }
          cons = [];
        }
        function throwOut() {
          P.forEach(function (q) { q.tx = p.random(p.width); q.ty = p.random(p.height); q.tz = p.random(-1200, 500); });
          cam.tx = p.random(-40, 40); cam.ty = p.random(-30, 30); cam.tz = p.random(-120, 120);
          for (var j = 0; j < 6; j++) cons[j] = Math.floor(p.random(P.length));
        }
        function callBack() {
          P.forEach(function (q) { q.tx = q.gx; q.ty = q.gy; q.tz = p.random(-4, 4); });
          cam.tx = cam.ty = cam.tz = 0;
          cons = [];
        }
        function size() {
          p.resizeCanvas(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight));
          build();
        }
        p.setup = function () {
          p.createCanvas(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)).parent(el);
          p.textFont(monoFont());
          fs = parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.7;
          p.frameRate(30);
          build();
          if (still) p.noLoop();
          watch(el, p);
        };
        p.windowResized = size;
        p.draw = function () {
          p.clear();
          t++;
          if (!still && t % 120 === 0 && (out || t > 150)) { out = !out; if (out) throwOut(); else callBack(); }
          cam.x += (cam.tx - cam.x) * 0.05; cam.y += (cam.ty - cam.y) * 0.05; cam.z += (cam.tz - cam.z) * 0.05;
          var cx = p.width / 2, cy = p.height / 2, D = 700;
          p.stroke(INK[0], INK[1], INK[2], 120);
          p.strokeWeight(1.3);
          P.forEach(function (q) {
            q.x += (q.tx - q.x) * 0.07; q.y += (q.ty - q.y) * 0.07; q.z += (q.tz - q.z) * 0.07;
            var k = D / (D - q.z + cam.z);
            q.sx = cx + (q.x - cx - cam.x) * k;
            q.sy = cy + (q.y - cy - cam.y) * k;
            p.point(q.sx, q.sy);
          });
          p.stroke(INK[0], INK[1], INK[2], 150);
          p.strokeWeight(0.7);
          for (var j = 0; j + 1 < cons.length; j++) p.line(P[cons[j]].sx, P[cons[j]].sy, P[cons[j + 1]].sx, P[cons[j + 1]].sy);
          p.textSize(fs);
          p.textAlign(p.LEFT, p.TOP);
          marks.forEach(function (i) {
            var q = P[i];
            p.stroke(RED[0], RED[1], RED[2]);
            p.strokeWeight(1);
            p.line(q.sx - 5, q.sy, q.sx + 5, q.sy);
            p.line(q.sx, q.sy - 5, q.sx, q.sy + 5);
            p.noStroke();
            p.fill(INK[0], INK[1], INK[2], 170);
            p.text(q.x.toFixed(1) + '\n' + q.y.toFixed(1), q.sx + 6, q.sy + 4);
          });
        };
      };
    },

    signal: function (el) {
      return function (p) {
        var t = 0, energy = 0;
        p.setup = function () {
          var c = p.createCanvas(el.clientWidth, el.clientHeight);
          c.parent(el);
          p.frameRate(30);
          p.noFill();
          if (still) p.noLoop();
          window.addEventListener('mousemove', function () { energy = Math.min(1, energy + 0.02); }, { passive: true });
        };
        p.windowResized = function () { p.resizeCanvas(el.clientWidth, el.clientHeight); };
        p.draw = function () {
          p.clear();
          p.stroke(INK[0], INK[1], INK[2], 150);
          p.strokeWeight(1);
          var mid = p.height / 2, amp = p.height * (0.18 + 0.3 * energy);
          p.beginShape();
          for (var x = 0; x <= p.width; x += 2) {
            var n = p.noise(x * 0.018, t) - 0.5;
            var s = Math.sin(x * 0.09 + t * 14) * 0.18 * energy;
            p.vertex(x, mid + (n + s) * 2 * amp);
          }
          p.endShape();
          energy *= 0.97;
          t += 0.012;
        };
      };
    }
  };

  document.querySelectorAll('[data-effect]').forEach(function (el) {
    var make = sketches[el.getAttribute('data-effect')];
    if (make && el.getClientRects().length) new window.p5(make(el));  // visible (fixed elements included)
  });
})();
