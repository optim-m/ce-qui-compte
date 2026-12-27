/* Acte I — Au clair de la lune. La chambre, le voisinage, le Marchand. */
const A1 = {
  MINS: 433, NIGHT: 340, PER_MIN: 433 / 360,
  TIERS: [
    { nom: 'Le palier', cap: 5, cost: 110, ou: 'du palier', dit: 'Le mur est mince. De l’autre côté, quelqu’un écoute aussi.' },
    { nom: 'L’immeuble', cap: 37, cost: 1300, ou: 'de l’immeuble', dit: 'L’immeuble. Trente-huit habitants sur le plan de l’ascenseur.' },
    { nom: 'La rue', cap: 900, cost: 10000, ou: 'de la rue', dit: 'La rue éteint une fenêtre sur deux.' },
    { nom: 'Le quartier', cap: 24000, cost: 240000, ou: 'du quartier', dit: 'Dans le quartier, même le bar ferme à l’heure.' },
    { nom: 'La ville', cap: 2100000, cost: 5500000, ou: 'de la ville', dit: 'La ville entière prête l’oreille.' },
  ],
  FLOCK: [20, 60, 150, 400, 1000, 2500, 6000, 15000, 40000],
  TRIPS: [5, 8, 12, 20, 32, 50, 80, 130, 200, 320, 500, 800, 1250, 2000, 3150], // par minute
  NIGHTS: [
    { nom: 'Première nuit', dit: '' },
    { nom: 'Le mur est mince', dit: 'On entend les voisins. Ils vous entendent aussi.' },
    { nom: 'L’orage', dit: 'Le tonnerre la fait sursauter. Les moutons, eux, courent plus vite.' },
    { nom: 'Le match', dit: 'Prolongations. Personne ne dormira avant une heure. Ensuite, tout le monde.' },
    { nom: 'La canicule', dit: 'Trop chaud pour fermer vraiment les yeux. On pense beaucoup.' },
    { nom: 'Le nouveau-né du quatrième', dit: 'Il a trois jours. Il ne sait pas encore que c’est la nuit.' },
    { nom: 'Le changement d’heure', dit: 'À trois heures, il sera deux heures.' },
    { nom: 'La panne de courant', dit: 'Plus de télé, plus de frigo, plus de veilleuse. On s’endort de proche en proche.' },
    { nom: 'La pleine lune', dit: 'Les moutons voient où ils mettent les pattes.' },
    { nom: 'Une nuit de plus', dit: 'Rien à signaler. Les moutons connaissent le chemin.' },
  ],
  DAWNS: [
    'Agnès, troisième gauche, mettra du sel dans son café. Elle le boira quand même.',
    'Recensement, escalier B. Les Bertin : quatre, et un chien. Elle inscrira le chien, puis le rayera.',
    'Elle souhaitera bonne nuit au facteur. Il sera dix heures du matin.',
    'La dame du sixième vit seule. Elle sortira deux tasses. Agnès écrira : 1.',
    'Trente-huit sur le plan, trente-sept sur ses feuilles. Elle accusera l’ascenseur.',
    'Son chef dira qu’une erreur d’un, ce n’est pas une erreur. Elle n’entendra que le mot « erreur ».',
    'Elle sonnera partout. Quelqu’un aura déménagé, quelqu’un sera mort, quelqu’un sera né. Trente-sept.',
    'Au troisième gauche, on n’ouvrira pas. Elle cochera : absent.',
    'Elle recomptera les boîtes aux lettres, les paillassons, les vélos. Trente-huit, trente-huit, neuf.',
    'Elle trouvera ses clés du premier coup. Elle s’en méfiera.',
    'La tasse ébréchée, le même bus, la même pluie. Elle se demandera depuis combien de temps c’est mardi. Puis le bus arrivera.',
    'Encore.',
  ],
  KNOTS: [
    { id: 'chemin', nom: 'Le chemin', fait: 'Les voisins déjà conquis se rendorment aussitôt.', oubli: 'le prix des chiens' },
    { id: 'chanson', nom: 'La chanson', fait: 'Minutes : +30 %.', oubli: 'le souffle d’Agnès' },
    { id: 'question', nom: 'La question', fait: 'Pensées ×1,7.', oubli: 'combien il y en a dans le carnet' },
    { id: 'nomm', nom: 'Le nom du Marchand', fait: 'Chez lui, tout est 30 % moins cher.', oubli: 'ce qu’il vend' },
    { id: 'heure', nom: 'L’heure', fait: 'La nuit dure un quart de plus.', oubli: 'l’heure qu’il est' },
    { id: 'compte', nom: 'Le compte', fait: 'Débit des moutons ×1,4.', oubli: 'où vous en êtes' },
  ],
  OFFERS: [
    { id: 'borgne', nom: 'Un chien borgne', dit: 'Il n’en compte que la moitié. Mais deux fois.', eff: 'Il vaut quatre chiens', k: 0.10, min: 2, do: a => { a.dogs += 4; } },
    { id: 'heure2', nom: 'Une heure, d’occasion', dit: 'Elle a très peu servi. À un notaire.', eff: 'Une heure de nuit en plus, ce soir', k: 0.12, min: 2, do: a => { a.extra += 60; } },
    { id: 'sable', nom: 'Du sable. Du vrai.', dit: 'Une pincée dans les courants d’air de l’escalier.', eff: 'Tout le voisinage conquis s’endort d’un coup', k: 0.08, min: 2, do: a => { a.N = Math.max(a.N, A1.keff()); } },
    { id: 'oreiller', nom: 'Un oreiller presque neuf', dit: 'Ne demandez pas « presque ».', eff: 'Paupières +6 %, pour toujours', k: 0.3, min: 3, do: a => { a.qual += 0.06; } },
    { id: 'montre', nom: 'Une montre arrêtée', dit: 'Juste deux fois par jour. Elle marque 23 h 47.', eff: 'Aucun effet', k: 0.05, min: 3, do: () => {} },
    { id: 'caisse', nom: 'Une caisse, trois trous', dit: 'Le mouton que vous voulez est dedans.', eff: 'Moutons par chien +12 %, pour toujours', k: 0.35, min: 4, do: a => { a.fm *= 1.12; } },
    { id: 'silence', nom: 'Un silence', dit: 'Livré sans notice.', eff: 'Le voisinage s’endort 25 % plus vite, pour toujours', k: 0.4, min: 4, do: a => { a.tau *= 0.8; } },
    { id: 'plume', nom: 'Une plume', dit: 'Elle appartenait à un certain Pierrot. Elle n’écrit plus.', eff: 'Pensées +25 %, pour toujours', k: 0.3, min: 5, do: a => { a.V *= 1.25; } },
    { id: 'dent', nom: 'Une dent de loup', dit: 'Le loup ne la cherche pas. Il en a d’autres.', eff: 'Les chiens courent : +15 % chacun, pour toujours', k: 0.4, min: 6, do: a => { a.fm *= 1.15; } },
  ],
  PASS: [ // rêves de voisins qui passent
    'Un rêve passe : M. Bertin monte un escalier. Il a oublié l’étage.',
    'Un rêve passe : la dame du sixième sert le thé à quelqu’un.',
    'Un rêve passe : un chien, rayé d’une liste, garde un immeuble.',
    'Un rêve passe : le facteur livre une seule lettre à tout le monde.',
    'Un rêve passe : quelqu’un cherche ses clés dans la mer.',
    'Un rêve passe : un examen. La réponse est 38. Personne ne se souvient de la question.',
    'Un rêve passe : la concierge balaie du sable. Il y en a toujours.',
    'Un rêve passe : un mouton regarde quelqu’un sauter une barrière.',
    'Un rêve passe : une horloge s’excuse.',
    'Un rêve passe : deux tasses. La seconde est chaude.',
    'Un rêve passe : l’ascenseur s’arrête entre deux âges.',
    'Un rêve passe : un petit garçon compte jusqu’à cent, contre un arbre. Personne ne se cache.',
  ],

  init() {
    const S = G.S, ng = S.ng.bonus;
    S.a1 = {
      total: 0, min: 0, minTot: 0, pens: 0, cap: 60, V: ng.plume ? 2 : 1,
      dogs: ng.chiens ? 4 : 0, shep: 0, flock: 0, trips: 0, fm: 1, tapPow: 1, price: 1,
      tier: 0, path: 0, N: 0, tau: 190, qual: 0.86,
      cad: 50, set: 0.7, breath: 50, nextB: 60, d: 0, tapf: 0, lastTap: -99,
      night: 1, clock: 0, extra: 0, phase: 'night', shift: 0, ev: 0, boost: 0,
      kmax: 0, knots: [], calc: 0, stars: 0, calcOpen: 0,
      offer: null, taken: {}, dream: null, nextDream: 0, pi: 0,
      nTot: 0, nMin: 0, peak: 0, F: 0, ended: 0, credit: 0,
    };
    if (ng.nuit) S.a1.qual += 0.08;
    G.seq([[0.8, '23 h 47.'], [2.2, 'Quelqu’un ne dort pas.']]);
  },
  wallet() { const a = G.S.a1; return { p: a.pens, m: a.min }; },
  pay(c) { const a = G.S.a1; if (c.p) a.pens -= c.p; if (c.m) a.min -= c.m; },

  k(id) { return G.S.a1.knots.includes(id); },
  rule() { const a = G.S.a1; return Math.min(a.night, 10); },
  len() { // durée de la nuit en minutes de jeu
    const a = G.S.a1;
    let m = this.MINS + a.extra;
    if (a.night === 1) m = 433;
    if (this.k('heure')) m += 108;
    if (this.rule() === 7) m += 60;
    return m;
  },
  speed() { return G.S.a1.night === 1 ? 433 / 210 : this.PER_MIN; }, // minutes de nuit par seconde réelle
  fcap() { const a = G.S.a1; return (a.dogs * 0.25 + a.shep * 10 * (G.has('syndicat') ? 2 : 1)) * a.fm; },
  fsup() { const a = G.S.a1; return this.FLOCK[a.flock] * this.TRIPS[a.trips] / 60; },
  flowMul() {
    const a = G.S.a1, r = this.rule();
    let m = 1;
    if (r === 9) m *= 1.5;
    if (r === 3 && a.ev > 0) m *= 2;
    if (this.k('compte')) m *= 1.4;
    if (a.boost > 0) m *= 3;
    if (a.night > 10) m *= Math.pow(1.15, a.night - 10); // les moutons connaissent le chemin : personne ne reste bloqué
    return m;
  },
  flow() { return Math.min(this.fcap(), this.fsup()) * this.flowMul(); },
  cap() { const a = G.S.a1; return a.tier ? this.TIERS[a.tier - 1].cap : 0; },
  keff() { return Math.min(this.cap(), Math.max(0, G.S.a1.F - 1)); },

  dogCost() { return Math.ceil(9 * Math.pow(1.155, G.S.a1.dogs)); },
  shepCost() { return Math.ceil(1800 * Math.pow(1.165, G.S.a1.shep)); },
  disc() { return G.S.a1.price * (this.k('nomm') ? 0.7 : 1); },
  supCost(f) { return Math.ceil(5 * Math.pow(f, 0.97) * this.disc() + 6); },
  flockCost() { const a = G.S.a1; return a.flock >= this.FLOCK.length - 1 ? Infinity : this.supCost(this.FLOCK[a.flock + 1] * this.TRIPS[a.trips] / 60); },
  tripCost() { const a = G.S.a1; return a.trips >= this.TRIPS.length - 1 ? Infinity : this.supCost(this.FLOCK[a.flock] * this.TRIPS[a.trips + 1] / 60); },
  spend(c) { const a = G.S.a1; if (!(a.min >= c)) return false; a.min -= c; return true; },

  buyDog() { if (this.spend(this.dogCost())) { const a = G.S.a1; a.dogs++; if (a.dogs === 1) G.say('Le chien ne compte pas. Il fait passer.'); if (a.dogs === 5) G.say('Cinq chiens. Le palier se demande d’où viennent les bêlements.'); return true; } return false; },
  buyShep() { if (this.spend(this.shepCost())) { G.S.a1.shep++; return true; } return false; },
  buyFlock() {
    const a = G.S.a1;
    if (!this.spend(this.flockCost())) return false;
    a.flock++;
    if (a.flock === 3) G.say('Celui-ci boite. Celui d’hier aussi.');
    if (a.flock === 5) G.say('Ils arrivent essoufflés. Le Marchand dit que c’est la race.');
    if (a.flock === 8) G.say('« Quarante mille. Je n’ai pas plus gros. Je peux passer plus souvent. »', 'm');
    return true;
  },
  buyTrip() {
    const a = G.S.a1;
    if (!this.spend(this.tripCost())) return false;
    a.trips++;
    if (a.trips === 4) G.say('« Satisfait ou réveillé. »', 'm');
    if (a.trips === 8) G.say('Le camion repart avant d’avoir fini d’arriver.');
    if (a.trips === 12) G.say('« Ne le prenez pas mal. Mais ce qui compte, c’est le troupeau. »', 'm');
    if (a.trips === 14) G.say('Cinquante-deux voyages par seconde. Le camion est toujours chaud.');
    return true;
  },
  buyTier() {
    const a = G.S.a1, T = this.TIERS[a.tier];
    if (!T || !this.spend(T.cost)) return false;
    a.tier++;
    G.say(T.dit); G.emit('tier', a.tier);
    return true;
  },
  buyOffer() {
    const a = G.S.a1, o = a.offer;
    if (!o || !this.spend(o.cost)) return false;
    const O = this.OFFERS.find(x => x.id === o.id);
    a.taken[o.id] = 1; a.offer = null; O.do(a);
    G.say('« ' + pick(['Une affaire. Pour l’un de nous deux.', 'Ni repris, ni échangé, ni expliqué.', 'Vous ne le regretterez pas. On n’aura pas le temps.', 'Je ne fais pas crédit. Le sommeil, si.']) + ' »', 'm');
    G.emit('bought', 'offre');
    return true;
  },

  tapMin() { return G.has('hautevoix') ? this.gains().m * 0.1 : G.has('voix') ? 0.1 : 0; }, // minutes gagnées par mouton compté à la main
  tap() {
    const a = G.S.a1;
    if (a.phase !== 'night') return false;
    const pow = a.tapPow + (G.has('hautevoix') ? this.flow() * 0.25 : 0);
    a.total += pow; a.nTot += pow;
    const v = this.tapMin(); a.min += v; a.minTot += v; a.nMin += v;
    a.tapf = Math.min(a.tapf + 1 / 2.5, 6);
    a.lastTap = G.S.t;
    G.S.stats.taps++;
    G.note();
    G.emit('jump', 1);
    return pow;
  },

  tick(dt) {
    const S = G.S, a = S.a1;
    if (a.phase !== 'night') return;
    const r = this.rule();
    a.tapf *= Math.exp(-dt / 2.5);
    if (a.boost > 0) a.boost -= dt;
    if (a.ev > 0) a.ev -= dt;

    // évènements de la nuit
    const m0 = a.clock;
    a.clock += dt * this.speed();
    const every = (mins, f) => { if (Math.floor(a.clock / mins) > Math.floor(m0 / mins)) f(); };
    if (r === 3) every(50, () => { a.ev = 10; a.d = Math.max(0, a.d - 0.35); G.emit('flash'); });
    if (r === 6) every(75, () => { a.N *= 0.8; G.emit('cry'); G.once('cry' + a.night, 'Il pleure. Tout l’immeuble l’écoute respirer après.'); });
    const h3 = 193 * this.len() / 493; if (r === 7 && a.clock >= h3 && m0 < h3) { G.say('Trois heures. C’est-à-dire deux heures. Personne ne proteste.'); }

    // flux
    a.F = this.flow();
    const inc = a.F * dt;
    a.total += inc; a.nTot += inc;

    // paupières d'Agnès
    const cov = Math.min(1, a.tapf + a.F);
    if (S.t >= a.nextB) {
      a.nextB = S.t + 55 + G.rnd() * 30;
      let b; do { b = 22 + G.rnd() * 60; } while (Math.abs(b - a.breath) < 14);
      a.breathTo = b; if (G.has('cadence') && !G.has('metro')) G.emit('breath');
    }
    if (a.breathTo) a.breath += (a.breathTo - a.breath) * (1 - Math.exp(-dt / 4));
    let acc = 1;
    if (G.has('metro')) acc = a.set;
    else if (G.has('cadence')) { const x = (a.cad - a.breath) / a_w(); acc = Math.exp(-x * x); }
    a.acc = acc;
    let q = a.qual;
    if (r === 5) q = Math.min(q, 0.72);
    const target = clamp(cov * acc * Math.min(1, q), 0, 1);
    a.d += (target - a.d) * (1 - Math.exp(-dt / 4));

    // voisinage
    if (a.tier) {
      const K = this.keff(), cap = this.cap();
      let sp = 0.35 + 0.65 * a.d;
      if (r === 4) sp *= a.clock < 75 ? 0.15 : 2.2;
      if (r === 8) sp *= 2;
      const path = Math.min(a.path, K);
      if (a.N < path) a.N = Math.min(path, a.N + Math.max(1, path) * dt / (this.k('chemin') ? 0.5 : 9) * Math.min(1, sp));
      else if (a.N < K) {
        const rate = Math.log(99 * Math.max(2, cap)) / a.tau;
        const n = Math.max(a.N, 1);
        a.N = Math.min(K, a.N + rate * n * (1 - n / (K * 1.01)) * sp * dt + 0.02 * dt);
      } else a.N += (K - a.N) * (1 - Math.exp(-dt / 12));
      a.peak = Math.max(a.peak, a.N);
      if (a.N >= 0.97 * cap && a.path < cap) {
        a.path = cap;
        G.say('Tout le monde dort ' + ['sur le palier', 'dans l’immeuble', 'dans la rue', 'dans le quartier', 'en ville'][a.tier - 1] + '.' + (a.tier === 2 ? ' Trente-sept.' : ''));
        G.emit('tierdone', a.tier);
      }
    }
    // monnaies
    const g = this.gains();
    a.min += g.m * dt; a.minTot += g.m * dt; a.nMin += g.m * dt;
    if (G.has('pens')) { if (a.pens < a.cap) a.pens = Math.min(a.cap, a.pens + g.p * dt); }

    // rêves de voisins, en fin de cycle
    if (a.path >= 5 && !G.quiet) {
      if (a.dream) { a.dream.t -= dt; if (a.dream.t <= 0) { a.dream = null; G.emit('dreamgone'); } }
      else if (S.t > a.nextDream && a.clock % 90 > 62 && a.d > 0.2) {
        a.dream = { t: 11, k: Math.floor(G.rnd() * 3) }; a.nextDream = S.t + 48 + G.rnd() * 40;
        G.emit('dream');
      }
    }
    this.beats();
    if (a.clock >= this.len()) this.dawn();
  },
  gains() {
    const a = G.S.a1;
    let m = this.PER_MIN * (a.d + a.N * (0.45 + 0.55 * a.d));
    if (this.rule() === 6) m *= 1.5;
    if (this.k('chanson')) m *= 1.3;
    const retard = a.night - (a.path >= 24000 ? 9 : a.path >= 900 ? 8 : a.path >= 37 ? 6 : a.path >= 5 ? 5 : 3); // coup de pouce discret à qui traîne
    if (retard > 0) m *= Math.pow(1.3, Math.min(retard, 6));
    let p = a.V * 4 * a.d * (1 - a.d);
    if (this.k('question')) p *= 1.7;
    if (this.rule() === 5) p *= 2;
    return { m, p };
  },
  catchDream() {
    const a = G.S.a1;
    if (!a.dream) return null;
    const k = a.dream.k; a.dream = null;
    G.say(this.PASS[a.pi % this.PASS.length]); a.pi++;
    const g = this.gains();
    let txt;
    if (k === 0) { const v = Math.max(20, g.m * 25); a.min += v; a.minTot += v; txt = '+' + Num.tiny(v) + ' min'; }
    else if (k === 1) { const v = Math.max(6, a.cap * 0.12); a.pens = Math.max(a.pens, Math.min(a.cap * 1.25, a.pens + v)); txt = '+' + Num.tiny(v) + ' pensées'; }
    else { a.boost = 20; txt = 'Débit ×3, 20 s'; }
    G.emit('caught', txt);
    return txt;
  },

  // dévoilements et phrases
  beats() {
    const S = G.S, a = S.a1, t = a.total;
    if (t >= 1) G.once('n1', 'Un.');
    if (t >= 11) G.once('n11', 'Ils passent la barrière. C’est tout ce qu’on leur demande.');
    if (a.d > 0.3) G.once('eye1', 'Ses paupières pèsent.');
    if (a.d > 0.62 && t > 25) { if (G.once('eye2', 'Elle a fermé les yeux. Ne changez rien.')) { S.got.min = 1; G.emit('reveal', 'min'); } }
    if (a.min >= 6 && !S.got.dogs) { S.got.dogs = 1; G.say('Un chien de berger attend devant la porte.'); G.emit('reveal', 'dogs'); }
    if (S.got.dogs && (a.dogs >= 3 && a.d < 0.55 && a.tapf < 0.5 || a.dogs >= 4)) { if (!S.got.pens) { S.got.pens = 1; G.say('À demi endormie, elle pense. C’est là que viennent les idées.'); G.emit('reveal', 'pens'); } }
    if (t >= 100 && G.once('n100', 'Compté : 100. Registre : 101.')) { S.got.reg = 1; G.emit('reveal', 'reg'); G.seq([[6, 'Il en manque un.']]); }
    if (t >= 260 && a.night >= 2) G.once('reg2', 'De ce côté-ci, on en voit un de plus.');
    if (!S.got.sup && this.fcap() >= this.fsup() * 0.99) {
      S.got.sup = 1; G.say('« Vous manquez de moutons. Je peux arranger ça. »', 'm');
      G.seq([[4, 'Le Marchand de sable. Il a un camion, un carnet de commandes, et du sable plein les poches.']]);
      G.emit('reveal', 'sup');
    }
    if (!S.got.tiers && a.night >= 2 && a.dogs >= 6) { S.got.tiers = 1; G.emit('reveal', 'tiers'); }
    if (a.night === 3 && a.clock > 200) G.once('lips', 'Ses lèvres bougent.');
    if (t >= 1e6) G.once('n1e6', 'Un million. Le registre dit un million et un.');
    if (t >= 1e9) G.once('n1e9', 'Un milliard de moutons sont passés. Personne n’a demandé où.');
    if (a.path >= 24000 && a.clock > 150) G.once('moth', 'Deux camions se sont croisés. Il n’y a qu’un camion.');
    const h = this.realHour();
    if (h && h.h === 23 && h.m === 47) G.once('vrai2347', 'Tiens. Chez vous aussi, il est 23 h 47.');
  },
  realHour() { if (G.quiet || typeof window === 'undefined') return null; const d = new Date(); return { h: d.getHours(), m: d.getMinutes() }; },

  dawn() {
    const S = G.S, a = S.a1;
    a.phase = 'dawn'; a.dream = null;
    const i = a.night - 1;
    a.card = { n: a.night, nom: this.NIGHTS[this.rule() - 1].nom, tot: a.nTot, min: a.nMin, peak: Math.floor(a.peak), txt: i < 11 ? this.DAWNS[i] : this.DAWNS[11] };
    G.say('7 h 00. Le réveil. Tout le monde se lève en même temps.');
    G.emit('dawn');
  },
  // knots : liste d'identifiants choisis
  nextNight(knots) {
    const a = G.S.a1;
    if (a.phase !== 'dawn') return;
    a.night++; a.clock = 0; a.extra = 0; a.N = 0; a.d = 0; a.tapf = 0; a.nTot = 0; a.nMin = 0; a.peak = 0; a.boost = 0; a.ev = 0;
    a.calc = 0; a.dream = null; a.phase = 'night'; a.card = null;
    a.knots = (knots || []).slice(0, a.kmax);
    const T = this.NIGHTS[this.rule() - 1];
    G.say('23 h 47. ' + (a.night === 2 ? 'Si elle s’endort maintenant, il lui reste sept heures treize.' : a.night === 4 ? 'Sept heures treize, si elle s’endort maintenant.' : T.nom + '.'));
    if (T.dit) G.say(T.dit);
    // offre du soir
    a.offer = null;
    if (G.has('sup')) {
      const pool = this.OFFERS.filter(o => !a.taken[o.id] && a.night >= o.min);
      if (pool.length) {
        const o = pool[0].id === 'borgne' || a.night < 4 ? pool[0] : pick(pool);
        const base = Math.max(40, this.PER_MIN * Math.max(1, a.path) * 340);
        a.offer = { id: o.id, cost: Math.ceil(base * o.k * this.disc()) };
      }
    }
    G.emit('night', a.night);
  },

  // --- calcul mental : le compte est bon ---
  calcReady() { const a = G.S.a1; return G.has('calc') && !a.calc && a.phase === 'night'; },
  calcDone(ecart) {
    const a = G.S.a1; if (a.calc) return null;
    a.calc = 1;
    if (ecart === 0) {
      a.stars++; const v = a.cap * 0.6; a.pens += v;
      G.say(a.stars === 1 ? 'Le compte est bon. Il ne l’a jamais été aussi longtemps.' : 'Le compte est bon.');
      return v;
    }
    if (ecart <= 5) { const v = a.cap * 0.25; a.pens += v; G.say('À ' + ecart + ' près. Elle se retourne.'); return v; }
    G.say('Loin du compte. Elle recommence, évidemment.');
    return 0;
  },

  end() { // passer la barrière
    const a = G.S.a1;
    G.S.legacy = { sheep: Math.floor(a.total), min: a.minTot, dogs: a.dogs, nights: a.night, taken: a.taken };
    G.S.ended1 = Math.floor(a.total);
  },

  away(sec) {
    const a = G.S.a1;
    if (a.phase !== 'night') return null;
    const t0 = a.total, m0 = a.min, n0 = a.night;
    let left = Math.min(sec, 700), dt = 0.5; // au plus jusqu'à l'aube
    while (left > 0 && a.phase === 'night') { G.tick(dt); left -= dt; }
    return { sec, sheep: a.total - t0, min: a.min - m0, dawn: a.phase === 'dawn' };
  },
};
function a_w() { return 15 + (G.has('patience') ? 9 : 0); }
G.acts[1] = A1;

G.addIdeas([
  { id: 'voix', act: 1, nom: 'À voix basse', txt: 'Compter plus doucement. Chaque mouton en cache un autre.', eff: 'À la main : ×2, et un peu de sommeil', cost: { p: 12 }, when: () => G.has('pens'), do: () => { G.S.a1.tapPow = 2; } },
  { id: 'cadence', act: 1, nom: 'Compter à son rythme', txt: 'Elle respire. Accordez-vous à son souffle. Ou pas : c’est entre les deux qu’elle pense.', eff: 'Règle la cadence', cost: { p: 20 }, when: () => G.has('pens') && G.S.a1.dogs >= 4, do: () => { G.S.a1.nextB = G.S.t + 40; } },
  { id: 'carnet1', act: 1, nom: 'Un carnet sur la table de nuit', txt: 'Pour noter les idées avant qu’elles ne s’endorment.', eff: 'Carnet : 60 → 150', cost: { p: 32 }, when: () => G.has('pens') && G.S.a1.pens >= 18, do: () => { G.S.a1.cap = 150; } },
  { id: 'barriere', act: 1, nom: 'Abaisser la barrière', txt: 'D’un barreau. Les vieux ne passaient plus.', eff: 'Moutons par chien ×1,6', cost: { p: 55 }, when: () => G.S.a1.dogs >= 5, do: () => { G.S.a1.fm *= 1.6; } },
  { id: 'volets', act: 1, nom: 'Fermer les volets', txt: 'Il restait un trait de lumière. Elle ne regardait que lui.', eff: 'Paupières +8 %', cost: { p: 80 }, when: () => G.has('carnet1'), do: () => { G.S.a1.qual += 0.08; } },
  { id: 'calc', act: 1, nom: 'Calcul mental', txt: 'Six plaques, une cible. Son père faisait ça devant la télévision.', eff: 'Un tirage par nuit', cost: { p: 95 }, when: () => G.has('carnet1') && G.S.a1.night >= 2, say: 'Le compte est bon, disait-il. Il ne disait pas lequel.' },
  { id: 'front', act: 1, nom: 'Deux de front', txt: 'La barrière est assez large. Il suffisait de le leur dire.', eff: 'Moutons par chien ×2', cost: { p: 120 }, when: () => G.has('barriere') && G.S.a1.tier >= 1, do: () => { G.S.a1.fm *= 2; } },
  { id: 'carnet2', act: 1, nom: 'Un carnet plus épais', txt: 'Les marges du premier étaient pleines de moutons.', eff: 'Carnet : 150 → 420', cost: { p: 140 }, when: () => G.has('front') || G.S.a1.pens >= 120, do: () => { G.S.a1.cap = 420; } },
  { id: 'question', act: 1, nom: 'La question de trois heures', txt: 'A-t-elle fermé le gaz ? Elle n’a pas le gaz.', eff: 'Pensées ×2', cost: { p: 170 }, when: () => G.has('carnet2'), do: () => { G.S.a1.V *= 2; } },
  { id: 'metro', act: 1, nom: 'Métronome', txt: 'Il suivra son souffle à votre place. Vous n’aurez plus qu’à choisir : la laisser penser, ou lui fermer les yeux.', eff: 'Accord automatique', cost: { p: 230 }, when: () => G.has('carnet2') && G.S.a1.night >= 3, do: () => { G.S.a1.set = 0.75; }, say: 'Il bat dans le noir. Elle croit que c’est elle.' },
  { id: 'baille1', act: 1, nom: 'Le bâillement est contagieux', txt: 'Vous venez peut-être de bâiller en lisant ceci.', eff: 'Le voisinage s’endort plus vite', cost: { p: 280 }, when: () => G.S.a1.tier >= 1 && G.has('carnet2'), do: () => { G.S.a1.tau *= 0.72; } },
  { id: 'mouchoir', act: 1, nom: 'Un nœud à son mouchoir', txt: 'Pour se souvenir d’une chose. À chaque nœud, on en oublie une autre.', eff: 'Un nœud par nuit', cost: { p: 330 }, when: () => G.S.a1.night >= 3 && G.has('carnet2'), do: () => { G.S.a1.kmax = 1; G.S.a1.knots = []; }, say: 'Le nœud se choisit au crépuscule, avant de se coucher.' },
  { id: 'berger', act: 1, nom: 'Engager un berger', txt: 'Il dit qu’il ne dort jamais. C’est la seule question qu’on lui a posée.', eff: 'Débloque les bergers', cost: { p: 380 }, when: () => G.S.a1.tier >= 2 && G.S.a1.dogs >= 14, do: () => { G.emit('reveal', 'shep'); } },
  { id: 'carnet3', act: 1, nom: 'Le dos des enveloppes', txt: 'Le carnet déborde. Elle écrit sur les factures. Personne ne les ouvrait.', eff: 'Carnet : 420 → 1 300', cost: { p: 400 }, when: () => G.has('question') && G.S.a1.tier >= 2, do: () => { G.S.a1.cap = 1300; } },
  { id: 'saute', act: 1, nom: 'Saute-mouton', txt: 'Chaque mouton saute la barrière et le mouton précédent.', eff: 'Moutons par chien et par berger ×2,5', cost: { p: 560 }, when: () => G.has('front') && G.S.a1.tier >= 2, do: () => { G.S.a1.fm *= 2.5; } },
  { id: 'neuf', act: 1, nom: 'Preuve par neuf', txt: 'Le calcul est juste. C’est la réalité qui a un reste.', eff: 'Moutons par chien ×1,35', cost: { p: 300 }, when: () => G.S.a1.stars >= 1, do: () => { G.S.a1.fm *= 1.35; } },
  { id: 'hautevoix', act: 1, nom: 'Compter pour tout l’immeuble', txt: 'Chaque mouton compté à la main vaut un quart de seconde de troupeau.', eff: 'À la main : le compte suit le troupeau, et rapporte des minutes', cost: { p: 620 }, when: () => G.has('berger') },
  { id: 'accord', act: 1, nom: 'Accord-cadre avec le Marchand', txt: 'Quarante pages. Il a paraphé toutes les pages, sauf une.', eff: 'Livraisons 35 % moins chères', cost: { p: 760 }, when: () => G.S.a1.trips + G.S.a1.flock >= 9, do: () => { G.S.a1.price *= 0.65; }, say: '« Page 23. Ce n’est rien. Une question d’origine. »' },
  { id: 'demi', act: 1, nom: 'Demi-sommeil', txt: 'L’heure où l’on résout tout, et où l’on ne note rien.', eff: 'Pensées ×2,5', cost: { p: 900 }, when: () => G.has('carnet3'), do: () => { G.S.a1.V *= 2.5; } },
  { id: 'baille2', act: 1, nom: 'Bâiller au téléphone', txt: 'Le standard de la mairie s’est tu à 0 h 12.', eff: 'Le voisinage s’endort plus vite', cost: { p: 1050 }, when: () => G.has('baille1') && G.S.a1.tier >= 3, do: () => { G.S.a1.tau *= 0.68; } },
  { id: 'panurge', act: 1, nom: 'Moutons de Panurge', txt: 'Il suffit de convaincre le premier.', eff: 'Moutons par chien et par berger ×4', cost: { p: 1200 }, when: () => G.has('saute') && G.S.a1.tier >= 3, do: () => { G.S.a1.fm *= 4; }, say: 'Le premier a sauté. Les autres n’ont pas demandé pourquoi.' },
  { id: 'carnet4', act: 1, nom: 'Les murs', txt: 'Il restait les murs. À partir d’un mètre vingt.', eff: 'Carnet : 1 300 → 4 200', cost: { p: 1250 }, when: () => G.has('demi') && G.S.a1.tier >= 3, do: () => { G.S.a1.cap = 4200; } },
  { id: 'noeud2', act: 1, nom: 'Deux coins du mouchoir', txt: 'Il en reste deux. Elle les garde pour plus tard.', eff: 'Deux nœuds par nuit', cost: { p: 1600 }, when: () => G.has('mouchoir') && G.has('carnet4'), do: () => { G.S.a1.kmax = 2; } },
  { id: 'doigts', act: 1, nom: 'Compter sur ses doigts', txt: 'Dix. Elle vérifie. Dix.', eff: 'Moutons par chien et par berger ×1,4', cost: { p: 1500 }, when: () => G.S.a1.stars >= 2 && G.has('carnet4'), do: () => { G.S.a1.fm *= 1.4; } },
  { id: 'radio', act: 1, nom: 'La radio de nuit', txt: 'Une voix lit la météo marine. Douze mille personnes ferment les yeux sur « Dogger, Fisher ».', eff: 'Le voisinage s’endort plus vite', cost: { p: 1900 }, when: () => G.has('baille2') && G.S.a1.tier >= 4, do: () => { G.S.a1.tau *= 0.62; } },
  { id: 'cloture', act: 1, nom: 'Supprimer la barrière', txt: 'On l’a enlevée mardi. Ils sautent quand même.', eff: 'Moutons par chien et par berger ×5', cost: { p: 2400 }, when: () => G.has('panurge') && G.S.a1.tier >= 4, do: () => { G.S.a1.fm *= 5; }, say: 'Ils sautent quand même. L’habitude.' },
  { id: 'syndicat', act: 1, nom: 'Le syndicat des bergers', txt: 'Ils réclament des lits. On leur explique que non.', eff: 'Bergers ×2', cost: { p: 1900 }, when: () => G.S.a1.shep >= 24 && G.has('carnet4'), say: 'Les bergers ont obtenu des lits. Personne ne s’en sert.' },
  { id: 'camions', act: 1, nom: 'Compter par camions', txt: 'On ne compte plus les moutons. On compte les camions, et on multiplie.', eff: 'Moutons par chien et par berger ×3', cost: { p: 2800 }, when: () => G.S.a1.tier >= 5, do: () => { G.S.a1.fm *= 3; }, say: 'Le chauffeur refuse de descendre. Il dit qu’il est très attendu, derrière.' },
  { id: 'inventaire', act: 1, nom: 'L’inventaire', txt: 'Deux millions de moutons à la seconde. Il serait temps de compter ceux qui sont passés.', eff: 'Vérifier', cost: { p: 3000 }, when: () => G.S.a1.path >= 2100000, say: () => Num.of(Math.floor(G.S.a1.total), 'moutons') + ' sont passés de l’autre côté. Personne ne les a vus revenir.', do: () => { G.seq([[5, '« L’autre côté ? Il n’y a rien, de l’autre côté. De l’herbe. »'], [5, { say: 'Le Marchand regarde ses chaussures. Il y a de l’herbe dessus.' }]]); } },
  { id: 'passer', act: 1, nom: 'Passer la barrière', txt: 'Vous ne l’avez jamais fait. C’est pourtant tout ce qu’on leur demande.', eff: '', cost: {}, when: () => G.has('inventaire') && !G.S.queue.length, do: () => { A1.end(); G.S.goto = 2; } },
]);
