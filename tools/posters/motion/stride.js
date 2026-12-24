/* A real stride, played by an animator. The timing, weight, counter-twist and arm carry come from recorded runners (strides.json, see study.py); what an animator would push is pushed here:
   a little more air and more squash into the landing, wider arcs on the hands, wrists and head that arrive late (overlap), and a gaze that stays on the road. */
const S = require('./strides.json'), B = require('../../banners/people/body.js'), { mv, mm, Ry, Rz, Rx, add, sub } = B, nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, TAU = Math.PI * 2, D = 180 / Math.PI;
const mul = (a, k) => a.map(v => v * k), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), T3 = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const clampS = v => Math.max(-.022, Math.min(.018, v));
const memo = {}, look = n => memo[n] || (memo[n] = (() => { const s = S[n], N = s.y.length, mean = A => A[0].map((_, i) => A.reduce((q, v) => q + v[i], 0) / N), flat = m => [].concat(...m), g = {};
  /* smooth reading between the 64 stops, round and round */
  const at = (A, t) => { const x = ((t % 1) + 1) % 1 * N, i = Math.floor(x), f = x - i, p = [-1, 0, 1, 2].map(d => A[(i + d + N) % N]), h = (a, b, c, d) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); return typeof p[0] === 'number' ? h(...p) : p[0].map((_, j) => h(p[0][j], p[1][j], p[2][j], p[3][j])); };
  const eul = m => { const f = [m[0], m[3], m[6]], u = [m[1], m[4], m[7]], r = [m[2], m[5], m[8]]; return [Math.atan2(-f[2], f[0]), Math.asin(Math.max(-1, Math.min(1, -f[1]))), Math.atan2(-r[1], u[1])]; };   // turn, lean, roll
  for (const k of ['MP', 'MC', 'MH']) { const E = s[k].map(m => eul(flat(m))), m = mean(E); g[k] = { E: E.map(e => e.map((v, i) => v - m[i])), m }; }
  for (const q of 'RL') { for (const k of ['up', 'fo']) { const m = mean(s[k + q]); g[k + q] = { A: s[k + q].map(v => sub(v, m)), m }; } g['ft' + q] = s['ft' + q].map(flat); }
  /* the foot is flat when it is on the ground: take out how the markers sat */ for (const q of 'RL') { const hs = s['an' + q].map((v, i) => v[1] + s.y[i]), lo = Math.min(...hs), on = hs.map((v, i) => v < lo + .5 ? i : -1).filter(i => i >= 0), p = on.map(i => { const m = g['ft' + q][i]; return [Math.asin(m[3]), Math.atan2(-m[6], m[0])]; }), a = mean(p); g['fp' + q] = a; g['lo' + q] = lo; }
  return { s, at, g }; })());
const run = (n, o = {}) => { const { s, at, g } = look(n), bob = o.bob || 1.25, tw = o.twist || 1.25, arm = o.arm || 1.3, ybar = s.y.reduce((a, b) => a + b) / s.y.length, yaw = o.yaw || 0, Y = Ry(-yaw), W = v => mv(Y, v), mir = o.mir;
  const rot = (k, t, gain, base) => { const e = at(g[k].E, t); return mm(mm(Ry(e[0] * D * gain[0] + base[0]), Rz(-e[1] * D * gain[1] - base[1])), Rx(e[2] * D * gain[2] + base[2])); };
  const lean = o.lean === undefined ? Math.max(5, Math.min(11, g.MC.m[1] * D)) : o.lean;
  return t0 => { const t = mir ? t0 + .5 : t0, y0 = at(s.y, t), y = ybar + (y0 - ybar) * bob, hx = at(s.hips, t), hip = [hx[0] * .8, 5.9 + y, hx[2] * .9];
    const MP = rot('MP', t, [tw, 1, 1.15], [0, lean * .35, 0]), MC = rot('MC', t, [tw, 1, 1], [0, lean, 0]), h = at(g.MH.E, t - .05);
    const q = { x: 0, y: 0, z: 0, yaw, mp: MP, mc: MC, mh: mm(mm(Ry(-(o.look || 0) + h[0] * D * .5), Rz((o.nod === undefined ? -2 : o.nod) - h[1] * D * .7)), Rx(h[2] * D * .7)), face: { ...o.face }, flow: .16 };
    const hp = W(hip); q.x = hp[0]; q.y = hip[1] + 1.8; q.z = hp[2]; q.hy = (at(s.y, t - .07) - y0) * .16 * bob;   // the head and neck settle a moment after the hips land
    q.sq = clampS((at(s.y, t - .02) - ybar) * .0062);   // squash into the landing, stretch off the push
    q.legs = {}; q.arms = {}; for (const Q of 'RL') { const a = at(s['an' + Q], t), hgt = a[1] + y0 - g['lo' + Q], m = at(g['ft' + Q], t), fp = g['fp' + Q], up = Math.max(0, hgt), F = mm(m, Rz(-fp[0] * D)), sg = Q === 'R' ? 1 : -1;
      const f = nrm([F[0], F[3], F[6]]), pitch = Math.asin(Math.max(-1, Math.min(1, f[1]))) * D, turn = Math.max(-14, Math.min(14, (Math.atan2(f[2], f[0]) * D) * sg)) * sg * .6, low = Math.max(0, 1 - up / 3); /* planted: sole on the road, heel peeling off the toe */
      const pt = pitch > 0 ? pitch * (1 - low * .55) : pitch, heel = Math.max(0, Math.sin(-pt / D)) * low * 6.2; q.legs[Q] = { to: W([hip[0] + a[0], 5.9 + up + 0 * heel, hip[2] + a[2] * .8 + sg * .5]), pole: at(s['kn' + Q], t).map((v, i) => i === 2 ? v * .5 : v), mf: mm(Y, mm(Ry(-turn), Rz(pt))) };
      const dir = (k, u) => { const G = g[k + Q]; return nrm(add(G.m, mul(at(G.A, u), arm))); }, open = (v, k) => nrm([v[0], v[1], v[2] + sg * k * (o.out === undefined ? .05 : o.out)]), du = open(dir('up', t), 1), df = open(dir('fo', t - .012), .9), late = open(dir('fo', t - .055), .9), sh = at(s['sh' + Q], t); q.arms[Q] = { du: W(du), df: W(df), dr: W(nrm(add(df, mul(sub(late, df), 1.1)))), fw: sh[0] * .8, up: Math.max(-1, sh[1]) * .8, hand: o.hand }; }
    return q; }; };
/* how long one stride must take so the feet never slide: road speed (body sizes a second) against how far this runner really goes in a stride */
const secs = (n, v) => S[n].v * S[n].T / v;
module.exports = { run, secs, T: n => S[n].T, S };
