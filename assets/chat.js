/* "Ask about the work": sends the question (with the previous exchange as context) to the
   Cloudflare Worker (worker/) and shows the streamed answer, followed by suggested links
   that grow in. Only the latest exchange is shown; nothing is kept after a reload.
   Only text is rendered; https links become links. */
(function () {
  'use strict';
  var box = document.getElementById('ask');
  if (!box || !window.fetch || !window.TextDecoder) return;
  // The endpoint is stored reversed and base64-encoded so it is not sitting in the page
  // as a plain URL for scrapers. (The Worker itself checks origin, rate and Turnstile.)
  var endpoint;
  try { endpoint = atob(box.getAttribute('data-e').split('').reverse().join('')); } catch (e) { return; }
  var msgs = JSON.parse(box.getAttribute('data-msgs') || '{}');
  var log = box.querySelector('.ask-log');
  var form = box.querySelector('.ask-form');
  var input = form.querySelector('textarea');
  var btn = form.querySelector('button');
  // The empty box offers a few example questions in turn (in its placeholder), so it is clear
  // what can be asked. They pause while the visitor is typing or an answer is coming.
  var ex = [];
  try { ex = JSON.parse(input.getAttribute('data-ex') || '[]'); } catch (e) {}
  var phBase = input.getAttribute('placeholder'), phAt = -1, phRaf = 0;
  var noise = '.:-=+*#%@/\\|<>_~';
  // The new prompt settles into place: each character flickers through ASCII noise and
  // resolves left to right (ease-out), in about 0.7 s.
  function swapPlaceholder(to) {
    var from = input.getAttribute('placeholder') || '', t0 = null, dur = 700;
    cancelAnimationFrame(phRaf);
    function frame(now) {
      if (busy || input.value || document.activeElement === input) { input.setAttribute('placeholder', to); return; }
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), n = Math.max(from.length, to.length), out = '';
      for (var i = 0; i < n; i++) {
        var settle = (i + 1) / n * 0.75;           // character i resolves once e passes this
        if (e >= settle + 0.25 * (1 - settle)) out += to.charAt(i);
        else if (to.charAt(i) === ' ' && e > settle) out += ' ';
        else out += noise.charAt(Math.floor(Math.random() * noise.length));
      }
      input.setAttribute('placeholder', k < 1 ? out.replace(/\s+$/, '') || '.' : to);
      if (k < 1) phRaf = requestAnimationFrame(frame);
    }
    phRaf = requestAnimationFrame(frame);
  }
  if (ex.length && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    setInterval(function () {
      if (busy || input.value || document.activeElement === input || document.hidden) return;
      phAt = (phAt + 1) % (ex.length + 1);
      swapPlaceholder(phAt === ex.length ? phBase : ex[phAt]);
    }, 3800);
    input.addEventListener('focus', function () {
      cancelAnimationFrame(phRaf);
      input.setAttribute('placeholder', phAt < 0 || phAt === ex.length ? phBase : ex[phAt]);
    });
  }
  var last = null;   // the previous exchange, sent along as context: [question, answer]
  var busy = false;

  // The ASCII GPU above the box: its blades alternate "+" and "x" (slowly at rest, fast
  // while an answer is written); the temperature climbs and the drawing's colour moves
  // from blue to red with it, then everything cools down.
  var gpu = box.querySelector('.ask-gpu'), temp = box.querySelector('.ask-gpu i');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frame = 0, heat = 41, target = 41, spin = null;
  var COOL = [22, 140, 190], HOT = [228, 3, 46];
  function paint() {
    var t = Math.max(0, Math.min(1, (heat - 41) / (87 - 41)));
    var c = COOL.map(function (v, k) { return Math.round(v + (HOT[k] - v) * t); });
    if (gpu) gpu.style.color = 'rgb(' + c.join(',') + ')';
    if (temp) temp.textContent = Math.round(heat);
  }
  function tick() {
    frame = 1 - frame;
    if (gpu) gpu.className = 'ask-gpu f' + (frame + 1);
    heat += (target - heat) * (busy ? 0.05 : 0.03);
    paint();
  }
  function fanSpeed(ms) {
    clearInterval(spin);
    spin = (still && !busy) ? null : setInterval(tick, ms);
  }
  fanSpeed(520);

  // ---- optional Cloudflare Turnstile (invisible check), when a site key is configured ----
  var siteKey = box.getAttribute('data-turnstile');
  var widget = null, pendingToken = null;
  if (siteKey) {
    window.askTurnstileReady = function () {
      var holder = document.createElement('div');
      holder.className = 'ask-check';
      box.appendChild(holder);
      widget = window.turnstile.render(holder, {
        sitekey: siteKey, execution: 'execute', appearance: 'interaction-only',
        callback: function (t) { if (pendingToken) { var cb = pendingToken; pendingToken = null; cb(t); } },
        'error-callback': function () { if (pendingToken) { var cb = pendingToken; pendingToken = null; cb(''); } }
      });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=askTurnstileReady';
    s.async = true;
    document.head.appendChild(s);
  }
  function token(cb) {
    if (!siteKey) return cb('');
    if (widget === null) return setTimeout(function () { token(cb); }, 200);
    pendingToken = cb;
    window.turnstile.reset(widget);
    window.turnstile.execute(widget);
  }

  // No dashes as punctuation in answers (the Worker asks for none; this catches the rest).
  // Number ranges such as 2016–2024 stay.
  function undash(text) {
    return text.replace(/\s*(?:—+|\s–\s)\s*/g, function (m, at) {
      if (!at) return '';
      return /[\u3000-\u9fff\uff00-\uffef]/.test(text.charAt(at - 1)) ? '，' : ', ';
    });
  }

  // Plain text only. Links come as checked buttons (suggest_links), so any URL the model
  // writes into the text is dropped: it may point to a page that does not exist.
  // A tool call the model wrote into the text by mistake (suggest_links({…}), look_up(…)) is cut off.
  function render(el, text) {
    el.textContent = undash(text.replace(/\s*(?:functions\.)?(?:suggest_links|look_up)\b[\s\S]*$/, ''))
      .replace(/[ \t]*[(（]?\s*https?:\/\/[^\s<>()（）"'“”「」]*[)）]?/g, '')
      .replace(/[ \t]+([.,;:!?。，、；：！？])/g, '$1')
      .replace(/[:：]([.。])/g, '$1');
  }

  // Google Analytics events (assets/analytics.js defines gtag unless the visitor opted out)
  function track(name, params) {
    try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {}
  }

  function link(href, label) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    if (a.protocol === 'https:' && a.hostname !== location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function () { track('chat_link', { link_url: a.href }); });
    return a;
  }

  function line(cls, text) {
    var p = document.createElement('p');
    p.className = cls;
    p.textContent = text || '';
    log.appendChild(p);
    return p;
  }

  // Suggested links grow in one after another.
  function showLinks(links) {
    var wrap = document.createElement('div');
    wrap.className = 'ask-links';
    links.forEach(function (l, i) {
      var a = link(l.url, l.title);
      a.className = 'ask-link' + (a.target ? ' ext' : '');
      a.style.animationDelay = (0.12 + i * 0.14) + 's';
      wrap.appendChild(a);
    });
    log.appendChild(wrap);
  }

  function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true;
    btn.disabled = true;
    // keep the box at least as tall as before, so hiding the example questions doesn't make it jump
    if (!box.classList.contains('open')) box.style.minHeight = box.offsetHeight + 'px';
    target = 87; fanSpeed(80);
    box.classList.add('open');
    log.textContent = '';                       // one exchange at a time
    line('ask-q', q);
    var out = line('ask-a pending');
    var text = '', links = null, problem = null;
    var history = (last ? [{ role: 'user', content: last[0] }, { role: 'assistant', content: last[1] }] : [])
      .concat([{ role: 'user', content: q }]);

    function finish(p) {
      problem = problem || p;
      if (typing) { clearInterval(typing); typing = null; }
      out.classList.remove('pending');
      if (problem) {
        out.classList.add('err');
        render(out, (problem === 'ask_refusal' || !text ? '' : text + '\n\n') + (msgs[problem] || msgs.ask_err));
      } else {
        last = [q, text];
      }
      if (links && links.length && problem !== 'ask_refusal') showLinks(links);
      busy = false;
      btn.disabled = false;
      target = 41; fanSpeed(still ? 160 : 520);
      if (still) setTimeout(function () { clearInterval(spin); if (gpu) gpu.className = 'ask-gpu'; }, 6000);
    }

    // Streamed text is revealed at a calm, typewriter pace (faster when a lot is waiting).
    var shown = '', typing = null, ended = null;
    function type() {
      if (shown.length < text.length) {
        var backlog = text.length - shown.length;
        shown = text.slice(0, shown.length + (backlog > 200 ? 4 : backlog > 60 ? 2 : 1));
        out.classList.remove('pending');
        render(out, shown);
        log.scrollTop = log.scrollHeight;
      } else if (ended) {
        clearInterval(typing); typing = null;
        var e = ended; ended = null; e();
      }
    }
    function startTyping() { if (!typing) typing = setInterval(type, 28); }

    function handle(lineText) {
      if (!lineText.trim()) return;
      var ev;
      try { ev = JSON.parse(lineText); } catch (e) { return; }
      if (typeof ev.t === 'string') {
        text += ev.t;
        startTyping();
      } else if (Array.isArray(ev.links)) {
        links = ev.links.filter(function (l) { return l && /^(https:|mailto:)/.test(l.url); });
      } else if (ev.error) {
        problem = ev.error === 'refusal' ? 'ask_refusal' : 'ask_err';
      }
    }

    token(function (t) {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, token: t, lang: document.documentElement.lang })
      }).then(function (res) {
        if (res.status === 429) return finish('ask_busy');
        if (!res.ok || !res.body) return finish('ask_err');
        var reader = res.body.getReader(), dec = new TextDecoder(), buf = '';
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) {
              handle(buf);
              ended = function () { finish(text.trim() ? null : 'ask_err'); };
              startTyping();
              return;
            }
            buf += dec.decode(r.value, { stream: true });
            var parts = buf.split('\n');
            buf = parts.pop();
            parts.forEach(handle);
            return pump();
          });
        }
        return pump();
      }).catch(function () { finish('ask_err'); });
    });
  }

  // a textarea, so long example questions wrap on phones; it grows with what is typed and
  // Enter still sends (not while an input method is composing, e.g. Chinese)
  function fit() {
    input.style.height = '';
    if (input.value) input.style.height = Math.min(input.scrollHeight, 160) + 'px';
  }
  input.addEventListener('input', fit);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      if (form.requestSubmit) form.requestSubmit(btn); else btn.click();
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value;
    input.value = '';
    fit();
    if (q.trim()) track('chat_question', { language: document.documentElement.lang });  // only that a question was asked, never its text
    ask(q);
  });
})();
