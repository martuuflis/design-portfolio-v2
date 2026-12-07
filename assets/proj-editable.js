/* proj-editable: apply localStorage project overrides to case study pages. */
(function () {
  var slug = location.pathname.replace(/.*\//, '').replace(/\.html$/, '');
  if (!slug) return;

  /* PROJ_DEFAULTS_START */
  var PROJ_DEFAULTS = {
    'mundimoto-website': {
      title: "Creating an e-commerce to find the right second-hand motorbike",
      desc: "Contributing to the international expansion of Europe's largest motorcycle purchase and sale dealer by optimizing the sales funnel and boosting organic sales.",
      role: "Product Strategy / Research / Product Design"
    },
    'positive-ebidta': {
      title: "Looking for positive EBIDTA",
      desc: "Strategy exploration to increase the Return Of Investment (ROI) per sold motorbike.",
      role: "Product Strategy"
    },
    'why-second-hand-motorbikes': {
      title: "Why do they buy second hand motorbiles?",
      desc: "Uncovering insights about second hand motorbike customers",
      role: "UX Research"
    },
    'design-for-teachers': {
      title: "A tool for teachers to track students progress",
      desc: "Enhancing the learning experiemce of 300.000 students and 6.000 teachers all over the world through effective product design.",
      role: "Research / User Experience / Interface Design"
    }
  };
  /* PROJ_DEFAULTS_END */

  var saved = JSON.parse(localStorage.getItem('pf_proj') || '{}');
  var overrides = saved[slug];
  if (!overrides) return;
  var def = PROJ_DEFAULTS[slug];
  if (!def) return;

  function replaceLeaf(original, replacement) {
    if (!replacement || replacement === original) return;
    var all = document.querySelectorAll('h1,h2,h3,h4,p,span');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!el.firstElementChild && el.textContent.trim() === original) {
        el.textContent = replacement;
        return;
      }
    }
  }

  function run() {
    if (overrides.title) replaceLeaf(def.title, overrides.title);
    if (overrides.desc)  replaceLeaf(def.desc,  overrides.desc);
    if (overrides.role)  replaceLeaf(def.role,  overrides.role);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
