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
      '<div class="hc-phrase">' + _t('curtain_phrase', 'a product designer who') + '</div>' +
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

          /* Clear inline transform so CSS hover can take over */
          setTimeout(function () {
            photo.style.transform  = '';
            photo.style.transition = '';
          }, 900);
        }, 1200);
      } else {
        /* Mobile: just rise */
        photo.style.transition = 'transform 0.9s ' + SPRING;
        photo.style.transform  = 'translateY(0)';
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
})();
