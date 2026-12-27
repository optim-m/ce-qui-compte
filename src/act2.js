/* Acte II — Prête-moi ta plume. Derrière la barrière : le troupeau, la laine, les rêves, les veilleurs. */
const THREADS = {
  S: { nom: 'Souvenir', eff: 'pensées', col: '#3f6f8f' },
  D: { nom: 'Désir', eff: 'naissances', col: '#c2577a' },
  P: { nom: 'Peur', eff: 'horizon', col: '#a8321f' },
  A: { nom: 'Absurde', eff: 'laine', col: '#c9971c' },
  V: { nom: 'Silence', eff: 'sommeil', col: '#8d8f86' },
};
const TORD = 'SDPAV';
const DREAMS = {
  SSS: ['La maison d’avant', 'Vous rentrez chez vous. Tout est à sa place, sauf que la maison a été vendue en 1994.'],
  SSD: ['Le premier été', 'Une plage, et quelqu’un dont vous avez oublié le prénom. Dans le rêve, vous le savez.'],
  SSP: ['L’année manquante', 'Vous avez quarante ans. On vous rappelle qu’il vous manque une année de collège.'],
  SSA: ['Le chien parle', 'Le chien de votre enfance vous explique, très calmement, pourquoi il n’est jamais revenu.'],
  SSV: ['La chaise', 'Votre grand-père est assis. Il ne dit rien. C’est exactement ce qu’il disait.'],
  SDD: ['Le pain d’un autre', 'Une cuisine, le matin. Quelqu’un a déjà tout préparé. Il n’y a plus qu’à s’asseoir.'],
  SDP: ['Le quai', 'Vous courez. Tous ceux que vous avez aimés sont dans le train, et regardent de l’autre côté.'],
  SDA: ['Le mariage', 'Vous épousez votre prof de maths. Tout le monde trouve ça normal. Vous aussi.'],
  SDV: ['La balançoire', 'Quelqu’un vous pousse. Vous ne vous retournez pas, pour que ça dure.'],
  SPP: ['La cave', 'L’ampoule grille toujours à la même marche. La septième.'],
  SPA: ['L’examen', 'Vous repassez le bac, en slip. L’épreuve est en hongrois. Vous êtes hongrois.'],
  SPV: ['Le couloir', 'Le couloir de l’appartement a une porte de plus que dans vos souvenirs.'],
  SAA: ['Tante Odile', 'Tante Odile sert le rôti. Le rôti, c’est elle. Elle demande si c’est assez cuit.'],
  SAV: ['Le grenier', 'Dans un carton, une photo de vous en train d’ouvrir ce carton.'],
  SVV: ['La neige', 'Il a neigé toute la nuit, l’année de vos six ans. Aucun pas encore.'],
  DDD: ['La pêche', 'Vous mordez dans une pêche. Rien d’autre. C’est le meilleur rêve de l’année.'],
  DDP: ['Le balcon', 'On vous attend au balcon d’en face. L’immeuble d’en face a été démoli.'],
  DDA: ['Le buffet', 'À volonté. Les plats applaudissent quand vous vous servez.'],
  DDV: ['La sieste', 'Vous rêvez que vous dormez. Vous dormez très bien.'],
  DPP: ['La falaise', 'Vous tombez. À mi-chemin, vous comprenez que c’est ce que vous vouliez.'],
  DPA: ['Le discours', 'On vous remet un prix. Dans votre poche, le discours est une liste de courses. La salle pleure.'],
  DPV: ['La piscine, la nuit', 'L’eau est tiède et noire. Quelqu’un nage dessous, à votre rythme.'],
  DAA: ['Vol plané', 'Vous volez, en brasse, à hauteur de genoux. Les passants s’écartent poliment.'],
  DAV: ['L’ascenseur', 'Il monte. Il ne s’arrête pas. La musique est vraiment bien.'],
  DVV: ['La mer', 'Rien que la mer. Elle respire à votre place.'],
  PPP: ['Sous le lit', 'C’est toujours là. Ça a grandi en même temps que vous.'],
  PPA: ['Les dents', 'Vos dents tombent une à une. Vous les recomptez. Il en manque une.'],
  PPV: ['À l’étage', 'Quelqu’un marche à l’étage. Vous habitez de plain-pied.'],
  PAA: ['Le clown comptable', 'Il ne fait pas peur. Il a seulement vos trois dernières déclarations.'],
  PAV: ['Le téléphone', 'Il sonne. Vous décrochez. C’est vous, et vous n’avez pas le temps.'],
  PVV: ['Le fond du lac', 'Vous respirez sous l’eau. C’est justement ce qui vous inquiète.'],
  AAA: ['La réunion', 'Un poulpe préside. L’ordre du jour est un poulpe. Vous votez contre.'],
  AAV: ['Le musée des chaises', 'Toutes sont vides. Le gardien vous demande de ne pas les réveiller.'],
  AVV: ['Le mot', 'Vous trouvez le mot qui explique tout. Au réveil, il vous reste : « tabouret ».'],
  VVV: ['Rien', 'Rien. Sept heures de rien. Une permission.'],
};
const WORLD = 8200000000;

const WATCH = [
  { id: 'boulanger', H: 8e6, nom: 'Le boulanger', ou: 'Rue des Écluses, 3 h 10', type: 'mm', sol: 'SDD',
    txt: 'Il pétrit. Il connaît ces gestes depuis son père. Il n’a pas peur de la nuit, il n’y voit rien de drôle, et le silence, il en a plein le fournil. Ce qu’il voudrait, ce qu’il voudrait vraiment, c’est manger une fois du pain fait par quelqu’un d’autre.',
    fin: 'Le boulanger s’est assis sur un sac de farine. Demain, il n’y aura pas de pain. Personne ne s’en plaindra.' },
  { id: 'infirmiere', elle: 1, H: 32e6, nom: 'L’infirmière de nuit', ou: 'Service de médecine, onze lits', type: 'cond', dur: 25,
    txt: '« Tout l’étage dort. C’est bien ce qui m’inquiète. » Elle passe de lit en lit. Au premier cauchemar, elle reste debout.',
    aide: 'Elle surveille ce que rêvent les autres.',
    cond: a => a.prog.length >= 1 && !a.prog.some(k => k.includes('P')),
    fin: 'Onze lits, onze respirations. Elle a pris le douzième.' },
  { id: 'dev', H: 130e6, nom: 'Le développeur', ou: 'Open space, dernière lampe', type: 'cond', dur: 20,
    txt: '« Une erreur d’un quelque part. Je la trouve et je me couche. » Il ne s’endort que devant ce qu’il a déjà vu mille fois.',
    aide: 'Au moins deux métiers. Et aucune surprise.',
    cond: a => a.prog.length >= 2 && a.prog.every(k => k === a.prog[0]),
    fin: 'Il s’est endormi sur son clavier. Le fichier contient maintenant quarante mille fois la lettre m.' },
  { id: 'loup', H: 420e6, nom: 'Le loup', ou: 'À la lisière', type: 'cond', dur: 30,
    txt: '« Moi aussi, je compte les moutons. Pas pour dormir. » Il ne dort que d’un œil. L’autre regarde vos chiens.',
    aide: 'Tant qu’on le garde, il monte la garde.',
    cond: a => a.posts.g === 0,
    fin: 'Le loup a mangé, puis il a posé la tête sur un mouton. Ils dorment. Les autres ne se retournent plus. Ils sautent moins haut.' },
  { id: 'phare', H: 1100e6, nom: 'Le gardien de phare', ou: 'Seul depuis onze ans', type: 'mm', sol: 'VVV',
    txt: 'Des histoires, il en entend toutes les nuits à la radio. Des naufrages, des mariages, des recettes. Il a coupé la radio. Il a coupé la lampe. Il reste la mer, et il trouve qu’elle parle beaucoup.',
    fin: 'Le phare ne tourne plus. Les bateaux non plus.' },
  { id: 'critique', H: 2500e6, nom: 'Le critique', ou: 'Dernier rang, côté couloir', type: 'cond', dur: 0,
    txt: '« Déjà vu. » Il a tout vu. Il a dormi à tout. Il ne ferme l’œil que devant une première.',
    aide: 'Un rêve que personne n’a encore tissé. Ou bien une salle vide.',
    cond: a => a.newSince || (a.prog.length === 0 && a.emptyT > 20),
    fin: 'Il dort. Sa critique tient en une ligne : « Enfin. »' },
  { id: 'astronaute', elle: 1, H: 4700e6, nom: 'L’astronaute', ou: 'Quatre cents kilomètres au-dessus', type: 'mm', sol: 'SPV', lag: 1,
    txt: '« Seize couchers de soleil par jour. Aucun ne marche. » En bas, les lumières s’éteignent une à une. Elle connaissait le nom de toutes ces villes. Plus personne ne répond à la radio. Le signal met du temps : elle répond toujours au rêve d’avant.',
    fin: 'Elle dérive, ceinture attachée. Dix-septième coucher de soleil. Celui-là a marché.' },
  { id: 'horloger', H: 8000e6, nom: 'L’Horloger', ou: 'Une lampe, une loupe', type: 'non', aide: 'Il refusera. Proposez quand même, par politesse.',
    txt: '« Merci, non. Je tiens quelque chose. »',
    rep: ['« C’est gentil. Mais si je ferme les yeux, je la lâche. »', '« Ça ne se pose pas. J’ai essayé. »', '« Passez. Je ne gêne personne. J’éteindrai derrière vous. »'],
    fin: 'On passe sans lui. Sa lampe reste allumée. Il dit qu’il éteindra.' },
];

const A2 = {
  POSTS: {
    r: { nom: 'Rassembler', dit: 'naissances' },
    a: { nom: 'Arpenter', dit: 'horizon' },
    t: { nom: 'Tondre', dit: 'laine' },
    g: { nom: 'Garder', dit: 'contre le loup' },
  },
  init() {
    const S = G.S, L = S.legacy || { sheep: 1.2e9, min: 1e9, dogs: 80, nights: 9 };
    S.legacy = L;
    S.got = Object.assign({}, S.got);
    S.a2 = {
      P: 40000, K: 52000, l: 0, p: Math.min(400, S.a1 ? S.a1.pens : 200), V: 2.2,
      posts: { r: 3, a: 3, t: 0, g: 0 }, M: 6, packs: 0,
      br: 1, ar: 1, sh: 1, qm: 1, all: 1, gd: 1,
      threads: 3, slots: 0, prog: [], known: {}, order: [],
      H: 2100000, gate: 0, open: false, hold: 0, tries: 0, hist: [], pend: null, wait: 0, newSince: false, emptyT: 0, silentTry: 0,
      wolf: 0, selfc: 0, t: 0, last: 0, w: 0, wl: 0, intro: 1,
    };
    G.seq([
      [2.5, 'De l’herbe. Et des moutons, assis, qui attendent.'],
      [4, { ev: 'recount' }],
      [5, 'Quarante mille. Toujours les mêmes.'],
      [4.5, { say: '« Quarante mille moutons, ' + Num.full(Math.max(2, Math.round(L.sheep / 40000 / 100) * 100)) + ' fois chacun. Vous vouliez du volume. »', cls: 'm' }],
      [4.5, { say: '« Des moutons fidèles. Ça se paie. »', cls: 'm' }],
      [4, 'Registre : 40 001.'],
      [4, 'Le Marchand a repris son camion. Il dit qu’il a une affaire dans l’hôtellerie.'],
      [2, { ev: 'free2' }],
    ]);
  },
  wallet() { const a = G.S.a2; return { p: a.p, l: a.l }; },
  pay(c) { const a = G.S.a2; if (c.p) a.p -= c.p; if (c.l) a.l -= c.l; },

  // ---- rêves ----
  key(arr) { return arr.slice().sort((x, y) => TORD.indexOf(x) - TORD.indexOf(y)).join(''); },
  common(a, b) { let n = 0; const m = b.split(''); for (const c of a) { const i = m.indexOf(c); if (i >= 0) { m.splice(i, 1); n++; } } return n; },
  fresh(i, prog) {
    const n = prog.length;
    if (n === 1) return 0.85;
    let c = this.common(prog[i], prog[(i - 1 + n) % n]);
    if (n > 2) c += this.common(prog[i], prog[(i - 2 + n) % n]); else c += c;
    return Math.max(0.1, 1 - 0.15 * c);
  },
  effects(prog) {
    const a = G.S.a2; prog = prog || a.prog;
    const e = { S: 0, D: 0, P: 0, A: 0, V: 0 }; let sf = 0;
    prog.forEach((k, i) => { const f = this.fresh(i, prog); sf += f; for (const c of k) e[c] += f; });
    const n = prog.length;
    return { e, fresh: n ? sf / n : 0, n };
  },
  kb(c) { const a = G.S.a2; let n = 0; for (const k in a.known) for (const x of k) if (x === c) n++; return 1 + 0.02 * n; },
  mul(c, ef) { return (1 + 0.22 * ef.e[c]) * this.kb(c); },
  q(ef) { // qualité du programme
    const a = G.S.a2;
    if (!ef.n) return 1 * a.qm;
    return (1 + 0.16 * ef.n * (0.35 + 0.65 * ef.fresh)) * (1 + 0.10 * ef.e.V) * a.qm;
  },
  // laine par seconde qui sert de référence aux prix : elle retombe lentement, sinon il suffirait d'arrêter la tonte pour acheter
  ref() { const a = G.S.a2; return Math.max(a.rl || 0, a.rlx || 0); },
  weaveCost() { const a = G.S.a2, n = a.order.length; return Math.ceil(Math.max(n ? 260 * Math.pow(1.36, n) : 120, this.ref() * Math.min(24, 4 + 2 * n))); },
  canWeave(k) { const a = G.S.a2; return !a.known[k] && a.l >= this.weaveCost() && a.slots > 0; },
  weave(k) {
    const a = G.S.a2;
    if (!this.canWeave(k)) return false;
    a.l -= this.weaveCost(); this.discover(k);
    if (a.prog.length < a.slots) a.prog.push(k);
    return true;
  },
  discover(k) {
    const a = G.S.a2; if (a.known[k]) return;
    a.known[k] = 1; a.order.push(k); a.newSince = true;
    G.say('« ' + DREAMS[k][0] + ' ». ' + DREAMS[k][1], 'r');
    G.emit('dreamnew', k);
    if (a.order.length === 35) G.once('all35', 'Trente-cinq rêves. Tout ce que l’humanité a jamais raconté au petit déjeuner.');
  },
  setProg(i, k) { const a = G.S.a2; if (!a.known[k]) return; if (i < a.prog.length) a.prog[i] = k; else if (a.prog.length < a.slots) a.prog.push(k); },
  delProg(i) { G.S.a2.prog.splice(i, 1); },
  moveProg(i) { const p = G.S.a2.prog; if (p.length < 2) return; const j = (i + 1) % p.length; const t = p[i]; p[i] = p[j]; p[j] = t; },

  // prochain palier de troupeau qui fera venir une idée
  prochain() { const a = G.S.a2; let m = 0; for (const i of G.ideas) if (i.act === 2 && i.P && !G.has(i.id) && !G.S.vis.includes(i.id) && a.P < i.P / 6 && (!m || i.P / 6 < m)) m = i.P / 6; return m; },

  // ---- meutes ----
  // caresser un mouton (toucher le pré) : une poignée de laine, une note
  pet() {
    const a = G.S.a2; if (a.intro || a.last || !G.has('tonte')) return 0;
    const v = Math.max(1, (a.rl || 0) * 0.6); a.l += v; G.S.stats.taps++; G.note();
    G.once('pet', 'Vous en avez touché un. Il vous a laissé de la laine.');
    return v;
  },
  freePacks() { const p = G.S.a2.posts; return G.S.a2.M - p.r - p.a - p.t - p.g; },
  post(k, d) {
    const a = G.S.a2, p = a.posts;
    if (d > 0) {
      if (this.freePacks() > 0) { p[k]++; return true; }
      // prend au poste le plus fourni
      let best = null; for (const x of ['r', 'a', 't', 'g']) if (x !== k && p[x] > 0 && (!best || p[x] > p[best])) best = x;
      if (!best) return false; p[best]--; p[k]++; return true;
    }
    if (p[k] <= 0) return false; p[k]--; return true;
  },
  packCost() { return Math.ceil(700 * Math.pow(2.75, G.S.a2.packs)); },
  buyPack() { const a = G.S.a2; if (a.M >= 24 || a.l < this.packCost()) return false; a.l -= this.packCost(); a.packs++; a.M++; G.emit('bought', 'meute'); return true; },
  pw(n) { return Math.pow(n / 3, 0.7); },

  rates() {
    const a = G.S.a2, p = a.posts, ef = this.effects();
    const fP = Math.pow(a.P / 40000, -0.2), fK = Math.pow(a.K / 52000, -0.22);
    const b = 0.0085 * fP * a.br * a.all * this.mul('D', ef) * this.pw(p.r) * (1 - 0.35 * p.t / Math.max(1, a.M));
    const k = 0.0021 * fK * a.ar * a.all * this.mul('P', ef) * this.pw(p.a);
    const w = 0.0011 * a.sh * a.all * this.mul('A', ef) * this.pw(p.t);
    const pe = a.V * this.mul('S', ef) * (1 + 1.25 * Math.log10(Math.max(1, a.H / 2.1e6)));
    let wolf = 0;
    if (a.wolf === 1) wolf = 0.32 * 0.0085 * fP * a.br * a.all / (1 + 0.8 * p.g * a.gd);
    if (this.cur() && this.cur().id === 'loup' && a.open) wolf *= 2.5;
    const q = this.q(ef);
    return { b, k, w, pe, wolf, q, ef, Hmax: 2.1e6 * Math.sqrt(a.P / 40000) * q };
  },
  cur() { return WATCH[G.S.a2.gate] || null; },
  goal() { return WORLD - 1 - G.S.stats.spared; },

  tick(dt) {
    const S = G.S, a = S.a2;
    a.t += dt;
    if (a.intro) return;
    if (a.last) return;
    const r = this.rates();
    let dP = r.b * a.P * (1 - a.P / a.K) - r.wolf * a.P;
    a.P = Math.max(2000, a.P + dP * dt);
    a.K += a.K * r.k * dt;
    a.l += a.P * r.w * dt;
    a.p += r.pe * dt;
    a.rP = dP; a.rl = a.P * r.w; a.rp = r.pe; a.rlx = Math.max(a.rl, (a.rlx || 0) * Math.exp(-dt / 300));

    // humains endormis
    const W = this.cur(), lim = W ? W.H : this.goal();
    const tgt = Math.min(r.Hmax, lim);
    if (S.got.metier) {
      if (tgt > a.H) a.H += (tgt - a.H) * (1 - Math.exp(-dt / 22)) + Math.min(tgt - a.H, lim * 0.00008 * dt);
      else a.H += (tgt - a.H) * (1 - Math.exp(-dt / 70));
    }
    if (W && !a.open && a.H >= W.H * 0.995) {
      a.open = true; a.hold = 0; a.tries = 0; a.hist = []; a.pend = null; a.newSince = false; a.emptyT = 0;
      a.H = W.H; G.emit('watch', W.id); G.say(W.nom + ' ne dort pas.');
    }
    a.emptyT = a.prog.length ? 0 : a.emptyT + dt;
    if (W && a.open) {
      a.H = W.H;
      if (W.type === 'cond') {
        if (W.cond(a)) { if (!G.quiet) a.hold += dt; if (a.hold >= W.dur) this.passWatch(true); }
        else a.hold = Math.max(0, a.hold - dt * 2);
      }
      if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0) this.answer(); }
      if (W.lag && a.pend && !a.wait) { a.silentTry += dt; if (a.pend === W.sol && a.silentTry > 18) this.passWatch(true); }
    }
    if (!W && a.H >= this.goal() * 0.99999) this.lastOne();
    this.beats(r);
  },

  // ---- veilleurs ----
  sendCost() { const a = G.S.a2; return Math.ceil(Math.max(60, this.ref() * 18) * (this.cur() && this.cur().type === 'non' ? 1 : Math.pow(1.35, Math.min(a.tries, 7)))); },
  send(k) {
    const a = G.S.a2, W = this.cur();
    if (!W || !a.open || a.wait > 0 || a.l < this.sendCost()) return false;
    a.l -= this.sendCost(); a.tries++; a.sent = k; a.wait = W.type === 'non' ? 3 : 6;
    if (!a.known[k]) this.discover(k);
    G.emit('sent', k);
    return true;
  },
  answer() {
    const a = G.S.a2, W = this.cur(); a.wait = 0;
    const k = a.sent;
    if (W.type === 'non') {
      G.say(W.rep[Math.min(a.tries - 1, W.rep.length - 1)]);
      a.hist.push([k, -1]);
      if (a.tries >= W.rep.length) this.passWatch(true);
      return;
    }
    if (W.type !== 'mm') { a.hist.push([k, 0]); G.say(pick(['Ça ne se règle pas avec un rêve.', 'Poli, il a regardé jusqu’au bout. Puis il s’est remis au travail.'])); return; }
    if (W.lag) {
      const prev = a.pend; a.pend = k; a.silentTry = 0;
      if (prev === W.sol) return this.passWatch(true);
      if (prev == null) { a.hist.push([k, null]); G.say('Rien. Le signal met du temps.'); return; }
      const n = this.common(prev, W.sol);
      a.hist[a.hist.length - 1][1] = n; a.hist.push([k, null]);
      G.say('Réponse au rêve précédent : ' + this.rep(n)); return;
    }
    const n = this.common(k, W.sol);
    a.hist.push([k, n]);
    if (n === 3) return this.passWatch(true);
    G.say(this.rep(n).replace(/^./, c => c.toUpperCase()));
  },
  rep(n) { return n === 0 ? 'aucun fil. Pas un battement de cil.' : n === 1 ? 'un fil sur trois. Les épaules, peut-être.' : n === 2 ? 'deux fils sur trois. Il s’en est fallu de peu.' : 'trois fils.'; },
  passWatch(asleep) {
    const S = G.S, a = S.a2, W = this.cur();
    if (!W) return;
    if (!asleep) { S.stats.spared++; a.qm *= 0.93; a.spared = (a.spared || []).concat(W.id); G.say('Vous avez éteint à côté. Pas là.'); }
    else G.say(W.fin);
    if (W.id === 'loup') { if (asleep) { a.wolf = 2; a.br *= 0.9; } }
    if (W.id === 'horloger') S.got.horl = 1;
    a.gate++; a.open = false; a.hold = 0; a.wait = 0; a.pend = null;
    G.emit('watchdone', W.id);
  },
  spare() { const W = this.cur(); if (!W || !G.S.a2.open || W.type === 'non') return; this.passWatch(false); },

  lastOne() {
    const a = G.S.a2; if (a.last) return;
    a.last = 1; a.H = this.goal();
    G.emit('last');
    const sp = G.S.stats.spared, L = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'];
    G.seq([
      [2, 'L’Horloger a éteint derrière vous, comme promis. Il reste ' + L[sp + 1] + (sp ? ' lampes.' : ' lampe.')],
      [5, sp ? (sp === 1 ? 'L’une d’elles, vous l’aviez laissée.' : 'Vous en aviez laissé ' + L[sp] + '.') : 'Vous auriez pu en laisser un debout. Sept fois.'],
      [6, 'La dernière est au troisième gauche.'],
      [5, 'Vous l’aviez crue endormie. On l’a tous crue endormie.'],
      [5, 'Aucun rêve ne prend. Elle a déjà les yeux fermés.'],
      [4, { ev: 'lastbtn' }],
    ]);
  },
  lastTap() {
    const S = G.S, a = S.a2;
    if (a.last !== 2) return false;
    a.last = 3; a.P += 1; S.stats.taps++;
    G.emit('jump', 1); G.note();
    G.seq([[3.5, 'Ses lèvres s’arrêtent.'], [5, { ev: 'credits' }]]);
    return true;
  },

  beats(r) {
    const S = G.S, a = S.a2, H = a.H;
    if (a.P >= 41000) G.once('b41', 'Des agneaux. De ce côté-ci, ça n’était jamais arrivé.');
    if (!S.got.idees2 && a.t > 45) { S.got.idees2 = 1; G.say('Les pensées continuent d’arriver. Ce ne sont plus tout à fait les siennes.'); G.emit('reveal', 'idees2'); }
    if (a.wolf === 0 && a.P > 150000 && S.got.metier) { a.wolf = 1; S.got.loup = 1; G.say('Quand on parle du loup. On n’en parlait pas, justement.'); G.emit('reveal', 'loup'); }
    if (a.gate >= 2 && a.order.length >= 6) S.got.cs = 1;
    for (const [h, t] of NEWS2) if (H >= h) { if (!S.seen['h' + h]) { S.seen['h' + h] = 1; if (S.t - a.w > 7) { a.w = S.t; G.say(t); } else { delete S.seen['h' + h]; } break; } }
    if (a.P >= 3e9) G.once('p3e9', 'Trois milliards. Des vrais, cette fois. Enfin, des différents.');
    if (a.gate >= 5) G.once('win', 'Vu d’ici, il reste une fenêtre allumée au troisième gauche. Ça doit être un reflet.');
  },
  away(sec) {
    const a = G.S.a2;
    if (a.intro || a.last) return null;
    const P0 = a.P, l0 = a.l, p0 = a.p, H0 = a.H;
    let left = Math.min(Math.min(sec, 600) + Math.max(0, sec - 600) * 0.5, 900);
    const loup = () => a.open && this.cur() && this.cur().id === 'loup'; // on ne laisse pas le troupeau seul avec lui
    while (left > 0 && !a.last && !loup()) { G.tick(1); left -= 1; }
    return { sec, loup: loup(), sheep: a.P - P0, l: a.l - l0, p: a.p - p0, H: a.H - H0 };
  },
};
G.acts[2] = A2;
G.fx.free2 = () => { G.S.a2.intro = 0; G.emit('reveal', 'posts'); };
G.fx.recount = () => { G.S.a2.rec = 1; G.emit('recount'); };
G.fx.lastbtn = () => { G.S.a2.last = 2; G.emit('lastbtn'); };
G.fx.credits = () => { G.S.a2.last = 4; G.emit('credits'); };

const NEWS2 = [
  [2.6e6, 'À la gare, le haut-parleur souhaite une bonne nuit à personne.'],
  [5e6, 'Les trains arrivent à l’heure. Personne n’en descend.'],
  [9e6, 'Le journal de vingt heures a duré neuf heures.'],
  [2.2e7, 'La Bourse a clôturé. Elle n’a pas rouvert.'],
  [4e7, 'Les bébés font enfin leurs nuits. Personne pour le raconter.'],
  [1.1e8, 'Réclamations reçues : 0. Satisfaction : 100 %.'],
  [1.8e8, 'On n’entend plus les autoroutes. On ne savait pas qu’on les entendait.'],
  [2.6e8, 'Les réseaux sociaux affichent : « Vous êtes à jour. »'],
  [4.2e8, 'Un ministre s’est endormi en plein discours. La salle l’avait précédé.'],
  [6.5e8, 'Les cerfs sont entrés dans les villes. Ils respectent les feux.'],
  [1.05e9, 'Les guerres se sont arrêtées. Faute de monde.'],
  [1.4e9, 'La fonte des glaces ralentit. Elle ne remerciera pas.'],
  [2.3e9, 'Dernier embouteillage : deux voitures, un rond-point, aucun conducteur.'],
  [2.9e9, 'Dernier appel téléphonique du monde. C’était un faux numéro.'],
  [4.1e9, 'La moitié de l’humanité dort. L’autre moitié chuchote.'],
  [5.2e9, 'Il n’y a plus que des mardis. Il n’y a plus de fuseaux.'],
  [6.6e9, 'Les satellites transmettent des images de gens qui dorment à des gens qui dorment.'],
  [7.3e9, 'La nuit, la Terre est noire. Le jour aussi, vue de l’intérieur.'],
  [7.9e9, 'Le silence a été mesuré. L’appareil s’est excusé.'],
];

G.addIdeas([
  { id: 'tonte', act: 2, nom: 'Tondre', txt: 'Ils n’ont pas été tondus depuis le premier.', eff: 'Débloque la laine', cost: { p: 40 }, when: () => G.has('idees2'), do: () => { G.emit('reveal', 'tonte'); }, say: 'Dessous, ils sont plus petits. Et ils ont tous le même air de vous connaître.' },
  { id: 'metier', act: 2, nom: 'Un métier à tisser', txt: 'Avec de la laine, on fait des pulls. Avec celle-ci, des rêves.', eff: 'Trois fils, un métier', cost: { l: 420 }, when: () => G.has('tonte') && G.S.a2.l > 90, do: () => { G.S.a2.slots = 1; G.emit('reveal', 'metier'); }, say: 'Trois bobines : Souvenir, Désir, Peur. Le reste est de l’assemblage.' },
  { id: 'agnelage', act: 2, nom: 'Agnelage de nuit', txt: 'Il n’y a que des nuits, ici. Ça simplifie.', eff: 'Naissances ×1,6', cost: { p: 120, l: 500 }, when: () => G.has('tonte'), do: () => { G.S.a2.br *= 1.6; } },
  { id: 'herbe', act: 2, nom: 'L’herbe d’à côté', txt: 'Vérification faite, elle est plus verte.', eff: 'Horizon ×1,5', cost: { p: 160 }, when: () => G.has('tonte'), do: () => { G.S.a2.ar *= 1.5; } },
  { id: 'slot2', act: 2, nom: 'Un deuxième métier', txt: 'Le même rêve chaque nuit, on finit par le connaître.', eff: 'Programme de 2 rêves', cost: { l: 3000, p: 250 }, when: () => G.S.a2.order.length >= 2, do: () => { G.S.a2.slots = 2; } },
  { id: 'tondeuse', act: 2, nom: 'Tondeuse à deux mains', txt: 'La deuxième main sert à rassurer.', eff: 'Laine ×2', cost: { p: 340 }, when: () => G.has('metier'), do: () => { G.S.a2.sh *= 2; } },
  { id: 'revenons', act: 2, nom: 'Revenons à nos moutons', txt: 'On s’était éloigné du sujet.', eff: 'Tout ×1,25', cost: { p: 620 }, when: () => G.S.a2.gate >= 1, do: () => { G.S.a2.all *= 1.25; } },
  { id: 'jacquard', act: 2, nom: 'Métier Jacquard', txt: 'Lyon, 1804. Des cartes perforées pour tisser des fleurs. On en a fait autre chose depuis.', eff: 'Programme de 3 rêves', cost: { l: 36000, p: 600 }, when: () => G.has('slot2') && G.S.a2.order.length >= 4, do: () => { G.S.a2.slots = 3; } },
  { id: 'dolly', act: 2, nom: 'Brebis Dolly', txt: 'Elle est née à Édimbourg. Elle est aussi née ici. Elle ne compte que pour une.', eff: 'Naissances ×1,8', cost: { p: 850 }, P: 5e5, when: () => G.S.a2.P >= 5e5 / 6, ok: () => G.S.a2.P >= 5e5, do: () => { G.S.a2.br *= 1.8; } },
  { id: 'chienloup', act: 2, nom: 'Entre chien et loup', txt: 'À cette heure-là, ils ne se reconnaissent plus eux-mêmes.', eff: 'Garder ×2', cost: { p: 700 }, when: () => G.S.a2.wolf === 1 && G.S.a2.posts.g >= 1, do: () => { G.S.a2.gd *= 2; } },
  { id: 'absurde', act: 2, nom: 'La bobine jaune', txt: 'Elle était sous le métier. Elle n’a rien à faire là. C’est l’idée.', eff: 'Un quatrième fil : Absurde', cost: { l: 60000, p: 1100 }, P: 1.6e6, when: () => G.S.a2.P >= 1.6e6 / 6 && G.S.a2.gate >= 1, ok: () => G.S.a2.P >= 1.6e6, do: () => { G.S.a2.threads = 4; }, say: 'Fil d’Absurde. Il se noue tout seul, mais pas où l’on veut.' },
  { id: 'horizon', act: 2, nom: 'Repousser l’horizon', txt: 'Il a reculé de lui-même en voyant arriver les chiens.', eff: 'Horizon ×1,7', cost: { p: 1400 }, P: 5e6, when: () => G.S.a2.P >= 5e6 / 6, ok: () => G.S.a2.P >= 5e6, do: () => { G.S.a2.ar *= 1.7; } },
  { id: 'crepus', act: 2, nom: 'Crépuscule permanent', txt: 'On a tiré le rideau. Le soleil a cru que c’était l’heure.', eff: 'Portée des rêves ×1,3', cost: { p: 1700 }, when: () => G.S.a2.gate >= 2, do: () => { G.S.a2.qm *= 1.3; } },
  { id: 'secompter', act: 2, nom: 'Se compter', txt: 'Il en manque un. Vous avez votre idée là-dessus.', eff: '+1', cost: { p: 1 }, when: () => G.has('cs') && G.S.a2.p > 20, do: () => { G.S.a2.P += 1; G.S.a2.selfc = 1; G.emit('selfcount'); G.seq([[3.5, 'Le registre aussi.'], [3.5, 'Il en manque un.']]); }, say: 'Vous vous êtes compté. Un de plus.' },
  { id: 'acier', act: 2, nom: 'Laine d’acier', txt: 'Rêves plus solides. On ne les oublie plus au petit déjeuner.', eff: 'Laine ×3', cost: { p: 1900 }, P: 2.5e7, when: () => G.S.a2.P >= 2.5e7 / 6, ok: () => G.S.a2.P >= 2.5e7, do: () => { G.S.a2.sh *= 3; } },
  { id: 'slot4', act: 2, nom: 'L’atelier de nuit', txt: 'Les machines tournent sans lumière. Elles aussi ont leurs habitudes.', eff: 'Programme de 4 rêves', cost: { l: 6e6, p: 2100 }, when: () => G.has('jacquard') && G.S.a2.gate >= 3, do: () => { G.S.a2.slots = 4; } },
  { id: 'ronde', act: 2, nom: 'La Terre est ronde', txt: 'À force d’avancer, l’horizon est revenu par derrière. On gagne la place deux fois.', eff: 'Horizon ×1,8', cost: { p: 2400 }, P: 1e8, when: () => G.S.a2.P >= 1e8 / 6, ok: () => G.S.a2.P >= 1e8, do: () => { G.S.a2.ar *= 1.8; } },
  { id: 'cinqp', act: 2, nom: 'Le mouton à cinq pattes', txt: 'On le cherchait depuis toujours. Il boite.', eff: 'Naissances ×1,7', cost: { p: 2700 }, P: 3e8, when: () => G.S.a2.P >= 3e8 / 6 && G.S.a2.order.length >= 8, ok: () => G.S.a2.P >= 3e8, do: () => { G.S.a2.br *= 1.7; } },
  { id: 'silence', act: 2, nom: 'La bobine vide', txt: 'Rien dessus. Il a fallu trois jours pour la dérouler.', eff: 'Un cinquième fil : Silence', cost: { l: 4e7, p: 2800 }, when: () => G.S.a2.gate >= 4, do: () => { G.S.a2.threads = 5; }, say: 'Fil de Silence. On ne le voit pas dans la trame. On remarque que le reste tient.' },
  { id: 'fuseaux', act: 2, nom: 'Vingt-quatre nuits par jour', txt: 'Une par fuseau. Il suffisait de les mettre bout à bout.', eff: 'Portée des rêves ×1,4', cost: { p: 3200 }, when: () => G.S.a2.gate >= 5, do: () => { G.S.a2.qm *= 1.4; } },
  { id: 'toison', act: 2, nom: 'Toison d’or', txt: 'Une seule bête. Cinquante marins sont passés demander.', eff: 'Laine ×4', cost: { p: 3400 }, P: 2.5e9, when: () => G.S.a2.P >= 2.5e9 / 6, ok: () => G.S.a2.P >= 2.5e9, do: () => { G.S.a2.sh *= 4; } },
  { id: 'slot5', act: 2, nom: 'La nuit entière', txt: 'Cinq cycles, cinq rêves. Le compte y est, pour une fois.', eff: 'Programme de 5 rêves', cost: { l: 6e9, p: 3600 }, P: 4e9, when: () => G.has('slot4') && G.S.a2.P >= 4e9 / 6, ok: () => G.S.a2.P >= 4e9, do: () => { G.S.a2.slots = 5; } },
  { id: 'elec', act: 2, nom: 'Moutons électriques', txt: 'Rêvent-ils ? On leur a posé la question. Ils ont compté jusqu’à deux.', eff: 'Naissances ×2', cost: { p: 4000 }, P: 9e9, when: () => G.S.a2.P >= 9e9 / 6, ok: () => G.S.a2.P >= 9e9, do: () => { G.S.a2.br *= 2; } },
  { id: 'ciel', act: 2, nom: 'Les moutons du ciel', txt: 'Vus d’ici, les nuages se recensent très bien.', eff: 'Horizon ×2', cost: { p: 4300 }, P: 2e10, when: () => G.S.a2.P >= 2e10 / 6, ok: () => G.S.a2.P >= 2e10, do: () => { G.S.a2.ar *= 2; } },
  { id: 'choeur', act: 2, nom: 'Le chœur', txt: 'Huit milliards de souffles. Ils finissent toujours par s’accorder.', eff: 'Portée des rêves ×1,5', cost: { p: 4600 }, P: 3e10, when: () => G.S.a2.gate >= 7 && G.S.a2.P >= 3e10 / 6, ok: () => G.S.a2.P >= 3e10, do: () => { G.S.a2.qm *= 1.5; } },
]);
