/* =========================================================
   MathVerse · গণিতবিশ্ব — interactive lab modules
   Each module: { id, cat, icon, title, tagline, uses, formula, fact,
                  steps[{title,text,apply?}], controls[], hint,
                  init(), draw(ctx,W,H,S,dt), info(S), onChange?(S,key),
                  pointer?(type,x,y,S,W,H), stop?(S) }
   ========================================================= */
'use strict';

/* ---------------- helpers ---------------- */
const TAU = Math.PI * 2;
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (x) => String(x).replace(/[0-9]/g, (d) => BN[d]);
const fmt = (n, d = 0) => bn(Number(n).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d }));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const COL = {
  violet: '#8b5cf6', pink: '#ec4899', cyan: '#22d3ee', amber: '#fbbf24', lime: '#a3e635',
  orange: '#fb923c', red: '#f87171', blue: '#60a5fa', green: '#34d399',
  text: '#e8ecf8', mute: '#94a3b8', grid: 'rgba(148,163,184,.08)', axis: 'rgba(148,163,184,.35)'
};
const FONT = "'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
const hsl = (h, s = 90, l = 62, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

function grid(ctx, W, H, step = 40) {
  ctx.strokeStyle = COL.grid; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 0; x < W; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
  for (let y = 0; y < H; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
  ctx.stroke();
}
function text(ctx, s, x, y, o = {}) {
  const { size = 14, color = COL.text, align = 'left', weight = 500, base = 'alphabetic', font = FONT } = o;
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.fillText(s, x, y);
}
function arrow(ctx, x1, y1, x2, y2, color, w = 2.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return;
  const h = Math.min(11, len * 0.45);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45));
  ctx.lineTo(x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}
function dot(ctx, x, y, r, color, glow = 2.5) {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = r * glow; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function circle(ctx, x, y, r, stroke, w = 1.5, dash) {
  ctx.save(); ctx.strokeStyle = stroke; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.stroke(); ctx.restore();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 1.5, dash) {
  ctx.save(); ctx.strokeStyle = stroke; ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function poly(ctx, pts, stroke, w = 2) {
  if (pts.length < 2) return;
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function hgrad(ctx, x1, x2, a, b) { const g = ctx.createLinearGradient(x1, 0, x2, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
/* resample a closed polyline into n evenly spaced points */
function resample(pts, n) {
  const P = pts.concat([pts[0]]); const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = L[L.length - 1] || 1, out = []; let j = 1;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total;
    while (j < L.length - 1 && L[j] < d) j++;
    const seg = L[j] - L[j - 1] || 1, t = (d - L[j - 1]) / seg;
    out.push([lerp(P[j - 1][0], P[j][0], t), lerp(P[j - 1][1], P[j][1], t)]);
  }
  return out;
}

/* ---------------- categories ---------------- */
const CATS = {
  wave:    { name: 'তরঙ্গ ও সংকেত', c1: '#22d3ee', c2: '#8b5cf6' },
  physics: { name: 'পদার্থবিজ্ঞান', c1: '#fb923c', c2: '#ec4899' },
  machine: { name: 'যন্ত্র ও প্রকৌশল', c1: '#fbbf24', c2: '#f87171' },
  bank:    { name: 'ব্যাংকিং ও নিরাপত্তা', c1: '#34d399', c2: '#22d3ee' },
  cs:      { name: 'কম্পিউটার ও AI', c1: '#a78bfa', c2: '#ec4899' },
  nature:  { name: 'প্রকৃতি ও সম্ভাবনা', c1: '#a3e635', c2: '#fbbf24' }
};

const MODULES = [];

/* =========================================================
   1. FOURIER SERIES — circles make waves
   ========================================================= */
MODULES.push({
  id: 'fourier', cat: 'wave', icon: '🌀',
  title: 'ফুরিয়ার সিরিজ: বৃত্ত দিয়ে তরঙ্গ তৈরি',
  tagline: 'যেকোনো জটিল তরঙ্গ আসলে অনেকগুলো ঘূর্ণায়মান বৃত্ত (sine তরঙ্গ)-এর যোগফল।',
  uses: [['🎵', 'MP3 গান সংকোচন'], ['🖼️', 'JPEG ছবি'], ['🏥', 'MRI স্ক্যান'], ['📶', '4G/5G ও WiFi'], ['🎧', 'নয়েজ ক্যান্সেলিং হেডফোন'], ['🎙️', 'ভয়েস রিকগনিশন'], ['🌋', 'ভূমিকম্প বিশ্লেষণ']],
  formula: 'f(x) = <sup>4</sup>⁄<sub>π</sub> [ sin x + <sup>1</sup>⁄<sub>3</sub> sin 3x + <sup>1</sup>⁄<sub>5</sub> sin 5x + … ]<span class="note">বর্গ তরঙ্গ = শুধু বিজোড় হারমোনিকের যোগফল। প্রতিটি পদ = একটি ঘূর্ণায়মান বৃত্ত।</span>',
  fact: 'জোসেফ ফুরিয়ার ১৮০৭ সালে তাপ কীভাবে ছড়ায় তা বুঝতে গিয়ে এই ধারণা দেন। তখন বড় বড় গণিতবিদরা বিশ্বাসই করেননি! আজ আপনার মোবাইলের প্রতিটি কল, গান আর ছবিতে এটা প্রতি সেকেন্ডে লক্ষ লক্ষ বার কাজ করছে।',
  hint: 'স্লাইডারে বৃত্তের সংখ্যা বাড়ান',
  steps: [
    { title: 'একটি ঘূর্ণায়মান বৃত্ত', text: 'একটি বিন্দু বৃত্তের চারপাশে ঘুরছে। এর উচ্চতা (y) সময়ের সাথে আঁকলে পাই একটি মসৃণ sine তরঙ্গ। প্রকৃতির সবচেয়ে সরল কম্পন এটাই।', apply: (S) => { S.N = 1; S.type = 'square'; } },
    { title: 'বৃত্তের উপর বৃত্ত বসাই', text: 'প্রথম বৃত্তের মাথায় দ্বিতীয় একটি ছোট বৃত্ত বসাই, যেটা ৩ গুণ জোরে ঘোরে। দুটো মিলে তরঙ্গটা একটু চৌকো হতে শুরু করল!', apply: (S) => { S.N = 2; } },
    { title: 'আরও বৃত্ত = আরও নিখুঁত', text: '৫, ১০, ২৫টি বৃত্ত যোগ করলে তরঙ্গটা প্রায় নিখুঁত বর্গাকার হয়ে যায়। অর্থাৎ ধারালো কোণওয়ালা জিনিসও মসৃণ বৃত্ত দিয়ে বানানো যায়!', apply: (S) => { S.N = 25; } },
    { title: 'অন্য আকৃতিও সম্ভব', text: 'বৃত্তগুলোর আকার ও গতি বদলালেই করাত-দাঁত (sawtooth) বা ত্রিভুজ তরঙ্গ তৈরি হয়। ড্রপডাউন থেকে বদলে দেখুন।', apply: (S) => { S.N = 12; S.type = 'saw'; } },
    { title: 'উল্টো দিকে ভাবুন — এটাই আসল জাদু', text: 'যেকোনো শব্দ বা ছবিকে উল্টোভাবে বৃত্তে (ফ্রিকোয়েন্সিতে) ভাঙা যায়। MP3 তখন কানে না-শোনা ছোট বৃত্তগুলো ফেলে দেয় — ফাইল ১০ গুণ ছোট, অথচ গান প্রায় একই!', apply: (S) => { S.N = 6; S.type = 'square'; } }
  ],
  controls: [
    { type: 'range', key: 'N', label: 'বৃত্তের (পদের) সংখ্যা', min: 1, max: 50, step: 1 },
    { type: 'select', key: 'type', label: 'তরঙ্গের ধরন', options: [['square', 'বর্গ তরঙ্গ ⊓⊔'], ['saw', 'করাত-দাঁত ⩘'], ['triangle', 'ত্রিভুজ ⋀⋁']] }
  ],
  init: () => ({ N: 5, type: 'square', t: 0, wave: [] }),
  onChange: (S) => { S.wave = []; },
  terms(S) {
    const out = [];
    for (let i = 0; i < S.N; i++) {
      if (S.type === 'square') { const k = 2 * i + 1; out.push([k, 4 / (k * Math.PI)]); }
      else if (S.type === 'saw') { const k = i + 1; out.push([k, (2 / (k * Math.PI)) * (i % 2 ? -1 : 1)]); }
      else { const k = 2 * i + 1; out.push([k, (8 / (Math.PI * Math.PI * k * k)) * (i % 2 ? -1 : 1)]); }
    }
    return out;
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.t += dt * 1.4;
    const R = Math.min(H * 0.27, W * 0.13), cy = H / 2, cx = 30 + R * 1.45, x0 = cx + R * 1.45 + 40;
    let x = cx, y = cy;
    this.terms(S).forEach(([k, a], i) => {
      const r = R * Math.abs(a), h = 190 + i * 23;
      circle(ctx, x, y, r, hsl(h, 90, 65, 0.45), 1.4);
      const nx = x + R * a * Math.cos(k * S.t), ny = y + R * a * Math.sin(k * S.t);
      line(ctx, x, y, nx, ny, hsl(h, 95, 70, 0.95), 2);
      x = nx; y = ny;
    });
    S.wave.unshift(y);
    if (S.wave.length > (W - x0) / 2) S.wave.length = Math.max(0, Math.floor((W - x0) / 2));
    line(ctx, x0 - 10, cy, W, cy, COL.axis, 1);
    line(ctx, x, y, x0, S.wave[0], 'rgba(251,191,36,.7)', 1.4, [4, 4]);
    ctx.strokeStyle = hgrad(ctx, x0, W, COL.amber, COL.pink); ctx.lineWidth = 3; ctx.beginPath();
    S.wave.forEach((wy, i) => (i ? ctx.lineTo(x0 + i * 2, wy) : ctx.moveTo(x0, wy))); ctx.stroke();
    dot(ctx, x, y, 5, COL.amber);
    text(ctx, `বৃত্ত = ${bn(S.N)}`, 16, 28, { size: 17, weight: 700, color: COL.cyan });
  },
  info: (S) => `<span>বৃত্ত/পদ সংখ্যা: <b>${bn(S.N)}</b></span><span>তরঙ্গ: <b>${{ square: 'বর্গ', saw: 'করাত-দাঁত', triangle: 'ত্রিভুজ' }[S.type]}</b></span><span>সবচেয়ে দ্রুত বৃত্ত ঘুরছে: <b>${bn(S.type === 'saw' ? S.N : 2 * S.N - 1)} গুণ</b> জোরে</span>`
});

/* =========================================================
   2. FOURIER DRAWING — epicycles draw any picture
   ========================================================= */
const shapeHeart = () => { const p = []; for (let i = 0; i < 200; i++) { const t = (i / 200) * TAU; p.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return p; };
const shapeStar = () => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + (i * Math.PI) / 5; p.push([r * Math.cos(a), r * Math.sin(a)]); } return p; };
const shapeInf = () => { const p = []; for (let i = 0; i < 200; i++) { const t = (i / 200) * TAU, d = 1 + Math.sin(t) ** 2; p.push([(18 * Math.cos(t)) / d, (18 * Math.sin(t) * Math.cos(t)) / d]); } return p; };
const shapePi = () => [[-14, -12], [14, -12], [14, -8], [7, -8], [7, 9], [10, 12], [14, 10], [14, 14], [8, 16], [3, 12], [3, -8], [-4, -8], [-5, 4], [-9, 15], [-13, 14], [-9, 3], [-8, -8], [-14, -8]];
function dft(pts) {
  const N = pts.length, out = [];
  for (let k = 0; k < N; k++) {
    let re = 0, im = 0;
    for (let n = 0; n < N; n++) {
      const a = (TAU * k * n) / N, [x, y] = pts[n];
      re += x * Math.cos(a) + y * Math.sin(a);
      im += y * Math.cos(a) - x * Math.sin(a);
    }
    re /= N; im /= N;
    out.push({ freq: k <= N / 2 ? k : k - N, amp: Math.hypot(re, im), phase: Math.atan2(im, re) });
  }
  return out.sort((a, b) => b.amp - a.amp);
}
MODULES.push({
  id: 'fourierdraw', cat: 'wave', icon: '✍️',
  title: 'ফুরিয়ার দিয়ে ছবি আঁকা',
  tagline: 'ঘূর্ণায়মান বৃত্তের শিকল দিয়ে যেকোনো ছবি আঁকা যায় — নিজে এঁকে দেখুন!',
  uses: [['🖼️', 'JPEG সংকোচন'], ['🎬', 'ভিডিও স্ট্রিমিং (YouTube)'], ['🔤', 'হাতের লেখা চেনা'], ['🧬', 'DNA ও প্রোটিন বিশ্লেষণ'], ['🛰️', 'স্যাটেলাইট ছবি'], ['🔭', 'রেডিও টেলিস্কোপ']],
  formula: 'X<sub>k</sub> = <sup>1</sup>⁄<sub>N</sub> Σ<sub>n</sub> z<sub>n</sub> · e<sup>−2πikn/N</sup><span class="note">প্রতিটি বিন্দু z = x + iy একটি জটিল সংখ্যা। X<sub>k</sub> বলে দেয় k-তম বৃত্তের আকার ও শুরুর কোণ (DFT)।</span>',
  fact: '১৯৬৫ সালে আবিষ্কৃত FFT (Fast Fourier Transform) অ্যালগরিদম এই হিসাবকে হাজার গুণ দ্রুত করে দেয়। একে বিংশ শতাব্দীর সেরা ১০টি অ্যালগরিদমের একটি বলা হয়।',
  hint: '✍️ ক্যানভাসে মাউস/আঙুল দিয়ে একটানে কিছু আঁকুন',
  steps: [
    { title: 'ছবিকে বিন্দুতে ভাঙি', text: 'যেকোনো রেখাচিত্রকে ১৫০টি বিন্দুর ধারায় রূপান্তর করি। প্রতিটি বিন্দুকে লিখি জটিল সংখ্যা z = x + iy হিসেবে।', apply: (S) => { S.K = 150; } },
    { title: 'বিন্দুগুলোকে বৃত্তে রূপান্তর (DFT)', text: 'ডিসক্রিট ফুরিয়ার ট্রান্সফর্ম প্রতিটি বৃত্তের আকার, গতি ও শুরুর কোণ বের করে দেয়। বড় বৃত্ত আগে, ছোটগুলো পরে সাজানো হয়।', apply: (S) => { S.K = 150; } },
    { title: 'মাত্র ৫টি বৃত্ত', text: 'শুধু সবচেয়ে বড় ৫টি বৃত্ত দিয়ে আঁকলে মোটামুটি আকৃতি আসে — ঝাপসা কিন্তু চেনা যায়। ছবির “মূল তথ্য” থাকে বড় বৃত্তে।', apply: (S) => { S.K = 5; S.trace = []; } },
    { title: '২০টি বৃত্ত — প্রায় নিখুঁত', text: 'বৃত্ত বাড়ালে খুঁটিনাটি ফিরে আসে। JPEG ঠিক এভাবেই কাজ করে: অল্প কিছু গুরুত্বপূর্ণ তরঙ্গ রাখে, বাকিগুলো বাদ দেয়।', apply: (S) => { S.K = 20; S.trace = []; } },
    { title: 'এবার আপনার পালা!', text: 'ক্যানভাসে একটানে যেকোনো কিছু আঁকুন — আপনার নামের অক্ষর, একটা পাখি, যা খুশি। বৃত্তগুলো সেটাই আবার এঁকে দেবে!', apply: (S) => { S.K = 150; } }
  ],
  controls: [
    { type: 'range', key: 'K', label: 'বৃত্তের সংখ্যা', min: 1, max: 150, step: 1 },
    { type: 'select', key: 'shape', label: 'আকৃতি', options: [['heart', '❤️ হৃদয়'], ['pi', 'π পাই'], ['star', '⭐ তারা'], ['inf', '∞ অসীম'], ['custom', '✍️ আপনার আঁকা']] }
  ],
  init() { const S = { K: 150, shape: 'heart', time: 0, trace: [], drawing: false, user: [] }; this.setShape(S, shapeHeart()); return S; },
  setShape(S, raw) {
    let pts = resample(raw, 150);
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    pts = pts.map(([x, y]) => [x - cx, y - cy]);
    const m = Math.max(...pts.map((p) => Math.hypot(p[0], p[1]))) || 1;
    S.pts = pts.map(([x, y]) => [(x / m) * 16, (y / m) * 16]);
    S.coeffs = dft(S.pts); S.time = 0; S.trace = [];
  },
  onChange(S, key) {
    if (key === 'shape') { const f = { heart: shapeHeart, star: shapeStar, inf: shapeInf, pi: shapePi }[S.shape]; if (f) this.setShape(S, f()); else if (S.user.length > 8) this.setShape(S, S.user); }
    else S.trace = [];
  },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    const u = Math.min(W, H) / 40, cx = W / 2, cy = H / 2;
    if (S.drawing) { poly(ctx, S.user, COL.amber, 3); text(ctx, 'আঁকছেন… ছেড়ে দিলেই বৃত্তরা আঁকবে', 16, 28, { size: 15, color: COL.amber }); return; }
    ctx.save(); ctx.globalAlpha = 0.12; poly(ctx, S.pts.concat([S.pts[0]]).map(([x, y]) => [cx + x * u, cy + y * u]), '#fff', 6); ctx.restore();
    const K = Math.min(S.K, S.coeffs.length); let x = cx, y = cy;
    for (let i = 0; i < K; i++) {
      const c = S.coeffs[i], r = c.amp * u, a = c.freq * S.time + c.phase;
      if (r > 0.6) circle(ctx, x, y, r, hsl(200 + i * 4, 90, 66, 0.35), 1);
      const nx = x + r * Math.cos(a), ny = y + r * Math.sin(a);
      line(ctx, x, y, nx, ny, hsl(200 + i * 4, 90, 72, 0.8), 1.3);
      x = nx; y = ny;
    }
    S.trace.push([x, y]);
    ctx.save(); ctx.shadowColor = COL.pink; ctx.shadowBlur = 10; poly(ctx, S.trace, hgrad(ctx, 0, W, COL.cyan, COL.pink), 3); ctx.restore();
    dot(ctx, x, y, 4, COL.amber);
    S.time += dt * (TAU / 7);
    if (S.time > TAU) { S.time -= TAU; S.trace = []; }
    text(ctx, `${bn(K)}টি বৃত্ত আঁকছে`, 16, 28, { size: 16, weight: 700, color: COL.cyan });
  },
  pointer(type, x, y, S, W, H) {
    if (type === 'down') { S.drawing = true; S.user = [[x, y]]; }
    else if (type === 'move' && S.drawing) { const l = S.user[S.user.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > 2) S.user.push([x, y]); }
    else if (type === 'up' && S.drawing) {
      S.drawing = false;
      if (S.user.length > 8) { S.shape = 'custom'; this.setShape(S, S.user); }
    }
  },
  info: (S) => `<span>বৃত্ত ব্যবহার হচ্ছে: <b>${bn(Math.min(S.K, 150))} / ১৫০</b></span><span>সবচেয়ে বড় বৃত্তের ব্যাসার্ধ: <b>${fmt(S.coeffs[0].amp, 1)}</b></span>`
});

/* =========================================================
   3. SOUND & MUSIC — harmonics
   ========================================================= */
const KEYS = [['সা', 0], ['রে', 2], ['গা', 4], ['মা', 5], ['পা', 7], ['ধা', 9], ['নি', 11], ['র্সা', 12]];
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
MODULES.push({
  id: 'sound', cat: 'wave', icon: '🎹',
  title: 'শব্দ ও সংগীতের গণিত',
  tagline: 'সুর মানে ফ্রিকোয়েন্সি, আর বাদ্যযন্ত্রের “রং” মানে হারমোনিকের মিশ্রণ। শুনে দেখুন!',
  uses: [['🎸', 'গিটার টিউনার'], ['🎤', 'অটো-টিউন'], ['🔍', 'Shazam গান চেনা'], ['🎚️', 'মিউজিক প্রোডাকশন'], ['🔊', 'স্পিকার ডিজাইন'], ['🩺', 'আল্ট্রাসাউন্ড']],
  formula: 'f<sub>n</sub> = 261.63 × 2<sup>n/12</sup> Hz<span class="note">প্রতিটি সেমিটোনে ফ্রিকোয়েন্সি ২<sup>১/১২</sup> ≈ ১.০৫৯ গুণ হয় — একটি গুণোত্তর ধারা!</span>y(t) = Σ <sup>1</sup>⁄<sub>k</sub> sin(2π k f t)',
  fact: 'এক অক্টেভ ওপরে গেলে (সা → র্সা) ফ্রিকোয়েন্সি ঠিক দ্বিগুণ হয়। পিথাগোরাস আড়াই হাজার বছর আগে তারের দৈর্ঘ্য মেপে এটা আবিষ্কার করেছিলেন।',
  hint: '🎹 নিচের কী-গুলোতে ক্লিক করে বাজান',
  steps: [
    { title: 'শব্দ = বাতাসের কম্পন', text: 'স্পিকার সামনে-পেছনে কাঁপে, বাতাসে চাপের ঢেউ তৈরি হয়। সবচেয়ে বিশুদ্ধ শব্দটা একটি sine তরঙ্গ। “শুনুন” বোতাম চাপুন।', apply: (S) => { S.H = 1; S.f = 220; } },
    { title: 'ফ্রিকোয়েন্সি = সুরের উচ্চতা', text: 'প্রতি সেকেন্ডে কতবার কাঁপে = ফ্রিকোয়েন্সি (Hz)। বেশি কম্পন = চিকন/উঁচু সুর। স্লাইডার নাড়িয়ে শুনুন।', apply: (S) => { S.H = 1; S.f = 440; } },
    { title: 'হারমোনিক = যন্ত্রের রং', text: 'একই সুর বাঁশি আর ভায়োলিনে আলাদা শোনায় কেন? কারণ মূল তরঙ্গের সাথে ২, ৩, ৪… গুণ ফ্রিকোয়েন্সির ছোট তরঙ্গ মিশে থাকে। হারমোনিক বাড়িয়ে শুনুন — শব্দ “ধারালো” হচ্ছে!', apply: (S) => { S.H = 8; S.f = 220; } },
    { title: 'সারগামের ভেতরে গুণোত্তর ধারা', text: 'পিয়ানোর প্রতিটি পরের কী আগেরটার ২<sup>১/১২</sup> গুণ। ১২ ধাপে ঠিক দ্বিগুণ = এক অক্টেভ। নিচের কী বাজিয়ে Hz লক্ষ করুন।', apply: (S) => { S.H = 3; } }
  ],
  controls: [
    { type: 'range', key: 'f', label: 'ফ্রিকোয়েন্সি (Hz)', min: 110, max: 880, step: 1 },
    { type: 'range', key: 'H', label: 'হারমোনিক সংখ্যা', min: 1, max: 12, step: 1 },
    { type: 'button', label: '🔊 শুনুন / থামান', act: (S, mod) => mod.toggle(S) }
  ],
  init: () => ({ f: 220, H: 3, phase: 0, playing: false, flash: -1, ft: 0 }),
  audio(S) { if (!S.ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; S.ac = new AC(); } if (S.ac.state === 'suspended') S.ac.resume(); return S.ac; },
  wave(S) { const re = new Float32Array(S.H + 1), im = new Float32Array(S.H + 1); for (let k = 1; k <= S.H; k++) im[k] = 1 / k; return S.ac.createPeriodicWave(re, im); },
  toggle(S) {
    const ac = this.audio(S); if (!ac) return;
    if (S.playing) { try { S.osc.stop(); } catch (e) { /* noop */ } S.playing = false; return; }
    S.osc = ac.createOscillator(); S.gain = ac.createGain(); S.gain.gain.value = 0.07;
    S.osc.setPeriodicWave(this.wave(S)); S.osc.frequency.value = S.f;
    S.osc.connect(S.gain).connect(ac.destination); S.osc.start(); S.playing = true;
  },
  note(S, freq) {
    const ac = this.audio(S); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.setPeriodicWave(this.wave(S)); o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.12, ac.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1);
  },
  onChange(S) {
    if (S.playing && S.osc) { S.osc.frequency.setTargetAtTime(S.f, S.ac.currentTime, 0.02); S.osc.setPeriodicWave(this.wave(S)); }
  },
  stop(S) { if (S.playing) { try { S.osc.stop(); } catch (e) { /* noop */ } } S.playing = false; if (S.ac) S.ac.close(); S.ac = null; },
  keyRects(W, H) { const kh = Math.min(90, H * 0.25), kw = Math.min(70, (W - 40) / 8); const x0 = (W - kw * 8) / 2; return KEYS.map((k, i) => [x0 + i * kw, H - kh - 12, kw - 6, kh]); },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.phase += dt * 2.5; if (S.ft > 0) S.ft -= dt;
    const top = 50, bottom = H - Math.min(90, H * 0.25) - 40, mid = (top + bottom) / 2, amp = (bottom - top) / 2 - 6;
    const cycles = S.f * 0.012, norm = [...Array(S.H)].reduce((s, _, k) => s + 1 / (k + 1), 0);
    line(ctx, 20, mid, W - 20, mid, COL.axis, 1);
    for (let k = 1; k <= Math.min(S.H, 5); k++) {
      ctx.beginPath(); ctx.strokeStyle = hsl(180 + k * 30, 90, 65, 0.35); ctx.lineWidth = 1.2;
      for (let px = 20; px <= W - 20; px += 2) { const tt = ((px - 20) / (W - 40)) * cycles * TAU; const yy = mid - ((Math.sin(k * (tt + S.phase)) / k) * amp) / norm; px === 20 ? ctx.moveTo(px, yy) : ctx.lineTo(px, yy); }
      ctx.stroke();
    }
    ctx.save(); ctx.shadowColor = COL.pink; ctx.shadowBlur = 12; ctx.beginPath(); ctx.strokeStyle = hgrad(ctx, 0, W, COL.cyan, COL.pink); ctx.lineWidth = 3.2;
    for (let px = 20; px <= W - 20; px += 2) {
      const tt = ((px - 20) / (W - 40)) * cycles * TAU; let s = 0;
      for (let k = 1; k <= S.H; k++) s += Math.sin(k * (tt + S.phase)) / k;
      const yy = mid - (s / norm) * amp; px === 20 ? ctx.moveTo(px, yy) : ctx.lineTo(px, yy);
    }
    ctx.stroke(); ctx.restore();
    const n = Math.round(12 * Math.log2(S.f / 440)) + 69;
    text(ctx, `${fmt(S.f)} Hz  ·  ${NOTE_NAMES[n % 12]}${Math.floor(n / 12) - 1}  ${S.playing ? '🔊' : ''}`, 18, 30, { size: 17, weight: 700, color: COL.amber });
    this.keyRects(W, H).forEach(([x, y, w, h], i) => {
      const on = S.flash === i && S.ft > 0;
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, on ? COL.amber : '#f8fafc'); g.addColorStop(1, on ? COL.pink : '#cbd5e1');
      rr(ctx, x, y, w, h, 10); ctx.fillStyle = g; ctx.fill();
      text(ctx, KEYS[i][0], x + w / 2, y + h - 30, { size: 16, weight: 700, color: '#1e1b4b', align: 'center' });
      text(ctx, `${Math.round(261.63 * 2 ** (KEYS[i][1] / 12))}`, x + w / 2, y + h - 10, { size: 11, color: '#475569', align: 'center' });
    });
  },
  pointer(type, x, y, S, W, H) {
    if (type !== 'down') return;
    this.keyRects(W, H).forEach(([kx, ky, w, h], i) => {
      if (x >= kx && x <= kx + w && y >= ky && y <= ky + h) {
        const f = 261.63 * 2 ** (KEYS[i][1] / 12); S.f = Math.round(f); S.flash = i; S.ft = 0.4; this.note(S, f); this.onChange(S);
      }
    });
  },
  info: (S) => `<span>ফ্রিকোয়েন্সি: <b>${fmt(S.f)} Hz</b> (প্রতি সেকেন্ডে ${fmt(S.f)} বার কম্পন)</span><span>হারমোনিক: <b>${bn(S.H)}টি</b></span><span>পর্যায়কাল: <b>${fmt(1000 / S.f, 2)} মিলিসেকেন্ড</b></span>`
});

/* =========================================================
   4. PROJECTILE MOTION
   ========================================================= */
MODULES.push({
  id: 'projectile', cat: 'physics', icon: '⚽',
  title: 'প্রক্ষেপক গতি: বল কোথায় পড়বে?',
  tagline: 'ক্রিকেট বল, ফুটবল কিংবা রকেট — সবই একটি প্যারাবোলা (দ্বিঘাত সমীকরণ) মেনে চলে।',
  uses: [['🏏', 'ক্রিকেট/ফুটবল কৌশল'], ['🚀', 'রকেট ও মিসাইল পথ'], ['⛲', 'ফোয়ারার নকশা'], ['🎮', 'ভিডিও গেম ফিজিক্স'], ['🚒', 'দমকলের পানির ধারা'], ['🏀', 'বাস্কেটবল শট']],
  formula: 'x = v cosθ · t<br>y = v sinθ · t − ½ g t²<br>পরিসর R = <sup>v² sin 2θ</sup>⁄<sub>g</sub><span class="note">sin 2θ সর্বোচ্চ ১ হয় যখন 2θ = ৯০°, অর্থাৎ θ = ৪৫°।</span>',
  fact: 'গ্যালিলিও প্রথম দেখান যে অনুভূমিক আর উল্লম্ব গতি একে অপরকে প্রভাবিত করে না। তাই টেবিল থেকে গড়িয়ে পড়া বল আর একই সময়ে ফেলে দেওয়া বল একসাথে মাটিতে পড়ে!',
  steps: [
    { title: 'বেগকে দুই ভাগে ভাঙি', text: 'নিক্ষেপের বেগ v-কে ত্রিকোণমিতি দিয়ে দুই ভাগ করি: অনুভূমিক vₓ = v cosθ (নীল তীর) আর উল্লম্ব v_y = v sinθ (গোলাপি তীর)।', apply: (S) => { S.angle = 60; S.v = 30; } },
    { title: 'অনুভূমিকে বেগ বদলায় না', text: 'বাতাসের বাধা না থাকলে নীল তীরটা পুরো পথে একই থাকে। বল প্রতি সেকেন্ডে সমান দূরত্ব সামনে এগোয়।' },
    { title: 'উল্লম্বে অভিকর্ষ টানে', text: 'গোলাপি তীরটা ক্রমশ ছোট হয়, শীর্ষে শূন্য, তারপর নিচের দিকে বড় হয়। y = v_y t − ½gt² — এটা একটা দ্বিঘাত সমীকরণ, তাই পথটা প্যারাবোলা।' },
    { title: '৪৫°-এ সবচেয়ে দূরে', text: 'R = v² sin2θ / g। sin2θ সর্বোচ্চ যখন θ = ৪৫°। ৩০° আর ৬০° দিয়ে ছুড়লে একই দূরত্বে পড়ে — চেষ্টা করে দেখুন!', apply: (S) => { S.angle = 45; } },
    { title: 'চাঁদে খেললে কী হতো?', text: 'চাঁদের অভিকর্ষ পৃথিবীর মাত্র ৬ ভাগের ১ ভাগ। একই শটে বল ৬ গুণ দূরে যায়! অভিকর্ষ ড্রপডাউন থেকে বদলে দেখুন।', apply: (S) => { S.g = 1.62; } }
  ],
  controls: [
    { type: 'range', key: 'angle', label: 'নিক্ষেপ কোণ θ', min: 5, max: 85, step: 1, unit: '°' },
    { type: 'range', key: 'v', label: 'বেগ v (মি/সে)', min: 10, max: 50, step: 1 },
    { type: 'select', key: 'g', label: 'অভিকর্ষ g', options: [[9.8, '🌍 পৃথিবী (৯.৮)'], [3.71, '🔴 মঙ্গল (৩.৭১)'], [1.62, '🌙 চাঁদ (১.৬২)'], [24.8, '🪐 বৃহস্পতি (২৪.৮)']] }
  ],
  init: () => ({ angle: 50, v: 30, g: 9.8, t: 0, trail: [], wait: 0 }),
  onChange: (S) => { S.t = 0; S.trail = []; S.wait = 0; },
  calc(S) { const th = (S.angle * Math.PI) / 180, vx = S.v * Math.cos(th), vy = S.v * Math.sin(th), T = (2 * vy) / S.g; return { th, vx, vy, T, R: vx * T, Hm: (vy * vy) / (2 * S.g) }; },
  draw(ctx, W, H, S, dt) {
    const { th, vx, vy, T, R, Hm } = this.calc(S);
    const ox = 50, oy = H - 46, sc = Math.min((W - 100) / ((S.v * S.v) / S.g), (H - 110) / ((S.v * S.v) / (2 * S.g)));
    const sky = ctx.createLinearGradient(0, 0, 0, oy); sky.addColorStop(0, 'rgba(34,211,238,.05)'); sky.addColorStop(1, 'rgba(139,92,246,.10)');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, oy);
    const gr = ctx.createLinearGradient(0, oy, 0, H); gr.addColorStop(0, S.g < 2 ? '#94a3b8' : S.g < 5 ? '#c2410c' : '#16a34a'); gr.addColorStop(1, '#0a0e26');
    ctx.fillStyle = gr; ctx.fillRect(0, oy, W, H - oy);
    const stepM = [5, 10, 20, 50, 100, 200, 500][[5, 10, 20, 50, 100, 200, 500].findIndex((s) => s * sc > 60)] || 1000;
    for (let m = stepM; ox + m * sc < W - 10; m += stepM) { line(ctx, ox + m * sc, oy, ox + m * sc, oy + 6, '#fff', 1); text(ctx, `${bn(m)}মি`, ox + m * sc, oy + 20, { size: 11, align: 'center', color: '#e2e8f0' }); }
    ctx.save(); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const s = (T * i) / 60, X = ox + vx * s * sc, Y = oy - (vy * s - 0.5 * S.g * s * s) * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
    ctx.stroke(); ctx.restore();
    const ax = ox + (R / 2) * sc, ay = oy - Hm * sc;
    line(ctx, ax, ay, ax, oy, 'rgba(251,191,36,.5)', 1, [3, 4]);
    text(ctx, `সর্বোচ্চ ${fmt(Hm, 1)}মি`, ax, ay - 10, { size: 12, align: 'center', color: COL.amber });
    text(ctx, `পরিসর ${fmt(R, 1)}মি`, Math.min(ox + R * sc, W - 60), oy - 10, { size: 12, align: 'center', color: COL.lime });
    if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) { S.t = 0; S.trail = []; } }
    else { S.t += dt * Math.max(1, T / 3); if (S.t >= T) { S.t = T; S.wait = 1.2; } }
    const bx = ox + vx * S.t * sc, by = oy - (vy * S.t - 0.5 * S.g * S.t * S.t) * sc;
    S.trail.push([bx, by]);
    ctx.save(); ctx.shadowColor = COL.orange; ctx.shadowBlur = 8; poly(ctx, S.trail, hgrad(ctx, ox, ox + R * sc, COL.amber, COL.pink), 3); ctx.restore();
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(-th); rr(ctx, -6, -9, 46, 18, 6); ctx.fillStyle = '#475569'; ctx.fill(); ctx.restore();
    dot(ctx, ox, oy, 12, '#334155', 0);
    const k = 2.2, vyNow = vy - S.g * S.t;
    arrow(ctx, bx, by, bx + vx * k, by, COL.cyan, 3);
    arrow(ctx, bx, by, bx, by - vyNow * k, COL.pink, 3);
    arrow(ctx, bx, by, bx + vx * k, by - vyNow * k, 'rgba(251,191,36,.85)', 2);
    dot(ctx, bx, by, 9, '#fff', 1.5);
    text(ctx, `vₓ = ${fmt(vx, 1)}`, 16, 26, { size: 14, weight: 700, color: COL.cyan });
    text(ctx, `v_y = ${fmt(vyNow, 1)}`, 16, 46, { size: 14, weight: 700, color: COL.pink });
    text(ctx, `t = ${fmt(S.t, 2)} সে`, 16, 66, { size: 14, color: COL.mute });
  },
  info(S) { const { R, Hm, T } = this.calc(S); return `<span>পরিসর: <b>${fmt(R, 1)} মি</b></span><span>সর্বোচ্চ উচ্চতা: <b>${fmt(Hm, 1)} মি</b></span><span>উড্ডয়নকাল: <b>${fmt(T, 2)} সে</b></span>`; }
});

/* =========================================================
   5. PENDULUM — simple harmonic motion
   ========================================================= */
MODULES.push({
  id: 'pendulum', cat: 'physics', icon: '🕰️',
  title: 'দোলক ও ঘড়ির গণিত',
  tagline: 'দোলকের দোলন একটি cos তরঙ্গ — আর এর সময় শুধু দৈর্ঘ্যের ওপর নির্ভর করে, ভরের ওপর নয়!',
  uses: [['🕰️', 'দোলক ঘড়ি'], ['🌍', 'ভূমিকম্প মাপার যন্ত্র'], ['🏢', 'আকাশচুম্বী ভবনের ড্যাম্পার'], ['🎼', 'মেট্রোনোম'], ['🎢', 'দোলনা ও রাইড'], ['📱', 'মোবাইলের অ্যাক্সেলেরোমিটার']],
  formula: 'θ(t) = θ<sub>0</sub> cos(√(g/L) · t)<br>T = 2π √(L / g)<span class="note">T = এক পূর্ণ দোলনের সময় (পর্যায়কাল)। L = সুতার দৈর্ঘ্য, g = অভিকর্ষজ ত্বরণ।</span>',
  fact: 'তাইওয়ানের Taipei 101 ভবনের ভেতরে ৬৬০ টনের এক বিশাল দোলক ঝুলছে! ঝড় বা ভূমিকম্পে ভবন যেদিকে হেলে, দোলকটা উল্টো দিকে দুলে ভবনকে স্থির রাখে।',
  steps: [
    { title: 'একটি সরল দোলক', text: 'একটি সুতায় ঝোলানো ভার। একপাশে টেনে ছেড়ে দিলে অভিকর্ষ তাকে মাঝখানে টানে, গতির কারণে সে অন্যপাশে চলে যায় — চলতেই থাকে।', apply: (S) => { S.L = 1.5; S.g = 9.8; } },
    { title: 'দোলন = cos তরঙ্গ', text: 'ডান পাশের গ্রাফে সময়ের সাথে কোণ θ আঁকা হচ্ছে। দেখুন — এটা হুবহু একটা cos তরঙ্গ! একে বলে সরল দোলগতি (SHM)।' },
    { title: 'লম্বা সুতা = ধীর দোলন', text: 'T = 2π√(L/g)। দৈর্ঘ্য ৪ গুণ করলে সময় √৪ = ২ গুণ হয়। ১ মিটার দোলক প্রায় ঠিক ২ সেকেন্ডে এক দোলন দেয় — তাই পুরোনো ঘড়িতে এটা ব্যবহার হতো।', apply: (S) => { S.L = 3; } },
    { title: 'চাঁদে দোলক ঘড়ি চলবে ধীরে', text: 'চাঁদে g কম, তাই একই দোলক প্রায় ২.৫ গুণ ধীরে দোলে। পৃথিবীর ঘড়ি চাঁদে নিয়ে গেলে সময় ভুল দেখাবে!', apply: (S) => { S.L = 1; S.g = 1.62; } }
  ],
  controls: [
    { type: 'range', key: 'L', label: 'দৈর্ঘ্য L (মিটার)', min: 0.3, max: 3, step: 0.1 },
    { type: 'range', key: 'a0', label: 'শুরুর কোণ θ₀ (রেডিয়ান)', min: 0.1, max: 0.7, step: 0.05 },
    { type: 'select', key: 'g', label: 'কোথায়?', options: [[9.8, '🌍 পৃথিবী'], [1.62, '🌙 চাঁদ'], [3.71, '🔴 মঙ্গল'], [24.8, '🪐 বৃহস্পতি']] }
  ],
  init: () => ({ L: 1.5, g: 9.8, a0: 0.5, t: 0, hist: [] }),
  onChange: (S) => { S.t = 0; S.hist = []; },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.t += dt; const w = Math.sqrt(S.g / S.L), th = S.a0 * Math.cos(w * S.t);
    const px = Math.min(W * 0.27, 260), py = 36, len = (S.L * (H - 110)) / 3;
    rr(ctx, px - 70, py - 12, 140, 12, 4); ctx.fillStyle = '#475569'; ctx.fill();
    ctx.save(); ctx.strokeStyle = 'rgba(139,92,246,.25)'; ctx.lineWidth = 2; ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.arc(px, py, len, Math.PI / 2 - S.a0, Math.PI / 2 + S.a0); ctx.stroke(); ctx.restore();
    line(ctx, px, py, px, py + len + 20, 'rgba(255,255,255,.15)', 1, [4, 4]);
    const bx = px + len * Math.sin(th), by = py + len * Math.cos(th);
    line(ctx, px, py, bx, by, '#e2e8f0', 2);
    ctx.save(); ctx.strokeStyle = COL.amber; ctx.lineWidth = 2; ctx.beginPath();
    ctx.arc(px, py, 40, Math.PI / 2, Math.PI / 2 - th, th > 0); ctx.stroke(); ctx.restore();
    text(ctx, 'θ', px + (th > 0 ? 14 : -22), py + 60, { size: 16, color: COL.amber, weight: 700 });
    const bg = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, 18); bg.addColorStop(0, '#fde68a'); bg.addColorStop(1, COL.orange);
    ctx.save(); ctx.shadowColor = COL.orange; ctx.shadowBlur = 25; ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 17, 0, TAU); ctx.fill(); ctx.restore();
    // graph
    const gx = Math.max(px + len * 0.75 + 40, W * 0.5), gw = W - gx - 20, gy = H / 2, gh = Math.min(H * 0.35, 150);
    if (gw > 80) {
      S.hist.unshift(th); if (S.hist.length > gw) S.hist.length = Math.floor(gw);
      line(ctx, gx, gy, gx + gw, gy, COL.axis, 1); line(ctx, gx, gy - gh, gx, gy + gh, COL.axis, 1);
      ctx.save(); ctx.shadowColor = COL.cyan; ctx.shadowBlur = 8; ctx.strokeStyle = hgrad(ctx, gx, gx + gw, COL.amber, COL.cyan); ctx.lineWidth = 2.6; ctx.beginPath();
      S.hist.forEach((v, i) => { const yy = gy - (v / 0.7) * gh; i ? ctx.lineTo(gx + i, yy) : ctx.moveTo(gx, yy); }); ctx.stroke(); ctx.restore();
      dot(ctx, gx, gy - (th / 0.7) * gh, 5, COL.amber);
      text(ctx, 'θ(t)  ← সময়', gx + 8, gy - gh - 8, { size: 13, color: COL.mute });
      const T = TAU / w; text(ctx, `পর্যায়কাল T = ${fmt(T, 2)} সে`, gx + 8, gy + gh + 22, { size: 15, weight: 700, color: COL.cyan });
    }
  },
  info: (S) => { const T = TAU * Math.sqrt(S.L / S.g); return `<span>পর্যায়কাল T: <b>${fmt(T, 2)} সেকেন্ড</b></span><span>প্রতি মিনিটে দোলন: <b>${fmt(60 / T, 1)}টি</b></span><span>দৈর্ঘ্য: <b>${fmt(S.L, 1)} মি</b></span>`; }
});

/* =========================================================
   6. COMPOUND INTEREST — banking
   ========================================================= */
const taka = (v) => (v >= 1e7 ? `৳${fmt(v / 1e7, 2)} কোটি` : v >= 1e5 ? `৳${fmt(v / 1e5, 2)} লাখ` : `৳${fmt(v)}`);
MODULES.push({
  id: 'compound', cat: 'bank', icon: '🏦',
  title: 'ব্যাংকের সুদ: সরল বনাম চক্রবৃদ্ধি',
  tagline: 'আইনস্টাইন নাকি একে বলেছিলেন “পৃথিবীর অষ্টম আশ্চর্য” — সুদের উপর সুদ কীভাবে টাকা বাড়ায় দেখুন।',
  uses: [['🏦', 'সঞ্চয়পত্র ও FDR'], ['💳', 'ক্রেডিট কার্ডের সুদ'], ['🏠', 'হোম লোন EMI'], ['📈', 'শেয়ার ও মিউচুয়াল ফান্ড'], ['👴', 'পেনশন ও DPS'], ['🌍', 'জনসংখ্যা বৃদ্ধি'], ['🦠', 'ব্যাকটেরিয়ার বৃদ্ধি']],
  formula: 'সরল: A = P(1 + rt)<br>চক্রবৃদ্ধি: A = P(1 + r/n)<sup>nt</sup><br>EMI = <sup>P·i·(1+i)<sup>m</sup></sup>⁄<sub>(1+i)<sup>m</sup> − 1</sub><span class="note">n যত বাড়ে, (1 + 1/n)<sup>n</sup> তত এগোয় বিখ্যাত সংখ্যা e = ২.৭১৮২৮…-এর দিকে।</span>',
  fact: 'গণিতের অন্যতম বিখ্যাত সংখ্যা e (২.৭১৮…) আবিষ্কারই হয়েছিল ব্যাংকের সুদ হিসাব করতে গিয়ে! ১৬৮৩ সালে জ্যাকব বার্নুলি প্রশ্ন করেন: প্রতি মুহূর্তে সুদ যোগ হলে কী হবে?',
  steps: [
    { title: 'সরল সুদ — সোজা রেখা', text: 'সরল সুদে প্রতি বছর শুধু মূল টাকার ওপর সুদ। তাই প্রতি বছর একই পরিমাণ বাড়ে — নীল বারগুলো সিঁড়ির মতো সমান ধাপে ওঠে (রৈখিক বৃদ্ধি)।', apply: (S) => { S.y = 10; S.r = 10; } },
    { title: 'চক্রবৃদ্ধি — সুদের উপর সুদ', text: 'চক্রবৃদ্ধিতে আগের বছরের সুদও মূলধনে যোগ হয়। তাই প্রতি বছর বৃদ্ধি আগের চেয়ে বেশি — গোলাপি বারগুলো বাঁকা হয়ে উপরে উঠছে (সূচকীয় বৃদ্ধি)।' },
    { title: 'সময়ই আসল শক্তি', text: '৩০ বছর দেখুন! শুরুতে দুটো প্রায় সমান, কিন্তু পরে চক্রবৃদ্ধি অনেক এগিয়ে যায়। তাই অল্প বয়সে সঞ্চয় শুরু করা এত গুরুত্বপূর্ণ।', apply: (S) => { S.y = 30; } },
    { title: '৭২-এর জাদুকরী নিয়ম', text: 'টাকা দ্বিগুণ হতে কত বছর লাগবে? ৭২ ÷ সুদের হার! ৯% সুদে প্রায় ৮ বছর। চার্টে “দ্বিগুণ!” দাগটা দেখুন।', apply: (S) => { S.r = 9; S.y = 20; } },
    { title: 'লোনের কিস্তি (EMI)', text: 'ব্যাংক একই গণিত উল্টো দিকে ব্যবহার করে লোনের মাসিক কিস্তি বের করে। নিচের তথ্যবারে দেখুন একই টাকা লোন নিলে মাসে কত কিস্তি দিতে হবে।', apply: (S) => { S.y = 10; S.r = 12; } }
  ],
  controls: [
    { type: 'range', key: 'P', label: 'মূলধন (৳)', min: 10000, max: 1000000, step: 10000, fmt: (v) => taka(v) },
    { type: 'range', key: 'r', label: 'বার্ষিক সুদের হার', min: 1, max: 20, step: 0.5, unit: '%' },
    { type: 'range', key: 'y', label: 'সময় (বছর)', min: 1, max: 30, step: 1 },
    { type: 'select', key: 'n', label: 'সুদ যোগ হয়', options: [[1, 'বছরে ১ বার'], [2, 'ষাণ্মাসিক'], [4, 'ত্রৈমাসিক'], [12, 'মাসিক'], [365, 'দৈনিক']] }
  ],
  init: () => ({ P: 100000, r: 10, y: 15, n: 12, anim: 0 }),
  onChange: (S) => { S.anim = 0; },
  vals(S) { const r = S.r / 100; return { simple: (i) => S.P * (1 + r * i), comp: (i) => S.P * (1 + r / S.n) ** (S.n * i) }; },
  draw(ctx, W, H, S, dt) {
    S.anim = Math.min(1, S.anim + dt * 0.9); const e = ease(S.anim);
    const L = 78, Rr = W - 20, T = 46, B = H - 40, { simple, comp } = this.vals(S), maxV = comp(S.y) * 1.08;
    for (let i = 0; i <= 4; i++) { const v = (maxV * i) / 4, yy = B - ((B - T) * i) / 4; line(ctx, L, yy, Rr, yy, COL.grid, 1); text(ctx, taka(v), L - 6, yy + 4, { size: 11, align: 'right', color: COL.mute }); }
    const gw = (Rr - L) / S.y, bw = Math.max(2, gw * 0.36);
    for (let i = 1; i <= S.y; i++) {
      const x = L + (i - 1) * gw + gw * 0.1, hs = ((simple(i) / maxV) * (B - T)) * e, hc = ((comp(i) / maxV) * (B - T)) * e;
      let g = ctx.createLinearGradient(0, B - hs, 0, B); g.addColorStop(0, COL.cyan); g.addColorStop(1, 'rgba(34,211,238,.25)');
      rr(ctx, x, B - hs, bw, hs, 3); ctx.fillStyle = g; ctx.fill();
      g = ctx.createLinearGradient(0, B - hc, 0, B); g.addColorStop(0, COL.pink); g.addColorStop(1, 'rgba(236,72,153,.25)');
      rr(ctx, x + bw + 1, B - hc, bw, hc, 3); ctx.fillStyle = g; ctx.fill();
      if (S.y <= 15 || i % 5 === 0) text(ctx, bn(i), x + bw, B + 16, { size: 11, align: 'center', color: COL.mute });
    }
    const py = B - (S.P / maxV) * (B - T);
    line(ctx, L, py, Rr, py, 'rgba(251,191,36,.7)', 1.5, [6, 5]); text(ctx, 'মূলধন', Rr - 4, py - 6, { size: 12, align: 'right', color: COL.amber });
    const dbl = Math.log(2) / (S.n * Math.log(1 + S.r / 100 / S.n));
    if (dbl <= S.y) { const dx = L + (dbl - 0.5) * gw + gw * 0.1 + bw; line(ctx, dx, T, dx, B, 'rgba(163,230,53,.8)', 1.5, [4, 4]); text(ctx, `দ্বিগুণ! (${fmt(dbl, 1)} বছর)`, dx + 6, T + 14, { size: 12, color: COL.lime, weight: 700 }); }
    rr(ctx, L + 8, 10, 12, 12, 3); ctx.fillStyle = COL.cyan; ctx.fill(); text(ctx, 'সরল সুদ', L + 26, 21, { size: 13 });
    rr(ctx, L + 110, 10, 12, 12, 3); ctx.fillStyle = COL.pink; ctx.fill(); text(ctx, 'চক্রবৃদ্ধি সুদ', L + 128, 21, { size: 13 });
    text(ctx, 'বছর →', Rr, B + 32, { size: 11, align: 'right', color: COL.mute });
  },
  info(S) {
    const { simple, comp } = this.vals(S), i = S.r / 1200, m = S.y * 12, emi = (S.P * i * (1 + i) ** m) / ((1 + i) ** m - 1);
    return `<span>সরল সুদে: <b>${taka(simple(S.y))}</b></span><span>চক্রবৃদ্ধিতে: <b>${taka(comp(S.y))}</b></span><span>বাড়তি লাভ: <b>${taka(comp(S.y) - simple(S.y))}</b></span><span>৭২-এর নিয়মে দ্বিগুণ: <b>${fmt(72 / S.r, 1)} বছর</b></span><span>এই টাকা লোন নিলে মাসিক EMI: <b>${taka(emi)}</b></span>`;
  }
});

/* =========================================================
   7. RSA ENCRYPTION — banking security
   ========================================================= */
const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function modinv(a, m) { let [g, x] = [m, 0], [r, y] = [a, 1]; while (r) { const q = Math.floor(g / r); [g, r] = [r, g - q * r]; [x, y] = [y, x - q * y]; } return ((x % m) + m) % m; }
function modpow(b, e, m) { let r = 1n, B = BigInt(b) % BigInt(m), E = BigInt(e); const M = BigInt(m); while (E > 0n) { if (E & 1n) r = (r * B) % M; B = (B * B) % M; E >>= 1n; } return Number(r); }
MODULES.push({
  id: 'rsa', cat: 'bank', icon: '🔐',
  title: 'RSA এনক্রিপশন: অনলাইন ব্যাংকিংয়ের তালা',
  tagline: 'মৌলিক সংখ্যা আর ভাগশেষের গণিত দিয়ে কীভাবে আপনার টাকা ও পাসওয়ার্ড সুরক্ষিত থাকে।',
  uses: [['🏦', 'অনলাইন ব্যাংকিং'], ['📱', 'মোবাইল ব্যাংকিং অ্যাপ'], ['💳', 'ATM ও চিপ কার্ড'], ['🔒', 'HTTPS ওয়েবসাইটের তালা'], ['✍️', 'ডিজিটাল স্বাক্ষর'], ['📧', 'নিরাপদ ইমেইল'], ['🪪', 'ই-পাসপোর্ট']],
  formula: 'n = p × q,  φ = (p−1)(q−1)<br>e·d ≡ 1 (mod φ)<br>এনক্রিপ্ট: c = m<sup>e</sup> mod n<br>ডিক্রিপ্ট: m = c<sup>d</sup> mod n<span class="note">(e, n) সবাইকে দেওয়া যায় — পাবলিক কী। d গোপন — প্রাইভেট কী।</span>',
  fact: 'আসল ব্যাংকিংয়ে p আর q প্রায় ৩০০ অঙ্কের মৌলিক সংখ্যা! দুটো গুণ করতে কম্পিউটারের লাগে এক পলক, কিন্তু গুণফল n থেকে p, q খুঁজে বের করতে আজকের সব কম্পিউটার মিলেও হাজার হাজার বছর লাগবে।',
  steps: [
    { title: 'দুটি গোপন মৌলিক সংখ্যা', text: 'ব্যাংক গোপনে দুটি মৌলিক সংখ্যা p ও q বাছাই করে। এখানে ছোট সংখ্যা নিচ্ছি যাতে হিসাব দেখা যায়; বাস্তবে এগুলো শত শত অঙ্কের।', apply: (S) => { S.p = 17; S.q = 23; } },
    { title: 'n = p × q — একমুখী দরজা', text: 'গুণ করা খুব সহজ, কিন্তু শুধু n দেখে p আর q বের করা ভয়ংকর কঠিন। এই “একমুখী” গণিতই নিরাপত্তার ভিত্তি।' },
    { title: 'পাবলিক কী ও প্রাইভেট কী', text: 'φ = (p−1)(q−1) থেকে e বাছাই করি যেন φ-এর সাথে সহমৌলিক হয়। তারপর d বের করি যেন e·d-কে φ দিয়ে ভাগ করলে ভাগশেষ ১ থাকে। e সবাই জানে, d শুধু ব্যাংক জানে।' },
    { title: 'তালা লাগানো ও খোলা', text: 'প্রতিটি অক্ষরকে সংখ্যা m বানিয়ে c = mᵉ mod n হিসাব করি। মাঝপথে হ্যাকার শুধু এলোমেলো c দেখে। ব্যাংক d দিয়ে m = cᵈ mod n করে আসল বার্তা ফিরে পায়। উপরে নিজের বার্তা লিখে দেখুন!' },
    { title: 'বড় মৌলিক সংখ্যা = বেশি নিরাপত্তা', text: 'p, q বদলে দেখুন — এনক্রিপ্টেড সংখ্যা পুরো বদলে যায়। ২০৪৮-বিট RSA-তে n প্রায় ৬১৭ অঙ্কের সংখ্যা!', apply: (S) => { S.p = 89; S.q = 97; } }
  ],
  controls: [
    { type: 'text', key: 'msg', label: 'আপনার বার্তা (ইংরেজি, সর্বোচ্চ ১০ অক্ষর)', maxlength: 10 },
    { type: 'select', key: 'p', label: 'মৌলিক সংখ্যা p', options: PRIMES.map((x) => [x, bn(x)]) },
    { type: 'select', key: 'q', label: 'মৌলিক সংখ্যা q', options: PRIMES.map((x) => [x, bn(x)]) }
  ],
  init() { const S = { p: 17, q: 23, msg: 'BANK 2026', t: 0 }; this.calc(S); return S; },
  calc(S) {
    if (S.p === S.q) S.q = PRIMES[(PRIMES.indexOf(S.q) + 1) % PRIMES.length];
    S.n = S.p * S.q; S.phi = (S.p - 1) * (S.q - 1);
    S.e = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47].find((c) => gcd(c, S.phi) === 1);
    S.d = modinv(S.e, S.phi);
    S.chars = [...String(S.msg || ' ').slice(0, 10)].map((ch) => { const c = ch.charCodeAt(0); return c >= 32 && c <= 126 ? ch : '?'; });
    S.m = S.chars.map((c) => c.charCodeAt(0)); S.c = S.m.map((m) => modpow(m, S.e, S.n)); S.dec = S.c.map((c) => modpow(c, S.d, S.n));
    S.t = 0;
  },
  onChange(S) { this.calc(S); },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.t += dt; if (S.t > 7) S.t = 0;
    const N = S.chars.length, labW = Math.min(170, W * 0.24), bw = Math.min(68, (W - labW - 30) / N - 8), gap = 8, x0 = labW + 10;
    const rows = [H * 0.24, H * 0.52, H * 0.8], bh = Math.min(64, H * 0.17);
    text(ctx, `🔑 পাবলিক কী (e, n) = (${bn(S.e)}, ${bn(S.n)})`, 16, 26, { size: 14, weight: 700, color: COL.cyan });
    text(ctx, `🗝️ প্রাইভেট কী d = ${bn(S.d)}`, W - 16, 26, { size: 14, weight: 700, color: COL.pink, align: 'right' });
    const labs = [['📤 আপনার বার্তা', COL.amber], ['🕵️ হ্যাকার যা দেখে', COL.red], ['📥 ব্যাংক যা পায়', COL.lime]];
    labs.forEach(([l, c], r) => text(ctx, l, 14, rows[r] + 5, { size: Math.min(15, labW / 9), weight: 700, color: c }));
    for (let i = 0; i < N; i++) {
      const x = x0 + i * (bw + gap), p1 = clamp((S.t - 0.4 - i * 0.18) / 1.2, 0, 1), p2 = clamp((S.t - 2.6 - i * 0.18) / 1.2, 0, 1);
      // row 1
      rr(ctx, x, rows[0] - bh / 2, bw, bh, 10); ctx.fillStyle = 'rgba(251,191,36,.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(251,191,36,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
      text(ctx, S.chars[i] === ' ' ? '␣' : S.chars[i], x + bw / 2, rows[0] + 2, { size: bh * 0.38, weight: 700, align: 'center', font: 'monospace' });
      text(ctx, `m=${bn(S.m[i])}`, x + bw / 2, rows[0] + bh / 2 - 6, { size: Math.min(11, bw / 5), align: 'center', color: COL.mute });
      // packets
      if (p1 > 0 && p1 < 1) dot(ctx, x + bw / 2, lerp(rows[0] + bh / 2, rows[1] - bh / 2, p1), 5, COL.amber);
      if (p2 > 0 && p2 < 1) dot(ctx, x + bw / 2, lerp(rows[1] + bh / 2, rows[2] - bh / 2, p2), 5, COL.lime);
      // row 2
      rr(ctx, x, rows[1] - bh / 2, bw, bh, 10); ctx.fillStyle = 'rgba(248,113,113,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(248,113,113,.5)'; ctx.stroke();
      const shown = p1 >= 1 ? S.c[i] : p1 > 0 ? Math.floor(Math.random() * S.n) : null;
      if (shown !== null) { text(ctx, bn(shown), x + bw / 2, rows[1] + 2, { size: Math.min(18, bw / 3.2), weight: 700, align: 'center', color: '#fecaca', font: 'monospace' }); text(ctx, '🔒', x + bw / 2, rows[1] + bh / 2 - 6, { size: 11, align: 'center' }); }
      // row 3
      rr(ctx, x, rows[2] - bh / 2, bw, bh, 10); ctx.fillStyle = p2 >= 1 ? 'rgba(163,230,53,.16)' : 'rgba(255,255,255,.03)'; ctx.fill(); ctx.strokeStyle = 'rgba(163,230,53,.55)'; ctx.stroke();
      if (p2 >= 1) { const ch = String.fromCharCode(S.dec[i]); text(ctx, ch === ' ' ? '␣' : ch, x + bw / 2, rows[2] + 2, { size: bh * 0.38, weight: 700, align: 'center', font: 'monospace' }); text(ctx, '🔓', x + bw / 2, rows[2] + bh / 2 - 6, { size: 11, align: 'center' }); }
    }
    text(ctx, `c = mᵉ mod n  →  ${bn(S.m[0] || 0)}^${bn(S.e)} mod ${bn(S.n)} = ${bn(S.c[0] || 0)}`, x0, (rows[0] + rows[1]) / 2 + 5, { size: 13, color: COL.amber });
    text(ctx, `m = cᵈ mod n  →  ${bn(S.c[0] || 0)}^${bn(S.d)} mod ${bn(S.n)} = ${bn(S.dec[0] || 0)}`, x0, (rows[1] + rows[2]) / 2 + 5, { size: 13, color: COL.lime });
  },
  info: (S) => `<span>n = p × q = <b>${bn(S.p)} × ${bn(S.q)} = ${bn(S.n)}</b></span><span>φ = <b>${bn(S.phi)}</b></span><span>পাবলিক e = <b>${bn(S.e)}</b></span><span>প্রাইভেট d = <b>${bn(S.d)}</b></span><span>যাচাই: e·d mod φ = <b>${bn((S.e * S.d) % S.phi)}</b> ✅</span>`
});

/* =========================================================
   8. OS CPU SCHEDULING
   ========================================================= */
const PROCS = [['🎵', 'গান', '#22d3ee'], ['💬', 'চ্যাট', '#a3e635'], ['🌐', 'ব্রাউজার', '#fbbf24'], ['📷', 'ক্যামেরা', '#ec4899'], ['🏦', 'ব্যাংক অ্যাপ', '#a78bfa']];
MODULES.push({
  id: 'os', cat: 'cs', icon: '💻',
  title: 'অপারেটিং সিস্টেম: CPU কাকে আগে সময় দেবে?',
  tagline: 'আপনার ফোনে গান, চ্যাট আর ব্রাউজার একসাথে চলে কীভাবে? উত্তর লুকিয়ে আছে শিডিউলিংয়ের গণিতে।',
  uses: [['🪟', 'Windows'], ['🐧', 'Linux সার্ভার'], ['🤖', 'Android / iOS'], ['🏦', 'ব্যাংকের লেনদেন সারি'], ['🖨️', 'প্রিন্টার সারি'], ['🚦', 'ট্রাফিক সিগন্যাল'], ['☎️', 'কল সেন্টার']],
  formula: 'অপেক্ষার সময় = শেষ হওয়ার সময় − কাজের সময়<br>গড় অপেক্ষা = <sup>Σ W<sub>i</sub></sup>⁄<sub>n</sub><span class="note">প্রমাণিত সত্য: ছোট কাজ আগে (SJF) করলে গড় অপেক্ষা সবচেয়ে কম হয়।</span>',
  fact: 'আপনার কম্পিউটারের CPU আসলে একসাথে একটাই কাজ করে (প্রতি কোরে)। কিন্তু সে প্রতি সেকেন্ডে শত শত বার কাজ বদলায় — এত দ্রুত যে আমাদের মনে হয় সব একসাথে চলছে!',
  steps: [
    { title: 'CPU একসময়ে একটাই কাজ করে', text: '৫টি অ্যাপ CPU চাইছে। প্রতিটির পাশে বার দেখাচ্ছে কতটুকু কাজ বাকি। নিচের Gantt চার্টে দেখুন কোন সময়ে কে CPU পেল।', apply: (S) => { S.algo = 'fcfs'; } },
    { title: 'FCFS — যে আগে আসে', text: 'ব্যাংকের লাইনের মতো: যে আগে এসেছে সে আগে। সহজ, কিন্তু সামনে বড় কাজ থাকলে ছোট কাজগুলো অনেকক্ষণ আটকে থাকে।', apply: (S) => { S.algo = 'fcfs'; } },
    { title: 'SJF — ছোট কাজ আগে', text: 'সবচেয়ে ছোট কাজটা আগে করলে গড় অপেক্ষার সময় গাণিতিকভাবে সর্বনিম্ন হয়। তথ্যবারে গড় অপেক্ষা মিলিয়ে দেখুন!', apply: (S) => { S.algo = 'sjf'; } },
    { title: 'Round Robin — সবাই পালা করে', text: 'প্রত্যেকে একটা নির্দিষ্ট সময়ের টুকরো (কোয়ান্টাম) পায়, তারপর লাইনের পেছনে যায়। কেউ বেশিক্ষণ বসে থাকে না — তাই আপনার ফোন “স্মুথ” লাগে। Windows, Linux, Android এর উন্নত রূপ ব্যবহার করে।', apply: (S) => { S.algo = 'rr'; S.q = 2; } },
    { title: 'কোয়ান্টাম বদলালে?', text: 'কোয়ান্টাম খুব ছোট হলে বারবার কাজ বদলাতে সময় নষ্ট (context switch বেড়ে যায়)। খুব বড় হলে আবার FCFS-এর মতো হয়ে যায়। সঠিক মান বের করাই অপ্টিমাইজেশন!', apply: (S) => { S.algo = 'rr'; S.q = 1; } }
  ],
  controls: [
    { type: 'select', key: 'algo', label: 'অ্যালগরিদম', options: [['fcfs', 'FCFS — আগে এলে আগে'], ['sjf', 'SJF — ছোট কাজ আগে'], ['rr', 'Round Robin — পালা করে']] },
    { type: 'range', key: 'q', label: 'কোয়ান্টাম (RR)', min: 1, max: 6, step: 1 },
    { type: 'button', label: '🎲 নতুন কাজের তালিকা', act: (S, mod) => { mod.gen(S); mod.sched(S); } }
  ],
  init() { const S = { algo: 'rr', q: 2, clock: 0 }; this.gen(S); this.sched(S); return S; },
  gen(S) { S.burst = PROCS.map(() => 1 + Math.floor(Math.random() * 7)); S.burst[0] = Math.max(S.burst[0], 5); },
  sched(S) {
    const segs = [], b = S.burst;
    if (S.algo === 'rr') {
      const rem = [...b], qu = [0, 1, 2, 3, 4]; let t = 0;
      while (qu.length) { const p = qu.shift(), run = Math.min(S.q, rem[p]); segs.push({ p, s: t, e: t + run }); t += run; rem[p] -= run; if (rem[p] > 0) qu.push(p); }
    } else {
      const order = [0, 1, 2, 3, 4]; if (S.algo === 'sjf') order.sort((a, c) => b[a] - b[c]);
      let t = 0; order.forEach((p) => { segs.push({ p, s: t, e: t + b[p] }); t += b[p]; });
    }
    S.segs = segs; S.total = segs[segs.length - 1].e;
    S.fin = PROCS.map((_, p) => Math.max(...segs.filter((g) => g.p === p).map((g) => g.e)));
    S.wait = S.fin.map((f, p) => f - b[p]); S.avgW = S.wait.reduce((a, c) => a + c, 0) / 5; S.avgT = S.fin.reduce((a, c) => a + c, 0) / 5;
    S.clock = 0;
  },
  onChange(S) { this.sched(S); },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.clock += dt * 2; if (S.clock > S.total + 3) S.clock = 0;
    const c = Math.min(S.clock, S.total), cur = S.segs.find((g) => c >= g.s && c < g.e);
    const done = PROCS.map((_, p) => S.segs.filter((g) => g.p === p).reduce((a, g) => a + clamp(c - g.s, 0, g.e - g.s), 0));
    const rowH = Math.min(36, (H * 0.55) / 5), top = 24, lw = Math.min(150, W * 0.28), barX = lw + 20, barW = Math.min(W * 0.42, W - barX - 170);
    PROCS.forEach(([ic, nm, col], p) => {
      const y = top + p * (rowH + 6), active = cur && cur.p === p, fin = done[p] >= S.burst[p];
      text(ctx, `${ic} ${nm}`, 14, y + rowH * 0.66, { size: Math.min(15, rowH * 0.45), weight: 600, color: active ? col : COL.text });
      rr(ctx, barX, y + 4, barW, rowH - 8, 6); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
      const wDone = (barW * done[p]) / S.burst[p];
      rr(ctx, barX, y + 4, Math.max(0.1, wDone), rowH - 8, 6); ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
      for (let k = 1; k < S.burst[p]; k++) line(ctx, barX + (barW * k) / S.burst[p], y + 4, barX + (barW * k) / S.burst[p], y + rowH - 4, 'rgba(7,10,26,.6)', 1);
      const st = fin ? '✅ শেষ' : active ? '⚡ চলছে' : '⏳ অপেক্ষা';
      text(ctx, `${st}  (${bn(S.burst[p])} একক)`, barX + barW + 10, y + rowH * 0.66, { size: 12.5, color: fin ? COL.lime : active ? col : COL.mute });
    });
    // CPU chip
    const cx = W - 70, cy = top + 40;
    if (W > 640) {
      ctx.save(); ctx.shadowColor = cur ? PROCS[cur.p][2] : '#334155'; ctx.shadowBlur = cur ? 30 : 0;
      rr(ctx, cx - 42, cy - 32, 84, 64, 12); ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.strokeStyle = cur ? PROCS[cur.p][2] : '#475569'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      for (let k = -2; k <= 2; k++) { line(ctx, cx + k * 14, cy - 32, cx + k * 14, cy - 42, '#64748b', 2); line(ctx, cx + k * 14, cy + 32, cx + k * 14, cy + 42, '#64748b', 2); }
      text(ctx, 'CPU', cx, cy - 6, { size: 15, weight: 700, align: 'center' });
      text(ctx, cur ? PROCS[cur.p][0] : '💤', cx, cy + 20, { size: 18, align: 'center' });
    }
    // Gantt
    const gy = H - 70, gx = 20, gw = W - 40, sc = gw / S.total;
    text(ctx, 'Gantt চার্ট — সময়ের সাথে CPU কার কাছে', gx, gy - 12, { size: 13, color: COL.mute });
    S.segs.forEach((g) => {
      const x = gx + g.s * sc, w = (Math.min(c, g.e) - g.s) * sc;
      rr(ctx, gx + g.s * sc, gy, (g.e - g.s) * sc - 2, 34, 6); ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fill();
      if (w > 0) { rr(ctx, x, gy, Math.max(0.1, w - 2), 34, 6); ctx.fillStyle = PROCS[g.p][2]; ctx.fill(); if (w > 22) text(ctx, PROCS[g.p][0], x + w / 2, gy + 23, { size: 14, align: 'center' }); }
    });
    for (let t = 0; t <= S.total; t += S.total > 20 ? 5 : 2) text(ctx, bn(t), gx + t * sc, gy + 52, { size: 11, align: 'center', color: COL.mute });
    line(ctx, gx + c * sc, gy - 6, gx + c * sc, gy + 40, '#fff', 2);
  },
  info: (S) => `<span>গড় অপেক্ষা: <b>${fmt(S.avgW, 1)} একক</b></span><span>গড় সম্পন্নের সময়: <b>${fmt(S.avgT, 1)} একক</b></span><span>কাজ বদল (context switch): <b>${bn(S.segs.length - 1)} বার</b></span>`
});

/* =========================================================
   9. ENGINE — crank-slider
   ========================================================= */
const STROKES = [['শোষণ (Intake)', '#60a5fa', 'rgba(96,165,250,.35)'], ['সংকোচন (Compression)', '#a78bfa', 'rgba(167,139,250,.45)'], ['শক্তি (Power) 💥', '#fb923c', 'rgba(251,146,60,.6)'], ['নিষ্কাশন (Exhaust)', '#94a3b8', 'rgba(148,163,184,.35)']];
MODULES.push({
  id: 'engine', cat: 'machine', icon: '⚙️',
  title: 'ইঞ্জিনের ভেতরে ত্রিকোণমিতি',
  tagline: 'পিস্টনের ওঠা-নামা কীভাবে চাকার ঘূর্ণনে রূপ নেয় — ক্র্যাঙ্ক-স্লাইডারের গণিত।',
  uses: [['🏍️', 'মোটরসাইকেল'], ['🚗', 'গাড়ি ও বাস'], ['🚂', 'রেলইঞ্জিনের চাকা'], ['🧵', 'সেলাই মেশিন'], ['💧', 'পানির পাম্প'], ['⚡', 'জেনারেটর'], ['🛩️', 'ছোট বিমানের ইঞ্জিন']],
  formula: 'ক্র্যাঙ্ক পিন: (r sinθ, r cosθ)<br>পিস্টনের উচ্চতা:<br>x(θ) = r cosθ + √(l² − r² sin²θ)<span class="note">r = ক্র্যাঙ্কের ব্যাসার্ধ, l = কানেক্টিং রডের দৈর্ঘ্য। পিথাগোরাসের উপপাদ্য থেকেই বর্গমূল অংশটা আসে!</span>',
  fact: 'একটি সাধারণ মোটরসাইকেল ইঞ্জিন প্রতি মিনিটে ৬,০০০ বারের বেশি ঘোরে — অর্থাৎ পিস্টন প্রতি সেকেন্ডে ১০০ বার ওঠানামা করে, আর প্রতিবার এই সূত্র মেনে চলে!',
  steps: [
    { title: 'ঘূর্ণন থেকে সোজা গতি', text: 'নিচের চাকা (ক্র্যাঙ্ক) ঘুরছে, রড দিয়ে যুক্ত পিস্টন সিলিন্ডারে শুধু ওপর-নিচ করছে। একই যন্ত্র উল্টো দিকেও কাজ করে: পিস্টনের ধাক্কায় চাকা ঘোরে।', apply: (S) => { S.rpm = 30; } },
    { title: 'ক্র্যাঙ্ক পিন বৃত্তে ঘোরে', text: 'ক্র্যাঙ্ক পিনের অবস্থান (r sinθ, r cosθ) — একদম একক বৃত্তের ত্রিকোণমিতি! θ হলো ঘূর্ণনের কোণ।' },
    { title: 'পিথাগোরাস দিয়ে পিস্টনের অবস্থান', text: 'রড l, তার অনুভূমিক অংশ r sinθ, তাই উল্লম্ব অংশ = √(l² − r² sin²θ)। ডান পাশের গ্রাফে আসল পিস্টন-গতি (কমলা) আর বিশুদ্ধ cos (ড্যাশ) প্রায় একই, তবে হুবহু নয়!' },
    { title: 'চার স্ট্রোকের চক্র', text: 'শোষণ → সংকোচন → শক্তি (বিস্ফোরণ!) → নিষ্কাশন। দুই পূর্ণ ঘূর্ণনে (৭২০°) একবার শক্তি পাওয়া যায়। সিলিন্ডারের রং দেখে স্ট্রোক চিনুন।', apply: (S) => { S.rpm = 20; } },
    { title: 'রডের দৈর্ঘ্য বদলান', text: 'রড ছোট হলে পিস্টনের গতি cos তরঙ্গ থেকে বেশি সরে যায় — কাঁপুনি বাড়ে। ইঞ্জিনিয়াররা এই গণিত দিয়ে মসৃণ ইঞ্জিন ডিজাইন করেন।', apply: (S) => { S.ratio = 2; } }
  ],
  controls: [
    { type: 'range', key: 'rpm', label: 'গতি (RPM)', min: 5, max: 240, step: 5 },
    { type: 'range', key: 'ratio', label: 'রড ÷ ক্র্যাঙ্ক (l/r)', min: 1.6, max: 5, step: 0.1 }
  ],
  init: () => ({ rpm: 40, ratio: 3, th: 0 }),
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.th += ((dt * S.rpm) / 60) * TAU;
    const R = Math.min((H - 70) / (S.ratio + 3.2), W * 0.09), L = S.ratio * R, cx = Math.min(W * 0.25, 240), cy = H - R - 26;
    const th = S.th, pinX = cx + R * Math.sin(th), pinY = cy - R * Math.cos(th), xp = R * Math.cos(th) + Math.sqrt(L * L - R * R * Math.sin(th) ** 2), pistY = cy - xp;
    const phase = Math.floor((th % (2 * TAU)) / Math.PI), st = STROKES[phase];
    const pw = R * 1.7, ph = R * 0.9, cylTop = cy - (L + R) - ph * 0.5 - R * 0.6, cylBot = cy - (L - R) + ph * 0.5 + 6;
    ctx.fillStyle = st[2]; ctx.fillRect(cx - pw / 2, cylTop, pw, pistY - ph * 0.5 - cylTop);
    if (phase === 2 && (th % TAU) < 0.9) { const g = ctx.createRadialGradient(cx, cylTop + 10, 2, cx, cylTop + 10, pw); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(251,146,60,0)'); ctx.fillStyle = g; ctx.fillRect(cx - pw / 2, cylTop, pw, pistY - ph * 0.5 - cylTop); }
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - pw / 2 - 3, cylBot); ctx.lineTo(cx - pw / 2 - 3, cylTop - 3); ctx.lineTo(cx + pw / 2 + 3, cylTop - 3); ctx.lineTo(cx + pw / 2 + 3, cylBot); ctx.stroke();
    rr(ctx, cx - 5, cylTop - 22, 10, 20, 3); ctx.fillStyle = '#e2e8f0'; ctx.fill();
    rr(ctx, cx - pw / 2 + 2, pistY - ph / 2, pw - 4, ph, 6); const pg = ctx.createLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0); pg.addColorStop(0, '#64748b'); pg.addColorStop(0.5, '#e2e8f0'); pg.addColorStop(1, '#64748b'); ctx.fillStyle = pg; ctx.fill();
    ctx.save(); ctx.shadowColor = COL.amber; ctx.shadowBlur = 10; ctx.strokeStyle = 'rgba(251,191,36,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(71,85,105,.6)'; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, TAU); ctx.fill();
    line(ctx, cx, cy, pinX, pinY, COL.amber, R * 0.28);
    line(ctx, pinX, pinY, cx, pistY, '#cbd5e1', R * 0.2);
    dot(ctx, cx, cy, R * 0.16, '#fff', 0); dot(ctx, pinX, pinY, R * 0.14, COL.amber); dot(ctx, cx, pistY, R * 0.12, COL.pink);
    text(ctx, st[0], cx, Math.max(18, cylTop - 30), { size: 16, weight: 700, color: st[1], align: 'center' });
    // graph
    const gx = Math.max(cx + R * 2.4, W * 0.48), gw = W - gx - 24, gyc = H / 2, gh = Math.min(H * 0.3, 130);
    if (gw > 100) {
      line(ctx, gx, gyc, gx + gw, gyc, COL.axis, 1); line(ctx, gx, gyc - gh - 10, gx, gyc + gh + 10, COL.axis, 1);
      const f = (a) => R * Math.cos(a) + Math.sqrt(L * L - R * R * Math.sin(a) ** 2) - L, mx = R;
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, X = gx + (i / 120) * gw, Y = gyc - Math.cos(a) * gh; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.strokeStyle = COL.orange; ctx.lineWidth = 3;
      for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, X = gx + (i / 120) * gw, Y = gyc - (f(a) / mx) * gh; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
      const a = th % TAU; dot(ctx, gx + (a / TAU) * gw, gyc - (f(a) / mx) * gh, 6, COL.pink);
      text(ctx, 'পিস্টনের অবস্থান বনাম θ', gx + 6, gyc - gh - 18, { size: 13, color: COL.mute });
      text(ctx, '— আসল   - - cos θ', gx + gw, gyc + gh + 28, { size: 12, color: COL.mute, align: 'right' });
      ['০°', '১৮০°', '৩৬০°'].forEach((l, i) => text(ctx, l, gx + (i * gw) / 2, gyc + gh + 14, { size: 11, color: COL.mute, align: 'center' }));
    }
  },
  info: (S) => { const deg = ((S.th % (2 * TAU)) * 180) / Math.PI; return `<span>কোণ θ: <b>${fmt(deg % 360)}°</b></span><span>স্ট্রোক: <b>${STROKES[Math.floor((S.th % (2 * TAU)) / Math.PI)][0]}</b></span><span>প্রতি সেকেন্ডে পিস্টন ওঠানামা: <b>${fmt(S.rpm / 60, 1)}</b> বার</span>`; }
});

/* =========================================================
   10. GPS — trilateration
   ========================================================= */
const SATS = [[0.14, 0.17, '#22d3ee'], [0.5, 0.08, '#fbbf24'], [0.86, 0.19, '#ec4899']];
MODULES.push({
  id: 'gps', cat: 'machine', icon: '🛰️',
  title: 'GPS: আপনি কোথায় আছেন জানে কীভাবে?',
  tagline: 'তিনটি স্যাটেলাইট, তিনটি বৃত্ত আর আলোর গতি — জ্যামিতি দিয়ে আপনার অবস্থান খুঁজে বের করা।',
  uses: [['🗺️', 'Google Maps'], ['🛵', 'রাইড শেয়ারিং ও ফুড ডেলিভারি'], ['✈️', 'বিমান চলাচল'], ['🚢', 'জাহাজ ও মাছ ধরার ট্রলার'], ['🌾', 'স্মার্ট কৃষি'], ['⌚', 'স্মার্টওয়াচ'], ['🚑', 'জরুরি সেবা']],
  formula: 'দূরত্ব d = c × Δt<br>(x − x<sub>i</sub>)² + (y − y<sub>i</sub>)² = d<sub>i</sub>²<span class="note">c = আলোর বেগ ≈ ৩,০০,০০০ কিমি/সে। প্রতিটি স্যাটেলাইট একটি বৃত্তের সমীকরণ দেয়; তিনটির ছেদবিন্দুই আপনার অবস্থান।</span>',
  fact: 'GPS স্যাটেলাইটের ঘড়ি আইনস্টাইনের আপেক্ষিকতার কারণে প্রতিদিন প্রায় ৩৮ মাইক্রোসেকেন্ড দ্রুত চলে। এটা সংশোধন না করলে আপনার ম্যাপ প্রতিদিন প্রায় ১০ কিমি ভুল দেখাত!',
  hint: '📍 ক্যানভাসে ক্লিক/টেনে নিজের অবস্থান বদলান',
  steps: [
    { title: 'স্যাটেলাইট সময় পাঠায়', text: 'প্রতিটি GPS স্যাটেলাইট অবিরাম সংকেত পাঠায়: “আমি অমুক জায়গায়, এখন সময় এত।” আপনার ফোন সংকেত পৌঁছানোর সময়টা মাপে।', apply: (S) => { S.show = 1; } },
    { title: 'এক স্যাটেলাইট = একটি বৃত্ত', text: 'দূরত্ব = আলোর বেগ × সময়। কিন্তু শুধু দূরত্ব জানলে আপনি ওই বৃত্তের যেকোনো জায়গায় থাকতে পারেন!', apply: (S) => { S.show = 1; } },
    { title: 'দুই স্যাটেলাইট = দুটি সম্ভাব্য বিন্দু', text: 'দুটি বৃত্ত সাধারণত দুটি বিন্দুতে ছেদ করে। দুটোর একটিতে আপনি আছেন — কিন্তু কোনটিতে?', apply: (S) => { S.show = 2; } },
    { title: 'তিন স্যাটেলাইট = একটিমাত্র বিন্দু!', text: 'তৃতীয় বৃত্ত মাত্র একটি বিন্দু দিয়ে যায় — সেখানেই আপনি। একে বলে ত্রিপার্শ্বিকতা (Trilateration)। বাস্তবে ৩D-তে ঘড়ির ভুল ঠিক করতে কমপক্ষে ৪টি স্যাটেলাইট লাগে।', apply: (S) => { S.show = 3; } },
    { title: 'নিজে চেষ্টা করুন', text: 'ক্যানভাসে যেকোনো জায়গায় ক্লিক করুন বা টেনে নিন — বৃত্তগুলো সাথে সাথে বদলে আপনাকে খুঁজে নেবে।', apply: (S) => { S.show = 3; } }
  ],
  controls: [{ type: 'select', key: 'show', label: 'কয়টি স্যাটেলাইট?', options: [[1, '১টি'], [2, '২টি'], [3, '৩টি']] }],
  init: () => ({ rx: 0.42, ry: 0.68, show: 3, t: 0, drag: false }),
  draw(ctx, W, H, S, dt) {
    S.t += dt;
    const g = ctx.createRadialGradient(W / 2, H * 2.3, H * 1.3, W / 2, H * 2.3, H * 1.75); g.addColorStop(0, '#065f46'); g.addColorStop(0.9, '#0e7490'); g.addColorStop(1, 'rgba(14,116,144,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(W / 2, H * 2.3, H * 1.75, 0, TAU); ctx.fill();
    const rx = S.rx * W, ry = S.ry * H, kmPx = 20200 / (H * 0.6);
    const sats = SATS.map(([x, y, c]) => [x * W, y * H, c]);
    sats.forEach(([sx, sy, c], i) => {
      const on = i < S.show, d = Math.hypot(sx - rx, sy - ry);
      if (on) {
        circle(ctx, sx, sy, d, c, 2, [6, 5]);
        const rp = (S.t * 160 + i * 70) % (d + 30); if (rp < d) { ctx.save(); ctx.globalAlpha = 1 - rp / d; circle(ctx, sx, sy, rp, c, 2.5); ctx.restore(); }
        ctx.save(); ctx.globalAlpha = 0.6; line(ctx, sx, sy, rx, ry, c, 1, [2, 4]); ctx.restore();
        const km = d * kmPx; text(ctx, `${fmt(km)} কিমি`, (sx + rx) / 2 + 6, (sy + ry) / 2, { size: 12, color: c, weight: 700 });
      }
      ctx.save(); ctx.globalAlpha = on ? 1 : 0.3; ctx.translate(sx, sy);
      rr(ctx, -9, -9, 18, 18, 3); ctx.fillStyle = '#e2e8f0'; ctx.fill();
      ctx.fillStyle = c; ctx.fillRect(-30, -5, 18, 10); ctx.fillRect(12, -5, 18, 10);
      ctx.restore();
      text(ctx, `স্যাটেলাইট ${bn(i + 1)}`, sx, sy - 16, { size: 12, align: 'center', color: on ? c : COL.mute });
    });
    if (S.show === 2) {
      const [x0, y0] = sats[0], [x1, y1] = sats[1], r0 = Math.hypot(x0 - rx, y0 - ry), r1 = Math.hypot(x1 - rx, y1 - ry), d = Math.hypot(x1 - x0, y1 - y0);
      const a = (r0 * r0 - r1 * r1 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r0 * r0 - a * a)), mx = x0 + (a * (x1 - x0)) / d, my = y0 + (a * (y1 - y0)) / d;
      [[mx + (h * (y1 - y0)) / d, my - (h * (x1 - x0)) / d], [mx - (h * (y1 - y0)) / d, my + (h * (x1 - x0)) / d]].forEach(([px, py]) => { dot(ctx, px, py, 9, 'rgba(251,191,36,.8)'); text(ctx, '?', px, py + 5, { size: 14, weight: 700, align: 'center', color: '#1e1b4b' }); });
    } else {
      const pulse = 10 + Math.sin(S.t * 4) * 3;
      dot(ctx, rx, ry, pulse, S.show === 3 ? COL.lime : 'rgba(255,255,255,.4)');
      if (S.show === 3) text(ctx, '📍 আপনি এখানে!', rx, ry - 20, { size: 15, weight: 700, align: 'center', color: COL.lime });
    }
  },
  pointer(type, x, y, S, W, H) {
    if (type === 'down') S.drag = true; if (type === 'up') S.drag = false;
    if ((type === 'down' || (type === 'move' && S.drag)) && y > H * 0.3) { S.rx = clamp(x / W, 0.03, 0.97); S.ry = clamp(y / H, 0.3, 0.97); }
  },
  info(S) { return `<span>দৃশ্যমান স্যাটেলাইট: <b>${bn(S.show)}টি</b></span><span>সংকেত পৌঁছাতে সময়: <b>~${fmt(67, 0)} মিলিসেকেন্ড</b></span><span>আলোর বেগ: <b>৩,০০,০০০ কিমি/সে</b></span><span>অবস্থান: <b>${S.show === 3 ? 'নিশ্চিত ✅' : S.show === 2 ? 'দুটি সম্ভাবনা ❓' : 'একটি বৃত্তের যেকোনো স্থানে ⭕'}</b></span>`; }
});

/* =========================================================
   11. MACHINE LEARNING — gradient descent
   ========================================================= */
MODULES.push({
  id: 'ml', cat: 'cs', icon: '🤖',
  title: 'মেশিন লার্নিং: কম্পিউটার কীভাবে শেখে?',
  tagline: 'ক্যালকুলাসের ঢাল (derivative) ধরে ধরে ভুল কমানো — এটাই AI শেখার মূল কৌশল।',
  uses: [['▶️', 'YouTube সাজেশন'], ['🙂', 'ফেস আনলক'], ['📧', 'স্প্যাম ফিল্টার'], ['🌦️', 'আবহাওয়া পূর্বাভাস'], ['🩺', 'রোগ নির্ণয়'], ['💬', 'চ্যাটবট ও AI'], ['🏦', 'ব্যাংকের জালিয়াতি ধরা']],
  formula: 'মডেল: ŷ = m x + b<br>ভুল: L = <sup>1</sup>⁄<sub>N</sub> Σ (ŷ<sub>i</sub> − y<sub>i</sub>)²<br>m ← m − α · ∂L/∂m<br>b ← b − α · ∂L/∂b<span class="note">α = শেখার হার। ∂L/∂m হলো ঢাল — কোন দিকে গেলে ভুল কমবে তা বলে দেয়।</span>',
  fact: 'বড় AI মডেলগুলো ঠিক এই একই পদ্ধতি (গ্রেডিয়েন্ট ডিসেন্ট) ব্যবহার করে — শুধু এখানে ২টি সংখ্যা (m, b) আর সেখানে শত শত কোটি সংখ্যা একসাথে ঠিক করা হয়!',
  hint: '👆 ক্যানভাসে ক্লিক করে নতুন ডাটা বিন্দু যোগ করুন',
  steps: [
    { title: 'ডাটা: বাড়ির আকার বনাম দাম', text: 'প্রতিটি নীল বিন্দু একটি বাড়ি: x = আকার, y = দাম। আমরা চাই কম্পিউটার নিজে একটা নিয়ম (রেখা) খুঁজে বের করুক যা দিয়ে নতুন বাড়ির দাম অনুমান করা যায়।', apply: (S) => { S.run = false; S.m = -0.4; S.b = 0.85; S.loss = []; } },
    { title: 'প্রথমে একটা এলোমেলো অনুমান', text: 'কম্পিউটার শুরুতে যেকোনো একটা রেখা নেয় (হলুদ)। গোলাপি দাগগুলো হলো ভুল — অনুমান আর আসল দামের পার্থক্য।', apply: (S) => { S.run = false; } },
    { title: 'ভুল মাপা: বর্গের গড় (MSE)', text: 'সব ভুলকে বর্গ করে গড় নিই। বর্গ করি যাতে বড় ভুলের শাস্তি বেশি হয় আর ঋণাত্মক-ধনাত্মক কাটাকাটি না হয়।', apply: (S) => { S.run = false; } },
    { title: 'ঢাল ধরে নিচে নামা', text: 'ক্যালকুলাস বলে দেয় m ও b কোন দিকে একটু বদলালে ভুল কমবে। পাহাড় থেকে চোখ বেঁধে নামার মতো — প্রতি পায়ে ঢালের দিকে নামা। দেখুন রেখাটা নিজে নিজে ঠিক জায়গায় যাচ্ছে!', apply: (S) => { S.run = true; } },
    { title: 'শেখার হার (α) সাবধানে!', text: 'α খুব ছোট হলে শিখতে অনেক সময় লাগে, খুব বড় হলে লাফিয়ে বেরিয়ে যায়। ডান পাশের ভুলের গ্রাফ লক্ষ করুন। ক্লিক করে নতুন বিন্দু দিলে মডেল আবার মানিয়ে নেবে!', apply: (S) => { S.run = true; S.lr = 0.3; S.m = -0.4; S.b = 0.85; S.loss = []; } }
  ],
  controls: [
    { type: 'range', key: 'lr', label: 'শেখার হার α', min: 0.05, max: 1.5, step: 0.05 },
    { type: 'button', label: '⏯ শেখা চালু/বন্ধ', act: (S) => { S.run = !S.run; } },
    { type: 'button', label: '🔄 মডেল রিসেট', act: (S) => { S.m = -0.4; S.b = 0.85; S.loss = []; S.iter = 0; } },
    { type: 'button', label: '🎲 নতুন ডাটা', act: (S, mod) => { mod.gen(S); S.loss = []; } }
  ],
  init() { const S = { m: -0.4, b: 0.85, lr: 0.5, run: true, loss: [], iter: 0 }; this.gen(S); return S; },
  gen(S) { const k = 0.4 + Math.random() * 0.5, c = 0.05 + Math.random() * 0.2; S.pts = [...Array(16)].map(() => { const x = 0.05 + Math.random() * 0.9; return [x, clamp(k * x + c + (Math.random() - 0.5) * 0.18, 0.02, 0.98)]; }); },
  mse(S) { return S.pts.reduce((a, [x, y]) => a + (S.m * x + S.b - y) ** 2, 0) / S.pts.length; },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    if (S.run) {
      for (let k = 0; k < 2; k++) {
        let gm = 0, gb = 0; S.pts.forEach(([x, y]) => { const e = S.m * x + S.b - y; gm += e * x; gb += e; });
        const n = S.pts.length; S.m -= (S.lr * 2 * gm) / n; S.b -= (S.lr * 2 * gb) / n; S.iter++;
        if (!isFinite(S.m) || Math.abs(S.m) > 1e3) { S.m = -0.4; S.b = 0.85; S.loss = []; }
      }
      S.loss.push(this.mse(S)); if (S.loss.length > 240) S.loss.shift();
    }
    const L = 56, R = W > 600 ? W * 0.66 : W - 20, T = 24, B = H - 44, X = (x) => L + x * (R - L), Y = (y) => B - y * (B - T);
    line(ctx, L, B, R, B, COL.axis, 1.5); line(ctx, L, T, L, B, COL.axis, 1.5);
    text(ctx, 'বাড়ির আকার →', R, B + 28, { size: 12, color: COL.mute, align: 'right' });
    ctx.save(); ctx.translate(18, (T + B) / 2); ctx.rotate(-Math.PI / 2); text(ctx, 'দাম →', 0, 0, { size: 12, color: COL.mute, align: 'center' }); ctx.restore();
    S.pts.forEach(([x, y]) => line(ctx, X(x), Y(y), X(x), Y(clamp(S.m * x + S.b, -0.3, 1.3)), 'rgba(236,72,153,.7)', 1.5, [3, 3]));
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip();
    ctx.shadowColor = COL.amber; ctx.shadowBlur = 12; line(ctx, X(0), Y(S.b), X(1), Y(S.m + S.b), COL.amber, 3.5); ctx.restore();
    S.pts.forEach(([x, y]) => dot(ctx, X(x), Y(y), 6, COL.cyan));
    if (W > 600) {
      const gx = W * 0.71, gw = W - gx - 18, gt = 40, gb2 = H * 0.62;
      rr(ctx, gx - 8, gt - 24, gw + 16, gb2 - gt + 50, 12); ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill();
      text(ctx, '📉 ভুল (MSE) কমছে', gx, gt - 4, { size: 13, color: COL.mute });
      const mx = Math.max(...S.loss, 0.01);
      ctx.beginPath(); ctx.strokeStyle = COL.pink; ctx.lineWidth = 2.5;
      S.loss.forEach((v, i) => { const xx = gx + (i / 240) * gw, yy = gb2 - (v / mx) * (gb2 - gt - 10); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }); ctx.stroke();
      line(ctx, gx, gb2, gx + gw, gb2, COL.axis, 1);
      text(ctx, `ধাপ: ${bn(S.iter)}`, gx, gb2 + 20, { size: 12, color: COL.mute });
    }
    text(ctx, `ŷ = ${fmt(S.m, 2)}x + ${fmt(S.b, 2)}`, L + 10, T + 18, { size: 16, weight: 700, color: COL.amber });
  },
  pointer(type, x, y, S, W, H) {
    if (type !== 'down') return;
    const L = 56, R = W > 600 ? W * 0.66 : W - 20, T = 24, B = H - 44;
    if (x > L && x < R && y > T && y < B) { S.pts.push([(x - L) / (R - L), (B - y) / (B - T)]); S.run = true; }
  },
  info(S) { return `<span>মডেল: <b>ŷ = ${fmt(S.m, 3)}x + ${fmt(S.b, 3)}</b></span><span>ভুল (MSE): <b>${fmt(this.mse(S), 4)}</b></span><span>ডাটা বিন্দু: <b>${bn(S.pts.length)}</b></span><span>অবস্থা: <b>${S.run ? 'শিখছে… 🧠' : 'থেমে আছে ⏸'}</b></span>`; }
});

/* =========================================================
   12. MATRIX TRANSFORMATIONS — computer graphics
   ========================================================= */
MODULES.push({
  id: 'matrix', cat: 'cs', icon: '🎮',
  title: 'ম্যাট্রিক্স: গেম ও গ্রাফিক্সের ইঞ্জিন',
  tagline: 'একটা ২×২ সংখ্যার ছক দিয়ে ছবি ঘোরানো, বড়-ছোট বা বাঁকানো — প্রতিটি 3D গেম এভাবে চলে।',
  uses: [['🎮', '3D ভিডিও গেম'], ['🎬', 'অ্যানিমেশন মুভি'], ['📸', 'ছবি এডিটিং অ্যাপ'], ['🦾', 'রোবটের হাত'], ['🥽', 'VR/AR'], ['🧠', 'নিউরাল নেটওয়ার্ক'], ['🗺️', 'ম্যাপ প্রজেকশন']],
  formula: '[x′; y′] = [a b; c d] · [x; y]<br>ঘূর্ণন: [cosθ −sinθ; sinθ cosθ]<br>det = ad − bc<span class="note">det বলে দেয় ক্ষেত্রফল কত গুণ হলো। det ঋণাত্মক হলে ছবি আয়নার মতো উল্টে যায়।</span>',
  fact: 'আপনার মোবাইলের গ্রাফিক্স চিপ (GPU) প্রতি সেকেন্ডে শত কোটি বার ম্যাট্রিক্স গুণ করে। একটা 3D গেমের প্রতিটি ফ্রেমে লক্ষ লক্ষ বিন্দু ম্যাট্রিক্স দিয়ে ঘুরিয়ে স্ক্রিনে বসানো হয়!',
  steps: [
    { title: 'প্রতিটি বিন্দু একটি ভেক্টর', text: 'ছবির প্রতিটি কোণ একটি বিন্দু (x, y)। লাল তীর i = (১,০) আর সবুজ তীর j = (০,১) হলো আমাদের মূল দিক। এখন ম্যাট্রিক্সটা হলো একক ম্যাট্রিক্স — কিছুই বদলায়নি।', apply: (S) => { S.rot = 0; S.sx = 1; S.sy = 1; S.sh = 0; } },
    { title: 'ঘূর্ণন (Rotation)', text: '[cosθ −sinθ; sinθ cosθ] দিয়ে গুণ করলে পুরো ছবি θ কোণে ঘোরে। গেমে চরিত্র যখন ঘুরে দাঁড়ায়, এটাই হয়।', apply: (S) => { S.rot = 45; S.sx = 1; S.sy = 1; S.sh = 0; } },
    { title: 'স্কেল (বড়-ছোট)', text: 'কর্ণে ২ আর ০.৫ বসালে ছবি অনুভূমিকে ২ গুণ চওড়া আর উল্লম্বে অর্ধেক হয়। জুম করা মানে স্কেল ম্যাট্রিক্স!', apply: (S) => { S.rot = 0; S.sx = 2; S.sy = 0.5; S.sh = 0; } },
    { title: 'শিয়ার (বাঁকানো)', text: 'উপরের ডান কোণে সংখ্যা দিলে ছবি তাসের প্যাকেটের মতো হেলে যায়। Italic লেখা ঠিক এভাবেই তৈরি হয়!', apply: (S) => { S.rot = 0; S.sx = 1; S.sy = 1; S.sh = 0.8; } },
    { title: 'আয়না (Reflection)', text: 'a = −১ দিলে ছবি আয়নার মতো উল্টে যায় — det ঋণাত্মক হয়। সেলফি ক্যামেরার “মিরর” এটাই করে।', apply: (S) => { S.rot = 0; S.sx = -1; S.sy = 1; S.sh = 0; } }
  ],
  controls: [
    { type: 'range', key: 'rot', label: 'ঘূর্ণন θ', min: -180, max: 180, step: 1, unit: '°' },
    { type: 'range', key: 'sx', label: 'অনুভূমিক স্কেল', min: -2, max: 2, step: 0.1 },
    { type: 'range', key: 'sy', label: 'উল্লম্ব স্কেল', min: -2, max: 2, step: 0.1 },
    { type: 'range', key: 'sh', label: 'শিয়ার', min: -1.5, max: 1.5, step: 0.1 },
    { type: 'button', label: '↺ রিসেট', act: (S) => { S.rot = 0; S.sx = 1; S.sy = 1; S.sh = 0; } }
  ],
  init: () => ({ rot: 30, sx: 1.2, sy: 1, sh: 0.3, cur: [1, 0, 0, 1] }),
  target(S) { const t = (S.rot * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return [c * S.sx, c * S.sh - s * S.sy, s * S.sx, s * S.sh + c * S.sy]; },
  draw(ctx, W, H, S, dt) {
    const tg = this.target(S); S.cur = S.cur.map((v, i) => v + (tg[i] - v) * Math.min(1, dt * 5));
    const [a, b, c, d] = S.cur, u = Math.min(W, H) / 9, cx = W / 2, cy = H / 2;
    const P = (x, y) => [cx + (a * x + b * y) * u, cy - (c * x + d * y) * u];
    ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i++) { line(ctx, cx + i * u, 0, cx + i * u, H, 'rgba(148,163,184,.07)', 1); line(ctx, 0, cy + i * u, W, cy + i * u, 'rgba(148,163,184,.07)', 1); }
    for (let i = -8; i <= 8; i++) { const [x1, y1] = P(i, -8), [x2, y2] = P(i, 8), [x3, y3] = P(-8, i), [x4, y4] = P(8, i); line(ctx, x1, y1, x2, y2, 'rgba(139,92,246,.28)', 1); line(ctx, x3, y3, x4, y4, 'rgba(139,92,246,.28)', 1); }
    const house = [[0, 0], [2, 0], [2, 1.5], [1, 2.5], [0, 1.5]], win = [[0.3, 0.6], [0.8, 0.6], [0.8, 1.1], [0.3, 1.1]], door = [[1.2, 0], [1.7, 0], [1.7, 0.9], [1.2, 0.9]];
    ctx.save(); ctx.setLineDash([4, 4]); poly(ctx, house.concat([house[0]]).map(([x, y]) => [cx + x * u, cy - y * u]), 'rgba(255,255,255,.3)', 1.5); ctx.restore();
    const fill = (pts, col) => { ctx.beginPath(); pts.forEach(([x, y], i) => { const [X, Y] = P(x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    const g = ctx.createLinearGradient(cx - u * 2, cy - u * 3, cx + u * 3, cy + u); g.addColorStop(0, 'rgba(236,72,153,.75)'); g.addColorStop(1, 'rgba(251,191,36,.75)');
    fill(house, g); fill(win, 'rgba(34,211,238,.9)'); fill(door, 'rgba(30,27,75,.9)');
    ctx.save(); ctx.shadowColor = COL.pink; ctx.shadowBlur = 14; poly(ctx, house.concat([house[0]]).map(([x, y]) => P(x, y)), '#fff', 2); ctx.restore();
    const [ix, iy] = P(1, 0), [jx, jy] = P(0, 1);
    arrow(ctx, cx, cy, ix, iy, COL.red, 3.5); arrow(ctx, cx, cy, jx, jy, COL.green, 3.5);
    text(ctx, 'i', ix + 6, iy - 6, { size: 16, weight: 700, color: COL.red }); text(ctx, 'j', jx + 6, jy - 6, { size: 16, weight: 700, color: COL.green });
    const mx = 18, my = 22; rr(ctx, mx - 8, my - 6, 150, 74, 12); ctx.fillStyle = 'rgba(7,10,26,.8)'; ctx.fill();
    text(ctx, '[', mx, my + 50, { size: 64, color: COL.mute, font: 'serif' }); text(ctx, ']', mx + 110, my + 50, { size: 64, color: COL.mute, font: 'serif' });
    text(ctx, fmt(a, 2), mx + 46, my + 22, { size: 16, weight: 700, align: 'center', color: COL.red }); text(ctx, fmt(b, 2), mx + 92, my + 22, { size: 16, weight: 700, align: 'center', color: COL.green });
    text(ctx, fmt(c, 2), mx + 46, my + 52, { size: 16, weight: 700, align: 'center', color: COL.red }); text(ctx, fmt(d, 2), mx + 92, my + 52, { size: 16, weight: 700, align: 'center', color: COL.green });
  },
  info(S) { const [a, b, c, d] = this.target(S), det = a * d - b * c; return `<span>নির্ণায়ক det = <b>${fmt(det, 2)}</b></span><span>ক্ষেত্রফল হলো <b>${fmt(Math.abs(det), 2)} গুণ</b></span><span>${det < 0 ? '🪞 <b>ছবি উল্টে গেছে!</b>' : Math.abs(det) < 0.05 ? '📏 <b>সমতল চ্যাপ্টা হয়ে রেখা!</b>' : '✅ দিক ঠিক আছে'}</span>`; }
});

/* =========================================================
   13. DIJKSTRA — shortest path (maps)
   ========================================================= */
const NODES = [['উত্তরা', 0.55, 0.06], ['মিরপুর', 0.2, 0.24], ['বনানী', 0.6, 0.3], ['গুলশান', 0.86, 0.36], ['মোহাম্মদপুর', 0.1, 0.56], ['ফার্মগেট', 0.45, 0.5], ['ধানমন্ডি', 0.28, 0.74], ['মতিঝিল', 0.72, 0.72], ['যাত্রাবাড়ী', 0.9, 0.94], ['লালবাগ', 0.45, 0.94]];
const EDGES = [[0, 1, 25], [0, 2, 20], [1, 2, 18], [1, 4, 15], [1, 5, 22], [2, 3, 8], [2, 5, 15], [3, 7, 25], [4, 5, 12], [4, 6, 10], [5, 6, 10], [5, 7, 14], [6, 9, 12], [7, 9, 14], [7, 8, 12], [9, 8, 18], [3, 8, 40]];
MODULES.push({
  id: 'dijkstra', cat: 'cs', icon: '🗺️',
  title: 'সবচেয়ে ছোট পথ: ম্যাপ যেভাবে রাস্তা খোঁজে',
  tagline: 'গ্রাফ তত্ত্ব আর ডায়াকস্ট্রা অ্যালগরিদম দিয়ে ঢাকার এক জায়গা থেকে আরেক জায়গার দ্রুততম রাস্তা।',
  uses: [['🗺️', 'Google Maps'], ['🛵', 'ফুড ও পার্সেল ডেলিভারি'], ['🌐', 'ইন্টারনেট রাউটার'], ['✈️', 'বিমানের রুট'], ['📦', 'লজিস্টিকস'], ['🎮', 'গেমের চরিত্রের পথ খোঁজা'], ['🚇', 'মেট্রোরেল রুট প্ল্যানার']],
  formula: 'গ্রাফ G = (V, E), ওজন w(u,v)<br>d(v) ← min( d(v), d(u) + w(u,v) )<span class="note">সবচেয়ে কাছের অনিশ্চিত বিন্দু u বেছে নিই, তার প্রতিবেশীদের দূরত্ব হালনাগাদ করি (relaxation)। এভাবে চলতে থাকে।</span>',
  fact: 'এডসগার ডায়াকস্ট্রা ১৯৫৬ সালে আমস্টারডামের এক ক্যাফেতে কফি খেতে খেতে মাত্র ২০ মিনিটে এই অ্যালগরিদম আবিষ্কার করেন — কাগজ-কলম ছাড়াই! আজ প্রতিদিন কোটি কোটি মানুষ এটা ব্যবহার করে।',
  steps: [
    { title: 'শহর = গ্রাফ', text: 'প্রতিটি এলাকা একটি বিন্দু (নোড), প্রতিটি রাস্তা একটি রেখা (এজ)। রেখার উপরের সংখ্যা = যেতে কত মিনিট লাগে (ওজন)।' },
    { title: 'শুরুতে সব দূরত্ব ∞', text: 'শুরুর জায়গার দূরত্ব ০, বাকি সবার অজানা (∞)। প্রতিটি নোডের ওপরে বর্তমান জানা সবচেয়ে কম দূরত্ব দেখানো হচ্ছে।' },
    { title: 'সবচেয়ে কাছেরটা আগে', text: 'প্রতি ধাপে যে নোডের দূরত্ব সবচেয়ে কম (এবং এখনো নিশ্চিত হয়নি) তাকে নিশ্চিত করি (নীল)। তারপর তার প্রতিবেশীদের দূরত্ব দেখি — নতুন পথে কম হলে হালনাগাদ করি।' },
    { title: 'সবচেয়ে ছোট পথ পাওয়া গেল!', text: 'গন্তব্য নিশ্চিত হলে পেছন দিকে হেঁটে পথটা বের করি (গোলাপি)। ম্যাপ অ্যাপ এই কাজটাই লক্ষ লক্ষ রাস্তায় চোখের পলকে করে — সাথে যানজটের তথ্যও যোগ করে।' }
  ],
  controls: [
    { type: 'select', key: 'src', label: 'যাত্রা শুরু', options: NODES.map((n, i) => [i, n[0]]) },
    { type: 'select', key: 'dst', label: 'গন্তব্য', options: NODES.map((n, i) => [i, n[0]]) },
    { type: 'range', key: 'speed', label: 'অ্যানিমেশনের গতি', min: 0.5, max: 4, step: 0.5 }
  ],
  init() { const S = { src: 1, dst: 8, speed: 1.5 }; this.run(S); return S; },
  run(S) {
    const n = NODES.length, dist = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false), frames = [];
    dist[S.src] = 0;
    for (;;) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0) break; done[u] = true;
      EDGES.forEach(([a, b, w]) => { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && !done[v] && dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; } });
      frames.push({ u, dist: [...dist], done: [...done] });
      if (u === S.dst) break;
    }
    const path = []; for (let v = S.dst; v >= 0; v = prev[v]) path.unshift(v);
    S.frames = frames; S.path = path; S.k = 0; S.acc = 0; S.total = dist[S.dst]; S.t = 0;
  },
  onChange(S, key) { if (key !== 'speed') this.run(S); },
  draw(ctx, W, H, S, dt) {
    grid(ctx, W, H);
    S.t += dt; S.acc += dt * S.speed;
    const finished = S.k >= S.frames.length - 1;
    if (S.acc > 1) { S.acc = 0; if (!finished) S.k++; else if ((S.hold = (S.hold || 0) + 1) > 3) { S.hold = 0; S.k = 0; } }
    const f = S.frames[S.k], P = (i) => [36 + NODES[i][1] * (W - 72), 30 + NODES[i][2] * (H - 64)];
    const onPath = (a, b) => { if (!finished) return false; const i = S.path.indexOf(a), j = S.path.indexOf(b); return i >= 0 && j >= 0 && Math.abs(i - j) === 1; };
    EDGES.forEach(([a, b, w]) => {
      const [x1, y1] = P(a), [x2, y2] = P(b), hot = onPath(a, b), rel = !finished && (a === f.u || b === f.u);
      if (hot) { ctx.save(); ctx.shadowColor = COL.pink; ctx.shadowBlur = 16; line(ctx, x1, y1, x2, y2, COL.pink, 6); ctx.restore(); }
      else line(ctx, x1, y1, x2, y2, rel ? 'rgba(251,191,36,.8)' : 'rgba(148,163,184,.35)', rel ? 3 : 2);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; rr(ctx, mx - 15, my - 10, 30, 20, 6); ctx.fillStyle = '#0f172a'; ctx.fill();
      text(ctx, bn(w), mx, my + 5, { size: 12, align: 'center', color: hot ? COL.pink : COL.mute, weight: 700 });
    });
    if (finished) {
      const seg = S.path.length - 1, pr = (S.t * 0.6) % 1, idx = Math.floor(pr * seg), lt = pr * seg - idx;
      if (seg > 0) { const [x1, y1] = P(S.path[idx]), [x2, y2] = P(S.path[idx + 1]); text(ctx, '🚗', lerp(x1, x2, lt), lerp(y1, y2, lt) + 7, { size: 20, align: 'center' }); }
    }
    NODES.forEach(([nm], i) => {
      const [x, y] = P(i), isCur = i === f.u && !finished, isDone = f.done[i];
      const col = i === S.src ? COL.lime : i === S.dst ? COL.pink : isCur ? COL.amber : isDone ? COL.cyan : '#334155';
      dot(ctx, x, y, isCur ? 15 : 12, col, isCur || isDone ? 2 : 0);
      text(ctx, nm, x, y + 30, { size: 13, weight: 600, align: 'center' });
      const dv = f.dist[i]; rr(ctx, x - 20, y - 36, 40, 19, 8); ctx.fillStyle = 'rgba(7,10,26,.85)'; ctx.fill();
      text(ctx, dv === Infinity ? '∞' : bn(dv), x, y - 22, { size: 12, weight: 700, align: 'center', color: dv === Infinity ? COL.mute : COL.amber });
    });
  },
  info: (S) => `<span>শুরু: <b>${NODES[S.src][0]}</b></span><span>গন্তব্য: <b>${NODES[S.dst][0]}</b></span><span>সবচেয়ে কম সময়: <b>${S.total === Infinity ? '—' : bn(S.total) + ' মিনিট'}</b></span><span>পথ: <b>${S.path.map((i) => NODES[i][0]).join(' → ')}</b></span>`
});

/* =========================================================
   14. SUNFLOWER — golden angle
   ========================================================= */
MODULES.push({
  id: 'sunflower', cat: 'nature', icon: '🌻',
  title: 'সূর্যমুখীর সোনালি কোণ',
  tagline: 'প্রকৃতি কেন ১৩৭.৫° কোণ বেছে নেয়? ফিবোনাচ্চি সংখ্যা আর সোনালি অনুপাতের রহস্য।',
  uses: [['🌻', 'সূর্যমুখী ও ডেইজি ফুল'], ['🍍', 'আনারস ও পাইনকোন'], ['🐚', 'শামুকের খোলস'], ['🏛️', 'স্থাপত্য ও নকশা'], ['📷', 'ফটোগ্রাফি কম্পোজিশন'], ['☀️', 'সোলার প্যানেল বিন্যাস গবেষণা']],
  formula: 'r<sub>n</sub> = c √n,  θ<sub>n</sub> = n × 137.508°<br>φ = <sup>1 + √5</sup>⁄<sub>2</sub> ≈ 1.618<br>সোনালি কোণ = 360° (1 − 1/φ) ≈ 137.508°<span class="note">ফিবোনাচ্চি: ১, ১, ২, ৩, ৫, ৮, ১৩, ২১, ৩৪, ৫৫… — পাশাপাশি দুটোর অনুপাত φ-এর দিকে যায়।</span>',
  fact: 'একটি সূর্যমুখীর সর্পিলগুলো গুনলে প্রায় সবসময় পাশাপাশি দুটো ফিবোনাচ্চি সংখ্যা পাবেন — যেমন ৩৪ আর ৫৫, বা ৫৫ আর ৮৯! গাছ গণিত জানে না, কিন্তু বিবর্তন সবচেয়ে দক্ষ বিন্যাসটাই বেছে নিয়েছে।',
  steps: [
    { title: 'একটি একটি করে বীজ', text: 'ফুলের কেন্দ্র থেকে নতুন বীজ জন্মায়, প্রতিটি আগেরটার চেয়ে একটি নির্দিষ্ট কোণে ঘুরে। প্রশ্ন হলো: কোন কোণে ঘুরলে সবচেয়ে বেশি বীজ আঁটবে?', apply: (S) => { S.ang = 137.508; S.hl = false; } },
    { title: '৯০° দিলে কী হয়?', text: 'মাত্র ৪টি সোজা রেখা! মাঝখানে বিশাল ফাঁকা জায়গা নষ্ট। যেকোনো “সুন্দর” ভগ্নাংশ (যেমন ১/৪, ১/৩) দিলেই এমন রেখা তৈরি হয়।', apply: (S) => { S.ang = 90; } },
    { title: '১৩৭.৫° — সোনালি কোণ', text: '৩৬০°-কে সোনালি অনুপাতে (φ) ভাগ করলে পাই ১৩৭.৫°। φ হলো “সবচেয়ে অমূলদ” সংখ্যা — তাই বীজ কখনো একই রেখায় পড়ে না, ফাঁক না রেখে ঘনভাবে সাজে।', apply: (S) => { S.ang = 137.508; } },
    { title: 'লুকানো ফিবোনাচ্চি সর্পিল', text: 'রঙিন করে দেখুন — বীজগুলো আপনা থেকে ২১ ও ৩৪টি সর্পিল তৈরি করেছে। দুটোই ফিবোনাচ্চি সংখ্যা!', apply: (S) => { S.ang = 137.508; S.hl = true; } },
    { title: 'সামান্য ভুলেই সব নষ্ট', text: 'কোণ মাত্র ১° বদলে ১৩৭.০° বা ১৩৮.০° করে দেখুন — নকশা ভেঙে যায়, ফাঁক তৈরি হয়। প্রকৃতি কত সূক্ষ্ম গণিত মেনে চলে!', apply: (S) => { S.ang = 137; S.hl = false; } }
  ],
  controls: [
    { type: 'range', key: 'ang', label: 'ঘোরার কোণ', min: 1, max: 180, step: 0.01, unit: '°' },
    { type: 'range', key: 'max', label: 'বীজের সংখ্যা', min: 100, max: 1500, step: 50 },
    { type: 'button', label: '✨ সোনালি কোণ', act: (S) => { S.ang = 137.508; S.n = 0; } },
    { type: 'button', label: '🌈 সর্পিল দেখাও/লুকাও', act: (S) => { S.hl = !S.hl; } }
  ],
  init: () => ({ ang: 137.508, max: 800, n: 0, hl: false }),
  onChange: (S) => { S.n = 0; },
  draw(ctx, W, H, S, dt) {
    S.n = Math.min(S.max, S.n + dt * Math.max(250, S.max / 3));
    const cx = W / 2, cy = H / 2, c = (Math.min(W, H) / 2 - 14) / Math.sqrt(S.max), a = (S.ang * Math.PI) / 180;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) / 2); g.addColorStop(0, 'rgba(251,191,36,.18)'); g.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < S.n; i++) {
      const r = c * Math.sqrt(i), x = cx + r * Math.cos(i * a), y = cy + r * Math.sin(i * a), sz = Math.max(1.6, c * 0.42);
      ctx.fillStyle = S.hl ? hsl((i % 21) * (360 / 21), 85, 60) : hsl(45 - (i / S.max) * 35, 95, 62 - (i / S.max) * 12);
      ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
    }
    text(ctx, `কোণ = ${fmt(S.ang, 3)}°`, 16, 28, { size: 17, weight: 700, color: Math.abs(S.ang - 137.508) < 0.01 ? COL.lime : COL.amber });
  },
  info: (S) => `<span>কোণ: <b>${fmt(S.ang, 3)}°</b></span><span>পূর্ণ ঘূর্ণনের ভগ্নাংশ: <b>${fmt(S.ang / 360, 4)}</b></span><span>${Math.abs(S.ang - 137.508) < 0.01 ? '🌟 <b>এটাই সোনালি কোণ! সবচেয়ে ঘন বিন্যাস।</b>' : 'সোনালি কোণ থেকে পার্থক্য: <b>' + fmt(Math.abs(S.ang - 137.508), 2) + '°</b>'}</span>`
});

/* =========================================================
   15. MONTE CARLO π
   ========================================================= */
MODULES.push({
  id: 'montecarlo', cat: 'nature', icon: '🎯',
  title: 'এলোমেলো বিন্দু দিয়ে π বের করা',
  tagline: 'মন্টে কার্লো পদ্ধতি: সম্ভাবনা আর এলোমেলো সংখ্যা দিয়ে কঠিন সমস্যার সমাধান।',
  uses: [['🌦️', 'আবহাওয়া পূর্বাভাস'], ['📈', 'শেয়ার বাজারের ঝুঁকি'], ['🛡️', 'বীমা প্রিমিয়াম'], ['⚛️', 'পারমাণবিক চুল্লি নকশা'], ['🎬', 'সিনেমার আলো (রে-ট্রেসিং)'], ['💊', 'ওষুধ পরীক্ষা'], ['🎮', 'গেম AI']],
  formula: 'P(বৃত্তের ভেতরে) = <sup>বৃত্তের ক্ষেত্রফল</sup>⁄<sub>বর্গের ক্ষেত্রফল</sub> = <sup>π/4</sup>⁄<sub>1</sub><br>π ≈ 4 × <sup>ভেতরের বিন্দু</sup>⁄<sub>মোট বিন্দু</sub><span class="note">বৃহৎ সংখ্যার নিয়ম: যত বেশি চেষ্টা, ফলাফল তত সঠিক মানের কাছাকাছি।</span>',
  fact: 'এই পদ্ধতির নাম রাখা হয়েছে মোনাকোর বিখ্যাত মন্টে কার্লো ক্যাসিনোর নামে! ১৯৪০-এর দশকে বিজ্ঞানী স্তানিস্লাভ উলাম অসুস্থ অবস্থায় তাস খেলতে খেলতে এই বুদ্ধি পান।',
  steps: [
    { title: 'বর্গে এলোমেলো বিন্দু ফেলি', text: '১×১ বর্গের ভেতরে চোখ বন্ধ করে ডার্ট ছোড়ার মতো এলোমেলো বিন্দু ফেলছি। বর্গের ভেতরে একটা চতুর্থাংশ বৃত্ত আঁকা আছে।', apply: (S) => { S.speed = 5; } },
    { title: 'কতগুলো বৃত্তের ভেতরে?', text: 'যে বিন্দুর x² + y² ≤ ১, সেটা বৃত্তের ভেতরে (সবুজ)। বাকিগুলো বাইরে (গোলাপি)। ভেতরের অনুপাত হওয়া উচিত বৃত্তের ক্ষেত্রফল ÷ বর্গের ক্ষেত্রফল = π/৪।' },
    { title: 'অনুপাত × ৪ = π!', text: 'তাই π ≈ ৪ × (ভেতরের বিন্দু ÷ মোট বিন্দু)। ডান পাশে অনুমান দেখুন — প্রথমে লাফালাফি করে, তারপর ৩.১৪১৫৯…-এর কাছে স্থির হয়।', apply: (S) => { S.speed = 60; } },
    { title: 'বেশি চেষ্টা = বেশি নিখুঁত', text: 'গতি বাড়িয়ে লক্ষ বিন্দু ফেলুন। কম্পিউটার এভাবে লক্ষ লক্ষ “কাল্পনিক ভবিষ্যৎ” চালিয়ে আবহাওয়া, শেয়ার বাজার বা রোগের বিস্তার অনুমান করে।', apply: (S) => { S.speed = 200; } }
  ],
  controls: [
    { type: 'range', key: 'speed', label: 'প্রতি ফ্রেমে বিন্দু', min: 1, max: 300, step: 1 },
    { type: 'button', label: '🔄 আবার শুরু', act: (S) => { Object.assign(S, { inside: 0, total: 0, pts: [], hist: [] }); } }
  ],
  init: () => ({ speed: 20, inside: 0, total: 0, pts: [], hist: [] }),
  draw(ctx, W, H, S) {
    for (let i = 0; i < S.speed; i++) { const x = Math.random(), y = Math.random(), inn = x * x + y * y <= 1; S.total++; if (inn) S.inside++; S.pts.push([x, y, inn]); }
    if (S.pts.length > 6000) S.pts.splice(0, S.pts.length - 6000);
    const est = (4 * S.inside) / Math.max(1, S.total); if (S.total) { S.hist.push(est); if (S.hist.length > 300) S.hist.shift(); }
    const s = Math.min(H - 50, W > 620 ? W * 0.48 : W - 40), x0 = W > 620 ? 30 : (W - s) / 2, y0 = (H - s) / 2;
    rr(ctx, x0, y0, s, s, 4); ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill(); ctx.strokeStyle = COL.axis; ctx.lineWidth = 1.5; ctx.stroke();
    S.pts.forEach(([x, y, inn]) => { ctx.fillStyle = inn ? 'rgba(163,230,53,.85)' : 'rgba(236,72,153,.85)'; ctx.fillRect(x0 + x * s - 1.2, y0 + s - y * s - 1.2, 2.4, 2.4); });
    ctx.save(); ctx.shadowColor = COL.cyan; ctx.shadowBlur = 10; ctx.strokeStyle = COL.cyan; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x0, y0 + s, s, -Math.PI / 2, 0); ctx.stroke(); ctx.restore();
    if (W > 620) {
      const gx = x0 + s + 40, gw = W - gx - 20;
      text(ctx, 'π ≈', gx, y0 + 40, { size: 26, weight: 700, color: COL.mute, font: 'serif' });
      text(ctx, fmt(est, 5), gx + 56, y0 + 42, { size: 36, weight: 800, color: COL.amber });
      text(ctx, `আসল π = ৩.১৪১৫৯…   ভুল: ${fmt(Math.abs(est - Math.PI), 5)}`, gx, y0 + 70, { size: 13, color: COL.mute });
      const gt = y0 + 100, gb = y0 + s - 10, lo = 2.9, hi = 3.4, Y = (v) => gb - ((clamp(v, lo, hi) - lo) / (hi - lo)) * (gb - gt);
      rr(ctx, gx - 6, gt - 6, gw + 12, gb - gt + 12, 10); ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill();
      line(ctx, gx, Y(Math.PI), gx + gw, Y(Math.PI), 'rgba(34,211,238,.7)', 1.5, [5, 5]); text(ctx, 'π', gx + gw - 10, Y(Math.PI) - 6, { size: 14, color: COL.cyan, font: 'serif' });
      ctx.beginPath(); ctx.strokeStyle = COL.amber; ctx.lineWidth = 2;
      S.hist.forEach((v, i) => { const xx = gx + (i / 300) * gw; i ? ctx.lineTo(xx, Y(v)) : ctx.moveTo(xx, Y(v)); }); ctx.stroke();
    } else text(ctx, `π ≈ ${fmt(est, 5)}`, W / 2, y0 - 8, { size: 18, weight: 700, color: COL.amber, align: 'center' });
  },
  info: (S) => `<span>মোট বিন্দু: <b>${fmt(S.total)}</b></span><span>বৃত্তের ভেতরে: <b>${fmt(S.inside)}</b></span><span>π-এর অনুমান: <b>${fmt((4 * S.inside) / Math.max(1, S.total), 5)}</b></span>`
});

window.MV = { MODULES, CATS, bn, fmt };
