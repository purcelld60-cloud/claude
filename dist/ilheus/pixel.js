/* Capítulo 3 · Ilhéus — kit de formas em pixel (nada de círculo liso, degradê liso ou linha fina).
   Tudo vira bloquinho alinhado numa grade (s = tamanho do "pixel", 4 por padrão):
   - disco / elipse / anel / anelElipse: círculos em degrau;
   - linha / curva / curva3: linhas de blocos (Bresenham por passos);
   - brilho: luz em anéis de pixel (sem gradiente), vinheta: borda escura em faixas;
   - faixas: degradê em faixas com pontilhado; pontilhado: xadrez de transparência;
   - nuvem / fumaca / moita / copa: formas orgânicas em pixel;
   - furoDisco: escuridão com buraco em degrau (lanterna / mira). */
(() => {
  'use strict';
  if (window.IlheusPx) return;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const g = (v, s) => Math.round(v / s) * s;
  const R = (c, x, y, w, h, col) => { if (col) c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };

  // linhas horizontais de uma elipse cheia, em degrau
  function faixasElipse(cx, cy, rx, ry, s) {
    const out = [], X = g(cx, s), Y = g(cy, s); rx = Math.max(s / 2, rx); ry = Math.max(s / 2, ry);
    for (let y = -Math.ceil(ry / s) * s; y < ry; y += s) { const yy = (y + s / 2) / ry; if (yy * yy > 1) continue; const hw = g(rx * Math.sqrt(1 - yy * yy), s); if (hw <= 0) continue; out.push([X - hw, Y + y, hw * 2, s]); }
    return out;
  }
  function caminho(c, cx, cy, rx, ry, s = 4) { for (const [x, y, w, h] of faixasElipse(cx, cy, rx, ry, s)) c.rect(x, y, w, h); }
  function elipse(c, cx, cy, rx, ry, col, s = 4) { c.fillStyle = col; c.beginPath(); caminho(c, cx, cy, rx, ry, s); c.fill(); }
  const disco = (c, cx, cy, r, col, s = 4) => elipse(c, cx, cy, r, r, col, s);
  function anelElipse(c, cx, cy, rx, ry, esp, col, s = 4) {
    c.fillStyle = col; c.beginPath(); const X = g(cx, s), Y = g(cy, s), irx = rx - esp, iry = ry - esp;
    for (let y = -Math.ceil(ry / s) * s; y < ry; y += s) { const m = y + s / 2, yy = m / ry; if (yy * yy > 1) continue; const hw = g(rx * Math.sqrt(1 - yy * yy), s);
      const yi = irx > 0 && iry > 0 ? m / iry : 2, hi = yi * yi < 1 ? g(irx * Math.sqrt(1 - yi * yi), s) : 0;
      if (hi <= 0) c.rect(X - hw, Y + y, hw * 2, s); else { c.rect(X - hw, Y + y, Math.max(s, hw - hi), s); c.rect(X + hi, Y + y, Math.max(s, hw - hi), s); } }
    c.fill();
  }
  const anel = (c, cx, cy, r, esp, col, s = 4) => anelElipse(c, cx, cy, r, r, esp, col, s);
  // arco de anel (só uma parte do círculo), a0..a1 em radianos
  function arco(c, cx, cy, r, a0, a1, col, s = 4) { const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r / s)); c.fillStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; c.rect(g(cx + Math.cos(a) * r, s) - s / 2, g(cy + Math.sin(a) * r, s) - s / 2, s, s); } c.fill(); }
  function linha(c, x0, y0, x1, y1, col, s = 4) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / s)); c.fillStyle = col; c.beginPath(); let lx = null, ly = null; for (let i = 0; i <= n; i++) { const x = g(x0 + (x1 - x0) * i / n, s), y = g(y0 + (y1 - y0) * i / n, s); if (x === lx && y === ly) continue; lx = x; ly = y; c.rect(x - s / 2, y - s / 2, s, s); } c.fill(); }
  function curva(c, x0, y0, qx, qy, x1, y1, col, s = 4) { const L = Math.hypot(qx - x0, qy - y0) + Math.hypot(x1 - qx, y1 - qy), n = Math.max(2, Math.ceil(L / s)); c.fillStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; c.rect(g(u * u * x0 + 2 * u * t * qx + t * t * x1, s) - s / 2, g(u * u * y0 + 2 * u * t * qy + t * t * y1, s) - s / 2, s, s); } c.fill(); }
  function curva3(c, x0, y0, ax, ay, bx, by, x1, y1, col, s = 4) { const L = Math.hypot(ax - x0, ay - y0) + Math.hypot(bx - ax, by - ay) + Math.hypot(x1 - bx, y1 - by), n = Math.max(2, Math.ceil(L / s)); c.fillStyle = col; c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; const x = u * u * u * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x1, y = u * u * u * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y1; c.rect(g(x, s) - s / 2, g(y, s) - s / 2, s, s); } c.fill(); }
  // contorno de retângulo em blocos (no lugar de strokeRect)
  function moldura(c, x, y, w, h, col, s = 2) { R(c, x, y, w, s, col); R(c, x, y + h - s, w, s, col); R(c, x, y, s, h, col); R(c, x + w - s, y, s, h); }
  // luz em anéis concêntricos de pixel (no lugar de createRadialGradient). rgb = '255,240,160'
  function brilho(c, cx, cy, r, rgb, a = .5, s = 4, aneis = 5) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = aneis; k >= 1; k--) { c.globalAlpha = 1; elipse(c, cx, cy, r * k / aneis, r * k / aneis, `rgba(${rgb},${(a / aneis).toFixed(3)})`, s); } c.restore(); }
  function brilhoElipse(c, cx, cy, rx, ry, rgb, a = .5, s = 4, aneis = 4) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = aneis; k >= 1; k--) elipse(c, cx, cy, rx * k / aneis, ry * k / aneis, `rgba(${rgb},${(a / aneis).toFixed(3)})`, s); c.restore(); }
  // borda escura em faixas (no lugar da vinheta radial)
  function vinheta(c, W, H, a = .6, s = 8, n = 7) { for (let k = 0; k < n; k++) { const q = (1 - k / n), col = `rgba(0,0,0,${(a * q * q / 1.6).toFixed(3)})`, i = k * s; c.fillStyle = col; c.fillRect(i, i, W - i * 2, s); c.fillRect(i, H - i - s, W - i * 2, s); c.fillRect(i, i + s, s, H - i * 2 - s * 2); c.fillRect(W - i - s, i + s, s, H - i * 2 - s * 2); } }
  // degradê vertical em faixas, com uma fileira pontilhada entre cada cor
  function faixas(c, x, y, w, h, cores, s = 4) { const n = cores.length, bh = h / n; for (let i = 0; i < n; i++) { R(c, x, y + i * bh, w, bh + 1, cores[i]); if (i < n - 1) { c.fillStyle = cores[i + 1]; c.beginPath(); for (let k = 0; k < w; k += s * 2) c.rect(x + k, y + (i + 1) * bh - s, s, s); for (let k = s; k < w; k += s * 2) c.rect(x + k, y + (i + 1) * bh - s * 2, s, s); c.fill(); } } }
  function pontilhado(c, x, y, w, h, col, s = 4) { c.fillStyle = col; c.beginPath(); for (let j = 0; j < h; j += s) for (let i = ((j / s) % 2) * s; i < w; i += s * 2) c.rect(x + i, y + j, s, s); c.fill(); }
  // nuvem de pixel: bolhas em degrau + base reta + luz em cima e sombra embaixo
  function nuvem(c, x, y, w, cor = '#f4f8ff', sombra = '#c8d4e8', luz = '#ffffff', s = 4, sem = 0) {
    const h = w * .32, n = 3 + Math.floor(hash(sem) * 3);
    for (let i = 0; i < n; i++) { const bx = x + w * (.18 + .64 * i / Math.max(1, n - 1)), r = h * (.45 + hash(sem + i + 1) * .45); elipse(c, bx, y + h * .2 + s, r * 1.1, r, sombra, s); }
    for (let i = 0; i < n; i++) { const bx = x + w * (.18 + .64 * i / Math.max(1, n - 1)), r = h * (.45 + hash(sem + i + 1) * .45); elipse(c, bx, y + h * .2 - s, r * 1.05, r * .92, cor, s); if (luz) R(c, g(bx - r * .4, s), g(y + h * .2 - r * .75, s), g(r * .5, s), s, luz); }
    R(c, g(x + w * .08, s), g(y + h * .45, s), g(w * .84, s), s * 2, sombra);
  }
  // fumaça: bolhas de pixel; rgb sem alfa, a = alfa
  function fumaca(c, x, y, r, rgb, a, s = 4) { if (a <= .01 || r < 1) return; elipse(c, x, y, r, r * .9, `rgba(${rgb},${a.toFixed(3)})`, s); R(c, g(x - r * .4, s), g(y - r * .6, s), g(r * .5, s), s, `rgba(255,255,255,${(a * .15).toFixed(3)})`); }
  // copa de árvore / moita em pixel com textura de folhas
  function copa(c, cx, cy, rx, ry, cor, escuro, claro, s = 4, sem = 0) {
    elipse(c, cx, cy + s, rx, ry, escuro, s); elipse(c, cx - s, cy - s, rx * .92, ry * .85, cor, s);
    c.fillStyle = claro; c.beginPath(); for (let i = 0; i < Math.ceil(rx * ry / 90); i++) { const a = hash(sem + i) * Math.PI * 2, d = Math.sqrt(hash(sem + i + 50)) * .8; const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; if (y < cy + ry * .2) c.rect(g(x, s), g(y, s), s * (1 + (i % 2)), s); } c.fill();
    c.fillStyle = escuro; c.beginPath(); for (let i = 0; i < Math.ceil(rx * ry / 140); i++) { const a = hash(sem + i + 90) * Math.PI * 2, d = Math.sqrt(hash(sem + i + 140)) * .85; c.rect(g(cx + Math.cos(a) * rx * d, s), g(cy + Math.sin(a) * ry * d, s), s, s); } c.fill();
  }
  // tudo escuro menos um buraco em degrau (lanterna). Pode receber vários buracos [{x,y,r}]
  function furoDisco(c, W, H, furos, col, s = 6) { c.save(); c.fillStyle = col; c.beginPath(); c.rect(0, 0, W, H); for (const f of furos) caminho(c, f.x, f.y, f.r, f.ry || f.r, s); c.fill('evenodd'); c.restore(); }
  // raio de pixel em zigue-zague
  function raio(c, x0, y0, x1, y1, col, s = 4, sem = 0, zig = 24) { const n = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 30)); let px = x0, py = y0; for (let i = 1; i <= n; i++) { const t = i / n, nx = x0 + (x1 - x0) * t + (i < n ? (hash(sem + i) - .5) * zig * 2 : 0), ny = y0 + (y1 - y0) * t + (i < n ? (hash(sem + i + 9) - .5) * zig : 0); linha(c, px, py, nx, ny, col, s); px = nx; py = ny; } }

  // polígono preenchido em degrau (linha a linha), no lugar de moveTo/lineTo/fill
  function poli(c, pts, col, s = 1) { if (col) c.fillStyle = col; let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } y0 = Math.floor(y0 / s) * s; c.beginPath();
    for (let y = y0; y < y1; y += s) { const m = y + s / 2, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= m && b[1] > m) || (b[1] <= m && a[1] > m)) xs.push(a[0] + (b[0] - a[0]) * (m - a[1]) / (b[1] - a[1])); } xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.round(xs[i] / s) * s, xb = Math.round(xs[i + 1] / s) * s; if (xb > xa) c.rect(xa, y, xb - xa, s); } } c.fill(); }
  window.IlheusPx = Object.freeze({ poli, R, g, hash, faixasElipse, caminho, elipse, disco, anel, anelElipse, arco, linha, curva, curva3, moldura, brilho, brilhoElipse, vinheta, faixas, pontilhado, nuvem, fumaca, copa, furoDisco, raio });
})();
