/* Editorial hero: cinematic curtain intro + Screen 2 scroll reveal. */
(function () {

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Screen 2 scroll reveal ── */
  function setupReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (reduced) {
      [].forEach.call(els, function (el) { el.classList.add('is-visible'); });
      return;
    }
    [].forEach.call(els, function (el, i) {
      el.style.setProperty('--hero-delay', (i * 0.15) + 's');
    });
    if (!('IntersectionObserver' in window)) {
      [].forEach.call(els, function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.2 });
    [].forEach.call(els, function (el) { io.observe(el); });
  }

  var s1 = document.querySelector('.hero-s1');
  if (!s1) { setupReveal(); return; }

  if (reduced) { s1.classList.add('hero-ready'); setupReveal(); return; }

  /* Layout settles invisibly under the curtain */
  s1.classList.add('hero-ready');

  /* Photo + text: read natural positions (before any transforms), compute
     X offsets to viewport centre, then push both off-screen. On mobile only
     the photo gets the treatment; text uses the standard hero-ready fade. */
  var photo   = s1.querySelector('[data-h="photo"]');
  var photoTx = 0;
  var textEls = [];
  var textTx  = 0;

  if (window.innerWidth > 767) {
    if (photo) {
      var pr  = photo.getBoundingClientRect();   /* Y-only transform → X is accurate */
      photoTx = Math.round((window.innerWidth / 2) - (pr.left + pr.width / 2));
    }
    textEls = [].slice.call(s1.querySelectorAll('[data-h]:not([data-h="photo"])'));
    if (textEls.length) {
      var tr = textEls[0].getBoundingClientRect();
      textTx = Math.round((window.innerWidth / 2) - (tr.left + tr.width / 2));
    }
  }

  if (photo) {
    photo.style.zIndex     = '2';   /* stays on top of text during the split */
    photo.style.transition = 'none';
    photo.style.transform  = 'translateY(110vh)' + (photoTx ? ' translateX(' + photoTx + 'px)' : '');
  }
  textEls.forEach(function (el) {
    el.style.opacity    = '0';
    el.style.transition = 'none';
    el.style.transform  = 'translateY(60px)' + (textTx ? ' translateX(' + textTx + 'px)' : '');
  });

  /* Scroll hint: prevent CSS hero-ready fade; we'll trigger it last */
  var scrollHint = s1.querySelector('.hero-scroll');
  if (scrollHint) {
    scrollHint.style.opacity    = '0';
    scrollHint.style.transition = 'none';
  }

  /* ─────────────────────────────────────────────────────────────
     CURTAIN — two phases:
     Phase 1  Hello (pause) → meet (small) → Marta (immediately)
     Phase 2  "a product designer who" + rolling designs/builds/ships
     Then squish left to reveal the editorial layout.
     ───────────────────────────────────────────────────────────── */
  var SPRING = 'cubic-bezier(.16,1,.3,1)';
  var SNAP   = 'cubic-bezier(0.4,0,1,1)';

  /* Content overrides from admin tool */
  var _c = JSON.parse(localStorage.getItem('pf_content') || '{}');
  function _t(key, fallback) { return _c[key] !== undefined ? _c[key] : fallback; }

  var curtain = document.createElement('div');
  curtain.className = 'hero-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML =
    '<div class="hc-phase1">'                            +
      '<div class="hc-word hc-hello">Hello,</div>'       +
      '<div class="hc-word hc-meet">meet</div>'          +
      '<div class="hc-word hc-marta">Marta</div>'        +
    '</div>'                                             +
    '<div class="hc-phase2">'                            +
      '<div class="hc-phrase">' + _t('curtain_phrase', 'a senior product designer who') + '</div>' +
      '<div class="hc-roller-wrap">'                     +
        '<span class="hc-rv">' + _t('curtain_w1', 'designs') + '</span>'  +
        '<span class="hc-rv">' + _t('curtain_w2', 'builds')  + '</span>'  +
        '<span class="hc-rv">' + _t('curtain_w3', 'ships')   + '</span>'  +
      '</div>'                                           +
    '</div>';
  document.body.appendChild(curtain);

  var p1 = curtain.querySelector('.hc-phase1');
  var p2 = curtain.querySelector('.hc-phase2');
  var words = p1.querySelectorAll('.hc-word');
  var rvs   = p2.querySelectorAll('.hc-rv');

  /* designs fades in with phrase; builds + ships start hidden below */
  rvs[0].style.opacity   = '0';
  rvs[1].style.transform = 'translateY(110%)';
  rvs[1].style.opacity   = '0';
  rvs[2].style.transform = 'translateY(110%)';
  rvs[2].style.opacity   = '0';

  /* ── Phase 1: Hello (pause) → meet → Marta right after ── */
  setTimeout(function () { words[0].classList.add('hc-in'); }, 150);  /* Hello, */
  setTimeout(function () { words[1].classList.add('hc-in'); }, 500);  /* meet   */
  setTimeout(function () { words[2].classList.add('hc-in'); }, 820);  /* Marta  */

  /* ── Roller helpers ── */
  function enterRv(el) {
    el.style.transition = 'none';
    el.style.transform  = 'translateY(110%)';
    el.style.opacity    = '0';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.style.transition = 'transform 0.4s ' + SPRING + ', opacity 0.3s ease';
        el.style.transform  = 'translateY(0)';
        el.style.opacity    = '1';
      });
    });
  }
  function exitRv(el) {
    el.style.transition = 'transform 0.3s ' + SNAP + ', opacity 0.25s ease';
    el.style.transform  = 'translateY(-110%)';
    el.style.opacity    = '0';
  }

  /* ── Phase 2 transition ──
     Timeline (ms from load):
       1500  Phase 1 fades out
       1800  Phase 2 fades in
       2100  designs rolls in
       2750  builds replaces designs
       3400  ships replaces builds
       4050  squish starts
  ── */
  setTimeout(function () {
    p1.style.transition = 'opacity 0.3s ease';
    p1.style.opacity    = '0';
  }, 1500);

  setTimeout(function () {
    p1.style.visibility = 'hidden';
    p2.style.transition = 'opacity 0.35s ease';
    p2.style.opacity    = '1';

    /* designs fades in with the phrase — same opacity transition */
    rvs[0].style.transition = 'opacity 0.35s ease';
    rvs[0].style.opacity    = '1';

    setTimeout(function () { exitRv(rvs[0]); enterRv(rvs[1]); }, 1100); /* builds  */
    setTimeout(function () { exitRv(rvs[1]); enterRv(rvs[2]); }, 1850); /* ships   */
  }, 1800);

  /* Photo rises from below; on desktop pauses centred then slides right */
  setTimeout(function () {
    if (photo) {
      var SPRING = 'cubic-bezier(.16,1,.3,1)';
      if (photoTx) {
        /* Desktop: rise to viewport centre */
        photo.style.transition = 'transform 0.9s ' + SPRING;
        photo.style.transform  = 'translateY(0) translateX(' + photoTx + 'px)';
        /* After rise + short pause: photo slides right, text slides left simultaneously */
        setTimeout(function () {
          photo.style.transition = 'transform 0.7s ' + SPRING;
          photo.style.transform  = 'translateY(0) translateX(0)';

          textEls.forEach(function (el, i) {
            setTimeout(function () {
              el.style.transition = 'opacity 0.5s ease, transform 0.7s ' + SPRING;
              el.style.opacity    = '1';
              el.style.transform  = 'none';
            }, i * 80);
          });

          /* Scroll hint appears after all animations settle */
          setTimeout(function () {
            if (scrollHint) {
              scrollHint.style.transition = 'opacity 0.6s ease';
              scrollHint.style.opacity    = '1';
            }
          }, 800);

          /* Clear inline transform then start tilt */
          setTimeout(function () {
            photo.style.transform  = '';
            photo.style.transition = '';
            var wrap = photo.querySelector('.hero-photo-wrap');
            if (wrap) { wrap.classList.add('hp-live'); tilt(wrap); }
          }, 900);
        }, 1200);
      } else {
        /* Mobile: just rise */
        photo.style.transition = 'transform 0.9s ' + SPRING;
        photo.style.transform  = 'translateY(0)';
        /* Once risen, make the card spinnable */
        setTimeout(function () {
          photo.style.transform  = '';
          photo.style.transition = '';
          var wrap = photo.querySelector('.hero-photo-wrap');
          if (wrap) { wrap.classList.add('hp-live'); tilt(wrap); }
        }, 950);
      }
    }

    /* Curtain fades out 200 ms after photo starts moving */
    setTimeout(function () {
      curtain.classList.add('hc-exit');
      function onDone(e) {
        if (e.target !== curtain || e.propertyName !== 'opacity') return;
        curtain.removeEventListener('transitionend', onDone);
        curtain.remove();
      }
      curtain.addEventListener('transitionend', onDone);
    }, 200);
  }, 4050);

  setupReveal();

  /* ── Hero photo tilt ────────────────────────────────────────────
     Desktop : tilts toward the cursor with a soft light + shadow.
     Mobile  : follows the finger while touching; gyro where available.
     ─────────────────────────────────────────────────────────────── */
  function tilt(photo) {
    var radius = getComputedStyle(photo).borderRadius;
    if (!parseFloat(radius)) radius = '12px';
    if (getComputedStyle(photo).position === 'static') photo.style.position = 'relative';
    photo.style.setProperty('--hp-r', radius);
    var sheen = document.createElement('div');
    sheen.className = 'hp-sheen';
    photo.appendChild(sheen);

    /* Back of the card: shown once the card has turned past 90°. Drop the
       file at assets/hero-back.jpg; without it the mirrored front is shown. */
    var back = new Image();
    back.className = 'hp-back'; back.alt = ''; back.draggable = false;
    back.onload = function () { photo.insertBefore(back, sheen); hasBack = true; };
    back.src = 'assets/hero-back.jpg';
    var hasBack = false, flipped = false;

    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var tx = 0, ty = 0, tg = 0;
    var x  = 0, y  = 0, g  = 0, sc = 0, tsc = 0;
    var touching = false, gyro = false, base = null;
    /* Mobile spin: horizontal drag rotates the card around its Y axis, with
       inertia, then a spring settles it face-forward (nearest 360°). */
    var spin = 0, spinV = 0, spinT = 0, dragging = false, spinning = false;

    function clampS(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }
    function fromPoint(cx, cy) {
      var r = photo.getBoundingClientRect();
      tx = clampS(((cx - r.left) / r.width)  * 2 - 1);
      ty = clampS(((cy - r.top)  / r.height) * 2 - 1);
    }

    var raf = 0, tmr = 0, last = 0;
    function frame(now) {
      if (raf) cancelAnimationFrame(raf); if (tmr) clearTimeout(tmr); raf = tmr = 0;
      now = now || performance.now();
      var dt = last ? Math.min(now - last, 100) : 16; last = now;
      var a = 1 - Math.exp(-dt / 140);
      x += (tx - x) * a; y += (ty - y) * a; g += (tg - g) * a; sc += (tsc - sc) * a;
      if (!dragging && spinning) {
        var d = Math.min(dt, 32);
        spinV += ((spinT - spin) * 0.0001 - spinV * 0.013) * d;
        spin  += spinV * d;
        if (Math.abs(spinT - spin) < 0.1 && Math.abs(spinV) < 0.002) { spin = spinT = Math.round(spinT / 360) * 360; spinV = 0; spinning = false; }
      }
      var rx = -y * 9 + sc, ry = x * 12 + spin;
      var f = hasBack && Math.cos(ry * Math.PI / 180) < 0;
      if (f !== flipped) { flipped = f; photo.classList.toggle('hp-flipped', f); }
      photo.style.setProperty('--tilt',
        'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + (1 + 0.025 * g).toFixed(4) + ')');
      photo.style.boxShadow =
        (-x * 18).toFixed(1) + 'px ' + (14 + y * 10).toFixed(1) + 'px 40px -18px rgba(35,20,60,' + (0.18 + 0.17 * g).toFixed(3) + ')';
      sheen.style.setProperty('--mx',   ((x + 1) * 50).toFixed(1) + '%');
      sheen.style.setProperty('--my',   ((y + 1) * 50).toFixed(1) + '%');
      sheen.style.setProperty('--glow', g.toFixed(3));
      var moving = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tg - g) + Math.abs(tsc - sc) > 0.002 || dragging || spinning;
      if (moving) kick(); else last = 0;
    }
    function kick() {
      if (raf || tmr) return;
      raf = requestAnimationFrame(frame);
      tmr = setTimeout(function () { frame(); }, 34);
    }

    if (fine) {
      var over = false, ptr2 = null;
      window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        ptr2 = [e.clientX, e.clientY];
        var r = photo.getBoundingClientRect();
        var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (inside) { fromPoint(e.clientX, e.clientY); tg = 1; over = true; kick(); }
        else if (over) { tx = ty = 0; tg = 0; over = false; kick(); }
      }, { passive: true });
      document.addEventListener('mouseout', function (e) {
        if (!e.relatedTarget && over) { tx = ty = 0; tg = 0; over = false; kick(); }
      });
      window.addEventListener('scroll', function () {
        if (ptr2) {
          var r = photo.getBoundingClientRect();
          var inside = ptr2[0] >= r.left && ptr2[0] <= r.right && ptr2[1] >= r.top && ptr2[1] <= r.bottom;
          if (inside) { fromPoint(ptr2[0], ptr2[1]); tg = 1; over = true; kick(); }
          else if (over) { tx = ty = 0; tg = 0; over = false; kick(); }
        }
      }, { passive: true });
      return;
    }

    photo.style.touchAction = 'pan-y';          /* vertical scroll stays native */
    photo.style.webkitUserSelect = photo.style.userSelect = 'none';
    var img = photo.querySelector('img'); if (img) img.draggable = false;

    var pid = null, lastX = 0, lastT = 0;
    photo.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      pid = e.pointerId; dragging = true; touching = true; spinning = false; spinV = 0;
      lastX = e.clientX; lastT = e.timeStamp; tg = 1; kick();
      try { photo.setPointerCapture(pid); } catch (_) {}
    });
    photo.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid || !dragging) return;
      var dx = e.clientX - lastX, dtm = Math.max(e.timeStamp - lastT, 1);
      spin += dx * 0.9;
      spinV = 0.8 * spinV + 0.2 * (dx * 0.9 / dtm);
      lastX = e.clientX; lastT = e.timeStamp; kick();
    });
    function release(e) {
      if (e && e.pointerId !== pid) return;
      if (!dragging) return;
      dragging = false; touching = false; pid = null;
      if (e && e.timeStamp - lastT > 80) spinV = 0;   /* paused before lifting → no flick */
      spinV = Math.max(-1.5, Math.min(1.5, spinV));
      spinT = Math.round((spin + spinV * 350) / 360) * 360;
      spinning = true; last = 0;
      if (!gyro) { tx = ty = 0; }
      tg = gyro ? 0.5 : 0; kick();
    }
    photo.addEventListener('pointerup', release);
    photo.addEventListener('pointercancel', release);

    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', function (e) {
        if (e.beta == null || e.gamma == null || touching) return;
        if (base === null) base = e.beta;
        gyro = true; tx = clampS(e.gamma / 25); ty = clampS((e.beta - base) / 25); tg = 0.5; kick();
      });
    }

    window.addEventListener('scroll', function () {
      var r = photo.getBoundingClientRect(), vh = window.innerHeight;
      tsc = Math.max(-8, Math.min(8, ((r.top + r.height / 2 - vh / 2) / vh) * 14)); kick();
    }, { passive: true });
  }
})();
