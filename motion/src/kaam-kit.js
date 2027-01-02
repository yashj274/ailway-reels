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
