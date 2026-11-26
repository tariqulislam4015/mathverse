/* =========================================================
   MathVerse — shared drawing helpers (used by all lab modules)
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

