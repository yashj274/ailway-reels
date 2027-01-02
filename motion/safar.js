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
const { seg, eo, eio, lerp } = kit;
const B = .525;
kit.scene('ask', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="ask-phone"><div class="ask-screen"><div class="ask-top"><div class="ask-dot"></div><div class="ask-who"><p class="ask-name">Meri Dukaan</p><p class="ask-state">Dukaan band hai</p></div></div><p class="ask-time">11:04 PM</p><div class="ask-bar"><span></span><i></i></div></div><div class="ask-shine"></div></div><div class="ask-over"></div><div class="words" style="left:80px;top:262px;width:860px"><h1 class="line">Raat 11 baje,</h1><h1 class="line soft">ek message aaya.</h1></div></div>');
    kit.stage.append(g);
    kit.css('.ask-phone{position:absolute;left:230px;top:580px;width:620px;height:1230px;border-radius:92px;padding:20px;background:linear-gradient(100deg,color-mix(in srgb,var(--accent) 70%,white),var(--deep) 12%,var(--night) 50%,var(--deep) 90%,var(--accent));box-shadow:0 60px 120px color-mix(in srgb,black 60%,transparent),0 0 160px color-mix(in srgb,var(--main) 40%,transparent)}.ask-screen{position:absolute;inset:18px;border-radius:76px;overflow:hidden;background:linear-gradient(180deg,var(--ink),color-mix(in srgb,var(--ground) 80%,var(--main)))}.ask-top{display:flex;gap:24px;align-items:center;padding:62px 44px 34px;background:color-mix(in srgb,var(--main) 24%,var(--ink))}.ask-dot{width:84px;height:84px;border-radius:50%;background:linear-gradient(150deg,var(--accent),var(--main))}.ask-name{font-size:42px;font-weight:800}.ask-state{font-size:36px;font-weight:600;color:var(--accent)}.ask-time{margin-top:56px;text-align:center;font-size:36px;font-weight:600;color:var(--accent)}.ask-bar{position:absolute;left:36px;right:36px;bottom:52px;height:92px;border-radius:46px;background:color-mix(in srgb,var(--second) 12%,transparent)}.ask-bar span{position:absolute;left:40px;top:42px;width:220px;height:10px;border-radius:5px;background:color-mix(in srgb,var(--second) 32%,transparent)}.ask-bar i{position:absolute;right:12px;top:12px;width:68px;height:68px;border-radius:50%;background:var(--main)}.ask-shine{position:absolute;inset:18px;border-radius:76px;background:linear-gradient(115deg,color-mix(in srgb,white 11%,transparent),transparent 32%)}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'Night city' });
    this.back = this.bg.paint((c, d, f) => { W.city(c, { x: d.x, y: d.y, warm: 0 }, f); FX.glow(c, 540, 1100, 900, W.col('main'), .35 + .25 * d.p); W.finish(c, f); });
    this.phone = g.querySelector('.ask-phone'); this.words = g.querySelector('.words');
    this.rings = [0, 1].map(() => { const r = kit.el('div', { style: 'position:absolute;left:0;top:0;width:520px;height:140px;border-radius:60px;border:4px solid var(--accent)' }); g.querySelector('.ask-over').append(r); return r; });
    this.msg = W.message(kit, g.querySelector('.ask-over'), 'Blue shirt ka price?', 'Customer message');
  },
  render(t) {
    const up = eio(seg(t, 5.5 * B, 7.5 * B)), hit = b => t >= b * B ? Math.exp(-(t - b * B) * 3.2) : 0, ping = Math.max(hit(1), hit(3)), t0 = t >= 3 * B ? 3 * B : B;
    this.rings.forEach((r, i) => { const k = seg(t, t0 + i * .16, t0 + i * .16 + 1.1); r.style.opacity = k > 0 && k < 1 && t >= B ? .7 * (1 - k) : 0; r.style.transform = `translate(540px, 1120px) translate(-50%, -50%) scale(${1 + .75 * eo(k)}, ${1 + 1.5 * eo(k)})`; });
    this.back({ x: 0, y: 0, p: ping });
    this.phone.style.transform = `translateY(${900 * up * up}px) scale(${1 - .1 * up})`;
    this.phone.style.opacity = 1 - .5 * up;
    const s = lerp(.8, 1.12, up) * (1 + .07 * ping * Math.cos((t - t0) * 15));
    this.msg(lerp(540, 540, up), lerp(1120, 980, up), s, lerp(0, -3, up), 1, .5 + .35 * ping + .4 * up);
    this.words.style.opacity = 1 - eo(seg(t, 7.1 * B, 7.9 * B));
  },
});

})();
(()=>{
const { seg, eo, ei, eio, lerp } = kit;
const B = .525;
kit.scene('shop', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="shop-on" style="position:absolute;inset:0"><div class="words shop-sign" style="left:140px;top:575px;width:800px"><p class="shop-name">Meri Dukaan</p></div><div class="words shop-tag" style="left:400px;top:930px;width:280px"><p>BAND HAI</p></div></div><div class="shop-over"></div><div class="words" style="left:80px;top:262px;width:860px"><h1 class="line">Dukaan band hai.</h1><h1 class="line soft">Aap so rahe ho.</h1></div></div>');
    kit.stage.append(g);
    kit.css('.shop-name{text-align:center;font-size:66px;line-height:1.2;font-weight:800;color:var(--second)}.shop-tag{padding:16px 10px;border-radius:14px;background:var(--paper);box-shadow:0 10px 20px color-mix(in srgb,black 40%,transparent)}.shop-tag p{text-align:center;font-size:42px;line-height:1.2;font-weight:800;color:var(--ink)}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'Shop at night' });
    this.back = this.bg.paint((c, d, f) => { W.shop(c, d, f); W.finish(c, f, .3 * (1 - d.fill)); });
    this.on = g.querySelector('.shop-on'); this.words = [...g.querySelectorAll(':scope > .words')].pop();
    this.msg = W.message(kit, g.querySelector('.shop-over'), 'Blue shirt ka price?', 'Customer message');
  },
  render(t) {
    const fly = eio(seg(t, 1.2, 4.6 * B)), slip = ei(seg(t, 4.6 * B, 5.3 * B)), go = seg(t, 5.4 * B, 8 * B), zoom = 1 + 7 * go * go * go, slot = eo(seg(t, 4.2 * B, 5.4 * B));
    this.back({ zoom, open: 0, day: 0, slot, fill: eio(seg(go, .74, 1)) });
    W.shopView(this.on, zoom);
    const arc = Math.sin(fly * Math.PI);
    this.msg(540 + 170 * arc, lerp(980, 1180, fly) - 120 * arc, lerp(1.12, .5, fly) * (1 - .35 * slip), lerp(-3, 0, fly) + 7 * arc, 1 - slip, .9);
    this.words.style.opacity = eo(seg(t, .1, .5)) * (1 - eo(seg(t, 5.6 * B, 6.4 * B)));
    this.on.style.opacity = 1 - eo(seg(go, .6, .85));
  },
});

})();
(()=>{
const { seg, eo, eio, lerp } = kit;
const B = .525;
kit.scene('machine', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="machine-over"></div><div class="words" style="left:80px;top:262px;width:860px"><h1 class="line">Par aapka AI</h1><h1 class="line soft">jaag raha hai.</h1></div></div>');
    kit.stage.append(g);
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'The machine of keys' });
    this.back = this.bg.paint((c, d, f) => { W.keys(c, d, f);
      const r = FX.rng(4); for (let i = 0; i < 46; i++) { const sp = .5 + r(), a = r() * FX.TAU, k = (r() + d.go * .00042 * sp) % 1, R = 90 + k * k * 1100, x = 540 + Math.cos(a) * R, y = 620 + Math.sin(a) * R * .9; if (y > 1000) continue; c.fillStyle = FX.rgba(W.col('accent'), .5 * k * (1 - k) * 2); c.beginPath(); c.arc(x, y, 1 + 4 * k, 0, FX.TAU); c.fill(); }
      if (d.fill > 0) { c.fillStyle = FX.rgba(W.col('main'), d.fill); c.fillRect(0, 0, f.W, f.H); FX.glow(c, 540, 960, 900, W.col('accent'), .8 * d.fill); }
      W.finish(c, f, .3); });
    this.words = g.querySelector('.words');
    this.msg = W.message(kit, g.querySelector('.machine-over'), 'Blue shirt ka price?', 'Customer message');
  },
  render(t) {
    const go = 430 * t;
    this.back({ go, lit: 1, zb: 640, hz: 600, fill: 1 - eio(seg(t, 0, .8)) });
    const inn = eo(seg(t, .1, 1.2)), bob = Math.abs(Math.sin(t / B * Math.PI / 2 * 1)) * 46;
    this.msg(540 + Math.sin(t * 1.7) * 34, lerp(820, 985, inn) - bob, lerp(.3, 1.08, inn), Math.sin(t * 1.7 + .6) * 3, eo(seg(t, .1, .5)), 1);
    this.words.style.opacity = eo(seg(t, .55, 1));
  },
});

})();
(()=>{
const { seg, eo, eio, lerp, eob } = kit;
const B = .525, KY = [890, 1130, 1370], HIT = [2, 3, 4];
kit.scene('read', {
  init(kit) {
    const row = (i, a, b) => '<div class="read-row read-r' + i + '" style="top:' + (KY[i] - 90) + 'px"><p class="read-k">' + a + '</p><p class="read-v">' + b + '</p></div>';
    const g = kit.h('<div class="ground"><div class="read-over"></div><div class="read-rows">' + row(0, 'Price', '₹499') + row(1, 'Stock', 'Hai') + row(2, 'Delivery', 'Kal tak') + '</div><div class="words" style="left:80px;top:262px;width:880px"><h1 class="line">Sawaal padha.</h1><h1 class="line soft">Jawaab dhoonda.</h1></div></div>');
    kit.stage.append(g);
    kit.css('.read-row{position:absolute;left:150px;width:780px;height:180px;padding:0 56px;display:flex;align-items:center;justify-content:space-between}.read-k{font-size:60px;line-height:1.1;font-weight:800;color:var(--second)}.read-v{font-size:68px;line-height:1.1;font-weight:800;color:var(--ground)}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'Three big keys' });
    this.back = this.bg.paint((c, d, f) => {
      c.fillStyle = FX.lin(c, 0, 0, 0, f.H, W.col('night'), [.45, W.col('ground')], [1, W.col('night')]); c.fillRect(0, 0, f.W, f.H);
      // rows of small keys all round, so the panel belongs to the same machine
      c.drawImage(W.layer('panel', f, 1080, 1920, q => { const r = FX.rng(3); for (let y = 30; y < 1920; y += 92) for (let x = -20; x < 1080; x += 92) { if (y < 500 && y > 190) continue; const k = r(), col = k > .95 ? FX.mixHex(W.col('lamp'), W.col('key'), .2) : k > .8 ? FX.mixHex(W.col('main'), W.col('key'), .5) : FX.mixHex(W.col('key'), W.col('night'), .3 + r() * .4);
        q.fillStyle = FX.shade(col, -.5); q.beginPath(); q.roundRect(x, y + 8, 78, 78, 16); q.fill(); q.fillStyle = FX.lin(q, 0, y, 0, y + 78, FX.shade(col, .1), FX.shade(col, -.12)); q.beginPath(); q.roundRect(x, y, 78, 78, 16); q.fill(); q.strokeStyle = FX.rgba(W.col('accent'), .16); q.lineWidth = 2; q.stroke();
        q.fillStyle = FX.rgba(W.col('accent'), .35); if (r() > .5) { q.beginPath(); q.arc(x + 39, y + 39, 6, 0, FX.TAU); q.fill(); } else q.fillRect(x + 24, y + 37, 30, 4); } }), 0, 0, 1080, 1920);
      c.fillStyle = FX.rgba(W.col('night'), .5); c.fillRect(0, 0, f.W, f.H);
      // the bay the keys sit in
      c.fillStyle = FX.lin(c, 0, 740, 0, 1520, FX.shade(W.col('night'), .02), FX.mixHex(W.col('ground'), W.col('deep'), .5)); c.beginPath(); c.roundRect(104, 752, 872, 760, 64); c.fill(); c.strokeStyle = FX.rgba(W.col('accent'), .35); c.lineWidth = 3; c.stroke();
      d.p.forEach((p, i) => { const y = KY[i], lit = d.l[i], dn = 30 * p, col = FX.mixHex(W.col('key'), W.col('main'), .18), face = FX.mixHex(FX.shade(col, .04), FX.shade(W.col('accent'), .28), lit);
        if (lit > 0) FX.glow(c, 540, y, 620, W.col('accent'), .34 * lit);
        c.fillStyle = FX.rgba(W.col('night'), .9); c.beginPath(); c.roundRect(138, y - 96, 804, 226, 48); c.fill();
        c.fillStyle = FX.lin(c, 0, y + 40, 0, y + 122, FX.shade(face, -.3), FX.shade(face, -.6)); c.beginPath(); c.roundRect(150, y - 90 + dn, 780, 210 - dn, 42); c.fill();
        c.fillStyle = FX.lin(c, 0, y - 90 + dn, 0, y + 90 + dn, FX.shade(face, .2), [.15, face], [1, FX.shade(face, -.14)]); c.beginPath(); c.roundRect(150, y - 90 + dn, 780, 180, 42); c.fill();
        c.strokeStyle = FX.rgba(W.col('second'), .22 + .4 * lit); c.lineWidth = 3; c.beginPath(); c.roundRect(153, y - 87 + dn, 774, 174, 40); c.stroke(); });
      W.finish(c, f, .3); });
    this.msg = W.message(kit, g.querySelector('.read-over'), 'Blue shirt ka price?', 'Customer message');
    this.rows = [0, 1, 2].map(i => g.querySelector('.read-r' + i)); this.words = g.querySelector('.words');
    this.ink = ['var(--second)', 'var(--ground)'];
  },
  render(t) {
    const p = HIT.map(b => { const a = seg(t, b * B - .12, b * B), z = seg(t, b * B + .1, b * B + .42); return eio(a) * (1 - .62 * eio(z)); }), l = HIT.map(b => eo(seg(t, b * B - .04, b * B + .22)));
    this.back({ p, l });
    this.rows.forEach((r, i) => { r.style.transform = `translateY(${30 * p[i]}px)`; r.firstChild.style.color = l[i] > .5 ? this.ink[1] : this.ink[0]; const v = r.lastChild, k = seg(t, HIT[i] * B, HIT[i] * B + .3); v.style.opacity = eo(k); v.style.transform = `scale(${lerp(.7, 1, eob(k))})`; });
    const inn = eo(seg(t, 0, .9)), nod = HIT.reduce((s, b) => s + (t > b * B ? Math.exp(-(t - b * B) * 7) : 0), 0);
    this.msg(540, lerp(900, 626, inn) + 12 * nod, lerp(1.05, .76, inn), 0, 1, .7);
  },
});

})();
(()=>{
const { seg, eo, eio, lerp, eob } = kit;
const B = .525;
kit.scene('reply', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="reply-back"></div><div class="reply-chat"><div class="reply-a"><p class="reply-tag">AI reply</p><p class="reply-big">₹499. M aur L dono hain.</p><p class="reply-big">Delivery kal tak.</p></div><div class="reply-b"><p class="reply-big">Haan, L bhej do!</p></div></div><div class="words" style="left:80px;top:262px;width:860px"><h1 class="line">Aur turant</h1><h1 class="line soft">reply kar diya.</h1></div></div>');
    kit.stage.append(g);
    kit.css('.reply-chat{position:absolute;left:80px;top:690px;width:920px;display:flex;flex-direction:column;gap:56px}.reply-a,.reply-b{width:max-content;max-width:900px;padding:38px 46px 42px;box-shadow:0 30px 60px color-mix(in srgb,black 50%,transparent)}.reply-a{align-self:flex-end;border-radius:52px 52px 14px 52px;background:linear-gradient(170deg,var(--second),var(--paper));color:var(--ink);box-shadow:0 0 90px color-mix(in srgb,var(--accent) 55%,transparent),0 30px 60px color-mix(in srgb,black 50%,transparent);transform-origin:100% 100%}.reply-b{align-self:flex-start;border-radius:52px 52px 52px 14px;background:linear-gradient(160deg,color-mix(in srgb,var(--main) 86%,white),color-mix(in srgb,var(--main) 90%,black));color:var(--second);transform-origin:0 100%}.reply-tag{font-size:38px;line-height:1.3;font-weight:800;color:color-mix(in srgb,var(--main) 78%,black)}.reply-big{white-space:nowrap;font-size:55px;line-height:1.24;font-weight:700}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'The machine of keys' });
    this.back = this.bg.paint((c, d, f) => { W.keys(c, d, f); W.finish(c, f, .3); });
    this.a = g.querySelector('.reply-a'); this.b = g.querySelector('.reply-b'); this.words = g.querySelector('.words');
  },
  render(t) {
    const go = 5200 + 330 * t, out = eo(seg(t, .6 * B, 1.7 * B)), k = seg(t, 4 * B - .05, 4 * B + .4), b = eob(k, 1.2);
    this.back({ go, lit: .35 + .65 * Math.max(Math.exp(-Math.abs(t - B) * 2.6), t > 4 * B ? Math.exp(-(t - 4 * B) * 1.5) : 0), zb: lerp(1500, 620, out), hz: 560 });
    this.a.style.opacity = eo(seg(t, .6 * B, 1.1 * B)); this.a.style.transform = `translate(0px, ${lerp(-120, 0, out)}px) scale(${lerp(.22, 1, out)})`;
    this.b.style.opacity = eo(seg(k, 0, .4)); this.b.style.transform = `translateY(${lerp(90, 0, eo(k))}px) scale(${lerp(.6, 1, b)})`;
    this.words.style.opacity = eo(seg(t, .15, .6));
  },
});

})();
(()=>{
const { seg, eo, eio, lerp, eob } = kit;
const B = .525;
kit.scene('order', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="order-on" style="position:absolute;inset:0"><div class="words" style="left:140px;top:575px;width:800px"><p class="order-name">Meri Dukaan</p></div></div><div class="order-card"><div class="order-tick"><svg viewBox="0 0 100 100"><path class="order-path" d="M26 53 L44 70 L76 34" pathLength="1"/></svg></div><div class="order-txt"><p class="order-h">Order pakka!</p><p class="order-s">Blue shirt, L</p><p class="order-s">₹499</p></div></div><div class="words" style="left:80px;top:262px;width:860px"><h1 class="line order-l">Subah uthe,</h1><h1 class="line order-l">toh order ready.</h1></div></div>');
    kit.stage.append(g);
    kit.css('.order-name{text-align:center;font-size:66px;line-height:1.2;font-weight:800;color:var(--second)}.order-l{color:var(--ink)}.order-card{position:absolute;left:180px;top:960px;width:720px;padding:44px 40px;border-radius:48px;display:flex;gap:34px;align-items:center;background:linear-gradient(175deg,var(--second),var(--paper));color:var(--ink);box-shadow:0 34px 70px color-mix(in srgb,var(--night) 50%,transparent),inset 0 3px 0 var(--second)}.order-tick{flex:none;width:150px;height:150px;border-radius:50%;background:linear-gradient(150deg,color-mix(in srgb,var(--ok) 84%,white),var(--ok))}.order-tick svg{width:100%;height:100%}.order-path{fill:none;stroke:var(--second);stroke-width:11;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}.order-h{font-size:55px;letter-spacing:-1px;line-height:1.15;font-weight:800}.order-s{font-size:44px;line-height:1.3;font-weight:600}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--accent)', label: 'Shop in the morning' });
    this.back = this.bg.paint((c, d, f) => { W.shop(c, d, f); FX.glow(c, 540, 330, 620, W.col('second'), .5 * d.day); FX.bloom(c, f, .14); FX.grain(c, f, .025); });
    this.card = g.querySelector('.order-card'); this.tick = g.querySelector('.order-path'); this.words = [...g.querySelectorAll(':scope > .words')].pop();
  },
  render(t) {
    const open = eio(seg(t, .5, 3.4 * B)), k = seg(t, 4 * B - .08, 4 * B + .42), b = eob(k, 1.3);
    this.back({ zoom: 1, open: open * .97 + .0201 * open, day: 1, slot: 0, fill: 0 });
    this.card.style.opacity = eo(seg(k, 0, .3)); this.card.style.transform = `translateY(${lerp(120, 0, eo(k))}px) scale(${lerp(.7, 1, b)})`;
    this.tick.style.strokeDashoffset = 1 - eo(seg(t, 4 * B + .2, 4 * B + .6));
    this.words.style.opacity = eo(seg(t, .1, .6));
  },
});

})();
(()=>{
const { seg, eo, eio, lerp } = kit;
kit.scene('end', {
  init(kit) {
    const g = kit.h('<div class="ground"><div class="end-logo"></div><div class="words end-words" style="left:80px;top:810px;width:920px"><h1 class="line end-n">Ailway Solutions</h1><p class="sub">Raat ka message, subah ka order.</p></div><div class="words end-cta" style="left:140px;top:1180px;width:800px"><p class="sub end-q">Aisa AI chahiye? Message karo</p><p class="end-h">@ailwaysolutions</p></div></div>');
    kit.stage.append(g);
    kit.css('.end-logo img{position:absolute;left:280px;top:270px;width:520px;height:520px}.end-words,.end-cta{text-align:center}.end-words .sub{color:var(--accent);margin-top:14px}.end-n{font-size:86px}.end-cta{padding:38px 30px 42px;border-radius:52px;background:linear-gradient(165deg,color-mix(in srgb,var(--main) 92%,white),color-mix(in srgb,var(--main) 82%,black));box-shadow:0 26px 60px color-mix(in srgb,black 40%,transparent)}.end-cta .sub{font-size:42px}.end-h{font-size:66px;line-height:1.2;font-weight:800}');
    this.bg = FX.backdrop(kit, { into: g, flat: 'var(--ground)', label: 'End card' });
    this.back = this.bg.paint((c, d, f) => { c.fillStyle = W.col('ground'); c.fillRect(0, 0, f.W, f.H);
      c.save(); c.beginPath(); c.rect(0, 1440, f.W, 480); c.clip(); W.keys(c, { go: d.go, lit: .8, zb: 520, hz: 1400 }, f); c.restore();
      c.fillStyle = FX.lin(c, 0, 1430, 0, 1640, W.col('ground'), FX.rgba(W.col('ground'), 0)); c.fillRect(0, 1430, f.W, 210); });
    const im = kit.el('img', { attrs: { src: kit.assets.url('logo.png'), alt: 'Ailway Solutions logo' } }); this.logo = g.querySelector('.end-logo'); this.logo.append(im);
    this.w = g.querySelector('.end-words'); this.cta = g.querySelector('.end-cta');
  },
  render(t) {
    this.back({ go: 300 + 220 * eo(seg(t, 0, 2.4)) });
    const a = eo(seg(t, .15, .85)), b = eo(seg(t, .45, 1.1)), c = eo(seg(t, .8, 1.4));
    this.logo.style.opacity = a; this.logo.style.transform = `translateY(${lerp(50, 0, a)}px)`;
    this.w.style.opacity = b; this.w.style.transform = `translateY(${lerp(40, 0, b)}px)`;
    this.cta.style.opacity = c; this.cta.style.transform = `translateY(${lerp(50, 0, c)}px)`;
  },
});

})();
