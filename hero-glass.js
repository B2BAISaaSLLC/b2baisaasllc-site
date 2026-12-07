(() => {
  const hero = document.querySelector('.hero');
  const title = hero?.querySelector('h1');
  const cube = hero?.querySelector('.hero__layer[src*="object-glass-cube"]');
  if (!hero || !title || !cube) return;

  // Keep the heading whole and move it with the central glass cube.
  title.classList.add('hero__title-overlay');
  const layers = [...hero.querySelectorAll('.hero__layer')];
  const pointer = { x: 0, y: 0 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const termSets = {
    "la": ["Technologia.", "Progressus.", "Concordia."],
    "grc": ["Τέχνη.", "Πρόοδος.", "Ἁρμονία."],
    "orv": ["Мастерꙑни.", "Преуспѣниѥ.", "Съгласиѥ."],
    "ab": ["Атехнологиа.", "Аҿиара.", "Аимадара."],
    "sah": ["Технологиялар.", "Сайдыы.", "Сөп түбэһии."],
    "ba": ["Технологиялар.", "Алға китеш.", "Ярашыусанлыҡ."],
    'es-ES': ['Tecnología.', 'Progreso.', 'Compatibilidad.'],
    'de-DE': ['Technologie.', 'Fortschritt.', 'Kompatibilität.'],
    'sr-RS': ["Технологија.", "Напредак.", "Компатибилност."],
    'sr-Latn': ["Tehnologija.", "Napredak.", "Kompatibilnost."],
    'et-EE': ["Tehnoloogia.", "Edusammud.", "Ühilduvus."],
    'pl-PL': ["Technologia.", "Postęp.", "Kompatybilność."],
    'be-BY': ["Тэхналогіі.", "Прагрэс.", "Сумяшчальнасць."],
    'zh-TW': ["科技。", "進步。", "相容性。"],
    'uz-UZ': ["Texnologiya.", "Taraqqiyot.", "Moslik."],
    'is-IS': ["Tækni.", "Framfarir.", "Samhæfni."],
    'nb-NO': ["Teknologi.", "Fremskritt.", "Kompatibilitet."],
    'sv-SE': ["Teknik.", "Framsteg.", "Kompatibilitet."],
    'tt-RU': ["Технологияләр.", "Алгарыш.", "Ярашу."],
    'ru-RU': ['Технологии.', 'Прогресс.', 'Совместимость.'],
    'en-US': ['Technology.', 'Progress.', 'Compatibility.'],
    'eu-ES': ['Teknologia.', 'Aurrerapena.', 'Bateragarritasuna.'],
    'ka-GE': ['ტექნოლოგია.', 'პროგრესი.', 'თავსებადობა.'],
    'hy-AM': ['Տեխնոլոգիա։', 'Առաջընթաց։', 'Համատեղելիություն։']
  };
  const terms = termSets[document.documentElement.lang] || (document.documentElement.lang.startsWith('en-') ? termSets['en-US'] : termSets['ru-RU']);
  let termBag = [];
  let currentTerm = title.textContent.trim();

  layers.forEach((layer, index) => {
    layer.style.setProperty('--arrival-delay', `${index * 50}ms`);
  });

  function fitTitle() {
    title.style.removeProperty('font-size');
    const availableWidth = Math.max(1, hero.clientWidth - 40);
    if (title.scrollWidth > availableWidth) {
      const currentSize = parseFloat(getComputedStyle(title).fontSize);
      title.style.fontSize = (currentSize * availableWidth / title.scrollWidth * 0.96) + 'px';
    }
  }

  function setTerm(term, animate = true) {
    currentTerm = term;
    title.setAttribute('aria-label', term);
    title.classList.remove('hero-title--entering');
    const fragment = document.createDocumentFragment();
    Array.from(term).forEach((glyph, index) => {
      const span = document.createElement('span');
      span.className = 'hero-title__glyph';
      span.style.setProperty('--glyph-delay', `${index * 4}ms`);
      span.textContent = glyph;
      fragment.append(span);
    });
    title.replaceChildren(fragment);
    fitTitle();
    if (animate && !reduced) {
      void title.offsetWidth;
      title.classList.add('hero-title--entering');
    }
  }

  function nextTerm() {
    if (!termBag.length) {
      termBag = [...terms];
      for (let i = termBag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [termBag[i], termBag[j]] = [termBag[j], termBag[i]];
      }
    }
    if (termBag[0] === currentTerm) [termBag[0], termBag[1]] = [termBag[1], termBag[0]];
    return termBag.shift();
  }

  function updateParallax() {
    const rect = hero.getBoundingClientRect();
    const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height), 0, 1);
    if (reduced) return;
    let cubeTransform = 'translate3d(0,0,0)';
    layers.forEach(layer => {
      const depth = Number(layer.dataset.depth || .3);
      const driftX = Number(layer.dataset.driftX || 1);
      const driftY = Number(layer.dataset.driftY || 1);
      const x = pointer.x * depth * 28 * driftX;
      const y = pointer.y * depth * 16 * driftY + (0.62 - progress) * depth * rect.height * .44;
      const transform = `translate3d(${x}px,${y}px,0) scale(${1 + depth * .012})`;
      layer.style.transform = transform;
      if (layer === cube) cubeTransform = transform;
    });
    title.style.setProperty('--cube-motion', cubeTransform);
  }

  setTerm(currentTerm, false);
  if (!reduced) {
    hero.classList.add('hero--objects-entering', 'hero--title-pending');
    setTimeout(() => {
      hero.classList.remove('hero--title-pending');
      setTerm(currentTerm, true);
    }, 570);
  }
  addEventListener('resize', () => {
    fitTitle();
    updateParallax();
  }, { passive: true });
  document.fonts?.ready.then(fitTitle);
  addEventListener('scroll', updateParallax, { passive: true });
  document.addEventListener('pointermove', event => {
    if (reduced) return;
    pointer.x = (event.clientX / innerWidth - .5) * 2;
    pointer.y = (event.clientY / innerHeight - .5) * 2;
    updateParallax();
  }, { passive: true });
  setInterval(() => setTerm(nextTerm()), 4200);
  updateParallax();
})();

