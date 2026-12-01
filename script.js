/* =========================================================
   Portfolio interactivity + animation
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hero = $('#home');
  const root = document.documentElement;

  /* ---------- Split hero name into animated letters ---------- */
  $$('.split').forEach(el => {
    const text = el.textContent.trim();
    let i = 0;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const s = document.createElement('span');
        s.className = 'char';
        s.textContent = ch;
        s.style.animationDelay = (i++ * 45) + 'ms';
        w.appendChild(s);
      });
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Preloader, then start the hero intro ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      $('#preloader').classList.add('done');
      hero.classList.add('go');
      const msg = $('#formSuccess');
      if (msg && msg.classList.contains('show') && msg.textContent.includes('✅')) setTimeout(confetti, 600);
    }, 1500);
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Theme toggle (remembers choice) ---------- */
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);
  $('#themeToggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger'), navLinks = $('#navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
  }));

  /* ---------- Typing effect ---------- */
  const words = ['BSIT Student', 'Web Developer', 'Network Enthusiast', 'Python & PHP Coder'];
  const typed = $('#typed');
  let w = 0, c = 0, deleting = false;
  (function type() {
    const word = words[w];
    typed.textContent = word.slice(0, c);
    if (!deleting && c < word.length) { c++; return setTimeout(type, 110); }
    if (!deleting && c === word.length) { deleting = true; return setTimeout(type, 1400); }
    if (deleting && c > 0) { c--; return setTimeout(type, 55); }
    deleting = false; w = (w + 1) % words.length;
    setTimeout(type, 350);
  })();

  /* ---------- Custom cursor + glow + mouse parallax ---------- */
  const dot = $('#cursorDot'), ring = $('#cursorRing'), glow = $('#cursorGlow');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, gx = mx, gy = my;
  const parallax = $$('.blob, .float-sym');
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    const px = mx / innerWidth - .5, py = my / innerHeight - .5;
    parallax.forEach((el, i) => {
      const d = +el.dataset.depth || (i % 2 ? -40 : 40);
      el.style.translate = `${px * d}px ${py * d}px`;
    });
  });
  (function follow() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    gx += (mx - gx) * 0.06; gy += (my - gy) * 0.06;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    if (glow) { glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; }
    requestAnimationFrame(follow);
  })();
  $$('a, button, .card, .cert, .chips span, input, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });

  /* ---------- Particle network (reacts to the mouse) ---------- */
  const canvas = $('#particles'), ctx = canvas.getContext('2d');
  let particles = [], W, H;
  const mouse = { x: null, y: null };
  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    const count = Math.min(110, Math.floor(W * H / 14000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6,
      r: Math.random() * 2 + 1
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  hero.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = null; });

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const color = getComputedStyle(root).getPropertyValue('--accent').trim() || '#7c5cff';
    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      if (mouse.x !== null) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy) || 1;
        if (d < 110) { p.x += dx / d * 2; p.y += dy / d * 2; }
        else if (d < 170) { // link nearby particles to the cursor
          ctx.globalAlpha = (1 - d / 170) * .5;
          ctx.strokeStyle = color; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.globalAlpha = .8; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) {
          ctx.globalAlpha = (1 - d / 120) * .35;
          ctx.strokeStyle = color; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();

  /* ---------- Scroll: progress, navbar, to-top, active link, timeline ---------- */
  const nav = $('#nav'), progress = $('#scrollProgress'), toTop = $('#toTop');
  const sections = $$('section[id]'), links = $$('#navLinks a');
  const timeline = $('.timeline'), tItems = $$('.t-item');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function onScroll() {
    const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (y / max * 100) + '%';
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
    let current = sections[0].id;
    sections.forEach(s => { if (y >= s.offsetTop - 200) current = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      timeline.style.setProperty('--tl', clamp((innerHeight * .65 - r.top) / r.height, 0, 1));
      tItems.forEach(it => it.classList.toggle('passed', it.getBoundingClientRect().top < innerHeight * .65));
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Reveal on scroll + counters + skill bars ---------- */
  function animateCount(el) {
    const target = +el.dataset.target, dur = 1600, start = performance.now();
    (function step(now) {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - t, 3)) * target);
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('visible');
      $$('.count', el).forEach(animateCount);
      $$('.fill', el).forEach(f => f.style.width = f.dataset.width + '%');
      // clear the stagger delay afterwards so hover/tilt stays instant
      setTimeout(() => { el.style.transitionDelay = ''; }, 1600);
      io.unobserve(el);
    });
  }, { threshold: .15 });
  $$('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 90 + 'ms';
    io.observe(el);
  });

  /* ---------- 3D tilt + cursor spotlight ---------- */
  $$('.tilt').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-6px)`;
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  /* ---------- Magnetic buttons + click ripple ---------- */
  $$('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * .25}px, ${y * .35}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
  $$('.btn').forEach(btn => btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }));

  /* ---------- Project filter ---------- */
  const filters = $$('.filter'), cards = $$('.card');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    cards.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('hide', !show);
      if (show) { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
    });
  }));

  /* ---------- Project modal (only for projects without a live link) ---------- */
  const modal = $('#modal');
  function openModal(card) {
    $('#modalTitle').textContent = card.dataset.title;
    $('#modalDesc').textContent = card.dataset.desc;
    $('#modalTech').textContent = card.dataset.tech;
    const live = $('#modalLive');
    live.href = card.dataset.live || '#';
    live.style.display = card.dataset.live ? '' : 'none';
    const code = $('#modalCode');
    if (code) code.href = card.dataset.code || '#';
    const img = $('#modalImg'), src = $('.card-img', card);
    img.className = 'modal-img ' + ([...src.classList].find(c => /^g\d/.test(c)) || '');
    img.textContent = $('span', src).textContent;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  cards.forEach(card => card.addEventListener('click', () => {
    if ($('.card-link', card)) return; // the link handles the click
    openModal(card);
  }));
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* ---------- Certificate image viewer ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbMissing = $('#lbMissing');
  function openCert(card) {
    const src = card.dataset.img;
    $('#lbTitle').textContent = card.dataset.title;
    $('#lbIssuer').textContent = card.dataset.issuer;
    $('#lbCredly').href = card.dataset.link || '#';
    $('#lbOpen').href = src;
    $('#lbPath').textContent = src;
    lbImg.alt = 'Certificate: ' + card.dataset.title;
    lbImg.style.display = 'none';
    lbMissing.style.display = 'none';
    lbImg.onload = () => { lbImg.style.display = 'block'; };
    lbImg.onerror = () => { lbMissing.style.display = 'block'; $('#lbOpen').style.display = 'none'; };
    $('#lbOpen').style.display = '';
    lbImg.src = src;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeCert() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $$('.cert').forEach(card => {
    card.addEventListener('click', () => openCert(card));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCert(card); } });
  });
  $('#lightboxClose').addEventListener('click', closeCert);
  lb.addEventListener('click', e => { if (e.target === lb) closeCert(); });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') closeCert(); });

  /* ---------- Contact form: validate, then let PHP handle the send ---------- */
  const form = $('#contactForm');
  function setError(input, msg) {
    const field = input.closest('.field');
    field.classList.toggle('invalid', !!msg);
    $('.error', field).textContent = msg || '';
  }
  function validate() {
    let ok = true;
    const name = $('#name'), email = $('#email'), msg = $('#message');
    if (name.value.trim().length < 2) { setError(name, 'Please enter your name.'); ok = false; } else setError(name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { setError(email, 'Please enter a valid email.'); ok = false; } else setError(email);
    if (msg.value.trim().length < 10) { setError(msg, 'Message should be at least 10 characters.'); ok = false; } else setError(msg);
    return ok;
  }
  form.addEventListener('submit', e => {
    if (!validate()) { e.preventDefault(); return; }
    if (form.action.startsWith('mailto:')) { // static HTML: the visitor's email app opens with the message
      $('#formSuccess').classList.add('show');
      setTimeout(confetti, 300);
      return;
    }
    $('button[type="submit"]', form).textContent = 'Sending...'; // do not disable: PHP needs the "send" field
  });
  $$('#contactForm input, #contactForm textarea').forEach(i => i.addEventListener('input', () => {
    if (i.closest('.field').classList.contains('invalid')) validate();
  }));

  /* ---------- Confetti (after a successful message) ---------- */
  function confetti() {
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    document.body.appendChild(cv);
    const cx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const colors = ['#7c5cff', '#00d4ff', '#ff6ec4', '#ffd200', '#2ecc71'];
    const bits = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2, y: innerHeight * .65,
      vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 4,
      s: Math.random() * 8 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    const t0 = performance.now();
    (function frame(now) {
      const age = now - t0;
      cx.clearRect(0, 0, cv.width, cv.height);
      bits.forEach(b => {
        b.vy += .35; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r);
        cx.globalAlpha = Math.max(0, 1 - age / 3200);
        cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        cx.restore();
      });
      if (age < 3200) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }

  /* ---------- Konami easter egg ---------- */
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;
  window.addEventListener('keydown', e => {
    pos = e.key === code[pos] ? pos + 1 : 0;
    if (pos === code.length) {
      pos = 0;
      confetti();
      document.body.style.transition = 'filter 1s';
      document.body.style.filter = 'hue-rotate(180deg)';
      setTimeout(() => document.body.style.filter = '', 4000);
    }
  });
})();
