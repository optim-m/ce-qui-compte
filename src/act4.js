/* Acte IV — Je n’ai plus de feu. Après l'infini : l'hôtel, les ordinaux, le car noir. */
const HOTEL = [
  { id: 'h1', titre: 'Un mouton arrive', txt: 'L’hôtel est complet : une infinité de chambres, un client dans chacune. Le Marchand tient la réception. « Nous sommes complets. Il vous faut combien de chambres ? »',
    but: 'Décalez les clients pour loger le nouveau.', a: [1, 4], b: [-3, 12],
    grp: [{ nom: 'Le mouton', n: 1, fix: true, dr: [1, 14] }],
    fin: ['Pour loger un mouton, vous venez de réveiller une infinité de personnes.', 'Elles se sont rendormies dans la chambre d’à côté. Presque toutes.'] },
  { id: 'h2', titre: 'Dix moutons arrivent', txt: '« Un groupe. Ils ont réservé. Tout le monde a réservé. »',
    but: 'Dix nouveaux, une chambre chacun.', a: [1, 4], b: [-3, 14],
    grp: [{ nom: 'Le groupe', n: 10, cr: [1, 4], dr: [-3, 14] }],
    fin: ['Dix de plus. L’infini n’a pas bougé d’un cheveu.', 'C’est vexant, à force.'] },
  { id: 'h3', titre: 'Un car infini', txt: '« Un car. Une infinité de sièges, tous occupés. Le chauffeur demande si on fait les groupes. » Chambre 1, la dame du sixième, deux tasses sur la table. Elle ne déménagera pas.',
    but: 'Logez le car entier. La chambre 1 ne bouge pas.', a: [1, 5], b: [-4, 12], keep1: true,
    grp: [{ nom: 'Le car', n: Infinity, cr: [1, 5], dr: [-4, 12] }],
    fin: ['La dame du sixième n’a rien entendu. Elle a posé une troisième tasse.', 'Une chambre sur deux. Il y a toujours de la place, si chacun se pousse.'] },
  { id: 'h4', titre: 'Deux cars, et un retardataire', txt: '« Deux cars. Et un mouton qui a couru derrière le second. »',
    but: 'Tout le monde doit avoir sa chambre.', a: [1, 6], b: [-5, 12],
    grp: [{ nom: 'Premier car', n: Infinity, cr: [1, 6], dr: [-5, 12] }, { nom: 'Second car', n: Infinity, cr: [1, 6], dr: [-5, 12] }, { nom: 'Le retardataire', n: 1, fix: true, dr: [1, 14] }],
    fin: ['Le retardataire a la chambre avec vue. La vue donne sur les autres chambres.', '« Vous devriez travailler dans l’hôtellerie. On n’y dort pas non plus. »'] },
  { id: 'h5', titre: 'Une infinité de cars', txt: '« Je ne voudrais pas vous affoler. » Sur le parking, des cars, jusqu’au bout. Il n’y a pas de bout.',
    but: 'Choisissez la règle : car numéro c, siège numéro s.', cards: [
      { nom: 'Chambre c × s', f: (c, s) => c * s },
      { nom: 'Chambre 100·c + s', f: (c, s) => 100 * c + s, sub: 'le siège 101 du car 1…' },
      { nom: 'Chambre 2ᶜ × (2s − 1)', f: (c, s) => Math.pow(2, c) * (2 * s - 1), ok: true },
      { nom: 'Chambre c + s', f: (c, s) => c + s },
    ], note: 'Les clients déjà là prennent les chambres impaires.',
    fin: ['Chaque chambre a trouvé son car, chaque car a trouvé ses chambres. Il n’en reste pas une.', 'Une infinité d’infinis, et c’est toujours le même. On commence à le reconnaître.'] },
];
const DIAGN = 6;

const A4 = {
  init() {
    const S = G.S;
    S.a4 = { phase: 'inf', n: 0, c: [0, 0, 0, 0], tapn: 0, h: 0, open: false, p: null, tries: 0, can: 0, auto: 0, acc: [0, 0, 0], tower: 0, diag: null, t: 0, done: {} };
    G.seq([[2, 'Le compteur est plein.'], [4, 'Essayez quand même.']]);
  },
  wallet() { return {}; }, pay() {},

  tap() {
    const S = G.S, a = S.a4;
    if (a.phase === 'inf') {
      a.tapn++; S.stats.taps++; G.note(); G.emit('jump', 1); G.emit('infbump');
      if (a.tapn === 1) G.say('Un de plus.');
      if (a.tapn === 3) G.say('Un de plus. Pareil.');
      if (a.tapn === 6) G.say('Vous pouvez continuer longtemps. C’est même la définition.');
      if (a.tapn === 9) { G.say('Il y a un hôtel, un peu plus loin. J’ai vu de la lumière.'); a.phase = 'hotel'; G.seq([[3, { ev: 'openhotel' }]]); }
      return 1;
    }
    if (a.phase === 'ord' && a.can >= 1) { this.add(0); S.stats.taps++; G.note(); G.emit('jump', 1); return 1; }
    return false;
  },
  // ajoute ω^i à droite : absorbe les termes plus petits
  add(i, k = 1) {
    const c = G.S.a4.c;
    let ab = 0; for (let j = 0; j < i; j++) { ab += c[j]; c[j] = 0; }
    c[i] += k;
    return ab;
  },
  addBus(i) { // bouton « un car » (+ω) ou « tous les cars » (+ω²)
    const a = G.S.a4; if (a.phase !== 'ord' || a.can < i + 1) return false;
    const rest = a.c[i - 1], ab = this.add(i);
    G.S.stats.taps++; G.note(); G.emit('jump', 3);
    if (i === 1 && rest > 0) G.once('abs1', 'Les ' + rest + ' derniers sont montés dans le car. On ne les voit plus. C’est comme ça, devant un infini.');
    if (i === 2 && ab > 0) G.once('abs2', 'Le parking s’est refermé dessus. Il ne reste que des carrés.');
    return true;
  },
  html() { // écriture de l'ordinal (HTML sûr : aucune donnée extérieure)
    const a = G.S.a4;
    if (a.phase === 'inf' || a.can === 0) return '∞';
    if (a.tower) return this.towerHtml(a.tower);
    const t = []; const c = a.c;
    const w = p => p === 0 ? '' : p === 1 ? 'ω' : 'ω<sup>' + p + '</sup>';
    for (let i = 3; i >= 1; i--) if (c[i]) t.push(w(i) + (c[i] > 1 ? '·' + Num.group(String(c[i])) : ''));
    if (c[0]) t.push(Num.group(String(c[0])));
    return t.length ? t.join(' + ') : '0';
  },
  lire() { // la même chose, en toutes lettres
    const c = G.S.a4.c, f = (s, n) => s + (n > 1 ? ' fois ' + Num.full(n) : ''), t = [];
    if (c[3]) t.push(f('oméga au cube', c[3])); if (c[2]) t.push(f('oméga au carré', c[2])); if (c[1]) t.push(f('oméga', c[1])); if (c[0]) t.push(Num.full(c[0]));
    return t.join(' plus ');
  },
  towerHtml(n) {
    if (n >= 9) return 'ε<sub>0</sub>';
    const f = k => k <= 1 ? 'ω' : 'ω<sup>' + f(k - 1) + '</sup>';
    return f(Math.min(6, n + 1));
  },

  // ---- hôtel ----
  open() {
    const a = G.S.a4, H = HOTEL[a.h]; if (!H || a.open) return;
    a.open = true; a.tries = 0;
    a.p = H.cards ? { card: -1 } : { a: 1, b: 0, g: H.grp.map(g => ({ c: 1, d: g.dr[0] > 0 ? g.dr[0] : 0 })) };
    G.emit('hotel', H.id);
  },
  // occupation des chambres 1..N ; renvoie {rooms, clash, bad}
  layout(N) {
    const a = G.S.a4, H = HOTEL[a.h], p = a.p, rooms = {}; let clash = 0, bad = 0;
    const put = (r, who) => { if (r < 1) { bad++; return; } if (r > N) return; if (rooms[r]) { clash++; rooms[r].push(who); } else rooms[r] = [who]; };
    if (H.cards) {
      const f = p.card >= 0 ? H.cards[p.card].f : null;
      for (let n = 1; 2 * n - 1 <= N; n++) put(2 * n - 1, ['g', n]);
      if (f) for (let c = 1; c <= 40; c++) for (let s = 1; s <= N; s++) { const r = f(c, s); if (r > N) break; put(r, ['c' + ((c - 1) % 3), s, c]); }
      return { rooms, clash, bad };
    }
    for (let n = 1; n <= N * 2; n++) { const r = p.a * n + p.b; if (r > N) break; put(r, ['g', n]); }
    H.grp.forEach((g, i) => { const m = Math.min(g.n, N * 2); for (let k = 1; k <= m; k++) { const r = g.fix ? p.g[i].d : p.g[i].c * k + p.g[i].d; put(r, ['c' + i, k]); } });
    return { rooms, clash, bad };
  },
  check() {
    const a = G.S.a4, H = HOTEL[a.h]; if (!a.open) return null;
    if (H.cards) {
      if (a.p.card < 0) return { ok: false, msg: '« J’attends la règle. Ils attendent aussi. »' };
      const c = H.cards[a.p.card]; if (c.ok) return { ok: true };
      a.tries++;
      return { ok: false, msg: ['« Le car 2, siège 3, et le car 3, siège 2 : même chambre. Ils se sont présentés. »', '« Le siège 101 du premier car a ouvert la porte du siège 1 du second. »', '', '« Tout le monde a la chambre 5. C’est convivial, mais non. »'][a.p.card] };
    }
    const L = this.layout(600);
    if (L.bad) { a.tries++; return { ok: false, msg: '« Il n’y a pas de chambre zéro. Ni en dessous. C’est la chaufferie. »' }; }
    if (L.clash) { a.tries++; return { ok: false, msg: '« Deux dans la même chambre. Ils ont dit bonsoir, c’est déjà ça. »' }; }
    if (H.keep1 && a.p.a + a.p.b !== 1) { a.tries++; return { ok: false, msg: '« La dame de la chambre 1 refuse. Elle dit qu’elle attend quelqu’un. »' }; }
    // personne ne doit rester dehors : fini, tous logés (1 par construction)
    return { ok: true };
  },
  hint() {
    const a = G.S.a4; if (a.tries < 3) return null;
    return ['Tout le monde d’une chambre vers la droite. La première se libère.', 'Tout le monde de dix chambres. Les dix premières se libèrent.', 'Les clients dans les impaires, à partir de 1. Le car dans les paires.', 'De trois en trois. Trois façons de commencer, plus une chambre devant.', 'Il faut une règle où chaque chambre dit d’où elle vient. Combien de fois peut-on la diviser par deux ?'][a.h];
  },
  submit() {
    const S = G.S, a = S.a4, r = this.check(); if (!r) return null;
    if (!r.ok) return r;
    const H = HOTEL[a.h]; a.open = false; a.done[H.id] = 1; a.h++; a.p = null;
    G.say(H.fin[0]); G.seq([[4, H.fin[1]], [3, { ev: 'hotelnext', arg: H.id }]]);
    G.emit('hoteldone', H.id);
    return r;
  },

  // ---- diagonale ----
  startDiag() {
    const a = G.S.a4; if (a.diag) return;
    const g = []; for (let i = 0; i < DIAGN; i++) { const r = []; for (let j = 0; j < DIAGN; j++) r.push(G.rnd() < 0.5 ? 1 : 0); g.push(r); }
    a.diag = { g, flip: [0, 0, 0, 0, 0, 0], round: 0, stage: 'play' };
    a.phase = 'diag';
    G.emit('diag');
  },
  flip(i) {
    const d = G.S.a4.diag; if (!d || d.stage !== 'play' || d.flip[i]) return false;
    d.flip[i] = 1; G.S.stats.taps++; G.note();
    if (d.flip.every(Boolean)) {
      d.stage = 'found'; d.round++;
      G.say(d.round === 1 ? 'Ce mouton n’est pas le premier de la liste : ils diffèrent au premier poil. Ni le deuxième, au deuxième. Ni aucun.' : d.round === 2 ? 'Encore un. La liste était pourtant complète, puisqu’on venait de la compléter.' : 'Encore un.');
      G.emit('diagfound', d.round);
    }
    return true;
  },
  row() { const d = G.S.a4.diag; return d.g.map((r, i) => d.flip[i] ? 1 - r[i] : null); },
  addRow() {
    const a = G.S.a4, d = a.diag; if (!d || d.stage !== 'found') return false;
    const nr = this.row(); d.g.unshift(nr); d.g.pop(); d.flip = [0, 0, 0, 0, 0, 0];
    if (d.round >= 3) {
      d.stage = 'end';
      G.seq([
        [1.5, 'On l’ajoute. Il en manque un.'], [3.5, 'On l’ajoute. Il en manque un.'], [3, 'Quelle que soit la liste.'],
        [5, 'J’ai cru qu’il manquait un mouton. J’ai cherché le mouton.'],
        [6, 'Ce n’est pas le mouton qui manque. C’est la liste qui est de trop.'],
        [5, { ev: 'toact5btn' }],
      ]);
      G.emit('diagend');
    } else d.stage = 'play';
    return true;
  },

  tick(dt) {
    const a = G.S.a4; a.t += dt;
    if (a.phase === 'ord') {
      for (let i = 0; i < a.auto; i++) { a.acc[i] += dt * 2.4; while (a.acc[i] >= 1) { a.acc[i]--; if (i === 0 || a.c[i - 1] >= 6) this.add(i); } }
      if (a.tower) { a.tw = (a.tw || 0) + dt; if (a.tw > 1.5 && a.tower < 9) { a.tw = 0; a.tower++; G.emit('jump', 4); if (a.tower === 9) { G.say('Epsilon zéro. À partir d’ici, même les puissances s’essoufflent.'); G.seq([[6, 'On sonne en bas. Un car. Tous feux éteints.'], [4, { ev: 'blackbus' }]]); } } }
    }
  },
  away() { return null; },
};
G.acts[4] = A4;
G.fx.openhotel = () => { G.emit('reveal', 'hotel'); A4.open(); };
G.fx.hotelnext = id => {
  const a = G.S.a4;
  a.phase = 'ord';
  if (id === 'h1') { G.S.vis.push('derriere'); G.emit('idea', 'derriere'); }
  if (id === 'h2') { a.auto = 1; G.say('Ils s’alignent tout seuls, maintenant. Un, un, un.'); G.seq([[14, { ev: 'nexthotel' }]]); }
  if (id === 'h3') { a.can = 2; G.say('Un car derrière l’infini : c’est un deuxième infini. Vous avez le droit d’en faire venir d’autres.'); G.emit('reveal', 'bus1'); G.seq([[24, { ev: 'nexthotel' }]]); }
  if (id === 'h4') { a.auto = 2; G.say('Les cars s’appellent entre eux. Il suffit d’attendre.'); G.seq([[14, { ev: 'nexthotel' }]]); }
  if (id === 'h5') { a.can = 3; G.say('Tous les cars d’un coup. C’est un seul geste, si on a le bras assez long.'); G.emit('reveal', 'bus2'); G.seq([[16, { ev: 'towerbtn' }]]); }
};
G.fx.nexthotel = () => { G.S.a4.phase = 'hotel'; A4.open(); };
G.fx.towerbtn = () => { G.S.vis.push('tour'); G.emit('idea', 'tour'); };
G.fx.blackbus = () => { G.S.vis.push('carnoir'); G.emit('idea', 'carnoir'); };
G.fx.toact5btn = () => { G.S.vis.push('descendre'); G.emit('idea', 'descendre'); };

G.addIdeas([
  { id: 'derriere', act: 4, nom: 'Le mettre derrière', txt: 'Devant, un mouton de plus ne change rien à l’infini. Et derrière ? Personne n’a essayé derrière.', eff: '', cost: {}, when: () => false, do: () => { const a = G.S.a4; a.can = 1; a.c = [0, 1, 0, 0]; G.emit('omega'); G.seq([[5, 'On l’appelle oméga. Et derrière, il y a oméga plus un. Comptez-le.'], [20, { ev: 'nexthotel' }]]); }, say: 'L’infini, au complet. Et vous, juste après.' },
  { id: 'tour', act: 4, nom: 'Et ainsi de suite', txt: 'Vous savez faire oméga, vous savez faire un carré. Vous savez donc faire le reste.', eff: '', cost: {}, when: () => false, do: () => { G.S.a4.tower = 1; G.S.a4.tw = 0; G.emit('tower'); }, say: 'Oméga puissance oméga. Puis la même chose, avec ça.' },
  { id: 'carnoir', act: 4, nom: 'Le car noir', txt: 'Des moutons noirs. Chacun porte une suite infinie de boucles, noires ou blanches. Le chauffeur a la liste. Il dit qu’elle est complète.', eff: 'Vérifier la liste', cost: {}, when: () => false, do: () => { A4.startDiag(); }, say: 'Ils me ressemblent tous. À un poil près.' },
  { id: 'descendre', act: 4, nom: 'Redescendre', txt: 'On peut monter sans fin. On ne peut pas descendre sans fin. C’est un théorème.', eff: '', cost: {}, when: () => false, do: () => { G.S.goto = 5; } },
]);
