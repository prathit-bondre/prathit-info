/* prathit.info — interactions (vanilla, no dependencies) */
(function () {
  if (!/[?&]debug\b/.test(location.search)) return;
  var errs = [];
  window.addEventListener('error', function (e) { errs.push((e.message || 'error') + ' @' + (e.lineno || '?')); });
  window.addEventListener('DOMContentLoaded', function () {
    var box = document.createElement('pre');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;margin:0;padding:10px 12px;background:rgba(0,0,0,.85);color:#7CFC00;font:11px/1.45 ui-monospace,Menlo,monospace;border-radius:10px;white-space:pre-wrap;pointer-events:none';
    document.body.appendChild(box);
    function tick() {
      var root = document.getElementById('top') || document.body;
      var all = document.querySelectorAll('.rv,.hd,.ci');
      var shown = document.querySelectorAll('.rv.in,.hd.in,.ci.in');
      var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : 'n/a';
      box.textContent =
        'reduceMotion: ' + rm + '\n' +
        'IntersectionObserver: ' + ('IntersectionObserver' in window) + '\n' +
        'script ran (data-io): ' + root.getAttribute('data-io') + '\n' +
        'revealed: ' + shown.length + ' / ' + all.length + '\n' +
        'count[0]: ' + ((document.querySelector('[data-count]') || {}).textContent || '-') + '\n' +
        'scrollY: ' + Math.round(window.scrollY) + '  viewport: ' + innerWidth + 'x' + innerHeight + '\n' +
        'errors: ' + (errs.length ? errs.join(' | ') : 'none') + '\n' +
        navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').slice(0, 120);
    }
    tick(); setInterval(tick, 500);
  });
})();
(function () {
  var root = document.getElementById('top');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll reveals ---------- */
  function updateRail() {
    var rail = root.querySelector('.rail');
    if (!rail) return;
    var lis = rail.querySelectorAll(':scope > li');
    var last = -1;
    lis.forEach(function (li, i) { if (li.classList.contains('lit')) last = i; });
    var p = last < 0 ? 0 : (last === lis.length - 1 ? 1 : (lis[last].offsetTop + 60) / Math.max(1, rail.offsetHeight));
    rail.style.setProperty('--rp', Math.min(1, p).toFixed(3));
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          if (en.target.classList.contains('ci')) { en.target.classList.add('lit'); updateRail(); }
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    root.querySelectorAll('.rv, .hd, .sx, .num, .ci').forEach(function (el) { io.observe(el); });
    root.setAttribute('data-io', 'on');

    /* hero scroll progress for parallax */
    var hero = root.querySelector('.hero');
    if (hero) {
      var steps = []; for (var k = 0; k <= 50; k++) steps.push(k / 50);
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var b = en.boundingClientRect, r = en.intersectionRect, hp = 0;
          if (!en.isIntersecting) hp = b.top < 0 ? 1 : 0;
          else if (r.top - b.top > 1) hp = Math.min(1, (r.top - b.top) / b.height);
          hero.style.setProperty('--hp', hp.toFixed(3));
        });
      }, { threshold: steps }).observe(hero);
    }

    /* metric count-up */
    var counts = root.querySelectorAll('[data-count]');
    if (counts.length) {
      counts.forEach(function (el) { el.textContent = el.dataset.count.replace(/\d+/, '0'); });
      var section = counts[0].closest('section');
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          cio.disconnect();
          var t0 = performance.now();
          (function step(t) {
            var p = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - p, 3);
            counts.forEach(function (el) {
              el.textContent = p >= 1 ? el.dataset.count : el.dataset.count.replace(/\d+/, function (n) { return String(Math.round(Number(n) * e)); });
            });
            if (p < 1) requestAnimationFrame(step);
          })(t0);
        });
      }, { threshold: 0, rootMargin: '0px 0px -30% 0px' });
      cio.observe(section);
    }
  }

  /* ---------- hero cursor ---------- */
  var heroEl = root.querySelector('.hero');
  if (heroEl && root.dataset.cursor && root.dataset.cursor !== 'none') {
    heroEl.addEventListener('mousemove', function (e) {
      var rc = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--mx', ((e.clientX - rc.left) / rc.width - 0.5).toFixed(3));
      heroEl.style.setProperty('--my', ((e.clientY - rc.top) / rc.height - 0.5).toFixed(3));
      heroEl.style.setProperty('--px', (e.clientX - rc.left).toFixed(0) + 'px');
      heroEl.style.setProperty('--py', (e.clientY - rc.top).toFixed(0) + 'px');
    });
    heroEl.addEventListener('mouseleave', function () {
      heroEl.style.setProperty('--mx', '0'); heroEl.style.setProperty('--my', '0');
    });
  }

  /* ---------- header menu: close on outside click, Escape or focus leaving ---------- */
  root.querySelectorAll('[data-menu]').forEach(function (menu) {
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.open = false; });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });
    menu.addEventListener('focusout', function (e) { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
  });

  /* ---------- free tools search: every word must appear in the name, tags or description ---------- */
  var searchForm = root.querySelector('[data-tool-search]');
  if (searchForm) {
    var searchInput = searchForm.querySelector('input');
    var searchCount = searchForm.querySelector('[data-search-count]');
    var searchEmpty = root.querySelector('[data-search-empty]');
    var fold = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
    var tools = Array.prototype.map.call(root.querySelectorAll('.tools > li'), function (li) {
      return { li: li, text: fold(Array.prototype.map.call(li.querySelectorAll('.tool-title, .tool-desc, .tool-tags li'), function (n) { return n.textContent; }).join(' ')) };
    });
    var filterTools = function () {
      var words = fold(searchInput.value).split(/\s+/).filter(Boolean), n = 0;
      tools.forEach(function (t) {
        var hit = words.every(function (w) { return t.text.indexOf(w) !== -1; });
        t.li.hidden = !hit;
        if (hit) n++;
      });
      searchCount.textContent = words.length ? n + ' of ' + tools.length + ' tools' : tools.length + ' tools';
      searchForm.querySelector('[data-search-clear]').hidden = !searchInput.value;
      searchEmpty.hidden = n > 0;
    };
    searchInput.addEventListener('input', filterTools);
    searchForm.addEventListener('submit', function (e) { e.preventDefault(); searchInput.blur(); });
    root.querySelectorAll('[data-search-clear]').forEach(function (b) {
      b.addEventListener('click', function () { searchInput.value = ''; filterTools(); searchInput.focus(); });
    });
    searchForm.hidden = false;
    filterTools(); /* also covers text the browser restores on Back */
    window.addEventListener('pageshow', filterTools);
  }

  /* ---------- career "Read more" ---------- */
  root.querySelectorAll('[data-more-toggle]').forEach(function (btn) {
    var list = btn.parentElement.querySelector('[data-more]');
    if (!list) { btn.hidden = true; return; }
    var labelNode = btn.firstChild;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      list.hidden = open;
      if (labelNode && labelNode.nodeType === 3) labelNode.nodeValue = open ? 'Read more' : 'Show less';
    });
  });

  /* ---------- copy email ---------- */
  var toast = root.querySelector('[data-toast]'), toastTimer;
  root.querySelectorAll('[data-copy-email]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!(navigator.clipboard && navigator.clipboard.writeText)) return;
      var href = a.getAttribute('href') || '';
      var addr = href.replace(/^mailto:/, '');
      if (!addr || addr === href) return;
      e.preventDefault();
      navigator.clipboard.writeText(addr).then(function () {
        if (!toast) return;
        toast.hidden = false; clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.hidden = true; }, 2400);
      }).catch(function () { window.location.href = href; });
    });
  });

  /* ---------- photo lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var shots = Array.prototype.map.call(root.querySelectorAll('[data-lb]'), function (b) {
    var img = b.querySelector('img');
    var fig = b.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    var row = b.closest('[data-gallery-group]');
    return { btn: b, src: img.getAttribute('src'), alt: img.getAttribute('alt'), cap: cap ? cap.textContent : (row ? row.getAttribute('data-gallery-group') : '') };
  });
  if (lb && shots.length) {
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('[data-lb-cap]'), lbPos = lb.querySelector('[data-lb-pos]');
    var idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + shots.length) % shots.length;
      lbImg.src = shots[idx].src; lbImg.alt = shots[idx].alt;
      lbCap.textContent = shots[idx].cap; lbPos.textContent = (idx + 1) + ' / ' + shots.length;
    }
    function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; lb.querySelector('.lb-close').focus(); document.body.style.overflow = 'hidden'; }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    shots.forEach(function (s, i) { s.btn.disabled = false; s.btn.addEventListener('click', function () { open(i); }); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
})();

/* ---------- hero: scroll-linked turn (image sequence on canvas) ---------- */
/* scroll-linked hero image sequence: frames packed in one .bin, drawn to a canvas */
function heroSeqPlayer(o) {
  var canvas = o.canvas, pin = o.pin, ctx = canvas.getContext('2d');
  var small = (window.innerWidth / Math.max(1, window.innerHeight)) < 0.9;
  var src = small ? o.mobile : o.desktop;
  var fy = 0.3;
  function fxAt(i) { return small ? 0.76 - 0.16 * (n > 1 ? i / (n - 1) : 0) : 0.8; }
  var frames = [], n = 0, cur = 0, target = 0, raf = 0, shown = -1, dead = false;

  function size() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; shown = -1; }
  }
  function nearest(i) {
    for (var d = 0; d < n; d++) {
      if (frames[i - d] && frames[i - d].ok) return frames[i - d];
      if (frames[i + d] && frames[i + d].ok) return frames[i + d];
    }
    return null;
  }
  function draw() {
    var i = Math.max(0, Math.min(n - 1, Math.round(cur)));
    var f = nearest(i);
    if (!f || (shown === f.i)) return;
    var cw = canvas.width, ch = canvas.height, iw = f.img.naturalWidth, ih = f.img.naturalHeight;
    var s = Math.max(cw / iw, ch / ih), dw = iw * s, dh = ih * s;
    ctx.drawImage(f.img, (cw - dw) * fxAt(f.i), (ch - dh) * fy, dw, dh);
    shown = f.i;
    if (canvas.style.opacity !== '1') canvas.style.opacity = '1';
  }
  function progress() {
    var r = pin.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
  }
  function tick() {
    raf = 0;
    if (dead) return;
    var d = target - cur;
    cur = Math.abs(d) < 0.05 ? target : cur + d * 0.28;
    draw();
    if (cur !== target) raf = requestAnimationFrame(tick);
  }
  function onScroll() {
    if (!n) return;
    target = progress() * (n - 1);
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function onResize() { size(); shown = -1; onScroll(); draw(); }

  function addFrame(i, bytes) {
    var img = new Image(), f = { i: i, img: img, ok: false };
    frames[i] = f;
    img.onload = function () { f.ok = true; if (Math.abs(i - Math.round(cur)) < 3 || shown < 0) { shown = -1; draw(); } };
    img.src = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
  }

  /* streamed parse: header "SEQ1", count, w, h, count x length, then frame bytes */
  var head = null, buf = null, got = 0, pend = [], pendLen = 0, next = 0, offs = [];
  function feed(chunk) {
    if (!buf) {
      pend.push(chunk); pendLen += chunk.length;
      if (pendLen < 16) return;
      var all = new Uint8Array(pendLen), p = 0;
      pend.forEach(function (c) { all.set(c, p); p += c.length; });
      var dv = new DataView(all.buffer);
      n = dv.getUint32(4, true);
      var hlen = 16 + 4 * n;
      if (pendLen < hlen) { pend = [all]; return; }
      var total = hlen, o2 = hlen;
      for (var k = 0; k < n; k++) { var L = dv.getUint32(16 + 4 * k, true); offs.push([o2, o2 + L]); o2 += L; total += L; }
      buf = new Uint8Array(total); buf.set(all, 0); got = pendLen; pend = null;
      size(); onScroll();
    } else {
      buf.set(chunk, got); got += chunk.length;
    }
    while (next < n && offs[next][1] <= got) { addFrame(next, buf.subarray(offs[next][0], offs[next][1])); next++; }
  }

  if (typeof src !== 'string') {
    /* src is a list of frame urls: load them in order */
    n = src.length; size(); onScroll();
    src.forEach(function (u, i) {
      var img = new Image(), f = { i: i, img: img, ok: false };
      frames[i] = f;
      img.onload = function () { f.ok = true; if (Math.abs(i - Math.round(cur)) < 3 || shown < 0) { shown = -1; draw(); } };
      img.src = u;
    });
  } else fetch(src).then(function (res) {
    if (!res.ok) throw new Error('seq ' + res.status);
    if (res.body && res.body.getReader) {
      var rd = res.body.getReader();
      return (function pump() { return rd.read().then(function (r) { if (r.done || dead) return; feed(r.value); return pump(); }); })();
    }
    return res.arrayBuffer().then(function (ab) { feed(new Uint8Array(ab)); });
  }).catch(function () { /* poster image stays visible */ });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  size();
  return function stop() {
    dead = true; cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize);
  };
}
(function () {
  var cv = document.querySelector('.hero-seq');
  var pin = cv && cv.closest('.hero-pin');
  if (!cv || !pin || !window.fetch) return;
  heroSeqPlayer({ canvas: cv, pin: pin, desktop: '/assets/hero/turn-d.bin', mobile: '/assets/hero/turn-m.bin' });
})();
