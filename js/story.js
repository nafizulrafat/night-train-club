'use strict';
// ============================================================
//  Last Train Club: Five Nights of 1:11 — story & levels
// ============================================================

// ---------- speakers ----------
Object.assign(SPK, {
  nana: { name: 'Nana Rook', s: 'nana', col: '#7fd8d2' }, penny: { name: 'Postman Penny', s: 'penny', col: '#8fb8ff' },
  reel: { name: 'Mr. Reel', s: 'reel', col: '#ff8fb0' }, quill: { name: 'Miss Quill', s: 'quill', col: '#e0c38a' },
  fern: { name: 'Fern', s: 'fern', col: '#9fe08a' }, wobble: { name: 'Captain Wobble', s: 'wobble', col: '#ffcf8a' },
  pell: { name: 'Officer Pell', s: 'pell', col: '#8fb8ff' }, granny: { name: 'Granny Noodle', s: 'granny', col: '#ff9bc6' },
  lumi: { name: 'Lumi', s: 'lumi', col: '#ffd86b', zoom: 2.2 }, foreman: { name: 'The Foreman', s: 'foreman', col: '#c8c6d8', zoom: 1.6 },
  conductor: { name: 'The Conductor', s: 'conductor', col: '#ffd86b' }, valen: { name: 'Mrs. Valen', col: '#ff9bc6' },
  nix: { name: 'Nix', s: 'nix_sit', col: '#7dff9a', zoom: 2.6 },
});

// ---------- clues ----------
const CLUES = {
  ticket: { t: 'Old train ticket', d: 'Platform 0 → The Terminal, 1:11 AM. Punched ten years ago… but the paper is still warm.', s: 'inv3' },
  button: { t: 'Yellow raincoat button', d: 'A small yellow button, cold as rain. The girl on the train dropped it. Then she vanished.', s: 'inv0' },
  timetable: { t: 'Night bus timetable', d: 'Every route ends at exactly 1:11 AM. Someone wrote in pencil: "Why does the night keep starting over?"', s: 'bus6' },
  route: { t: 'The erased bus stop', d: 'Sora sketched the missing stop back onto the route map: "PLATFORM 0 — VALEN STREET". Valen… like Sora Valen?', s: 'inv10' },
  chalk: { t: 'Fresh chalk trains', d: 'Little chalk trains point the way across the rooftops. The chalk glitters gold. It was drawn minutes ago.', s: 'inv6' },
  glove: { t: 'Gold cuff button', d: 'Found under a chalk train: a gold button from a grey glove. Who wears grey gloves on the rooftops at night?', s: 'inv11' },
  letters: { t: '3,650 letters', d: 'A mountain of letters, all to Sora Valen. One for every night for ten years. Each one is signed with a tiny yellow raincoat.', s: 'post8' },
  postmark: { t: 'Postmark: Platform 0', d: 'Every letter is stamped "PLATFORM 0 · 1:11". Not one of them was ever delivered.', s: 'post7' },
  film: { t: 'The old film', d: 'Ten years ago at 1:11: a conductor checks his watch and closes the doors. A girl in a yellow raincoat runs… and misses the train.', s: 'cin6' },
  coat: { t: 'Grey coat, gold buttons', d: 'Mr. Reel paused the film. The conductor wears grey gloves with gold cuff buttons. Just like the button from the rooftops.', s: 'reel3' },
  news: { t: 'The erased headline', d: 'Sora sketched it back: "GIRL, 12, LOST AFTER LAST TRAIN. LUMI VALEN NEVER CAME HOME."', s: 'paper1' },
  conductor: { t: 'Staff photo', d: '"Night Conductor, Platform 0." The face is erased, but the grey gloves and gold buttons are not.', s: 'pol4' },
  memory: { t: 'Memory flowers', d: 'In the moonlight the flowers showed two sisters under one umbrella. The little one had silver-lavender hair.', s: 'env8' },
  plate: { t: 'An extra plate', d: 'Mrs. Valen sets the table for four every night. There are only three of them. She doesn\'t know why.', s: 'inv1' },
  raincoat: { t: 'The kept room', d: 'A room kept the same for ten years: a small yellow raincoat on the bed, and crayon drawings of two sisters and a train.', s: 'lumi' },
  tag: { t: 'Nix\'s collar tag', d: 'An old brass tag with a tiny raincoat on it. Nix was somebody\'s kitten ten years ago… and hasn\'t aged a day.', s: 'tag0' },
  watch: { t: 'Stopped pocket watch', d: 'A conductor\'s watch, stopped at 1:11. Engraved: "To our night conductor. Never leave anyone behind."', s: 'inv10' },
  chalk2: { t: 'A trail of ten years', d: 'Hundreds of chalk trains under the city, old and new, all by the same hand. All pointing to the Terminal.', s: 'inv6' },
  photo: { t: 'The old photo', d: 'Lumi (12) and little Sora (8) in the train-car hideout. On the back: "LAST TRAIN CLUB. Members: 2. Chairs: 5. Room for friends."', s: 'card5' },
};
for (const k in CLUES) CLUES[k].id = k;

const MYSTERIES = [
  { id: 'lumi', q: 'Who is Lumi?', a: 'Sora\'s older sister. The Skip erased her from Sora\'s memory.' },
  { id: 'foreman', q: 'Who is the Foreman?', a: 'The night conductor who closed the doors at 1:11, ten years ago.' },
  { id: 'chalk', q: 'Who draws the chalk trains?', a: 'The Foreman himself. Part of him wanted to be stopped.' },
  { id: 'nix', q: 'Whose cat is Nix?', a: 'Lumi\'s kitten, stuck in the Skip without getting older.' },
  { id: 'chairs', q: 'Why are there five chairs in the hideout?', a: 'It was Lumi\'s secret club. She always saved room for friends.' },
];

// ---------- Lumi's letters ----------
const LETTERS = [
  { t: 'Night one', b: 'Dear Sora,\nI missed the train! I was SO close. The doors went whoosh and I went "hey!" and nobody heard. Don\'t worry. I\'ll walk home. Save me some noodles.' },
  { t: 'The bus driver', b: 'Dear Sora,\nThe night bus lady has a thermos and a laugh like a kettle. She can\'t see me. I sat in the front seat anyway. Best seat. You would love it.' },
  { t: 'Rooftops', b: 'Dear Sora,\nFrom up here Velmora looks like a toy city. I counted the lights. I keep counting and the night keeps starting over. Is that normal? Probably not.' },
  { t: 'Letters', b: 'Dear Sora,\nI write you one letter every night. The post office keeps them all but never sends them. I think the city is holding its breath.' },
  { t: 'Movie night', b: 'Dear Sora,\nRemember when we snuck into the Moonlight Cinema and you fell asleep on my shoulder in the scary part? You snore like a tiny dragon.' },
  { t: 'Quiet', b: 'Dear Sora,\nThe grey people are shushing everything. They erase things that are left over. I am a left over thing. I hide in the library. Books are good at keeping secrets.' },
  { t: 'Flowers', b: 'Dear Sora,\nThe glasshouse flowers remember things when the moon looks at them. I asked them to remember you. They did. You were wearing my umbrella like a hat.' },
  { t: 'Home', b: 'Dear Sora,\nI went home. Mom set my plate. She didn\'t know why she was crying. I wanted to hug her so much my raincoat hurt.' },
  { t: 'Nix', b: 'Dear Sora,\nNix followed me into the Skip. He doesn\'t get older and neither do I. He sleeps on my feet. Ghost feet are very warm, apparently.' },
  { t: 'Chalk', b: 'Dear Sora,\nSomeone draws little trains for me under the city. Always pointing the same way. I think they want me to come back to the platform.' },
  { t: 'The club', b: 'Dear Sora,\nOur hideout still has five chairs. I always said we\'d find three more members. Silly, right? Who would want to join a club for people who miss trains?' },
  { t: 'Last letter', b: 'Dear Sora,\nYou found me. You and your loud, wonderful friends. I\'m not scared of the doors anymore. Keep the fifth chair warm. Tell Mom the plate was never extra.\nLove, your big sister.' },
];

// ---------- extra entities used by the story ----------
reg('flower', class extends Ent {
  init() { this.w = 16; this.h = 24; this.x = this.px; this.y = this.by - 24; this.bloom = false; }
  update(dt) {
    if (!this.bloom && GAME.chanOn(this.ch)) { this.bloom = true; AU.sfx('letter'); sparkle(this.x + 8, this.y, '#ffd86b', 24, 70); const all = W.ents.filter(e => e.type === 'flower'); if (all.every(f => f.bloom) && !W.flags.allBloom) { W.flags.allBloom = 1; GAME.run('bloom'); } else UI.toast(`A memory flower opened (${all.filter(f => f.bloom).length}/${all.length})`); }
  }
  draw() {
    if (GAME.chanOn(this.ch)) { cx.globalCompositeOperation = 'lighter'; const g = cx.createLinearGradient(0, this.y - 260, 0, this.y + 24); g.addColorStop(0, 'rgba(200,220,255,0)'); g.addColorStop(1, 'rgba(200,220,255,.28)'); cx.fillStyle = g; cx.fillRect(this.x - 10, this.y - 260, 36, 284); cx.globalCompositeOperation = 'source-over'; }
    sprFit(this.bloom ? 'gh7' : 'gh6', this.x + 8, this.y + 24, this.bloom ? 30 : 24);
  }
  light() { return this.bloom ? { x: this.x + 8, y: this.y + 6, r: 60, c: '#ffd86b' } : null; }
  save() { return [this.bloom ? 1 : 0]; } load(s) { this.bloom = !!s[0]; }
});
reg('pile', class extends Ent { // mountain of letters
  init() { this.w = this.ww * T; this.h = this.hh * T; this.x = this.px; this.y = this.by - this.h; let s = 11; this.env = []; for (let i = 0; i < 160; i++) { s = (s * 16807) % 2147483647; const a = s / 2147483647; s = (s * 16807) % 2147483647; const b = s / 2147483647; const yy = Math.pow(b, .7); const half = (1 - yy) * .5; this.env.push([.5 + (a - .5) * 2 * half * .98 + .0, yy, (a * 7) | 0]); } }
  draw() { for (const [u, v, k] of this.env) sprFit('env' + k, this.x + u * this.w, this.y + this.h - (1 - v) * this.h + 8, 12); }
  light() { return { x: this.x + this.w / 2, y: this.y + this.h * .5, r: 90, c: '#ffd86b' }; }
});
reg('screen', class extends Ent {
  init() { this.w = this.ww * T; this.h = this.hh * T; this.x = this.px; this.y = this.by - this.h; }
  draw() {
    const on = W.flags.film; cx.fillStyle = '#2a0f1e'; cx.fillRect(this.x - 6, this.y - 6, this.w + 12, this.h + 12);
    cx.fillStyle = on ? '#e8d3a0' : '#4a4766'; cx.fillRect(this.x, this.y, this.w, this.h);
    if (on) { cx.fillStyle = 'rgba(90,60,30,.5)'; const f = Math.floor(W.t * 8) % 3; cx.fillRect(this.x + 20 + f, this.y + 30, 30, 50); cx.fillStyle = 'rgba(255,200,40,.8)'; cx.fillRect(this.x + this.w - 60 - (W.t * 10 % 40), this.y + 60, 10, 18); }
    for (let i = 0; i < this.w; i += 10) { cx.fillStyle = '#7a1838'; cx.fillRect(this.x - 14 + (i < this.w / 2 ? 0 : this.w + 6), this.y - 6, 8, this.h + 12); }
  }
  light() { return W.flags.film ? { x: this.x + this.w / 2, y: this.y + this.h / 2, r: 160, c: '#ffe7a8' } : null; }
});
reg('wheel', class extends Ent { // ferris wheel
  init() { this.w = 10; this.h = 10; this.x = this.px; this.y = this.by; this.r = this.rad || 90; this.a = 0; }
  update(dt) { if (GAME.chanOn(this.ch)) this.a += dt * .25; }
  draw() {
    const x = this.x, y = this.y - this.r - 20, r = this.r, on = GAME.chanOn(this.ch);
    cx.strokeStyle = '#3d3366'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x - 40, this.y); cx.lineTo(x, y); cx.lineTo(x + 40, this.y); cx.stroke();
    cx.strokeStyle = on ? '#ff4f9a' : '#5a3a6a'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke();
    for (let i = 0; i < 12; i++) { const a = this.a + i * Math.PI / 6, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; cx.strokeStyle = on ? 'rgba(42,209,201,.7)' : '#3d3366'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(ex, ey); cx.stroke(); if (on) { cx.fillStyle = i % 2 ? '#ffd86b' : '#ff4f9a'; cx.fillRect(ex - 1, ey - 1, 3, 3); } }
    for (let i = 0; i < 8; i++) { const a = this.a + i * Math.PI / 4; sprFit('fun1', x + Math.cos(a) * r, y + Math.sin(a) * r + 26, 28); }
  }
  light() { return GAME.chanOn(this.ch) ? { x: this.x, y: this.y - this.r - 20, r: this.r + 40, c: '#ff4f9a' } : null; }
});
reg('train', class extends Ent { // the ghost line
  init() { this.w = this.ww * T; this.h = 5 * T; this.x = this.px; this.y = this.by - this.h; }
  solid() { return true; }
  rect() { return { x: this.x + 4, y: this.y, w: this.w - 8, h: 6, oneway: true }; }
  draw() {
    const x = this.x, y = this.y, a = .55 + Math.sin(W.t * 2) * .1; cx.globalAlpha = a;
    cx.fillStyle = '#2a3a5c'; cx.fillRect(x, y, this.w, this.h); cx.fillStyle = '#c9d8ff'; cx.fillRect(x, y, this.w, 3); cx.fillStyle = '#ff4f9a'; cx.fillRect(x, y + this.h - 18, this.w, 3);
    for (let i = 12; i < this.w - 20; i += 34) { cx.fillStyle = '#ffd86b'; cx.fillRect(x + i, y + 14, 24, 20); cx.fillStyle = 'rgba(255,255,255,.4)'; cx.fillRect(x + i + 2, y + 16, 6, 16); }
    cx.fillStyle = '#1b1530'; cx.fillRect(x + 6, y + 8, 18, this.h - 14); cx.fillStyle = W.flags.doorsHeld ? '#2ad1c9' : '#ff4f9a'; cx.fillRect(x + 14, y + 8, 2, this.h - 14);
    cx.globalAlpha = 1;
  }
  light() { return { x: this.x + this.w / 2, y: this.y + 30, r: 140, c: '#ffd86b' }; }
});

// ============================================================
//  Night 1 — The Last Train
// ============================================================
const L1 = {
  id: '1-1', title: 'Platform 0', place: 'VELMORA CENTRAL · UNDERGROUND', theme: 'subway', dark: .35, w: 104, h: 22, start: [3, 19], startCh: 'rafi', clock: '11:00 PM', key: 0,
  clues: ['ticket', 'button'],
  recap: 'Four friends missed the last train at Platform 0. A girl in a yellow raincoat waved from the window… then the train was gone.',
  build(B) {
    B.floor(0, 104, 19); B.r(0, 0, 104, 2);
    B.r(14, 17, 4, 2); B.r(18, 16, 5, 3); // steps
    B.r(31, 2, 1, 13); // pillar above gate
    B.r(40, 19, 11, 3, '.'); B.r(40, 21, 11, 1, '^'); // live-rail pit
    B.r(62, 14, 5, 5); // tall ticket wall
    B.r(70, 2, 20, 13); // low tunnel ceiling
  },
  ents: [
    { t: 'sign', x: 3, text: 'PLATFORM 0', lift: 96, size: 2, c: '#2ad1c9' },
    { t: 'deco', s: 'cin4', x: 5, y: 19 },
    { t: 'lamp', x: 8, y: 3, hang: 1, hh: 1, r: 80 }, { t: 'lamp', x: 25, y: 3, hang: 1, hh: 1, r: 80 }, { t: 'lamp', x: 47, y: 3, hang: 1, hh: 1, r: 80, c: '#ff4f9a' }, { t: 'lamp', x: 58, y: 3, hang: 1, hh: 1, r: 80 }, { t: 'lamp', x: 96, y: 3, hang: 1, hh: 1, r: 90 },
    { t: 'clue', id: 'ticket', x: 10 },
    { t: 'hint', x: 1, ww: 12, text: '<b>A / D</b> or arrows to walk · <b>Space</b> to jump · <b>E</b> to pick up the sparkle' },
    { t: 'hint', x: 13, ww: 11, text: 'Jump up the steps! Dev [3] jumps lowest. Rafi, Mina and Sora jump higher.' },
    { t: 'machine', x: 27, ch: 1 },
    { t: 'door', x: 31, ch: 1 },
    { t: 'hint', x: 24, ww: 7, text: 'The gate is locked. <b>Rafi [1]</b> can power the panel: press <b>E</b> next to it.' },
    { t: 'phone', x: 35 },
    { t: 'sign', x: 42, text: 'MIND THE GAP', lift: 110, c: '#ffb547', flicker: 1 },
    { t: 'sketch', x: 39, len: 11 },
    { t: 'hint', x: 36, ww: 4, text: 'Too far to jump, and the rails are live! <b>Sora [4]</b> can draw a bridge: press <b>E</b> at the sketch spot.' },
    { t: 'phone', x: 54 },
    { t: 'hint', x: 56, ww: 6, text: 'This wall is too high. <b>Mina [2]</b> can <b>double jump</b>: press jump again in the air.' },
    { t: 'letter', i: 0, x: 63, y: 14 }, { t: 'nix', x: 65, y: 14, dir: 1 },
    { t: 'crate', x: 73, heavy: 1 },
    { t: 'hint', x: 67, ww: 5, text: 'A heavy crate blocks the tunnel. Only <b>Dev [3]</b> is strong enough to push it. Walk into it!' },
    { t: 'sign', x: 92, text: 'EXIT', lift: 90, c: '#2ad1c9' },
    { t: 'lumi', x: 97, y: 19 },
    { t: 'trig', x: 90, run: 'lumi' },
    { t: 'clue', id: 'button', x: 98 },
    { t: 'exit', x: 101, label: 'STAIRS', need: ['ticket', 'button'], needMsg: 'Something sparkles back there. Let\'s look first.' },
  ],
  scripts: {
    async intro(A) {
      await A.say(['', 'Velmora. 11:00 PM. Platform 0. The last train just left… without them.'],
        ['mina:4', 'It LEFT? The board said 11:58! It\'s eleven o\'clock!'],
        ['rafi:3', 'Maybe the board is broken. Maybe I can fix it. Maybe I can fix TIME.'],
        ['dev:0', 'Relax. I brought noodles. Nobody panics on noodles.'],
        ['sora:5', '…Did anyone else see a girl in a yellow raincoat waving from that train?'],
        ['mina:5', 'Nope. But my stream chat just said "turn around". All of them. At once.'],
        ['', 'Press 1 2 3 4 (or Tab) to switch friends. Each friend has a different skill.']);
    },
    async lumi(A) {
      await A.lumi('show', 97);
      await A.say(['lumi', 'Oh! You can SEE me? Nobody sees me!'], ['sora:4', 'You… you were on the train.'],
        ['lumi', 'I missed it. A long time ago. Every night it leaves without me.'], ['dev:3', 'Is she… see-through? Guys. She\'s see-through.'],
        ['lumi', 'Be careful at 1:11. The city skips. Everyone forgets. Don\'t let the quiet people catch you!'], ['mina:4', 'The WHAT people?']);
      await A.lumi('hide');
      await A.say(['rafi:3', 'Okay. Okay okay okay. A ghost dropped something. Let\'s grab it and get OUT of here.']);
    },
  },
};

const L2 = {
  id: '1-2', title: 'Night Bus Depot', place: 'SOUTH VELMORA', theme: 'street', bg: 'transit', bgDim: .3, dark: .3, w: 116, h: 22, start: [2, 19], clock: '11:40 PM', key: 2,
  clues: ['timetable', 'route'],
  recap: 'A ghost girl named Lumi warned them: at 1:11 the city skips and everyone forgets. The friends went looking for a night bus home.',
  build(B) {
    B.floor(0, 116, 19);
    B.r(44, 15, 3, 4); // ticket booth
    B.plat(43, 71, 11); B.lad(43, 11, 19); // catwalk
    B.r(77, 11, 14, 1); // office floor
  },
  ents: [
    { t: 'lamp', x: 4, hh: 6 }, { t: 'lamp', x: 26, hh: 6 }, { t: 'lamp', x: 50, hh: 6, c: '#ff4f9a' }, { t: 'lamp', x: 78, hh: 6 }, { t: 'lamp', x: 97, hh: 6, c: '#2ad1c9' },
    { t: 'sign', x: 2, text: 'NIGHT BUS DEPOT', lift: 130, c: '#ffb547' },
    { t: 'npc', s: 'nana', x: 6, talk: 'nana' },
    { t: 'deco', s: 'bus0', x: 9, plat: 1, platY: 3 },
    { t: 'deco', s: 'bus2', x: 19 }, { t: 'box', x: 17 },
    { t: 'hint', x: 12, ww: 8, text: 'Footsteps make <b>noise rings</b>. Hold <b>Shift</b> to sneak quietly. <b>Mina [2]</b> can hide in the box (E).' },
    { t: 'enemy', kind: 'listener', x: 28, x1: 22, x2: 35 },
    { t: 'clue', id: 'timetable', x: 33 },
    { t: 'phone', x: 39 },
    { t: 'item', x: 37, s: 'inv4', name: 'spray can', sh: 14 },
    { t: 'hint', x: 38, ww: 6, text: 'A <b>Watcher</b> with a flashlight! Climb the ladder (<b>W</b>) to the catwalk, or <b>throw</b> the can (E) to lure it away.' },
    { t: 'enemy', kind: 'watcher', x: 53, x1: 48, x2: 58, dir: -1 },
    { t: 'deco', s: 'bus3', x: 61 }, { t: 'nix', x: 57, y: 11 },
    { t: 'phone', x: 70 },
    { t: 'machine', x: 72, ch: 1 },
    { t: 'lift', x: 74, row: 19, row2: 11, ww: 3, ch: 1 },
    { t: 'hint', x: 71, ww: 3, text: 'The turntable lift needs power. <b>Rafi [1]</b>!' },
    { t: 'sign', x: 79, text: 'ROUTE OFFICE', lift: 75, y: 11, c: '#2ad1c9' },
    { t: 'clue', id: 'route', x: 83, y: 11, erased: 1 },
    { t: 'letter', i: 1, x: 88, y: 11 },
    { t: 'item', x: 80, y: 11, s: 'inv4', name: 'spray can', sh: 14 },
    { t: 'enemy', kind: 'listener', x: 85, x1: 84, x2: 88, dir: -1, turns: 4 },
    { t: 'hint', x: 77, ww: 14, hh: 9, y: 11, text: 'A Listener guards the way out. <b>Throw</b> something to the left so it goes to check, then sneak right.' },
    { t: 'deco', s: 'bus1', x: 99, plat: 1, platY: 3 },
    { t: 'exit', x: 108, label: 'NIGHT BUS', need: ['route', 'timetable'], needMsg: 'Nana won\'t leave until we figure out that route map.', run: 'exit' },
  ],
  scripts: {
    async intro(A) {
      await A.say(['', 'Up the stairs: the night bus depot. Rows of sleeping buses. Something grey walks between them.'],
        ['mina:4', 'Who is THAT? Why doesn\'t he have a face?'], ['rafi:3', 'Rule one of the night: we don\'t go near the faceless guy.'],
        ['dev:5', 'Rule two: we sneak. Hold Shift. Big guys can sneak too. I\'m a ninja. A large ninja.']);
    },
    async nana(A) {
      if (A.flag('nana')) return A.say(['nana', 'Find what\'s wrong with my route map, kids. Up in the office. Mind the grey fellows.']);
      A.flag('nana', 1);
      await A.say(['nana', 'Well, look at that. Four kids out past midnight. Missed the last train, did you?'],
        ['rafi:0', 'Yes ma\'am. Could your bus take us home?'],
        ['nana', 'Thirty years I\'ve driven Route 0. But tonight my map has a stop missing. Rubbed clean off. Like somebody erased it.'],
        ['sora:5', 'Erased… I can draw things back. Sometimes.'],
        ['nana', 'Then go have a look up in the route office. And stay away from the quiet fellows in grey. They hear everything.']);
    },
    async exit(A) {
      await A.say(['nana', 'You fixed my map? Let me see… "Platform 0, Valen Street"? I don\'t remember that stop at all.'],
        ['sora:4', 'Valen. That\'s… my name.'], ['dev:3', 'Okay, THAT is creepy.']);
      await A.scene('map_mystery', 'Under the glowing route map, one stop shines gold: Platform 0. Nana Rook frowns. "Funny… I used to stop there every night. Ten years ago."');
      await A.end();
    },
  },
};

// ============================================================
//  Night 2 — Lost Things
// ============================================================
const L3 = {
  id: '2-1', title: 'Laundry Row Rooftops', place: 'OLD TOWN · ABOVE THE STREETS', theme: 'roof', bg: 'rooftops', bgDim: .25, dark: .3, w: 120, h: 22, start: [2, 14], clock: '11:00 PM', key: 5,
  clues: ['chalk', 'glove'],
  recap: 'At 1:11 the city skipped. Everyone forgot… except the four friends. Tonight they follow strange chalk drawings over the rooftops.',
  build(B) {
    B.floor(0, 22, 14); B.floor(24, 41, 12); B.r(41, 10, 6, 1, '-'); B.floor(47, 58, 13);
    B.floor(58, 70, 7); B.floor(78, 92, 9); B.floor(92, 120, 13);
  },
  ents: [
    { t: 'npc', s: 'pell', x: 5, y: 14, talk: 'pell' },
    { t: 'lamp', x: 15, y: 14, hh: 4, c: '#ff4f9a' }, { t: 'chalk', x: 18, y: 14, lift: 30, arrow: 1 },
    { t: 'npc', s: 'granny', x: 29, y: 12, talk: 'granny' }, { t: 'phone', x: 26, y: 12 },
    { t: 'chalk', x: 36, y: 12, lift: 36, arrow: 1 }, { t: 'clue', id: 'chalk', x: 38, y: 12 },
    { t: 'hint', x: 38, ww: 4, y: 12, text: 'Walk across the washing line! You can drop through lines with <b>S + Space</b>.' },
    { t: 'chalk', x: 51, y: 13, lift: 36, arrow: 1 },
    { t: 'hint', x: 50, ww: 8, y: 13, text: 'Too high! <b>Mina [2]</b> can double jump, or <b>wall jump</b>: jump into the wall, then jump again.' },
    { t: 'phone', x: 60, y: 7 }, { t: 'letter', i: 2, x: 66, y: 7 }, { t: 'chalk', x: 63, y: 7, lift: 30, arrow: 1 },
    { t: 'sketch', x: 69, y: 7, len: 8 },
    { t: 'hint', x: 64, ww: 6, y: 7, text: 'A big gap between buildings. <b>Sora [4]</b> can sketch a bridge.' },
    { t: 'box', x: 79, y: 9 }, { t: 'item', x: 81, y: 9, s: 'inv1', name: 'noodle box', sh: 14 },
    { t: 'enemy', kind: 'watcher', x: 86, x1: 83, x2: 90, y: 9, dir: -1 },
    { t: 'chalk', x: 88, y: 9, lift: 26 }, { t: 'clue', id: 'glove', x: 89, y: 9 },
    { t: 'phone', x: 95, y: 13 }, { t: 'nix', x: 101, y: 13 },
    { t: 'lamp', x: 106, y: 13, hh: 4 },
    { t: 'exit', x: 116, y: 13, label: 'FIRE ESCAPE', need: ['chalk', 'glove'], needMsg: 'The chalk trains lead somewhere up here. Let\'s follow them first.', run: 'exit' },
  ],
  scripts: {
    async intro(A) {
      await A.say(['', 'Night 2. 11:00 PM again. The city has forgotten yesterday. Nana Rook doesn\'t know their names anymore.'],
        ['mina:2', 'Chat, we are BACK. Same night, new night. Nobody remembers us. Very normal.'],
        ['sora:5', 'Look. Little chalk trains on the walls. They\'re pointing the way.'],
        ['rafi:3', 'Who draws trains on rooftops at night? Ghosts? Pigeons? Ghost pigeons?']);
    },
    async pell(A) {
      await A.say(['pell', 'Zzz… huh? I\'m awake! Officer Pell, Velmora Night Patrol. Nothing weird is happening. Nothing ever happens.'],
        ['dev:0', 'Officer, did you see anyone drawing chalk trains?'],
        ['pell', 'Chalk? Hmm. Every night there\'s new ones. I mean to catch the artist… right after this coffee. And a nap.'],
        ['mina:5', '(He\'s definitely a suspect. Write that down.)']);
    },
    async granny(A) {
      await A.say(['granny', 'Noodles on a roof! Best view in Velmora. You look hungry, big one.'],
        ['dev:0', 'Granny, you just became my favourite person in this whole looping city.'],
        ['granny', 'Funny thing. Every night a little girl in a raincoat sits on that chimney. She never eats. She just looks at Old Town.']);
    },
    async exit(A) {
      await A.say(['rafi:5', 'This gold button was right under the chalk. Somebody in grey gloves was here.'],
        ['sora:5', 'The chalk keeps pointing down. Toward the old post office.']);
      await A.end();
    },
  },
};

const L4 = {
  id: '2-2', title: 'Post Office Sorting Center', place: 'OLD TOWN · CENTRAL POST', theme: 'post', dark: .4, w: 110, h: 24, start: [3, 21], clock: '12:10 AM', key: 5,
  clues: ['postmark', 'letters'],
  recap: 'Chalk trains led the friends over the rooftops to the old post office. Someone in grey gloves left a gold button behind.',
  build(B) {
    B.floor(0, 110, 21); B.r(0, 0, 110, 2); B.r(0, 2, 1, 19); B.r(109, 2, 1, 19);
    B.r(37, 2, 1, 14); // wall above shutter
    B.r(40, 14, 10, 1); B.r(56, 14, 8, 1); B.lad(39, 14, 21); B.lad(66, 14, 21); B.r(64, 14, 2, 1);
    B.r(73, 10, 36, 1); // upper sorting floor
  },
  ents: [
    { t: 'lamp', x: 6, y: 3, hang: 1, hh: 1, r: 90 }, { t: 'lamp', x: 24, y: 3, hang: 1, hh: 1, r: 90 }, { t: 'lamp', x: 52, y: 3, hang: 1, hh: 1, r: 90 }, { t: 'lamp', x: 84, y: 3, hang: 1, hh: 1, r: 90 },
    { t: 'npc', s: 'penny', x: 6, y: 21, talk: 'penny' },
    { t: 'deco', s: 'post5', x: 2, y: 21 }, { t: 'deco', s: 'post1', x: 10, y: 21 },
    { t: 'machine', x: 12, y: 21, ch: 1 },
    { t: 'belt', x: 14, y: 21, ww: 16, ch: 1, speed: 48 },
    { t: 'crate', x: 15, y: 20.4, look: null },
    { t: 'plate', x: 33, y: 21, ch: 2 }, { t: 'door', x: 37, y: 21, hh: 5, ch: 2 },
    { t: 'hint', x: 11, ww: 6, text: 'A parcel conveyor. <b>Rafi [1]</b> can switch it on. The shutter opens when something heavy sits on the plate.' },
    { t: 'phone', x: 38, y: 21 },
    { t: 'hint', x: 38, ww: 3, text: 'Sorters patrol the floor. The walkway up the <b>ladder</b> looks safer.' },
    { t: 'enemy', kind: 'sorter', x: 52, x1: 47, x2: 58, range: 100 },
    { t: 'clue', id: 'postmark', x: 45, y: 14 },
    { t: 'sketch', x: 49, y: 14, len: 6 },
    { t: 'letter', i: 3, x: 59, y: 14 },
    { t: 'phone', x: 67, y: 21 },
    { t: 'item', x: 68, y: 21, s: 'post2', name: 'parcel', sh: 14 },
    { t: 'machine', x: 69, y: 21, ch: 3 }, { t: 'lift', x: 70, row: 21, row2: 10, ww: 3, ch: 3 },
    { t: 'item', x: 76, y: 10, s: 'post3', name: 'parcel', sh: 14 },
    { t: 'hint', x: 67, ww: 4, text: 'The parcel lift goes up to the sorting floor. Power it with <b>Rafi [1]</b>.' },
    { t: 'enemy', kind: 'listener', x: 88, x1: 78, x2: 100 }, { t: 'nix', x: 104, y: 21, dir: -1 },
    { t: 'phone', x: 75, y: 10 },
    { t: 'enemy', kind: 'sorter', x: 85, x1: 82, x2: 88, y: 10, dir: 1, range: 90 },
    { t: 'box', x: 78, y: 10 },
    { t: 'pile', x: 92, y: 10, ww: 9, hh: 4 },
    { t: 'trig', x: 91, y: 10, hh: 8, run: 'mail' },
    { t: 'hint', x: 76, ww: 6, y: 10, hh: 8, text: 'A Sorter guards the mail room. Hide in the box with <b>Mina [2]</b> and shuffle past, or throw a parcel to distract it.' },
    { t: 'exit', x: 106, y: 10, label: 'BACK DOOR', need: ['letters', 'postmark'], needMsg: 'We still need to look at those letters.', run: 'exit' },
  ],
  scripts: {
    async intro(A) { await A.say(['', 'The old post office. Rubber stamps thump in the dark. Somewhere, a very grey clerk is sorting nothing.']); },
    async penny(A) {
      await A.say(['penny', 'Customers?! At midnight? Hi! I\'m Penny! I sort letters! Forever, apparently!'],
        ['mina:0', 'Penny, why are there faceless clerks with four arms in here?'],
        ['penny', 'The Sorters? They file away "leftover" things. Letters nobody sends. Memories nobody keeps.'],
        ['penny', 'Upstairs there\'s a whole MOUNTAIN of letters for one person. They come every night. They never go out.'],
        ['rafi:5', 'The shutter is jammed. If I start that conveyor, maybe a parcel could press the plate.']);
    },
    async mail(A) {
      await A.scene('mail', 'A mountain of envelopes, glowing in the dark. Every single one says the same name: Sora Valen.');
      await A.say(['sora:4', 'They\'re… all for me?'], ['dev:3', 'There must be thousands.'], ['rafi:5', '3,650. One for every night. For ten years.'],
        ['mina:4', 'Look at the corner of each one. A tiny yellow raincoat.']);
      await A.clue('letters');
    },
    async exit(A) {
      await A.say(['sora:5', 'Someone wrote to me every night for ten years… and I don\'t remember anyone at all.'], ['dev:0', 'Then we find out who. Together.']);
      await A.end();
    },
  },
};

// ============================================================
//  Night 3 — Pictures and Shadows
// ============================================================
const L5 = {
  id: '3-1', title: 'Moonlight Cinema', place: 'CINEMA ROW', theme: 'cinema', dark: .45, w: 110, h: 24, start: [6, 17], clock: '11:00 PM', key: -3,
  clues: ['film', 'coat'],
  recap: 'Someone sent Sora a letter every night for ten years, all signed with a tiny yellow raincoat. Tonight: the old Moonlight Cinema.',
  build(B) {
    B.r(0, 0, 110, 2); B.r(0, 2, 1, 22); B.r(109, 2, 1, 22);
    B.floor(0, 30, 17); B.floor(30, 40, 18); B.floor(40, 50, 19); B.floor(50, 60, 20); B.floor(60, 82, 21); B.floor(82, 96, 19); B.floor(96, 110, 17);
    B.r(2, 9, 34, 1); B.lad(1, 9, 17); // balcony
    B.r(46, 9, 8, 1); // lighting gantry
    B.r(52, 15, 4, 1); // high box seat
    B.r(100, 2, 1, 11); B.r(100, 13, 1, 4, 'X'); // storage wall
  },
  ents: [
    { t: 'lamp', x: 10, y: 17, hh: 3, c: '#ffb547' }, { t: 'sign', x: 18, text: 'NOW SHOWING: ???', lift: 90, y: 17, c: '#ff4f9a', flicker: 1 },
    { t: 'deco', s: 'cin3', x: 26, y: 17 },
    { t: 'phone', x: 3, y: 17 },
    { t: 'npc', s: 'reel', x: 14, y: 9, talk: 'reel' },
    { t: 'socket', x: 9, y: 9, s: 'cin1', s2: 'cin2', need: 4, accept: 'reel', what: 'film reels', run: 'reels' },
    { t: 'machine', x: 5, y: 9, ch: 9, run: 'projector' },
    { t: 'nix', x: 30, y: 9 },
    { t: 'sketch', x: 35, y: 9, len: 10 },
    { t: 'item', x: 50, y: 9, s: 'reel0', name: 'red reel', kind: 'reel', sh: 14 },
    { t: 'deco', s: 'cin4', x: 31, y: 18 }, { t: 'deco', s: 'cin4', x: 42, y: 19 }, { t: 'deco', s: 'cin4', x: 52, y: 20 }, { t: 'deco', s: 'cin4', x: 64, y: 21 }, { t: 'deco', s: 'cin4', x: 72, y: 21 },
    { t: 'enemy', kind: 'watcher', x: 45, x1: 41, x2: 48, y: 19, dir: -1 },
    { t: 'item', x: 53, y: 15, s: 'reel1', name: 'blue reel', kind: 'reel', sh: 14 },
    { t: 'hint', x: 50, ww: 6, y: 20, text: 'A reel on the high box seat. <b>Mina [2]</b> can double jump up there.' },
    { t: 'phone', x: 58, y: 20 },
    { t: 'enemy', kind: 'watcher', x: 70, x1: 62, x2: 77, y: 21 },
    { t: 'item', x: 74, y: 21, s: 'reel2', name: 'green reel', kind: 'reel', sh: 14 },
    { t: 'item', x: 61, y: 21, s: 'inv1', name: 'popcorn', sh: 12 },
    { t: 'screen', x: 83, y: 13, ww: 12, hh: 7 },
    { t: 'letter', i: 4, x: 90, y: 19 },
    { t: 'phone', x: 97, y: 17 },
    { t: 'hint', x: 96, ww: 4, y: 17, text: 'A cracked wall to the storage room. <b>Dev [3]</b> can smash it, but it will be LOUD.' },
    { t: 'item', x: 105, y: 17, s: 'reel3', name: 'gold reel', kind: 'reel', sh: 14 },
    { t: 'deco', s: 'cin5', x: 102, y: 17 },
    { t: 'exit', x: 24, y: 17, label: 'MAIN DOORS', need: ['film', 'coat'], needMsg: 'Mr. Reel needs his four film reels first.', run: 'exit' },
  ],
  scripts: {
    async intro(A) {
      await A.say(['', 'Night 3. The Moonlight Cinema has been closed for ten years. Tonight, the lights are on.'],
        ['mina:2', 'Free movie? FREE MOVIE.'], ['rafi:3', 'Mina, there are ushers with flashlights and no faces.'], ['mina:2', 'Free scary movie.']);
    },
    async reel(A) {
      await A.say(['reel', 'Shh, shh. Mr. Reel, projectionist. Every night I try to show one old film… and every night the reels are scattered.'],
        ['reel', 'Four reels: red, blue, green and gold. One is up on the gantry, one in a box seat, one in the stalls, and one in the storage room.'],
        ['dev:0', 'We\'ll find them. What\'s the movie about?'], ['reel', 'Platform 0. Ten years ago. At 1:11.']);
    },
    async reels(A) { await A.say(['reel', 'All four reels! Now someone needs to switch on the projector. It\'s old and stubborn.'], ['rafi:2', 'Old and stubborn is my specialty.']); },
    async projector(A) {
      const s = W.ents.find(e => e.type === 'socket');
      if (!s || s.count < 4) { A.ent && W.ents.filter(e => e.type === 'machine' && e.ch === 9).forEach(m => m.on = false); W.flags.ran_projector = 0; return A.say(['reel', 'The projector is empty. Bring me all four reels first!']); }
      W.flags.film = 1;
      await A.scene('cinema', 'The film crackles to life: Platform 0, ten years ago. 1:11. A conductor checks his watch and closes the doors. A girl in a yellow raincoat runs… too late.');
      await A.clue('film');
      await A.say(['sora:4', 'That\'s her. That\'s Lumi.'], ['reel', 'Wait. Let me pause it. Look at the conductor\'s hands.'],
        ['rafi:4', 'Grey gloves. Gold buttons. The same button we found on the roof!']);
      await A.clue('coat');
      await A.say(['reel', 'That conductor quit the very next day. Nobody knows where he went.'], ['dev:5', 'I think I know who he works for now.']);
    },
    async exit(A) { await A.say(['mina:5', 'Next stop: the library. If anyone wrote about that night, it\'s in the newspaper archive.']); await A.end(); },
  },
};

const L6 = {
  id: '3-2', title: 'Velmora Public Library', place: 'MUSEUM HILL', theme: 'library', dark: .5, w: 70, h: 36, start: [2, 33], clock: '12:20 AM', key: -3,
  clues: ['conductor', 'news'],
  recap: 'An old film showed Platform 0 ten years ago: a conductor in grey gloves closed the doors, and a girl in a yellow raincoat missed the train.',
  build(B) {
    B.floor(0, 70, 33); B.r(0, 0, 70, 2); B.r(0, 2, 1, 31); B.r(69, 2, 1, 31);
    B.r(1, 26, 68, 1); B.lad(60, 26, 33);
    B.r(26, 20, 18, 2); // low shelf tunnel on floor 1
    B.r(1, 19, 68, 1); B.lad(8, 19, 26); B.r(30, 19, 10, 1, '.');
    B.r(1, 12, 68, 1); B.lad(62, 12, 19);
  },
  ents: [
    { t: 'lamp', x: 12, y: 3, hang: 1, hh: 1, r: 70 }, { t: 'lamp', x: 40, y: 3, hang: 1, hh: 1, r: 70 }, { t: 'lamp', x: 30, y: 28, hang: 1, hh: 1, r: 70 }, { t: 'lamp', x: 50, y: 21, hang: 1, hh: 1, r: 70 }, { t: 'lamp', x: 20, y: 14, hang: 1, hh: 1, r: 70 },
    { t: 'deco', s: 'lib0', x: 14, y: 33 }, { t: 'deco', s: 'lib3', x: 22, y: 33 }, { t: 'deco', s: 'lib7', x: 48, y: 33 }, { t: 'deco', s: 'lib4', x: 52, y: 33 },
    { t: 'npc', s: 'quill', x: 5, y: 33, talk: 'quill' },
    { t: 'item', x: 9, y: 33, s: 'lib5', name: 'books', sh: 13 },
    { t: 'enemy', kind: 'shusher', x: 36, y: 33, dir: -1, turns: 5 },
    { t: 'hint', x: 12, ww: 14, y: 33, hh: 6, text: '<b>Shushers</b> are blind but hear every step. Hold <b>Shift</b> to sneak past. The pink ring shows how far they hear you.' },
    { t: 'phone', x: 57, y: 33 },
    { t: 'phone', x: 58, y: 26 },
    { t: 'crate', x: 40, y: 26, heavy: 1, look: 'lib0', lookH: 2 },
    { t: 'enemy', kind: 'shusher', x: 18, y: 26, dir: 1, turns: 6 },
    { t: 'hint', x: 44, ww: 12, y: 26, hh: 6, text: 'A heavy rolling bookshelf blocks the shelf tunnel. <b>Dev [3]</b> can push it. Pushing is noisy, so <b>sneak</b> while you push!' },
    { t: 'letter', i: 5, x: 3, y: 26 },
    { t: 'phone', x: 11, y: 19 },
    { t: 'sketch', x: 29, y: 19, len: 10 },
    { t: 'enemy', kind: 'shusher', x: 50, y: 19, dir: -1, turns: 4 },
    { t: 'clue', id: 'conductor', x: 45, y: 19 },
    { t: 'deco', s: 'lib1', x: 24, y: 19 }, { t: 'deco', s: 'lib6', x: 56, y: 19 },
    { t: 'phone', x: 59, y: 12 }, { t: 'nix', x: 54, y: 12, dir: -1 },
    { t: 'enemy', kind: 'shusher', x: 40, y: 12, dir: 1, turns: 3 },
    { t: 'deco', s: 'lib8', x: 26, y: 12 },
    { t: 'clue', id: 'news', x: 28, y: 12, erased: 1, run: 'news' },
    { t: 'exit', x: 4, y: 12, label: 'WINDOW', need: ['news', 'conductor'], needMsg: 'The newspaper archive is up here somewhere.', run: 'exit' },
  ],
  scripts: {
    async intro(A) { await A.say(['', 'The library at midnight. Even the dust is quiet. Tall grey shapes stand very still, listening.'], ['dev:3', '(whispering) I am going to sneak SO hard.']); },
    async quill(A) {
      await A.say(['quill', 'Shhhhh. Welcome to the library. Inside voice. Inside FEET.'],
        ['quill', 'Those are Shushers. They have no eyes, but they hear everything. If you sneak, they cannot hear you.'],
        ['sora:5', 'We need newspapers from ten years ago.'], ['quill', 'Top floor archive. But the headlines from that night are… blank. As if someone erased them.']);
    },
    async news(A) {
      await A.scene('library', 'Sora\'s glowing pencil traces the erased headline, line by line, while the others hold their breath behind the shelves.');
    },
    async exit(A) {
      await A.say(['sora:4', '"Lumi Valen never came home." Valen. My name.'], ['mina:3', 'Sora… do you have a sister?'],
        ['sora:3', 'No. I don\'t think so. But then why do I keep drawing her?']);
      await A.end();
    },
  },
};

// ============================================================
//  Night 4 — Going Home
// ============================================================
const L7 = {
  id: '4-1', title: 'Glasshouse Garden', place: 'BOTANICAL PARK', theme: 'garden', bg: 'greenhouse', bgDim: .3, dark: .25, w: 110, h: 22, start: [2, 19], clock: '11:00 PM', key: 2,
  clues: ['memory'],
  recap: 'The erased headline said: "Lumi Valen never came home." Sora doesn\'t remember a sister. Tonight they visit the glasshouse where flowers remember.',
  build(B) {
    B.floor(0, 110, 19);
    B.r(29, 13, 9, 1); // high planter shelf
    B.r(59, 2, 1, 13); // glass pillar over gate
    B.r(62, 19, 10, 3, '~'); // pond
  },
  ents: [
    { t: 'npc', s: 'fern', x: 6, talk: 'fern' }, { t: 'deco', s: 'gh2', x: 9 },
    { t: 'flower', x: 14, ch: 1 }, { t: 'machine', x: 17, ch: 1 },
    { t: 'hint', x: 12, ww: 8, text: 'Roof motors open the glass panels. Moonlight makes the memory flowers bloom. <b>Rafi [1]</b>!' },
    { t: 'deco', s: 'gh0', x: 24 },
    { t: 'machine', x: 34, y: 13, ch: 2 }, { t: 'letter', i: 6, x: 30, y: 13 },
    { t: 'flower', x: 40, ch: 2 },
    { t: 'hint', x: 26, ww: 6, text: 'The second roof motor is up on the high shelf. Get there with <b>Mina [2]</b>, then switch to <b>Rafi</b>.' },
    { t: 'phone', x: 45 },
    { t: 'crate', x: 49, heavy: 1, look: 'gh0', lookH: 18 },
    { t: 'plate', x: 55, ch: 4 }, { t: 'door', x: 59, ch: 4 },
    { t: 'hint', x: 47, ww: 8, text: 'A gate with a weight plate. Push the big potted plant onto it with <b>Dev [3]</b>.' },
    { t: 'sketch', x: 61, len: 10 },
    { t: 'phone', x: 73 }, { t: 'box', x: 74 },
    { t: 'machine', x: 76, ch: 3 }, { t: 'flower', x: 79, ch: 3 },
    { t: 'enemy', kind: 'watcher', x: 92, x1: 88, x2: 98, dir: -1, range: 130 },
    { t: 'item', x: 72, s: 'gh3', name: 'sprinkler', sh: 14 },
    { t: 'nix', x: 102 }, { t: 'deco', s: 'gh1', x: 99 },
    { t: 'exit', x: 106, label: 'PARK GATE', need: ['memory'], needMsg: 'The flowers haven\'t shown us anything yet.', run: 'exit' },
  ],
  scripts: {
    async intro(A) { await A.say(['', 'Night 4. The glasshouse garden. The roof is closed and the moon can\'t get in.'], ['sora:5', 'Something here feels… familiar. Like a dream I forgot.']); },
    async fern(A) {
      await A.say(['fern', 'Mmh? Oh. Hi. I\'m Fern. I water plants. Very slowly. Sorry, I\'m sleepy.'],
        ['fern', 'Those gold buds are memory flowers. When moonlight touches them, they show what the garden remembers.'],
        ['fern', 'The roof panels have three old motors. One by the door, one up on the high shelf, and one past the pond.'],
        ['dev:0', 'Three motors, three flowers. Rafi, you\'re up.'], ['rafi:2', 'Finally, a ghost problem I can solve with a screwdriver.']);
    },
    async bloom(A) {
      await A.scene('flowers', 'Moonlight pours through the open roof. In the golden glow a memory floats: two sisters under one umbrella. The little one has silver-lavender hair.');
      await A.clue('memory');
      await A.say(['sora:4', 'That\'s… me. When I was little. And the girl holding the umbrella is…'], ['lumi', 'Hi, Sora.'], ['sora:3', 'Lumi.']);
    },
    async exit(A) { await A.say(['mina:3', 'Where are we going?'], ['sora:5', 'Home. Apartment Block 7. I need to ask my mom something.']); await A.end(); },
  },
};

const L8 = {
  id: '4-2', title: 'Apartment Block 7', place: 'VALEN STREET', theme: 'apartment', dark: .55, w: 60, h: 40, start: [3, 37], clock: '12:00 AM', key: -5,
  clues: ['plate', 'raincoat'],
  recap: 'The memory flowers showed two sisters under one umbrella: little Sora and Lumi. Sora went home to Apartment Block 7 for answers.',
  build(B) {
    B.floor(0, 60, 37); B.r(0, 0, 60, 2); B.r(0, 2, 1, 35); B.r(59, 2, 1, 35);
    B.r(1, 30, 58, 1); B.lad(4, 30, 37);
    B.r(1, 23, 58, 1); B.lad(55, 23, 30);
    B.r(1, 16, 58, 1); B.lad(4, 16, 23); B.r(40, 10, 1, 6, 'X');
    B.r(1, 9, 58, 1); B.lad(55, 9, 16); B.r(30, 2, 1, 3);
  },
  ents: [
    { t: 'lamp', x: 10, y: 3, hang: 1, hh: 1, r: 60 }, { t: 'lamp', x: 30, y: 17, hang: 1, hh: 1, r: 60 },
    { t: 'sign', x: 8, text: 'BLOCK 7', lift: 70, y: 37, c: '#ff4f9a' },
    { t: 'lamp', x: 20, y: 32, hh: 1, hang: 1, r: 70, flicker: 1 }, { t: 'lamp', x: 40, y: 32, hh: 1, hang: 1, r: 70 },
    { t: 'enemy', kind: 'listener', x: 24, x1: 14, x2: 36, y: 37 },
    { t: 'item', x: 9, y: 37, s: 'post2', name: 'parcel', sh: 12 },
    { t: 'hint', x: 1, ww: 8, y: 37, hh: 6, text: 'Climb the stairwell ladders with <b>W</b>. Stay quiet: neighbours are asleep… and so are the Listeners. Mostly.' },
    { t: 'phone', x: 7, y: 30 },
    { t: 'lamp', x: 25, y: 25, hh: 1, hang: 1, r: 70, flicker: 1 }, { t: 'lamp', x: 40, y: 18, hh: 1, hang: 1, r: 70 },
    { t: 'enemy', kind: 'listener', x: 34, x1: 22, x2: 46, y: 30, dir: -1 }, { t: 'box', x: 13, y: 30 },
    { t: 'letter', i: 7, x: 50, y: 30 },
    { t: 'phone', x: 52, y: 23 },
    { t: 'trig', x: 44, y: 23, hh: 6, run: 'mom' },
    { t: 'deco', s: 'lib7', x: 36, y: 23 }, { t: 'deco', s: 'pot', x: 24, y: 23, anim: 6 },
    { t: 'clue', id: 'plate', x: 28, y: 23 },
    { t: 'phone', x: 7, y: 16 },
    { t: 'enemy', kind: 'shusher', x: 24, y: 16, dir: -1, turns: 5 },
    { t: 'hint', x: 34, ww: 6, y: 16, hh: 6, text: 'A cracked wall. <b>Dev [3]</b> can smash it, but the Shusher will come running. Sneak away fast!' },
    { t: 'nix', x: 46, y: 16 },
    { t: 'machine', x: 32, y: 9, ch: 1 }, { t: 'door', x: 30, y: 9, ch: 1 },
    { t: 'hint', x: 31, ww: 6, y: 9, hh: 6, text: 'A locked room with an electric lock. <b>Rafi [1]</b>?' },
    { t: 'trig', x: 22, y: 9, hh: 7, run: 'room' },
    { t: 'clue', id: 'raincoat', x: 18, y: 9 },
    { t: 'exit', x: 4, y: 9, label: 'TO THE ROOF', need: ['plate', 'raincoat'], needMsg: 'Not yet. There\'s something in this room.', run: 'exit' },
  ],
  scripts: {
    async intro(A) { await A.say(['sora:5', 'This is my building. I\'ve lived here my whole life. So why does the top floor feel like a stranger\'s house?']); },
    async mom(A) {
      await A.say(['valen', 'Sora? It\'s past midnight! And you brought… friends? Hello, friends.'],
        ['dev:0', 'Good evening, Mrs. Valen. Lovely apartment.'],
        ['valen', 'I was just setting the table for tomorrow. One, two, three… four plates. Again. I always set four. I don\'t know why.'],
        ['sora:3', 'Mom… is there a room upstairs we never open?'], ['valen', '…The one with the lock? I don\'t remember where the key went. I just never go in.']);
    },
    async room(A) {
      await A.scene('room', 'A small bedroom kept exactly the same for ten years. A yellow raincoat on the bed. Crayon drawings of a train and two sisters. Mom stands frozen in the doorway.');
      await A.say(['valen', '…Lumi. Her name was Lumi. How could I forget my own daughter?'], ['sora:3', 'How could I forget my own sister?']);
    },
    async exit(A) { await A.say(['mina:3', 'Sora, you okay?'], ['sora:1', 'No. Yes. I have a big sister. And she\'s waiting for us somewhere.'], ['rafi:5', 'The black cat went toward the harbor. The pier funfair.']); await A.end(); },
  },
};

const L9 = {
  id: '4-3', title: 'Pier Funfair', place: 'OLD HARBOR', theme: 'pier', bg: 'carnival', bgDim: .2, dark: .3, w: 130, h: 22, start: [2, 15], clock: '12:40 AM', key: 0,
  clues: ['tag'],
  recap: 'Sora remembered: Lumi is her big sister, lost at Platform 0 ten years ago. Nix the cat led the friends to the closed funfair on the pier.',
  build(B) {
    B.r(0, 19, 130, 3, '~');
    B.r(0, 15, 24, 1); B.r(27, 15, 20, 1); B.r(57, 15, 22, 1); B.r(83, 15, 47, 1);
    for (const x of [3, 10, 18, 30, 38, 44, 60, 68, 76, 86, 96, 106, 116, 126]) B.r(x, 16, 1, 3);
  },
  ents: [
    { t: 'npc', s: 'wobble', x: 7, y: 15, talk: 'wobble' }, { t: 'lamp', x: 12, y: 15, hh: 4, c: '#ff4f9a' },
    { t: 'hint', x: 20, ww: 4, y: 15, text: 'Don\'t fall in the sea! A short gap: just jump.' },
    { t: 'phone', x: 28, y: 15 }, { t: 'letter', i: 8, x: 34, y: 15 }, { t: 'deco', s: 'fun5', x: 38, y: 15 },
    { t: 'sketch', x: 46, y: 15, len: 10 },
    { t: 'enemy', kind: 'jelly', x: 50, x1: 47, x2: 55, y: 9, dir: 1 },
    { t: 'hint', x: 42, ww: 5, y: 15, text: '<b>Lantern Jellies</b> look straight down. Wait until the light moves away, then cross.' },
    { t: 'phone', x: 58, y: 15 },
    { t: 'enemy', kind: 'listener', x: 66, x1: 63, x2: 71, y: 15, dir: -1 }, { t: 'box', x: 60, y: 15 },
    { t: 'deco', s: 'fun2', x: 69, y: 15 }, { t: 'deco', s: 'fun4', x: 64, y: 15 },
    { t: 'crate', x: 74, y: 15, look: 'fun8', lookH: 4 },
    { t: 'hint', x: 72, ww: 7, y: 15, text: 'Barrels float! Push one into the water to make a stepping stone.' },
    { t: 'phone', x: 85, y: 15 },
    { t: 'nix', x: 91, y: 15, dir: 1 }, { t: 'clue', id: 'tag', x: 95, y: 15 },
    { t: 'wheel', x: 110, y: 15, rad: 80, ch: 1 },
    { t: 'machine', x: 101, y: 15, ch: 1, run: 'ferris' },
    { t: 'lamp', x: 120, y: 15, hh: 4, c: '#2ad1c9' },
  ],
  scripts: {
    async intro(A) { await A.say(['', 'The pier funfair. Closed for years, but the sea still sings under the boards.'], ['dev:0', 'If there is cotton candy, I will find it.']); },
    async wobble(A) {
      await A.say(['wobble', 'Ahoy! Captain Wobble, keeper of the rides! I\'ve got a key for every one of them. Hundreds of keys! Wobbly ones.'],
        ['mina:0', 'Captain, have you seen a black cat with one green eye?'],
        ['wobble', 'Old Nix? Lives under the ferris wheel. Ten years now. Funny… never gets any older. Neither do I, I tell people!'],
        ['wobble', 'The wheel\'s motor is broken. Fix it, and you\'ll see the whole city from the top.']);
    },
    async ferris(A) {
      if (!A.has('tag')) { W.ents.filter(e => e.type === 'machine').forEach(m => m.on = false); W.flags.ran_ferris = 0; return A.say(['mina:5', 'Wait. Nix was looking at something shiny near the wheel. Let\'s check that first.']); }
      await A.wait(1.2);
      await A.scene('ferris', 'At the top of the ferris wheel, all of Velmora glows below. Lumi floats outside the cabin, smiling. Nix purrs in her arms like he\'s finally home.');
      await A.say(['lumi', 'You found Nix\'s tag. I got him the week before… before the train.'], ['sora:1', 'He waited for you. Ten years.'],
        ['lumi', 'Tomorrow night is the last one. The Foreman wants to Skip forever. Meet me at the Terminal, before 1:11.'], ['dev:5', 'We\'ll be there. All of us.']);
      await A.end();
    },
  },
};

// ============================================================
//  Night 5 — Hold the Doors
// ============================================================
const L10 = {
  id: '5-1', title: 'Canal Undercity', place: 'BENEATH VELMORA', theme: 'canal', bg: 'sewer', bgDim: .3, dark: .5, w: 120, h: 24, start: [2, 17], clock: '11:00 PM', key: -2, current: 28,
  clues: ['watch', 'chalk2'],
  recap: 'Nix was Lumi\'s kitten, stuck in the Skip for ten years. Lumi asked the friends to meet her at the Terminal before 1:11 on the very last night.',
  build(B) {
    B.r(0, 0, 120, 2); B.r(0, 19, 120, 5, '~');
    B.r(0, 17, 21, 2); B.r(25, 17, 20, 2); B.r(55, 17, 26, 2); B.r(86, 17, 34, 2);
    B.r(40, 2, 1, 11);
    B.r(0, 2, 1, 15);
  },
  ents: [
    { t: 'lumi', x: 8, y: 17 },
    { t: 'lamp', x: 6, y: 17, hh: 4, c: '#2ad1c9' }, { t: 'chalk', x: 14, y: 17, lift: 50, arrow: 1 },
    { t: 'crate', x: 16, y: 17, look: 'can4', lookH: 4 },
    { t: 'hint', x: 12, ww: 9, y: 17, text: 'The water flows right. Push the barrel in: it will float across and make a stepping stone.' },
    { t: 'phone', x: 27, y: 17 },
    { t: 'machine', x: 31, y: 17, ch: 1 }, { t: 'deco', s: 'can1', x: 33, y: 17 }, { t: 'door', x: 40, y: 17, ch: 1 },
    { t: 'letter', i: 9, x: 36, y: 17 }, { t: 'chalk', x: 37, y: 17, lift: 50, arrow: 1 },
    { t: 'sketch', x: 44, y: 17, len: 10 },
    { t: 'enemy', kind: 'jelly', x: 49, x1: 45, x2: 54, y: 9 },
    { t: 'phone', x: 56, y: 17 },
    { t: 'enemy', kind: 'listener', x: 68, x1: 64, x2: 76, y: 17 }, { t: 'box', x: 60, y: 17 },
    { t: 'item', x: 57, y: 17, s: 'can5', name: 'pipe', sh: 12 },
    { t: 'clue', id: 'watch', x: 73, y: 17 }, { t: 'chalk', x: 66, y: 17, lift: 46 },
    { t: 'crate', x: 78, y: 17, heavy: 1, look: 'can4', lookH: 6 },
    { t: 'hint', x: 76, ww: 5, y: 17, text: 'Only <b>Dev [3]</b> can push this big barrel into the canal.' },
    { t: 'phone', x: 88, y: 17 },
    { t: 'chalk', x: 92, y: 17, lift: 40 }, { t: 'chalk', x: 96, y: 17, lift: 64 }, { t: 'chalk', x: 99, y: 17, lift: 30 }, { t: 'chalk', x: 104, y: 17, lift: 52, arrow: 1 },
    { t: 'clue', id: 'chalk2', x: 98, y: 17 }, { t: 'nix', x: 108, y: 17 },
    { t: 'exit', x: 116, y: 17, label: 'THE TERMINAL', need: ['watch', 'chalk2'], needMsg: 'Lumi said the chalk trail leads the way. Let\'s read it first.', run: 'exit' },
  ],
  scripts: {
    async intro(A) {
      await A.lumi('show', 8);
      await A.say(['lumi', 'The secret way to the Terminal is under the city. Follow the chalk trains. They\'ve always led to the platform.'],
        ['mina:2', 'Last night. Last chance. Chat, we are going IN.'], ['rafi:3', 'Underground. With water. And jellyfish. Great. Love it.']);
      await A.lumi('hide');
    },
    async exit(A) {
      await A.say(['sora:5', 'Hundreds of chalk trains. Some are ten years old. Someone has been drawing a path back to Platform 0 every single night.'],
        ['dev:5', 'Someone who wanted to be found.']);
      await A.end();
    },
  },
};

const L11 = {
  id: '5-2', title: 'The Terminal', place: 'THE GHOST LINE', theme: 'terminal', bg: 'sunset', bgDim: .45, bgy: .2, dark: .2, w: 100, h: 22, start: [2, 17], clock: '12:50 AM', key: 3,
  clues: ['photo'],
  recap: 'The chalk trail led under the city to the Terminal, where the Ghost Line waits. Lumi is there. So is the Foreman.',
  build(B) {
    B.floor(0, 62, 17); B.floor(62, 100, 21); B.r(62, 21, 38, 1, '^');
    B.r(72, 17, 28, 1); // track bed for the train
  },
  ents: [
    { t: 'sign', x: 4, text: 'THE TERMINAL', lift: 110, size: 2, c: '#ffd86b' },
    { t: 'lamp', x: 6, y: 17, hh: 5 }, { t: 'lamp', x: 30, y: 17, hh: 5 }, { t: 'lamp', x: 52, y: 17, hh: 5, c: '#ff4f9a' },
    { t: 'letter', i: 10, x: 9, y: 17 },
    { t: 'machine', x: 13, y: 17, ch: 1, run: 'clock' }, { t: 'sign', x: 11, text: 'SKIP CLOCK', lift: 60, y: 17, c: '#ff4f9a', flicker: 1 },
    { t: 'crate', x: 18, y: 17, heavy: 1, look: 'post0', lookH: 4 },
    { t: 'item', x: 26, y: 17, s: 'inv1', name: 'noodles', sh: 12 },
    { t: 'phone', x: 24, y: 17 }, { t: 'box', x: 33, y: 17 },
    { t: 'plate', x: 29, y: 17, ch: 2 }, { t: 'sign', x: 27, text: 'DOOR HOLD', lift: 50, y: 17, c: '#2ad1c9' },
    { t: 'enemy', kind: 'foreman', x: 48, x1: 40, x2: 56, y: 17, dir: -1, range: 140 },
    { t: 'sketch', x: 61, y: 17, len: 10 },
    { t: 'train', x: 72, y: 17, ww: 28 },
    { t: 'lumi', x: 84, y: 12, show: 1 },
    { t: 'hint', x: 14, ww: 18, y: 17, text: 'Hold the doors: push the heavy cart onto the DOOR HOLD plate (<b>Dev</b>). Stop the Skip clock (<b>Rafi</b>). Then sneak past the Foreman to Lumi on the train roof!' },
    { t: 'trig', x: 80, y: 12, hh: 6, ww: 8, run: 'finale' },
  ],
  scripts: {
    async intro(A) {
      await A.say(['', 'The Terminal. The Ghost Line waits at the platform, glowing gold. Lumi stands on its roof.'],
        ['lumi', 'You came! At 1:11 the doors close and the night starts over. Forever, this time.'],
        ['foreman', '…'], ['mina:4', 'Is that… the Foreman? He\'s so TALL.'],
        ['lumi', 'Stop the Skip clock. Hold the doors open. Then come up here to me. Please hurry!'],
        ['dev:2', 'Last Train Club. Let\'s go.']);
    },
    async clock(A) { await A.say(['rafi:2', 'Skip clock: frozen at 12:59! It won\'t tick to 1:11 while I hold the power on.']); A.clock('12:59 AM'); },
    async finale(A) {
      if (!GAME.chanOn(1) || !GAME.chanOn(2)) {
        const t = W.ents.find(e => e.type === 'trig' && e.run === 'finale'); if (t) { t.done = false; t.cool = 4; }
        return A.say(['lumi', !GAME.chanOn(1) ? 'The Skip clock is still running! Rafi has to stop it, down by the sign.' : 'The doors are closing! Push the heavy cart onto the plate by the train.']);
      }
      W.flags.doorsHeld = 1;
      await A.say(['lumi', 'You did it! The doors are open, and the clock is stuck!'],
        ['foreman', 'Stop. You don\'t understand. If the doors close at 1:11, I can try again. I can make it right this time.'],
        ['sora:2', 'You\'re the conductor. From ten years ago.'],
        ['foreman', 'I checked my watch. I closed the doors. I heard her knocking… too late. So I made the Skip. One more night, one more try. Every night.'],
        ['foreman', 'But every loop erased a little more of the city. Of her mother. Of her sister.'],
        ['rafi:5', 'And the chalk trains? The gold button on the roof?'],
        ['foreman', '…I drew them. Every night. Part of me hoped someone would follow them and stop me.'],
        ['lumi', 'Mister Conductor. I wasn\'t angry. I was just scared and lost. But I\'m not lost anymore.'],
        ['lumi', 'My sister came to get me. With her friends. I don\'t need the night to start over.'],
        ['foreman', '…Then let the morning come.']);
      await A.clue('photo');
      await A.say(['', 'The Foreman takes off his cap. For the first time in ten years, he has a face: tired, kind, and crying.'],
        ['', 'The Skip clock ticks… 1:00. 1:05. 1:10. 1:11. And for the first time, the city does not forget.']);
      await A.end();
    },
  },
};

// ============================================================
//  Nights
// ============================================================
const NIGHTS = [
  {
    title: 'The Last Train', sub: 'Four friends miss the last train. The night is about to repeat.', chapters: [L1, L2],
    cliff: 'At 1:11 the city skipped. Everyone forgot… except four friends. And on Sora\'s phone: a photo of a girl in a yellow raincoat she doesn\'t remember taking.',
    async end(A) { await A.say(['', '1:10 AM. The night bus rolls through empty streets. Then every clock in Velmora shows the same time.'], ['mina:4', 'Guys. My phone says 1:11. So does EVERY clock.'], ['rafi:3', 'Lumi said the city "skips". What does that even mean?!']); },
    deduce: [{
      q: 'What happened at Platform 0 ten years ago?', clues: ['ticket', 'button', 'route'], opts: [
        { t: 'A girl in a yellow raincoat missed the last train at 1:11', ok: 1, r: [['sora:5', 'And somebody erased her stop from the map. Like they erased her.']] },
        { t: 'Rafi broke the departure board', r: [['rafi:3', 'I touched it ONE time!'], ['mina:0', 'It was smoking, Rafi.']] },
        { t: 'The trains are run by extremely polite ghosts', r: [['dev:0', 'I mean… not wrong? But not the point.']] }]
    }],
  },
  {
    title: 'Lost Things', sub: 'Chalk trains on the rooftops. A post office full of secrets.', chapters: [L3, L4],
    cliff: 'Somebody wrote to Sora every night for ten years. Somebody in grey gloves draws chalk trains. And at 1:11, the city skipped again.',
    async end(A) { await A.scene('chalk', 'In an empty alley a tall faceless figure in a grey coat kneels and draws a small glowing chalk train… with a grey-gloved hand.'); await A.say(['mina:4', '(whisper) It\'s HIM. The boss of the faceless guys.'], ['dev:3', '(whisper) Why is the scary boss drawing… cute trains?']); },
    deduce: [{
      q: 'Who wrote 3,650 letters to Sora?', clues: ['letters', 'postmark', 'button'], opts: [
        { t: 'The ghost girl in the yellow raincoat', ok: 1, r: [['sora:3', 'Lumi. She wrote to me every night. Why can\'t I remember her?']] },
        { t: 'Postman Penny, secretly', r: [['penny', 'Me?! I can\'t even write birthday cards on time!']] },
        { t: 'Sora wrote them to herself', r: [['sora:1', '…I think I\'d remember writing three thousand letters. Probably.']] }]
    }],
  },
  {
    title: 'Pictures and Shadows', sub: 'An old film. An erased headline. A face nobody remembers.', chapters: [L5, L6],
    cliff: '"Lumi Valen never came home." At 1:11 the city skipped, but Sora kept saying the name, over and over, so she wouldn\'t forget.',
    deduce: [{
      id: 'foreman', q: 'Who is the Foreman, boss of the Quiet Company?', clues: ['film', 'coat', 'conductor'], opts: [
        { t: 'DJ Static', pol: 0, r: [['mina:5', 'DJ Static just glitches a lot. That\'s a style, not a crime.']] },
        { t: 'Officer Pell', pol: 1, r: [['pell', 'Zzz… I\'m not the Foreman! I\'m not even the morning-man.']] },
        { t: 'Mr. Haru', pol: 2, r: [['dev:0', 'Mr. Haru sells phone chargers from a van. He wears a cap, not a conductor\'s coat.']] },
        { t: 'Old Tik', pol: 3, r: [['rafi:3', 'Old Tik fixes clocks. He\'d never break time on purpose. Right? RIGHT?']] },
        { t: 'The night conductor from ten years ago', pol: 4, ok: 1, r: [['sora:5', 'Grey gloves, gold buttons. He closed the doors on Lumi… and he never let that night end.']] }]
    }],
  },
  {
    title: 'Going Home', sub: 'Flowers that remember. A locked room. A cat that never grows old.', chapters: [L7, L8, L9],
    cliff: 'Sora remembers her sister now. Tomorrow is the last night. The Foreman wants to Skip forever. Lumi is waiting at the Terminal.',
    deduce: [{
      id: 'lumi', q: 'Who is Lumi?', clues: ['news', 'memory', 'raincoat'], opts: [
        { t: 'Sora\'s older sister', ok: 1, r: [['sora:1', 'My big sister. The Skip took her from my memory, but my hands kept drawing her.']] },
        { t: 'Sora\'s imaginary friend', r: [['lumi', 'Imaginary?! I wrote her three thousand six hundred and fifty letters!']] },
        { t: 'A famous pop-star ghost', r: [['mina:2', 'Okay that would be AMAZING for my stream, but no.']] }]
    }, {
      id: 'nix', q: 'Whose cat is Nix?', clues: ['tag', 'memory', 'plate'], opts: [
        { t: 'Lumi\'s kitten', ok: 1, r: [['dev:1', 'Stuck in the Skip with her. Not a day older. Good boy, Nix.']] },
        { t: 'Nobody\'s. Nix is a free spirit', r: [['nix', 'Mrrp.'], ['rafi:5', 'That sounded like a "no".']] },
        { t: 'Dev\'s. He feeds him noodles', r: [['dev:3', 'Feeding is not owning! …Okay, maybe it\'s a little bit owning.']] }]
    }],
  },
  {
    title: 'Hold the Doors', sub: 'The last night. The Terminal. Before 1:11.', chapters: [L10, L11], noSkip: true,
    cliff: 'At 1:11 the doors stayed open. The city did not skip. And for the first time in ten years, the sun came up over Velmora.',
    deduce: [{
      id: 'chalk', q: 'Who has been drawing the chalk trains?', clues: ['chalk', 'glove', 'chalk2'], opts: [
        { t: 'The Foreman himself', ok: 1, r: [['sora:5', 'He made the Skip… and he drew the way out. He wanted someone to stop him.']] },
        { t: 'Lumi', r: [['lumi', 'I\'m a ghost! I can\'t even hold chalk! I tried. It went right through.']] },
        { t: 'Nix, with tiny paws', r: [['nix', 'Mrrp?'], ['mina:0', 'Adorable. Impossible. Next.']] }]
    }, {
      id: 'chairs', q: 'Why are there five chairs in the hideout?', clues: ['photo', 'memory', 'watch'], opts: [
        { t: 'It was Lumi\'s club. She saved room for friends', ok: 1, r: [['lumi', 'The Last Train Club. Two members, five chairs. I always knew more would come.']] },
        { t: 'Dev needs two chairs', r: [['dev:2', 'ONE time I needed two chairs!']] },
        { t: 'The train car came with five chairs', r: [['rafi:5', 'Then why are they all different? One is a beanbag. One is a bucket.']] }]
    }],
  },
];

// ============================================================
//  Ending
// ============================================================
async function ENDING(A) {
  await A.scene('sunrise', 'Morning. The train-car hideout. Four friends eat noodles on four mismatched chairs. On the fifth chair: a small yellow raincoat, folded neatly.');
  await A.say(['mina:0', 'Chat, we did it. Five nights. Zero sleep. One ghost sister. Ten out of ten.'],
    ['rafi:0', 'And the city remembers us now. Nana Rook waved this morning! She said "same time tonight, kids?"'],
    ['dev:0', 'I left a bowl of noodles on the fifth chair. For luck.'],
    ['sora:1', 'Lumi said she\'d visit. Every night. At 1:11. Just to say hi.']);
  if (!GAME.S.letters.includes(11)) await A.letter(11);
  await A.scene('photo', 'Sora pins an old photo to the wall: two sisters, ten years ago. Next to it, a new one: five friends and a black cat. The Last Train Club.');
  await UI.dialog([['', `THE END. Clues found: ${GAME.S.clues.length}/${Object.keys(CLUES).length} · Lumi's letters: ${GAME.S.letters.length}/${LETTERS.length} · Nix sightings: ${Object.keys(GAME.S.nix).length} · Times erased: ${GAME.S.erased}`],
  ['', 'Last Train Club: Five Nights of 1:11. Thanks for playing!']]);
}

// The final night ends at dawn instead of skipping.
(() => {
  const orig = UI.skip.bind(UI);
  UI.skip = async () => { if (NIGHTS[GAME.S.ni] && NIGHTS[GAME.S.ni].noSkip) { GAME.S.clock = '6:02 AM'; return UI.stamp('DAWN'); } return orig(); };
})();
