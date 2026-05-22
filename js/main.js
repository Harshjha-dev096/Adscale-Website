/* ═══════════════════════════════════════════════════════════════
   ADSCALE MEDIA — main.js
   Design: Updated (Hyperspeed + LightBeam + Dark Navy)
   Save to: Desktop/Adscale_Media_Updated/js/main.js
   Covers: ALL pages — index, about, services, case-studies,
           blog, industries, contact, team
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ═══════════════════════════════════════
   0. UTILITIES
═══════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);
const delay = ms => new Promise(r => setTimeout(r, ms));
const debounce = (fn, ms = 120) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/* ═══════════════════════════════════════
   1. LOADER
═══════════════════════════════════════ */
function initLoader() {
  const loader = $('#loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      // Trigger hero / page-hero reveals after loader hides
      $$('#hero .reveal, .page-hero .reveal, .hero-eyebrow, .hero-headline, .hero-sub, .hero-actions').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 120);
      });
    }, 2600);
  });
}

/* ═══════════════════════════════════════
   2. CUSTOM CURSOR
═══════════════════════════════════════ */
function initCursor() {
  const cursor = $('.cursor, #cursor');
  const ring   = $('.cursor-ring, #cursor-ring, #cur-ring');
  if (!cursor) return;

  let mX = 0, mY = 0, rX = 0, rY = 0;

  on(document, 'mousemove', e => {
    mX = e.clientX; mY = e.clientY;
    cursor.style.left = mX + 'px';
    cursor.style.top  = mY + 'px';
  });

  if (ring) {
    (function animRing() {
      rX += (mX - rX) * 0.11;
      rY += (mY - rY) * 0.11;
      ring.style.left = rX + 'px';
      ring.style.top  = rY + 'px';
      requestAnimationFrame(animRing);
    })();
  }

  // Cursor grow on interactive elements
  const interactives = 'a, button, .service-card, .case-card, .team-card, .blog-card, .industry-card, .value-card, .lb, .faq-item, .reel-card, .pricing-card, .testimonial-card';
  on(document, 'mouseover', e => {
    if (e.target.closest(interactives)) document.body.classList.add('cursor-lg');
  });
  on(document, 'mouseout', e => {
    if (e.target.closest(interactives)) document.body.classList.remove('cursor-lg');
  });

  on(document, 'mouseleave', () => { cursor.style.opacity = '0'; ring && (ring.style.opacity = '0'); });
  on(document, 'mouseenter', () => { cursor.style.opacity = '1'; ring && (ring.style.opacity = '1'); });
}

/* ═══════════════════════════════════════
   3. HYPERSPEED WARP ENGINE (Three.js)
   Only runs on pages with #warp-canvas
═══════════════════════════════════════ */
function initWarpEngine() {
  const canvas = $('#warp-canvas');
  if (!canvas || !window.THREE) return;

  const THREE    = window.THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene  = new THREE.Scene();
  scene.background = new THREE.Color(0x060C14);

  const camera = new THREE.PerspectiveCamera(90, 1, 0.1, 5000);
  camera.position.set(0, 4, 10);

  /* AdScale brand colors — Blue + Green + Orange/Red */
  const COLORS = {
    left:   [0xF4A261, 0xE63946, 0xF4A261],
    right:  [0x0A66C2, 0x00C896, 0x0D6EC4],
    sticks: 0x0A66C2
  };

  function resize() {
    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  on(window, 'resize', debounce(resize));
  resize();

  /* Road */
  const roadGeo = new THREE.PlaneGeometry(12, 800);
  const roadMat = new THREE.MeshBasicMaterial({ color: 0x080808 });
  const road    = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.y = -0.1;
  scene.add(road);

  /* Island */
  const iGeo    = new THREE.PlaneGeometry(2, 800);
  const iMat    = new THREE.MeshBasicMaterial({ color: 0x0A0A0A });
  const island  = new THREE.Mesh(iGeo, iMat);
  island.rotation.x = -Math.PI / 2;
  island.position.y = 0.01;
  scene.add(island);

  /* Light streaks */
  const COUNT     = 300;
  const geo       = new THREE.BufferGeometry();
  const positions = new Float32Array(COUNT * 6);
  const lColors   = new Float32Array(COUNT * 6);

  for (let i = 0; i < COUNT; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const lane = (Math.floor(Math.random() * 3) + 1) * 1.5 * side;
    const z    = -(Math.random() * 400);
    const len  = 8 + Math.random() * 40;
    const y    = 0.3 + Math.random() * 0.4;
    const idx  = i * 6;
    positions[idx]   = lane; positions[idx+1] = y; positions[idx+2] = z;
    positions[idx+3] = lane; positions[idx+4] = y; positions[idx+5] = z - len;
    const palette  = side > 0 ? COLORS.left : COLORS.right;
    const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    lColors[idx] = lColors[idx+3] = c.r;
    lColors[idx+1] = lColors[idx+4] = c.g;
    lColors[idx+2] = lColors[idx+5] = c.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(lColors, 3));
  const mat = new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  scene.add(new THREE.LineSegments(geo, mat));

  /* Side sticks */
  const SC   = 60;
  const sGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(SC * 6);
  const sCol = new Float32Array(SC * 6);
  for (let i = 0; i < SC; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * 8;
    const z = -(i / SC) * 400;
    const h = 1.5 + Math.random() * 0.5;
    const idx = i * 6;
    sPos[idx] = x; sPos[idx+1] = 0; sPos[idx+2] = z;
    sPos[idx+3] = x; sPos[idx+4] = h; sPos[idx+5] = z;
    const c = new THREE.Color(COLORS.sticks);
    sCol[idx] = sCol[idx+3] = c.r;
    sCol[idx+1] = sCol[idx+4] = c.g;
    sCol[idx+2] = sCol[idx+5] = c.b;
  }
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color',    new THREE.BufferAttribute(sCol, 3));
  scene.add(new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.6,
    blending: THREE.AdditiveBlending, depthWrite: false
  })));

  /* Ambient particles */
  const PC   = 500;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PC * 3);
  for (let i = 0; i < PC; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 30;
    pPos[i*3+1] = Math.random() * 10;
    pPos[i*3+2] = -(Math.random() * 400);
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0x0A66C2, size: 0.06, transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending
  })));

  scene.add(new THREE.AmbientLight(0x0A1220, 1));
  const dl = new THREE.DirectionalLight(0xF4A261, 0.5);
  dl.position.set(0, 10, 5);
  scene.add(dl);

  const state  = { speed: 1, targetSpeed: 1, fov: 90, targetFov: 90 };
  const RL     = 400;

  function tickStreaks(dt) {
    const p = geo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      const idx = i * 6;
      p[idx+2] += state.speed * dt * 120;
      p[idx+5] += state.speed * dt * 120;
      const w = Math.sin(Date.now() * 0.001 + i) * 0.002;
      p[idx]   += w; p[idx+3] += w;
      if (p[idx+2] > 20) {
        const z = -(RL + Math.random() * 50);
        const l = 8 + Math.random() * 40;
        p[idx+2] = z; p[idx+5] = z - l;
      }
    }
    geo.attributes.position.needsUpdate = true;

    const sp = sGeo.attributes.position.array;
    for (let i = 0; i < SC; i++) {
      const idx = i * 6;
      sp[idx+2] += state.speed * dt * 120;
      sp[idx+5] += state.speed * dt * 120;
      if (sp[idx+2] > 20) { sp[idx+2] = -RL; sp[idx+5] = -RL; }
    }
    sGeo.attributes.position.needsUpdate = true;

    const pp = pGeo.attributes.position.array;
    for (let i = 0; i < PC; i++) {
      pp[i*3+2] += state.speed * dt * 60;
      if (pp[i*3+2] > 20) pp[i*3+2] = -RL;
    }
    pGeo.attributes.position.needsUpdate = true;
  }

  let last = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    state.speed += (state.targetSpeed - state.speed) * 0.06;
    state.fov   += (state.targetFov   - state.fov)   * 0.06;
    camera.fov  = state.fov;
    camera.updateProjectionMatrix();
    camera.position.x = Math.sin(now * 0.0003) * 0.8;
    camera.position.y = 4 + Math.sin(now * 0.0002) * 0.3;
    camera.lookAt(camera.position.x * 0.3, 2, -30);
    mat.opacity = Math.min(0.85, 0.4 + state.speed * 0.2);
    tickStreaks(dt);
    renderer.render(scene, camera);
  }
  animate(0);

  /* Speed-up interaction */
  function speedUp()  { state.targetSpeed = 4; state.targetFov = 150; }
  function slowDown() { state.targetSpeed = 1; state.targetFov = 90;  }
  on(window, 'mousedown',  speedUp);
  on(window, 'mouseup',    slowDown);
  on(window, 'touchstart', speedUp,  { passive: true });
  on(window, 'touchend',   slowDown, { passive: true });
}

/* ═══════════════════════════════════════
   4. NAVBAR
═══════════════════════════════════════ */
function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  let lastY = 0;

  on(window, 'scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    if (y > 350 && y > lastY) {
      navbar.classList.add('hidden');
    } else {
      navbar.classList.remove('hidden');
    }
    lastY = y;
  }, { passive: true });

  /* Active nav link by pathname */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a, .mobile-nav-list a').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href === page || (page === '' && href === 'index.html') || href === page.replace('.html', '')) {
      a.classList.add('active');
    }
  });

  /* Smooth scroll for same-page anchor links */
  $$('a[href^="#"]').forEach(a => {
    on(a, 'click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
    });
  });
}

/* ═══════════════════════════════════════
   5. MOBILE MENU
═══════════════════════════════════════ */
window.toggleMenu = function () {
  const menu = $('#mobile-menu');
  const ham  = $('#hamburger');
  if (menu) menu.classList.toggle('open');
  if (ham)  ham.classList.toggle('open');
  document.body.style.overflow = menu?.classList.contains('open') ? 'hidden' : '';
};

window.closeMenu = function () {
  const menu = $('#mobile-menu');
  const ham  = $('#hamburger');
  if (menu) menu.classList.remove('open');
  if (ham)  ham.classList.remove('open');
  document.body.style.overflow = '';
};

/* Also handle hamburger #ham (updated design) */
function initMobileMenu() {
  const ham = $('#ham');
  const mob = $('#mob-nav');
  if (!ham || !mob) return;

  on(ham, 'click', () => {
    const open = mob.style.display === 'flex';
    mob.style.display = open ? 'none' : 'flex';
    ham.classList.toggle('open', !open);
    document.body.style.overflow = open ? '' : 'hidden';
  });

  $$('a', mob).forEach(a => on(a, 'click', () => {
    mob.style.display = 'none';
    ham.classList.remove('open');
    document.body.style.overflow = '';
  }));
}

/* ═══════════════════════════════════════
   6. SCROLL REVEAL
═══════════════════════════════════════ */
function initScrollReveal() {
  const els = $$('.reveal, .reveal-left, .reveal-right');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -55px 0px' });

  els.forEach(el => obs.observe(el));
}

/* ═══════════════════════════════════════
   7. ANIMATED COUNTERS
═══════════════════════════════════════ */
function initCounters() {
  /* Supports both data-target (original) and data-counter (updated) */
  const els = $$('[data-target], [data-counter]');
  if (!els.length) return;

  function animateCounter(el) {
    const target   = parseFloat(el.dataset.target || el.dataset.counter);
    const suffix   = el.dataset.suffix || '';
    const prefix   = el.dataset.prefix || '';
    const decimal  = parseInt(el.dataset.decimal || '0');
    const duration = 2000;
    const start    = performance.now();

    function update(now) {
      const p    = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val  = target * ease;
      el.textContent = prefix + (decimal ? val.toFixed(decimal) : Math.floor(val)) + suffix;
      if (p < 1) requestAnimationFrame(update);
      else el.textContent = prefix + (decimal ? target.toFixed(decimal) : target) + suffix;
    }
    requestAnimationFrame(update);
  }

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  els.forEach(el => obs.observe(el));
}

/* ═══════════════════════════════════════
   8. PROGRESS BAR
═══════════════════════════════════════ */
function initProgressBar() {
  const bar = $('#progress-bar, #progress');
  if (!bar) return;
  on(window, 'scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = clamp(pct, 0, 100) + '%';
  }, { passive: true });
}

/* ═══════════════════════════════════════
   9. SCROLL TO TOP
═══════════════════════════════════════ */
function initScrollTop() {
  /* Updated design (.lb-circle button) */
  const stbLb = $('#scroll-top-lb, #stb');
  if (stbLb) {
    on(window, 'scroll', () => {
      const on_ = window.scrollY > 500;
      stbLb.style.opacity       = on_ ? '1' : '0';
      stbLb.style.transform     = on_ ? 'translateY(0)' : 'translateY(20px)';
      stbLb.style.pointerEvents = on_ ? 'all' : 'none';
      stbLb.classList.toggle('on', on_);
    }, { passive: true });
    on(stbLb, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

/* ═══════════════════════════════════════
   10. TICKER / MARQUEE
═══════════════════════════════════════ */
function initTicker() {
  $$('.ticker-track, .clients-track').forEach(track => {
    if (!track) return;
    /* Duplicate for seamless loop */
    track.innerHTML += track.innerHTML;
    const wrap = track.parentElement;
    on(wrap, 'mouseenter', () => track.style.animationPlayState = 'paused');
    on(wrap, 'mouseleave', () => track.style.animationPlayState = 'running');
  });
}

/* ═══════════════════════════════════════
   11. 3D TILT — CARDS
═══════════════════════════════════════ */
function initCardTilt() {
  $$('.service-card, .team-card, .case-card, .value-card, .industry-card').forEach(card => {
    on(card, 'mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const rx =  (e.clientY - cy) / rect.height * 7;
      const ry = -(e.clientX - cx) / rect.width  * 7;
      card.style.transform = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.transition = 'transform 0.08s linear';
    });
    on(card, 'mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)';
    });
  });
}

/* ═══════════════════════════════════════
   12. HERO 3D CARD TILT
═══════════════════════════════════════ */
function initHero3DCard() {
  const card = $('.hero-3d-card');
  if (!card) return;
  on(document, 'mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const rx =  (e.clientY - cy) / window.innerHeight * 14;
    const ry = -(e.clientX - cx) / window.innerWidth  * 18;
    card.style.transform = `perspective(1000px) rotateX(${rx + 4}deg) rotateY(${ry - 10}deg)`;
  });
}

/* ═══════════════════════════════════════
   13. HERO CHART ANIMATION
═══════════════════════════════════════ */
function initHeroChart() {
  const bars = $$('.h3d-bar');
  if (!bars.length) return;
  const heights = [30, 50, 40, 70, 55, 85, 65, 100, 75, 90];
  bars.forEach((bar, i) => { bar.style.height = (heights[i] || 60) + '%'; });
  setInterval(() => {
    bars.forEach(bar => { bar.style.height = (Math.random() * 60 + 30) + '%'; });
  }, 2500);
}

/* ═══════════════════════════════════════
   14. TESTIMONIALS CAROUSEL
═══════════════════════════════════════ */
let tIdx = 0;
const tTrack = $('#testimonialTrack');

function visibleT() {
  return window.innerWidth < 768 ? 1 : window.innerWidth < 1100 ? 2 : 3;
}

function moveT() {
  if (!tTrack || !tTrack.children.length) return;
  const cardW = tTrack.children[0].offsetWidth + 24;
  const max   = Math.max(0, tTrack.children.length - visibleT());
  if (tIdx > max) tIdx = 0;
  tTrack.style.transform = `translateX(-${tIdx * cardW}px)`;
}

window.nextT = function () {
  if (!tTrack) return;
  const max = Math.max(0, tTrack.children.length - visibleT());
  tIdx = tIdx >= max ? 0 : tIdx + 1;
  moveT();
};

window.prevT = function () {
  if (!tTrack) return;
  const max = Math.max(0, tTrack.children.length - visibleT());
  tIdx = tIdx <= 0 ? max : tIdx - 1;
  moveT();
};

function initTestimonials() {
  if (!tTrack) return;
  on(window, 'resize', debounce(moveT));
  setInterval(window.nextT, 4200);
}

/* ═══════════════════════════════════════
   15. BLOG FILTER
═══════════════════════════════════════ */
window.filterBlog = function (cat, btn) {
  $$('.bcat-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  $$('.blog-card[data-cat]').forEach(card => {
    const show = cat === 'all' || (card.dataset.cat || '').toLowerCase() === cat.toLowerCase();
    card.style.display     = show ? '' : 'none';
    card.style.opacity     = show ? '1' : '0';
    card.style.pointerEvents = show ? '' : 'none';
  });
};

/* ═══════════════════════════════════════
   16. SERVICE STICKY NAV
═══════════════════════════════════════ */
function initServiceNav() {
  const btns = $$('.snav-btn');
  if (!btns.length) return;

  const blocks = $$('.service-block[id]');
  if (!blocks.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        btns.forEach(b => b.classList.toggle('active', b.dataset.target === e.target.id));
      }
    });
  }, { threshold: 0.4, rootMargin: '-80px 0px -40% 0px' });

  blocks.forEach(b => obs.observe(b));

  btns.forEach(btn => {
    on(btn, 'click', () => {
      const target = $(btn.dataset.target ? `#${btn.dataset.target}` : btn.getAttribute('onclick')?.match(/'(#[^']+)'/)?.[1] || '');
      if (target) {
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 130, behavior: 'smooth' });
      }
    });
  });
}

/* ═══════════════════════════════════════
   17. FAQ ACCORDION
═══════════════════════════════════════ */
window.toggleFAQ = function (el) {
  const isOpen = el.classList.contains('open');
  $$('.faq-item.open').forEach(i => i.classList.remove('open'));
  if (!isOpen) el.classList.add('open');
};

function initFAQ() {
  $$('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-question, .faq-q');
    if (!q) return;
    on(q, 'click', () => {
      const isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ═══════════════════════════════════════
   18. CONTACT FORM
═══════════════════════════════════════ */
function initContactForm() {
  /* Updated design — form with id="cf" */
  const cf = $('#cf');
  if (cf) {
    on(cf, 'submit', async e => {
      e.preventDefault();
      const btn = cf.querySelector('button[type="submit"]');
      const txt = btn?.querySelector('.lb-text');
      if (btn) { btn.disabled = true; }
      if (txt) txt.textContent = 'Sending...';

      await delay(1300);

      if (txt) txt.innerHTML = '✓ Sent! We\'ll be in touch soon.';
      if (btn) {
        btn.style.cssText += ';box-shadow:0 0 28px -4px rgba(0,200,150,.5);';
      }
      showToast('Message sent! We\'ll get back within 24 hours.', 'success');
      setTimeout(() => cf.reset(), 2000);
      setTimeout(() => {
        if (btn) { btn.disabled = false; }
        if (txt) txt.innerHTML = 'Send Message <span class="arrow">→</span>';
        if (btn) btn.style.cssText = btn.style.cssText.replace(/box-shadow:[^;]+;/, '');
      }, 5000);
    });
  }
}

/* Original design — submitForm() global */
window.submitForm = function () {
  const name  = $('#cName')?.value?.trim();
  const email = $('#cEmail')?.value?.trim();
  const phone = $('#cPhone')?.value?.trim();
  if (!name || !email || !phone) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }
  const btn = $('.contact-form-body .btn, #contactFormBody .btn');
  if (btn) { btn.textContent = '✓ Message Sent!'; btn.style.background = 'var(--green)'; btn.disabled = true; }

  delay(1000).then(() => {
    const body = $('#contactFormBody');
    if (body) {
      body.innerHTML = `
        <div style="text-align:center;padding:48px 20px;">
          <div style="font-size:52px;margin-bottom:18px;">🚀</div>
          <h3 style="font-family:var(--font-head);color:var(--white);margin-bottom:10px;font-size:22px;">You're on our radar!</h3>
          <p style="color:var(--text-secondary);">We'll get back within <strong style="color:var(--blue);">24 hours</strong>.</p>
          <a href="https://wa.me/917388509954" target="_blank"
            style="display:inline-flex;align-items:center;gap:8px;margin-top:26px;
            padding:13px 26px;background:#25D366;color:#fff;border-radius:100px;
            font-weight:700;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;
            text-decoration:none;box-shadow:0 4px 20px rgba(37,211,102,.3);">
            💬 WhatsApp Us Now
          </a>
        </div>`;
    }
  });
};

/* ═══════════════════════════════════════
   19. NEWSLETTER
═══════════════════════════════════════ */
window.subscribeNewsletter = function () {
  const input = $('#newsletterEmail');
  if (!input || !input.value.includes('@')) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }
  showToast('✓ Subscribed! Welcome to AdScale Insights.', 'success');
  input.value = '';
};

/* ═══════════════════════════════════════
   20. TOAST NOTIFICATION
═══════════════════════════════════════ */
function showToast(message, type = 'success') {
  const existing = $('.as-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'as-toast';

  const isSuccess = type === 'success';
  Object.assign(toast.style, {
    position:       'fixed',
    bottom:         '2.5rem',
    left:           '50%',
    transform:      'translateX(-50%) translateY(20px)',
    background:     isSuccess ? 'rgba(0,200,150,.1)' : 'rgba(230,57,70,.1)',
    border:         `1px solid ${isSuccess ? 'rgba(0,200,150,.35)' : 'rgba(230,57,70,.35)'}`,
    color:          isSuccess ? '#00C896' : '#E63946',
    padding:        '.85rem 1.8rem',
    borderRadius:   '100px',
    display:        'flex',
    alignItems:     'center',
    gap:            '.6rem',
    fontSize:       '.85rem',
    fontFamily:     'var(--font-body)',
    fontWeight:     '600',
    backdropFilter: 'blur(20px)',
    zIndex:         '99999',
    opacity:        '0',
    transition:     'opacity .3s, transform .3s',
    whiteSpace:     'nowrap',
    boxShadow:      '0 8px 32px rgba(0,0,0,.3)',
  });

  toast.innerHTML = `<span>${isSuccess ? '✓' : '!'}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => toast.remove(), 350);
  }, 4000);
}

/* ═══════════════════════════════════════
   21. PARALLAX ORBS
═══════════════════════════════════════ */
function initParallax() {
  const orb1 = $('.hero-orb-1');
  const orb2 = $('.hero-orb-2');
  if (!orb1 && !orb2) return;

  on(window, 'scroll', () => {
    const y = window.scrollY;
    if (orb1) orb1.style.transform = `translateY(${y * 0.18}px)`;
    if (orb2) orb2.style.transform = `translateY(${-y * 0.13}px)`;
  }, { passive: true });

  /* Hero mouse-move glow */
  const heroGlow = $('.hero-overlay');
  const hero     = $('#hero');
  if (hero && heroGlow) {
    on(hero, 'mousemove', e => {
      const x = (e.clientX / window.innerWidth  - 0.5) * 60;
      const y = (e.clientY / window.innerHeight - 0.5) * 40;
      heroGlow.style.backgroundImage = `radial-gradient(ellipse at calc(50% + ${x}px) calc(0% + ${y}px), rgba(10,102,194,.14) 0%, transparent 65%)`;
    });
  }
}

/* ═══════════════════════════════════════
   22. ACTIVE NAV SECTION (scroll spy)
═══════════════════════════════════════ */
function initScrollSpy() {
  const sections = $$('section[id]');
  const navAs    = $$('.nav-links a[href^="#"]');
  if (!sections.length || !navAs.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => obs.observe(s));
}

/* ═══════════════════════════════════════
   23. LIGHTBEAM — MOBILE TAP FEEDBACK
═══════════════════════════════════════ */
function initLightBeamTap() {
  $$('.lb').forEach(btn => {
    on(btn, 'pointerdown',  () => { btn.style.transform = 'scale(0.97)'; });
    on(btn, 'pointerup',   () => { btn.style.transform = ''; });
    on(btn, 'pointerleave',() => { btn.style.transform = ''; });
  });
}

/* ═══════════════════════════════════════
   24. GSTIN COPY
═══════════════════════════════════════ */
function initGSTINCopy() {
  $$('.gstin-badge, #gstin-copy, .gstin').forEach(el => {
    on(el, 'click', function () {
      navigator.clipboard?.writeText('09GYAPD4822F1ZN').then(() => {
        const original = this.textContent;
        this.textContent = '✓ Copied!';
        setTimeout(() => { this.textContent = original; }, 2200);
        showToast('GSTIN copied to clipboard!', 'success');
      });
    });
  });
}

/* ═══════════════════════════════════════
   25. CASE STUDY — BEFORE/AFTER
═══════════════════════════════════════ */
function initCaseStudies() {
  $$('.case-card').forEach(card => {
    on(card, 'click', () => {
      const link = card.querySelector('a[href]');
      if (link) link.click();
    });
  });
}

/* ═══════════════════════════════════════
   26. PRICING TOGGLE (if present)
═══════════════════════════════════════ */
window.togglePricing = function (type, btn) {
  $$('.pricing-toggle-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  $$('[data-monthly][data-yearly]').forEach(el => {
    el.textContent = type === 'monthly' ? el.dataset.monthly : el.dataset.yearly;
  });
};

/* ═══════════════════════════════════════
   27. INDUSTRY FILTER
═══════════════════════════════════════ */
window.filterIndustry = function (cat, btn) {
  $$('.industry-filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  $$('.industry-card[data-cat]').forEach(card => {
    const show = cat === 'all' || (card.dataset.cat || '') === cat;
    card.style.display = show ? '' : 'none';
  });
};

/* ═══════════════════════════════════════
   28. PAGE TRANSITION (fade in)
═══════════════════════════════════════ */
function initPageTransition() {
  document.body.style.opacity    = '0';
  document.body.style.transition = 'opacity .45s ease';
  window.addEventListener('load', () => {
    requestAnimationFrame(() => { document.body.style.opacity = '1'; });
  });

  /* Fade out on internal link click */
  $$('a[href]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#') && !href.startsWith('http') && !href.startsWith('mailto') && !href.startsWith('tel')) {
      on(a, 'click', e => {
        e.preventDefault();
        document.body.style.opacity = '0';
        setTimeout(() => { window.location.href = href; }, 400);
      });
    }
  });
}

/* ═══════════════════════════════════════
   29. LAZY IMAGES
═══════════════════════════════════════ */
function initLazyImages() {
  const imgs = $$('img[data-src]');
  if (!imgs.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const img = e.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.style.animation = 'fadeUpBasic .4s ease forwards';
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  imgs.forEach(img => obs.observe(img));
}

/* ═══════════════════════════════════════
   30. WINDOW RESIZE — RE-INIT
═══════════════════════════════════════ */
on(window, 'resize', debounce(() => {
  moveT();
}, 250));

/* ═══════════════════════════════════════
   INIT ALL
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initNavbar();
  initMobileMenu();
  initWarpEngine();
  initScrollReveal();
  initCounters();
  initProgressBar();
  initScrollTop();
  initTicker();
  initCardTilt();
  initHero3DCard();
  initHeroChart();
  initTestimonials();
  initFAQ();
  initContactForm();
  initParallax();
  initScrollSpy();
  initLightBeamTap();
  initGSTINCopy();
  initCaseStudies();
  initServiceNav();
  initLazyImages();
  /* Page transition last — after all listeners attached */
  initPageTransition();
});

/*---------------------
  FOOTER
  ----------------------*/
fetch("footer.html")
  .then(response => response.text())
  .then(data => {
    document.getElementById("footer").innerHTML = data;
  });

  /*--------------------------
  NAVBAR
  ---------------------------*/

fetch("navbar.html")
  .then(res => res.text())
  .then(data => {
    document.getElementById("navbar-container").innerHTML = data;

    const hamburger = document.getElementById("hamburger");
    const mobileMenu = document.getElementById("mobile-menu");

    if (hamburger && mobileMenu) {
      hamburger.addEventListener("click", () => {
        mobileMenu.classList.toggle("open");
      });

      window.closeMenu = function () {
        mobileMenu.classList.remove("open");
      };
    }

    // ACTIVE LINK LOGIC
    const currentPage = window.location.pathname.split("/").pop();

    document.querySelectorAll(".nav-links a").forEach(link => {
      const linkPage = link.getAttribute("href");

      if (linkPage === currentPage || 
         (currentPage === "" && linkPage === "index.html")) {
        link.classList.add("active");
      }
    });
  });
