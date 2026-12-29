(() => {
  const hero = document.querySelector('main .pagehero');
  if (!hero) return;
  const slides = [
    ['Fixed Restorations','fixed','fixed-crowns-and-bridge.jpg','Crowns and bridge restorations'],
    ['Implant Restorations','implant','implant-full-arch-pink-zirconia.jpg','Full-arch implant restoration'],
    ['Removable Prosthetics','removable','removable-full-denture.jpg','Removable full denture'],
    ['Digital Solutions','digital','digital-zirconia-milling-disc.jpg','Restorations in a milling disc'],
    ['Other Orthodontic','orthodontic','orthodontic-appliance-workbench.jpg','Orthodontic appliance on a model'],
    ['Fixed Restorations','fixed','fixed-two-unit-bridge.jpg','Two-unit dental bridge'],
    ['Implant Restorations','implant','implant-supported-full-arch.jpg','Implant-supported full arch'],
    ['Removable Prosthetics','removable','removable-acrylic-denture.jpg','Acrylic denture'],
    ['Digital Solutions','digital','factory-jiny-milling-original.jpg','Dental milling equipment'],
    ['Other Orthodontic','orthodontic','orthodontic-appliance-closeup.jpg','Orthodontic appliance detail']
  ];
  const section = document.createElement('section');
  section.className = 'products-showcase';
  section.setAttribute('aria-label','Product examples carousel');
  section.setAttribute('aria-roledescription','carousel');
  section.innerHTML = `<div class="showcase-photo"></div>
    <div class="showcase-shade"></div>
    <div class="wrap showcase-content">
      <div class="eyebrow">Our services</div>
      <h1>Products &amp; Services</h1>
      <div class="showcase-detail" aria-live="polite"><p class="showcase-category"></p><a class="showcase-link" href="category.html">View examples <span aria-hidden="true">↗</span></a></div>
    </div>
    <div class="wrap showcase-controls">
      <div class="showcase-dots" aria-label="Choose a slide"></div>
      <div class="showcase-arrows">
        <button type="button" class="showcase-prev" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>
        <button type="button" class="showcase-next" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>
      </div>
    </div>`;
  const photo = section.querySelector('.showcase-photo');
  window.addEventListener('resize', () => photo.querySelectorAll('.showcase-frame').forEach(frame => frame.centerTeeth?.()));
  const category = section.querySelector('.showcase-category');
  const link = section.querySelector('.showcase-link');
  const dots = section.querySelector('.showcase-dots');
  let current = 0, requested = 0, requestId = 0;
  const preloads = new Map();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, hovering = false, focused = false, timer;
  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovering && !focused && !document.hidden) {
      timer = setTimeout(() => show(requested+1), 3000);
    }
  }
  const buttons = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Slide '+(i+1)+': '+slide[0]);
    button.addEventListener('click', () => show(i));
    dots.append(button);
    return button;
  });
  function preload(index) {
    if (!preloads.has(index)) {
      const image = new Image();
      image.decoding = 'async';
      image.src = 'assets/'+slides[index][2];
      const ready = (image.decode ? image.decode() : new Promise((resolve,reject) => {
        if (image.complete && image.naturalWidth) resolve();
        else { image.onload = resolve; image.onerror = reject; }
      })).then(() => image);
      preloads.set(index, ready);
      ready.catch(() => preloads.delete(index));
    }
    return preloads.get(index);
  }
  async function show(index) {
    clearTimeout(timer);
    requested = (index + slides.length) % slides.length;
    const target = requested, id = ++requestId;
    if (target === current && photo.querySelector('.is-current')) { schedule(); return; }
    let loaded;
    try { loaded = await preload(target); } catch { if (id === requestId) schedule(); return; }
    if (id !== requestId) return;
    let frame = loaded.cloneNode();
    frame.className = 'showcase-frame'+(slides[target][2] === 'orthodontic-appliance-closeup.jpg' ? ' focus-orthodontic' : slides[target][2] === 'orthodontic-appliance-workbench.jpg' ? ' focus-workbench' : '');
    frame.alt = slides[target][3];
    try { if (frame.decode) await frame.decode(); } catch { if (id === requestId) schedule(); return; }
    if (id !== requestId) return;
    if (frame.matches('.focus-workbench, .focus-orthodontic')) {
      const image = frame;
      const focusY = image.classList.contains('focus-workbench') ? 0.70 : 0.76;
      const panel = document.createElement('div');
      panel.className = image.className;
      image.className = 'focused-photo';
      panel.append(image);
      frame = panel;
      const centerTeeth = () => {
        const w = panel.clientWidth, h = panel.clientHeight;
        if (!w || !h || !image.naturalWidth) return;
        const scale = Math.max(w / image.naturalWidth,
          h / (2 * Math.min(focusY, 1 - focusY) * image.naturalHeight));
        const displayScale = scale * (panel.classList.contains('focus-workbench') ? 0.94 : 1);
        const iw = image.naturalWidth * displayScale, ih = image.naturalHeight * displayScale;
        Object.assign(image.style, {
          width: iw+'px', height: ih+'px',
          left: (iw < w ? w - iw : Math.max(w - iw, Math.min(0, w / 2 - iw * 0.52)))+'px',
          top: (h / 2 - ih * focusY)+'px'
        });
      };
      panel.centerTeeth = centerTeeth;
    }
    const previous = photo.querySelector('.is-current');
    photo.append(frame);
    if (frame.centerTeeth) frame.centerTeeth();
    if (!previous || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame.classList.add('is-current');
      photo.querySelectorAll('.showcase-frame:not(.is-current)').forEach(el => el.remove());
    } else {
      // Keep the previous image visible until the replacement has decoded.
      void frame.offsetWidth;
      frame.classList.add('is-current');
      previous.classList.remove('is-current');
      setTimeout(() => previous.remove(), 300);
    }
    current = target;
    const [name, type] = slides[current];
    category.textContent = name;
    link.href = 'category.html?type='+type;
    buttons.forEach((button, i) => {
      button.classList.toggle('is-active', i === current);
      button.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
    schedule();
  }
  section.querySelector('.showcase-prev').addEventListener('click', () => show(requested-1));
  section.querySelector('.showcase-next').addEventListener('click', () => show(requested+1));
  section.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(requested+(event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  section.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  section.addEventListener('mouseleave', () => { hovering = false; schedule(); });
  section.addEventListener('focusin', () => { focused = true; schedule(); });
  section.addEventListener('focusout', event => {
    if (!section.contains(event.relatedTarget)) { focused = false; schedule(); }
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  hero.replaceWith(section);
  show(0);
  const warmCache = () => {
    let next = 1;
    const loadNext = () => {
      if (next >= slides.length) return;
      preload(next++).catch(() => {}).finally(() => setTimeout(loadNext, 80));
    };
    loadNext();
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warmCache, {timeout: 1500});
  else setTimeout(warmCache, 400);
})();
