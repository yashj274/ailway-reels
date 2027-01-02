(()=>{
window.W ||= {};
W.beat = .525;
W.plan = { v: 1,
  palette: ['ground', 'main', 'second', 'accent', 'night', 'deep', 'key', 'lamp', 'dawn'],
  scenes: [
    { id: 'ask', set: 'city', note: 'A phone at night; the message lifts off it', cam: { zoom: 1 }, things: [] },
    { id: 'shop', set: 'street', note: 'The shut shop; the message goes in at the slot and the camera follows it', cam: { zoom: 1 }, things: [] },
    { id: 'machine', set: 'keys', note: 'Racing over the keys', cam: { zoom: 1 }, things: [] },
    { id: 'read', set: 'panel', note: 'Three keys press in turn', cam: { zoom: 1 }, things: [] },
    { id: 'reply', set: 'keys', note: 'The answer leaves, the customer says yes', cam: { zoom: 1 }, things: [] },
    { id: 'order', set: 'street', note: 'Morning; the shutter rolls up on the order', cam: { zoom: 1 }, things: [] },
    { id: 'end', set: 'card', note: 'Ailway Solutions', cam: { zoom: 1 }, things: [] } ] };

})();
(()=>{
window.W ||= {};
// tones, finish and the travelling message
W.finish = (c, f, v = .34) => { FX.bloom(c, f, .22); FX.vignette(c, f, v, W.col('night')); FX.grain(c, f, .03); };
W.place2 = (el, x, y, s = 1, turn = 0, a = 1) => { el.style.opacity = a; el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${turn}deg) scale(${s})`; };
W.message = (kit, into, text, label) => {
  const halo = kit.el('div', { class: 'halo' }), box = kit.el('div', { class: 'msg', attrs: { 'data-name': label || 'Message' } });
  const p = kit.el('p', { text }); box.append(p); into.append(halo, box);
  return (x, y, s, turn = 0, a = 1, glow = 1) => { W.place2(halo, x, y, s, 0, a * glow); W.place2(box, x, y, s, turn, a); };
};
// a soft night city, far out of focus
W.city = (c, d, f) => {
  const w = f.W * 1.16, h = f.H, r0 = 'city' + d.warm;
  c.fillStyle = FX.lin(c, 0, 0, 0, h, W.col('night'), [.5, W.col('ground')], [1, FX.mixHex(W.col('deep'), W.col('main'), .25)]); c.fillRect(0, 0, f.W, h);
  c.drawImage(FX.lens(r0, f, w, h, 20, g => {
    const r = FX.rng(11);
    for (let row = 0; row < 4; row++) for (let x = -40; x < w;) {
      const bw = 90 + r() * 150, bh = 300 + r() * 620 - row * 60, y = h * (.74 + row * .09) - bh, col = FX.mixHex(W.col('ground'), W.col('night'), .25 + row * .2);
      g.fillStyle = FX.lin(g, x, y, x + bw, y, FX.shade(col, .1), FX.shade(col, -.25)); g.fillRect(x, y, bw, h);
      for (let wy = y + 26; wy < h; wy += 46) for (let wx = x + 16; wx < x + bw - 22; wx += 36) { const k = r(); if (k > .44) continue;
        g.fillStyle = k < .14 ? W.col('lamp') : k < .2 ? W.col('dawn') : FX.mixHex(W.col('accent'), W.col('main'), r()); g.globalAlpha = .5 + r() * .5; g.fillRect(wx, wy, 16, 22); g.globalAlpha = 1; }
      x += bw + r() * 26;
    }
    for (let i = 0; i < 46; i++) { g.fillStyle = [W.col('lamp'), W.col('accent'), W.col('dawn')][r() * 3 | 0]; g.globalAlpha = .8; g.beginPath(); g.arc(r() * w, h * (.62 + r() * .36), 5 + r() * 9, 0, FX.TAU); g.fill(); g.globalAlpha = 1; }
  }), (f.W - w) / 2 - (d.x || 0), d.y || 0, w, h);
};

})();
(()=>{
window.W ||= {};
// the shop front. Everything in film pixels, zoomed about the slot at 540, 1180
W.SLOT = [540, 1180];
W.shopGoods = f => W.layer('goods', f, 760, 660, g => {
  const r = FX.rng(5), wood = FX.mixHex(W.col('lamp'), W.col('ink'), .55);
  g.fillStyle = FX.lin(g, 0, 0, 0, 660, FX.mixHex(W.col('lamp'), W.col('dawn'), .5), FX.mixHex(W.col('lamp'), W.col('ink'), .35)); g.fillRect(0, 0, 760, 660);
  FX.glow(g, 380, 40, 460, W.col('dawn'), .8);
  const cols = ['main', 'accent', 'second', 'deep', 'lamp', 'dawn', 'ok'];
  for (let s = 0; s < 3; s++) { const y = 130 + s * 132;
    for (let x = 34; x < 700;) { const w = 84 + r() * 22, n = 3 + (r() * 3 | 0), base = cols[r() * cols.length | 0];
      for (let i = 0; i < n; i++) { const col = FX.mixHex(W.col(base), W.col(cols[r() * cols.length | 0]), r() * .25), yy = y - 20 - i * 19; g.fillStyle = FX.lin(g, x, yy, x, yy + 19, FX.shade(col, .18), FX.shade(col, -.22)); g.beginPath(); g.roundRect(x + r() * 4, yy, w - r() * 6, 18, 8); g.fill(); }
      x += w + 16 + r() * 12; }
    g.fillStyle = FX.rgba(W.col('ink'), .35); g.fillRect(16, y + 16, 728, 16); g.fillStyle = FX.lin(g, 0, y, 0, y + 18, FX.shade(wood, .25), FX.shade(wood, -.15)); g.fillRect(16, y, 728, 18); }
  // counter
  g.fillStyle = FX.rgba(W.col('ink'), .3); g.fillRect(0, 452, 760, 30);
  g.fillStyle = FX.lin(g, 0, 470, 0, 660, W.col('main'), W.col('deep')); g.fillRect(0, 494, 760, 166);
  for (let x = 30; x < 740; x += 88) { g.fillStyle = FX.rgba(W.col('second'), .1); g.beginPath(); g.roundRect(x, 520, 70, 116, 8); g.fill(); }
  g.fillStyle = FX.lin(g, 0, 470, 0, 498, FX.shade(wood, .4), FX.shade(wood, .05)); g.fillRect(-4, 470, 768, 28);
});
W.shop = (c, d, f) => {   // d: zoom, open 0..1, day 0..1, slot 0..1
  const day = d.day, mix = (a, b) => FX.mixHex(W.col(a), W.col(b), day), [sx, sy] = W.SLOT, zo = d.zoom;
  // sky
  c.fillStyle = FX.lin(c, 0, 0, 0, 1500, FX.mixHex(W.col('night'), W.col('main'), day * .75), [.55, FX.mixHex(W.col('ground'), W.col('accent'), day * .8)], [1, FX.mixHex(W.col('deep'), W.col('dawn'), day)]); c.fillRect(0, 0, f.W, f.H);
  if (day < 1) { const r = FX.rng(8); for (let i = 0; i < 70; i++) { c.fillStyle = FX.rgba(W.col('second'), (1 - day) * (.25 + r() * .5)); c.beginPath(); c.arc(r() * 1080, r() * 560, 1 + r() * 2, 0, FX.TAU); c.fill(); } }
  if (day > 0) FX.glow(c, 900, 560, 760, W.col('dawn'), .75 * day);
  c.save(); c.translate(540 + (1 - 1) * 0, 960); c.scale(zo, zo); c.translate(-540 - (sx - 540) * Math.min(1, zo - 1), -960 - (sy - 960) * Math.min(1, (zo - 1)));
  // neighbours, paler
  { const r = FX.rng(21); for (const [x, w, y] of [[-260, 330, 470], [1010, 360, 540], [-560, 300, 620], [1370, 300, 430]]) { const col = FX.mixHex(FX.mixHex(W.col('deep'), W.col('night'), .55), FX.mixHex(W.col('dawn'), W.col('accent'), .55), day * .75);
      c.fillStyle = FX.lin(c, x, 0, x + w, 0, FX.shade(col, .06), FX.shade(col, -.12)); c.fillRect(x, y, w, 1100);
      for (let yy = y + 60; yy < 1260; yy += 150) for (let xx = x + 40; xx < x + w - 70; xx += 110) { const on = r() > .68; c.fillStyle = on ? FX.mixHex(W.col('lamp'), W.col('accent'), day) : FX.shade(col, -.25); c.beginPath(); c.roundRect(xx, yy, 62, 84, 6); c.fill(); } } }
  // wall
  const wall = FX.mixHex(FX.mixHex(W.col('deep'), W.col('ground'), .35), FX.mixHex(W.col('paper'), W.col('accent'), .22), day);
  c.fillStyle = FX.lin(c, 70, 0, 1010, 0, FX.shade(wall, .05), FX.shade(wall, -.12)); c.fillRect(70, 520, 940, 990);
  c.strokeStyle = FX.rgba(W.col('night'), .12); c.lineWidth = 2; for (let y = 860; y < 1500; y += 44) { c.beginPath(); c.moveTo(70, y); c.lineTo(160, y); c.moveTo(920, y); c.lineTo(1010, y); c.stroke(); }
  c.fillStyle = FX.shade(wall, -.2); c.fillRect(56, 506, 968, 22);
  // sign board
  c.fillStyle = FX.rgba(W.col('night'), .35); c.fillRect(132, 556, 828, 138);
  c.fillStyle = FX.lin(c, 0, 545, 0, 690, FX.shade(W.col('main'), -.1 - .35 * (1 - day)), FX.shade(W.col('deep'), -.1)); c.beginPath(); c.roundRect(124, 545, 832, 138, 14); c.fill();
  c.strokeStyle = FX.rgba(W.col('accent'), .55); c.lineWidth = 4; c.beginPath(); c.roundRect(134, 555, 812, 118, 9); c.stroke();
  // the opening: goods behind, then the shutter
  c.save(); c.beginPath(); c.rect(160, 800, 760, 660); c.clip();
  c.drawImage(W.shopGoods(f), 160, 800, 760, 660);
  if (d.open > 0) FX.glow(c, 540, 900, 560, W.col('dawn'), .35);
  const H = 662 * (1 - d.open), col = FX.mixHex(FX.mixHex(W.col('main'), W.col('night'), .62), FX.mixHex(W.col('accent'), W.col('main'), .45), day);
  for (let y = H; y > -34; y -= 33) { c.fillStyle = FX.lin(c, 0, 800 + y - 33, 0, 800 + y, FX.shade(col, .26), [.25, FX.shade(col, .08)], [.8, FX.shade(col, -.2)], [1, FX.shade(col, -.5)]); c.fillRect(160, 800 + y - 33, 760, 33.5); }
  c.fillStyle = FX.shade(col, -.35); c.fillRect(160, 800 + H - 12, 760, 16);
  c.fillStyle = FX.lin(c, 160, 0, 920, 0, FX.rgba(W.col('night'), .5), [.12, FX.rgba(W.col('night'), 0)], [.88, FX.rgba(W.col('night'), 0)], [1, FX.rgba(W.col('night'), .5)]); c.fillRect(160, 800, 760, 660);
  c.fillStyle = FX.lin(c, 0, 800, 0, 900, FX.rgba(W.col('night'), .6), FX.rgba(W.col('night'), 0)); c.fillRect(160, 800, 760, 100);
  c.restore();
  // the slot
  if (d.open < .02) { c.fillStyle = FX.shade(col, .3); c.beginPath(); c.roundRect(sx - 190, sy - 48, 380, 96, 24); c.fill();
    c.fillStyle = FX.lin(c, 0, sy - 30, 0, sy + 30, W.col('night'), FX.mixHex(W.col('night'), W.col('main'), d.slot)); c.beginPath(); c.roundRect(sx - 166, sy - 28, 332, 56, 16); c.fill();
    if (d.slot > 0) { FX.glow(c, sx, sy, 420, W.col('accent'), .7 * d.slot); c.fillStyle = FX.rgba(FX.shade(W.col('accent'), .4), d.slot); c.beginPath(); c.roundRect(sx - 160, sy - 20, 320, 40, 12); c.fill(); } }
  // awning
  c.fillStyle = FX.rgba(W.col('night'), .35); c.fillRect(120, 800, 840, 46);
  for (let i = 0; i < 12; i++) { const x = 104 + i * 72.7, k = i % 2 ? W.col('main') : W.col('paper'), q = FX.mixHex(FX.mixHex(k, W.col('night'), .5), k, .15 + .85 * day);
    c.fillStyle = FX.lin(c, 0, 690, 0, 826, FX.shade(q, .08), FX.shade(q, -.16)); c.beginPath(); c.moveTo(x + 14 - i * 1.6, 690); c.lineTo(x + 86 - i * 1.6, 690); c.lineTo(x + 72.7, 790); c.arc(x + 36.3, 790, 36.3, 0, Math.PI); c.closePath(); c.fill(); }
  // pavement
  c.fillStyle = FX.lin(c, 0, 1500, 0, 1960, FX.mixHex(FX.mixHex(W.col('deep'), W.col('night'), .4), FX.mixHex(W.col('paper'), W.col('accent'), .35), day), FX.mixHex(W.col('night'), FX.mixHex(W.col('accent'), W.col('main'), .4), day)); c.fillRect(-600, 1500, 2300, 900);
  c.fillStyle = FX.mixHex(FX.mixHex(W.col('deep'), W.col('main'), .25), W.col('paper'), day); c.fillRect(-600, 1492, 2300, 18);
  c.strokeStyle = FX.rgba(W.col('night'), .22); c.lineWidth = 3; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(540 + i * 120, 1512); c.lineTo(540 + i * 260, 2000); c.stroke(); } for (const y of [1590, 1720]) { c.beginPath(); c.moveTo(-600, y); c.lineTo(1700, y); c.stroke(); }
  // step, plant pots
  c.fillStyle = FX.lin(c, 0, 1460, 0, 1506, FX.shade(wall, .1), FX.shade(wall, -.25)); c.fillRect(140, 1460, 800, 46);
  for (const x of [112, 968]) { c.fillStyle = FX.rgba(W.col('night'), .35); c.beginPath(); c.ellipse(x, 1508, 62, 12, 0, 0, FX.TAU); c.fill();
    const r = FX.rng(x), leaf = FX.mixHex(FX.mixHex(W.col('ok'), W.col('night'), .6), W.col('ok'), day); for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (r() - .5) * 2, l = 60 + r() * 62, sway = W.air.sway(x, 1400, f.T, { hz: .8, n: i }) * 9; c.fillStyle = FX.shade(leaf, r() * .3 - .18); c.save(); c.translate(x, 1420); c.rotate(a + Math.PI / 2 + sway * .01); c.beginPath(); c.ellipse(0, -l / 2, 12, l / 2, 0, 0, FX.TAU); c.fill(); c.restore(); }
    const pot = FX.mixHex(FX.mixHex(W.col('lamp'), W.col('night'), .6), W.col('lamp'), day); c.fillStyle = FX.lin(c, x - 46, 0, x + 46, 0, FX.shade(pot, .15), FX.shade(pot, -.3)); c.beginPath(); c.moveTo(x - 46, 1416); c.lineTo(x + 46, 1416); c.lineTo(x + 34, 1508); c.lineTo(x - 34, 1508); c.closePath(); c.fill(); }
  // the street lamp's pool at night
  if (day < 1) { c.save(); c.globalCompositeOperation = 'lighter'; FX.glow(c, 540, 1540, 620, W.col('main'), .26 * (1 - day)); FX.glow(c, 540, 560, 520, W.col('accent'), .2 * (1 - day)); c.restore(); }
  c.restore();
  if (d.fill > 0) { c.fillStyle = FX.rgba(W.col('main'), d.fill); c.fillRect(0, 0, f.W, f.H); FX.glow(c, 540, 960, 900, W.col('accent'), .8 * d.fill); }
};
// HTML that sits on the shop follows the same zoom
W.shopView = (el, zo) => { const k = Math.min(1, zo - 1); el.style.transformOrigin = '0 0'; el.style.transform = `translate(540px, 960px) scale(${zo}) translate(${-540 - (W.SLOT[0] - 540) * k}px, ${-960 - (W.SLOT[1] - 960) * k}px)`; };

})();
(()=>{
window.W ||= {};
W.air = FX.nature(kit);

})();
(()=>{
window.W ||= {};
// a dark floor of keys that runs to the horizon. d: go (distance travelled), lit 0..1, zb (the message's depth), hz
W.keys = (c, d, f) => {
  const P = 168, F = 900, H = 350, hz = d.hz ?? 600, zb = d.zb ?? 640, far = FX.mixHex(W.col('ground'), W.col('deep'), .5), off = ((d.go % P) + P) % P, base = Math.floor(d.go / P);
  c.fillStyle = FX.lin(c, 0, 0, 0, hz + 120, W.col('night'), [.7, W.col('ground')], [1, FX.mixHex(W.col('deep'), W.col('main'), .35)]); c.fillRect(0, 0, f.W, f.H);
  FX.glow(c, 540, hz + 10, 760, W.col('main'), .5); FX.glow(c, 540, hz + 20, 300, W.col('accent'), .4);
  c.fillStyle = W.col('night'); c.fillRect(0, hz + 90, f.W, f.H);
  const Y = (z, h) => hz + (H - h) * F / z, X = (x, z) => 540 + x * F / z;
  const quad = (a, b, e, g) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.lineTo(g[0], g[1]); c.closePath(); };
  c.lineJoin = 'round';
  for (let k = 25; k >= 0; k--) {
    const z1 = k * P - off + 40 + P - 20, z0 = Math.max(130, z1 - P + 20), id = base + k; if (z1 < 160) continue;
    const fog = Math.min(1, Math.max(0, (z0 - 700) / 3000)), n = Math.min(9, Math.ceil(540 * z0 / F / P) + 1), zc = (z0 + z1) / 2;
    for (let j = n; j >= 0; j--) for (const q of j ? [-j, j] : [0]) {
      const s = q ? FX.hash(id * 31 + q * 7 + 3) : .5, s2 = q ? FX.hash(id * 17 + q * 53 + 9) : .5, x0 = q * P - P / 2 + 10, x1 = x0 + P - 20, xc = q * P;
      const near = Math.exp(-((xc * xc) / 32000 + (zc - zb) ** 2 / 42000)), wake = zc < zb ? Math.exp(-(xc * xc) / 9000) * Math.exp((zc - zb) / 900) : 0, glow = d.lit * Math.max(near, wake * .8);
      const press = d.lit * Math.exp(-((xc * xc) / 5000 + (zc - zb) ** 2 / 12000)), h = 30 + s * 34 - 34 * press, amber = s2 > .955, blue = s2 > .8 && !amber;
      let top = FX.mixHex(W.col('key'), W.col('night'), .15 + s * .4); if (blue) top = FX.mixHex(W.col('main'), W.col('key'), .35); if (amber) top = FX.mixHex(W.col('lamp'), W.col('key'), .15);
      top = FX.mixHex(top, FX.shade(W.col('accent'), .15), Math.min(.92, glow)); top = FX.mixHex(top, far, fog * .85);
      const A = [X(x0, z0), Y(z0, h)], B = [X(x1, z0), Y(z0, h)], C = [X(x1, z1), Y(z1, h)], D = [X(x0, z1), Y(z1, h)], r = Math.min(20, 15 * F / z0 * .5);
      if (q) { const sx = q > 0 ? x0 : x1; c.fillStyle = FX.shade(top, -.42); quad([X(sx, z0), Y(z0, h)], [X(sx, z1), Y(z1, h)], [X(sx, z1), Y(z1, 0)], [X(sx, z0), Y(z0, 0)]); c.fill(); }
      c.fillStyle = FX.shade(top, -.55); quad(A, B, [B[0], Y(z0, 0)], [A[0], Y(z0, 0)]); c.fill();
      c.fillStyle = c.strokeStyle = top; c.lineWidth = r; quad(A, B, C, D); c.fill(); c.stroke();
      if (z0 < 2400) { c.strokeStyle = FX.rgba(FX.shade(top, .5), .5 * (1 - fog)); c.lineWidth = Math.max(1, 2.4 * 500 / z0); c.beginPath(); c.moveTo(D[0], D[1]); c.lineTo(C[0], C[1]); c.stroke(); }
      if (z0 < 1700 && s > .25) { const m = s2 * 3 | 0, zm = zc, px = F / zm, mx = X(xc, zm), my = Y(zm, h); c.fillStyle = FX.rgba(glow > .5 ? W.col('ground') : W.col('accent'), .7 * (1 - fog)); c.beginPath();
        if (m === 0) c.ellipse(mx, my, 11 * px, 11 * px * H / zm, 0, 0, FX.TAU); else if (m === 1) c.rect(mx - 30 * px, my - 2.4 * px, 60 * px, 4.8 * px); else { c.rect(mx - 24 * px, my - 11 * px, 48 * px, 4 * px); c.rect(mx - 24 * px, my + 5 * px, 30 * px, 4 * px); } c.fill(); }
    }
  }
  if (d.lit > 0) FX.glow(c, 540, Y(zb, 0), 430, W.col('accent'), .32 * d.lit);
};

})();
(()=>{
// the four jobs, their colours and the row of keys that runs through the film
const W = window.W, FX = window.FX;
W.JOB = { shop: '#2f7be0', clinic: '#17a587', office: '#f0873a', study: '#7c5cf2' };
W.JOBS = ['shop', 'clinic', 'office', 'study'];
W.KEYX = i => 540 + (i - 1.5) * 226;
W.KEYY = 1420;
W.rr = (c, x, y, w, h, r, a, b) => { c.fillStyle = b ? FX.lin(c, 0, y, 0, y + h, a, b) : a; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
W.icon = (c, k, col) => {   // drawn round 0, 0 in a box of 90
  c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round';
  if (k === 'shop') { c.beginPath(); c.moveTo(-36, -14); c.lineTo(36, -14); c.lineTo(42, 42); c.lineTo(-42, 42); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, -14, 20, Math.PI, 0); c.stroke(); }
  if (k === 'clinic') { c.beginPath(); c.roundRect(-14, -42, 28, 84, 7); c.fill(); c.beginPath(); c.roundRect(-42, -14, 84, 28, 7); c.fill(); }
  if (k === 'office') { c.beginPath(); c.roundRect(-33, -42, 66, 84, 9); c.stroke(); c.lineWidth = 8; for (const y of [-16, 4, 22]) { c.beginPath(); c.moveTo(-14, y); c.lineTo(y > 20 ? 4 : 14, y); c.stroke(); } }
  if (k === 'study') { c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(-22, -40, -44, -32); c.lineTo(-44, 30); c.quadraticCurveTo(-22, 22, 0, 38); c.quadraticCurveTo(22, 22, 44, 30); c.lineTo(44, -32); c.quadraticCurveTo(22, -40, 0, -24); c.lineTo(0, 38); c.stroke(); }
  c.restore();
};
// d.on: which key is lit (-1 none), d.press 0..1, d.rise 0..1, d.done: keys already used
W.row = (c, d) => {
  const up = (1 - (d.rise ?? 1)) * 640;
  c.fillStyle = FX.lin(c, 0, 1210, 0, 1920, 'rgba(3,11,38,0)', [.3, 'rgba(3,11,38,.9)'], [1, 'rgba(3,11,38,1)']); c.globalAlpha = d.rise ?? 1; c.fillRect(0, 1210, 1080, 710); c.globalAlpha = 1;
  W.JOBS.forEach((k, i) => {
    const x = W.KEYX(i), on = i === d.on, used = i < d.on, y = W.KEYY + up * (1 + i * .18), dn = on ? 22 * d.press : 0, col = on ? FX.mixHex(W.JOB[k], '#ffffff', .1) : used ? FX.mixHex(W.JOB[k], W.col('night'), .42) : FX.mixHex(W.col('key'), W.col('main'), .12);
    if (on) FX.glow(c, x, y, 300, W.JOB[k], .75);
    W.rr(c, x - 98, y - 92, 196, 212, 42, W.col('night'));
    W.rr(c, x - 90, y - 88 + dn, 180, 196 - dn, 38, FX.shade(col, -.35), FX.shade(col, -.62));
    W.rr(c, x - 90, y - 88 + dn, 180, 168, 38, FX.shade(col, .16), FX.shade(col, -.1));
    c.strokeStyle = FX.rgba('#ffffff', on ? .6 : .2); c.lineWidth = 3; c.beginPath(); c.roundRect(x - 88, y - 86 + dn, 176, 164, 36); c.stroke();
    c.save(); c.translate(x, y - 4 + dn); c.scale(.92, .92); W.icon(c, k, on || used ? '#ffffff' : W.col('accent')); c.restore();
  });
};
// words, and the press that starts each job
W.job = (kit, id, a, b, extra, css) => {
  const g = kit.h('<div class="ground"><div class="' + id + '-mid job-mid">' + extra + '</div><div class="words" style="left:80px;top:262px;width:930px"><h1 class="line job-l">' + a + '</h1><h1 class="line job-l">' + b + '</h1></div></div>');
  kit.stage.append(g); kit.css(css || ''); return g;
};
W.pressAt = t => { const a = Math.min(1, t / .1), z = Math.min(1, Math.max(0, (t - .22) / .4)); return a * (1 - .45 * z); };
W.shadow = (c, x, y, w, h, a = .3) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(3,11,38,${a})`); g.addColorStop(1, 'rgba(3,11,38,0)'); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
W.doors = (c, gap) => {   // two heavy doors with a line of light between them
  for (const s of [-1, 1]) { c.save(); c.translate(540 + s * gap / 2, 0); c.scale(s, 1);
    c.fillStyle = FX.lin(c, 0, 0, 620, 0, '#0a1a3c', [.25, '#050d24'], [1, '#02060f']); c.fillRect(0, 0, 640, 1920);
    for (let y = -40; y < 1920; y += 232) for (let x = 34; x < 640; x += 214) { c.fillStyle = FX.lin(c, x, y, x + 190, y + 208, 'rgba(70,120,205,.16)', 'rgba(8,18,46,.3)'); c.beginPath(); c.roundRect(x, y, 186, 206, 10); c.fill(); c.strokeStyle = 'rgba(1,4,12,.85)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = 'rgba(125,184,242,.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, y + 5); c.lineTo(x + 178, y + 5); c.stroke(); }
    c.fillStyle = FX.lin(c, 0, 0, 90, 0, 'rgba(190,220,255,.75)', [.1, 'rgba(125,184,242,.3)'], [1, 'rgba(125,184,242,0)']); c.fillRect(0, 0, 90, 1920); c.restore(); }
};

})();
(()=>{
const { seg, eo, ei, eio, eob, lerp } = kit, W = window.W, FX = window.FX;
const back = (self, kit, g, fn) => { self.bg = FX.backdrop(kit, { into: g }); self.back = self.bg.paint(fn); self.words = g.querySelector('.words'); };
const dust = (c, t, n, col, a) => { const r = FX.rng(6); for (let i = 0; i < n; i++) { const x = r() * 1080, y = (r() * 1400 - t * (14 + r() * 26)) % 1400, k = r(); c.fillStyle = FX.rgba(col, a * (.3 + .7 * k)); c.beginPath(); c.arc(x + 14 * Math.sin(t + i), (y + 1400) % 1400, 1.5 + 2.5 * k, 0, FX.TAU); c.fill(); } };

// 1. the teaser's line of light
kit.scene('line', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="words" style="left:80px;top:262px;width:930px"><h1 class="line">Yaad hai?</h1><h1 class="line soft">It doesn&#39;t sleep.</h1></div></div>'); kit.stage.append(g);
    back(this, kit, g, (c, d) => { W.doors(c, d.gap); c.fillStyle = '#eef6ff'; c.fillRect(540 - d.gap / 2, 0, d.gap, 1920);
      c.fillStyle = FX.lin(c, 0, 1180, 0, 1920, 'rgba(1,4,14,0)', [.1, 'rgba(1,4,14,.9)'], [1, 'rgba(1,4,14,.97)']); c.fillRect(0, 1180, 1080, 740);
      for (let y = 1262; y < 1900; y += 9) { const k = (y - 1262) / 640, w = (d.gap * 1.3 + 8 + 30 * k) * (.7 + .5 * Math.sin(y * .21 + d.t * 3)); c.fillStyle = FX.rgba('#cfe4ff', .55 * (1 - k) ** 1.6); c.fillRect(540 - w / 2 + 5 * Math.sin(y * .1 + d.t * 2.2), y, w, 5); }
      c.fillStyle = FX.lin(c, 0, 0, 0, 760, '#01040e', [.64, '#01040e'], [1, 'rgba(1,4,14,0)']); c.fillRect(0, 0, 1080, 760); FX.glow(c, 540, 900, 560 + 60 * d.p, W.col('accent'), .5 + .35 * d.p); FX.glow(c, 540, 1262, 420, W.col('main'), .5); dust(c, d.t, 50, '#cfe4ff', .4); FX.vignette(c, 0, .55, '#01040e'); });
  },
  render(t) { const p = .5 + .5 * Math.sin(t * 3.4); this.back({ t, p, gap: 5 + 3 * p }); },
});

// 2. the doors open on the machine
kit.scene('open', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="words" style="left:80px;top:262px;width:930px"><h1 class="line">Yeh AI hai.</h1><h1 class="line soft">Aapke kaam ka.</h1></div></div>'); kit.stage.append(g);
    back(this, kit, g, (c, d, f) => { W.keys(c, { go: d.go, lit: d.lit, zb: d.zb, hz: 620 }, f); FX.glow(c, 540, 640, 900, '#cfe4ff', .85 * d.sun); dust(c, f.T, 40, '#cfe4ff', .35);
      if (d.gap < 1180) { W.doors(c, d.gap); FX.glow(c, 540, 820, 380 + d.gap * .9, '#dcebff', .9 * (1 - d.gap / 1180)); }
      if (d.rise > .01) W.row(c, { on: -1, press: 0, rise: d.rise }); FX.bloom(c, f, .2); FX.vignette(c, f, .32, W.col('night')); });
  },
  render(t) { const o = eio(seg(t, .05, 1.25)); this.back({ gap: 8 + 1180 * o, go: 900 * eo(seg(t, 0, 2.4)) + 150 * t, lit: 1, zb: lerp(2600, 560, eio(seg(t, .5, 2.6))), sun: 1 - .72 * eo(seg(t, .5, 2)), rise: eob(seg(t, 1.7, 2.5), .9) });
    this.words.style.opacity = eo(seg(t, .7, 1.2)); },
});

// 3. the shop
kit.scene('shop', {
  init(kit) {
    const g = W.job(kit, 'shop', 'Dukaan mein', 'customer ko jawaab', '<div class="shop-q"><p>Size M hai?</p></div><div class="shop-a"><p class="shop-tag">AI reply</p><p>Haan, &#8377;499.</p><p>Bhej doon?</p></div><p class="shop-n">Meri Dukaan</p>',
      '.job-l{font-size:80px}.shop-n{position:absolute;left:140px;top:575px;width:800px;text-align:center;font-size:66px;line-height:1.2;font-weight:800}.shop-q,.shop-a{position:absolute;font-size:54px;line-height:1.24;font-weight:700;box-shadow:0 24px 50px rgba(3,11,38,.5)}.shop-q{left:120px;top:850px;padding:32px 46px;border-radius:50px 50px 50px 12px;background:linear-gradient(160deg,#4b8fe8,#2768c4);transform-origin:0 100%}.shop-a{right:120px;top:1000px;padding:30px 46px 34px;border-radius:50px 50px 12px 50px;background:linear-gradient(170deg,#fff,#eaf2fc);color:#061a4a;transform-origin:100% 100%}.shop-tag{font-size:36px;font-weight:800;color:#1f5cb0}');
    back(this, kit, g, (c, d, f) => { W.shop(c, { zoom: 1, open: 0, day: 0, slot: 0, fill: 0 }, f); FX.glow(c, 540, 1000, 620, W.JOB.shop, .5); W.row(c, d); FX.bloom(c, f, .16); });
    this.q = g.querySelector('.shop-q'); this.a = g.querySelector('.shop-a');
  },
  render(t) { this.back({ on: 0, press: W.pressAt(t) }); const q = seg(t, .45, .85), a = seg(t, 1.25, 1.7);
    this.q.style.opacity = eo(seg(q, 0, .4)); this.q.style.transform = `scale(${lerp(.5, 1, eob(q))})`; this.a.style.opacity = eo(seg(a, 0, .4)); this.a.style.transform = `scale(${lerp(.5, 1, eob(a))})`; },
});

// 4. the clinic
const clinicSet = f => W.layer('clinic', f, 1080, 1920, c => {
  const G = W.JOB.clinic, r = FX.rng(9);
  c.fillStyle = FX.lin(c, 0, 0, 0, 1300, FX.mixHex(G, '#021a24', .72), [.45, FX.mixHex(G, '#032b30', .35)], [1, FX.mixHex(G, '#ffffff', .28)]); c.fillRect(0, 0, 1080, 1920);
  for (let y = 560; y < 1120; y += 92) { c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, y, 1080, 3); }
  // the sign
  FX.glow(c, 190, 660, 260, '#c9fff0', .5); W.shadow(c, 200, 690, 130, 130, .35); c.fillStyle = '#f5fffc'; c.beginPath(); c.arc(190, 660, 92, 0, FX.TAU); c.fill(); c.save(); c.translate(190, 660); c.scale(1.25, 1.25); W.icon(c, 'clinic', G); c.restore();
  // shelves of medicine
  for (let s = 0; s < 3; s++) { const y = 700 + s * 130; c.fillStyle = 'rgba(3,40,40,.3)'; c.fillRect(770, y + 14, 320, 14); W.rr(c, 760, y, 330, 16, 5, '#f2fbf8', '#b9ddd2');
    for (let x = 780; x < 1070;) { const w = 34 + r() * 26, h = 52 + r() * 34, col = ['#ffffff', '#ffd9a8', '#9fe3d2', '#7db8f2', '#f4a07a'][r() * 5 | 0]; W.rr(c, x, y - h, w, h, 9, FX.shade(col, .15), FX.shade(col, -.2)); W.rr(c, x + 5, y - h - 13, w - 10, 16, 5, '#f7fffd', '#cfe6df'); W.rr(c, x + 5, y - h * .62, w - 10, h * .3, 3, 'rgba(255,255,255,.75)'); x += w + 10; } }
  // the desk
  W.shadow(c, 540, 1130, 620, 60, .4); W.rr(c, -20, 1096, 1120, 34, 8, '#ffffff', '#cfe9e1'); W.rr(c, -10, 1130, 1100, 830, 0, FX.mixHex(G, '#ffffff', .2), FX.mixHex(G, '#02302f', .45));
  for (let x = 30; x < 1080; x += 150) W.rr(c, x, 1164, 122, 230, 12, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.04)');
  // bell and plant
  c.fillStyle = FX.lin(c, 140, 0, 250, 0, '#ffe3a8', '#c98a2b'); c.beginPath(); c.arc(195, 1090, 50, Math.PI, 0); c.fill(); W.rr(c, 132, 1086, 126, 14, 6, '#7a4a12'); c.fillStyle = '#7a4a12'; c.beginPath(); c.arc(195, 1036, 9, 0, FX.TAU); c.fill();
  for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i / 12 - .5) * 2, l = 70 + r() * 46; c.save(); c.translate(925, 1020); c.rotate(a + Math.PI / 2); c.fillStyle = FX.shade('#1c8b5e', r() * .4 - .2); c.beginPath(); c.ellipse(0, -l / 2, 11, l / 2, 0, 0, FX.TAU); c.fill(); c.restore(); } W.rr(c, 885, 1016, 80, 82, 12, '#fff', '#c5dcd5');
});
kit.scene('clinic', {
  init(kit) {
    const row = (n, a, b) => '<div class="clinic-c" style="top:' + (640 + n * 152) + 'px"><div class="clinic-av">' + a[0] + '</div><div><p class="clinic-n">' + a + '</p><p class="clinic-s">' + b + '</p></div><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#17a587"/><path d="M17 31l9 9 17-19" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
    const g = W.job(kit, 'clinic', 'Clinic mein', 'appointment ki yaad', row(0, 'Riya ji', 'Kal, 10:30 baje') + row(1, 'Imran ji', 'Kal, 11:00 baje') + row(2, 'Meena ji', 'Kal, 11:30 baje'),
      '.clinic-c{position:absolute;left:240px;width:640px;height:134px;padding:0 30px 0 26px;border-radius:38px;display:flex;align-items:center;gap:26px;background:linear-gradient(175deg,#fff,#e9f8f4);color:#04302c;box-shadow:0 22px 46px rgba(2,32,32,.42)}.clinic-av{flex:none;width:84px;height:84px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:800;color:#fff;background:linear-gradient(150deg,#3ec9a9,#0e7f68)}.clinic-n{font-size:44px;line-height:1.2;font-weight:800}.clinic-s{font-size:38px;line-height:1.25;font-weight:600;color:#1a5d52}.clinic-c svg{width:66px;height:66px;margin-left:auto;flex:none}');
    back(this, kit, g, (c, d, f) => { c.drawImage(clinicSet(f), 0, 0); dust(c, f.T, 24, '#d9fff5', .35); W.row(c, d); FX.bloom(c, f, .12); });
    this.c = [...g.querySelectorAll('.clinic-c')]; this.k = this.c.map(x => x.querySelector('svg'));
  },
  render(t) { this.back({ on: 1, press: W.pressAt(t) }); this.c.forEach((x, i) => { const k = seg(t, .4 + i * .32, .8 + i * .32), v = seg(t, 1.25 + i * .32, 1.55 + i * .32); x.style.opacity = eo(seg(k, 0, .5)); x.style.transform = `translateX(${lerp(260, 0, eo(k))}px)`; this.k[i].style.transform = `scale(${eob(v, 1.8)})`; this.k[i].style.opacity = v > 0 ? 1 : 0; }); },
});

// 5. the office
const officeSet = f => W.layer('office', f, 1080, 1920, c => {
  const O = W.JOB.office, r = FX.rng(14);
  c.fillStyle = FX.lin(c, 0, 0, 0, 1300, FX.mixHex(O, '#2a0f08', .78), [.5, FX.mixHex(O, '#4a1c0c', .4)], [1, FX.mixHex(O, '#ffe3b8', .35)]); c.fillRect(0, 0, 1080, 1920);
  for (let s = 0; s < 4; s++) { const y = 660 + s * 142; for (let x = -10; x < 1080;) { const w = 34 + r() * 24, h = 92 + r() * 22, col = ['#b6522a', '#f3d3a2', '#7d3a22', '#e29a52', '#2f5f8f', '#f7ead2'][r() * 6 | 0], q = FX.mixHex(col, FX.mixHex(O, '#4a1c0c', .4), .5); if (r() < .1) { x += 50; continue; } W.rr(c, x, y - h, w, h, 4, FX.shade(q, .1), FX.shade(q, -.2)); W.rr(c, x + 7, y - h + 16, w - 14, 26, 3, 'rgba(255,240,215,.45)'); x += w + 4; } W.rr(c, -10, y, 1100, 16, 3, '#8a4a28', '#54270f'); }
  c.fillStyle = 'rgba(50,16,6,.28)'; c.fillRect(0, 520, 1080, 580); FX.glow(c, 540, 820, 620, '#ffd9a0', .5);
  W.shadow(c, 540, 1120, 640, 50, .4); W.rr(c, -20, 1092, 1120, 40, 6, '#e9a866', '#a75f2b'); W.rr(c, -10, 1132, 1100, 830, 0, '#8a4722', '#3c1a0a');
});
const bill = (c, s) => { const r = FX.rng(s + 2); W.shadow(c, 6, 12, 92, 112, .3); W.rr(c, -72, -92, 144, 184, 8, '#fffdf7', '#f0e2c9'); W.rr(c, -54, -72, 70, 14, 4, '#d9772e'); for (let i = 0; i < 5; i++) W.rr(c, -54, -40 + i * 22, 50 + r() * 34, 8, 4, '#c9b595'); W.rr(c, 20, 54, 36, 14, 4, '#7d3a22'); };
kit.scene('office', {
  init(kit) {
    const row = (a, b, k) => '<div class="office-r ' + (k || '') + '"><p>' + a + '</p><p>' + b + '</p></div>';
    const g = W.job(kit, 'office', 'Office mein', 'bills ka hisaab', '<div class="office-c"><div class="office-h"><p>Bills ki list</p></div>' + row('Bijli', '&#8377;3,200') + row('Kiraya', '&#8377;18,000') + row('Stock', '&#8377;42,500') + row('Total', '&#8377;63,700', 'office-t') + '</div>',
      '.office-c{position:absolute;left:330px;top:600px;width:650px;border-radius:40px;overflow:hidden;background:#fffaf2;color:#3c1a0a;box-shadow:0 34px 70px rgba(40,12,4,.55)}.office-h{padding:26px 40px;background:linear-gradient(170deg,#f59a50,#d96a1e);color:#fff;font-size:44px;font-weight:800}.office-h p{color:#3c1a0a}.office-r{display:flex;justify-content:space-between;padding:26px 40px;font-size:44px;line-height:1.2;font-weight:600;border-bottom:3px solid #f0dcc0}.office-t{font-weight:800;background:#ffe6c4;border:0;font-size:48px}');
    back(this, kit, g, (c, d, f) => { c.drawImage(officeSet(f), 0, 0);
      const r = FX.rng(31); for (let i = 0; i < 12; i++) { const a = r(), b = r(), q = r(), t0 = .35 + (11 - i) * .1, k = eio(seg(d.t, t0, t0 + .55)); if (k >= 1) continue; const x0 = 170 + (a - .5) * 120, y0 = 1010 - i * 13; c.save(); c.translate(lerp(x0, 600, k), lerp(y0, 760, k) - 190 * Math.sin(k * Math.PI)); c.rotate((b - .5) * .7 + k * (q - .5) * 3); const s = lerp(1.05, .3, k); c.scale(s, s); bill(c, i); c.restore(); }
      dust(c, f.T, 24, '#ffe6c4', .35); W.row(c, d); FX.bloom(c, f, .12); });
    this.card = g.querySelector('.office-c'); this.r = [...g.querySelectorAll('.office-r')];
  },
  render(t) { this.back({ t, on: 2, press: W.pressAt(t) }); const k = seg(t, .3, .7); this.card.style.opacity = eo(seg(k, 0, .5)); this.card.style.transform = `translateY(${lerp(80, 0, eo(k))}px)`; this.r.forEach((x, i) => { const v = seg(t, .85 + i * .28, 1.15 + i * .28); x.style.opacity = eo(v); x.style.transform = `translateX(${lerp(50, 0, eo(v))}px)`; }); },
});

// 6. the study desk
const studySet = f => W.layer('study', f, 1080, 1920, c => {
  const P = W.JOB.study, r = FX.rng(40);
  c.fillStyle = FX.lin(c, 0, 0, 0, 1300, FX.mixHex(P, '#0a0526', .82), [.55, FX.mixHex(P, '#170a4a', .5)], [1, FX.mixHex(P, '#d9ccff', .15)]); c.fillRect(0, 0, 1080, 1920);
  // window with a moon
  W.rr(c, 60, 560, 330, 400, 18, '#e5dcff', '#a794ea'); W.rr(c, 78, 578, 294, 364, 8, '#0c0a3a', '#3b2a98'); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.3 + r() * .6})`; c.beginPath(); c.arc(84 + r() * 280, 584 + r() * 300, 1 + r() * 2, 0, FX.TAU); c.fill(); } FX.glow(c, 285, 680, 130, '#fff3cf', .6); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(285, 680, 40, 0, FX.TAU); c.fill(); W.rr(c, 219, 578, 12, 364, 0, '#c9bcf7'); W.rr(c, 78, 750, 294, 12, 0, '#c9bcf7');
  // desk
  W.shadow(c, 540, 1120, 640, 50, .45); W.rr(c, -20, 1096, 1120, 38, 6, '#b79cff', '#6a48d8'); W.rr(c, -10, 1134, 1100, 830, 0, '#4a30ab', '#1a0f52');
  // lamp
  c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = FX.lin(c, 0, 700, 0, 1100, 'rgba(255,214,140,.5)', 'rgba(255,214,140,.04)'); c.beginPath(); c.moveTo(930, 700); c.lineTo(1010, 740); c.lineTo(900, 1098); c.lineTo(420, 1098); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = '#f3ecff'; c.lineWidth = 16; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(1030, 1086); c.lineTo(1052, 880); c.lineTo(985, 690); c.stroke(); W.rr(c, 960, 1078, 130, 22, 10, '#fff', '#b9a6f2'); c.save(); c.translate(968, 706); c.rotate(.55); c.fillStyle = FX.lin(c, 0, -50, 0, 50, '#ffd27a', '#e59a2f'); c.beginPath(); c.moveTo(-30, -50); c.lineTo(30, -50); c.lineTo(78, 44); c.lineTo(-78, 44); c.closePath(); c.fill(); c.restore(); FX.glow(c, 938, 760, 170, '#ffe2a6', .8);
  // thick books and an open one
  for (const [x, y, w, h, q] of [[70, 1030, 250, 66, '#ff9a6b'], [92, 972, 214, 58, '#58c9b0'], [60, 918, 236, 54, '#ffd27a']]) { W.rr(c, x, y, w, h, 10, FX.shade(q, .1), FX.shade(q, -.28)); W.rr(c, x + w - 34, y + 7, 30, h - 14, 4, '#fff8ea', '#d8c9aa'); W.rr(c, x + 26, y + h / 2 - 5, w * .42, 10, 5, 'rgba(255,255,255,.6)'); }
});
kit.scene('study', {
  init(kit) {
    const li = x => '<div class="study-r"><i></i><p>' + x + '</p></div>';
    const g = W.job(kit, 'study', 'Ghar par', 'padhai ke notes', '<div class="study-c"><p class="study-h">Chapter 4 ke notes</p>' + li('Aasaan summary') + li('5 zaroori points') + li('10 practice sawaal') + '</div>',
      '.study-c{position:absolute;left:340px;top:640px;width:630px;padding:44px 46px 46px;border-radius:40px;background:linear-gradient(175deg,#fff,#f1ecff);color:#1c0f55;box-shadow:0 34px 70px rgba(10,4,44,.6)}.study-h{font-size:48px;line-height:1.2;font-weight:800;margin-bottom:22px!important;color:#4a2fc0}.study-r{display:flex;align-items:center;gap:24px;padding:20px 0;font-size:46px;line-height:1.2;font-weight:700}.study-r i{flex:none;width:30px;height:30px;border-radius:9px;background:linear-gradient(150deg,#a68cff,#6a48e8)}');
    back(this, kit, g, (c, d, f) => { c.drawImage(studySet(f), 0, 0);
      const r = FX.rng(3); for (let i = 0; i < 44; i++) { const t0 = .3 + r() * 1.5, k = seg(d.t, t0, t0 + .6), a = r(), b = r(); if (k <= 0 || k >= 1) continue; const e = eio(k), x = lerp(120 + a * 160, 400 + b * 200, e), y = lerp(960 + b * 90, 690 + a * 250, e) - 130 * Math.sin(e * Math.PI); c.fillStyle = FX.rgba(i % 3 ? '#d6c8ff' : '#ffe2a6', Math.sin(k * Math.PI)); c.beginPath(); c.roundRect(x, y, 30 + a * 34, 8, 4); c.fill(); }
      dust(c, f.T, 24, '#e5dcff', .35); W.row(c, d); FX.bloom(c, f, .14); });
    this.card = g.querySelector('.study-c'); this.r = [...g.querySelectorAll('.study-r')];
  },
  render(t) { this.back({ t, on: 3, press: W.pressAt(t) }); const k = seg(t, .35, .75); this.card.style.opacity = eo(seg(k, 0, .5)); this.card.style.transform = `translateY(${lerp(80, 0, eo(k))}px)`; this.r.forEach((x, i) => { const v = seg(t, .95 + i * .3, 1.25 + i * .3); x.style.opacity = eo(v); x.style.transform = `translateX(${lerp(50, 0, eo(v))}px)`; }); },
});

// 7. every key lights up and together they make the logo
kit.scene('all', {
  async init(kit) {
    const g = kit.h('<div class="ground"><div class="words" style="left:80px;top:262px;width:930px"><h1 class="line">Kaam aapka.</h1><h1 class="line soft">AI hamara.</h1></div></div>'); kit.stage.append(g);
    const im = new Image(); im.src = 'logo.png'; await im.decode(); this.im = im; const q = FX.mk(800, 800); q.drawImage(im, 0, 0); const px = q.getImageData(0, 0, 800, 800).data, N = 30, S = 1080 / N, r = FX.rng(77); this.k = [];
    for (let y = 0; y < 54; y++) for (let x = 0; x < N; x++) { const X = (x + .5) * S, Y = (y + .5) * S, lx = Math.round((X - 40) * .8), ly = Math.round((Y - 440) * .8); let col = null; if (lx > 0 && ly > 0 && lx < 800 && ly < 800) { const i = (ly * 800 + lx) * 4; if (px[i] + px[i + 1] > 120) col = '#' + [0, 1, 2].map(j => px[i + j].toString(16).padStart(2, '0')).join(''); } this.k.push({ X, Y, col, a: r(), b: r(), j: Object.values(W.JOB)[r() * 4 | 0] }); }
    back(this, kit, g, (c, d, f) => { c.fillStyle = W.col('night'); c.fillRect(0, 0, 1080, 1920); FX.glow(c, 540, 940, 900, W.col('main'), .35); const s = 36;
      for (const k of this.k) { const D = Math.hypot(k.X - 540, k.Y - 1420) / 1500, w = Math.max(0, Math.min(1, (d.w * 1.6 - D) / .16)), fl = Math.max(0, 1 - Math.abs(d.w * 1.6 - D - .08) / .16), top = k.Y > 200 && k.Y < 500; let col = FX.mixHex(W.col('key'), W.col('night'), .35 + .5 * k.a); if (!top) col = FX.mixHex(col, k.j, .85 * fl * (.4 + .6 * k.b)); const on = k.col ? w * d.m : 0; if (on) col = FX.mixHex(col, k.col, on); else if (k.b > .9) col = FX.mixHex(col, k.j, .3 * w);
        const z = s * (.84 + .1 * on); c.fillStyle = FX.shade(col, -.45); c.beginPath(); c.roundRect(k.X - z / 2, k.Y - z / 2 + 4, z, z, 8); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(k.X - z / 2, k.Y - z / 2 - 2 * on, z, z, 8); c.fill(); }
      if (d.g > 0) { FX.glow(c, 540, 940, 720, W.col('accent'), .35 * d.g); } FX.bloom(c, f, .26); FX.vignette(c, f, .4, W.col('night')); });
  },
  render(t) { this.back({ w: eio(seg(t, 0, 1.5)), m: eo(seg(t, .35, 1.3)), g: eo(seg(t, 1, 1.9)) }); this.words.style.opacity = eo(seg(t, .15, .6)); },
});

// 8. the question
kit.scene('end', {
  init(kit) {
    const g = kit.h('<div class="ground"><img class="end-logo" src="logo.png"><div class="words end-w" style="left:60px;top:800px;width:960px"><h1 class="line end-q">Aapka kaunsa kaam</h1><h1 class="line end-q soft">AI kare?</h1></div><div class="end-c"><p class="end-p">Comment karo</p><p class="end-h">@ailwaysolutions</p></div></div>'); kit.stage.append(g);
    kit.css('.end-logo{position:absolute;left:300px;top:290px;width:480px;height:480px}.end-w{text-align:center}.end-q{font-size:86px}.end-c{position:absolute;left:190px;top:1080px;width:700px;text-align:center;padding:34px 20px 38px;border-radius:52px;background:linear-gradient(165deg,#3f88e6,#2561b8);box-shadow:0 26px 60px rgba(0,0,0,.4)}.end-p{font-size:66px;line-height:1.2;font-weight:800}.end-h{font-size:42px;line-height:1.3;font-weight:700}');
    back(this, kit, g, (c, d) => { c.fillStyle = W.col('ground'); c.fillRect(0, 0, 1080, 1920); W.JOBS.forEach((k, i) => FX.glow(c, W.KEYX(i), W.KEYY + 10, 260, W.JOB[k], .5));
      W.JOBS.forEach((k, i) => { const x = W.KEYX(i), y = W.KEYY + 30 + (1 - d.r) * 300 * (1 + .2 * i), dn = 14 * Math.max(0, Math.sin(d.t * 3.4 - i * .8)) ** 6, col = W.JOB[k]; W.rr(c, x - 90, y - 88 + dn, 180, 196 - dn, 38, FX.shade(col, -.35), FX.shade(col, -.6)); W.rr(c, x - 90, y - 88 + dn, 180, 168, 38, FX.shade(col, .2), FX.shade(col, -.08)); c.save(); c.translate(x, y - 4 + dn); c.scale(.92, .92); W.icon(c, k, '#ffffff'); c.restore(); }); });
    this.l = g.querySelector('.end-logo'); this.c = g.querySelector('.end-c');
  },
  render(t) { this.back({ t, r: eob(seg(t, .3, .9), .8) }); const b = eo(seg(t, .25, .8)), c = seg(t, .55, 1); this.l.style.opacity = eo(seg(t, 0, .5)); this.words.style.opacity = b; this.words.style.transform = `translateY(${lerp(40, 0, b)}px)`; this.c.style.opacity = eo(seg(c, 0, .5)); this.c.style.transform = `scale(${lerp(.7, 1, eob(c)) * (1 + .018 * Math.sin(t * 5))})`; },
});

})();
