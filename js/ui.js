'use strict';
// ============================================================
//  Game flow, saving, interaction, scripts API and DOM UI
// ============================================================
const SAVE_KEY = 'ltc5n_save_v1', PROG_KEY = 'ltc5n_prog_v1';
const freshS = () => ({ ni: 0, ci: 0, ch: 'rafi', clues: [], letters: [], nix: {}, erased: 0, seen: [], clock: '11:00 PM', ns: {}, solved: [] });

const GAME = {
  S: freshS(), mode: 'load', prog: { ni: 0, ci: 0 },
  chanOn(c) { return c != null && !!W.chan[c]; },
  get night() { return NIGHTS[this.S.ni]; }, get lv() { return this.night.chapters[this.S.ci]; },
  stat(k, v = 1) { const n = this.S.ns[this.S.ni] = this.S.ns[this.S.ni] || { erased: 0, clues: 0, letters: 0, nix: 0 }; n[k] += v; },
  // ---------- scripts ----------
  run(name) {
    const fn = typeof name === 'function' ? name : (W.lv.scripts || {})[name];
    if (!fn) { console.warn('no script', name); return Promise.resolve(); }
    W.busy++; UI.prompt(null);
    return Promise.resolve().then(() => fn(API)).catch(e => console.error(e)).finally(() => { W.busy = Math.max(0, W.busy - 1); UI.hud(); });
  },
  // ---------- chapters ----------
  async startChapter(ni, ci, snapData, opts = {}) {
    this.S.ni = ni; this.S.ci = ci; const lv = NIGHTS[ni].chapters[ci]; W.busy = 0;
    if (!snapData) { this.S.clock = lv.clock || this.S.clock; }
    loadLevel(lv); this.mode = 'play'; UI.show('play');
    if (snapData) this.applySnap(snapData); else W.p.swap(this.S.ch || 'rafi');
    W.check = this.snap(); UI.hud(); this.unlock(ni, ci);
    if (!snapData) this.save(true);
    await UI.fadeIn();
    if (snapData && opts.recap) await UI.recap(lv);
    else if (!snapData) {
      if (ci === 0) await UI.nightCard(ni);
      await UI.chapterCard(lv);
      if (lv.scripts && lv.scripts.intro) await this.run('intro');
    }
  },
  async completeChapter() {
    W.busy++;
    const n = this.night;
    if (this.S.ci + 1 < n.chapters.length) { await UI.fadeOut(); W.busy = 0; this.S.ch = W.p.ch; return this.startChapter(this.S.ni, this.S.ci + 1); }
    await UI.fadeOut(); UI.show('none'); this.mode = 'cut'; W.lv = null; await UI.fadeIn();
    if (n.end) await n.end(API);
    for (const q of n.deduce || []) await UI.deduce(q);
    this.S.clock = '1:11 AM'; UI.hud();
    await UI.skip();
    await UI.results(this.S.ni);
    W.busy = 0; this.mode = 'play';
    if (this.S.ni + 1 < NIGHTS.length) { this.S.ch = W.p.ch; this.S.ni++; this.S.ci = 0; return this.startChapter(this.S.ni, 0); }
    this.unlock(NIGHTS.length - 1, 99);
    await ENDING(API);
    localStorage.removeItem(SAVE_KEY);
    UI.title();
  },
  unlock(ni, ci) { const p = this.prog; if (ni > p.ni || (ni === p.ni && ci > p.ci)) { p.ni = ni; p.ci = ci; try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) { } } },
  // ---------- death / checkpoints ----------
  die(kind) { if (W.p.caught) return; W.p.caught = .001; AU.sfx(kind === 'splash' ? 'splash' : 'caught'); if (kind === 'splash') sparkle(W.p.x + 8, W.p.y + W.p.h, '#5fd0e0', 16, 90); UI.toast(kind === 'splash' ? 'Splash! Back to the last payphone.' : kind === 'zap' ? 'Zap! The rails are live. Back to the last payphone.' : 'Whoops! Back to the last payphone.'); },
  caught(e) { if (W.p.caught) return; W.p.caught = .001; AU.sfx('caught'); this.S.erased++; this.stat('erased'); W.shake = 4; UI.toast(e.kind === 'shusher' ? 'SHHH! A Shusher heard you. Erased back to the payphone.' : 'Spotted! The Quiet Company erased you back to the payphone.'); },
  restore() { const keep = { clues: this.S.clues.slice(), letters: this.S.letters.slice(), nix: Object.assign({}, this.S.nix) }; loadLevel(W.lv); this.applySnap(W.check); Object.assign(this.S, keep); W.p.caught = 0; UI.hud(); },
  checkpoint(ph) { W.check = this.snap(); this.save(true); AU.sfx('save'); UI.toast('Payphone: progress saved'); UI.saveIcon(); },
  snap() {
    return { p: { x: W.p.x, y: W.p.y + W.p.h, ch: W.p.ch, dir: W.p.dir }, ents: W.ents.map(e => e.save()), tiles: W.tiles.map(r => r.join('')), schan: Object.assign({}, W.schan), flags: Object.assign({}, W.flags), clock: this.S.clock };
  },
  applySnap(s) {
    W.tiles = s.tiles.map(r => r.split('')); buildTileCanvas();
    W.p.ch = s.p.ch; const f = FR[s.p.ch]; W.p.w = f.w; W.p.h = f.h; W.p.x = s.p.x; W.p.y = s.p.y - f.h; W.p.dir = s.p.dir; W.p.vx = W.p.vy = 0; W.p.carry = null; W.p.inBox = null; W.p.grab = null;
    s.ents.forEach((d, i) => { if (d != null && W.ents[i]) W.ents[i].load(d); });
    W.schan = Object.assign({}, s.schan); W.flags = Object.assign({}, s.flags); if (s.clock) this.S.clock = s.clock;
    W.cam.x = clamp(W.p.x - VW / 2, 0, Math.max(0, W.w * T - VW)); W.cam.y = clamp(W.p.y - VH / 2, 0, Math.max(0, W.h * T - VH));
  },
  save(auto) {
    if (this.mode !== 'play') return false;
    this.S.ch = W.p.ch;
    const data = { v: 1, S: this.S, snap: auto ? W.check : this.snap(), when: Date.now() };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { UI.toast('Could not save (storage blocked)'); return false; }
    return true;
  },
  quickSave() {
    if (this.mode !== 'play' || W.busy || W.p.caught) return;
    const danger = W.ents.some(e => e.type === 'enemy' && (e.sus > 0 || Math.hypot(e.x - W.p.x, e.y - W.p.y) < 170));
    if (danger) { UI.toast('Can\'t save with the Quiet Company this close!'); AU.sfx('wrong'); return; }
    if (!W.p.onGround) return;
    W.check = this.snap(); if (this.save(true)) { UI.toast('Quick saved'); AU.sfx('save'); UI.saveIcon(); }
  },
  loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } },
  async continueGame() {
    const d = this.loadSave(); if (!d) return;
    this.S = Object.assign(freshS(), d.S); await UI.fadeOut(); await this.startChapter(this.S.ni, this.S.ci, d.snap, { recap: true });
  },
  async newGame() { this.S = freshS(); await UI.fadeOut(); await this.startChapter(0, 0); },
  async playChapter(ni, ci) {
    this.S = freshS(); this.S.ni = ni; this.S.ci = ci;
    for (let a = 0; a <= ni; a++) NIGHTS[a].chapters.forEach((c, b) => { if (a < ni || b < ci) (c.clues || []).forEach(id => this.S.clues.includes(id) || this.S.clues.push(id)); });
    await UI.fadeOut(); await this.startChapter(ni, ci);
  },
  nixSeen() { if (this.S.nix[W.lv.id]) return; this.S.nix[W.lv.id] = 1; this.stat('nix'); UI.toast(`Nix was here! (${Object.keys(this.S.nix).length} sightings)`); },
  async giveClue(id) {
    if (this.S.clues.includes(id)) return; this.S.clues.push(id); this.stat('clues'); AU.sfx('clue'); W.busy++; await UI.clueCard(CLUES[id]); W.busy--; UI.hud();
  },
  async giveLetter(i) {
    if (this.S.letters.includes(i)) return; this.S.letters.push(i); this.stat('letters'); AU.sfx('letter'); W.busy++; await UI.letterCard(i); W.busy--;
  },
  // ---------- interaction ----------
  findUse() {
    const p = W.p; if (!p || p.caught || W.busy) return null; const f = p.f, pc = p.x + p.w / 2;
    if (p.inBox) return { text: 'Climb out', ok: true, x: pc, y: p.y - 6, act: () => p.exitBox() };
    if (p.grab) return { text: 'Let go', ok: true, x: p.grab.cxp, y: p.grab.y - 6, act: () => { p.grab = null; } };
    if (p.carry) {
      const so = W.ents.find(e => e.type === 'socket' && e.near(p, 24) && e.count < e.need && e.accept === p.carry.kind);
      if (so) return { text: 'Place ' + (p.carry.name || 'it'), ok: true, x: so.cxp, y: so.y - 14, act: () => { const it = p.carry; p.carry = null; it.carried = false; it.used = true; so.count++; AU.sfx('pick'); sparkle(so.cxp, so.y, '#ffd86b', 12); if (so.count >= so.need && so.run) this.run(so.run); } };
      return { text: 'Throw', ok: true, x: pc, y: p.y - 22, act: () => this.throwItem() };
    }
    let best = null, bd = 1e9;
    const cand = (e, text, ok, act, r = 26) => { if (!e.near(p, r)) return; const d = Math.abs(e.cxp - pc); if (d < bd) { bd = d; best = { e, text, ok, act, x: e.cxp, y: e.y - 8 }; } };
    for (const e of W.ents) {
      switch (e.type) {
        case 'npc': if (!e.gone) cand(e, 'Talk', true, () => { e.talked = true; this.run(e.talk); }, 30); break;
        case 'clue': if (!e.got) { const er = e.erased && !e.revealed; cand(e, er ? (f.sketch ? 'Sketch it back' : 'Erased... needs Sora [4]') : 'Look', !er || f.sketch, () => this.useClue(e)); } break;
        case 'letter': if (!e.got) cand(e, 'Read letter', true, () => { e.got = true; this.giveLetter(e.i); }); break;
        case 'machine': cand(e, f.key === 'rafi' ? (e.on ? 'Switch off' : 'Power it up') : 'Needs Rafi [1]', f.key === 'rafi', () => this.useMachine(e)); break;
        case 'sketch': cand(e, f.sketch ? (e.bt > 0 ? 'Redraw bridge' : 'Draw a bridge') : 'Sketch spot: needs Sora [4]', !!f.sketch, () => this.useSketch(e)); break;
        case 'box': if (p.inBox !== e) cand(e, f.key === 'mina' ? 'Hide in box' : 'Only Mina hides in boxes [2]', f.key === 'mina', () => { if (p.carry) return; p.inBox = e; p.vx = 0; AU.sfx('box'); }); break;
        case 'exit': cand(e, e.label ? 'Go: ' + e.label.toLowerCase() : 'Leave', true, () => this.useExit(e), 18); break;
        case 'item': if (!e.carried && !e.used && !e.flying) cand(e, 'Pick up ' + (e.name || ''), true, () => { p.carry = e; e.carried = true; e.vx = e.vy = 0; AU.sfx('pick'); }, 18); break;
        case 'socket': cand(e, e.count >= e.need ? 'Done' : `Bring ${e.what} here`, false, () => { }, 20); break;
        case 'crate': if (p.onGround && Math.abs((e.y + e.h) - (p.y + p.h)) < 6) { const ok = !e.heavy || f.heavy; cand(e, ok ? 'Grab (pull)' : 'Too heavy! Dev can push it [3]', ok, () => { p.grab = e; }, 6); } break;
      }
    }
    // cracked walls
    const tx = Math.floor((pc + p.dir * (p.w / 2 + 6)) / T);
    for (let ty = Math.floor(p.y / T); ty <= Math.floor((p.y + p.h - 2) / T); ty++) if (tileAt(tx, ty) === 'X') { const d = 12; if (d < bd) { bd = d; best = { text: f.heavy ? 'Smash the wall' : 'Cracked wall: Dev can smash it [3]', ok: !!f.heavy, x: tx * T + 8, y: ty * T - 6, act: () => this.smash(tx, ty) }; } break; }
    return best;
  },
  updatePrompt() { const u = this.findUse(); W.use = u; UI.prompt(u); UI.hint(W.hint); },
  interact() { const u = W.use; if (!u || W.busy) return; if (!u.ok) { AU.sfx('wrong'); UI.toast(u.text); return; } u.act(); },
  throwItem() {
    const p = W.p, it = p.carry; if (!it) return; p.carry = null; it.carried = false; it.flying = true;
    it.x = p.x + p.w / 2 - it.w / 2 + p.dir * 8; it.y = p.y - 6; const strong = p.f.heavy;
    it.vx = p.dir * (strong ? 330 : 220) + p.vx * .4; it.vy = IN.up() ? -380 : -230;
    if (rectsNear(it).some(r => !r.oneway && overlap(it, r))) { it.x = p.x + p.w / 2 - it.w / 2; it.y = p.y + 4; }
    AU.sfx('throw'); if (strong) { p.act = 'throw'; p.actT = .5; }
  },
  async useClue(e) {
    const p = W.p;
    if (e.erased && !e.revealed) { if (!p.f.sketch) return; p.act = 'draw'; p.actT = .9; AU.sfx('sketch'); sparkle(e.x + 8, e.y + 8, '#b9a2ff', 24, 70); e.revealed = true; W.busy++; await API.wait(.9); W.busy--; }
    e.got = true; if (e.run) await this.run(e.run); await this.giveClue(e.id); if (e.after) await this.run(e.after);
  },
  useMachine(e) { e.on = !e.on; AU.sfx('power'); sparkle(e.x + 8, e.y, '#2ad1c9', 14, 60); if (e.on && e.run && !W.flags['ran_' + e.run]) { W.flags['ran_' + e.run] = 1; this.run(e.run); } },
  useSketch(s) { const p = W.p; p.act = 'draw'; p.actT = .9; s.bt = s.dur; AU.sfx('sketch'); const b = s.bridge; for (let i = 0; i < 20; i++) fx({ k: 'p', x: b.x + rnd(0, b.w), y: b.y, vx: rnd(-20, 20), vy: rnd(-40, 0), col: '#e6dcff', life: .8, g: 0 }); },
  useExit(e) {
    const miss = (e.need || []).filter(id => !this.S.clues.includes(id));
    if (miss.length) { UI.toast(e.needMsg || 'We haven\'t found everything here yet.'); AU.sfx('wrong'); return; }
    this.run(e.run || (A => A.end()));
  },
  smash(tx, ty) {
    const st = [[tx, ty]], seen = {}; let n = 0;
    while (st.length) { const [x, y] = st.pop(); const k = x + ',' + y; if (seen[k] || tileAt(x, y) !== 'X') continue; seen[k] = 1; W.tiles[y][x] = '.'; n++; for (let i = 0; i < 6; i++) fx({ k: 'p', x: x * T + 8, y: y * T + 8, vx: rnd(-90, 90), vy: rnd(-120, 0), col: ['#8a6a4a', '#5a3420', '#c9bfe6'][i % 3], life: rnd(.5, 1), g: 300 }); st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    buildTileCanvas(); AU.sfx('smash'); W.shake = 6; noise(tx * T + 8, ty * T + 8, 170, 'smash');
  },
};

// ---------------- script API ----------------
const API = {
  say: (...lines) => UI.dialog(lines),
  scene: (n, cap) => { if (!GAME.S.seen.includes(n)) GAME.S.seen.push(n); return UI.scene(n, cap); },
  clue: id => GAME.giveClue(id),
  letter: i => GAME.giveLetter(i),
  wait: s => new Promise(r => setTimeout(r, s * 1000)),
  ent: id => W.ents.find(e => e.id === id),
  chan: (c, v = true) => { W.schan[c] = v; },
  clock: t => { GAME.S.clock = t; UI.hud(); UI.toast('🕐 ' + t); },
  toast: m => UI.toast(m), sfx: n => AU.sfx(n),
  flag: (k, v) => v === undefined ? W.flags[k] : (W.flags[k] = v),
  has: id => GAME.S.clues.includes(id),
  end: () => { queueMicrotask(() => GAME.completeChapter()); return Promise.resolve(); },
  swap: ch => W.p.swap(ch),
  face: d => { W.p.dir = d; },
  async lumi(cmd, a) {
    const l = W.ents.find(e => e.type === 'lumi'); if (!l) return;
    if (cmd === 'show') { if (a != null) l.x = a * T; l.ta = 1; l.form = 1.2; AU.sfx('letter'); await API.wait(1); }
    else if (cmd === 'hide') { l.ta = 0; await API.wait(.8); }
    else if (cmd === 'move') { l.tx = a * T; l.flip = l.tx < l.x; await API.wait(Math.abs(l.tx - l.x) / 70 + .1); }
    else if (cmd === 'face') l.flip = a < 0;
  },
  async cam(x, sec = 1.2) { const s = W.cam.x, t = clamp(x * T - VW / 2, 0, W.w * T - VW); for (let i = 0; i <= 30; i++) { W.cam.x = lerp(s, t, i / 30); await API.wait(sec / 30); } },
  async walk(dx) { const p = W.p, tgt = p.x + dx * T; p.dir = Math.sign(dx); for (let i = 0; i < 200 && Math.abs(p.x - tgt) > 2; i++) { p.x += Math.sign(tgt - p.x) * Math.min(2, Math.abs(tgt - p.x)); p.anim += .25; await API.wait(1 / 60); } p.anim = 0; },
  async skip() { await UI.skip(); },
};

// ============================================================
//  DOM UI
// ============================================================
const SPK = {}; // speakers, filled by story.js
function faceBG(who, emo = 0, size = 56) {
  const f = FR[who], sp = SPK[who];
  let name, frame = emo, zoom, oy = 0;
  if (f) { name = f.face; }
  else if (sp && sp.s) { name = sp.s; frame = sp.f || 0; zoom = sp.zoom || 2; oy = sp.oy || 0; }
  else return 'background:radial-gradient(circle at 50% 40%,#3d3366,#140f2e)';
  const m = MF.sprites[name]; if (!m) return '';
  const k = zoom || (size / Math.max(m.h - 2, m.w)), W2 = m.w * m.n * k, H2 = m.h * k;
  const x = -frame * m.w * k + (size - m.w * k) / 2, y = zoom ? -oy * k : (size - m.h * k);
  return `background:url(${sprURL(name)}) ${x}px ${y}px / ${W2}px ${H2}px no-repeat`;
}
// clue/journal icon: a plain <img> for single images, first frame only for animated strips
function icon(name) {
  const m = MF.sprites[name]; if (!m || m.n <= 1) return `<img src="${sprURL(name)}" alt="">`;
  return `<span class="sic" style="background-image:url(${sprURL(name)});background-size:${m.n * 100}% 100%;aspect-ratio:${m.w}/${m.h}"></span>`;
}
const UI = {
  el: {}, screen: 'none', dlg: null, keyHandlers: [],
  init() {
    ['ui', 'hud', 'party', 'clock', 'prompt', 'hintbar', 'toast', 'dialog', 'panel', 'fade', 'saveico', 'touch'].forEach(id => this.el[id] = document.getElementById(id));
    this.el.dialog.addEventListener('click', () => this.advance());
    addEventListener('resize', () => this.fit()); this.fit();
    this.el.party.innerHTML = ORDER.map((k, i) => `<div class="pm" data-k="${k}" title="${FR[k].name}: ${FR[k].skill}"><div class="pf" style="${faceBG(k, 0, 30)}"></div><b>${i + 1}</b></div>`).join('');
    this.el.party.addEventListener('click', e => { const d = e.target.closest('.pm'); if (d && GAME.mode === 'play' && !W.busy) W.p.swap(d.dataset.k); });
    this.touchInit();
  },
  fit() {
    const s = Math.min(innerWidth / VW, innerHeight / VH), g = $('#game');
    const sc = s >= 1 ? (s >= 2 ? Math.floor(s * 2) / 2 : s) : s;
    g.style.width = VW * sc + 'px'; g.style.height = VH * sc + 'px'; this.el.ui.style.transform = `scale(${sc})`; this.scale = sc;
  },
  show(s) { this.screen = s; this.el.hud.style.display = s === 'play' ? '' : 'none'; if (s !== 'play') { this.prompt(null); this.hint(null); } },
  hud() {
    if (!W.p) return; const S = GAME.S;
    this.el.party.querySelectorAll('.pm').forEach(d => d.classList.toggle('on', d.dataset.k === W.p.ch));
    const n = NIGHTS[S.ni]; this.el.clock.innerHTML = `<i>NIGHT ${S.ni + 1}</i> <b>${S.clock}</b><span>${GAME.lv ? GAME.lv.title : ''}</span>`;
    const f = W.p.f; $('#skill').innerHTML = `<b style="color:${f.col}">${f.name}</b> ${f.skill}`;
  },
  prompt(u) {
    const el = this.el.prompt; if (!u || this.screen !== 'play') { el.style.display = 'none'; return; }
    el.style.display = ''; el.className = u.ok ? 'ok' : 'no'; el.innerHTML = (u.ok ? '<kbd>E</kbd> ' : '') + u.text;
    const x = u.x - W.cam.x, y = u.y - W.cam.y; el.style.left = clamp(x, 40, VW - 40) + 'px'; el.style.top = clamp(y, 30, VH - 20) + 'px';
  },
  hint(t) { const el = this.el.hintbar; if (!t || this.screen !== 'play' || W.busy) { el.style.opacity = 0; return; } if (el.textContent !== t) el.innerHTML = t; el.style.opacity = 1; },
  toast(m) { const el = this.el.toast; el.innerHTML = m; el.classList.add('on'); clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove('on'), 2600); },
  saveIcon() { const el = this.el.saveico; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); },
  // ---- dialog ----
  dialog(lines) {
    return new Promise(res => {
      const q = lines.filter(Boolean).map(l => Array.isArray(l) ? l : ['', l]); let i = 0; const el = this.el.dialog; el.style.display = 'flex';
      const showLine = () => {
        if (i >= q.length) { el.style.display = 'none'; this.dlg = null; res(); return; }
        const [whoRaw, text] = q[i]; const [who, emo] = String(whoRaw).split(':'); const f = FR[who], sp = SPK[who];
        const name = f ? f.name : sp ? sp.name : who ? who : '';
        const col = f ? f.col : sp ? sp.col || '#ffd86b' : '#b9b0dc';
        el.querySelector('.por').style.cssText = who ? faceBG(who, +emo || 0, 64) : 'display:none';
        el.querySelector('.por').style.display = who ? '' : 'none';
        el.querySelector('.nm').textContent = name; el.querySelector('.nm').style.color = col; el.querySelector('.nm').style.display = name ? '' : 'none';
        el.classList.toggle('narr', !who);
        const tx = el.querySelector('.tx'); tx.textContent = ''; let k = 0; const full = text;
        clearInterval(this._ty); this._ty = setInterval(() => { k += 2; tx.textContent = full.slice(0, k); if (k % 6 === 0) AU.sfx('talk'); if (k >= full.length) { clearInterval(this._ty); this._ty = null; } }, 22);
        this.dlg = { skip: () => { if (this._ty) { clearInterval(this._ty); this._ty = null; tx.textContent = full; return true; } return false; }, next: () => { i++; showLine(); } };
      };
      showLine();
    });
  },
  advance() { if (!this.dlg) return; if (!this.dlg.skip()) this.dlg.next(); },
  // ---- generic panel ----
  panel(html, cls = '') { const p = this.el.panel; p.className = 'show ' + cls; p.innerHTML = html; this.focusFirst(); return p; },
  closePanel() { this.el.panel.className = ''; this.el.panel.innerHTML = ''; this.keyHandlers = []; },
  focusFirst() { const b = this.el.panel.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); },
  waitKey(fn) { return new Promise(res => { const h = code => { if (['KeyE', 'Space', 'Enter', 'NumpadEnter'].includes(code) || code === 'click') { this.keyHandlers = this.keyHandlers.filter(x => x !== h); res(); return true; } }; this.keyHandlers.push(h); this.el.panel.onclick = e => { if (e.target.closest('button')) return; this.el.panel.onclick = null; h('click'); }; }); },
  async scene(n, cap) {
    const p = this.panel(`<div class="scene"><img src="${sceneURL(n)}" alt=""><div class="cap">${cap || ''}</div><div class="more">▶</div></div>`, 'dark');
    await new Promise(r => { const im = p.querySelector('img'); if (im.complete) r(); else { im.onload = im.onerror = r; } });
    p.querySelector('.scene').classList.add('in'); await API.wait(.35); await this.waitKey(); this.closePanel();
  },
  async clueCard(c) {
    if (!c) return;
    this.panel(`<div class="card clue"><div class="ic">${c.s ? `${icon(c.s)}` : '🔍'}</div><div><small>NEW CLUE · added to your journal (J)</small><h2>${c.t}</h2><p>${c.d}</p></div><div class="more">▶</div></div>`);
    await this.waitKey(); this.closePanel();
  },
  async letterCard(i) {
    const L = LETTERS[i]; this.panel(`<div class="card letter"><small>LUMI'S LETTER ${i + 1} of ${LETTERS.length}</small><h2>${L.t}</h2><p>${L.b.replace(/\n/g, '<br>')}</p><div class="sig">— L. ☂</div><div class="more">▶</div></div>`);
    await this.waitKey(); this.closePanel();
  },
  async nightCard(ni) {
    const n = NIGHTS[ni];
    const pos = [[13.4, 70], [31.6, 70], [50, 70], [68.4, 70], [86.6, 70]];
    this.panel(`<div class="nightcard"><img src="${sceneURL('nights')}" alt=""><div class="dot" style="left:${pos[ni][0]}%;top:${pos[ni][1]}%"></div><div class="nt"><small>NIGHT ${ni + 1} OF 5</small><h1>${n.title}</h1><p>${n.sub}</p></div><div class="more">▶</div></div>`, 'dark');
    AU.sfx('save'); await API.wait(.4); await this.waitKey(); this.closePanel();
  },
  async chapterCard(lv) {
    const el = $('#chap'); el.innerHTML = `<small>${lv.place || ''}</small><b>${lv.title}</b>`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  },
  async recap(lv) {
    const seen = GAME.S.seen.slice(-3); while (seen.length < 3) seen.unshift(null);
    this.panel(`<div class="recap"><img class="frame" src="${sceneURL('filmstrip')}" alt=""><div class="wins">${seen.map(s => `<div>${s ? `<img src="${sceneURL(s)}" alt="">` : ''}</div>`).join('')}</div><div class="rt"><small>PREVIOUSLY ON LAST TRAIN CLUB…</small><p>${lv.recap || ''}</p><p class="dim">Night ${GAME.S.ni + 1} · ${lv.title} · ${GAME.S.clock}</p></div><div class="more">▶</div></div>`, 'dark');
    await API.wait(.3); await this.waitKey(); this.closePanel();
  },
  async deduce(q) {
    for (; ;) {
      const clues = (q.clues || []).map(id => CLUES[id]).filter(Boolean);
      const opts = q.opts.map((o, i) => `<button class="opt ${o.pol != null ? 'pol' : ''}" data-i="${i}">${o.pol != null ? `<img src="${sprURL('pol' + o.pol)}" alt="">` : ''}<span>${o.t}</span></button>`).join('');
      this.panel(`<div class="board"><small>DEDUCTION BOARD</small><h2>${q.q}</h2><div class="cl">${clues.map(c => `<div class="cc ${GAME.S.clues.includes(c.id) ? '' : 'miss'}">${c.s ? `${icon(c.s)}` : ''}<b>${GAME.S.clues.includes(c.id) ? c.t : '??? (clue not found)'}</b></div>`).join('<i></i>')}</div><div class="opts">${opts}</div></div>`, 'dark');
      const i = await new Promise(res => this.el.panel.querySelectorAll('.opt').forEach(b => b.onclick = () => res(+b.dataset.i)));
      const o = q.opts[i]; this.closePanel();
      if (o.ok) { AU.sfx('solved'); await this.stamp(q.done || 'SOLVED!'); if (o.r) await this.dialog(o.r); if (q.id && !GAME.S.solved.includes(q.id)) GAME.S.solved.push(q.id); return; }
      AU.sfx('wrong'); await this.dialog(o.r || [['mina', 'Hmm… that doesn\'t fit the clues. Try again!']]);
    }
  },
  async stamp(t) { this.panel(`<div class="stamp">${t}</div>`, 'dark'); await API.wait(1.3); this.closePanel(); },
  async skip() {
    AU.sfx('skip'); W.skipFx = 0; this.show('none');
    this.panel(`<div class="skipclk">1:11</div>`, 'skip');
    for (let i = 0; i <= 60; i++) { W.skipFx = i / 60; render(); await API.wait(1 / 40); }
    await API.wait(.6); this.closePanel(); W.skipFx = 0;
  },
  async results(ni) {
    const n = GAME.S.ns[ni] || { erased: 0, clues: 0, letters: 0, nix: 0 }, tot = NIGHTS[ni].chapters.reduce((a, c) => a + (c.clues || []).length, 0);
    const lt = NIGHTS[ni].chapters.filter(c => (c.ents || []).some(e => e.t === 'letter')).length;
    const bar = (i, label, val, frac) => `<div class="rb" style="top:${[29.6, 43, 56.3, 69.4][i]}%"><i style="width:${Math.round(clamp(frac, 0, 1) * 100)}%"></i><span>${label}</span><b>${val}</b></div>`;
    this.panel(`<div class="results"><div class="rimg"><img src="${sceneURL('results')}" alt=""><div class="rt"><small>NIGHT ${ni + 1} COMPLETE</small><h2>${NIGHTS[ni].title}</h2></div>
      ${bar(0, 'Clues', `${n.clues} / ${tot}`, tot ? n.clues / tot : 1)}${bar(1, 'Nix sightings', n.nix, n.nix / Math.max(1, NIGHTS[ni].chapters.length))}${bar(2, "Lumi's letters", `${n.letters} / ${lt}`, lt ? n.letters / lt : 1)}${bar(3, 'Times erased', n.erased, n.erased ? Math.max(.08, 1 - n.erased / 10) : 1)}</div>
      <p>${NIGHTS[ni].cliff || ''}</p><button class="btn">${ni + 1 < NIGHTS.length ? 'Next night ▶' : 'Finish ▶'}</button></div>`, 'dark');
    this.el.panel.querySelector('.btn').focus();
    await new Promise(r => this.el.panel.querySelector('.btn').onclick = r); this.closePanel();
  },
  async fadeOut() { this.el.fade.classList.add('on'); await API.wait(.45); },
  async fadeIn() { this.el.fade.classList.remove('on'); await API.wait(.3); },
  // ---- menus ----
  title() {
    GAME.mode = 'title'; this.show('none'); W.lv = null; this.el.fade.classList.remove('on');
    const has = !!GAME.loadSave(); const p = GAME.prog;
    this.panel(`<div class="title"><img class="logo" src="${sceneURL('logo')}" alt="Last Train Club"><h3>Five Nights of 1:11</h3>
      <div class="menu">${has ? '<button data-a="cont">Continue</button>' : ''}<button data-a="new">New game</button><button data-a="chap">Chapters</button><button data-a="help">How to play</button><button data-a="snd">Sound: ${AU.music ? 'on' : 'off'}</button></div>
      <p class="foot">Four friends missed the last train. Every night at 1:11 the city forgets. They don't.</p></div>`, 'title');
    this.el.panel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      AU.init(); AU.sfx('click'); const a = b.dataset.a;
      if (a === 'cont') { this.closePanel(); GAME.continueGame(); }
      if (a === 'new') {
        if (!has) { this.closePanel(); GAME.newGame(); return; }
        this.panel(`<div class="card"><small>NEW GAME</small><h2>Start over?</h2><p>Your saved game will be replaced when you reach the first payphone.</p><div class="menu" style="margin-top:12px"><button data-y="1">Yes, start over</button><button class="back">No, go back</button></div></div>`, 'dark');
        this.el.panel.querySelector('[data-y]').onclick = () => { AU.sfx('click'); this.closePanel(); GAME.newGame(); };
        this.el.panel.querySelector('.back').onclick = () => { AU.sfx('click'); this.title(); };
        this.el.panel.querySelector('[data-y]').focus();
      }
      if (a === 'chap') this.chapters();
      if (a === 'help') this.help(() => this.title());
      if (a === 'snd') { AU.setMusic(!AU.music); AU.on = AU.music; this.title(); }
    });
  },
  chapters() {
    const p = GAME.prog;
    this.panel(`<div class="chaps"><h2>Chapters</h2><div class="nl">${NIGHTS.map((n, ni) => `<div class="nc"><small>NIGHT ${ni + 1}</small><b>${n.title}</b>${n.chapters.map((c, ci) => { const ok = ni < p.ni || (ni === p.ni && ci <= p.ci); return `<button ${ok ? '' : 'disabled'} data-n="${ni}" data-c="${ci}">${ok ? c.title : '🔒 ???'}</button>`; }).join('')}</div>`).join('')}</div><button class="back">◀ Back</button></div>`, 'dark');
    this.el.panel.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { this.closePanel(); GAME.playChapter(+b.dataset.n, +b.dataset.c); });
    this.el.panel.querySelector('.back').onclick = () => this.title();
  },
  help(back) {
    this.panel(`<div class="help"><h2>How to play</h2><div class="cols">
      <div><h4>Move</h4><p><kbd>A</kbd><kbd>D</kbd> / <kbd>←</kbd><kbd>→</kbd> walk · <kbd>Space</kbd>/<kbd>W</kbd> jump<br><kbd>Shift</kbd> (or <kbd>S</kbd>) sneak quietly · <kbd>W</kbd>/<kbd>S</kbd> climb ladders<br><kbd>E</kbd> talk · pick up · throw · use · grab</p>
      <h4>Friends</h4><p><kbd>1</kbd> <b class="r">Rafi</b> powers machines<br><kbd>2</kbd> <b class="m">Mina</b> double jump, wall jump, hides in boxes<br><kbd>3</kbd> <b class="d">Dev</b> pushes heavy things, smashes cracked walls, throws far<br><kbd>4</kbd> <b class="s">Sora</b> draws bridges and sketches back erased clues<br><kbd>Q</kbd>/<kbd>Tab</kbd> switch friend</p></div>
      <div><h4>Stay quiet</h4><p>Footsteps, landings and dropped things make <b>noise rings</b>. The faceless Quiet Company comes to check. Sneak, hide, or throw something to lure them away. Shushers are blind but hear everything.</p>
      <h4>Saving</h4><p>Touch a <b>payphone</b> to save. Press <kbd>F5</kbd> to quick save anywhere when no one is near. <kbd>J</kbd> journal · <kbd>Esc</kbd> pause · <kbd>M</kbd> music.</p>
      <h4>Nobody loses</h4><p>Getting caught only sends you back to the last payphone. Wrong guesses on the deduction board are just funny.</p></div></div>
      <button class="back">◀ Back</button></div>`, 'dark');
    this.el.panel.querySelector('.back').onclick = back;
  },
  pause() {
    if (GAME.mode !== 'play' || W.busy) return; GAME.mode = 'pause';
    this.panel(`<div class="pause"><h2>Paused</h2><p class="dim">Night ${GAME.S.ni + 1} · ${GAME.lv.title} · ${GAME.S.clock}</p><div class="menu"><button data-a="res">Resume</button><button data-a="save">Quick save</button><button data-a="jr">Journal</button><button data-a="help">How to play</button><button data-a="chk">Back to last payphone</button><button data-a="snd">Music: ${AU.music ? 'on' : 'off'}</button><button data-a="quit">Save &amp; quit to title</button></div></div>`, 'dark');
    this.el.panel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      AU.sfx('click'); const a = b.dataset.a;
      if (a === 'res') this.resume();
      if (a === 'save') { this.resume(); GAME.quickSave(); }
      if (a === 'jr') this.journal(() => { GAME.mode = 'play'; this.pause(); });
      if (a === 'help') this.help(() => { GAME.mode = 'play'; this.pause(); });
      if (a === 'chk') { this.resume(); GAME.restore(); }
      if (a === 'snd') { AU.setMusic(!AU.music); GAME.mode = 'play'; this.pause(); }
      if (a === 'quit') { GAME.save(true); this.closePanel(); this.title(); }
    });
  },
  resume() { this.closePanel(); GAME.mode = 'play'; },
  journal(back) {
    if (GAME.mode === 'play') { if (W.busy) return; GAME.mode = 'pause'; back = back || (() => this.resume()); }
    const S = GAME.S, cl = S.clues.map(id => CLUES[id]).filter(Boolean);
    const mys = MYSTERIES.map(m => `<li class="${S.solved.includes(m.id) ? 'ok' : ''}"><b>${m.q}</b>${S.solved.includes(m.id) ? `<span>${m.a}</span>` : '<span>??? still a mystery</span>'}</li>`).join('');
    this.panel(`<div class="journal"><img src="${sceneURL('journal')}" alt=""><div class="pg l"><h3>Clues (${cl.length})</h3><div class="sc">${cl.map(c => `<div class="je">${c.s ? `${icon(c.s)}` : ''}<div><b>${c.t}</b><p>${c.d}</p></div></div>`).join('') || '<p>No clues yet. Look for sparkles ✦</p>'}</div></div>
      <div class="pg r"><h3>Five mysteries</h3><ul>${mys}</ul><h3>Lumi's letters (${S.letters.length}/${LETTERS.length})</h3><div class="lets">${LETTERS.map((L, i) => `<button ${S.letters.includes(i) ? '' : 'disabled'} data-l="${i}">${S.letters.includes(i) ? '✉' : '·'}</button>`).join('')}</div><p class="dim">Nix sightings: ${Object.keys(S.nix).length} · Times erased: ${S.erased}</p></div>
      <button class="back">◀ Close (J)</button></div>`, 'dark');
    this.el.panel.querySelectorAll('[data-l]').forEach(b => b.onclick = async () => { await this.letterCard(+b.dataset.l); this.journal(back); });
    this.el.panel.querySelector('.back').onclick = () => { this.closePanel(); back(); };
    this._jback = back;
  },
  // ---- keyboard routing ----
  key(code) {
    if (this.dlg) { if (['KeyE', 'Space', 'Enter', 'NumpadEnter', 'KeyF'].includes(code)) this.advance(); return; }
    for (const h of this.keyHandlers.slice()) if (h(code)) return;
    if (this.el.panel.classList.contains('show')) {
      if (code === 'Escape' || code === 'KeyJ') { const b = this.el.panel.querySelector('.back'); if (b) b.click(); else if (GAME.mode === 'pause') this.resume(); }
      if (['ArrowDown', 'ArrowUp', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        const bs = [...this.el.panel.querySelectorAll('button:not([disabled])')]; if (!bs.length) return; let i = bs.indexOf(document.activeElement);
        i = (i + (['ArrowDown', 'KeyS', 'ArrowRight'].includes(code) ? 1 : -1) + bs.length) % bs.length; bs[i].focus();
      }
      if (code === 'KeyE') { const a = document.activeElement; if (a && a.tagName === 'BUTTON') a.click(); }
      return;
    }
    if (GAME.mode !== 'play') return;
    if (code === 'Escape' || code === 'KeyP') return this.pause();
    if (code === 'KeyJ') return this.journal();
    if (code === 'KeyM') { AU.setMusic(!AU.music); this.toast('Music ' + (AU.music ? 'on' : 'off')); return; }
    if (W.busy) return;
    if (code === 'F5' || code === 'KeyK') return GAME.quickSave();
    const d = { Digit1: 'rafi', Digit2: 'mina', Digit3: 'dev', Digit4: 'sora', Numpad1: 'rafi', Numpad2: 'mina', Numpad3: 'dev', Numpad4: 'sora' }[code];
    if (d) W.p.swap(d);
    if (code === 'Tab' || code === 'KeyQ') { const i = ORDER.indexOf(W.p.ch); W.p.swap(ORDER[(i + (code === 'KeyQ' ? 3 : 1)) % 4]); }
  },
  touchInit() {
    if (!('ontouchstart' in window)) return; const t = this.el.touch; t.style.display = '';
    t.innerHTML = `<div class="tl"><button data-t="left">◀</button><button data-t="right">▶</button><button data-t="sneak">sneak</button></div><div class="tr"><button data-t="swap">⇄</button><button data-t="use">E</button><button data-t="jump">⤒</button></div><button class="tp" data-t="pause">II</button>`;
    t.querySelectorAll('button').forEach(b => {
      const k = b.dataset.t;
      b.addEventListener('touchstart', e => { e.preventDefault(); AU.init(); if (k === 'jump') { TOUCH.jump = true; KP.TouchJump = true; } else if (k === 'use') { KP.TouchUse = true; if (this.dlg) this.advance(); } else if (k === 'swap') this.key('Tab'); else if (k === 'pause') this.key('Escape'); else TOUCH[k] = true; }, { passive: false });
      b.addEventListener('touchend', e => { e.preventDefault(); TOUCH[k] = false; }, { passive: false });
    });
  },
};

// ============================================================
//  Main loop
// ============================================================
let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.1, (now - last) / 1000); last = now; acc += dt;
  pollPad();
  while (acc >= 1 / 60) {
    acc -= 1 / 60;
    if (GAME.mode === 'play' && W.lv) {
      if (IN.useP() && !W.busy && !UI.dlg) GAME.interact();
      updateWorld(1 / 60);
    }
    for (const k in KP) KP[k] = false;
  }
  if (W.lv && (GAME.mode === 'play' || GAME.mode === 'pause')) render();
  else if (GAME.mode === 'title' || GAME.mode === 'cut' || !W.lv) renderTitle(now / 1000);
}
function renderTitle(t) {
  const im = IMG['bg:rooftops']; cx.fillStyle = '#0d0920'; cx.fillRect(0, 0, VW, VH);
  if (im && im.naturalWidth) { const s = VH * 1.15 / im.height, bw = im.width * s, x = -((Math.sin(t * .05) * .5 + .5) * (bw - VW)); cx.drawImage(im, x, -VH * .1, bw, im.height * s); }
  cx.fillStyle = 'rgba(13,9,32,.45)'; cx.fillRect(0, 0, VW, VH);
  const fr = [['rafi_walk', 8], ['mina_walk', 8], ['dev_walk', 8], ['sora_walk', 5]]; const run = (t * 40) % (VW + 300) - 150;
  fr.forEach(([s, n], i) => spr(s, t * 10 + i, run - i * 34, VH - 18));
  spr('nix_walk', t * 12, run + 40, VH - 18); spr('lumi', t * 6, run - 170, VH - 40 + Math.sin(t * 2) * 3, false, .8);
}

window.addEventListener('load', async () => {
  UI.init();
  try { GAME.prog = JSON.parse(localStorage.getItem(PROG_KEY)) || GAME.prog; } catch (e) { }
  await loadImages(f => { $('#loadbar i').style.width = (f * 100) + '%'; });
  $('#loading').remove();
  UI.title();
  requestAnimationFrame(frame);
  // debug hook for testing
  window.DBG = { W, GAME, UI, API, NIGHTS };
});
