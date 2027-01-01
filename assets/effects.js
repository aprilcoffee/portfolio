/* Small p5.js sketches used as quiet graphic elements.
   field  — home: a drifting field of characters. The characters are ordered by how much of
            their box they fill, measured with the Monte Carlo method from the 2019 post
            "Processing 蒙地卡羅演算法做文字動畫". The mouse raises the density locally,
            and uncovers titles hidden in the field (site.hidden_links), in water blue;
            a revealed title can be clicked and opens its page.
   waves  — About, works, blog, 404: variants of sinwave (2026) and two of atanLines (2015), one per visit,
            named underneath; the pointer over it bends its phases, a click shows the next.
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
    // The artist's sine and cosine sketches: one per visit in each place that has one, named underneath,
    // a click shows the next. data-tone="dark" draws light lines (works band); data-fit="room" takes only
    // the room the About column has left.
    waves: function (el) {
      return function (p) {
        var cap, pick, C = el.getAttribute('data-tone') === 'dark' ? [255, 255, 255] : INK;
        function fade(w, h, r0) {
          // fade out towards the edge, so no box shows
          // an ellipse with the canvas's own proportions
          var ctx = p.drawingContext, m = Math.min(w, h), g = ctx.createRadialGradient(0, 0, r0, 0, 0, m / 2);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.scale(w / m, h / m);
          ctx.globalCompositeOperation = 'destination-in';
          ctx.fillStyle = g;
          ctx.fillRect(-m, -m, 2 * m, 2 * m);
          ctx.restore();
        }
        // atanLines: from each point of a curve a long line along its tangent, turned by "lean";
        // at small sizes few, darker lines keep the weave visible
        function tangents(cx, cy, curve, L, step, lean, o, a, col) {
          col = col || C;
          p.stroke(col[0], col[1], col[2], a);
          p.strokeWeight(0.6);
          for (var i = 0; i < 360; i += step) {
            var t0 = p.radians(i + o), q = curve(t0), q2 = curve(t0 + 0.001);
            var t = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + lean;
            var c = Math.cos(t + p.QUARTER_PI) * L, sn = Math.sin(t + p.QUARTER_PI) * L;
            p.line(cx + q[0] - c, cy + q[1] - sn, cx + q[0] + c, cy + q[1] + sn);
          }
        }
        function circle(R) { return function (t) { return [R * Math.sin(t), R * Math.cos(t)]; }; }
        // sinwave: lines from a function of their index, in a field of -410..410 on the shorter side
        function ribbon(w, h, n, fn, col, a0) {
          var k = Math.min(w, h) / 820, kx = Math.min(w / 820, k * 1.6);
          p.strokeWeight(0.7);
          for (var i = 0; i < n; i++) {
            var v = fn(i);
            p.stroke(col[0], col[1], col[2], (a0 || 20) + i * 160 / n);
            p.line(w / 2 + kx * v[0], h / 2 + k * v[1], w / 2 + kx * v[2], h / 2 + k * v[3]);
          }
        }
        // M: the pointer over the canvas, eased, -1..1 (0 when away); each drawing bends its phases with it
        var M = { x: 0, y: 0, tx: 0, ty: 0 };
        var SET = [
          { id: 'atan-rose', name: 'atanLines', year: 2015, draw: function (w, h, f) {
            // the circle swapped for a five-petalled curve, so the weave gathers into a star
            var m = Math.min(w, h), R = m * 0.17, b = 0.35 * Math.sin(f * 0.01) + 0.2 * M.x;
            tangents(w / 2, h / 2, function (t) { var r = R * (1 + b * Math.sin(5 * t)); return [r * Math.sin(t), r * Math.cos(t)]; },
              m * 0.55, 2, p.radians(30 * M.y), f * 0.12, 40);
            fade(w, h, m * 0.3);
          } },
          { id: 'atan-eye', name: 'atanLines', year: 2015, draw: function (w, h, f) {
            // a long, flat ellipse: the lines cross in two fans
            var m = Math.min(w, h), rx = Math.min(w * 0.3, m * 0.6), ry = m * 0.08 * (1.2 + Math.sin(f * 0.012) + 0.6 * M.y);
            tangents(w / 2, h / 2, function (t) { return [rx * Math.sin(t), ry * Math.cos(t)]; }, m * 0.7, 2, p.radians(15 + 25 * M.x), f * 0.1, 35);
            fade(w, h, m * 0.3);
          } },
          { id: 'sin', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // as written: a hundred lines, their two ends each driven by its own pair of sin and cos
            ribbon(w, h, 100, function (i) {
              return [300 * Math.sin(i * (0.01 + 0.01 * M.x) + f * 0.13), 240 * Math.cos(i * 0.035 + f * 0.073),
                123 * Math.sin(i * 0.03 + f * 0.239), 394 * Math.cos(i * (0.01 + 0.01 * M.y) + f * 0.12)];
            }, C);
          } },
          { id: 'sin-cloth', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // slow, near ratios: the band folds over itself like cloth
            ribbon(w, h, 160, function (i) {
              return [330 * Math.sin(i * 0.012 + f * 0.031), 300 * Math.cos(i * (0.02 + 0.01 * M.y) + f * 0.023),
                330 * Math.sin(i * (0.018 + 0.01 * M.x) + f * 0.037 + 2), 300 * Math.cos(i * 0.011 + f * 0.029 + 1)];
            }, C);
          } },
          { id: 'sin-mirror', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // mirrored left and right, one half in red
            var fn = function (i) {
              return [260 * Math.sin(i * 0.02 + f * 0.047), 330 * Math.cos(i * (0.013 + 0.008 * M.y) + f * 0.031),
                60 + 150 * Math.abs(Math.sin(i * (0.025 + 0.01 * M.x) + f * 0.061)), 330 * Math.cos(i * 0.02 + f * 0.043)];
            };
            ribbon(w, h, 110, fn, C);
            ribbon(w, h, 110, function (i) { var v = fn(i); return [-v[0], v[1], -v[2], v[3]]; }, RED);
          } },
          { id: 'sin-dense', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // three hundred faint lines on a 3:2 figure: a surface rather than strands
            ribbon(w, h, 300, function (i) {
              var a = i * 0.021 + f * 0.02;
              return [380 * Math.sin(3 * a), 300 * Math.sin(2 * a + f * 0.011 + M.x), 380 * Math.sin(3 * a + 0.9 + M.y), 300 * Math.sin(2 * a + 0.5)];
            }, C, 6);
          } },
          { id: 'sin-knot', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // both ends on a 5:4 figure, a little apart: the strands braid into a knot
            ribbon(w, h, 220, function (i) {
              var a = i * 0.006 + f * 0.008, d = 0.3 + 0.2 * Math.sin(f * 0.009) + 0.3 * M.x;
              return [360 * Math.sin(5 * a), 360 * Math.sin(4 * a + M.y), 360 * Math.sin(5 * a + d), 360 * Math.sin(4 * a + d * 1.3)];
            }, C, 10);
          } },
          { id: 'sin-fan', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // one end circles slowly near the middle, the other sweeps wide: a fan that keeps turning over
            ribbon(w, h, 150, function (i) {
              return [60 * Math.sin(i * 0.02 + f * 0.05), 60 * Math.cos(i * 0.02 + f * 0.05),
                390 * Math.sin(i * (0.03 + 0.015 * M.x) + f * 0.021), 330 * Math.cos(i * (0.047 + 0.015 * M.y) + f * 0.017)];
            }, C, 12);
          } },
          { id: 'sin-double', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // the same ribbon twice, the second in red and half a turn behind
            var fn = function (i, o) {
              return [320 * Math.sin(i * 0.016 + f * 0.043 + o), 260 * Math.cos(i * (0.027 + 0.01 * M.y) + f * 0.029),
                200 * Math.sin(i * 0.031 + f * 0.067 + o), 360 * Math.cos(i * (0.013 + 0.008 * M.x) + f * 0.051 + o)];
            };
            ribbon(w, h, 120, function (i) { return fn(i, 0); }, C);
            ribbon(w, h, 120, function (i) { return fn(i, Math.PI); }, RED, 10);
          } },
          { id: 'sin-pulse', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // the amplitudes breathe, so the figure gathers to a thread and opens again
            var b = 0.55 + 0.45 * Math.sin(f * 0.02);
            ribbon(w, h, 140, function (i) {
              return [b * 360 * Math.sin(i * 0.02 + f * 0.031), 320 * Math.cos(i * (0.011 + 0.01 * M.x) + f * 0.057),
                -b * 360 * Math.sin(i * 0.023 + f * 0.041), (1.6 - b) * 200 * Math.cos(i * (0.019 + 0.01 * M.y) + f * 0.047)];
            }, C);
          } },
          { id: 'sin-wide', name: 'sinwave', year: 2026, draw: function (w, h, f) {
            // stretched along the width: a wave running along a long cell, its ends crossing
            var kx = w / 840, k = Math.min(w, h) / 820;
            p.strokeWeight(0.7);
            for (var i = 0; i < 140; i++) {
              p.stroke(C[0], C[1], C[2], 15 + i);
              var x1 = 400 * Math.sin(i * 0.008 + f * 0.021), x2 = 400 * Math.sin(i * (0.011 + 0.006 * M.x) + f * 0.017 + 1.7);
              p.line(w / 2 + kx * x1, h / 2 + k * 300 * Math.sin(i * 0.05 + f * 0.05 + M.y), w / 2 + kx * x2, h / 2 + k * 300 * Math.cos(i * 0.04 + f * 0.043));
            }
          } }
        ];
        // data-set="id id …" narrows the set for one place
        var only = (el.getAttribute('data-set') || '').split(/\s+/).filter(Boolean);
        if (only.length) SET = SET.filter(function (x) { return only.indexOf(x.id) >= 0; });
        function show(i) {
          pick = (i + SET.length) % SET.length;
          if (cap) cap.textContent = SET[pick].name + ', ' + SET[pick].year;
          if (still) p.redraw();
        }
        function size() {
          var w = Math.max(1, el.clientWidth), h;
          if (el.getAttribute('data-fit') === 'room') {
            // only where the column has room below the list; the column itself never grows
            var side = el.parentNode, max = parseFloat(getComputedStyle(side).maxHeight) || side.clientHeight;
            el.style.height = '0px';
            el.style.marginTop = '';
            var room = Math.floor(max - (el.getBoundingClientRect().top - side.getBoundingClientRect().top + side.scrollTop) - 8);
            h = room >= 150 ? Math.min(room, 320) : 0;
            el.style.height = h + 'px';
            el.style.marginTop = h ? '' : '0';
          } else h = el.clientHeight || w;
          p.resizeCanvas(w, Math.max(1, h));
        }
        p.setup = function () {
          p.createCanvas(1, 1).parent(el);
          cap = document.createElement('span');
          cap.className = 'fx-cap mono';
          el.appendChild(cap);
          p.canvas.addEventListener('click', function () { show(pick + 1); });
          p.frameRate(30);
          size();
          show(Math.floor(Math.random() * SET.length));
          if (still) p.noLoop();
          watch(el, p);
        };
        p.windowResized = size;
        p.draw = function () {
          p.clear();
          var over = p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height;
          M.tx = over ? 2 * p.mouseX / p.width - 1 : 0;
          M.ty = over ? 2 * p.mouseY / p.height - 1 : 0;
          M.x += (M.tx - M.x) * 0.05;
          M.y += (M.ty - M.y) * 0.05;
          if (p.height > 1) SET[pick].draw(p.width, p.height, still ? 60 : p.frameCount);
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
