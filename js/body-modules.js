/* =========================================================
   BodyVerse · দেহবিশ্ব — human-body lab modules (needs core.js)
   Same module format as modules.js, plus an optional `reflect` field.
   শিক্ষামূলক সরলীকৃত অ্যানিমেশন — চিকিৎসা পরামর্শ নয়।
   ========================================================= */
'use strict';

const BCATS = {
  organ: { name: 'অঙ্গের কাজ', c1: '#f43f5e', c2: '#fb923c' },
  cell:  { name: 'কোষ, রক্ত ও শক্তি', c1: '#ec4899', c2: '#8b5cf6' },
  grow:  { name: 'বৃদ্ধি ও নবায়ন', c1: '#14b8a6', c2: '#a3e635' },
  scan:  { name: 'মেডিকেল ইমেজিং', c1: '#22d3ee', c2: '#6366f1' }
};
const BM = [];
const RED = '#ef4444', BLUE = '#3b82f6', O2C = '#38bdf8', CO2C = '#94a3b8';
const rnd = (a, b) => a + Math.random() * (b - a);
/* polyline path helper: returns {len, at(p)->[x,y]} for p in [0,1) */
function pathOf(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = L[L.length - 1];
  return {
    len, L,
    at(p) {
      const d = (((p % 1) + 1) % 1) * len; let i = 1;
      while (i < L.length - 1 && L[i] < d) i++;
      const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
      return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)];
    }
  };
}
function rbc(ctx, x, y, r, col = RED, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  g.addColorStop(0, 'rgba(127,29,29,.95)'); g.addColorStop(0.45, col); g.addColorStop(1, '#fca5a5');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.82, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function label(ctx, s, x, y, col = COL.text, size = 13, align = 'center') { text(ctx, s, x, y, { size, color: col, align, weight: 600 }); }

/* =========================================================
   1. HEART
   ========================================================= */
BM.push({
  id: 'heart', cat: 'organ', icon: '🫀',
  title: 'হৃৎপিণ্ড: কখনো না থামা পাম্প',
  tagline: 'চার কক্ষের এক জীবন্ত পাম্প — নীল রক্ত ফুসফুসে যায়, লাল হয়ে ফিরে সারা দেহে ছোটে।',
  uses: [['⬇️', 'ইনপুট: দেহ থেকে CO₂-যুক্ত রক্ত'], ['⬇️', 'ইনপুট: ফুসফুস থেকে O₂-যুক্ত রক্ত'], ['⬆️', 'আউটপুট: ফুসফুসে রক্ত (পরিষ্কারের জন্য)'], ['⬆️', 'আউটপুট: সারা দেহে O₂ ও খাদ্যযুক্ত রক্ত'], ['⚡', 'শক্তি: হৃৎপেশির ATP'], ['🩺', 'ECG, ইকো-কার্ডিওগ্রাম দিয়ে পরীক্ষা']],
  formula: 'কার্ডিয়াক আউটপুট = হৃৎস্পন্দন × স্ট্রোক ভলিউম<br>≈ ৭০/মিনিট × ৭০ মিলি ≈ ৫ লিটার/মিনিট<span class="note">অর্থাৎ প্রায় প্রতি মিনিটে দেহের সব রক্ত একবার পুরো দেহ ঘুরে আসে।</span>',
  fact: 'বিশ্রামে মিনিটে ৭০ বার স্পন্দন হলে দিনে প্রায় ১ লক্ষ বার, আর ৭০ বছরে প্রায় ২৫০ কোটিরও বেশি বার! প্রতিদিন হৃৎপিণ্ড প্রায় ৭,০০০ লিটার রক্ত পাম্প করে।',
  reflect: 'আপনি ঘুমিয়ে থাকুন বা জেগে — এই পাম্প এক মুহূর্তও বিশ্রাম চায় না, কোনো চার্জার বা মেরামত ছাড়াই যুগের পর যুগ চলে। প্রতিটি স্পন্দন এক একটি নিয়ামত। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'চার কক্ষের পাম্প', text: 'হৃৎপিণ্ডের ৪টি কক্ষ: ওপরে দুটি <b>অলিন্দ</b> (রক্ত গ্রহণ করে), নিচে দুটি <b>নিলয়</b> (রক্ত ধাক্কা দিয়ে পাঠায়)। ডান পাশ নীল (CO₂-যুক্ত) রক্ত, বাম পাশ লাল (O₂-যুক্ত) রক্ত সামলায় — দুটো কখনো মেশে না।', apply: (S) => { S.bpm = 60; } },
    { title: 'নীল রক্ত → ফুসফুস', text: 'দেহ থেকে ফেরা নীল রক্ত ঢোকে ডান অলিন্দে → ডান নিলয় → ফুসফুসীয় ধমনী দিয়ে ফুসফুসে। সেখানে CO₂ ছেড়ে O₂ নেয়।' },
    { title: 'লাল রক্ত → সারা দেহ', text: 'ফুসফুস থেকে লাল রক্ত আসে বাম অলিন্দে → বাম নিলয় → মহাধমনী (অ্যাওর্টা) দিয়ে মাথা থেকে পা পর্যন্ত। বাম নিলয়ের দেয়াল সবচেয়ে মোটা, কারণ তাকেই সবচেয়ে দূরে পাঠাতে হয়।' },
    { title: 'বৈদ্যুতিক সংকেত: ECG', text: 'ডান অলিন্দের <b>SA নোড</b> নিজেই বিদ্যুৎ তৈরি করে — দেহের প্রাকৃতিক পেসমেকার! ECG-তে P তরঙ্গ = অলিন্দ সংকোচন, QRS = নিলয় সংকোচন, T = পুনরুদ্ধার। “লাব-ডাব” শব্দ আসে কপাটিকা বন্ধ হওয়ার আওয়াজ থেকে।' },
    { title: 'ব্যায়াম করলে কী হয়?', text: 'পেশির বেশি O₂ লাগে, তাই স্নায়ু ও হরমোন (অ্যাড্রেনালিন) হৃৎস্পন্দন বাড়িয়ে দেয়। দেখুন কণাগুলো কত দ্রুত ছুটছে!', apply: (S) => { S.bpm = 150; } }
  ],
  controls: [
    { type: 'range', key: 'bpm', label: 'হৃৎস্পন্দন (প্রতি মিনিটে)', min: 40, max: 180, step: 1 },
    { type: 'button', label: '😴 ঘুম (৫৫)', act: (S) => { S.bpm = 55; } },
    { type: 'button', label: '🚶 হাঁটা (৯৫)', act: (S) => { S.bpm = 95; } },
    { type: 'button', label: '🏃 দৌড় (১৫০)', act: (S) => { S.bpm = 150; } }
  ],
  init() { const S = { bpm: 72, ph: 0, ecg: [], parts: [] }; for (let i = 0; i < 70; i++) S.parts.push(i / 70 + rnd(0, 0.01)); return S; },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.ph += (dt * S.bpm) / 60; const ph = S.ph % 1;
    const wide = W > 700, cx = wide ? W * 0.33 : W / 2, cy = H * 0.52, s = Math.min(wide ? W * 0.2 : W * 0.3, H * 0.3);
    const P = (x, y) => [cx + x * s, cy + y * s];
    const pts = [[0, 1.15], [-1.15, 1.15], [-1.15, -0.35], [-0.45, -0.35], [-0.4, 0.35], [-0.12, 0.05], [-0.12, -0.9], [-0.35, -1.12], [0, -1.12], [0.35, -1.12], [0.12, -0.9], [0.45, -0.35], [0.4, 0.35], [0.12, 0.05], [0.12, -0.7], [1.15, -0.7], [1.15, 1.15], [0, 1.15]].map(([x, y]) => P(x, y));
    const path = pathOf(pts), pLung = path.L[8] / path.len;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) { const red = path.L[i - 1] / path.len >= pLung; ctx.strokeStyle = red ? 'rgba(239,68,68,.22)' : 'rgba(59,130,246,.22)'; ctx.lineWidth = s * 0.13; ctx.beginPath(); ctx.moveTo(...pts[i - 1]); ctx.lineTo(...pts[i]); ctx.stroke(); }
    ctx.restore();
    const [lx, ly] = P(0, -1.12); rr(ctx, lx - s * 0.6, ly - s * 0.2, s * 1.2, s * 0.32, 12); ctx.fillStyle = 'rgba(244,114,182,.25)'; ctx.fill(); label(ctx, '🫁 ফুসফুস (O₂ নেয়, CO₂ ছাড়ে)', lx, ly - s * 0.25, '#f9a8d4');
    const [bx, by] = P(0, 1.15); rr(ctx, bx - s * 0.6, by - s * 0.14, s * 1.2, s * 0.28, 12); ctx.fillStyle = 'rgba(251,146,60,.2)'; ctx.fill(); label(ctx, '🧍 সারা দেহ (O₂ দেয়, CO₂ নেয়)', bx, by + s * 0.33, '#fdba74');
    const atr = ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0, ven = ph > 0.2 && ph < 0.5 ? Math.sin(((ph - 0.2) / 0.3) * Math.PI) : 0;
    const ch = (x, y, w, h, c, k, name) => { const [X, Y] = P(x, y), sc = 1 - 0.16 * k; const g = ctx.createRadialGradient(X, Y, 2, X, Y, w * s); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.save(); ctx.shadowColor = c[0]; ctx.shadowBlur = 18 * k; rr(ctx, X - (w * s * sc) / 2, Y - (h * s * sc) / 2, w * s * sc, h * s * sc, 18); ctx.fillStyle = g; ctx.fill(); ctx.restore(); label(ctx, name, X, Y + 4, '#fff', Math.max(10, s * 0.085)); };
    ch(-0.45, -0.38, 0.62, 0.5, ['#60a5fa', '#1e3a8a'], atr, 'ডান অলিন্দ');
    ch(0.45, -0.38, 0.62, 0.5, ['#f87171', '#7f1d1d'], atr, 'বাম অলিন্দ');
    ch(-0.4, 0.38, 0.68, 0.66, ['#3b82f6', '#1e3a8a'], ven, 'ডান নিলয়');
    ch(0.4, 0.38, 0.72, 0.7, ['#ef4444', '#7f1d1d'], ven, 'বাম নিলয়');
    const sp = (dt * S.bpm) / 60 * (0.12 + 0.5 * ven);
    S.parts = S.parts.map((p) => (p + sp) % 1);
    S.parts.forEach((p) => { const [x, y] = path.at(p); const red = p >= pLung; rbc(ctx, x, y, Math.max(3, s * 0.045), red ? RED : '#6366f1', p * 40); });
    if ((ph > 0.2 && ph < 0.28) || (ph > 0.5 && ph < 0.57)) text(ctx, ph < 0.4 ? 'লাব!' : 'ডাব!', cx, cy - s * 0.02, { size: s * 0.14, weight: 800, color: '#fde68a', align: 'center' });
    // ECG
    const ecg = (q) => { const g2 = (c, w, a) => a * Math.exp(-(((q - c) / w) ** 2)); return g2(0.1, 0.03, 0.15) - g2(0.2, 0.008, 0.12) + g2(0.22, 0.01, 1) - g2(0.24, 0.01, 0.25) + g2(0.45, 0.05, 0.3); };
    S.ecg.unshift(ecg(ph)); const ew = wide ? W - cx - s * 1.45 - 30 : W - 40; if (S.ecg.length > ew / 2) S.ecg.length = Math.max(1, Math.floor(ew / 2));
    const ex = wide ? cx + s * 1.45 + 10 : 20, ey = wide ? H * 0.5 : H - 40, eh = wide ? H * 0.22 : 30;
    if (wide) { rr(ctx, ex - 6, ey - eh - 30, ew + 16, eh * 1.6 + 46, 12); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill(); text(ctx, 'ECG — হৃৎপিণ্ডের বিদ্যুৎ', ex + 4, ey - eh - 10, { size: 13, color: COL.mute }); }
    ctx.save(); ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 8; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.2; ctx.beginPath();
    S.ecg.forEach((v, i) => { const X = ex + ew - i * 2, Y = ey - v * eh; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.restore();
    text(ctx, `❤️ ${bn(S.bpm)} bpm`, 16, 28, { size: 17, weight: 700, color: '#fda4af' });
  },
  info: (S) => `<span>প্রতি মিনিটে: <b>${bn(S.bpm)} বার</b></span><span>প্রতিদিন: <b>${fmt(S.bpm * 1440)} বার</b></span><span>প্রতি মিনিটে পাম্প: <b>~${fmt((S.bpm * 70) / 1000, 1)} লিটার</b></span><span>প্রতিদিন: <b>~${fmt((S.bpm * 70 * 1440) / 1000)} লিটার</b></span>`
});

/* =========================================================
   2. LUNGS & GAS EXCHANGE
   ========================================================= */
BM.push({
  id: 'lungs', cat: 'organ', icon: '🫁',
  title: 'শ্বাস-প্রশ্বাস: অক্সিজেন ঢোকে, কার্বন ডাই-অক্সাইড বের হয়',
  tagline: 'ডায়াফ্রামের ওঠানামা থেকে শুরু করে অ্যালভিওলাসের পাতলা দেয়াল পেরিয়ে O₂ কীভাবে রক্তে যায়।',
  uses: [['⬇️', 'ইনপুট বাতাস: ~২১% O₂, ~০.০৪% CO₂'], ['⬆️', 'আউটপুট বাতাস: ~১৬% O₂, ~৪% CO₂'], ['💧', 'সাথে বের হয় জলীয় বাষ্প'], ['🩸', 'রক্তে যায়: O₂ (হিমোগ্লোবিনে)'], ['🩺', 'পরীক্ষা: স্পাইরোমেট্রি, পালস অক্সিমিটার'], ['🩻', 'বুকের X-ray / CT']],
  formula: 'বয়েলের সূত্র: P × V = ধ্রুবক<br>ফিকের ব্যাপন: হার ∝ <sup>ক্ষেত্রফল × (P₁ − P₂)</sup>⁄<sub>পুরুত্ব</sub><span class="note">ফুসফুসের আয়তন বাড়লে ভেতরের চাপ কমে → বাতাস নিজেই ঢুকে পড়ে। বিশাল ক্ষেত্রফল আর অতি পাতলা দেয়ালই দ্রুত ব্যাপনের রহস্য।</span>',
  fact: 'দুই ফুসফুসে গড়ে প্রায় ৪৮ কোটি অ্যালভিওলাই! সব মেলে দিলে ক্ষেত্রফল প্রায় ৭০–৮০ বর্গমিটার — মোটামুটি একটি টেনিস কোর্টের অর্ধেক।',
  reflect: 'দিনে প্রায় ২০ হাজার বার শ্বাস নিই — একবারও ভাবতে হয় না, হিসাবও রাখতে হয় না। হাসপাতালে কেনা অক্সিজেনের দাম শুনলে বোঝা যায়, প্রতিটি নিঃশ্বাস কত বড় দান। <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'ডায়াফ্রাম নামে, বাতাস ঢোকে', text: 'বুকের নিচের গম্বুজ আকৃতির পেশি <b>ডায়াফ্রাম</b> সংকুচিত হয়ে নিচে নামে, পাঁজর একটু ওপরে-বাইরে যায়। ফুসফুসের আয়তন বাড়ে → চাপ কমে (বয়েলের সূত্র) → বাতাস ঢুকে পড়ে।', apply: (S) => { S.rate = 14; } },
    { title: 'গাছের মতো শাখা-প্রশাখা', text: 'শ্বাসনালি দুই ভাগ হয়ে ব্রঙ্কাই, তারপর বারবার ভাগ হয়ে ক্ষুদ্র ব্রঙ্কিওল — শেষে আঙুরের থোকার মতো <b>অ্যালভিওলাই</b>। ডান পাশে একটি অ্যালভিওলাস বড় করে দেখানো হয়েছে।' },
    { title: 'অতি পাতলা দেয়াল পেরিয়ে O₂', text: 'অ্যালভিওলাসের দেয়াল আর রক্তনালির দেয়াল মিলে মাত্র এক মাইক্রোমিটারেরও কম পুরু — চুলের চেয়ে শতাধিক গুণ পাতলা! বেশি ঘনত্ব থেকে কম ঘনত্বে O₂ (নীল) নিজেই ঢুকে লোহিত কণিকার হিমোগ্লোবিনে বসে।' },
    { title: 'CO₂ উল্টো পথে বের হয়', text: 'কোষের কাজের বর্জ্য CO₂ (ধূসর) রক্তে বেশি, বাতাসে কম — তাই রক্ত থেকে অ্যালভিওলাসে চলে আসে এবং নিঃশ্বাসে বের হয়ে যায়।' },
    { title: 'ব্যায়ামে দ্রুত শ্বাস', text: 'মস্তিষ্কের শ্বাসকেন্দ্র রক্তের CO₂ মাপে। CO₂ বাড়লে স্বয়ংক্রিয়ভাবে শ্বাসের গতি ও গভীরতা বাড়িয়ে দেয়।', apply: (S) => { S.rate = 32; } }
  ],
  controls: [{ type: 'range', key: 'rate', label: 'শ্বাসের হার (প্রতি মিনিটে)', min: 6, max: 40, step: 1 }],
  init: () => ({ rate: 14, ph: 0, o2: [], co2: [], cells: [...Array(7)].map((_, i) => ({ p: i / 7, sat: 0.2 })) }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.ph += (dt * S.rate) / 60; const br = (1 - Math.cos((S.ph % 1) * TAU)) / 2, inhale = Math.sin((S.ph % 1) * TAU) > 0;
    const wide = W > 640, lx = wide ? W * 0.24 : W * 0.5, ly = H * 0.45, ls = Math.min(wide ? W * 0.17 : W * 0.3, H * 0.33);
    line(ctx, lx, ly - ls * 1.25, lx, ly - ls * 0.55, '#cbd5e1', ls * 0.1);
    [-1, 1].forEach((sd) => { line(ctx, lx, ly - ls * 0.55, lx + sd * ls * 0.35, ly - ls * 0.3, '#cbd5e1', ls * 0.07); const g = ctx.createRadialGradient(lx + sd * ls * 0.5, ly, 4, lx + sd * ls * 0.5, ly, ls * 0.8); g.addColorStop(0, '#fda4af'); g.addColorStop(1, '#be185d'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(lx + sd * ls * 0.52, ly + ls * 0.1, ls * (0.38 + 0.06 * br), ls * (0.72 + 0.1 * br), sd * 0.1, 0, TAU); ctx.fill(); });
    const dy = ly + ls * 0.9 + br * ls * 0.18;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx - ls * 1.05, dy + ls * 0.15); ctx.quadraticCurveTo(lx, dy - ls * 0.35, lx + ls * 1.05, dy + ls * 0.15); ctx.stroke();
    label(ctx, 'ডায়াফ্রাম', lx + ls * 0.95, dy + ls * 0.4, '#fcd34d', 12);
    for (let i = 0; i < 4; i++) { const yy = ly - ls * 1.3 + ((S.ph * 2 + i / 4) % 1) * ls * 0.6 * (inhale ? 1 : -1) + (inhale ? 0 : ls * 0.6); text(ctx, inhale ? '↓' : '↑', lx - 18, yy, { size: 16, color: inhale ? O2C : CO2C }); }
    text(ctx, inhale ? '⬇️ শ্বাস নেওয়া (O₂)' : '⬆️ শ্বাস ছাড়া (CO₂)', lx, H - 14, { size: 15, weight: 700, color: inhale ? O2C : CO2C, align: 'center' });
    if (!wide) return;
    // alveolus zoom
    const ax = W * 0.68, ay = H * 0.38, ar = Math.min(W * 0.16, H * 0.26) * (0.9 + 0.1 * br);
    line(ctx, lx + ls * 0.8, ly, ax - ar, ay, 'rgba(255,255,255,.15)', 1, [4, 4]);
    const ag = ctx.createRadialGradient(ax, ay, 4, ax, ay, ar); ag.addColorStop(0, 'rgba(56,189,248,.08)'); ag.addColorStop(1, 'rgba(244,114,182,.35)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(ax, ay, ar, 0, TAU); ctx.fill(); circle(ctx, ax, ay, ar, '#f9a8d4', 3);
    label(ctx, 'অ্যালভিওলাস (বায়ুথলি)', ax, ay - ar - 10, '#f9a8d4');
    const cy0 = ay + ar + 26, cxa = ax - ar * 1.6, cxb = ax + ar * 1.6;
    rr(ctx, cxa, cy0 - 18, cxb - cxa, 36, 18); ctx.fillStyle = 'rgba(239,68,68,.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(239,68,68,.6)'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, 'রক্তনালি (কৈশিক) →', cxa + 70, cy0 + 36, '#fca5a5', 12);
    S.cells.forEach((c) => { c.p += dt * 0.07; if (c.p > 1) { c.p -= 1; c.sat = 0.15; } const x = lerp(cxa + 14, cxb - 14, c.p); if (Math.abs(x - ax) < ar) c.sat = Math.min(1, c.sat + dt * 0.8); rbc(ctx, x, cy0, 13, `hsl(${lerp(250, 0, c.sat)},80%,${lerp(45, 55, c.sat)}%)`); c.x = x; });
    if (Math.random() < dt * 12 * (0.4 + br)) S.o2.push({ x: ax + rnd(-ar * 0.6, ar * 0.6), y: ay + rnd(-ar * 0.5, ar * 0.2), vy: rnd(25, 45) });
    if (Math.random() < dt * 9) { const c = S.cells[(Math.random() * S.cells.length) | 0]; if (c.x && Math.abs(c.x - ax) < ar) S.co2.push({ x: c.x, y: cy0, vy: -rnd(25, 45) }); }
    S.o2 = S.o2.filter((o) => { o.y += o.vy * dt; o.x += Math.sin(o.y * 0.1) * 0.3; dot(ctx, o.x, o.y, 3.5, O2C, 2); text(ctx, 'O₂', o.x + 5, o.y - 4, { size: 9, color: O2C }); return o.y < cy0; });
    S.co2 = S.co2.filter((o) => { o.y += o.vy * dt; dot(ctx, o.x, o.y, 3.5, CO2C, 1); return o.y > ay - ar * 0.4; });
    text(ctx, '● O₂ রক্তে ঢুকছে   ● CO₂ বের হচ্ছে', ax, H - 14, { size: 13, color: COL.mute, align: 'center' });
  },
  info: (S) => `<span>প্রতি মিনিটে শ্বাস: <b>${bn(S.rate)}</b></span><span>প্রতিদিন: <b>${fmt(S.rate * 1440)} বার</b></span><span>বাতাস চলাচল: <b>~${fmt(S.rate * 0.5, 1)} লিটার/মিনিট</b></span>`
});

/* =========================================================
   3. BLOOD CELLS
   ========================================================= */
BM.push({
  id: 'blood', cat: 'cell', icon: '🩸',
  title: 'রক্তকণিকা: বাহক, সৈনিক ও মিস্ত্রি',
  tagline: 'লোহিত কণিকা O₂ বয়, শ্বেত কণিকা জীবাণুর সাথে যুদ্ধ করে, অণুচক্রিকা ক্ষত মেরামত করে।',
  uses: [['🔴', 'RBC: O₂ ও CO₂ পরিবহন'], ['⚪', 'WBC: জীবাণু ধ্বংস, অ্যান্টিবডি'], ['🟡', 'অণুচক্রিকা: রক্ত জমাট'], ['💧', 'প্লাজমা: পানি, লবণ, খাদ্য, হরমোন'], ['🧪', 'পরীক্ষা: CBC (কমপ্লিট ব্লাড কাউন্ট)'], ['🦴', 'উৎপত্তি: অস্থিমজ্জা']],
  formula: 'প্রতি ঘন মিলিমিটার (১ μL) রক্তে প্রায়:<br>🔴 RBC ≈ ৪৫–৫৫ লক্ষ<br>⚪ WBC ≈ ৪,০০০–১১,০০০<br>🟡 অণুচক্রিকা ≈ ১.৫–৪.৫ লক্ষ<span class="note">একটি লোহিত কণিকায় প্রায় ২৭ কোটি হিমোগ্লোবিন অণু, আর প্রতিটি হিমোগ্লোবিন ৪টি O₂ বহন করে।</span>',
  fact: 'লোহিত কণিকা বাঁচে প্রায় ১২০ দিন। তাই অস্থিমজ্জা প্রতি সেকেন্ডে প্রায় ২০ লক্ষ নতুন লোহিত কণিকা তৈরি করে — এই লেখাটা পড়তে পড়তেই কয়েক কোটি!',
  reflect: 'একটি ছোট কাটা থেকেও রক্ত নিজে নিজে বন্ধ হয়ে যায়; কোনো জীবাণু ঢুকলে লাখো সৈনিক না বলেই যুদ্ধে নামে। আমরা টেরও পাই না। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'রক্ত কী দিয়ে তৈরি?', text: 'রক্তের প্রায় ৫৫% হলুদাভ তরল <b>প্লাজমা</b>, বাকি ~৪৫% কণিকা। একজন প্রাপ্তবয়স্কের দেহে প্রায় ৫ লিটার রক্ত।', apply: (S) => { S.mode = 'rbc'; } },
    { title: 'লোহিত কণিকা — অক্সিজেন বাহক', text: 'দুই পাশে চাপা চাকতির মতো (দ্বি-অবতল) — তাই ক্ষেত্রফল বেশি, আর সরু কৈশিকনালিতেও বেঁকে ঢুকে যেতে পারে। এতে নিউক্লিয়াস নেই, যাতে বেশি হিমোগ্লোবিন আঁটে।', apply: (S) => { S.mode = 'rbc'; } },
    { title: 'শ্বেত কণিকা — দেহের সৈনিক', text: 'জীবাণু (সবুজ) ঢুকলে শ্বেত কণিকা রাসায়নিক গন্ধ অনুসরণ করে তাড়া করে এবং গিলে ফেলে (ফ্যাগোসাইটোসিস)। কেউ কেউ অ্যান্টিবডি বানায় ও শত্রুকে মনে রাখে — এজন্যই টিকা কাজ করে।', apply: (S) => { S.mode = 'wbc'; } },
    { title: 'অণুচক্রিকা — ক্ষতের মিস্ত্রি', text: 'রক্তনালি কেটে গেলে অণুচক্রিকা (হলুদ) ছুটে এসে আঠার মতো লেগে যায়, তারপর ফাইব্রিন সুতার জাল বুনে রক্ত জমাট বাঁধে। ক্লিক করে নতুন কাটা তৈরি করুন!', apply: (S) => { S.mode = 'plt'; S.cut = 0; } },
    { title: 'প্রতি সেকেন্ডে নতুন জন্ম', text: 'হাড়ের ভেতরের নরম অস্থিমজ্জায় একই ধরনের স্টেম সেল থেকে সব রক্তকণিকা জন্মায়। আয়রন, ভিটামিন B12 ও ফলিক অ্যাসিড এ কাজে দরকার।', apply: (S) => { S.mode = 'rbc'; } }
  ],
  controls: [{ type: 'select', key: 'mode', label: 'কী দেখবেন?', options: [['rbc', '🔴 লোহিত কণিকার স্রোত'], ['wbc', '⚪ শ্বেত কণিকা বনাম জীবাণু'], ['plt', '🟡 অণুচক্রিকা ও ক্ষত মেরামত']] }],
  hint: '👆 শ্বেত কণিকা মোডে ক্লিক করে জীবাণু ছাড়ুন, অণুচক্রিকা মোডে নতুন ক্ষত তৈরি করুন',
  init() { const S = { mode: 'rbc', cells: [], bugs: [], wbc: [], plt: [], cut: 0, fib: [], eaten: 0 }; for (let i = 0; i < 60; i++) S.cells.push({ x: Math.random(), y: rnd(0.2, 0.8), r: rnd(0, TAU), v: rnd(0.08, 0.14) }); return S; },
  onChange(S) { S.bugs = []; S.wbc = []; S.plt = []; S.fib = []; S.cut = 0; },
  draw(ctx, W, H, S, dt) {
    const top = H * 0.14, bot = H * 0.86;
    const vg = ctx.createLinearGradient(0, top, 0, bot); vg.addColorStop(0, '#7f1d1d'); vg.addColorStop(0.5, '#3f0d12'); vg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = '#1a0508'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = vg; ctx.fillRect(0, top, W, bot - top);
    ctx.fillStyle = '#fda4af'; ctx.fillRect(0, top - 10, W, 10); ctx.fillRect(0, bot, W, 10);
    const flow = S.mode === 'plt' && S.cut > 0 ? 0.5 : 1;
    S.cells.forEach((c) => { c.x += c.v * dt * flow * (1 - Math.abs(c.y - 0.5)); if (c.x > 1.05) c.x = -0.05; c.r += dt; rbc(ctx, c.x * W, lerp(top, bot, c.y), Math.min(W, H) * 0.028, RED, c.r); });
    if (S.mode === 'wbc') {
      if (!S.wbc.length) S.wbc = [{ x: W * 0.2, y: H / 2 }, { x: W * 0.75, y: H * 0.35 }];
      if (S.bugs.length < 3 && Math.random() < dt) S.bugs.push({ x: rnd(W * 0.1, W * 0.9), y: rnd(top + 20, bot - 20), a: rnd(0, TAU) });
      S.bugs.forEach((b) => { b.a += rnd(-1, 1) * dt * 3; b.x = clamp(b.x + Math.cos(b.a) * 20 * dt, 10, W - 10); b.y = clamp(b.y + Math.sin(b.a) * 20 * dt, top + 10, bot - 10); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); rr(ctx, -12, -5, 24, 10, 5); ctx.fillStyle = '#4ade80'; ctx.fill(); for (let k = -1; k <= 1; k++) line(ctx, 12, k * 3, 18, k * 5, '#4ade80', 1); ctx.restore(); });
      S.wbc.forEach((w) => {
        let best = null, bd = 1e9; S.bugs.forEach((b) => { const d = Math.hypot(b.x - w.x, b.y - w.y); if (d < bd) { bd = d; best = b; } });
        if (best) { const a = Math.atan2(best.y - w.y, best.x - w.x); w.x += Math.cos(a) * 55 * dt; w.y += Math.sin(a) * 55 * dt; if (bd < 22) { S.bugs.splice(S.bugs.indexOf(best), 1); S.eaten++; w.flash = 0.5; } }
        const R = Math.min(W, H) * 0.06 * (1 + 0.06 * Math.sin(S.eaten + performance.now() / 300));
        ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = w.flash > 0 ? 30 : 10; ctx.fillStyle = 'rgba(241,245,249,.9)'; ctx.beginPath();
        for (let k = 0; k <= 24; k++) { const a = (k / 24) * TAU, rr2 = R * (1 + 0.12 * Math.sin(a * 5 + performance.now() / 200)); k ? ctx.lineTo(w.x + Math.cos(a) * rr2, w.y + Math.sin(a) * rr2) : ctx.moveTo(w.x + rr2, w.y); }
        ctx.fill(); ctx.restore(); w.flash = (w.flash || 0) - dt;
        ctx.fillStyle = '#a78bfa'; [[-0.3, -0.2], [0.2, -0.25], [0.05, 0.25]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(w.x + a * R, w.y + b * R, R * 0.28, 0, TAU); ctx.fill(); });
      });
      text(ctx, `🦠 ধ্বংস করা জীবাণু: ${bn(S.eaten)}`, 16, 26, { size: 16, weight: 700, color: '#86efac' });
    }
    if (S.mode === 'plt') {
      if (!S.cut) S.cut = W * 0.55;
      const cx = S.cut, gap = 40;
      ctx.fillStyle = '#1a0508'; ctx.fillRect(cx - gap / 2, bot, gap, 12);
      if (Math.random() < dt * 8 && S.plt.length < 40) S.plt.push({ x: rnd(0, W * 0.3), y: rnd(top + 10, bot - 10), stuck: false });
      S.plt.forEach((p) => { if (!p.stuck) { const a = Math.atan2(bot - p.y, cx - p.x); p.x += Math.cos(a) * 90 * dt; p.y += Math.sin(a) * 90 * dt; if (Math.hypot(cx - p.x, bot - p.y) < 22 + S.fib.length * 0.3) { p.stuck = true; p.x = cx + rnd(-gap / 2, gap / 2); p.y = bot + rnd(-14, 6); } } ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6, 4, p.x, 0, TAU); ctx.fill(); });
      const stuck = S.plt.filter((p) => p.stuck).length;
      if (stuck > 8 && S.fib.length < 30 && Math.random() < dt * 6) S.fib.push([cx + rnd(-gap, gap), bot + rnd(-20, 8), cx + rnd(-gap, gap), bot + rnd(-20, 8)]);
      S.fib.forEach((f) => line(ctx, f[0], f[1], f[2], f[3], 'rgba(254,240,138,.8)', 1.2));
      if (stuck < 12) for (let i = 0; i < 3; i++) dot(ctx, cx + rnd(-8, 8), bot + 14 + rnd(0, 30), 3, RED, 0);
      text(ctx, stuck < 12 ? '🩸 রক্ত বের হচ্ছে… অণুচক্রিকা ছুটে আসছে' : S.fib.length < 25 ? '🧵 ফাইব্রিনের জাল বোনা হচ্ছে…' : '✅ ক্ষত বন্ধ! রক্ত জমাট বেঁধেছে', 16, 26, { size: 15, weight: 700, color: '#fde68a' });
    }
    if (S.mode === 'rbc') text(ctx, '🔴 লোহিত কণিকার স্রোত — মাঝখানে দ্রুত, দেয়ালের পাশে ধীর', 16, 26, { size: 15, weight: 700, color: '#fca5a5' });
  },
  pointer(type, x, y, S, W, H) {
    if (type !== 'down') return;
    if (S.mode === 'wbc') S.bugs.push({ x, y: clamp(y, H * 0.2, H * 0.8), a: rnd(0, TAU) });
    if (S.mode === 'plt') { S.cut = clamp(x, 40, W - 40); S.plt = []; S.fib = []; }
  },
  info: (S) => `<span>দেখছেন: <b>${{ rbc: 'লোহিত কণিকা', wbc: 'শ্বেত কণিকা', plt: 'অণুচক্রিকা' }[S.mode]}</b></span><span>আয়ু: <b>${{ rbc: '~১২০ দিন', wbc: 'কয়েক ঘণ্টা থেকে কয়েক দিন (কিছু বছর)', plt: '~৭–১০ দিন' }[S.mode]}</b></span><span>আকার: <b>${{ rbc: '~৭–৮ μm', wbc: '~১০–১৫ μm', plt: '~২–৩ μm' }[S.mode]}</b></span>`
});

/* =========================================================
   4. ENERGY — cellular respiration
   ========================================================= */
BM.push({
  id: 'energy', cat: 'cell', icon: '⚡',
  title: 'খাবার থেকে শক্তি: মাইটোকন্ড্রিয়ার কারখানা',
  tagline: 'ভাতের গ্লুকোজ আর নিঃশ্বাসের অক্সিজেন মিলে কীভাবে ATP নামের “শক্তির মুদ্রা” তৈরি হয়।',
  uses: [['⬇️', 'ইনপুট: গ্লুকোজ (খাদ্য থেকে)'], ['⬇️', 'ইনপুট: O₂ (শ্বাস থেকে)'], ['⬆️', 'আউটপুট: ATP (কাজের শক্তি)'], ['⬆️', 'আউটপুট: CO₂ (নিঃশ্বাসে বের হয়)'], ['⬆️', 'আউটপুট: পানি ও তাপ (দেহের উষ্ণতা)'], ['💪', 'ব্যবহার: পেশি, মস্তিষ্ক, হৃৎপিণ্ড—সব কাজে']],
  formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~৩০–৩২ ATP<span class="note">ধাপ: ① গ্লাইকোলাইসিস (সাইটোপ্লাজমে, ২ ATP) → ② ক্রেবস চক্র (মাইটোকন্ড্রিয়ায়, CO₂ বের হয়) → ③ ইলেকট্রন পরিবহন শৃঙ্খল (O₂ লাগে, সবচেয়ে বেশি ATP)।</span>',
  fact: 'ATP সিন্থেজ একটি সত্যিকারের ঘূর্ণায়মান আণবিক মোটর — টারবাইনের মতো ঘুরে ঘুরে ATP বানায়! আমাদের দেহ প্রতিদিন প্রায় নিজের ওজনের সমান ATP তৈরি ও খরচ করে, কারণ একই অণু বারবার রিচার্জ হয়।',
  reflect: 'প্রতিটি কোষের ভেতরে শত শত ক্ষুদ্র বিদ্যুৎকেন্দ্র নিঃশব্দে চলছে — কোনো ধোঁয়া নেই, কোনো শব্দ নেই। এক প্লেট ভাত আর এক নিঃশ্বাস বাতাস থেকে চিন্তা, হাঁটা, হাসি — সবকিছুর শক্তি। <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'গ্লুকোজ কোষে ঢোকে', text: 'হজমের পর ভাত-রুটির শর্করা হয় <b>গ্লুকোজ</b> (হলুদ ষড়ভুজ)। রক্ত বয়ে এনে কোষে পৌঁছে দেয়; ইনসুলিন হরমোন দরজা খুলে দেয়।', apply: (S) => { S.focus = 0; } },
    { title: '① গ্লাইকোলাইসিস — ভেঙে দুই টুকরা', text: 'সাইটোপ্লাজমে ৬-কার্বনের গ্লুকোজ ভেঙে দুটি ৩-কার্বনের <b>পাইরুভেট</b> হয়। লাভ মাত্র ২টি ATP — অক্সিজেন ছাড়াও এটুকু হয়।', apply: (S) => { S.focus = 1; } },
    { title: '② ক্রেবস চক্র — কার্বন খুলে CO₂', text: 'পাইরুভেট মাইটোকন্ড্রিয়ায় ঢুকে একটি চক্রে ঘোরে। কার্বন অণুগুলো CO₂ হয়ে বেরিয়ে যায় (এটাই আমরা নিঃশ্বাসে ছাড়ি), আর শক্তিবাহী NADH (কমলা) তৈরি হয়।', apply: (S) => { S.focus = 2; } },
    { title: '③ ইলেকট্রন শৃঙ্খল ও ATP টারবাইন', text: 'NADH ইলেকট্রন দেয় ভাঁজ করা ঝিল্লিতে (ক্রিস্টি)। প্রোটনের স্রোত ATP সিন্থেজ টারবাইন ঘোরায় — তৈরি হয় সবচেয়ে বেশি ATP। শেষে ইলেকট্রন নেয় O₂, তৈরি হয় পানি। তাই অক্সিজেন ছাড়া আমরা বাঁচি না!', apply: (S) => { S.focus = 3; } },
    { title: 'ব্যায়ামে বেশি শক্তি', text: 'কাজ বাড়লে কোষ বেশি গ্লুকোজ ও O₂ চায় — তাই শ্বাস ও হৃৎস্পন্দন বাড়ে। গতি বাড়িয়ে দেখুন।', apply: (S) => { S.focus = -1; S.act = 3; } }
  ],
  controls: [{ type: 'range', key: 'act', label: 'কাজের মাত্রা (বিশ্রাম → ব্যায়াম)', min: 0.5, max: 4, step: 0.5 }],
  init: () => ({ act: 1, focus: -1, G: [], Y: [], N: [], C: [], A: [], O: [], Wt: [], atp: 0, spin: 0, t: 0 }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H); S.t += dt; const k = S.act;
    const mx = W * 0.62, my = H * 0.52, mw = W * 0.33, mh = H * 0.32, kx = mx - mw * 0.35, ky = my, kr = Math.min(mw, mh) * 0.32;
    const cytX = W * 0.2, cytY = H * 0.52;
    // cell membrane
    rr(ctx, 14, 40, W - 28, H - 70, 40); ctx.strokeStyle = 'rgba(236,72,153,.35)'; ctx.lineWidth = 4; ctx.stroke();
    label(ctx, 'কোষ (সাইটোপ্লাজম)', 90, 64, '#f9a8d4', 12);
    // mitochondrion
    const mg = ctx.createRadialGradient(mx, my, 10, mx, my, mw); mg.addColorStop(0, 'rgba(251,146,60,.25)'); mg.addColorStop(1, 'rgba(251,146,60,.08)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(mx, my, mw, mh, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(253,186,116,.8)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const xx = mx - mw * 0.05 + (i / 80) * mw * 0.85, yy = my + Math.sin(i * 0.55) * mh * 0.55 * Math.sqrt(Math.max(0, 1 - ((xx - mx) / mw) ** 2)); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.stroke();
    label(ctx, 'মাইটোকন্ড্রিয়া — কোষের বিদ্যুৎকেন্দ্র', mx, my - mh - 10, '#fdba74');
    // focus halo
    const halo = [[cytX - 60, cytY], [cytX, cytY], [kx, ky], [mx + mw * 0.35, my]][S.focus];
    if (halo) { ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(S.t * 4); circle(ctx, halo[0], halo[1], Math.min(W, H) * 0.14, '#fde68a', 6); ctx.restore(); }
    // krebs cycle
    S.spin += dt * k; ctx.save(); ctx.strokeStyle = 'rgba(250,204,21,.8)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -S.spin * 30; ctx.beginPath(); ctx.arc(kx, ky, kr, 0, TAU); ctx.stroke(); ctx.restore();
    label(ctx, 'ক্রেবস চক্র', kx, ky + 4, '#fde047', 12);
    // ATP synthase turbines on cristae
    const turb = [0.15, 0.4, 0.65].map((f) => [mx + mw * (f - 0.05), my - mh * 0.62 * Math.sqrt(Math.max(0, 1 - (((mx + mw * (f - 0.05)) - mx) / mw) ** 2))]);
    turb.forEach(([tx, ty]) => { ctx.save(); ctx.translate(tx, ty); ctx.rotate(S.spin * 3); ctx.fillStyle = '#a78bfa'; for (let j = 0; j < 3; j++) { ctx.rotate(TAU / 3); rr(ctx, -3, 0, 6, 13, 3); ctx.fill(); } ctx.restore(); dot(ctx, tx, ty, 4, '#ddd6fe', 1); });
    // spawn glucose & O2
    if (Math.random() < dt * 0.7 * k) S.G.push({ x: 30, y: cytY + rnd(-40, 40), t: 0 });
    if (Math.random() < dt * 2.5 * k) S.O.push({ x: rnd(mx - mw * 0.2, mx + mw * 0.6), y: 46, t: 0 });
    // glucose → 2 pyruvate
    S.G = S.G.filter((g) => { g.t += dt * 0.6 * k; const x = lerp(30, cytX, Math.min(1, g.t)), y = g.y; ctx.save(); ctx.translate(x, y); ctx.rotate(g.t * 2); ctx.fillStyle = '#facc15'; ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU; j ? ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10) : ctx.moveTo(10, 0); } ctx.closePath(); ctx.fill(); ctx.restore(); if (g.t >= 1) { S.Y.push({ x, y: y - 8, t: 0 }, { x, y: y + 8, t: 0 }); S.atp += 2; for (let j = 0; j < 2; j++) S.A.push({ x, y, vx: rnd(-30, 30), vy: rnd(-60, -30), life: 1.2 }); return false; } return true; });
    S.Y = S.Y.filter((p) => { p.t += dt * 0.7 * k; const x = lerp(p.x, kx - kr, Math.min(1, p.t)), y = lerp(p.y, ky, Math.min(1, p.t)); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x + 7, y + 6); ctx.lineTo(x - 7, y + 6); ctx.closePath(); ctx.fill(); if (p.t >= 1) { for (let j = 0; j < 3; j++) S.C.push({ x: kx + rnd(-kr, kr), y: ky + rnd(-kr, kr), vx: rnd(-20, 20), vy: rnd(-50, -25) }); for (let j = 0; j < 5; j++) S.N.push({ x: kx, y: ky, tx: turb[j % 3][0], ty: turb[j % 3][1], t: rnd(-0.3, 0) }); return false; } return true; });
    S.C = S.C.filter((c) => { c.x += c.vx * dt; c.y += c.vy * dt; dot(ctx, c.x, c.y, 4, CO2C, 0); text(ctx, 'CO₂', c.x + 5, c.y - 3, { size: 9, color: CO2C }); return c.y > 40; });
    S.N = S.N.filter((n) => { n.t += dt * 0.8 * k; if (n.t < 0) return true; const x = lerp(n.x, n.tx, n.t), y = lerp(n.y, n.ty, n.t); dot(ctx, x, y, 3.5, '#fb923c', 1.5); if (n.t >= 1) { S.atp += 5; for (let j = 0; j < 3; j++) S.A.push({ x: n.tx, y: n.ty, vx: rnd(-50, 50), vy: rnd(-70, -20), life: 1.3 }); S.Wt.push({ x: n.tx, y: n.ty + 14, vy: 30, life: 1.5 }); return false; } return true; });
    S.O = S.O.filter((o) => { o.t += dt * 0.5; o.y += 40 * dt; dot(ctx, o.x, o.y, 3.5, O2C, 2); return o.y < my - mh * 0.3; });
    S.A = S.A.filter((a) => { a.life -= dt; a.x += a.vx * dt; a.y += a.vy * dt; ctx.globalAlpha = Math.max(0, a.life); text(ctx, '⚡ATP', a.x, a.y, { size: 11, weight: 700, color: '#a3e635' }); ctx.globalAlpha = 1; return a.life > 0; });
    S.Wt = S.Wt.filter((w) => { w.life -= dt; w.y += w.vy * dt; ctx.globalAlpha = Math.max(0, w.life / 1.5); text(ctx, '💧', w.x, w.y, { size: 11 }); ctx.globalAlpha = 1; return w.life > 0; });
    label(ctx, '🍚 গ্লুকোজ →', 70, cytY - 50, '#fde047', 12);
    text(ctx, `⚡ তৈরি ATP: ${fmt(S.atp)}`, W - 30, H - 42, { size: 16, weight: 800, color: '#a3e635', align: 'right' });
  },
  info: (S) => `<span>কাজের মাত্রা: <b>${S.act <= 1 ? 'বিশ্রাম 😌' : S.act <= 2.5 ? 'হালকা কাজ 🚶' : 'ব্যায়াম 🏃'}</b></span><span>প্রতি গ্লুকোজে: <b>~৩০–৩২ ATP</b></span><span>খাদ্যশক্তির কাজে লাগে: <b>~৩৪%</b>, বাকিটা তাপ (দেহ উষ্ণ রাখে)</span>`
});

/* =========================================================
   5. DIGESTION
   ========================================================= */
const FOODS = { carb: ['🍚 ভাত/রুটি', 'শর্করা', 'গ্লুকোজ', '#facc15'], prot: ['🐟 মাছ/ডিম/ডাল', 'আমিষ', 'অ্যামিনো অ্যাসিড', '#f472b6'], fat: ['🧈 তেল/ঘি', 'চর্বি', 'ফ্যাটি অ্যাসিড ও গ্লিসারল', '#fb923c'] };
const GI_STAGES = [['👄 মুখ', 'দাঁত চিবায়, লালার অ্যামাইলেজ শর্করা ভাঙা শুরু করে', '~১ মিনিট'], ['🔽 খাদ্যনালি', 'পেরিস্টালসিস ঢেউ খাবার ঠেলে নামায় — উল্টো হয়ে থাকলেও!', '~১০ সেকেন্ড'], ['🫙 পাকস্থলী', 'HCl অ্যাসিড ও পেপসিন আমিষ ভাঙে, জীবাণু মারে; খাবার মণ্ড হয়', '~২–৪ ঘণ্টা'], ['🌀 ক্ষুদ্রান্ত্র', 'পিত্তরস চর্বি গলায়, অগ্ন্যাশয়ের এনজাইম সব ভাঙে; ভিলাই শোষণ করে রক্তে পাঠায়', '~৩–৫ ঘণ্টা'], ['🟫 বৃহদন্ত্র', 'পানি ও লবণ শোষণ, উপকারী ব্যাকটেরিয়া ভিটামিন K বানায়', '~১০–৪০ ঘণ্টা']];
BM.push({
  id: 'digestion', cat: 'organ', icon: '🍽️',
  title: 'পরিপাকতন্ত্র: এক প্লেট খাবারের যাত্রা',
  tagline: 'মুখ থেকে বৃহদন্ত্র — খাবার কীভাবে ভেঙে ক্ষুদ্র অণু হয়ে রক্তে মিশে যায়।',
  uses: [['⬇️', 'ইনপুট: খাবার ও পানি'], ['⬆️', 'আউটপুট: গ্লুকোজ, অ্যামিনো অ্যাসিড, ফ্যাটি অ্যাসিড → রক্তে'], ['⬆️', 'আউটপুট: ভিটামিন, খনিজ, পানি শোষণ'], ['🚮', 'বর্জ্য: আঁশ ও অপাচ্য অংশ মল হিসেবে'], ['🧪', 'সাহায্যকারী: লালা, অ্যাসিড, পিত্ত, এনজাইম'], ['🩺', 'পরীক্ষা: এন্ডোস্কোপি, আল্ট্রাসনো']],
  formula: 'বড় অণু + পানি —(এনজাইম)→ ছোট অণু<br>শর্করা → গ্লুকোজ · আমিষ → অ্যামিনো অ্যাসিড · চর্বি → ফ্যাটি অ্যাসিড<span class="note">এনজাইম হলো তালা-চাবির মতো নির্দিষ্ট “কাঁচি” — প্রতিটি নির্দিষ্ট খাদ্য-অণু কাটে।</span>',
  fact: 'ক্ষুদ্রান্ত্র প্রায় ৬–৭ মিটার লম্বা! ভেতরের লক্ষ লক্ষ আঙুলের মতো ভিলাই ও মাইক্রোভিলাই মিলে শোষণের ক্ষেত্রফল প্রায় ৩০ বর্গমিটার।',
  reflect: 'খাবার মুখে দেওয়ার পর আর কিছুই আমাদের হাতে নেই — অ্যাসিড, এনজাইম, পেশি, ব্যাকটেরিয়া মিলে নিখুঁত কারখানা নিজেই চলে। শক্তিশালী অ্যাসিড পাকস্থলীকেই গলিয়ে দেয় না, কারণ শ্লেষ্মার আবরণ প্রতিনিয়ত নতুন হয়। <b>আলহামদুলিল্লাহ।</b>',
  steps: GI_STAGES.map(([t, d, tm], i) => ({ title: `${t} (${tm})`, text: d + '।', apply: (S) => { S.pos = i / 5 + 0.01; } })),
  controls: [
    { type: 'select', key: 'food', label: 'কী খেলেন?', options: Object.entries(FOODS).map(([k, v]) => [k, v[0]]) },
    { type: 'range', key: 'speed', label: 'টাইম-ল্যাপ্স গতি', min: 0.5, max: 4, step: 0.5 }
  ],
  init: () => ({ food: 'carb', speed: 1, pos: 0, nut: [] }),
  path(W, H) {
    const cx = W > 640 ? W * 0.36 : W * 0.5, s = Math.min(H, W * 1.2);
    const pts = [[cx, H * 0.05], [cx, H * 0.26], [cx + s * 0.05, H * 0.3], [cx + s * 0.16, H * 0.33], [cx + s * 0.2, H * 0.4], [cx + s * 0.1, H * 0.47], [cx - s * 0.02, H * 0.47]];
    for (let r = 0; r < 4; r++) { const y = H * (0.52 + r * 0.06); pts.push([cx + (r % 2 ? s * 0.16 : -s * 0.16), y], [cx + (r % 2 ? -s * 0.16 : s * 0.16), y + H * 0.03]); }
    pts.push([cx - s * 0.3, H * 0.78], [cx - s * 0.3, H * 0.5], [cx + s * 0.32, H * 0.5], [cx + s * 0.32, H * 0.86], [cx + s * 0.05, H * 0.92], [cx + s * 0.05, H * 0.98]);
    return pts;
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    const pts = this.path(W, H), P = pathOf(pts), f = FOODS[S.food], stageB = [0, 2 / P.len, 0, 0, 0];
    const bounds = [0, P.L[1] / P.len, P.L[6] / P.len, P.L[14] / P.len, 0.995];
    stageB[0] = 0;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(251,113,133,.3)'; ctx.lineWidth = Math.min(W, H) * 0.06; ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach((p) => ctx.lineTo(...p)); ctx.stroke();
    ctx.strokeStyle = 'rgba(253,164,175,.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    const st = S.pos < bounds[1] ? 0 : S.pos < bounds[2] ? 1 : S.pos < bounds[3] ? (S.pos < P.L[6] / P.len + 0.02 ? 2 : 3) : 4;
    const stage = S.pos < 0.02 ? 0 : S.pos < bounds[1] ? 1 : S.pos < P.L[6] / P.len ? 2 : S.pos < P.L[14] / P.len ? 3 : 4;
    const rate = [0.12, 0.2, 0.035, 0.03, 0.04][stage];
    S.pos += dt * rate * S.speed * 0.6; if (S.pos >= 1) { S.pos = 0; S.nut = []; }
    const [x, y] = P.at(S.pos), size = lerp(16, 5, S.pos);
    if ((stage === 3 || stage === 2) && Math.random() < dt * 10 * S.speed) S.nut.push({ x, y, vx: rnd(-1, 1) * 40, vy: rnd(-1, 1) * 40, life: 1.6 });
    S.nut = S.nut.filter((n) => { n.life -= dt; n.x += n.vx * dt; n.y += n.vy * dt; ctx.globalAlpha = Math.max(0, n.life / 1.6); dot(ctx, n.x, n.y, 3.5, f[3], 2); ctx.globalAlpha = 1; return n.life > 0; });
    ctx.save(); ctx.shadowColor = f[3]; ctx.shadowBlur = 20; ctx.fillStyle = f[3]; ctx.beginPath(); ctx.arc(x, y, size, 0, TAU); ctx.fill(); ctx.restore();
    const labs = [[0, 'মুখ'], [1, 'খাদ্যনালি'], [4, 'পাকস্থলী'], [9, 'ক্ষুদ্রান্ত্র'], [16, 'বৃহদন্ত্র']];
    labs.forEach(([i, n], k) => { const [px, py] = pts[i]; label(ctx, n, px + (k === 4 ? 70 : k === 3 ? -95 : 60), py + (k === 3 ? 8 : 0), k === stage ? '#fde68a' : COL.mute, 13, 'left'); });
    if (W > 640) {
      const bx = W * 0.62, bw = W * 0.35; rr(ctx, bx, 30, bw, H - 60, 16); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
      const [t, d, tm] = GI_STAGES[stage];
      text(ctx, `${t}`, bx + 16, 64, { size: 20, weight: 800, color: '#fde68a' });
      text(ctx, `⏱ ${tm}`, bx + 16, 90, { size: 14, color: COL.mute });
      const words = d.split(' '); let ln = '', yy = 120; words.forEach((w) => { if ((ln + w).length > bw / 8.5) { text(ctx, ln, bx + 16, yy, { size: 14 }); ln = ''; yy += 22; } ln += w + ' '; }); text(ctx, ln, bx + 16, yy, { size: 14 });
      text(ctx, `${f[0]}: ${f[1]} → ${f[2]}`, bx + 16, H - 60, { size: 14, weight: 700, color: f[3] });
      text(ctx, stage >= 3 ? '✅ রক্তে শোষিত হচ্ছে' : '⏳ ভাঙা চলছে…', bx + 16, H - 38, { size: 13, color: stage >= 3 ? COL.lime : COL.mute });
    }
  },
  info: (S) => { const f = FOODS[S.food]; return `<span>খাবার: <b>${f[0]}</b></span><span>${f[1]} ভেঙে হয়: <b>${f[2]}</b></span><span>পুরো যাত্রা সাধারণত: <b>~২৪–৭২ ঘণ্টা</b></span>`; }
});

/* =========================================================
   6. KIDNEY — nephron
   ========================================================= */
const SOLUTES = { w: ['পানি', '#38bdf8', 2.5], g: ['গ্লুকোজ', '#facc15', 3], n: ['লবণ', '#e2e8f0', 2.5], u: ['ইউরিয়া (বর্জ্য)', '#4ade80', 3], p: ['প্রোটিন', '#c084fc', 6], r: ['রক্তকণিকা', '#ef4444', 7] };
BM.push({
  id: 'kidney', cat: 'organ', icon: '🫘',
  title: 'বৃক্ক (কিডনি): দেহের বুদ্ধিমান ছাঁকনি',
  tagline: 'প্রতিদিন ~১৮০ লিটার তরল ছেঁকে দরকারি সব ফেরত নেয়, শুধু বর্জ্য ফেলে দেয়।',
  uses: [['⬇️', 'ইনপুট: বর্জ্যযুক্ত রক্ত (রেনাল ধমনী)'], ['⬆️', 'আউটপুট: পরিষ্কার রক্ত (রেনাল শিরা)'], ['⬆️', 'আউটপুট: মূত্র (ইউরিয়া, অতিরিক্ত পানি-লবণ)'], ['⚖️', 'কাজ: পানি-লবণের ভারসাম্য, রক্তচাপ'], ['🩸', 'হরমোন: EPO → লোহিত কণিকা তৈরি'], ['🧪', 'পরীক্ষা: ক্রিয়েটিনিন, ইউরিন টেস্ট']],
  formula: 'ছাঁকন হার (GFR) ≈ ১২৫ মিলি/মিনিট<br>১২৫ × ৬০ × ২৪ ≈ ১৮০ লিটার/দিন<br>মূত্র ≈ ১–২ লিটার/দিন (মাত্র ~১%)<span class="note">অর্থাৎ ছেঁকে নেওয়া তরলের প্রায় ৯৯% আবার শোষণ করে ফেরত দেয়।</span>',
  fact: 'প্রতিটি কিডনিতে প্রায় ১০ লক্ষ নেফ্রন — প্রতিটি নিজেই একটি পূর্ণ ছাঁকনি যন্ত্র! একটি সুস্থ কিডনিই দুটির কাজ চালিয়ে নিতে পারে।',
  reflect: 'ডায়ালাইসিস মেশিন ঘরের আলমারির মতো বড়, সপ্তাহে কয়েকবার ঘণ্টার পর ঘণ্টা লাগে — অথচ আমাদের মুঠোর সমান দুটি কিডনি ২৪ ঘণ্টা নিঃশব্দে সে কাজ করে। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'উচ্চ চাপে রক্ত আসে', text: 'হৃৎপিণ্ডের পাম্প করা রক্তের প্রায় ২০–২৫% সরাসরি কিডনিতে যায়। প্রতি ৫ মিনিটে দেহের সব রক্ত একবার কিডনি দিয়ে যায়।', apply: (S) => { S.hyd = 1; } },
    { title: 'গ্লোমেরুলাস — ছাঁকনি', text: 'রক্তনালির গুচ্ছ (গ্লোমেরুলাস) ছাঁকনির মতো: ছোট অণু (পানি, লবণ, গ্লুকোজ, ইউরিয়া) বোম্যান্স ক্যাপসুলে চলে যায়; বড় জিনিস (প্রোটিন, রক্তকণিকা) রক্তেই থাকে।' },
    { title: 'পুনঃশোষণ — দরকারি জিনিস ফেরত', text: 'নালিকা দিয়ে যেতে যেতে প্রায় সব পানি, সব গ্লুকোজ আর বেশিরভাগ লবণ আবার রক্তে ফেরত যায় (বাইরের দিকে যাওয়া কণা)। ইউরিয়া (সবুজ) বেশিরভাগ থেকে যায়।' },
    { title: 'হেনলির লুপ — পানি বাঁচানোর কৌশল', text: 'U-আকৃতির লুপ চারপাশে লবণের ঘনত্ব বাড়িয়ে পানি টেনে নেওয়ার ব্যবস্থা করে — একে বলে কাউন্টারকারেন্ট মাল্টিপ্লায়ার।' },
    { title: 'পানি কম খেলে?', text: 'মস্তিষ্ক ADH হরমোন পাঠায় → সংগ্রাহী নালি আরও পানি শুষে নেয় → মূত্র কম ও গাঢ় হলুদ। তাই পর্যাপ্ত পানি পান করা জরুরি।', apply: (S) => { S.hyd = 0.2; } }
  ],
  controls: [{ type: 'range', key: 'hyd', label: 'পানি পান (কম → বেশি)', min: 0.2, max: 1.5, step: 0.1 }],
  init: () => ({ hyd: 1, parts: [], t: 0, urine: { w: 0, u: 0 } }),
  geo(W, H) {
    const gx = W * 0.2, gy = H * 0.25, R = Math.min(W, H) * 0.09;
    const tub = [[gx + R, gy], [W * 0.38, gy - R * 0.4], [W * 0.46, gy + R * 0.4], [W * 0.5, gy], [W * 0.52, H * 0.82], [W * 0.6, H * 0.82], [W * 0.62, gy + R * 0.2], [W * 0.7, gy - R * 0.4], [W * 0.78, gy + R * 0.3], [W * 0.84, gy], [W * 0.84, H * 0.93]];
    return { gx, gy, R, tub };
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H); S.t += dt;
    const { gx, gy, R, tub } = this.geo(W, H), T = pathOf(tub);
    line(ctx, 10, gy - R * 0.4, gx - R * 0.6, gy - R * 0.2, 'rgba(239,68,68,.6)', 12); line(ctx, gx - R * 0.6, gy + R * 0.3, 10, H * 0.55, 'rgba(59,130,246,.6)', 12);
    ctx.save(); ctx.strokeStyle = 'rgba(167,139,250,.75)'; ctx.lineWidth = R * 0.3; ctx.beginPath(); ctx.arc(gx, gy, R * 1.05, -Math.PI * 0.8, Math.PI * 0.8); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(239,68,68,.85)'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(gx + Math.cos(i) * R * 0.25, gy + Math.sin(i * 1.7) * R * 0.25, R * 0.35, 0, TAU); ctx.stroke(); } ctx.restore();
    label(ctx, 'গ্লোমেরুলাস + বোম্যান্স ক্যাপসুল', gx, gy - R * 1.55, '#c4b5fd', 12);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(250,204,21,.18)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(...tub[0]); tub.forEach((p) => ctx.lineTo(...p)); ctx.stroke(); ctx.strokeStyle = 'rgba(250,204,21,.5)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    label(ctx, 'হেনলির লুপ', W * 0.56, H * 0.9, '#fde68a', 12); label(ctx, 'সংগ্রাহী নালি → মূত্র', W * 0.84 + 6, H * 0.97, '#fde68a', 12);
    line(ctx, W * 0.36, H * 0.5, W * 0.9, H * 0.5, 'rgba(59,130,246,.35)', 10); label(ctx, '← পুনঃশোষিত জিনিস রক্তে ফেরত', W * 0.68, H * 0.5 + 24, '#93c5fd', 12);
    // spawn at glomerulus
    if (Math.random() < dt * 14) {
      const keys = ['w', 'w', 'w', 'w', 'g', 'n', 'n', 'u', 'p', 'r'], k = keys[(Math.random() * keys.length) | 0];
      if (k === 'p' || k === 'r') S.parts.push({ k, mode: 'blood', x: gx - R * 0.6, y: gy - R * 0.2, t: 0 });
      else S.parts.push({ k, mode: 'tub', p: 0, out: false });
    }
    S.parts = S.parts.filter((q) => {
      const [nm, col, r] = SOLUTES[q.k];
      if (q.mode === 'blood') { q.t += dt * 0.5; const x = lerp(gx - R * 0.6, 10, q.t), y = lerp(gy + R * 0.3, H * 0.55, q.t); dot(ctx, x, y, r, col, 1); return q.t < 1; }
      if (q.mode === 'tub') {
        q.p += dt * 0.09; const [x, y] = T.at(Math.min(q.p, 0.999));
        const reabs = { w: q.p > 0.12 && q.p < 0.9 ? 0.25 + (q.p > 0.78 ? (1.5 - S.hyd) * 1.2 : 0) : 0, g: q.p > 0.1 && q.p < 0.3 ? 1.5 : 0, n: q.p > 0.1 && q.p < 0.85 ? 0.35 : 0, u: q.p > 0.2 && q.p < 0.5 ? 0.06 : 0 }[q.k] || 0;
        if (Math.random() < reabs * dt * 6) { q.mode = 'back'; q.x = x; q.y = y; q.t = 0; return true; }
        dot(ctx, x, y, r, col, 1);
        if (q.p >= 1) { if (q.k === 'w') S.urine.w++; if (q.k === 'u') S.urine.u++; return false; }
        return true;
      }
      q.t += dt; const ty = H * 0.5; q.y = lerp(q.y, ty, dt * 2.5); q.x += Math.sign(W * 0.36 - q.x) * 10 * dt; dot(ctx, q.x, q.y, r, col, 0.5); return q.t < 1.3;
    });
    let lx = 14; Object.values(SOLUTES).forEach(([nm, c, r]) => { dot(ctx, lx + 5, H - 12, Math.min(r, 5), c, 0); text(ctx, nm, lx + 14, H - 8, { size: 11, color: COL.mute }); lx += nm.length * 7 + 36; });
    const conc = S.urine.u / Math.max(1, S.urine.w + S.urine.u);
    const ux = W * 0.84, uy = H * 0.74; rr(ctx, ux + 18, uy - 50, 46, 70, 10); ctx.fillStyle = `hsla(${lerp(55, 38, clamp(conc * 3, 0, 1))},95%,${lerp(78, 45, clamp(conc * 3, 0, 1))}%,.9)`; ctx.fill(); label(ctx, 'মূত্র', ux + 41, uy + 36, COL.mute, 11);
  },
  info: (S) => { const conc = S.urine.u / Math.max(1, S.urine.w + S.urine.u); return `<span>ছাঁকন: <b>~১৮০ লিটার/দিন</b></span><span>মূত্র: <b>~${fmt(lerp(0.6, 2.2, (S.hyd - 0.2) / 1.3), 1)} লিটার/দিন</b> (অনুমান)</span><span>মূত্রের রং: <b>${conc > 0.25 ? 'গাঢ় হলুদ — পানি খান! 💧' : 'হালকা হলুদ — ভালো ✅'}</b></span>`; }
});

/* =========================================================
   7. NEURON
   ========================================================= */
BM.push({
  id: 'neuron', cat: 'cell', icon: '🧠',
  title: 'স্নায়ু সংকেত: চিন্তার বিদ্যুৎ',
  tagline: 'নিউরনের দেহ বেয়ে বৈদ্যুতিক ঢেউ ছোটে, আর সিন্যাপসে রাসায়নিক বার্তা পরের কোষে যায়।',
  uses: [['⬇️', 'ইনপুট: ইন্দ্রিয়ের সংকেত (স্পর্শ, আলো, শব্দ)'], ['⬆️', 'আউটপুট: পেশি নড়ানো, গ্রন্থি থেকে রস'], ['🔋', 'শক্তি: Na⁺/K⁺ পাম্প (ATP চালিত)'], ['🧪', 'রাসায়নিক বার্তাবাহক: ডোপামিন, সেরোটোনিন…'], ['🩺', 'পরীক্ষা: EEG, নার্ভ কন্ডাকশন'], ['🤖', 'অনুপ্রেরণা: কৃত্রিম নিউরাল নেটওয়ার্ক (AI)']],
  formula: 'বিশ্রাম বিভব ≈ −৭০ mV → উত্তেজনায় ≈ +৩০–৪০ mV<br>নার্নস্ট: E = <sup>RT</sup>⁄<sub>zF</sub> ln <sup>[বাইরে]</sup>⁄<sub>[ভেতরে]</sub><span class="note">মায়েলিন আবরণ থাকলে সংকেত এক ফাঁক (র‍্যানভিয়ারের নোড) থেকে আরেক ফাঁকে লাফিয়ে চলে — অনেক দ্রুত।</span>',
  fact: 'মানুষের মস্তিষ্কে প্রায় ৮,৬০০ কোটি নিউরন, আর তাদের মধ্যে শত শত লক্ষ কোটি সংযোগ (সিন্যাপস)! মায়েলিনযুক্ত স্নায়ুতে সংকেত সেকেন্ডে ১০০ মিটারেরও বেশি গতিতে ছোটে।',
  reflect: 'আঙুলে কাঁটা ফুটলে মুহূর্তে হাত সরে যায় — ভাবারও আগে। এই লেখা পড়ছেন, বুঝছেন, মনে রাখছেন — সবই কোটি কোটি ক্ষুদ্র বিদ্যুতের নিখুঁত সমন্বয়। <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'নিউরনের গঠন', text: 'ডেনড্রাইট (শাখা) সংকেত গ্রহণ করে → কোষদেহ হিসাব করে → লম্বা <b>অ্যাক্সন</b> দিয়ে সংকেত যায় → প্রান্তে সিন্যাপস দিয়ে পরের কোষে।', apply: (S) => { S.myelin = 'on'; } },
    { title: 'বিশ্রামে ব্যাটারির মতো চার্জ', text: 'কোষের ভেতর বাইরের চেয়ে প্রায় −৭০ মিলিভোল্ট ঋণাত্মক। Na⁺/K⁺ পাম্প ATP খরচ করে এই চার্জ ধরে রাখে — ঠিক একটি ছোট ব্যাটারি।' },
    { title: 'অ্যাকশন পোটেনশিয়াল — বিদ্যুতের ঢেউ', text: 'উদ্দীপনা পেলে Na⁺ দরজা খোলে, ভোল্টেজ লাফিয়ে +৩০ mV হয়, তারপর K⁺ বেরিয়ে আবার ফেরে। নিচের গ্রাফে এই স্পাইক দেখুন। এই ঢেউ অ্যাক্সন বেয়ে এগোয়।' },
    { title: 'মায়েলিন — দ্রুতগতির রহস্য', text: 'অ্যাক্সনে চর্বির আবরণ (মায়েলিন) থাকলে সংকেত নোড থেকে নোডে লাফায়। মায়েলিন বন্ধ করে গতির পার্থক্য দেখুন!', apply: (S) => { S.myelin = 'off'; } },
    { title: 'সিন্যাপস — রাসায়নিক বার্তা', text: 'প্রান্তে পৌঁছে বিদ্যুৎ রাসায়নিক অণু (নিউরোট্রান্সমিটার) ছাড়ে, যা ফাঁক পেরিয়ে পরের কোষকে জাগায়। শেখা মানে এই সংযোগগুলো শক্তিশালী হওয়া!', apply: (S) => { S.myelin = 'on'; } }
  ],
  controls: [
    { type: 'select', key: 'myelin', label: 'মায়েলিন আবরণ', options: [['on', '✅ আছে (দ্রুত)'], ['off', '❌ নেই (ধীর)']] },
    { type: 'button', label: '⚡ সংকেত পাঠান', act: (S) => { S.pulses.push(0); } }
  ],
  init: () => ({ myelin: 'on', pulses: [0], t: 0, auto: 0, v: [], nts: [], cross: -9 }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H); S.t += dt;
    const ay = H * 0.38, x0 = W * 0.16, x1 = W * 0.82, sx = W * 0.07;
    for (let i = 0; i < 6; i++) { const a = Math.PI * 0.6 + (i / 5) * Math.PI * 0.8; line(ctx, x0, ay, x0 + Math.cos(a) * sx * 1.4, ay + Math.sin(a) * sx * 1.4, '#c4b5fd', 4); }
    const sg = ctx.createRadialGradient(x0, ay, 3, x0, ay, sx * 0.7); sg.addColorStop(0, '#ddd6fe'); sg.addColorStop(1, '#7c3aed'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x0, ay, sx * 0.6, 0, TAU); ctx.fill();
    line(ctx, x0 + sx * 0.6, ay, x1, ay, '#a78bfa', 6);
    const nodes = []; const segs = 7;
    for (let i = 0; i < segs; i++) { const a = lerp(x0 + sx * 0.8, x1, i / segs), b = lerp(x0 + sx * 0.8, x1, (i + 1) / segs) - 10; if (S.myelin === 'on') { rr(ctx, a, ay - 11, b - a, 22, 11); ctx.fillStyle = 'rgba(253,230,138,.85)'; ctx.fill(); } nodes.push(b + 5); }
    for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.4; line(ctx, x1, ay, x1 + 30, ay + a * 40, '#a78bfa', 3); dot(ctx, x1 + 34, ay + a * 42, 7, '#c4b5fd', 0); }
    label(ctx, 'কোষদেহ', x0, ay + sx + 6, '#c4b5fd', 12); label(ctx, 'অ্যাক্সন' + (S.myelin === 'on' ? ' (মায়েলিনসহ)' : ''), (x0 + x1) / 2, ay - 22, '#fde68a', 12); label(ctx, 'সিন্যাপস', x1 + 34, ay + 48, '#c4b5fd', 12);
    S.auto += dt; if (S.auto > 2.4) { S.auto = 0; S.pulses.push(0); }
    const spd = S.myelin === 'on' ? 1 : 0.18; 
    S.pulses = S.pulses.map((p) => [p, p + dt * 0.55 * spd]).filter(([p, np]) => {
      const prog = Math.min(1, np);
      let px = lerp(x0 + sx * 0.6, x1, prog);
      if (S.myelin === 'on') { const k = Math.min(segs - 1, Math.floor(prog * segs)); px = nodes[k] - (1 - ((prog * segs) % 1)) * 4; }
      ctx.save(); ctx.shadowColor = '#fde047'; ctx.shadowBlur = 25; dot(ctx, px, ay, 9, '#fef08a', 3); ctx.restore();
      if (p < 0.45 && np >= 0.45) S.cross = S.t;
      if (np >= 1 && np - dt * 0.55 * spd < 1) for (let j = 0; j < 12; j++) S.nts.push({ x: x1 + 34, y: ay + rnd(-30, 30), vx: rnd(30, 70), life: 1 });
      return np < 1.05;
    }).map((q) => q[1]);
    S.nts = S.nts.filter((n) => { n.life -= dt; n.x += n.vx * dt; dot(ctx, n.x, n.y, 2.5, '#f472b6', 1.5); return n.life > 0; });
    if (W > 600) { rr(ctx, x1 + 60, ay - 50, Math.max(20, W - x1 - 75), 100, 10); ctx.fillStyle = 'rgba(244,114,182,.12)'; ctx.fill(); label(ctx, 'পরের কোষ', x1 + 60 + (W - x1 - 75) / 2, ay + 66, '#f9a8d4', 12); }
    // voltage trace at middle of axon
    const tau = S.t - S.cross, AP = tau < 0 ? -70 : tau < 0.06 ? lerp(-70, 35, tau / 0.06) : tau < 0.16 ? lerp(35, -82, (tau - 0.06) / 0.1) : tau < 0.5 ? lerp(-82, -70, (tau - 0.16) / 0.34) : -70;
    S.volt = AP;
    S.v.unshift(S.volt); const gw = W - 60; if (S.v.length > gw / 2) S.v.length = Math.floor(gw / 2);
    const gy = H * 0.82, gh = H * 0.12, Y = (v) => gy - ((v + 70) / 110) * gh * 2;
    line(ctx, 30, Y(-70), W - 30, Y(-70), COL.axis, 1, [4, 4]); text(ctx, '−৭০ mV', 34, Y(-70) - 4, { size: 11, color: COL.mute }); text(ctx, '+৩৫ mV', 34, Y(35) + 12, { size: 11, color: COL.mute });
    ctx.beginPath(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2; S.v.forEach((v, i) => { const X = W - 30 - i * 2, yy = Y(v); i ? ctx.lineTo(X, yy) : ctx.moveTo(X, yy); }); ctx.stroke();
    text(ctx, 'ভোল্টেজ (অ্যাক্সনের মাঝখানে)', W - 30, gy - gh * 1.9, { size: 12, color: COL.mute, align: 'right' });
  },
  info: (S) => `<span>মায়েলিন: <b>${S.myelin === 'on' ? 'আছে' : 'নেই'}</b></span><span>আনুমানিক গতি: <b>${S.myelin === 'on' ? '~৭০–১২০ মি/সে' : '~০.৫–২ মি/সে'}</b></span><span>পা থেকে মস্তিষ্কে (১.৫ মি): <b>${S.myelin === 'on' ? '~১৫–২০ মিলিসেকেন্ড' : '~১ সেকেন্ড'}</b></span>`
});

/* =========================================================
   8. MUSCLE
   ========================================================= */
BM.push({
  id: 'muscle', cat: 'cell', icon: '💪',
  title: 'পেশির সংকোচন: আণবিক দাঁড় টানা',
  tagline: 'অ্যাক্টিন আর মায়োসিন সুতা একে অপরের ওপর পিছলে পেশি ছোট হয় — প্রতিটি টানে খরচ হয় ATP।',
  uses: [['⬇️', 'ইনপুট: স্নায়ু সংকেত'], ['⬇️', 'ইনপুট: Ca²⁺ আয়ন ও ATP'], ['⬆️', 'আউটপুট: বল ও নড়াচড়া'], ['🔥', 'উপজাত: তাপ (শীতে কাঁপুনি দেহ গরম করে)'], ['❤️', 'হৃৎপেশি ও মসৃণ পেশিও একই নীতিতে'], ['🩺', 'পরীক্ষা: EMG, CK এনজাইম']],
  formula: 'ATP → ADP + Pi + শক্তি<br>সারকোমিয়ার দৈর্ঘ্য: ~২.৫ μm → ~১.৮ μm<span class="note">হাজার হাজার সারকোমিয়ার একসাথে একটু করে ছোট হলে পুরো পেশি দৃশ্যমানভাবে ছোট হয় — ক্ষুদ্র পরিবর্তনের যোগফল!</span>',
  fact: 'মানবদেহে ৬০০-রও বেশি পেশি। শুধু একটি কথা বলতেই ঠোঁট, জিহ্বা, চোয়াল ও গলার প্রায় ১০০টি পেশিকে নিখুঁত সময়ে সমন্বয় করতে হয়!',
  reflect: 'এক গ্লাস পানি তুলতে হাজার হাজার আণবিক “হাত” একসাথে টানে, ঠিক যতটুকু শক্তি লাগে ততটুকুই — বেশিও না, কমও না। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'পেশি → তন্তু → সারকোমিয়ার', text: 'পেশি অসংখ্য তন্তুর গুচ্ছ, প্রতিটি তন্তুতে শিকলের মতো সাজানো ক্ষুদ্র একক <b>সারকোমিয়ার</b>। নিচে একটি সারকোমিয়ার বড় করে দেখানো হয়েছে।', apply: (S) => { S.auto = 'on'; } },
    { title: 'দুই ধরনের সুতা', text: 'পাতলা <b>অ্যাক্টিন</b> (নীল) দুই প্রান্তের Z-রেখা থেকে আসে; মোটা <b>মায়োসিন</b> (গোলাপি) মাঝখানে, যার গায়ে অসংখ্য ছোট “মাথা”।' },
    { title: 'Ca²⁺ চাবি খোলে', text: 'স্নায়ু সংকেত এলে ক্যালসিয়াম আয়ন বের হয় এবং অ্যাক্টিনের ওপরের তালা খুলে দেয় — এবার মায়োসিনের মাথা ধরতে পারে।' },
    { title: 'দাঁড় টানা — ATP দিয়ে', text: 'মায়োসিনের মাথা অ্যাক্টিন ধরে, টানে, ছাড়ে — নৌকার দাঁড়ের মতো। প্রতি চক্রে একটি ATP খরচ। অ্যাক্টিন মাঝের দিকে পিছলে যায় → সারকোমিয়ার ছোট → হাত ওঠে!' },
    { title: 'ATP না থাকলে?', text: 'ATP ছাড়া মায়োসিন অ্যাক্টিন ছাড়তেই পারে না — পেশি শক্ত হয়ে আটকে যায়। তাই চলাচলের জন্য প্রতি মুহূর্তে নতুন ATP দরকার।', apply: (S) => { S.auto = 'on'; } }
  ],
  controls: [
    { type: 'select', key: 'auto', label: 'চালনা', options: [['on', '🔁 স্বয়ংক্রিয় ওঠানামা'], ['off', '🎚️ নিজে নিয়ন্ত্রণ']] },
    { type: 'range', key: 'c', label: 'সংকোচন (নিজে নিয়ন্ত্রণে)', min: 0, max: 1, step: 0.01 }
  ],
  init: () => ({ auto: 'on', c: 0, t: 0, atp: 0, cur: 0 }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H); S.t += dt;
    const target = S.auto === 'on' ? (1 - Math.cos(S.t * 1.2)) / 2 : S.c; const prev = S.cur; S.cur = lerp(S.cur, target, Math.min(1, dt * 4)); if (S.cur > prev + 0.002) S.atp += Math.round((S.cur - prev) * 400);
    if (S.auto === 'on') S.c = +S.cur.toFixed(2);
    // arm
    const sx = W * 0.2, sy = H * 0.12, ua = H * 0.26, ex = sx, ey = sy + ua, ang = lerp(0.1, 1.9, S.cur), fa = H * 0.24;
    const hx = ex + Math.sin(ang) * fa, hy = ey + Math.cos(ang) * fa * (S.cur > 0.5 ? -1 : 1) * 0 + Math.cos(ang) * fa;
    line(ctx, sx, sy, ex, ey, '#e2e8f0', 16); line(ctx, ex, ey, hx, hy, '#e2e8f0', 13);
    const bx = sx + 18, bulge = 10 + S.cur * 16; ctx.fillStyle = 'rgba(244,63,94,.85)'; ctx.beginPath(); ctx.ellipse(bx, (sy + ey) / 2 + 6, bulge, ua * 0.36, 0, 0, TAU); ctx.fill();
    label(ctx, 'বাইসেপস', bx + bulge + 30, (sy + ey) / 2, '#fda4af', 12);
    dot(ctx, hx, hy, 14, '#fbbf24', 1); label(ctx, '🥛', hx, hy + 5, '#fff', 14);
    // sarcomere
    const L = W * 0.55, cx = W * 0.66, cy = H * 0.62, half = lerp(L / 2, L * 0.36, S.cur), hgt = Math.min(H * 0.32, 160);
    [-1, 1].forEach((sd) => { const zx = cx + sd * half; line(ctx, zx, cy - hgt / 2, zx, cy + hgt / 2, '#e2e8f0', 4); text(ctx, 'Z', zx, cy - hgt / 2 - 8, { size: 14, weight: 700, align: 'center', color: COL.mute }); });
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const y = cy - hgt / 2 + ((r + 0.5) / rows) * hgt;
      if (r % 2 === 0) { [-1, 1].forEach((sd) => line(ctx, cx + sd * half, y, cx + sd * (half - L * 0.3), y, '#60a5fa', 4)); }
      else {
        const mw = L * 0.2; line(ctx, cx - mw, y, cx + mw, y, '#f472b6', 9);
        for (let k = -4; k <= 4; k++) { if (k === 0) continue; const hx2 = cx + (k / 4) * mw, ph = (S.t * 5 + k) % TAU, tilt = Math.sin(ph) * 0.6 * (S.cur > 0.02 && S.cur < 0.98 ? 1 : 0.15); const dir = Math.sign(k); line(ctx, hx2, y, hx2 + dir * Math.cos(tilt) * 9, y - 12 * Math.cos(tilt * 0.5), '#f9a8d4', 3); line(ctx, hx2, y, hx2 + dir * Math.cos(tilt) * 9, y + 12 * Math.cos(tilt * 0.5), '#f9a8d4', 3); }
      }
    }
    label(ctx, '— অ্যাক্টিন (পাতলা)', cx - L * 0.32, cy + hgt / 2 + 22, '#93c5fd', 12, 'left'); label(ctx, '— মায়োসিন (মোটা, মাথাসহ)', cx + 10, cy + hgt / 2 + 22, '#f9a8d4', 12, 'left');
    text(ctx, `সারকোমিয়ার: ${fmt(lerp(2.5, 1.8, S.cur), 2)} μm`, cx, cy - hgt / 2 - 30, { size: 15, weight: 700, align: 'center', color: '#fde68a' });
    if (S.cur > 0.05) for (let i = 0; i < 3; i++) text(ctx, 'Ca²⁺', cx + rnd(-L * 0.35, L * 0.35), cy + rnd(-hgt / 2, hgt / 2), { size: 10, color: '#67e8f9' });
    text(ctx, `⚡ খরচ হওয়া ATP: ${fmt(S.atp)}`, W - 20, 28, { size: 15, weight: 700, color: COL.lime, align: 'right' });
  },
  info: (S) => `<span>সংকোচন: <b>${fmt(S.cur * 100)}%</b></span><span>সারকোমিয়ার দৈর্ঘ্য: <b>${fmt(lerp(2.5, 1.8, S.cur), 2)} μm</b></span><span>অবস্থা: <b>${S.cur > 0.6 ? 'হাত উঠছে 💪' : 'বিশ্রামে 😌'}</b></span>`
});

/* =========================================================
   9. EYE — optics
   ========================================================= */
BM.push({
  id: 'eye', cat: 'organ', icon: '👁️',
  title: 'চোখ: জীবন্ত ক্যামেরা',
  tagline: 'কর্নিয়া ও লেন্স আলো বাঁকিয়ে রেটিনায় উল্টো ছবি ফেলে — মস্তিষ্ক সেটাকে সোজা করে দেখায়।',
  uses: [['⬇️', 'ইনপুট: বস্তু থেকে আসা আলো'], ['⬆️', 'আউটপুট: অপটিক স্নায়ু দিয়ে মস্তিষ্কে সংকেত'], ['🔭', 'রড কোষ: অল্প আলোয় সাদা-কালো'], ['🌈', 'কোন কোষ: রং দেখা (লাল, সবুজ, নীল)'], ['👓', 'চশমা: অবতল (মায়োপিয়া), উত্তল (হাইপারোপিয়া)'], ['🩺', 'পরীক্ষা: চোখের পাওয়ার, রেটিনা স্ক্যান (OCT)']],
  formula: '<sup>1</sup>⁄<sub>f</sub> = <sup>1</sup>⁄<sub>u</sub> + <sup>1</sup>⁄<sub>v</sub><br>পাওয়ার P = <sup>1</sup>⁄<sub>f (মিটার)</sub> ডায়প্টার<span class="note">u = বস্তুর দূরত্ব, v = লেন্স থেকে রেটিনা (~১৭ মিমি, স্থির)। কাছের জিনিস দেখতে লেন্স মোটা হয়ে f কমায় — একে বলে উপযোজন।</span>',
  fact: 'প্রতিটি চোখে প্রায় ১২ কোটি রড আর ৬০ লক্ষ কোন কোষ। চোখের মোট পাওয়ার প্রায় ৬০ ডায়প্টার — এর দুই-তৃতীয়াংশই আসে স্বচ্ছ কর্নিয়া থেকে!',
  reflect: 'কোনো অটোফোকাস ক্যামেরা এত দ্রুত, এত নিখুঁত নয় — পাতা থেকে চোখ তুলে আকাশ দেখলেই মুহূর্তে ফোকাস বদলে যায়। দৃষ্টিশক্তি হারানো মানুষকে জিজ্ঞেস করলে বোঝা যায় এ নিয়ামতের মূল্য। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'আলো ঢোকে, বেঁকে যায়', text: 'বস্তুর প্রতিটি বিন্দু থেকে আলো চোখে ঢোকে। স্বচ্ছ কর্নিয়া ও লেন্স আলোকে বাঁকিয়ে (প্রতিসরণ) এক বিন্দুতে মেলায়।', apply: (S) => { S.u = 60; S.type = 'normal'; S.glass = 'off'; } },
    { title: 'রেটিনায় উল্টো ছবি', text: 'রেটিনায় ছবিটা উল্টো ও ছোট পড়ে! রড ও কোন কোষ আলোকে বিদ্যুৎ সংকেতে বদলে অপটিক স্নায়ু দিয়ে মস্তিষ্কে পাঠায়, মস্তিষ্ক সোজা করে বোঝে।' },
    { title: 'কাছে দেখতে লেন্স মোটা হয়', text: 'বস্তু কাছে আনুন (স্লাইডার) — লেন্স মোটা হয়ে ফোকাস দূরত্ব কমায়, যাতে ছবি রেটিনাতেই থাকে। এটা লেন্সের সূত্র ১/f = ১/u + ১/v! তবে একটা সীমা আছে — ~২০ সেমির চেয়ে কাছে আনলে আর ফোকাস হয় না (বয়স বাড়লে এ দূরত্ব বাড়ে)।', apply: (S) => { S.u = 25; } },
    { title: 'মায়োপিয়া (দূরে ঝাপসা)', text: 'চোখের বল একটু লম্বা হলে দূরের ছবি রেটিনার সামনে পড়ে — দূরের জিনিস ঝাপসা। অবতল লেন্স আলো একটু ছড়িয়ে দিয়ে ঠিক করে। “চশমা” চালু করে দেখুন।', apply: (S) => { S.type = 'myopia'; S.u = 300; S.glass = 'off'; } },
    { title: 'চশমা দিয়ে সমাধান', text: 'সঠিক পাওয়ারের লেন্স যোগ করলে ছবি আবার রেটিনায় পড়ে। পদার্থবিজ্ঞান আর গণিত মিলে কোটি মানুষকে আবার স্পষ্ট দেখায়!', apply: (S) => { S.type = 'myopia'; S.u = 300; S.glass = 'on'; } }
  ],
  controls: [
    { type: 'range', key: 'u', label: 'বস্তুর দূরত্ব (সেমি)', min: 10, max: 300, step: 1 },
    { type: 'select', key: 'type', label: 'চোখের ধরন', options: [['normal', '✅ স্বাভাবিক'], ['myopia', '👓 মায়োপিয়া (ক্ষীণদৃষ্টি)'], ['hyper', '📖 হাইপারোপিয়া (দূরদৃষ্টি)']] },
    { type: 'select', key: 'glass', label: 'চশমা', options: [['off', 'নেই'], ['on', 'পরা আছে']] }
  ],
  init: () => ({ u: 60, type: 'normal', glass: 'off', lensF: 17 }),
  calc(S) {
    const v = S.type === 'myopia' ? 18.2 : S.type === 'hyper' ? 16 : 17; // lens → retina (mm)
    const fmin = S.type === 'hyper' ? 15.4 : 15.6, fmax = 17, u = S.u * 10;
    const g = S.glass === 'on' ? (S.type === 'myopia' ? 1 / 18.2 - 1 / 17 : S.type === 'hyper' ? 1 / 250 + 1 / 16 - 1 / 15.4 : 0) : 0; // glasses power (1/mm)
    const f = clamp(1 / (1 / u + 1 / v - g), fmin, fmax), img = 1 / (1 / f + g - 1 / u);
    return { v, f, img, P: 1000 * (1 / f + g), blur: Math.abs(img - v), g: g * 1000 };
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    const { v, f, img, P, blur } = this.calc(S);
    const ex = W * 0.62, ey = H * 0.5, R = Math.min(W * 0.17, H * 0.32), mmPx = (R * 1.7) / 24, lensX = ex - R * 0.55, retX = lensX + v * mmPx;
    const eg = ctx.createRadialGradient(ex, ey, 5, ex, ey, R * 1.2); eg.addColorStop(0, 'rgba(255,255,255,.06)'); eg.addColorStop(1, 'rgba(255,255,255,.14)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(lensX + (retX - lensX) / 2 + R * 0.12, ey, (retX - lensX) / 2 + R * 0.42, R, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(lensX + (retX - lensX) / 2 + R * 0.12, ey, (retX - lensX) / 2 + R * 0.42 - 4, R - 4, 0, -0.9, 0.9); ctx.stroke();
    label(ctx, 'রেটিনা', retX + R * 0.45, ey - R * 0.95, '#fda4af', 12);
    const th = lerp(R * 0.16, R * 0.34, clamp((17 - f) / 1.6, 0, 1));
    ctx.fillStyle = 'rgba(125,211,252,.55)'; ctx.beginPath(); ctx.ellipse(lensX, ey, th / 2, R * 0.42, 0, 0, TAU); ctx.fill(); label(ctx, 'লেন্স', lensX, ey + R * 0.6, '#7dd3fc', 12);
    ctx.strokeStyle = 'rgba(125,211,252,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lensX - R * 0.1, ey, R * 0.55, Math.PI * 0.72, Math.PI * 1.28); ctx.stroke(); label(ctx, 'কর্নিয়া', lensX - R * 0.75, ey - R * 0.55, '#7dd3fc', 12);
    line(ctx, retX + R * 0.4, ey, W - 10, ey + 10, '#fbbf24', 6); label(ctx, 'অপটিক স্নায়ু → মস্তিষ্ক', W - 80, ey + 34, '#fcd34d', 12);
    // object
    const objX = Math.max(20, lensX - Math.min(S.u, 300) * ((lensX - 40) / 300)), oh = R * 0.6;
    line(ctx, objX, ey, objX, ey - oh, '#a3e635', 5); ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.moveTo(objX - 10, ey - oh + 8); ctx.lineTo(objX, ey - oh - 8); ctx.lineTo(objX + 10, ey - oh + 8); ctx.fill();
    label(ctx, `বস্তু (${bn(S.u)} সেমি)`, objX, ey + 20, '#bef264', 12);
    if (S.glass === 'on') { const gx = lensX - R * 0.9; ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.beginPath(); if (S.type === 'myopia') { ctx.moveTo(gx - 6, ey - R * 0.6); ctx.quadraticCurveTo(gx + 4, ey, gx - 6, ey + R * 0.6); ctx.moveTo(gx + 6, ey - R * 0.6); ctx.quadraticCurveTo(gx - 4, ey, gx + 6, ey + R * 0.6); } else { ctx.ellipse(gx, ey, 6, R * 0.6, 0, 0, TAU); } ctx.stroke(); label(ctx, '👓', gx, ey - R * 0.7, '#fff', 16); }
    // rays from object tip
    const tipY = ey - oh, imgX = lensX + img * mmPx, mag = -img / (S.u * 10), imgY = ey - oh * mag * (S.u * 10 > 0 ? 1 : 1);
    const scale = mmPx * 10; const tipImgY = ey - (oh / scale) * mag * scale;
    [-0.35, 0, 0.35].forEach((k, i) => {
      const hy = ey + k * R * 0.8; ctx.strokeStyle = ['#fde047', '#fb923c', '#f472b6'][i]; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(objX, tipY); ctx.lineTo(lensX, hy);
      const dx = imgX - lensX, endX = retX + R * 0.2, t = (endX - lensX) / dx; ctx.lineTo(endX, lerp(hy, tipImgY, t)); ctx.stroke();
    });
    const sharp = blur < 0.25;
    ctx.save(); if (!sharp) { ctx.globalAlpha = 0.5; ctx.shadowColor = '#a3e635'; ctx.shadowBlur = clamp(blur * 25, 4, 30); }
    const ry = lerp(ey, tipImgY, v / img); line(ctx, retX, ey, retX, ry, '#a3e635', sharp ? 5 : 9); ctx.restore();
    text(ctx, sharp ? '✅ রেটিনায় স্পষ্ট (উল্টো) ছবি' : '⚠️ ছবি রেটিনায় পড়ছে না — ঝাপসা!', 16, 28, { size: 16, weight: 700, color: sharp ? COL.lime : '#fca5a5' });
    text(ctx, `চোখের লেন্স-পাওয়ার ≈ ${fmt(P, 1)} D`, 16, 52, { size: 13, color: COL.mute });
  },
  info(S) { const { blur, P, g } = this.calc(S); return `<span>বস্তুর দূরত্ব: <b>${bn(S.u)} সেমি</b></span><span>লেন্স-পাওয়ার: <b>${fmt(P, 1)} D</b></span>${g ? `<span>চশমার পাওয়ার: <b>${g > 0 ? '+' : '−'}${fmt(Math.abs(g), 2)} D</b></span>` : ''}<span>দেখা যাচ্ছে: <b>${blur < 0.25 ? 'স্পষ্ট ✅' : 'ঝাপসা 😵'}</b></span>`; }
});

/* =========================================================
   10. SKIN & HAIR GROWTH
   ========================================================= */
BM.push({
  id: 'skinhair', cat: 'grow', icon: '💇',
  title: 'ত্বক ও চুল: প্রতিদিন নিজেকে নতুন করা',
  tagline: 'ত্বকের নিচে কোষ জন্মায়, ওপরে উঠে ঝরে যায়; চুলের গোড়ায় কোষ বিভাজনে চুল প্রতিদিন একটু করে বাড়ে।',
  uses: [['⬇️', 'ইনপুট: রক্ত থেকে খাদ্য ও O₂ (আমিষ, বায়োটিন, আয়রন, জিংক)'], ['⬆️', 'আউটপুট: নতুন ত্বক-কোষ ও চুল'], ['🛡️', 'কাজ: জীবাণু ও পানি হারানো থেকে সুরক্ষা'], ['🌡️', 'কাজ: ঘামে তাপ নিয়ন্ত্রণ'], ['☀️', 'কাজ: রোদে ভিটামিন D তৈরি'], ['🖐️', 'কাজ: স্পর্শ, তাপ, ব্যথা অনুভব']],
  formula: 'চুলের দৈর্ঘ্য = হার × সময়<br>০.৩৫ মিমি/দিন × ৩০ দিন ≈ ১ সেমি/মাস<br>ত্বকের এপিডার্মিস নবায়ন ≈ ২৮–৪০ দিন<span class="note">প্রতিদিনের অতি ক্ষুদ্র পরিবর্তন জমে জমে বড় পরিবর্তন — এটাই রৈখিক বৃদ্ধি।</span>',
  fact: 'মাথায় প্রায় ১ লক্ষ চুল, যার ~৯০% যেকোনো সময় বৃদ্ধির (অ্যানাজেন) পর্যায়ে থাকে। দিনে ৫০–১০০টি চুল পড়া সম্পূর্ণ স্বাভাবিক — কারণ পাশেই নতুন চুল গজাচ্ছে!',
  reflect: 'কাটা জায়গা ভরে যায়, পুরোনো চামড়া ঝরে নতুন আসে, কাটা চুল আবার বাড়ে — দেহ প্রতিদিন নিজেকে মেরামত করছে, আমাদের কোনো নির্দেশ ছাড়াই। <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'ত্বকের তিন স্তর', text: 'ওপরে <b>এপিডার্মিস</b> (সুরক্ষা দেয়াল), মাঝে <b>ডার্মিস</b> (রক্তনালি, স্নায়ু, ঘাম গ্রন্থি, চুলের গোড়া), নিচে চর্বির স্তর (তাপ ধরে রাখে, ধাক্কা সামলায়)।', apply: (S) => { S.speed = 2; } },
    { title: 'গোড়ায় কোষের জন্ম', text: 'এপিডার্মিসের সবচেয়ে নিচের <b>বেসাল স্তরে</b> কোষ বিভাজিত হয় (ঝলমলে কোষ)। নতুন কোষ পুরোনোকে ওপরে ঠেলে দেয়।' },
    { title: 'ওপরে উঠে ঢাল হয়ে ঝরে যাওয়া', text: 'ওপরে উঠতে উঠতে কোষ কেরাটিন প্রোটিনে ভরে চ্যাপ্টা হয়ে মারা যায় — এই মৃত কোষের স্তরই জলরোধী ঢাল। শেষে ঝরে পড়ে। পুরো যাত্রায় প্রায় ৪ সপ্তাহ লাগে।', apply: (S) => { S.speed = 6; } },
    { title: 'চুল কীভাবে বাড়ে', text: 'চুলের গোড়ায় (বাল্ব) রক্তনালি খাদ্য দেয়, ম্যাট্রিক্স কোষ দ্রুত বিভাজিত হয়ে কেরাটিনের সুতা ওপরে ঠেলে দেয়। দিনে ~০.৩৫ মিমি — দিন গণনা দেখুন!', apply: (S) => { S.speed = 15; } },
    { title: 'চুলের জীবনচক্র', text: 'অ্যানাজেন (বৃদ্ধি, ২–৬ বছর) → ক্যাটাজেন (থামা, ~২ সপ্তাহ) → টেলোজেন (বিশ্রাম, ~৩ মাস) → পুরোনো চুল পড়ে, নতুন গজায়। প্রতিটি ফলিকল আলাদা সময়ে চলে, তাই একসাথে সব চুল পড়ে না।', apply: (S) => { S.speed = 200; } }
  ],
  controls: [{ type: 'range', key: 'speed', label: 'টাইম-ল্যাপ্স: প্রতি সেকেন্ডে কত দিন', min: 1, max: 300, step: 1 }],
  init() { const S = { speed: 4, day: 0, cells: [], hair: 0, cyc: 0 }; for (let i = 0; i < 70; i++) S.cells.push({ x: Math.random(), h: Math.random() * 28 }); return S; },
  draw(ctx, W, H, S, dt) {
    const dd = dt * S.speed; S.day += dd;
    const top = H * 0.24, epi = H * 0.2, der = H * 0.36, eT = top, eB = top + epi, dB = eB + der;
    ctx.fillStyle = '#0c1226'; ctx.fillRect(0, 0, W, top);
    const g1 = ctx.createLinearGradient(0, eT, 0, eB); g1.addColorStop(0, '#d6b48c'); g1.addColorStop(1, '#f4a4a4'); ctx.fillStyle = g1; ctx.fillRect(0, eT, W, epi);
    ctx.fillStyle = '#7f2d3b'; ctx.fillRect(0, eB, W, der); ctx.fillStyle = '#e7c98f'; ctx.fillRect(0, dB, W, H - dB);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(253,224,71,.35)'; ctx.beginPath(); ctx.arc(((i * 97) % W) + 10, dB + 20 + ((i * 53) % (H - dB - 30)), 14, 0, TAU); ctx.fill(); }
    label(ctx, 'এপিডার্মিস', W - 60, eT + 18, '#422006', 12); label(ctx, 'ডার্মিস', W - 50, eB + 18, '#fecdd3', 12); label(ctx, 'চর্বির স্তর', W - 55, dB + 18, '#713f12', 12);
    ctx.strokeStyle = 'rgba(239,68,68,.7)'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 0; x <= W; x += 8) { const y = eB + der * 0.65 + Math.sin(x * 0.03) * 10; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); label(ctx, 'রক্তনালি', 60, eB + der * 0.65 - 14, '#fecaca', 11);
    // epidermis cells (age 0..28 days)
    S.cells.forEach((c) => { c.h += dd; if (c.h > 30) { c.h = 0; c.x = Math.random(); } const y = eB - 6 - (c.h / 28) * (epi - 6), x = c.x * W * 0.62 + W * 0.02, flat = c.h / 28; ctx.fillStyle = c.h < 3 ? '#fb7185' : `hsl(${lerp(350, 35, flat)},${lerp(80, 40, flat)}%,${lerp(72, 70, flat)}%)`; ctx.beginPath(); ctx.ellipse(x, y - (c.h > 28 ? (c.h - 28) * 10 : 0), lerp(6, 11, flat), lerp(6, 2.2, flat), 0, 0, TAU); ctx.fill(); if (c.h < 1.5) { ctx.save(); ctx.globalAlpha = 0.6; dot(ctx, x, y, 3, '#fff', 2); ctx.restore(); } });
    text(ctx, '↑ কোষ ওপরে ওঠে', W * 0.66, eT + epi * 0.55, { size: 12, color: '#422006', weight: 700 }); text(ctx, '★ বেসাল স্তর', 10, eB - 4, { size: 11, color: '#881337', weight: 700 });
    // hair follicle
    const fx = W * 0.78, fb = eB + der * 0.8;
    const phaseDays = [1095, 14, 90]; const cyc = S.day % (phaseDays[0] + phaseDays[1] + phaseDays[2]);
    const phase = cyc < phaseDays[0] ? 0 : cyc < phaseDays[0] + phaseDays[1] ? 1 : 2;
    const len = phase === 0 ? cyc * 0.35 : phaseDays[0] * 0.35; // mm
    ctx.fillStyle = 'rgba(253,164,175,.35)'; rr(ctx, fx - 16, eT, 32, fb - eT + 14, 14); ctx.fill();
    ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(fx, fb, 18, 0, TAU); ctx.fill(); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(fx, fb + 6, 7, 0, TAU); ctx.fill();
    if (phase === 0) for (let i = 0; i < 4; i++) { const a = S.day * 3 + i * 1.6; dot(ctx, fx + Math.cos(a) * 10, fb - 4 + Math.sin(a) * 6, 2.5, '#fff', 2); }
    const visMax = top - 12, shaftTop = Math.max(8, eT - Math.min(visMax, (len / 400) * visMax * 4));
    line(ctx, fx, fb - 10, fx, shaftTop, '#1f2937', 5); line(ctx, fx + 1, fb - 10, fx + 1, shaftTop, '#4b5563', 1.5);
    label(ctx, 'চুলের ফলিকল', fx + 64, fb, '#fecdd3', 11); label(ctx, 'ঘাম গ্রন্থি', W * 0.68, eB + der * 0.45, '#bae6fd', 11);
    ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.62, eT); ctx.lineTo(W * 0.62, eB + der * 0.4); ctx.arc(W * 0.62, eB + der * 0.45, 8, -Math.PI / 2, Math.PI * 1.5); ctx.stroke();
    const ph = ['অ্যানাজেন (বৃদ্ধি) 🌱', 'ক্যাটাজেন (থামছে) ⏸', 'টেলোজেন (বিশ্রাম, পড়ে যাবে) 🍂'][phase];
    text(ctx, `📅 দিন: ${fmt(S.day)}   ·   💇 চুল বেড়েছে: ${len >= 10 ? fmt(len / 10, 1) + ' সেমি' : fmt(len, 1) + ' মিমি'}`, 14, 26, { size: 15, weight: 700, color: '#fde68a' });
    text(ctx, `চুলের পর্যায়: ${ph}`, 14, 48, { size: 13, color: COL.mute });
  },
  info: (S) => `<span>অতিক্রান্ত সময়: <b>${fmt(S.day)} দিন</b></span><span>ত্বক নবায়ন হয়েছে প্রায়: <b>${fmt(S.day / 28, 1)} বার</b></span><span>গতি: <b>সেকেন্ডে ${fmt(S.speed)} দিন</b></span>`
});

/* =========================================================
   11. X-RAY RADIOGRAPHY
   ========================================================= */
function capsule(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
const HAND = (() => {
  const fingers = [[-0.32, 0.05, -0.55, -0.35], [-0.16, -0.1, -0.2, -0.78], [0, -0.12, 0.0, -0.85], [0.16, -0.1, 0.2, -0.78], [0.3, -0.02, 0.38, -0.6]];
  return { fingers };
})();
BM.push({
  id: 'xray', cat: 'scan', icon: '🩻',
  title: 'X-ray রেডিওগ্রাফি: হাড় সাদা কেন?',
  tagline: 'অদৃশ্য X-রশ্মি দেহ ভেদ করে যায়; হাড় বেশি শোষণ করে বলে ছবিতে সাদা, নরম টিস্যু ধূসর।',
  uses: [['⬇️', 'ইনপুট: X-রশ্মির ফোটন (টিউব থেকে)'], ['⬆️', 'আউটপুট: ডিটেক্টরে ছায়াচিত্র'], ['🦴', 'ভাঙা হাড় নির্ণয়'], ['🫁', 'বুকের X-ray: নিউমোনিয়া, যক্ষ্মা'], ['🦷', 'দাঁতের X-ray'], ['🛄', 'বিমানবন্দরের ব্যাগ স্ক্যানার']],
  formula: 'I = I₀ · e<sup>−μx</sup><span class="note">I₀ = ঢোকা রশ্মি, x = পুরুত্ব, μ = শোষণ সহগ। হাড়ে ক্যালসিয়াম থাকায় μ অনেক বেশি → কম রশ্মি পার হয় → ছবিতে সাদা। এটা সূচকীয় ক্ষয় — ব্যাংকের চক্রবৃদ্ধির উল্টো!</span>',
  fact: '১৮৯৫ সালে উইলহেলম রন্টগেন X-রশ্মি আবিষ্কার করেন, আর প্রথম বিখ্যাত X-ray ছবিটি ছিল তাঁর স্ত্রীর হাতের — আংটিসহ! ১৯০১ সালে তিনি পদার্থবিজ্ঞানে প্রথম নোবেল পুরস্কার পান।',
  reflect: 'বাইরে থেকে দেখা যায় না, অথচ ভেতরে নিখুঁত মাপে সাজানো ২৭টি হাড় শুধু একটি হাতেই — যা দিয়ে লিখি, খাই, দোয়া করি। <b>আলহামদুলিল্লাহ।</b>',
  hint: 'kVp ও আংটি বদলে ছবির পার্থক্য দেখুন',
  steps: [
    { title: 'X-রশ্মি — অদৃশ্য আলো', text: 'X-রশ্মি আলোরই মতো তড়িৎচুম্বকীয় তরঙ্গ, কিন্তু শক্তি এত বেশি যে নরম টিস্যু ভেদ করে চলে যায়। বাম পাশে ফোটন কণাগুলো দেখুন।', apply: (S) => { S.kvp = 55; S.ring = 'off'; S.exp = 0; } },
    { title: 'কে কতটা আটকায়?', text: 'বাতাস প্রায় কিছুই আটকায় না (কালো), চর্বি-পেশি কিছুটা (ধূসর), হাড় অনেক (সাদা), ধাতু প্রায় সবটা (একদম সাদা)।' },
    { title: 'সূচকীয় ক্ষয়ের সূত্র', text: 'প্রতিটি পুরুত্বে একই অনুপাতে রশ্মি কমে: I = I₀e^(−μx)। তাই পুরু হাড় আরও সাদা দেখায়।' },
    { title: 'ভোল্টেজ (kVp) বদলালে?', text: 'বেশি kVp = বেশি শক্তির রশ্মি → হাড়ও বেশি পার হয় → কনট্রাস্ট কমে। বুকের X-ray-তে বেশি, হাত-পায়ে কম kVp ব্যবহার হয়।', apply: (S) => { S.kvp = 110; S.exp = 0; } },
    { title: 'ধাতব আংটি', text: 'ধাতুর μ অনেক বেশি — তাই আংটি একদম সাদা। রন্টগেনের স্ত্রীর বিখ্যাত ছবির মতো! (এজন্য X-ray-র আগে গয়না খুলতে বলা হয়।)', apply: (S) => { S.kvp = 55; S.ring = 'on'; S.exp = 0; } }
  ],
  controls: [
    { type: 'range', key: 'kvp', label: 'টিউব ভোল্টেজ (kVp)', min: 40, max: 120, step: 5 },
    { type: 'select', key: 'ring', label: 'আংটি', options: [['off', 'নেই'], ['on', '💍 আছে']] }
  ],
  init: () => ({ kvp: 55, ring: 'off', exp: 0, img: null, key: '', ph: [] }),
  onChange: (S) => { S.exp = 0; },
  build(S) {
    const w = 140, h = 170, out = new Float32Array(w * h); const mb = (70 / S.kvp) ** 2.2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i / w) * 2 - 1, y = (j / h) * 2.2 - 1.2; let soft = 0, bone = 0, metal = 0;
      HAND.fingers.forEach(([ax, ay, bx, by], fi) => { const d = capsule(x, y, ax, ay, bx, by); if (d < 0.085) soft += 2 * Math.sqrt(0.085 ** 2 - d * d); const segs = fi === 0 ? 2 : 3; for (let k = 0; k < segs; k++) { const t0 = k / segs + 0.04, t1 = (k + 1) / segs - 0.04; const d2 = capsule(x, y, lerp(ax, bx, t0), lerp(ay, by, t0), lerp(ax, bx, t1), lerp(ay, by, t1)); if (d2 < 0.04) bone += 2 * Math.sqrt(0.04 ** 2 - d2 * d2); } });
      const dp = capsule(x, y, 0, 0.15, 0, 0.45); if (dp < 0.36) soft += 2 * Math.sqrt(0.36 ** 2 - dp * dp) * 0.55;
      [-0.24, -0.08, 0.08, 0.24].forEach((mx, k) => { const d = capsule(x, y, mx * 0.8, 0.55, mx, 0.02); if (d < 0.04) bone += 2 * Math.sqrt(0.04 ** 2 - d * d); });
      const dt2 = capsule(x, y, -0.22, 0.95, -0.22, 0.65), dt3 = capsule(x, y, 0.15, 0.95, 0.15, 0.65); if (dt2 < 0.07) bone += 2 * Math.sqrt(0.07 ** 2 - dt2 * dt2); if (dt3 < 0.06) bone += 2 * Math.sqrt(0.06 ** 2 - dt3 * dt3);
      const dw = capsule(x, y, -0.3, 0.75, 0.3, 0.75); if (dw < 0.32 && y > 0.4) soft += 2 * Math.sqrt(0.32 ** 2 - dw * dw) * 0.5;
      if (S.ring === 'on') { const d = Math.abs(Math.hypot(x + 0.17, y + 0.32) - 0.0); if (Math.abs(y + 0.32) < 0.025 && Math.abs(x + 0.175) < 0.1) metal = 1; }
      const att = soft * 3.2 * (70 / S.kvp) + bone * 18 * mb + metal * 40;
      out[j * w + i] = 1 - Math.exp(-att);
    }
    S.img = { w, h, d: out }; S.key = S.kvp + S.ring;
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    if (S.key !== S.kvp + S.ring) this.build(S);
    S.exp = Math.min(1, S.exp + dt * 0.45);
    const wide = W > 600, pw = wide ? Math.min(W * 0.42, (H - 40) * 0.82) : Math.min(W - 40, (H - 40) * 0.82), ph = pw * (S.img.h / S.img.w);
    const px = wide ? W - pw - 24 : (W - pw) / 2, py = (H - ph) / 2;
    if (wide) {
      const tx = 40, ty = H / 2; rr(ctx, tx - 20, ty - 30, 60, 60, 10); ctx.fillStyle = '#475569'; ctx.fill(); label(ctx, 'X-ray টিউব', tx + 10, ty + 50, COL.mute, 12);
      if (Math.random() < 0.9) S.ph.push({ x: tx + 40, y: ty + rnd(-20, 20), vy: rnd(-1, 1) * 60, alive: true });
      const tis = [[W * 0.24, '#f9a8d4', 'নরম টিস্যু', 0.12], [W * 0.31, '#f1f5f9', 'হাড়', 0.55 * (70 / S.kvp) ** 1.6], [W * 0.38, '#f9a8d4', 'নরম টিস্যু', 0.12]];
      tis.forEach(([x, c, n]) => { rr(ctx, x - 14, ty - 90, 28, 180, 8); ctx.fillStyle = c; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; label(ctx, n, x, ty + 110, c, 11); });
      if (S.ring === 'on') { rr(ctx, W * 0.31 - 18, ty - 10, 36, 20, 4); ctx.fillStyle = '#fbbf24'; ctx.fill(); }
      S.ph = S.ph.filter((p) => { p.x += 300 * dt; p.y += p.vy * dt; tis.forEach(([x, , , pr]) => { if (p.alive && Math.abs(p.x - x) < 6 && Math.random() < pr) p.alive = false; }); if (S.ring === 'on' && Math.abs(p.x - W * 0.31) < 6 && Math.abs(p.y - ty) < 10) p.alive = false; if (p.alive) dot(ctx, p.x, p.y, 2.5, '#a5f3fc', 2); return p.alive && p.x < px; });
    }
    const off = document.createElement('canvas'); off.width = S.img.w; off.height = S.img.h; const oc = off.getContext('2d'), id = oc.createImageData(S.img.w, S.img.h);
    for (let i = 0; i < S.img.d.length; i++) { const v = clamp(S.img.d[i] * S.exp + (Math.random() - 0.5) * 0.12 * (1 - S.exp * 0.7), 0, 1) * 255; id.data[i * 4] = v * 0.92; id.data[i * 4 + 1] = v * 0.97; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    oc.putImageData(id, 0, 0); ctx.imageSmoothingEnabled = true; rr(ctx, px - 6, py - 6, pw + 12, ph + 12, 10); ctx.fillStyle = '#334155'; ctx.fill(); ctx.drawImage(off, px, py, pw, ph);
    label(ctx, S.exp < 1 ? `এক্সপোজার… ${fmt(S.exp * 100)}%` : 'ডিটেক্টর / ফিল্ম', px + pw / 2, py - 14, COL.mute, 12);
  },
  info: (S) => `<span>ভোল্টেজ: <b>${bn(S.kvp)} kVp</b></span><span>কনট্রাস্ট: <b>${S.kvp < 70 ? 'বেশি (হাড় স্পষ্ট)' : S.kvp < 95 ? 'মাঝারি' : 'কম (বুকের ছবির জন্য)'}</b></span><span>একটি বুকের X-ray-তে বিকিরণ: <b>খুব কম</b> (প্রাকৃতিক পরিবেশের কয়েক দিনের সমান)</span>`
});

/* =========================================================
   12. CT SCAN — back-projection
   ========================================================= */
const CTN = 72, CTA = 90;
function ctPhantom(x, y) {
  let v = 0; const e = (cx, cy, a, b, ang, val) => { const c = Math.cos(ang), s = Math.sin(ang), dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / a, w2 = (-dx * s + dy * c) / b; if (u * u + w2 * w2 <= 1) v += val; };
  e(0, 0, 0.72, 0.9, 0, 1); e(0, 0, 0.66, 0.84, 0, -0.75); e(-0.18, -0.05, 0.1, 0.26, 0.3, -0.18); e(0.18, -0.05, 0.1, 0.26, -0.3, -0.18); e(0.22, 0.4, 0.07, 0.07, 0, 0.35); e(0, -0.55, 0.14, 0.08, 0, 0.12);
  return v;
}
BM.push({
  id: 'ct', cat: 'scan', icon: '🌀',
  title: 'CT স্ক্যান: ঘুরে ঘুরে তোলা ছবি থেকে ভেতরের টুকরো',
  tagline: 'শত শত কোণ থেকে X-ray নিয়ে গণিত (র‍্যাডন ট্রান্সফর্ম) দিয়ে দেহের ভেতরের একটি “স্লাইস” পুনর্গঠন।',
  uses: [['⬇️', 'ইনপুট: শত শত কোণ থেকে X-ray মাপ'], ['🧮', 'প্রক্রিয়া: ফিল্টার + ব্যাক-প্রজেকশন'], ['⬆️', 'আউটপুট: দেহের স্লাইস ছবি (3D-ও)'], ['🧠', 'মাথায় আঘাত, স্ট্রোক নির্ণয়'], ['🫁', 'ফুসফুস, পেট, ক্যান্সার খোঁজা'], ['🦴', 'জটিল হাড় ভাঙা']],
  formula: 'p(θ, s) = ∬ f(x,y) δ(x cosθ + y sinθ − s) dx dy<span class="note">প্রতিটি কোণ θ-তে একটি “ছায়া-প্রোফাইল” p পাওয়া যায় (মাঝের সাইনোগ্রাম)। সব প্রোফাইল উল্টো দিকে ছড়িয়ে যোগ করলে (ব্যাক-প্রজেকশন) মূল ছবি f(x,y) ফিরে আসে। ফিল্টার (র‍্যাম্প) না দিলে ছবি ঝাপসা হয়।</span>',
  fact: 'গণিতবিদ জোহান র‍্যাডন ১৯১৭ সালে এই সূত্র বের করেন — কোনো যন্ত্রের কথা না ভেবেই! প্রায় ৫০ বছর পর হাউন্সফিল্ড ও কোরম্যাক এটা দিয়ে CT বানিয়ে ১৯৭৯ সালে নোবেল পান। খাঁটি গণিত একদিন কোটি প্রাণ বাঁচায়!',
  reflect: 'যে মাথার খুলি এত শক্ত করে মস্তিষ্ককে ঘিরে রেখেছে, তার ভেতরটাও এখন দেখা যায় — মানুষকে জ্ঞান দেওয়া হয়েছে বলেই। জ্ঞানও এক বিরাট নিয়ামত। <b>আলহামদুলিল্লাহ।</b>',
  steps: [
    { title: 'ঘুরন্ত X-ray', text: 'রোগীর চারপাশে X-ray টিউব আর তার উল্টো দিকে ডিটেক্টর একসাথে ঘোরে। প্রতিটি কোণে একটি ছায়া-প্রোফাইল মাপা হয়।', apply: (S) => { S.filt = 'on'; S.k = 0; S.rec.fill(0); } },
    { title: 'সাইনোগ্রাম', text: 'সব কোণের প্রোফাইল পাশাপাশি সাজালে মাঝের ছবি — <b>সাইনোগ্রাম</b>। প্রতিটি ছোট বস্তু এতে একটি sine তরঙ্গের মতো আঁকাবাঁকা রেখা আঁকে — নামটা এজন্যই!' },
    { title: 'ব্যাক-প্রজেকশন', text: 'প্রতিটি প্রোফাইলকে যে দিক থেকে এসেছিল সেদিকে ছড়িয়ে দিয়ে যোগ করি। কোণ যত বাড়ে, ডান পাশে মাথার খুলি, মস্তিষ্ক, ভেন্ট্রিকল আর একটি ছোট ক্ষত (উজ্জ্বল বিন্দু) ফুটে ওঠে।' },
    { title: 'ফিল্টার ছাড়া ঝাপসা!', text: 'শুধু যোগ করলে ছবি ঝাপসা হয়। “র‍্যাম্প ফিল্টার” (ফুরিয়ার গণিত!) প্রান্তগুলো ধারালো করে। ফিল্টার বন্ধ করে পার্থক্য দেখুন।', apply: (S) => { S.filt = 'off'; S.k = 0; S.rec.fill(0); } },
    { title: 'স্লাইসের পর স্লাইস → 3D', text: 'রোগীকে একটু একটু সরিয়ে শত শত স্লাইস তুললে কম্পিউটার পুরো দেহের 3D ছবি বানাতে পারে।', apply: (S) => { S.filt = 'on'; S.k = 0; S.rec.fill(0); } }
  ],
  controls: [
    { type: 'select', key: 'filt', label: 'র‍্যাম্প ফিল্টার', options: [['on', '✅ চালু (স্পষ্ট)'], ['off', '❌ বন্ধ (ঝাপসা)']] },
    { type: 'range', key: 'speed', label: 'স্ক্যানের গতি', min: 5, max: 60, step: 5 },
    { type: 'button', label: '🔄 আবার স্ক্যান', act: (S) => { S.k = 0; S.rec.fill(0); } }
  ],
  init() {
    const S = { filt: 'on', speed: 20, k: 0, acc: 0, rec: new Float32Array(CTN * CTN), ph: new Float32Array(CTN * CTN), sino: [], fsino: [] };
    for (let j = 0; j < CTN; j++) for (let i = 0; i < CTN; i++) S.ph[j * CTN + i] = ctPhantom((i / CTN) * 2 - 1, (j / CTN) * 2 - 1);
    const kern = []; for (let n = -CTN; n <= CTN; n++) kern.push(n === 0 ? 0.25 : n % 2 ? -1 / (Math.PI * Math.PI * n * n) : 0);
    for (let a = 0; a < CTA; a++) {
      const th = (a / CTA) * Math.PI, c = Math.cos(th), s = Math.sin(th), p = new Float32Array(CTN);
      for (let b = 0; b < CTN; b++) { const sv = (b / CTN) * 2 - 1 + 1 / CTN; let sum = 0; for (let t = 0; t < CTN; t++) { const tv = (t / CTN) * 2 - 1; sum += ctPhantom(sv * c - tv * s, sv * s + tv * c); } p[b] = sum * (2 / CTN); }
      const f = new Float32Array(CTN); for (let b = 0; b < CTN; b++) { let v = 0; for (let m = 0; m < CTN; m++) v += p[m] * kern[b - m + CTN]; f[b] = v; }
      S.sino.push(p); S.fsino.push(f);
    }
    return S;
  },
  onChange(S, key) { if (key === 'filt') { S.k = 0; S.rec.fill(0); } },
  img(ctx, arr, n, m, x, y, w, h, lo, hi, tint) {
    const off = document.createElement('canvas'); off.width = n; off.height = m; const oc = off.getContext('2d'), id = oc.createImageData(n, m);
    for (let i = 0; i < n * m; i++) { const v = clamp((arr[i] - lo) / (hi - lo || 1), 0, 1) * 255; id.data[i * 4] = v * tint[0]; id.data[i * 4 + 1] = v * tint[1]; id.data[i * 4 + 2] = v * tint[2]; id.data[i * 4 + 3] = 255; }
    oc.putImageData(id, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, x, y, w, h);
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.acc += dt * S.speed;
    while (S.acc >= 1 && S.k < CTA) {
      S.acc -= 1; const a = S.k, th = (a / CTA) * Math.PI, c = Math.cos(th), s = Math.sin(th), proj = S.filt === 'on' ? S.fsino[a] : S.sino[a];
      for (let j = 0; j < CTN; j++) for (let i = 0; i < CTN; i++) { const x = (i / CTN) * 2 - 1, y = (j / CTN) * 2 - 1, sv = x * c + y * s, b = Math.round(((sv + 1) / 2) * CTN - 0.5); if (b >= 0 && b < CTN) S.rec[j * CTN + i] += proj[b]; }
      S.k++;
    }
    if (S.k >= CTA) { S.hold = (S.hold || 0) + dt; if (S.hold > 4) { S.hold = 0; S.k = 0; S.rec.fill(0); } }
    const n3 = W > 620 ? 3 : 1, sz = Math.min((W - 40) / n3 - 20, H - 80), y0 = (H - sz) / 2 + 10;
    const xs = n3 === 3 ? [20, 20 + (W - 40) / 3 + 10, 20 + (2 * (W - 40)) / 3 + 20] : [0, 0, (W - sz) / 2];
    const th = (Math.min(S.k, CTA - 1) / CTA) * Math.PI;
    if (n3 === 3) {
      const cx = xs[0] + sz / 2, cy = y0 + sz / 2;
      this.img(ctx, S.ph, CTN, CTN, xs[0] + sz * 0.15, y0 + sz * 0.15, sz * 0.7, sz * 0.7, 0, 0.6, [0.9, 0.9, 1]);
      circle(ctx, cx, cy, sz * 0.48, 'rgba(34,211,238,.5)', 10);
      const sx = cx + Math.cos(th + Math.PI / 2) * sz * 0.48, sy = cy + Math.sin(th + Math.PI / 2) * sz * 0.48, dx = cx - Math.cos(th + Math.PI / 2) * sz * 0.48, dy = cy - Math.sin(th + Math.PI / 2) * sz * 0.48;
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#a5f3fc'; ctx.beginPath(); ctx.moveTo(sx, sy); const px = Math.cos(th) * sz * 0.4, py = Math.sin(th) * sz * 0.4; ctx.lineTo(dx + px, dy + py); ctx.lineTo(dx - px, dy - py); ctx.closePath(); ctx.fill(); ctx.restore();
      dot(ctx, sx, sy, 9, '#fbbf24', 2); line(ctx, dx + px, dy + py, dx - px, dy - py, '#22d3ee', 6);
      label(ctx, '① ঘুরন্ত স্ক্যানার', cx, y0 - 10, '#67e8f9');
      const sArr = new Float32Array(CTA * CTN); for (let a = 0; a < S.k; a++) for (let b = 0; b < CTN; b++) sArr[a * CTN + b] = S.sino[a][b];
      this.img(ctx, sArr, CTN, CTA, xs[1], y0, sz, sz, 0, 1.6, [1, 0.85, 0.5]);
      label(ctx, '② সাইনোগ্রাম (কোণ ↓)', xs[1] + sz / 2, y0 - 10, '#fcd34d');
    }
    let mx = 0.001; for (let i = 0; i < S.rec.length; i++) mx = Math.max(mx, S.rec[i]);
    this.img(ctx, S.rec, CTN, CTN, xs[2], y0, sz, sz, S.filt === 'on' ? mx * 0.05 : mx * 0.35, S.filt === 'on' ? mx * 0.55 : mx, [0.85, 0.95, 1]);
    label(ctx, `③ পুনর্গঠিত ছবি (${bn(S.k)}/${bn(CTA)} কোণ)`, xs[2] + sz / 2, y0 - 10, '#a5f3fc');
  },
  info: (S) => `<span>স্ক্যান করা কোণ: <b>${bn(S.k)} / ${bn(CTA)}</b> (০°–১৮০°)</span><span>ফিল্টার: <b>${S.filt === 'on' ? 'চালু' : 'বন্ধ'}</b></span><span>আধুনিক CT: <b>এক সেকেন্ডেরও কমে এক ঘূর্ণন</b></span>`
});

/* =========================================================
   13. MRI — proton spins
   ========================================================= */
BM.push({
  id: 'mri', cat: 'scan', icon: '🧲',
  title: 'MRI: দেহের পানির অণুকে চুম্বক দিয়ে “গান গাওয়ানো”',
  tagline: 'শক্তিশালী চুম্বক হাইড্রোজেন প্রোটনগুলোকে সারিবদ্ধ করে, রেডিও তরঙ্গ নাড়া দেয়, আর ফিরতি সংকেত থেকে ছবি তৈরি হয়।',
  uses: [['⬇️', 'ইনপুট: শক্তিশালী চুম্বকক্ষেত্র B₀'], ['⬇️', 'ইনপুট: রেডিও ফ্রিকোয়েন্সি (RF) পালস'], ['⬆️', 'আউটপুট: প্রোটনের ফিরতি রেডিও সংকেত'], ['🧠', 'মস্তিষ্ক, মেরুদণ্ড, স্নায়ু'], ['🦵', 'লিগামেন্ট, জয়েন্ট, পেশি'], ['✅', 'আয়নিত বিকিরণ নেই']],
  formula: 'f = γ · B₀<br>γ (হাইড্রোজেন) ≈ ৪২.৫৮ MHz/টেসলা<br>১.৫ T → ~৬৪ MHz · ৩ T → ~১২৮ MHz<span class="note">T1 = কত দ্রুত প্রোটন আবার চুম্বকের দিকে ফেরে; T2 = কত দ্রুত তাদের ঘূর্ণনের তাল হারিয়ে যায়। চর্বি ও পানির T1/T2 আলাদা — তাই ছবিতে আলাদা উজ্জ্বলতা।</span>',
  fact: '৩ টেসলার MRI চুম্বক পৃথিবীর চৌম্বকক্ষেত্রের প্রায় ৬০,০০০ গুণ শক্তিশালী! তাই MRI কক্ষে কোনো লোহার জিনিস নেওয়া একদম নিষেধ — উড়ে গিয়ে চুম্বকে লাগতে পারে।',
  reflect: 'আমাদের দেহের প্রায় ৬০% পানি, আর প্রতিটি পানির অণুর হাইড্রোজেন একটি ক্ষুদ্র চুম্বক। কোটি কোটি ক্ষুদ্র কম্পাস নিয়ে আমরা হাঁটছি — কী অপূর্ব সৃষ্টি! <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'প্রোটন = ক্ষুদ্র চুম্বক', text: 'দেহের পানির প্রতিটি হাইড্রোজেন নিউক্লিয়াস (প্রোটন) লাটিমের মতো ঘোরে এবং একটি ক্ষুদ্র চুম্বকের মতো আচরণ করে। সাধারণ অবস্থায় এরা এলোমেলো দিকে থাকে।', apply: (S) => { S.st = 'off'; } },
    { title: 'বিশাল চুম্বক চালু', text: 'MRI-এর চুম্বক (B₀) চালু হলে প্রোটনগুলো (মোট হিসেবে) চুম্বকের দিকে সারিবদ্ধ হয় এবং লাটিমের মতো দুলতে থাকে — নির্দিষ্ট ফ্রিকোয়েন্সিতে (লারমর)।', apply: (S) => { S.st = 'align'; } },
    { title: 'RF পালস — ধাক্কা', text: 'ঠিক লারমর ফ্রিকোয়েন্সির রেডিও তরঙ্গ পাঠালে প্রোটনগুলো একসাথে ৯০° হেলে পড়ে এবং তালে তালে ঘোরে — একটি শক্তিশালী ঘূর্ণায়মান চুম্বক তৈরি হয়।', apply: (S) => { S.st = 'rf'; S.tr = 0; } },
    { title: 'ফিরে আসা ও সংকেত', text: 'পালস থামলে প্রোটনগুলো ধীরে ধীরে আবার চুম্বকের দিকে ফেরে (T1) এবং তাল হারায় (T2)। এই সময় তারা যে রেডিও সংকেত দেয় (নিচের গ্রাফ), কয়েল তা ধরে।', apply: (S) => { S.st = 'rf'; S.tr = 0; } },
    { title: 'টিস্যুভেদে আলাদা — তাই ছবি!', text: 'চর্বি দ্রুত ফেরে, পানি ধীরে। টিস্যু বদলে সংকেতের পার্থক্য দেখুন। গ্রেডিয়েন্ট কয়েল জায়গাভেদে ফ্রিকোয়েন্সি একটু বদলে দেয় — ফুরিয়ার ট্রান্সফর্ম দিয়ে কোন সংকেত কোথা থেকে এল বের করা হয়!', apply: (S) => { S.tissue = 'fat'; S.st = 'rf'; S.tr = 0; } }
  ],
  controls: [
    { type: 'select', key: 'B', label: 'চুম্বকের শক্তি', options: [[0.5, '০.৫ টেসলা'], [1.5, '১.৫ টেসলা'], [3, '৩ টেসলা']] },
    { type: 'select', key: 'tissue', label: 'টিস্যু', options: [['water', '💧 পানি / CSF (ধীর)'], ['fat', '🧈 চর্বি (দ্রুত)'], ['brain', '🧠 মস্তিষ্ক (মাঝারি)']] },
    { type: 'button', label: '📡 RF পালস দিন', act: (S) => { S.st = 'rf'; S.tr = 0; } }
  ],
  init() { const S = { B: 1.5, tissue: 'water', st: 'align', tr: 0, t: 0, sig: [], spins: [] }; for (let i = 0; i < 48; i++) S.spins.push({ a: rnd(0, TAU), ph: rnd(0, TAU), d: rnd(0.85, 1.15) }); return S; },
  rel(S) { return { water: [3, 1.5], fat: [0.3, 0.08], brain: [1, 0.1] }[S.tissue]; },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H); S.t += dt; S.tr += dt;
    const [T1, T2] = this.rel(S), spd = S.B * 2.2;
    const gx = 30, gw = W > 640 ? W * 0.55 : W - 60, gh = H * 0.58, cols = 8, rows = 6, cw = gw / cols, chh = gh / rows;
    line(ctx, W > 640 ? gw + 70 : W - 20, gh + 20, W > 640 ? gw + 70 : W - 20, 40, S.st === 'off' ? '#334155' : '#ef4444', 6);
    text(ctx, S.st === 'off' ? 'B₀ বন্ধ' : `B₀ = ${fmt(S.B, 1)} T ↑`, W > 640 ? gw + 82 : W - 30, 34, { size: 14, weight: 700, color: S.st === 'off' ? COL.mute : '#fca5a5', align: W > 640 ? 'left' : 'right' });
    let mx = 0, my = 0;
    S.spins.forEach((p, i) => {
      const c = i % cols, r = (i / cols) | 0, x = gx + (c + 0.5) * cw, y = 30 + (r + 0.5) * chh, L = Math.min(cw, chh) * 0.38;
      let tilt, az;
      if (S.st === 'off') { p.a += dt * 0.3; tilt = 1.2 + Math.sin(p.ph + S.t * 0.4); az = p.a; }
      else if (S.st === 'align') { tilt = 0.25 + 0.1 * Math.sin(p.ph); az = p.ph + S.t * spd * p.d; }
      else { const ml = 1 - Math.exp(-S.tr / T1); tilt = lerp(Math.PI / 2, 0.25, ml); const dephase = Math.min(1, S.tr / (T2 * 3)); az = S.t * spd + p.ph * dephase * 3 * p.d + (1 - dephase) * 0; }
      const vx = Math.sin(tilt) * Math.cos(az), vz = Math.cos(tilt);
      mx += vx; my += Math.sin(tilt) * Math.sin(az);
      const ex = x + vx * L, ey = y - vz * L + Math.sin(tilt) * Math.sin(az) * L * 0.3;
      ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = '#a78bfa'; ctx.beginPath(); ctx.ellipse(x, y - Math.cos(tilt) * L, Math.sin(tilt) * L, Math.sin(tilt) * L * 0.3, 0, 0, TAU); ctx.stroke(); ctx.restore();
      arrow(ctx, x, y, ex, ey, hsl(260 + vz * 60, 90, 70), 2.2); dot(ctx, x, y, 3, '#fde68a', 1);
    });
    if (S.st === 'rf' && S.tr < 0.4) { ctx.save(); ctx.globalAlpha = 1 - S.tr / 0.4; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(gx + gw / 2, 30 + gh / 2, 40 + k * 40 + S.tr * 300, 0, TAU); ctx.stroke(); } ctx.restore(); text(ctx, '📡 RF পালস!', gx + gw / 2, 30 + gh / 2, { size: 20, weight: 800, align: 'center', color: '#67e8f9' }); }
    const sig = S.st === 'rf' ? Math.hypot(mx, my) / S.spins.length : 0;
    S.sig.unshift(Math.cos(S.t * spd * 6) * sig); const sw = W - 60; if (S.sig.length > sw / 2) S.sig.length = Math.floor(sw / 2);
    const sy = H - 50, sh = H * 0.13;
    line(ctx, 30, sy, W - 30, sy, COL.axis, 1); text(ctx, '📶 কয়েলে ধরা সংকেত (FID)', 30, sy - sh - 8, { size: 12, color: COL.mute });
    ctx.beginPath(); ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.8; S.sig.forEach((v, i) => { const X = W - 30 - i * 2, Y = sy - v * sh; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    if (S.st === 'rf' && S.tr > T1 * 4 + 1) { S.tr = 0; }
  },
  info: (S) => `<span>লারমর ফ্রিকোয়েন্সি: <b>${fmt(42.58 * S.B, 1)} MHz</b></span><span>টিস্যু: <b>${{ water: 'পানি', fat: 'চর্বি', brain: 'মস্তিষ্ক' }[S.tissue]}</b></span><span>অবস্থা: <b>${{ off: 'চুম্বক বন্ধ — এলোমেলো', align: 'সারিবদ্ধ ও দুলছে', rf: 'হেলে পড়ে ফিরছে — সংকেত!' }[S.st]}</b></span>`
});

/* =========================================================
   14. ULTRASOUND — echoes
   ========================================================= */
function usZ(x, y) { // x in [-1,1], y in [0,1] depth → acoustic "impedance-ish" value
  if (y < 0.05) return 1.6; if (y < 0.12) return 1.38; if (y < 0.2) return 1.7;
  const ut = Math.hypot(x / 0.85, (y - 0.6) / 0.42); if (ut > 1) return 1.62;
  const head = Math.hypot((x + 0.28) / 0.2, (y - 0.55) / 0.18), body = Math.hypot((x - 0.18) / 0.32, (y - 0.63) / 0.17);
  if (head < 0.82 && head > 0.68) return 2.4; if (head < 1) return 1.58; if (body < 1) return 1.62;
  if (Math.abs(y - 0.68) < 0.01 && x > 0 && x < 0.42) return 2.2; return 1.5;
}
BM.push({
  id: 'ultrasound', cat: 'scan', icon: '🤰',
  title: 'আল্ট্রাসনোগ্রাফি: প্রতিধ্বনি দিয়ে গর্ভের শিশু দেখা',
  tagline: 'কানে না-শোনা উচ্চ কম্পাঙ্কের শব্দ দেহে পাঠিয়ে ফিরতি প্রতিধ্বনির সময় মেপে ছবি তৈরি — ঠিক বাদুড়ের মতো!',
  uses: [['⬇️', 'ইনপুট: ২–১৮ MHz শব্দ পালস'], ['⬆️', 'আউটপুট: প্রতিধ্বনি → গভীরতা ও উজ্জ্বলতা'], ['🤰', 'গর্ভাবস্থায় শিশুর বৃদ্ধি পর্যবেক্ষণ'], ['🫀', 'ইকো-কার্ডিওগ্রাম (হৃৎপিণ্ড)'], ['🫘', 'কিডনি, লিভার, পিত্তথলির পাথর'], ['✅', 'বিকিরণ নেই — নিরাপদ']],
  formula: 'গভীরতা d = <sup>c × t</sup>⁄<sub>২</sub><br>c (নরম টিস্যু) ≈ ১৫৪০ মি/সে<span class="note">শব্দ যায় আবার ফেরে, তাই ২ দিয়ে ভাগ। দুই টিস্যুর সীমানায় “অ্যাকুস্টিক ইম্পিড্যান্স”-এর পার্থক্য যত বেশি, প্রতিধ্বনি তত জোরালো (উজ্জ্বল)।</span>',
  fact: 'মাত্র ১০ সেমি গভীর থেকে প্রতিধ্বনি ফিরতে লাগে ~০.১৩ মিলিসেকেন্ড! মেশিন প্রতি সেকেন্ডে হাজার হাজার পালস পাঠায়, তাই চলমান শিশুর নড়াচড়া ও হৃৎস্পন্দন সরাসরি দেখা যায়।',
  reflect: 'মায়ের গর্ভের তিন অন্ধকারের ভেতরে একটি ক্ষুদ্র প্রাণ ধাপে ধাপে গড়ে ওঠে — হাড়, হৃৎপিণ্ড, চোখ — কারো হাত ছোঁয়া ছাড়াই। আল্ট্রাসাউন্ড শুধু আমাদের সেই দৃশ্যের এক ঝলক দেখায়। <b>সুবহানাল্লাহ।</b>',
  steps: [
    { title: 'প্রোব থেকে শব্দ পালস', text: 'প্রোবের ভেতরে পিজোইলেকট্রিক ক্রিস্টাল বিদ্যুৎ পেলে কাঁপে এবং অতি উচ্চ কম্পাঙ্কের শব্দ (আল্ট্রাসাউন্ড) তৈরি করে — মানুষের শোনার সীমা ২০ kHz-এর অনেক ওপরে।', apply: (S) => { S.k = 0; S.img.fill(0); } },
    { title: 'সীমানায় প্রতিধ্বনি', text: 'শব্দ যেখানে এক টিস্যু থেকে আরেক টিস্যুতে যায় (চামড়া → চর্বি → পেশি → জরায়ু → তরল → শিশুর হাড়), সেখানে একটু করে প্রতিফলিত হয়। ডান পাশের A-mode গ্রাফে প্রতিধ্বনির স্পাইক দেখুন।' },
    { title: 'সময় থেকে গভীরতা', text: 'প্রতিধ্বনি ফিরতে কত সময় লাগল তা মেপে d = c·t/২ সূত্রে গভীরতা বের হয়। যত জোরালো প্রতিধ্বনি, তত উজ্জ্বল বিন্দু।' },
    { title: 'লাইনের পর লাইন → ছবি (B-mode)', text: 'প্রোব পাশাপাশি শত শত লাইনে পালস পাঠায়। সব লাইন সাজালে তৈরি হয় ছবি — দেখুন গর্ভের তরলের (কালো) ভেতরে শিশুর মাথা ও দেহ ফুটে উঠছে!' },
    { title: 'পানি কালো, হাড় সাদা', text: 'তরল প্রায় কোনো প্রতিধ্বনি দেয় না বলে কালো; হাড় অনেক প্রতিফলিত করে বলে উজ্জ্বল সাদা। তাই স্ক্যানের আগে প্রস্রাবের থলি ভরা রাখতে বলা হয় — তরল জানালার মতো কাজ করে।' }
  ],
  controls: [{ type: 'range', key: 'speed', label: 'স্ক্যানের গতি', min: 10, max: 120, step: 5 }, { type: 'button', label: '🔄 আবার স্ক্যান', act: (S) => { S.k = 0; S.img.fill(0); } }],
  init: () => ({ speed: 40, k: 0, acc: 0, img: new Float32Array(120 * 100), pulse: 0 }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    const NX = 120, NY = 100; S.acc += dt * S.speed; S.pulse += dt * 3;
    while (S.acc >= 1 && S.k < NX) { S.acc -= 1; const x = (S.k / NX) * 2 - 1; let prev = usZ(x, 0); for (let j = 0; j < NY; j++) { const y = j / NY, z = usZ(x, y); S.img[j * NX + S.k] = clamp(Math.abs(z - prev) * 3.5 + Math.random() * 0.12 * (z > 1.55 ? 1 : 0.25), 0, 1); prev = z; } S.k++; }
    if (S.k >= NX) { S.hold = (S.hold || 0) + dt; if (S.hold > 5) { S.hold = 0; S.k = 0; S.img.fill(0); } }
    const wide = W > 620, iw = wide ? W * 0.6 : W - 40, ih = Math.min(H - 70, iw * 0.75), ix = 20, iy = 50;
    const off = document.createElement('canvas'); off.width = NX; off.height = NY; const oc = off.getContext('2d'), id = oc.createImageData(NX, NY);
    for (let i = 0; i < NX * NY; i++) { const v = S.img[i] * 255; id.data[i * 4] = v * 0.95; id.data[i * 4 + 1] = v * 0.92; id.data[i * 4 + 2] = v * 0.8; id.data[i * 4 + 3] = 255; }
    oc.putImageData(id, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(ix + iw * 0.3, iy); ctx.lineTo(ix + iw * 0.7, iy); ctx.lineTo(ix + iw, iy + ih); ctx.lineTo(ix, iy + ih); ctx.closePath(); ctx.fillStyle = '#000'; ctx.fill(); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.drawImage(off, ix, iy, iw, ih); ctx.restore();
    rr(ctx, ix + iw * 0.28, iy - 34, iw * 0.44, 30, 10); ctx.fillStyle = '#cbd5e1'; ctx.fill(); label(ctx, 'প্রোব', ix + iw / 2, iy - 14, '#0f172a', 13);
    const lx = ix + (S.k / NX) * iw, topX = ix + iw * 0.3 + (S.k / NX) * iw * 0.4;
    if (S.k < NX) { line(ctx, topX, iy, lx, iy + ih, 'rgba(34,211,238,.7)', 2); const pr = (S.pulse % 1); dot(ctx, lerp(topX, lx, pr), iy + pr * ih, 5, '#67e8f9', 3); }
    for (let k = 0; k <= 4; k++) text(ctx, `${bn(k * 4)} সেমি`, ix + iw + 4, iy + (k / 4) * ih + 4, { size: 10, color: COL.mute });
    if (wide) {
      const ax = W * 0.68, aw = W - ax - 20; text(ctx, 'A-mode: একটি লাইনের প্রতিধ্বনি', ax, iy - 10, { size: 12, color: COL.mute });
      line(ctx, ax, iy, ax, iy + ih, COL.axis, 1);
      const col = Math.max(0, Math.min(NX - 1, S.k - 1)); ctx.beginPath(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.8;
      for (let j = 0; j < NY; j++) { const v = S.img[j * NX + col], X = ax + v * aw, Y = iy + (j / NY) * ih; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      text(ctx, 'গভীরতা ↓  ·  প্রতিধ্বনির শক্তি →', ax, iy + ih + 18, { size: 11, color: COL.mute });
    }
  },
  info: (S) => `<span>স্ক্যান লাইন: <b>${bn(S.k)} / ১২০</b></span><span>১৬ সেমি গভীর থেকে প্রতিধ্বনি: <b>~${fmt((0.32 / 1540) * 1e6)} μs</b></span><span>শব্দের গতি (টিস্যু): <b>১৫৪০ মি/সে</b></span>`
});

/* ---------------- page data ---------------- */
window.MV = {
  MODULES: BM, CATS: BCATS, bn, fmt, BRAND: 'দেহবিশ্ব',
  LABELS: { formula: '🧪 মূল প্রক্রিয়া / সূত্র', uses: '🔄 ইনপুট → আউটপুট ও ব্যবহার', fact: '🤯 বিস্ময়কর তথ্য', reflect: '🤲 ভাবুন ও শুকরিয়া করুন' },
  FACT_MS: 9000,
  BG: ['O₂', 'CO₂', 'ATP', 'DNA', 'H₂O', 'Na⁺', 'K⁺', 'Ca²⁺', '♥', 'C₆H₁₂O₆', 'Fe', 'μm', 'e⁻μx', 'γB₀', 'Hb', '+'],
  FACTS: [
    '<span class="ayah">وَفِىٓ أَنفُسِكُمْ ۚ أَفَلَا تُبْصِرُونَ</span>“আর তোমাদের নিজেদের মধ্যেও (নিদর্শন রয়েছে), তবুও কি তোমরা দেখবে না?” — সূরা আয-যারিয়াত ৫১:২১',
    '<span class="ayah">لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ فِىٓ أَحْسَنِ تَقْوِيمٍ</span>“নিশ্চয়ই আমি মানুষকে সৃষ্টি করেছি সর্বোত্তম গঠনে।” — সূরা আত-তীন ৯৫:৪',
    '<span class="ayah">فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ</span>“অতএব তোমরা তোমাদের রবের কোন কোন নিয়ামতকে অস্বীকার করবে?” — সূরা আর-রাহমান ৫৫:১৩'
  ],
  TICK: [['❤️ ~১ লক্ষ', 'বার হৃৎস্পন্দন প্রতিদিন'], ['🫁 ~২০ হাজার', 'বার শ্বাস প্রতিদিন'], ['🩸 ~২০ লক্ষ', 'নতুন লোহিত কণিকা প্রতি সেকেন্ডে'], ['🫘 ~১৮০ লিটার', 'রক্তরস ছাঁকে কিডনি প্রতিদিন'], ['🧠 ~৮,৬০০ কোটি', 'নিউরন মস্তিষ্কে'], ['💇 ~০.৩৫ মিমি', 'চুল বাড়ে প্রতিদিন'], ['🫁 ~৪৮ কোটি', 'অ্যালভিওলাই ফুসফুসে'], ['👁️ ~১২ কোটি', 'রড কোষ প্রতিটি চোখে'], ['⚡ ~৩০–৩২', 'ATP প্রতি গ্লুকোজ থেকে'], ['💪 ৬০০+', 'পেশি দেহে']]
};
