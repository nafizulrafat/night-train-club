'use strict';
// ============================================================
//  Last Train Club: Five Nights of 1:11  —  engine
// ============================================================
const VW = 640, VH = 360, T = 16, GRAV = 1250;
const $ = q => document.querySelector(q);
const cv = $('#cv'), cx = cv.getContext('2d');
const lc = document.createElement('canvas'); lc.width = VW; lc.height = VH; const lx = lc.getContext('2d');
const MF = window.MANIFEST, IMG = {};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
cx.imageSmoothingEnabled = false;

// ---------------- assets ----------------
function loadImages(onp) {
  const jobs = [];
  for (const k in MF.sprites) jobs.push([k, 'assets/' + MF.sprites[k].f]);
  for (const k in MF.bg) jobs.push(['bg:' + k, 'assets/' + MF.bg[k].f]);
  jobs.push(['logo', 'assets/' + MF.scenes.logo.f]);
  let done = 0;
  return new Promise(res => jobs.forEach(([k, src]) => {
    const im = new Image(); im.onload = im.onerror = () => { done++; onp && onp(done / jobs.length); if (done === jobs.length) res(); };
    im.src = src; IMG[k] = im;
  }));
}
const sceneURL = n => 'assets/' + MF.scenes[n].f;
const sprURL = n => 'assets/' + MF.sprites[n].f;
function spr(name, frame, x, by, flip, alpha) { // x = centre, by = bottom (world coords)
  const m = MF.sprites[name], im = IMG[name]; if (!m || !im || !im.naturalWidth) return;
  const f = ((frame | 0) % m.n + m.n) % m.n, dx = Math.round(x - m.w / 2), dy = Math.round(by - m.h + 1);
  if (alpha != null) cx.globalAlpha = alpha;
  if (flip) { cx.save(); cx.translate(dx + m.w, dy); cx.scale(-1, 1); cx.drawImage(im, f * m.w, 0, m.w, m.h, 0, 0, m.w, m.h); cx.restore(); }
  else cx.drawImage(im, f * m.w, 0, m.w, m.h, dx, dy, m.w, m.h);
  cx.globalAlpha = 1;
}
function sprFit(name, x, by, h, flip) { // scaled item draw, bottom-centre
  const m = MF.sprites[name], im = IMG[name]; if (!m || !im) return; const s = h / m.h, w = m.w * s;
  if (flip) { cx.save(); cx.translate(Math.round(x + w / 2), Math.round(by - h)); cx.scale(-1, 1); cx.drawImage(im, 0, 0, m.w, m.h, 0, 0, w, h); cx.restore(); }
  else cx.drawImage(im, 0, 0, m.w, m.h, Math.round(x - w / 2), Math.round(by - h), w, h);
}

// ---------------- tiny pixel font (3x5) ----------------
const GL = { A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7], 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6], 4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 6, 5, 2], 7: [7, 1, 2, 2, 2], 8: [2, 5, 2, 5, 2], 9: [2, 5, 3, 1, 6], '.': [0, 0, 0, 0, 2], ':': [0, 2, 0, 2, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '-': [0, 0, 7, 0, 0], "'": [2, 2, 0, 0, 0], '/': [1, 1, 2, 4, 4], '+': [0, 2, 7, 2, 0], ' ': [0, 0, 0, 0, 0], '&': [2, 5, 2, 5, 3], ',': [0, 0, 0, 2, 4], '#': [5, 7, 5, 7, 5], '>': [4, 2, 1, 2, 4], '<': [1, 2, 4, 2, 1] };
function ptext(str, x, y, col, s = 1, center = false, ctx = cx) {
  str = String(str).toUpperCase(); if (center) x -= (str.length * 4 - 1) * s / 2;
  ctx.fillStyle = col;
  for (const ch of str) { const g = GL[ch] || GL['?']; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (g[r] & (4 >> c)) ctx.fillRect(Math.round(x + c * s), Math.round(y + r * s), s, s); x += 4 * s; }
}

// ---------------- input ----------------
const K = {}, KP = {};
const BLOCK = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'F5', 'F9'];
addEventListener('keydown', e => {
  if (BLOCK.includes(e.code)) e.preventDefault();
  if (!K[e.code]) KP[e.code] = true; K[e.code] = true; AU.init();
  if (typeof UI !== 'undefined') UI.key(e.code);
});
addEventListener('keyup', e => { K[e.code] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; });
const PAD = { b: [], pb: [], ax: 0, ay: 0 };
function pollPad() {
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g) : null;
  PAD.pb = PAD.b.slice(); if (!gp) { PAD.b = []; PAD.ax = 0; PAD.ay = 0; return; }
  PAD.b = gp.buttons.map(b => b.pressed); PAD.ax = Math.abs(gp.axes[0]) > .35 ? gp.axes[0] : 0; PAD.ay = Math.abs(gp.axes[1]) > .45 ? gp.axes[1] : 0;
  if (PAD.b[14]) PAD.ax = -1; if (PAD.b[15]) PAD.ax = 1; if (PAD.b[12]) PAD.ay = -1; if (PAD.b[13]) PAD.ay = 1;
  [[0, 'Space'], [2, 'KeyE'], [1, 'ShiftLeft'], [4, 'KeyQ'], [5, 'Tab'], [9, 'Escape'], [8, 'KeyJ']].forEach(([i, code]) => {
    if (PAD.b[i] && !PAD.pb[i]) { KP[code] = true; AU.init(); if (typeof UI !== 'undefined') UI.key(code); }
  });
}
const padHeld = i => !!PAD.b[i];
const TOUCH = {};
const IN = {
  left: () => K.ArrowLeft || K.KeyA || PAD.ax < 0 || TOUCH.left,
  right: () => K.ArrowRight || K.KeyD || PAD.ax > 0 || TOUCH.right,
  up: () => K.ArrowUp || K.KeyW || PAD.ay < 0,
  down: () => K.ArrowDown || K.KeyS || PAD.ay > 0,
  jumpP: () => KP.Space || KP.KeyW || KP.ArrowUp || KP.TouchJump,
  jumpH: () => K.Space || K.KeyW || K.ArrowUp || padHeld(0) || TOUCH.jump,
  sneak: () => K.ShiftLeft || K.ShiftRight || padHeld(1) || padHeld(6) || padHeld(7) || TOUCH.sneak,
  useP: () => KP.KeyE || KP.KeyF || KP.TouchUse,
};

// ---------------- audio (tiny synth) ----------------
const AU = {
  ctx: null, on: true, music: true, mg: null, sg: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    this.sg = this.ctx.createGain(); this.sg.gain.value = 0.5; this.sg.connect(this.ctx.destination);
    this.mg = this.ctx.createGain(); this.mg.gain.value = this.music ? 0.32 : 0; this.mg.connect(this.ctx.destination);
    this.startMusic();
  },
  tone(f, d, type = 'square', v = 0.15, slide = 0, delay = 0, dest) {
    if (!this.ctx || !this.on) return; const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(dest || this.sg); o.start(t); o.stop(t + d + 0.02);
  },
  noise(d, v = 0.2, f = 900, delay = 0) {
    if (!this.ctx || !this.on) return; const t = this.ctx.currentTime + delay, n = this.ctx.sampleRate * d, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), fl = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = b; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = v;
    s.connect(fl); fl.connect(g); g.connect(this.sg); s.start(t);
  },
  sfx(n) {
    if (!this.ctx) return;
    const S = {
      jump: () => this.tone(330, .12, 'square', .07, 330), dbl: () => { this.tone(520, .1, 'square', .06, 400); this.tone(780, .1, 'triangle', .05, 300, .05); },
      land: () => this.noise(.08, .12, 400), step: () => this.noise(.03, .04, 1400), thud: () => { this.noise(.25, .35, 260); this.tone(70, .25, 'sine', .3, -30); },
      pick: () => { this.tone(660, .07, 'square', .07); this.tone(990, .08, 'square', .06, 0, .06); }, throw: () => this.tone(500, .15, 'triangle', .1, -300),
      clue: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .22, 'triangle', .1, 0, i * .08)),
      letter: () => [392, 494, 587, 784].forEach((f, i) => this.tone(f, .3, 'sine', .1, 0, i * .1)),
      alert: () => { this.tone(880, .12, 'square', .1); this.tone(1175, .18, 'square', .1, 0, .1); }, hmm: () => this.tone(300, .2, 'triangle', .08, 80),
      caught: () => { this.tone(400, .9, 'sawtooth', .1, -330); this.noise(.8, .15, 1800); }, swap: () => { this.tone(440, .06, 'square', .06, 440); this.noise(.06, .06, 3000); },
      power: () => { this.tone(110, .5, 'sawtooth', .07, 330); this.tone(880, .12, 'square', .05, 0, .4); }, door: () => this.noise(.4, .12, 600),
      sketch: () => [880, 1175, 1318, 1568, 1760].forEach((f, i) => this.tone(f, .15, 'sine', .06, 0, i * .05)), smash: () => { this.noise(.5, .45, 900); this.tone(60, .4, 'sine', .35, -20); },
      save: () => { this.tone(784, .1, 'square', .06); this.tone(1046, .15, 'square', .06, 0, .1); }, talk: () => this.tone(rnd(500, 700), .03, 'square', .025),
      skip: () => { for (let i = 0; i < 14; i++) this.tone(rnd(100, 1600), .12, 'square', .06, 0, i * .06); this.noise(1.2, .2, 3000); },
      splash: () => this.noise(.5, .25, 700), meow: () => { this.tone(700, .25, 'sine', .08, 300); this.tone(900, .2, 'sine', .06, -400, .2); },
      solved: () => [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, .35, 'square', .07, 0, i * .09)), wrong: () => { this.tone(300, .2, 'square', .08, -100); this.tone(220, .3, 'square', .08, -60, .2); },
      click: () => this.tone(900, .04, 'square', .05), box: () => this.noise(.12, .08, 500),
    };
    S[n] && S[n]();
  },
  // gentle generative synthwave pad + arpeggio
  keyOf: 0, startMusic() {
    if (this._mt) return; const c = this.ctx; let next = c.currentTime + .1, step = 0;
    const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bpm = 84, sd = 60 / bpm / 2;
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    this._mt = setInterval(() => {
      if (!this.music || !this.ctx) return;
      while (next < c.currentTime + .4) {
        const bar = Math.floor(step / 8) % 4, ch = prog[bar].map(n => n + this.keyOf), i = step % 8;
        if (i === 0) ch.forEach(n => { this.tone(hz(n), sd * 8, 'triangle', .035, 0, next - c.currentTime, this.mg); this.tone(hz(n) * 1.004, sd * 8, 'sine', .03, 0, next - c.currentTime, this.mg); });
        if (i === 0 || i === 4) this.tone(hz(ch[0] - 24), sd * 3.5, 'sine', .09, 0, next - c.currentTime, this.mg);
        const arp = [0, 1, 2, 1, 0, 2, 1, 2][i]; if (step % 2 === 0 || Math.random() < .4) this.tone(hz(ch[arp] + 12), sd * .9, 'square', .018, 0, next - c.currentTime, this.mg);
        next += sd; step++;
      }
    }, 120);
  },
  setMusic(on) { this.music = on; if (this.mg) this.mg.gain.value = on ? 0.32 : 0; },
};

// ---------------- friends ----------------
const FR = {
  rafi: { key: 'rafi', name: 'Rafi', col: '#ff8a3d', spd: 104, jump: 58, w: 16, h: 50, step: 60, skill: 'Powers machines', icon: 0, face: 'rafi_face', A: { idle: ['rafi_idle', 4], walk: ['rafi_walk', 12], jump: ['rafi_jump'], sneak: ['rafi_sneak', 9] } },
  mina: { key: 'mina', name: 'Mina', col: '#2ad1c9', spd: 118, jump: 58, w: 16, h: 50, step: 52, dbl: true, wall: true, skill: 'Double jump · wall jump · hides in boxes', icon: 1, face: 'mina_face', A: { idle: ['mina_idle', 4], walk: ['mina_walk', 13], jump: ['mina_jump'], sneak: ['mina_sneak', 9] } },
  dev: { key: 'dev', name: 'Dev', col: '#ffb547', spd: 90, jump: 41, w: 20, h: 58, step: 92, heavy: true, skill: 'Pushes heavy things · smashes walls · throws far', icon: 3, face: 'dev_face', A: { idle: ['dev_idle', 4], walk: ['dev_walk', 11], jump: ['dev_jump'], sneak: ['dev_sneak', 8] } },
  sora: { key: 'sora', name: 'Sora', col: '#b9a2ff', spd: 100, jump: 54, w: 16, h: 50, step: 52, sketch: true, skill: 'Draws bridges · sketches back erased words', icon: 5, face: 'sora_face', A: { idle: ['sora_idle', 0, [3]], walk: ['sora_walk', 10], jump: ['sora_walk', 0, [2]], sneak: ['sora_sneak', 9] } },
};
const ORDER = ['rafi', 'mina', 'dev', 'sora'];
const jumpV = h => Math.sqrt(2 * GRAV * h);

// ---------------- world ----------------
const W = { lv: null, tiles: [], w: 0, h: 0, ents: [], p: null, cam: { x: 0, y: 0 }, t: 0, noises: [], fx: [], chan: {}, schan: {}, flags: {}, busy: 0, check: null, tileCv: null, wallCv: null, shake: 0, prompt: null };
const tileAt = (tx, ty) => (ty < 0 || ty >= W.h) ? '.' : (tx < 0 || tx >= W.w) ? '#' : W.tiles[ty][tx];
const SOLID = c => c === '#' || c === 'X';
function solidPx(x, y) { const c = tileAt(Math.floor(x / T), Math.floor(y / T)); return SOLID(c); }

function rectsNear(b) {
  const out = [], x0 = Math.floor(b.x / T) - 1, x1 = Math.floor((b.x + b.w) / T) + 1, y0 = Math.floor(b.y / T) - 1, y1 = Math.floor((b.y + b.h) / T) + 1;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const c = tileAt(tx, ty);
    if (SOLID(c)) out.push({ x: tx * T, y: ty * T, w: T, h: T });
    else if (c === '=' || c === '-') out.push({ x: tx * T, y: ty * T, w: T, h: 6, oneway: true });
    else if (c === 'H' && !b.ladder && tileAt(tx, ty - 1) !== 'H' && b !== null) out.push({ x: tx * T, y: ty * T, w: T, h: 4, oneway: true });
    else if (c === '~' && b.floats && tileAt(tx, ty - 1) !== '~') out.push({ x: tx * T, y: ty * T + 4, w: T, h: 8, oneway: true, water: true });
  }
  for (const e of W.ents) if (e.solid && e !== b && e.solid() && !(b.ignore && b.ignore(e))) out.push(e.rect ? e.rect() : e);
  return out;
}
function moveBody(b, dx, dy) {
  const res = { hx: 0, hy: 0, land: false, ground: null };
  let n = Math.ceil(Math.abs(dx) / 5), sx = n ? dx / n : 0;
  outerX: for (let i = 0; i < n; i++) {
    b.x += sx;
    for (const r of rectsNear(b)) {
      if (r.oneway || !overlap(b, r)) continue;
      if (b === W.p && r.kind === 'crate' && W.p.canPush(r)) { r.push(sx); if (!overlap(b, r)) continue; }
      b.x = sx > 0 ? r.x - b.w : r.x + r.w; res.hx = Math.sign(sx); res.wall = r; break outerX;
    }
  }
  n = Math.ceil(Math.abs(dy) / 5); const sy = n ? dy / n : 0;
  outerY: for (let i = 0; i < n; i++) {
    const pb = b.y + b.h; b.y += sy;
    for (const r of rectsNear(b)) {
      if (!overlap(b, r)) continue;
      if (r.oneway) { if (sy > 0 && pb <= r.y + 0.5 && !b.dropThrough) { b.y = r.y - b.h; res.land = true; res.ground = r; break outerY; } continue; }
      if (sy > 0) { b.y = r.y - b.h; res.land = true; res.ground = r; } else { b.y = r.y + r.h; res.hy = -1; }
      break outerY;
    }
  }
  return res;
}
function los(x0, y0, x1, y1) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 6);
  for (let i = 1; i < n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (solidPx(x, y)) return false;
    for (const e of W.ents) if (e.blocksSight && e.blocksSight() && x > e.x && x < e.x + e.w && y > e.y && y < e.y + e.h) return false;
  }
  return true;
}
function noise(x, y, r, src, vis = true) {
  W.noises.push({ x, y, r, t: 0, vis, src });
  for (const e of W.ents) if (e.hear) e.hear(x, y, r, src);
}
function fx(o) { W.fx.push(Object.assign({ t: 0, life: 1 }, o)); }
function sparkle(x, y, col = '#ffd86b', n = 8, sp = 60) { for (let i = 0; i < n; i++) fx({ k: 'p', x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp * .4) - 20, col, life: rnd(.4, .9), g: 60 }); }
function dust(x, y, n = 6) { for (let i = 0; i < n; i++) fx({ k: 'p', x, y, vx: rnd(-50, 50), vy: rnd(-40, -5), col: '#c9bfe6', life: rnd(.3, .6), g: 40 }); }

// ============================================================
//  Entities
// ============================================================
class Ent {
  constructor(d) { Object.assign(this, d); }
  init() { } update(dt) { } draw() { } drawFront() { }
  save() { return null; } load(s) { }
  get cxp() { return this.x + this.w / 2; }
  near(p, r = 26) { return Math.abs(p.x + p.w / 2 - (this.x + this.w / 2)) < this.w / 2 + r && p.y < this.y + this.h + 8 && p.y + p.h > this.y - 10; }
}
const TYPES = {};
const reg = (n, c) => TYPES[n] = c;

// ---- player ----
class Player {
  constructor(x, bottom, ch) { this.ch = ch; const f = FR[ch]; this.w = f.w; this.h = f.h; this.x = x; this.y = bottom - this.h; this.vx = 0; this.vy = 0; this.dir = 1; this.onGround = false; this.t = 0; this.coyote = 0; this.jbuf = 0; this.air = 0; this.stepT = 0; this.wallDir = 0; this.wallLock = 0; this.ladder = false; this.carry = null; this.inBox = null; this.grab = null; this.caught = 0; this.ground = null; this.anim = 0; this.act = null; this.actT = 0; this.peakVy = 0; }
  get f() { return FR[this.ch]; }
  canPush(c) { return this.onGround && !this.inBox && !this.ladder && (c.heavy ? this.f.heavy : true); }
  ignore(e) { return e === this.carry; }
  swap(ch) {
    if (ch === this.ch || this.caught) return;
    const f = FR[ch], nh = f.h, nw = f.w, ox = this.x, oy = this.y;
    const ow = this.w, oh = this.h; this.w = nw; this.h = nh; this.y = oy + oh - nh;
    const bx = ox + ow / 2 - nw / 2; let fit = false;
    for (const dx of [0, -3, 3, -6, 6, -10, 10]) { this.x = bx + dx; if (!rectsNear(this).some(r => !r.oneway && overlap(this, r))) { fit = true; break; } }
    if (!fit) { this.x = ox; this.y = oy; this.w = ow; this.h = oh; UI.toast(`Not enough room for ${f.name} here`); AU.sfx('wrong'); return; }
    if (this.inBox) this.exitBox();
    if (this.grab) this.grab = null;
    this.ch = ch; this.air = 0; AU.sfx('swap'); sparkle(this.x + this.w / 2, this.y + this.h / 2, f.col, 14, 80);
    UI.hud();
  }
  exitBox() { if (!this.inBox) return; const b = this.inBox; b.x = this.x + this.w / 2 - b.w / 2; b.y = this.y + this.h - b.h; b.hidden = false; this.inBox = null; AU.sfx('box'); }
  update(dt) {
    const f = this.f; this.t += dt;
    if (this.caught) { this.vx = 0; this.caught += dt; return; }
    // ride moving platforms
    if (this.ground && this.ground.dyMove) this.y += this.ground.dyMove;
    if (this.ground && this.ground.belt && this.ground.on && this.ground.on()) this.x += this.ground.belt * dt;
    const L = IN.left(), R = IN.right(), dir = (R ? 1 : 0) - (L ? 1 : 0);
    const sneak = IN.sneak() && this.onGround && !this.ladder;
    this.sneaking = sneak || !!this.inBox;
    let spd = f.spd * (sneak ? .45 : 1); if (this.carry) spd *= .85; if (this.inBox) spd = 42; if (this.grab) spd = this.grab.heavy ? 50 : 60;
    if (this.act && this.actT > 0) { this.actT -= dt; spd = 0; if (this.actT <= 0) this.act = null; }
    if (this.wallLock > 0) this.wallLock -= dt;
    // ladders
    const onLad = this.overLadder();
    if (!this.ladder && onLad && (IN.up() || (IN.down() && !this.onGround) || (IN.down() && this.ladderBelow())) && !this.inBox && !this.carry) { this.ladder = true; this.vx = 0; this.x = Math.floor((this.x + this.w / 2) / T) * T + T / 2 - this.w / 2; }
    if (this.ladder) {
      if (!this.overLadder() && !this.ladderBelow()) this.ladder = false;
      this.vy = IN.up() ? -85 : IN.down() ? 95 : 0; this.vx = dir * 40;
      this.dropThrough = IN.down();
      if (IN.jumpP()) { this.ladder = false; this.vy = -jumpV(f.jump) * .7; this.dropThrough = false; }
      const r = moveBody(this, this.vx * dt, this.vy * dt); this.dropThrough = false;
      if (r.land && IN.down()) { this.ladder = false; }
      if (this.ladder && !this.overLadder() && IN.up()) { this.ladder = false; this.vy = -120; }
      this.onGround = false; this.anim += Math.abs(this.vy) * dt / 12; this.checkHaz(); return;
    }
    // horizontal
    const target = dir * spd, acc = this.onGround ? 16 : 8;
    if (this.wallLock <= 0) this.vx += (target - this.vx) * Math.min(1, dt * acc);
    if (dir && !this.grab && this.wallLock <= 0) this.dir = dir;
    // jumping
    if (IN.jumpP()) this.jbuf = .14; else this.jbuf -= dt;
    this.coyote = this.onGround ? .1 : this.coyote - dt;
    if (this.jbuf > 0 && !this.inBox && !this.grab) {
      if (this.coyote > 0) { this.vy = -jumpV(f.jump); this.jbuf = 0; this.coyote = 0; this.air = f.dbl ? 1 : 0; AU.sfx('jump'); if (IN.down()) { this.dropThrough = true; this.vy = 60; } }
      else if (f.wall && this.wallDir && !(this.air > 0 && dir === this.wallDir)) { this.vy = -jumpV(f.jump) * .95; this.vx = -this.wallDir * f.spd * 1.35; this.dir = -this.wallDir; this.wallLock = .16; this.jbuf = 0; this.air = 1; AU.sfx('jump'); dust(this.x + (this.wallDir > 0 ? this.w : 0), this.y + this.h / 2, 5); }
      else if (this.air > 0) { this.vy = -jumpV(f.jump) * .92; this.air--; this.jbuf = 0; AU.sfx('dbl'); sparkle(this.x + this.w / 2, this.y + this.h, '#2ad1c9', 10, 50); }
    }
    if (!IN.jumpH() && this.vy < -120) this.vy += GRAV * dt * 1.3;
    this.vy = Math.min(this.vy + GRAV * dt, 560);
    if (this.wallDir && this.vy > 80 && f.wall && dir === this.wallDir) this.vy = 80;
    // grabbed crate moves with us
    if (this.grab) {
      const g = this.grab; if (!this.onGround || Math.abs((g.y + g.h) - (this.y + this.h)) > 6 || Math.abs(g.cxp - (this.x + this.w / 2)) > g.w / 2 + this.w / 2 + 10) this.grab = null;
      else if (this.vx * (g.cxp - (this.x + this.w / 2)) < 0) { const m = g.push(this.vx * dt); this.vx = m / dt; } // pulling
    }
    const wasG = this.onGround, fallV = this.vy;
    const r = moveBody(this, this.vx * dt, this.vy * dt); this.dropThrough = false;
    if (r.hx) { this.vx = 0; }
    this.wallDir = (!this.onGround && r.hx && r.wall && !r.wall.kind) ? r.hx : (this.onGround ? 0 : (this.touchWall()));
    if (r.hy) this.vy = 0;
    this.onGround = r.land; this.ground = r.ground || null;
    if (r.land) { if (!wasG && fallV > 330) { const big = this.f.heavy ? 110 : 75; noise(this.x + this.w / 2, this.y + this.h, this.sneaking ? big * .5 : big, 'player'); dust(this.x + this.w / 2, this.y + this.h, 8); AU.sfx('land'); } this.vy = 0; this.air = f.dbl ? 1 : 0; }
    // footsteps
    if (this.onGround && Math.abs(this.vx) > 30 && !this.sneaking) { this.stepT -= dt; if (this.stepT <= 0) { this.stepT = .4; noise(this.x + this.w / 2, this.y + this.h, f.step + (this.carry ? 10 : 0), 'player'); AU.sfx('step'); } } else this.stepT = .1;
    if (this.inBox) { const b = this.inBox; b.x = this.x + this.w / 2 - b.w / 2; b.y = this.y + this.h - b.h; }
    if (this.carry) { const c = this.carry; c.x = this.x + this.w / 2 - c.w / 2; c.y = this.y - c.h - 2; }
    this.anim += Math.abs(this.vx) * dt / 9;
    this.checkHaz();
  }
  touchWall() { for (const d of [-1, 1]) { const tx = d > 0 ? this.x + this.w + 1 : this.x - 1; if (solidPx(tx, this.y + 8) && solidPx(tx, this.y + this.h - 8)) return d; } return 0; }
  overLadder() { const tx = Math.floor((this.x + this.w / 2) / T); for (let y = this.y + 4; y < this.y + this.h; y += 8) if (tileAt(tx, Math.floor(y / T)) === 'H') return true; return false; }
  ladderBelow() { return tileAt(Math.floor((this.x + this.w / 2) / T), Math.floor((this.y + this.h + 2) / T)) === 'H'; }
  checkHaz() {
    const tx0 = Math.floor((this.x + 3) / T), tx1 = Math.floor((this.x + this.w - 3) / T), ty = Math.floor((this.y + this.h - 4) / T);
    for (let tx = tx0; tx <= tx1; tx++) { const c = tileAt(tx, ty); if (c === '~' || c === '^') { return GAME.die(c === '~' ? 'splash' : 'zap'); } }
    if (this.y > W.h * T + 40) GAME.die('fall');
  }
  draw() {
    if (this.inBox) {
      const moving = Math.abs(this.vx) > 8; spr(moving ? 'box_walk' : 'box_peek', moving ? this.anim / 2 : (W.t * 3) % 4, this.x + this.w / 2, this.y + this.h, this.dir < 0); return;
    }
    const f = this.f, A = f.A; let a, fr;
    if (this.act === 'throw' && this.ch === 'dev') { a = ['dev_throw']; fr = Math.min(4, (0.5 - this.actT) * 10); }
    else if (this.act === 'draw' && this.ch === 'sora') { a = ['sora_draw']; fr = Math.min(6, (0.9 - this.actT) * 8); }
    else if (this.ladder) { a = A.walk; fr = this.anim; }
    else if (!this.onGround) { a = A.jump; fr = a[2] ? a[2][0] : (this.vy < -140 ? 1 : this.vy < 140 ? 2 : 3); }
    else if (this.sneaking && Math.abs(this.vx) > 5) { a = A.sneak; fr = this.anim * .9; }
    else if (this.sneaking) { a = A.sneak; fr = 0; }
    else if (Math.abs(this.vx) > 12) { a = A.walk; fr = a[2] ? a[2][Math.floor(this.anim) % a[2].length] : this.anim; }
    else { a = A.idle; fr = a[2] ? a[2][0] : W.t * (a[1] || 4); }
    let alpha = null;
    if (this.caught) alpha = Math.max(0, 1 - this.caught / 1.2);
    spr(a[0], fr, this.x + this.w / 2, this.y + this.h, this.dir < 0, alpha);
    if (this.caught) { cx.fillStyle = `rgba(200,200,215,${Math.min(.7, this.caught)})`; for (let i = 0; i < 10; i++) cx.fillRect(this.x + rnd(-4, this.w + 4), this.y + rnd(0, this.h), 2, 2); }
  }
}

// ---- crates ----
reg('crate', class extends Ent {
  init() { this.kind = 'crate'; this.w = this.heavy ? 34 : 30; this.h = this.heavy ? 32 : 30; this.x = this.px + (32 - this.w) / 2; this.y = this.by - this.h; this.vy = 0; this.floats = true; this.ground = null; this.scrape = 0; }
  solid() { return true; }
  blocksSight() { return true; }
  push(dx) {
    const ox = this.x; const riders = W.ents.filter(e => e.kind === 'crate' && e.ground === this);
    const pr = W.p.ground === this;
    moveBody(this, dx, 0); const m = this.x - ox;
    if (m) { riders.forEach(r => moveBody(r, m, 0)); if (pr) moveBody(W.p, m, 0); this.scrape -= Math.abs(m); if (this.scrape <= 0) { this.scrape = 22; noise(this.cxp, this.y + this.h, this.heavy ? 95 : 55, 'crate'); dust(m > 0 ? this.x : this.x + this.w, this.y + this.h, 2); } }
    return m;
  }
  update(dt) {
    if (this.ground && this.ground.dyMove) this.y += this.ground.dyMove;
    if (this.ground && this.ground.belt && this.ground.on && this.ground.on()) { const m = this.belt(this.ground.belt * dt); }
    const v = this.vy; this.vy = Math.min(this.vy + GRAV * dt, 600);
    const r = moveBody(this, 0, this.vy * dt);
    if (r.ground && r.ground.water && W.lv.current) this.belt(W.lv.current * dt);
    if (r.land) { if (v > 260) { noise(this.cxp, this.y + this.h, this.heavy ? 150 : 110, 'crate'); AU.sfx('thud'); dust(this.cxp, this.y + this.h, 10); W.shake = this.heavy ? 6 : 3; } this.vy = 0; }
    this.ground = r.ground || null;
    if (this.y > W.h * T + 100) { this.y = this.by - this.h; this.x = this.px; this.vy = 0; } // safety respawn
  }
  belt(dx) { const ox = this.x; moveBody(this, dx, 0); return this.x - ox; }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y), w = this.w, h = this.h, th = W.lv.theme;
    if (this.look) { sprFit(this.look, x + w / 2, y + h + 1, h + (this.lookH || 0)); if (this.heavy) ptext('HEAVY', x + w / 2, y - 8 - (this.lookH || 0), '#ffb547', 1, true); return; }
    if (this.heavy) {
      cx.fillStyle = '#2c2a3e'; cx.fillRect(x, y, w, h); cx.fillStyle = '#4a4766'; cx.fillRect(x + 2, y + 2, w - 4, h - 4);
      cx.fillStyle = '#6c6990'; cx.fillRect(x + 2, y + 2, w - 4, 2); cx.fillStyle = '#ffb547'; for (let i = 0; i < 4; i++) cx.fillRect(x + 4 + i * 8, y + h - 7, 4, 3);
      cx.fillStyle = '#1b1a28'; [[4, 6], [w - 7, 6], [4, h - 12], [w - 7, h - 12]].forEach(([a, b]) => cx.fillRect(x + a, y + b, 3, 3));
      ptext('HEAVY', x + w / 2, y + 11, '#ffb547', 1, true);
    } else {
      cx.fillStyle = '#5a3420'; cx.fillRect(x, y, w, h); cx.fillStyle = '#a8693a'; cx.fillRect(x + 2, y + 2, w - 4, h - 4);
      cx.fillStyle = '#c98a4e'; cx.fillRect(x + 2, y + 2, w - 4, 2); cx.fillStyle = '#5a3420';
      cx.fillRect(x + 2, y + h / 2 - 1, w - 4, 2); for (let i = 0; i < w - 4; i += 2) { cx.fillRect(x + 2 + i, y + 2 + i * (h - 4) / (w - 4), 2, 2); }
      cx.fillStyle = '#ffd86b'; cx.fillRect(x + w - 8, y + 5, 4, 3);
    }
  }
  save() { return [this.x, this.y]; } load(s) { this.x = s[0]; this.y = s[1]; this.vy = 0; }
});

// ---- light items (pick up / throw) ----
reg('item', class extends Ent {
  init() { this.w = 14; this.h = 14; this.x = this.px + 1; this.y = this.by - this.h; this.vx = 0; this.vy = 0; this.carried = false; this.flying = false; this.floats = true; this.spin = 0; }
  update(dt) {
    if (this.carried || this.used) return;
    if (this.ground && this.ground.dyMove) this.y += this.ground.dyMove;
    this.vy = Math.min(this.vy + GRAV * dt, 600); const v = this.vy;
    const r = moveBody(this, this.vx * dt, this.vy * dt);
    if (r.hx) this.vx *= -.3;
    if (r.land) { if (this.flying || v > 300) { noise(this.cxp, this.y + this.h, this.loud || 135, 'throw'); AU.sfx('thud'); dust(this.cxp, this.y + this.h, 5); } this.flying = false; this.vy = 0; this.vx *= .5; if (Math.abs(this.vx) < 5) this.vx = 0; }
    this.ground = r.ground || null; if (this.flying) this.spin += dt * 12;
    if (this.y > W.h * T + 60) { this.x = this.px; this.y = this.by - this.h; this.vx = this.vy = 0; }
  }
  draw() {
    if (this.used) return; const x = this.x + this.w / 2, b = this.y + this.h;
    if (!this.carried && !this.flying && W.p && this.near(W.p, 30)) { cx.fillStyle = 'rgba(255,216,107,.25)'; cx.fillRect(this.x - 2, this.y - 2, this.w + 4, this.h + 4); }
    if (this.s) sprFit(this.s, x, b, this.sh || 16); else { cx.fillStyle = '#9ad'; cx.fillRect(this.x + 3, this.y + 2, 8, 12); cx.fillStyle = '#ff4f9a'; cx.fillRect(this.x + 3, this.y + 5, 8, 4); }
  }
  save() { return [this.x, this.y, this.used ? 1 : 0, this.carried ? 1 : 0]; }
  load(s) { this.x = s[0]; this.y = s[1]; this.used = !!s[2]; this.vx = this.vy = 0; this.flying = false; if (s[3]) { this.carried = true; W.p.carry = this; } else this.carried = false; }
});

// ---- cardboard hiding box ----
reg('box', class extends Ent {
  init() { this.w = 26; this.h = 28; this.x = this.px + 3; this.y = this.by - this.h; }
  draw() { if (W.p.inBox === this) return; spr('box_walk', 0, this.x + this.w / 2, this.y + this.h); }
  save() { return [this.x, this.y]; } load(s) { this.x = s[0]; this.y = s[1]; }
});

// ---- doors (open when channel on) ----
reg('door', class extends Ent {
  init() { this.w = 12; this.h = (this.hh || 4) * T; this.x = this.px + 2; this.y0 = this.by - this.h; this.y = this.y0; this.open = 0; this.was = false; }
  isOn() { return GAME.chanOn(this.ch) !== !!this.inv; }
  solid() { return this.open < .9; }
  rect() { return { x: this.x, y: this.y0, w: this.w, h: this.h * (1 - this.open) }; }
  blocksSight() { return this.open < .5; }
  update(dt) { const on = this.isOn(); if (on !== this.was) { this.was = on; AU.sfx('door'); } this.open = clamp(this.open + (on ? dt * 1.6 : -dt * 2.2), 0, 1); this.y = this.y0; this.hCur = this.h * (1 - this.open); }
  // collision uses live height
  get hgt() { return this.h; }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y0), h = Math.round(this.h * (1 - this.open));
    cx.fillStyle = '#1b1530'; cx.fillRect(x - 2, y - 4, this.w + 4, 4);
    if (h > 0) { cx.fillStyle = '#3c3560'; cx.fillRect(x, y, this.w, h); cx.fillStyle = '#5a5288'; for (let i = 4; i < h; i += 8) cx.fillRect(x + 1, y + i, this.w - 2, 2); cx.fillStyle = this.isOn() ? '#2ad1c9' : '#ff4f9a'; cx.fillRect(x + this.w / 2 - 1, y + Math.max(2, h - 10), 2, 4); }
  }
  save() { return [this.open]; } load(s) { this.open = s[0]; this.was = this.isOn(); }
});

// ---- machines (Rafi) ----
reg('machine', class extends Ent {
  init() { this.w = 16; this.h = 22; this.x = this.px; this.y = this.by - this.h; this.on = !!this.startOn; }
  update(dt) { }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y);
    cx.fillStyle = '#20193a'; cx.fillRect(x, y, 16, 22); cx.fillStyle = '#3d3366'; cx.fillRect(x + 1, y + 1, 14, 20);
    cx.fillStyle = '#140f2e'; cx.fillRect(x + 3, y + 4, 10, 7);
    const c = this.on ? '#2ad1c9' : (Math.sin(W.t * 6) > 0 ? '#ff4f9a' : '#6b2a4a'); cx.fillStyle = c; cx.fillRect(x + 4, y + 5, 8, 2); cx.fillRect(x + 5, y + 14, 6, 3);
    cx.fillStyle = '#ffb547'; cx.fillRect(x + 7, y - 3, 2, 3);
    if (this.on) { cx.fillStyle = '#2ad1c9'; cx.fillRect(x + 4 + (W.t * 20 % 8), y + 8, 1, 2); }
  }
  save() { return [this.on ? 1 : 0]; } load(s) { this.on = !!s[0]; }
});

// ---- pressure plates ----
reg('plate', class extends Ent {
  init() { this.w = 28; this.h = 4; this.x = this.px + 2; this.y = this.by - 4; this.down = false; }
  update() {
    const z = { x: this.x, y: this.y - 6, w: this.w, h: 10 }; let d = false;
    for (const e of W.ents) if ((e.kind === 'crate' || (e.type === 'item' && !e.carried && !e.used)) && overlap(z, e)) d = true;
    if (W.p && !W.p.caught && overlap(z, W.p) && W.p.onGround) d = true;
    if (d && !this.down) AU.sfx('click'); this.down = d;
  }
  draw() { const x = Math.round(this.x), y = Math.round(this.y); cx.fillStyle = '#20193a'; cx.fillRect(x - 2, y + 2, this.w + 4, 2); cx.fillStyle = this.down ? '#2ad1c9' : '#ffb547'; cx.fillRect(x, y + (this.down ? 2 : 0), this.w, this.down ? 2 : 4); }
});

// ---- lifts (move while channel on) ----
reg('lift', class extends Ent {
  init() { this.w = (this.ww || 3) * T; this.h = 8; this.x = this.px; this.ya = this.row * T; this.yb = this.row2 * T; this.y = this.ya; this.oneway = true; this.dyMove = 0; this.dirm = 1; this.wait = 0; }
  solid() { return true; }
  update(dt) {
    const on = GAME.chanOn(this.ch); const oy = this.y;
    if (on) {
      if (this.wait > 0) this.wait -= dt;
      else { const tgt = this.dirm > 0 ? this.yb : this.ya, s = Math.sign(tgt - this.y) * 55 * dt; if (Math.abs(tgt - this.y) <= Math.abs(s)) { this.y = tgt; this.dirm *= -1; this.wait = 1.2; } else this.y += s; }
    } else if (this.ret) { const s = Math.sign(this.ya - this.y) * 55 * dt; if (Math.abs(this.ya - this.y) <= Math.abs(s)) this.y = this.ya; else this.y += s; }
    this.dyMove = this.y - oy;
  }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y);
    cx.fillStyle = 'rgba(42,209,201,.25)'; cx.fillRect(x + this.w / 2 - 1, Math.min(this.ya, this.yb) - 40, 2, Math.abs(this.yb - this.ya) + 40);
    cx.fillStyle = '#2b2346'; cx.fillRect(x, y, this.w, 8); cx.fillStyle = '#6c6990'; cx.fillRect(x, y, this.w, 2);
    cx.fillStyle = GAME.chanOn(this.ch) ? '#2ad1c9' : '#ff4f9a'; for (let i = 4; i < this.w - 2; i += 8) cx.fillRect(x + i, y + 4, 3, 2);
  }
  save() { return [this.y, this.dirm]; } load(s) { this.y = s[0]; this.dirm = s[1]; }
});

// ---- conveyor belts ----
reg('belt', class extends Ent {
  init() { this.w = this.ww * T; this.h = 10; this.x = this.px; this.y = this.by - 10; this.belt = this.speed || 45; }
  solid() { return true; }
  on() { return GAME.chanOn(this.ch); }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y), o = this.on() ? Math.floor(W.t * this.belt / 2) % 8 : 0;
    cx.fillStyle = '#1b1530'; cx.fillRect(x, y, this.w, 10); cx.fillStyle = '#4a4766'; cx.fillRect(x, y, this.w, 3);
    cx.fillStyle = '#ffb547'; for (let i = -8; i < this.w; i += 8) { const xx = x + i + (this.belt > 0 ? o : 8 - o); if (xx >= x && xx < x + this.w - 3) cx.fillRect(xx, y + 1, 3, 1); }
    cx.fillStyle = '#2c2a3e'; for (let i = 6; i < this.w; i += 14) cx.fillRect(x + i, y + 4, 5, 5);
  }
});

// ---- Sora's sketch bridge point ----
reg('sketch', class extends Ent {
  init() { this.w = 16; this.h = 16; this.x = this.px; this.y = this.by - 16; this.bt = 0; }
  update(dt) { if (this.bt > 0) { this.bt -= dt; if (this.bt <= 0) AU.sfx('door'); } }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y), b = Math.sin(W.t * 4) * 2;
    cx.fillStyle = 'rgba(185,162,255,.35)'; cx.fillRect(x + 2, y + 4 + b, 12, 10);
    cx.fillStyle = '#b9a2ff'; cx.fillRect(x + 7, y + b, 2, 12); cx.fillStyle = '#fff'; cx.fillRect(x + 7, y + b, 2, 2); cx.fillStyle = '#ffd86b'; cx.fillRect(x + 7, y + 10 + b, 2, 2);
  }
  save() { return [this.bt]; } load(s) { this.bt = s[0]; }
});
reg('bridge', class extends Ent { // spawned by sketch point
  init() { this.w = this.len * T; this.h = 6; this.x = this.px; this.y = this.by; this.oneway = true; this.dyMove = 0; }
  solid() { return this.src.bt > 0; }
  draw() {
    const bt = this.src.bt; if (bt <= 0) return; if (bt < 3 && Math.floor(bt * 8) % 2) return;
    const x = Math.round(this.x), y = Math.round(this.y), grow = Math.min(1, (this.src.dur - bt) * 3), w = this.w * grow;
    cx.fillStyle = 'rgba(185,162,255,.25)'; cx.fillRect(x, y - 3, w, 12);
    cx.fillStyle = '#b9a2ff'; cx.fillRect(x, y, w, 2); cx.fillStyle = '#e6dcff'; for (let i = 0; i < w; i += 6) cx.fillRect(x + i, y + 2, 4, 2);
    cx.fillStyle = '#8d76e0'; for (let i = 0; i < w; i += 12) cx.fillRect(x + i, y + 4, 1, 3);
    if (Math.random() < .3) fx({ k: 'p', x: x + rnd(0, w), y: y, vx: 0, vy: -20, col: '#e6dcff', life: .5, g: 0 });
  }
});

// ---- breakable wall marker (tiles 'X'), handled by GAME.useNear ----

// ---- NPC ----
reg('npc', class extends Ent {
  init() { const m = MF.sprites[this.s]; this.w = 24; this.h = m ? m.h - 2 : 56; this.x = this.px + 4; this.y = this.by - this.h; }
  draw() { spr(this.s, W.t * (this.fps || 3), this.x + this.w / 2, this.y + this.h, this.flip); if (this.talked !== true && !this.quiet) { const b = Math.sin(W.t * 4) * 2; ptext('...', this.x + this.w / 2, this.y - 10 + b, '#ffd86b', 1, true); } }
  save() { return [this.talked ? 1 : 0, this.gone ? 1 : 0]; } load(s) { this.talked = !!s[0]; this.gone = !!s[1]; }
});

// ---- clue ----
reg('clue', class extends Ent {
  init() { this.w = 16; this.h = 16; this.x = this.px; this.y = this.by - 16 - (this.lift || 0); this.got = GAME.S.clues.includes(this.id); }
  draw() {
    if (this.got) return; const x = this.x + 8, y = this.y + 8 + Math.sin(W.t * 3) * 2, er = this.erased && !this.revealed;
    const c = er ? '#9a96b0' : '#ffd86b';
    cx.fillStyle = er ? 'rgba(160,160,180,.25)' : 'rgba(255,216,107,.25)'; cx.fillRect(x - 7, y - 7, 14, 14);
    cx.fillStyle = c; cx.fillRect(x - 1, y - 6, 2, 12); cx.fillRect(x - 6, y - 1, 12, 2); cx.fillRect(x - 3, y - 3, 6, 6);
    cx.fillStyle = er ? '#55526a' : '#fff'; cx.fillRect(x - 1, y - 1, 2, 2);
    if (Math.random() < .05) fx({ k: 'p', x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: 0, vy: -15, col: c, life: .6, g: 0 });
  }
  save() { return [this.got ? 1 : 0, this.revealed ? 1 : 0]; } load(s) { this.got = !!s[0] || GAME.S.clues.includes(this.id); this.revealed = !!s[1]; }
});

// ---- Lumi's letters ----
reg('letter', class extends Ent {
  init() { this.w = 16; this.h = 14; this.x = this.px; this.y = this.by - 16 - (this.lift || 0); this.got = GAME.S.letters.includes(this.i); }
  draw() { if (this.got) return; const b = Math.sin(W.t * 2.5 + 1) * 2; cx.fillStyle = 'rgba(255,216,107,.18)'; cx.fillRect(this.x - 3, this.y - 3 + b, 22, 20); sprFit('env' + (this.i % 7), this.x + 8, this.y + this.h + b, 14); }
  save() { return [this.got ? 1 : 0]; } load(s) { this.got = !!s[0] || GAME.S.letters.includes(this.i); }
});

// ---- Nix the cat ----
reg('nix', class extends Ent {
  init() { this.w = 20; this.h = 20; this.x = this.px; this.y = this.by - 20; this.st = 'sit'; this.a = 1; this.seen = !!GAME.S.nix[W.lv.id]; if (this.seen) this.st = 'gone'; }
  update(dt) {
    if (this.st === 'sit' && W.p && Math.hypot(W.p.x - this.x, W.p.y + W.p.h - (this.y + this.h)) < 70) { this.st = 'walk'; this.tt = 0; GAME.nixSeen(); AU.sfx('meow'); }
    if (this.st === 'walk') { this.tt += dt; this.x += (this.dir || 1) * 40 * dt; this.a = Math.max(0, 1 - this.tt / 1.6); if (this.a <= 0) this.st = 'gone'; }
  }
  draw() { if (this.st === 'gone') return; if (this.st === 'sit') spr('nix_sit', W.t * 3, this.x + 10, this.y + this.h, this.dir < 0); else spr('nix_walk', this.tt * 12, this.x + 10, this.y + this.h, (this.dir || 1) < 0, this.a); cx.fillStyle = '#7dff9a'; if (this.st === 'sit' && Math.sin(W.t * 2) > .9) { } }
  save() { return [this.st === 'gone' ? 1 : 0]; } load(s) { if (s[0]) this.st = 'gone'; }
});

// ---- Lumi (ghost) ----
reg('lumi', class extends Ent {
  init() { this.w = 20; this.h = 44; this.x = this.px; this.y = this.by - 44; this.a = this.show ? 1 : 0; this.ta = this.a; this.tx = null; this.form = 0; }
  update(dt) { this.a = lerp(this.a, this.ta, Math.min(1, dt * 3)); if (this.tx != null) { const d = this.tx - this.x; this.x += Math.sign(d) * Math.min(Math.abs(d), 70 * dt); if (Math.abs(d) < 1) this.tx = null; } if (this.form > 0) this.form -= dt; }
  draw() {
    if (this.a < .02) return; const b = Math.sin(W.t * 2) * 3;
    if (this.form > 0) spr('lumi_form', (1.2 - this.form) * 5, this.x + 10, this.y + this.h + b, this.flip, this.a);
    else spr('lumi', W.t * 6, this.x + 10, this.y + this.h + b, this.flip, this.a * (.85 + Math.sin(W.t * 5) * .1));
    if (Math.random() < .2 * this.a) fx({ k: 'p', x: this.x + rnd(0, 20), y: this.y + rnd(10, 44) + b, vx: 0, vy: -20, col: '#ffd86b', life: .8, g: 0 });
  }
  save() { return [this.x, this.ta]; } load(s) { this.x = s[0]; this.ta = this.a = s[1]; }
});

// ---- payphone checkpoint ----
reg('phone', class extends Ent {
  init() { this.w = 16; this.h = 34; this.x = this.px; this.y = this.by - 34; this.lit = false; }
  update() { if (!this.lit && W.p && overlap(W.p, this) && !W.p.caught) { this.lit = true; GAME.checkpoint(this); } }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y);
    cx.fillStyle = '#20193a'; cx.fillRect(x + 6, y + 18, 4, 16); cx.fillStyle = '#2b2346'; cx.fillRect(x, y, 16, 20); cx.fillStyle = this.lit ? '#2ad1c9' : '#ff4f9a'; cx.fillRect(x, y, 16, 3);
    cx.fillStyle = '#140f2e'; cx.fillRect(x + 3, y + 5, 10, 8); cx.fillStyle = '#ffd86b'; cx.fillRect(x + 4, y + 15, 8, 2); ptext('SAVE', x + 8, y - 7, this.lit ? '#2ad1c9' : '#ffd86b', 1, true);
  }
  save() { return [this.lit ? 1 : 0]; } load(s) { this.lit = !!s[0]; }
});

// ---- exit ----
reg('exit', class extends Ent {
  init() { this.w = 24; this.h = 48; this.x = this.px - 4; this.y = this.by - 48; }
  draw() {
    if (this.invisible) return; const x = Math.round(this.x), y = Math.round(this.y), b = Math.sin(W.t * 3) * 2;
    cx.fillStyle = 'rgba(42,209,201,.18)'; cx.fillRect(x, y, this.w, this.h); cx.fillStyle = '#2ad1c9'; cx.fillRect(x, y, this.w, 2); cx.fillRect(x, y, 2, this.h); cx.fillRect(x + this.w - 2, y, 2, this.h);
    ptext(this.label || 'EXIT', x + this.w / 2, y - 9 + b, '#2ad1c9', 1, true); ptext('>', x + this.w / 2, y + 20 + b, '#e8fffd', 2, true);
  }
});

// ---- triggers & hints ----
reg('trig', class extends Ent {
  init() { this.w = (this.ww || 1) * T; this.h = (this.hh || 22) * T; this.x = this.px; this.y = this.by - this.h; this.done = false; }
  update(dt) { if (this.cool > 0) { this.cool -= dt; return; } if (!this.done && !W.busy && W.p && !W.p.caught && overlap(W.p, this) && (!this.need || GAME.S.clues.includes(this.need))) { this.done = true; GAME.run(this.run); } }
  save() { return [this.done ? 1 : 0]; } load(s) { this.done = !!s[0]; }
});
reg('hint', class extends Ent {
  init() { this.w = (this.ww || 4) * T; this.h = (this.hh || 22) * T; this.x = this.px; this.y = this.by - this.h; }
  update() { if (W.p && overlap(W.p, this) && (!this.unless || !this.unless())) W.hint = this.text; }
});

// ---- decoration ----
reg('deco', class extends Ent {
  init() { const m = MF.sprites[this.s] || { w: 16, h: 16 }; const sc = this.sc || 1; this.w = m.w * sc; this.h = m.h * sc; this.x = this.px + (this.dx || 0); this.y = this.by - this.h + (this.dy || 0); if (this.plat) this.oneway = true; }
  solid() { return !!this.plat; }
  rect() { return { x: this.x + 4, y: this.y + (this.platY || 0), w: this.w - 8, h: 6, oneway: true }; }
  draw() { if (this.front) return; this.paint(); }
  drawFront() { if (this.front) this.paint(); }
  paint() { if (this.sc && this.sc !== 1) sprFit(this.s, this.x + this.w / 2, this.y + this.h, this.h, this.flip); else spr(this.s, this.anim ? W.t * this.anim : 0, this.x + this.w / 2, this.y + this.h, this.flip, this.alpha); }
});

reg('lamp', class extends Ent {
  init() { this.w = 8; this.h = (this.hh || 5) * T; this.x = this.px + 4; this.y = this.by - this.h; this.c = this.c || '#ffb547'; }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y);
    if (this.hang) { cx.fillStyle = '#2b2346'; cx.fillRect(x + 3, y - 14, 2, 14); cx.fillStyle = '#3d3366'; cx.fillRect(x - 2, y, 12, 4); cx.fillStyle = this.c; cx.fillRect(x, y + 4, 8, 2); return; }
    cx.fillStyle = '#2b2346'; cx.fillRect(x + 3, y + 4, 2, this.h - 4); cx.fillRect(x + 1, y + this.h - 2, 6, 2); cx.fillStyle = '#3d3366'; cx.fillRect(x - 1, y, 10, 4); cx.fillStyle = this.c; cx.fillRect(x, y + 4, 8, 3);
  }
  light() { const fl = this.flicker && Math.sin(W.t * 23) * Math.sin(W.t * 7) > .6 ? .3 : 1; return { x: this.x + 4, y: this.y + 8, r: (this.r || 70) * fl, c: this.c }; }
});
reg('chalk', class extends Ent {
  init() { this.w = 22; this.h = 12; this.x = this.px; this.y = this.by - (this.lift || 40); }
  draw() {
    const x = Math.round(this.x), y = Math.round(this.y), a = .7 + Math.sin(W.t * 3 + this.x) * .3; cx.globalAlpha = a; cx.fillStyle = '#ffd86b';
    // tiny chalk train
    cx.fillRect(x, y + 3, 14, 1); cx.fillRect(x, y + 8, 18, 1); cx.fillRect(x, y + 3, 1, 6); cx.fillRect(x + 14, y, 1, 4); cx.fillRect(x + 14, y, 6, 1); cx.fillRect(x + 19, y, 1, 9); cx.fillRect(x + 3, y + 5, 3, 2); cx.fillRect(x + 8, y + 5, 3, 2);
    cx.fillRect(x + 2, y + 10, 2, 2); cx.fillRect(x + 8, y + 10, 2, 2); cx.fillRect(x + 15, y + 10, 2, 2); if (this.arrow) { cx.fillRect(x + 24, y + 4, 6, 1); cx.fillRect(x + 28, y + 2, 1, 5); }
    cx.globalAlpha = 1;
  }
  light() { return { x: this.x + 10, y: this.y + 6, r: 34, c: '#ffd86b' }; }
});
reg('sign', class extends Ent {
  init() { this.w = 10; this.h = 10; this.x = this.px; this.y = this.by - (this.lift || 64); }
  draw() {
    const s = this.size || 1, wpx = this.text.length * 4 * s + 6, x = Math.round(this.x), y = Math.round(this.y);
    cx.fillStyle = '#140f2e'; cx.fillRect(x - 3, y - 3, wpx, 5 * s + 6); cx.fillStyle = this.c || '#ff4f9a'; cx.fillRect(x - 3, y - 3, wpx, 1); cx.fillRect(x - 3, y + 5 * s + 2, wpx, 1);
    const flick = this.flicker && Math.sin(W.t * 17) > .85; ptext(this.text, x, y, flick ? '#3d3366' : (this.c || '#ff4f9a'), s);
  }
  light() { return { x: this.x + this.text.length * 2 * (this.size || 1), y: this.y + 3, r: 30 + this.text.length * 2, c: this.c || '#ff4f9a' }; }
});
reg('socket', class extends Ent { // accepts carried items of a kind
  init() { this.w = 24; this.h = 26; this.x = this.px - 4; this.y = this.by - 26; this.count = this.count || 0; }
  draw() { if (this.s) spr(this.count >= this.need && this.s2 ? this.s2 : this.s, 0, this.x + this.w / 2, this.y + this.h, this.flip); else { cx.fillStyle = '#3d3366'; cx.fillRect(this.x, this.y + 6, this.w, 20); } ptext(this.count + '/' + this.need, this.x + this.w / 2, this.y - 8, '#ffd86b', 1, true); }
  save() { return [this.count]; } load(s) { this.count = s[0]; }
});

// ---- the Quiet Company ----
const EK = {
  listener: { s: 'listener', look: 'listener_ear', spd: 32, range: 80, coneA: 14, coneB: .25, ear: 30, sus: 2.2, h: 58 },
  watcher: { s: 'listener', look: 'watcher', spd: 30, range: 150, coneA: 10, coneB: .2, ear: -10, sus: 2.4, cone: true, h: 58 },
  shusher: { s: 'shusher', spd: 22, range: 0, ear: 60, sus: 0, blind: true, h: 66 },
  sorter: { s: 'sorter', spd: 46, range: 110, coneA: 12, coneB: .25, ear: 10, sus: 2.4, cone: true, h: 58 },
  jelly: { s: 'jelly', spd: 34, range: 140, ear: -999, sus: 2.6, fly: true, h: 40 },
  foreman: { s: 'foreman', spd: 26, range: 190, coneA: 16, coneB: .22, ear: 40, sus: 1.6, cone: true, h: 74 },
};
reg('enemy', class extends Ent {
  init() {
    const k = this.K = EK[this.kind]; this.w = 18; this.h = k.h; this.x = this.px + 7; this.y = this.by - this.h; this.vy = 0;
    this.dir = this.dir || 1; this.face = this.dir; this.st = 'patrol'; this.sus = 0; this.tt = 0; this.anim = 0; this.home = [(this.x1 ?? this.x / T) * T, (this.x2 ?? this.x / T) * T]; this.fy = this.y; this.mark = null; this.markT = 0; this.ears = 0;
  }
  get eye() { return { x: this.x + this.w / 2 + this.dir * 4, y: this.kind === 'jelly' ? this.y + 22 : this.y + 14 }; }
  update(dt) {
    const k = this.K, p = W.p; this.tt += dt; if (this.markT > 0) this.markT -= dt; if (this.ears > 0) this.ears -= dt;
    if (p.caught) return;
    let mv = 0;
    const [h0, h1] = this.home;
    if (this.st === 'patrol') {
      if (h1 - h0 < 4) { if (this.turns && this.tt > (this.turns || 3)) { this.dir *= -1; this.tt = 0; } }
      else if (this.pause > 0) this.pause -= dt;
      else { mv = this.dir * k.spd; if ((this.dir > 0 && this.x >= h1) || (this.dir < 0 && this.x <= h0)) { this.dir *= -1; this.pause = 1; mv = 0; } }
    } else if (this.st === 'inv') {
      const d = this.tx - this.x; if (Math.abs(d) < 6 || this.blocked) { this.st = 'look'; this.tt = 0; } else { this.dir = Math.sign(d); mv = this.dir * k.spd * 1.5; }
    } else if (this.st === 'look') {
      if (this.tt > .9) { this.dir *= -1; this.tt = 0; this.looks = (this.looks || 0) + 1; } if (this.looks >= 3) { this.st = 'ret'; this.looks = 0; }
    } else if (this.st === 'ret') {
      const c = clamp(this.x, h0, h1), d = c - this.x; if (Math.abs(d) < 4) { this.st = 'patrol'; this.tt = 0; if (h1 - h0 < 4 && this.face) this.dir = this.face; } else { this.dir = Math.sign(d); mv = this.dir * k.spd; }
    }
    // movement
    this.blocked = false;
    if (k.fly) { this.x += mv * dt; this.y = this.fy + Math.sin(W.t * 2 + this.px) * 4; }
    else {
      if (mv) { const fx2 = mv > 0 ? this.x + this.w + 2 : this.x - 2; const below = tileAt(Math.floor(fx2 / T), Math.floor((this.y + this.h + 4) / T)); if (!SOLID(below) && below !== '=' && !this.overPlat(fx2)) { mv = 0; this.blocked = true; } }
      this.vy = Math.min(this.vy + GRAV * dt, 600); const r = moveBody(this, mv * dt, this.vy * dt); if (r.land) this.vy = 0; if (r.hx) this.blocked = true;
    }
    this.anim += Math.abs(mv) * dt / 7; this.moving = !!mv;
    // vision
    if (!k.blind) {
      const s = this.sees(p);
      if (s) { if (this.sus === 0) { AU.sfx('hmm'); this.mark = '?'; this.markT = 1; } this.sus += dt * k.sus * (s === 2 ? 2.5 : 1); if (this.st !== 'inv' && !k.fly) { this.st = 'inv'; this.tx = p.x; } else if (!k.fly) this.tx = p.x; }
      else this.sus = Math.max(0, this.sus - dt * .5);
      if (this.sus >= 1) { this.mark = '!'; this.markT = 2; AU.sfx('alert'); GAME.caught(this); }
    } else { this.sus = Math.max(0, this.sus - dt * .35); }
  }
  overPlat(x) { for (const e of W.ents) if (e.solid && e.solid() && e !== this && x > e.x && x < e.x + e.w && Math.abs(e.y - (this.y + this.h)) < 6) return true; return false; }
  sees(p) {
    if (p.inBox && Math.abs(p.vx) < 50) return 0;
    const k = this.K, e = this.eye, px = p.x + p.w / 2, py = p.y + p.h * .35;
    const dist = Math.hypot(px - e.x, py - e.y);
    if (!k.fly && dist < 24 && Math.abs(py - e.y) < 40) return 2; // bumped into
    if (k.fly) { const dy = py - e.y; if (dy < 0 || dy > k.range) return 0; if (Math.abs(px - e.x) > 10 + dy * .45) return 0; return los(e.x, e.y, px, py) ? 1 : 0; }
    const R = this.range || k.range, dx = px - e.x; if (dx * this.dir < 0 || Math.abs(dx) > R) return 0;
    const top = p.y + 4, bot = p.y + p.h - 4, allow = k.coneA + Math.abs(dx) * k.coneB;
    if (bot < e.y - allow || top > e.y + allow) return 0;
    const ty = clamp(e.y, top, bot);
    return los(e.x, e.y, px, ty) ? 1 : 0;
  }
  hear(x, y, r, src) {
    const k = this.K; if (k.ear < -100) return; const c = { x: this.x + this.w / 2, y: this.y + this.h / 2 };
    const d = Math.hypot(x - c.x, y - c.y); if (d > r + k.ear) return;
    if (k.blind && src === 'player') { this.sus += .38; this.mark = '?'; this.markT = 1; this.ears = 1; AU.sfx('hmm'); if (this.sus >= 1) { this.mark = '!'; this.markT = 2; AU.sfx('alert'); GAME.caught(this); return; } }
    if (k.fly) return;
    this.st = 'inv'; const [h0, h1] = this.home; this.tx = clamp(x - this.w / 2, h0 - 6 * T, h1 + 6 * T); this.blocked = false; this.looks = 0; this.tt = 0;
    if (this.markT <= 0) { this.mark = '?'; this.markT = 1.2; }
  }
  drawCone() {
    const k = this.K; if (!k.cone && !k.fly) return; if (W.p.caught && this.sus < 1) return;
    const e = this.eye; let reach = this.range || k.range;
    if (k.fly) { for (let d = 8; d < k.range; d += 6) if (solidPx(e.x, e.y + d)) { reach = d; break; } const w2 = 10 + reach * .45; return [[e.x, e.y], [e.x - w2, e.y + reach], [e.x + w2, e.y + reach]]; }
    for (let d = 8; d < reach; d += 6) if (solidPx(e.x + this.dir * d, e.y)) { reach = d; break; }
    const a = k.coneA + reach * k.coneB; return [[e.x, e.y], [e.x + this.dir * reach, e.y - a], [e.x + this.dir * reach, e.y + a]];
  }
  draw() {
    const k = this.K, x = this.x + this.w / 2, b = this.y + this.h;
    let s = k.s, fr = this.anim;
    if (this.kind === 'jelly') fr = W.t * 6;
    else if (!this.moving) {
      if (k.look && (this.st === 'look' || this.ears > 0) && this.kind === 'listener') { s = k.look; fr = W.t * 6; }
      else if (this.kind === 'watcher') { s = 'watcher'; fr = 1 + Math.floor(W.t * 2) % 3; }
      else if (this.kind === 'shusher') fr = this.ears > 0 ? 3 + W.t * 6 % 3 : W.t * 2 % 3;
      else fr = 0;
    }
    spr(s, fr, x, b + (k.fly ? 0 : 1), this.dir < 0);
    if (this.markT > 0 && this.mark) ptext(this.mark, x, this.y - 12 - (this.mark === '!' ? Math.sin(W.t * 20) * 2 : 0), this.mark === '!' ? '#ff4f9a' : '#ffd86b', 2, true);
    if (this.sus > 0 && this.sus < 1) { cx.fillStyle = '#140f2e'; cx.fillRect(x - 10, this.y - 4, 20, 3); cx.fillStyle = this.sus > .6 ? '#ff4f9a' : '#ffd86b'; cx.fillRect(x - 10, this.y - 4, 20 * this.sus, 3); }
    if (k.blind && W.p.sneaking === false && Math.hypot(W.p.x - this.x, W.p.y - this.y) < 200) { cx.strokeStyle = 'rgba(255,79,154,.18)'; cx.setLineDash([2, 4]); cx.beginPath(); cx.arc(x, this.y + this.h / 2, W.p.f.step + k.ear, 0, 7); cx.stroke(); cx.setLineDash([]); }
  }
  light() { if (this.kind === 'listener') return { x: this.x + this.w / 2 + this.dir * 12, y: this.y + 40, r: 40, c: '#ffd86b' }; if (this.kind === 'jelly') return { x: this.x + this.w / 2, y: this.y + 22, r: 40, c: '#ffe7a8' }; return null; }
  save() { return [this.x, this.y, this.dir]; }
  load(s) { this.x = s[0]; this.y = s[1]; this.dir = s[2]; this.st = 'patrol'; this.sus = 0; this.markT = 0; }
});


// ============================================================
//  Level building & rendering
// ============================================================
const THEMES = {
  subway: { top: '#7fd8d2', fill: '#2a3550', dark: '#1a2238', line: '#3c4a6c', wall: ['#1b2a44', '#22385a', '#2ad1c9'], kind: 'tiles' },
  street: { top: '#c9a8ff', fill: '#3a2d5c', dark: '#241a3c', line: '#4d3d78', kind: 'brick' },
  roof: { top: '#ff9bc6', fill: '#3b2a4f', dark: '#22182f', line: '#553e70', kind: 'brick' },
  post: { top: '#ffcf8a', fill: '#4a3226', dark: '#2a1c16', line: '#6a4836', wall: ['#2a1c18', '#3a2820', '#ffb547'], kind: 'plank' },
  cinema: { top: '#ff8fb0', fill: '#4a1f33', dark: '#2a1020', line: '#6a2c48', wall: ['#2a0f1e', '#4a1430', '#ffb547'], kind: 'plank' },
  library: { top: '#e0c38a', fill: '#3e2b22', dark: '#24180f', line: '#5c4130', wall: ['#1f1712', '#2d2018', '#ffd86b'], kind: 'plank' },
  garden: { top: '#9fe08a', fill: '#2f3d3a', dark: '#1a2422', line: '#445a54', kind: 'stone' },
  apartment: { top: '#d9b8ff', fill: '#3a2f4a', dark: '#211a2c', line: '#4f4166', wall: ['#2a2238', '#352a48', '#ff4f9a'], kind: 'tiles' },
  pier: { top: '#ffcf8a', fill: '#5a3a2a', dark: '#2e1d14', line: '#7a5238', kind: 'plank' },
  canal: { top: '#7fd8d2', fill: '#2b3346', dark: '#171c2a', line: '#3d4760', kind: 'brick' },
  terminal: { top: '#ffd86b', fill: '#3a2f4a', dark: '#1f1930', line: '#584a70', kind: 'stone' },
};
function buildTileCanvas() {
  const th = THEMES[W.lv.theme], c = document.createElement('canvas'); c.width = W.w * T; c.height = W.h * T; const g = c.getContext('2d');
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let ty = 0; ty < W.h; ty++) for (let tx = 0; tx < W.w; tx++) {
    const ch = W.tiles[ty][tx], x = tx * T, y = ty * T;
    if (SOLID(ch)) {
      const up = SOLID(tileAt(tx, ty - 1)), dn = SOLID(tileAt(tx, ty + 1)), lf = SOLID(tileAt(tx - 1, ty)), rt = SOLID(tileAt(tx + 1, ty));
      g.fillStyle = up ? th.fill : th.fill; g.fillRect(x, y, T, T);
      g.fillStyle = th.line;
      if (th.kind === 'brick') { const off = (ty % 2) * 8; g.fillRect(x, y + 7, T, 1); g.fillRect(x + ((off + 4) % 16), y, 1, 7); g.fillRect(x + ((off + 12) % 16), y + 8, 1, 8); }
      else if (th.kind === 'plank') { g.fillRect(x, y + 5, T, 1); g.fillRect(x, y + 11, T, 1); if ((tx + ty) % 3 === 0) g.fillRect(x + 6, y, 1, 5); }
      else if (th.kind === 'tiles') { g.fillRect(x, y, T, 1); g.fillRect(x, y, 1, T); g.fillRect(x + 8, y + 8, 1, 8); }
      else { if (R() < .5) g.fillRect(x + (R() * 12 | 0), y + (R() * 12 | 0), 3, 2); g.fillRect(x, y + 15, T, 1); }
      if (R() < .15) { g.fillStyle = th.dark; g.fillRect(x + (R() * 13 | 0), y + (R() * 13 | 0), 2, 2); }
      if (!dn) { g.fillStyle = th.dark; g.fillRect(x, y + 13, T, 3); }
      if (!lf) { g.fillStyle = th.dark; g.fillRect(x, y, 2, T); }
      if (!rt) { g.fillStyle = th.dark; g.fillRect(x + 14, y, 2, T); }
      if (!up) { g.fillStyle = th.top; g.fillRect(x, y, T, 2); g.fillStyle = th.line; g.fillRect(x, y + 2, T, 1); if (R() < .3) { g.fillStyle = th.top; g.fillRect(x + (R() * 12 | 0), y + 2, 2, 1); } }
      if (ch === 'X') { g.fillStyle = '#140f2e'; g.fillRect(x + 3, y + 2, 1, 6); g.fillRect(x + 4, y + 7, 5, 1); g.fillRect(x + 9, y + 7, 1, 7); g.fillRect(x + 11, y + 3, 3, 1); g.fillStyle = '#ffb547'; g.fillRect(x + 6, y + 10, 2, 2); }
    } else if (ch === '=') {
      g.fillStyle = th.dark; g.fillRect(x, y, T, 6); g.fillStyle = th.top; g.fillRect(x, y, T, 2); g.fillStyle = th.line; g.fillRect(x + 2, y + 6, 2, 4); g.fillRect(x + 12, y + 6, 2, 4);
    } else if (ch === '-') {
      const sag = Math.sin(((tx % 8) / 8) * Math.PI) * 2; g.fillStyle = '#d9d0f0'; g.fillRect(x, y + 1 + sag, T, 1);
      if ((tx * 7) % 3 === 0) { g.fillStyle = ['#ff4f9a', '#2ad1c9', '#ffb547', '#f3efff'][tx % 4]; g.fillRect(x + 3, y + 2 + sag, 9, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 3, y + 9 + sag, 9, 2); }
    } else if (ch === 'H') {
      g.fillStyle = '#8a6a4a'; g.fillRect(x + 2, y, 2, T); g.fillRect(x + 12, y, 2, T); g.fillStyle = '#c99a6a'; g.fillRect(x + 2, y + 3, 12, 2); g.fillRect(x + 2, y + 11, 12, 2);
    } else if (ch === '^') {
      g.fillStyle = '#3a3346'; g.fillRect(x, y + 10, T, 6); g.fillStyle = '#7a7290'; g.fillRect(x, y + 10, T, 2);
    }
  }
  W.tileCv = c;
}
function buildWallCanvas() { // procedural interior back wall, drawn with parallax
  const th = THEMES[W.lv.theme]; W.wallCv = null; if (W.lv.bg) return;
  const c = document.createElement('canvas'), w = 512, h = W.h * T; c.width = w; c.height = h; const g = c.getContext('2d');
  const [a, b, acc] = th.wall || ['#1b1530', '#241c40', '#ff4f9a']; let seed = 3; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  const t = W.lv.theme;
  if (t === 'subway' || t === 'apartment') {
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = (x / 8 + y / 8) % 2 ? a : b; g.fillRect(x, y, 8, 8); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, 8, 1); }
    g.fillStyle = acc; g.fillRect(0, h * .55, w, 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .6, w, h * .4);
    for (let x = 20; x < w; x += 128) { const pc = ['#ff4f9a', '#2ad1c9', '#ffb547', '#b9a2ff'][(x / 128) % 4 | 0]; g.fillStyle = '#140f2e'; g.fillRect(x, h * .3, 44, 58); g.fillStyle = pc; g.fillRect(x + 3, h * .3 + 3, 38, 52); g.fillStyle = 'rgba(20,15,46,.55)'; g.fillRect(x + 8, h * .3 + 10, 28, 20); g.fillRect(x + 8, h * .3 + 36, 20, 4); }
    for (let x = 96; x < w; x += 128) { g.fillStyle = '#140f2e'; g.fillRect(x, 0, 18, h); g.fillStyle = b; g.fillRect(x + 2, 0, 3, h); }
    if (t === 'apartment') for (let x = 40; x < w; x += 128) { g.fillStyle = '#4a3a2a'; g.fillRect(x + 60, h * .62 - 70, 30, 70); g.fillStyle = '#ffd86b'; g.fillRect(x + 84, h * .62 - 36, 3, 3); }
  } else if (t === 'post') {
    for (let y = 20; y < h; y += 14) for (let x = 0; x < w; x += 18) { g.fillStyle = '#4a3226'; g.fillRect(x, y, 18, 14); g.fillStyle = '#1e140f'; g.fillRect(x + 2, y + 2, 14, 10); if (R() < .6) { g.fillStyle = ['#f3e6cf', '#e8d3b0', '#ffd86b', '#c9e0ff'][R() * 4 | 0]; g.fillRect(x + 4, y + 5, 10, 6); } }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, h * .65, w, h);
  } else if (t === 'cinema') {
    for (let x = 0; x < w; x += 12) { g.fillStyle = x % 24 ? '#5a1430' : '#3a0c20'; g.fillRect(x, 0, 12, h); g.fillStyle = 'rgba(255,120,160,.08)'; g.fillRect(x + 3, 0, 2, h); }
    for (let x = 50; x < w; x += 160) { g.fillStyle = '#ffb547'; g.fillRect(x, h * .35, 6, 10); g.fillStyle = 'rgba(255,181,71,.2)'; g.fillRect(x - 10, h * .3, 26, 30); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * .65, w, h);
  } else if (t === 'library') {
    for (let y = 10; y < h; y += 40) { g.fillStyle = '#3e2b22'; g.fillRect(0, y + 34, w, 6); for (let x = 0; x < w;) { const bw = 3 + (R() * 4 | 0); g.fillStyle = ['#7a2b3a', '#2b4a7a', '#3a6a3a', '#8a6a2a', '#5a3a6a', '#2a5a5a'][R() * 6 | 0]; g.fillRect(x, y + 34 - (18 + (R() * 12 | 0)), bw, 30); x += bw + 1; } }
    for (let x = 0; x < w; x += 128) { g.fillStyle = '#24180f'; g.fillRect(x, 0, 10, h); }
    g.fillStyle = 'rgba(10,6,20,.45)'; g.fillRect(0, 0, w, h);
  } else {
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) { g.fillStyle = b; g.fillRect(x + (y / 16 % 2) * 16, y, 31, 15); }
  }
  // soft vertical fade
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(10,6,24,.5)'); gr.addColorStop(.5, 'rgba(10,6,24,0)'); gr.addColorStop(1, 'rgba(10,6,24,.4)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  W.wallCv = c;
}

function loadLevel(lv) {
  W.lv = lv; const B = mkMap(lv.w, lv.h); lv.build(B); W.tiles = B.g; W.w = lv.w; W.h = lv.h;
  W.ents = []; W.noises = []; W.fx = []; W.schan = {}; W.flags = {}; W.t = 0; W.hint = null;
  const add = d => { const C = TYPES[d.t]; if (!C) { console.warn('no type', d.t); return; } const e = new C(Object.assign({}, d, { type: d.t, px: d.x * T, by: (d.y ?? 19) * T, tx: d.x, ty: d.y ?? 19 })); e.init(); W.ents.push(e); return e; };
  (lv.ents || []).forEach(add);
  W.ents.filter(e => e.type === 'sketch').forEach(s => { s.dur = s.dur || 14; const b = add({ t: 'bridge', x: s.bx ?? (s.tx + 1), y: s.by2 ?? s.ty, len: s.len }); b.src = s; s.bridge = b; });
  const [sx, sy] = lv.start; W.p = new Player(sx * T, sy * T, lv.startCh || GAME.S.ch || 'rafi'); W.p.dir = 1;
  buildTileCanvas(); buildWallCanvas();
  W.cam.x = clamp(W.p.x - VW / 2, 0, Math.max(0, W.w * T - VW)); W.cam.y = clamp(W.p.y - VH / 2, 0, Math.max(0, W.h * T - VH));
  AU.keyOf = lv.key || 0;
}
function mkMap(w, h) {
  const g = []; for (let y = 0; y < h; y++) g.push(Array(w).fill('.'));
  const B = { w, h, g, r(x, y, ww, hh, c = '#') { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) if (j >= 0 && j < h && i >= 0 && i < w) g[j][i] = c; return B; }, floor(x0, x1, top, c = '#') { return B.r(x0, top, x1 - x0, h - top, c); }, lad(x, y0, y1) { return B.r(x, y0, 1, y1 - y0, 'H'); }, plat(x0, x1, y) { return B.r(x0, y, x1 - x0, 1, '='); } };
  return B;
}

// ---------------- rendering ----------------
function render() {
  const lv = W.lv; if (!lv) return;
  const sh = W.shake > 0 ? rnd(-W.shake, W.shake) : 0; W.shake = Math.max(0, W.shake - .5);
  const camx = Math.round(W.cam.x + sh), camy = Math.round(W.cam.y);
  cx.fillStyle = '#0d0920'; cx.fillRect(0, 0, VW, VH);
  // background
  const lvW = W.w * T, lvH = W.h * T;
  if (lv.bg) {
    const im = IMG['bg:' + lv.bg]; if (im && im.naturalWidth) {
      const s = Math.max(VH * 1.05 / im.height, (VW + 80) / im.width), bw = im.width * s, bh = im.height * s;
      const px = lvW > VW ? (W.cam.x / (lvW - VW)) : 0, py = lvH > VH ? (W.cam.y / (lvH - VH)) : 1;
      cx.drawImage(im, -Math.round(px * (bw - VW)), -Math.round((bh - VH) * (lv.bgy ?? py)), bw, bh);
      cx.fillStyle = `rgba(13,9,32,${lv.bgDim ?? .35})`; cx.fillRect(0, 0, VW, VH);
    }
  } else if (W.wallCv) {
    const wc = W.wallCv, ox = Math.round(-camx * .5) % wc.width;
    for (let x = ox - wc.width; x < VW; x += wc.width) cx.drawImage(wc, x, -camy);
  }
  cx.save(); cx.translate(-camx, -camy);
  // water behind tiles
  drawWater(camx, camy);
  cx.drawImage(W.tileCv, camx, camy, VW, VH, camx, camy, VW, VH);
  // cones
  cx.globalCompositeOperation = 'lighter';
  for (const e of W.ents) if (e.type === 'enemy') { const c = e.drawCone(); if (c) { const g = cx.createLinearGradient(c[0][0], c[0][1], (c[1][0] + c[2][0]) / 2, (c[1][1] + c[2][1]) / 2); const hot = e.sus > 0; g.addColorStop(0, hot ? 'rgba(255,79,154,.45)' : 'rgba(255,220,140,.38)'); g.addColorStop(1, 'rgba(255,220,140,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(...c[0]); cx.lineTo(...c[1]); cx.lineTo(...c[2]); cx.fill(); } }
  cx.globalCompositeOperation = 'source-over';
  const vis = e => e.x + e.w > camx - 60 && e.x < camx + VW + 60;
  for (const e of W.ents) if (e.type === 'deco' && vis(e)) e.draw();
  for (const e of W.ents) if (e.type !== 'deco' && e.type !== 'enemy' && e !== W.p.carry && vis(e)) e.draw();
  for (const e of W.ents) if (e.type === 'enemy' && vis(e)) e.draw();
  W.p.draw();
  if (W.p.carry) W.p.carry.draw();
  for (const e of W.ents) if (vis(e)) e.drawFront();
  // noise rings
  for (const n of W.noises) if (n.vis) { const k = n.t / .55; cx.strokeStyle = n.src === 'player' ? `rgba(255,255,255,${.35 * (1 - k)})` : `rgba(255,181,71,${.55 * (1 - k)})`; cx.lineWidth = 1; cx.beginPath(); cx.arc(Math.round(n.x), Math.round(n.y), n.r * Math.min(1, k * 1.3), Math.PI, 0); cx.stroke(); }
  // particles
  for (const f of W.fx) { if (f.k === 'p') { cx.globalAlpha = Math.max(0, 1 - f.t / f.life); cx.fillStyle = f.col; cx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); } else if (f.k === 'txt') { cx.globalAlpha = Math.max(0, 1 - f.t / f.life); ptext(f.s, f.x, f.y - f.t * 20, f.col, 1, true); } }
  cx.globalAlpha = 1;
  cx.restore();
  // lighting
  const dark = lv.dark ?? .4;
  if (dark > 0) {
    lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, VW, VH); lx.fillStyle = `rgba(8,4,26,${dark})`; lx.fillRect(0, 0, VW, VH);
    lx.globalCompositeOperation = 'destination-out';
    const lights = [{ x: W.p.x + W.p.w / 2, y: W.p.y + W.p.h / 2, r: 70 }];
    for (const e of W.ents) { if (!e.light || !vis(e)) continue; if (e.type === 'clue' && e.got) continue; const l = e.light(); if (l) lights.push(l); }
    for (const e of W.ents) if (e.type === 'lumi' && e.a > .05) lights.push({ x: e.x + 10, y: e.y + 22, r: 80 * e.a });
    for (const e of W.ents) if (e.type === 'clue' && !e.got) lights.push({ x: e.x + 8, y: e.y + 8, r: 28 });
    for (const e of W.ents) if (e.type === 'machine' && e.on) lights.push({ x: e.x + 8, y: e.y + 8, r: 40 });
    for (const l of lights) { const x = l.x - camx, y = l.y - camy; if (x < -l.r || x > VW + l.r || y < -l.r || y > VH + l.r) continue; const g = lx.createRadialGradient(x, y, 0, x, y, l.r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2); }
    for (const e of W.ents) if (e.type === 'enemy') { const c = e.drawCone(); if (c) { lx.fillStyle = 'rgba(0,0,0,.8)'; lx.beginPath(); c.forEach((p, i) => i ? lx.lineTo(p[0] - camx, p[1] - camy) : lx.moveTo(p[0] - camx, p[1] - camy)); lx.fill(); } }
    cx.drawImage(lc, 0, 0);
    // warm tint for coloured lights
    cx.globalCompositeOperation = 'lighter';
    for (const l of lights) if (l.c) { const x = l.x - camx, y = l.y - camy; if (x < -l.r || x > VW + l.r) continue; const g = cx.createRadialGradient(x, y, 0, x, y, l.r * .8); g.addColorStop(0, hexA(l.c, .22)); g.addColorStop(1, hexA(l.c, 0)); cx.fillStyle = g; cx.fillRect(x - l.r, y - l.r, l.r * 2, l.r * 2); }
    cx.globalCompositeOperation = 'source-over';
  }
  // caught overlay
  if (W.p.caught) { const k = Math.min(1, W.p.caught / 1.2); cx.fillStyle = `rgba(190,190,210,${k * .55})`; cx.fillRect(0, 0, VW, VH); for (let i = 0; i < 60 * k; i++) { cx.fillStyle = Math.random() < .5 ? '#c8c6d8' : '#8a87a0'; cx.fillRect(rnd(0, VW), rnd(0, VH), rnd(2, 10), 2); } }
  if (W.skipFx > 0) drawSkip();
}
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function drawWater(camx, camy) {
  const x0 = Math.floor(camx / T), x1 = x0 + VW / T + 2, y0 = Math.floor(camy / T), y1 = y0 + VH / T + 2;
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
    const c = tileAt(tx, ty); if (c !== '~') continue; const top = tileAt(tx, ty - 1) !== '~';
    cx.fillStyle = top ? '#1d5a7a' : '#123a55'; cx.fillRect(tx * T, ty * T, T, T);
    if (top) { cx.fillStyle = '#5fd0e0'; const o = Math.sin(W.t * 3 + tx) * 1.5; cx.fillRect(tx * T, ty * T + 2 + o, T, 2); cx.fillStyle = 'rgba(95,208,224,.4)'; cx.fillRect(tx * T + ((W.t * 10 + tx * 5) % 16), ty * T + 6, 4, 1); }
  }
}
function drawSkip() {
  const k = W.skipFx; for (let i = 0; i < 40 * k; i++) { const s = rnd(8, 40); cx.fillStyle = ['#ff4f9a', '#2ad1c9', '#140f2e', '#ffd86b'][i % 4]; cx.globalAlpha = .7; cx.fillRect(Math.floor(rnd(0, VW) / s) * s, Math.floor(rnd(0, VH) / s) * s, s, s); }
  cx.globalAlpha = 1;
}

// ---------------- update ----------------
function updateWorld(dt) {
  W.t += dt; W.hint = null;
  for (const n of W.noises) n.t += dt; W.noises = W.noises.filter(n => n.t < .55);
  for (const f of W.fx) { f.t += dt; if (f.vx != null) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g || 0) * dt; } } W.fx = W.fx.filter(f => f.t < f.life);
  if (W.busy) { for (const e of W.ents) if (e.type === 'lumi' || e.type === 'nix') e.update(dt); return; }
  // channels
  W.chan = Object.assign({}, W.schan);
  for (const e of W.ents) { if (e.type === 'machine' && e.on) W.chan[e.ch] = true; if (e.type === 'plate' && e.down) W.chan[e.ch] = true; }
  for (const e of W.ents) if (e.type === 'lift' || e.type === 'door' || e.type === 'plate') e.update(dt);
  W.p.update(dt);
  for (const e of W.ents) if (e.type !== 'lift' && e.type !== 'door' && e.type !== 'plate') e.update(dt);
  GAME.updatePrompt();
  if (W.p.caught > 1.4) GAME.restore();
  // camera
  const p = W.p, tx = p.x + p.w / 2 - VW / 2 + p.dir * 40, ty = p.y + p.h / 2 - VH * .55;
  W.cam.x = lerp(W.cam.x, clamp(tx, 0, Math.max(0, W.w * T - VW)), Math.min(1, dt * 5));
  W.cam.y = lerp(W.cam.y, clamp(ty, 0, Math.max(0, W.h * T - VH)), Math.min(1, dt * 5));
  if (W.w * T < VW) W.cam.x = (W.w * T - VW) / 2; if (W.h * T < VH) W.cam.y = W.h * T - VH;
}
