/* =========================================================
   MathVerse · গণিতবিশ্ব — UI controller
   ========================================================= */
'use strict';
(() => {
  const { MODULES, CATS, bn } = window.MV;
  const LABELS = Object.assign({ formula: '🧮 মূল সূত্র', uses: '🌍 বাস্তবে কোথায় ব্যবহার হয়', fact: '🤯 মজার তথ্য', reflect: '🤲 ভাবুন' }, window.MV.LABELS || {});
  const BASE_TITLE = document.title;
  const $ = (s, r = document) => r.querySelector(s);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  /* ---------------- background: floating math symbols ---------------- */
  (function background() {
    const cv = $('#bgCanvas'), ctx = cv.getContext('2d');
    const SYM = window.MV.BG || ['π', '∑', '∞', '∫', '√', 'θ', 'e', 'i', '∂', 'Δ', 'λ', 'φ', 'α', '÷', '×', '≈', 'sin', 'cos', 'x²', 'f(x)'];
    const COLORS = ['#8b5cf6', '#ec4899', '#22d3ee', '#fbbf24', '#a3e635'];
    let W, H, parts = [];
    const resize = () => {
      W = cv.width = innerWidth * DPR(); H = cv.height = innerHeight * DPR();
      const n = Math.round(Math.min(46, (innerWidth * innerHeight) / 32000));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.25, vy: -0.15 - Math.random() * 0.35, s: SYM[(Math.random() * SYM.length) | 0], c: COLORS[(Math.random() * COLORS.length) | 0], z: 0.5 + Math.random(), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.01 }));
    };
    resize(); addEventListener('resize', resize);
    const loop = () => {
      if (!document.body.classList.contains('lab-open')) {
        ctx.clearRect(0, 0, W, H);
        const d = DPR();
        parts.forEach((p) => {
          p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr;
          if (p.y < -40) { p.y = H + 40; p.x = Math.random() * W; }
          if (p.x < -40) p.x = W + 40; if (p.x > W + 40) p.x = -40;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
          ctx.font = `${Math.round(18 * p.z * d)}px "Times New Roman", serif`; ctx.fillStyle = p.c; ctx.globalAlpha = 0.18 + p.z * 0.12;
          ctx.fillText(p.s, 0, 0); ctx.restore();
        });
      }
      if (!reduceMotion) requestAnimationFrame(loop);
    };
    loop();
  })();

  /* ---------------- hero: counters, facts, ticker ---------------- */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = +el.dataset.count; let v = 0;
    const step = () => { v = Math.min(target, v + Math.ceil(target / 40)); el.textContent = bn(v); if (v < target) setTimeout(step, 35); };
    setTimeout(step, 500);
  });
  const FACTS = window.MV.FACTS || [
    'আপনার মোবাইলে প্রতিটি ছবি তোলার সময় একটি “ডিসক্রিট কোসাইন ট্রান্সফর্ম” ছবিকে তরঙ্গে ভেঙে ছোট করে — এটা ফুরিয়ারের আপন ভাই!',
    'অনলাইন ব্যাংকিংয়ের নিরাপত্তা দাঁড়িয়ে আছে একটি সহজ সত্যের ওপর: দুটো বড় মৌলিক সংখ্যা গুণ করা সহজ, কিন্তু গুণফল ভেঙে তাদের খুঁজে বের করা প্রায় অসম্ভব।',
    'GPS ঠিকমতো কাজ করে কারণ ইঞ্জিনিয়াররা আইনস্টাইনের আপেক্ষিকতা তত্ত্ব দিয়ে স্যাটেলাইটের ঘড়ি সংশোধন করেন।',
    'সূর্যমুখী ফুলের সর্পিলগুলো গুনলে সাধারণত ফিবোনাচ্চি সংখ্যা পাওয়া যায় — ৩৪, ৫৫, ৮৯…',
    'Google-এর প্রথম সার্চ অ্যালগরিদম PageRank আসলে একটি বিশাল ম্যাট্রিক্সের আইগেনভেক্টর বের করার গণিত!',
    'ভিডিও গেমে প্রতিটি ফ্রেমে লক্ষ লক্ষ বিন্দুকে ম্যাট্রিক্স দিয়ে গুণ করে স্ক্রিনে বসানো হয়।',
    'আবহাওয়া অফিস ক্যালকুলাসের আংশিক অবকলন সমীকরণ সমাধান করে আগামীকালের বৃষ্টির পূর্বাভাস দেয়।',
    'QR কোডের একটা অংশ ছিঁড়ে গেলেও পড়া যায় — কারণ এতে “রিড-সলোমন” নামের বহুপদী রাশির গণিত দিয়ে ভুল সংশোধনের তথ্য রাখা থাকে।'
  ];
  let fi = 0; const factEl = $('#factText');
  const showFact = () => { factEl.style.opacity = 0; setTimeout(() => { factEl.innerHTML = FACTS[fi++ % FACTS.length]; factEl.style.opacity = 1; }, 350); };
  if (factEl) { showFact(); setInterval(showFact, window.MV.FACT_MS || 7000); }
  const TICK = [['sin x', 'শব্দ ও আলোর তরঙ্গ'], ['eˣ', 'ব্যাংকের চক্রবৃদ্ধি সুদ'], ['p × q', 'অনলাইন ব্যাংকিংয়ের তালা'], ['[a b; c d]', 'ভিডিও গেম গ্রাফিক্স'], ['∂L/∂w', 'AI ও মেশিন লার্নিং'], ['d = c·t', 'GPS ও Google Maps'], ['φ = 1.618', 'সূর্যমুখী ও স্থাপত্য'], ['Σ Wᵢ/n', 'অপারেটিং সিস্টেম'], ['½gt²', 'ক্রিকেট বল ও রকেট'], ['2π√(L/g)', 'দোলক ঘড়ি'], ['P(A)', 'আবহাওয়া ও বীমা'], ['G = (V, E)', 'ফেসবুক ফ্রেন্ড সাজেশন']];
  const TICKS = window.MV.TICK || TICK;
  const tickHTML = TICKS.map(([f, t]) => `<span><b>${f}</b>→ ${t}</span>`).join('');
  if ($('#ticker')) $('#ticker').innerHTML = tickHTML + tickHTML;
  document.querySelectorAll('.foot-social a').forEach((a) => { const ico = $(`.lk.${a.dataset.k} .ico svg`); if (ico) a.appendChild(ico.cloneNode(true)); });
  if ($('#year')) $('#year').textContent = bn(new Date().getFullYear());

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------------- filters + cards ---------------- */
  const filters = $('#filters'), gridEl = $('#grid');
  const catBtn = (key, name) => `<button data-cat="${key}" class="${key === 'all' ? 'active' : ''}" role="tab">${name}</button>`;
  filters.innerHTML = catBtn('all', '✨ সব') + Object.entries(CATS).map(([k, c]) => catBtn(k, c.name)).join('');
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filters.querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    gridEl.querySelectorAll('.card').forEach((c) => c.classList.toggle('hide', b.dataset.cat !== 'all' && c.dataset.cat !== b.dataset.cat));
  });

  const previews = new Map(); // id -> {cv, ctx, S, visible}
  MODULES.forEach((m, idx) => {
    const cat = CATS[m.cat];
    const card = document.createElement('article');
    card.className = 'card reveal'; card.dataset.cat = m.cat; card.tabIndex = 0;
    card.style.setProperty('--c1', cat.c1); card.style.setProperty('--c2', cat.c2);
    card.style.transitionDelay = `${(idx % 3) * 70}ms`;
    card.innerHTML = `<div class="card-vis"><canvas width="480" height="270"></canvas><span class="card-icon">${m.icon}</span></div>
      <div class="card-body"><span class="chip">${cat.name}</span><h3>${m.title}</h3><p>${m.tagline}</p>
      <div class="mini-uses">${m.uses.slice(0, 3).map((u) => `<span>${u[0]} ${u[1]}</span>`).join('')}</div>
      <span class="card-go">ল্যাবে খুলুন <span>→</span></span></div>`;
    const open = () => { location.hash = '#/' + m.id; };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    gridEl.appendChild(card); io.observe(card);
    const cv = card.querySelector('canvas');
    previews.set(m.id, { m, cv, ctx: cv.getContext('2d'), S: m.init(), visible: false, drawn: false });
  });
  const pio = new IntersectionObserver((es) => es.forEach((e) => { const p = previews.get(e.target.dataset.id); if (p) p.visible = e.isIntersecting; }), { rootMargin: '80px' });
  previews.forEach((p, id) => { p.cv.dataset.id = id; pio.observe(p.cv); });

  let lastPrev = performance.now();
  function previewLoop(now) {
    const dt = Math.min(0.05, (now - lastPrev) / 1000);
    if (dt >= 1 / 32 && !document.body.classList.contains('lab-open')) {
      lastPrev = now;
      previews.forEach((p) => {
        if (!p.visible || p.cv.closest('.card').classList.contains('hide')) return;
        if (reduceMotion && p.drawn) return;
        const { ctx } = p; ctx.setTransform(0.75, 0, 0, 0.75, 0, 0); ctx.clearRect(0, 0, 640, 360);
        try { p.m.draw(ctx, 640, 360, p.S, reduceMotion ? 1 : dt); } catch (err) { console.error(p.m.id, err); p.visible = false; }
        p.drawn = true;
      });
    } else if (dt >= 1 / 32) lastPrev = now;
    requestAnimationFrame(previewLoop);
  }
  requestAnimationFrame(previewLoop);

  /* ---------------- LAB ---------------- */
  const lab = $('#lab'), cv = $('#labCanvas'), ctx = cv.getContext('2d');
  let cur = null, S = null, stepIdx = 0, raf = 0, lastT = 0, W = 0, H = 0, infoTick = 0;

  function fitCanvas() {
    const r = cv.getBoundingClientRect(), d = DPR();
    W = Math.max(10, r.width); H = Math.max(10, r.height);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  new ResizeObserver(() => { if (cur) fitCanvas(); }).observe($('.canvas-wrap'));

  const fmtVal = (c, v) => (c.fmt ? c.fmt(v) : bn(Number.isInteger(c.step) ? v : (+v).toFixed(String(c.step).split('.')[1]?.length || 1)) + (c.unit || ''));
  function buildControls() {
    const box = $('#labControls'); box.innerHTML = '';
    const btns = document.createElement('div'); btns.className = 'ctl-btns';
    cur.controls.forEach((c, i) => {
      if (c.type === 'button') {
        const b = document.createElement('button'); b.textContent = c.label;
        b.addEventListener('click', () => { c.act(S, cur); cur.onChange?.(S, '__btn'); syncControls(); });
        btns.appendChild(b); return;
      }
      const w = document.createElement('div'); w.className = 'ctl'; const id = `ctl${i}`;
      if (c.type === 'range') w.innerHTML = `<label for="${id}">${c.label}<output></output></label><input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}">`;
      else if (c.type === 'select') w.innerHTML = `<label for="${id}">${c.label}</label><select id="${id}">${c.options.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
      else if (c.type === 'text') w.innerHTML = `<label for="${id}">${c.label}</label><input id="${id}" type="text" maxlength="${c.maxlength || 20}" spellcheck="false">`;
      const inp = w.querySelector('input,select');
      inp.addEventListener('input', () => {
        let v = inp.value; if (c.type !== 'text' && v !== '' && !isNaN(v)) v = +v;
        S[c.key] = v; cur.onChange?.(S, c.key);
        if (c.type === 'range') w.querySelector('output').textContent = fmtVal(c, v);
        if (c.type !== 'text') syncControls();
      });
      c._el = inp; c._wrap = w; box.appendChild(w);
    });
    if (btns.children.length) box.appendChild(btns);
  }
  function syncControls() {
    cur.controls.forEach((c) => {
      if (!c._el || document.activeElement === c._el && c.type === 'text') return;
      if (S[c.key] === undefined) return;
      c._el.value = S[c.key];
      if (c.type === 'range') c._wrap.querySelector('output').textContent = fmtVal(c, S[c.key]);
    });
  }
  function renderStep(apply = true) {
    const st = cur.steps[stepIdx];
    if (apply && st.apply) { st.apply(S); cur.onChange?.(S, '__step'); syncControls(); }
    $('#stepTitle').textContent = `ধাপ ${bn(stepIdx + 1)}: ${st.title}`;
    $('#stepText').innerHTML = st.text;
    $('#stepDots').innerHTML = cur.steps.map((_, i) => `<i class="${i === stepIdx ? 'on' : ''}" data-i="${i}" title="ধাপ ${bn(i + 1)}"></i>`).join('');
    $('#stepPrev').disabled = stepIdx === 0;
    $('#stepNext').textContent = stepIdx === cur.steps.length - 1 ? '🎉 পরের ল্যাব →' : 'পরের ধাপ →';
    const panel = $('.steps'); panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash');
  }

  function openLab(id) {
    const m = MODULES.find((x) => x.id === id); if (!m) return closeLab(true);
    if (cur) { cur.stop?.(S); }
    cur = m; S = m.init(); stepIdx = 0;
    const cat = CATS[m.cat];
    lab.style.setProperty('--c1', cat.c1); lab.style.setProperty('--c2', cat.c2);
    $('#labIcon').textContent = m.icon; $('#labCat').textContent = cat.name; $('#labTitle').textContent = m.title; $('#labTag').textContent = m.tagline;
    $('#labFormula').innerHTML = m.formula; $('#labFact').innerHTML = m.fact;
    $('#labFormulaH').textContent = LABELS.formula; $('#labUsesH').textContent = LABELS.uses; $('#labFactH').textContent = LABELS.fact; $('#labReflectH').textContent = LABELS.reflect;
    $('#labReflectPanel').hidden = !m.reflect; $('#labReflect').innerHTML = m.reflect || ''; $('#labHint').textContent = m.hint || '';
    $('#labUses').innerHTML = m.uses.map((u, i) => `<span style="--i:${i}">${u[0]} ${u[1]}</span>`).join('');
    document.title = `${m.title} · ${window.MV.BRAND || 'MathVerse'}`;
    lab.hidden = false; document.body.classList.add('lab-open');
    buildControls(); renderStep(true); syncControls();
    $('.lab-side').scrollTop = 0; $('.lab-body').scrollTop = 0;
    requestAnimationFrame(() => { fitCanvas(); lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); });
    $('#labClose').focus({ preventScroll: true });
  }
  function closeLab(fromHash) {
    if (!cur) { lab.hidden = true; return; }
    cur.stop?.(S); cur = null; S = null; cancelAnimationFrame(raf);
    lab.hidden = true; document.body.classList.remove('lab-open'); document.title = BASE_TITLE;
    if (!fromHash && location.hash.startsWith('#/')) history.pushState('', document.title, location.pathname + location.search + '#labs');
  }
  function loop(now) {
    if (!cur) return;
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    ctx.clearRect(0, 0, W, H);
    try { cur.draw(ctx, W, H, S, dt); } catch (err) { console.error(err); }
    if ((infoTick += dt) > 0.12) { infoTick = 0; $('#labInfo').innerHTML = cur.info(S); }
    raf = requestAnimationFrame(loop);
  }

  // pointer events on canvas
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { if (!cur?.pointer) return; cv.setPointerCapture(e.pointerId); cur.pointer('down', ...pt(e), S, W, H); syncControls(); });
  cv.addEventListener('pointermove', (e) => { if (cur?.pointer) cur.pointer('move', ...pt(e), S, W, H); });
  const up = (e) => { if (cur?.pointer) { cur.pointer('up', ...pt(e), S, W, H); syncControls(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const go = (d) => { const i = MODULES.indexOf(cur); location.hash = '#/' + MODULES[(i + d + MODULES.length) % MODULES.length].id; };
  $('#stepNext').addEventListener('click', () => { if (stepIdx < cur.steps.length - 1) { stepIdx++; renderStep(); } else go(1); });
  $('#stepPrev').addEventListener('click', () => { if (stepIdx > 0) { stepIdx--; renderStep(); } });
  $('#stepDots').addEventListener('click', (e) => { const i = e.target.dataset?.i; if (i !== undefined) { stepIdx = +i; renderStep(); } });
  $('#labClose').addEventListener('click', () => closeLab(false));
  $('#labPrevMod').addEventListener('click', () => go(-1));
  $('#labNextMod').addEventListener('click', () => go(1));
  lab.addEventListener('click', (e) => { if (e.target === lab) closeLab(false); });
  document.addEventListener('keydown', (e) => {
    if (!cur) return;
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range';
    if (e.key === 'Escape') closeLab(false);
    else if (!typing && e.key === 'ArrowRight' && document.activeElement?.type !== 'range') $('#stepNext').click();
    else if (!typing && e.key === 'ArrowLeft' && document.activeElement?.type !== 'range') $('#stepPrev').click();
  });

  // hash routing: #/fourier opens a lab (shareable links)
  const route = () => { const m = location.hash.match(/^#\/([\w-]+)/); if (m) openLab(m[1]); else if (cur) closeLab(true); };
  addEventListener('hashchange', route); route();
})();
