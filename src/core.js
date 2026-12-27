/* Noyau : état, journal, séquences, idées, sauvegarde encodée. Aucun accès au DOM ici. */
const G = {
  S: null,
  q: [],            // évènements à destination de l'interface
  quiet: false,     // vrai pendant la simulation d'absence
  rnd: Math.random,
  acts: {},
  ideas: [],        // toutes les idées, tous actes
  ideaById: {},
  fx: {},           // évènements différés nommés (séquences)

  fresh(gen = 0) {
    return {
      v: 1, id: Math.random().toString(36).slice(2, 12), old: [], gen, act: 1, t: 0, saved: 0,
      log: [], queue: [], got: {}, vis: [], seen: {},
      dots: 0,
      stats: { taps: 0, black: 0, away: 0, awayMs: 0, lost: 0, snooze: 0, spared: 0, counter: 0, dives: 0, minuteFails: 0 },
      map: {},      // empreinte des doigts : "x,y" -> nombre
      opt: { snd: 1, amb: 1 },
      ng: { bonus: {}, done: 0 },
      a1: null, a2: null, a3: null, a4: null, a5: null,
    };
  },

  start(state) {
    this.S = state || this.fresh();
    const a = this.acts[this.S.act];
    if (!this.S['a' + this.S.act]) a.init();
  },

  emit(type, data) { this.q.push({ type, data }); if (this.q.length > 400) this.q.splice(0, 200); },

  // journal
  say(text, cls) {
    const S = this.S;
    S.log.push(cls ? [text, cls] : [text]);
    if (S.log.length > 160) S.log.splice(0, S.log.length - 160);
    this.emit('say', { text, cls });
  },
  // une phrase dite une seule fois dans la partie
  once(key, text, cls) {
    if (this.S.seen[key]) return false;
    this.S.seen[key] = 1;
    if (text) this.say(text, cls);
    return true;
  },

  // séquence : [[délai cumulé en s, texte ou {ev,arg}], …]
  seq(list) {
    let at = this.S.t;
    for (const [d, what] of list) {
      at += d;
      this.S.queue.push(typeof what === 'string' ? { at, say: what } : Object.assign({ at }, what));
    }
  },
  runQueue() {
    const S = this.S;
    if (!S.queue.length) return;
    let guard = 0;
    while (S.queue.length && guard++ < 100) {
      let i = 0;
      for (let k = 1; k < S.queue.length; k++) if (S.queue[k].at < S.queue[i].at) i = k;
      if (S.queue[i].at > S.t) break;
      const e = S.queue.splice(i, 1)[0];
      if (e.say) this.say(e.say, e.cls);
      if (e.ev) { const f = this.fx[e.ev]; if (f) f(e.arg); }
    }
  },

  tick(dt) {
    const S = this.S;
    S.t += dt;
    this.runQueue();
    const a = this.acts[S.act];
    a.tick(dt);
    this.scanIdeas();
  },

  // ---- idées ----
  addIdeas(list) { for (const i of list) { this.ideas.push(i); this.ideaById[i.id] = i; } },
  scanIdeas() {
    const S = this.S;
    for (const i of this.ideas) {
      if (i.act !== S.act || S.got[i.id] || S.vis.includes(i.id)) continue;
      if (i.when()) { S.vis.push(i.id); this.emit('idea', i.id); }
    }
  },
  price(i) { return typeof i.cost === 'function' ? i.cost() : i.cost; },
  canBuy(i) {
    if (!i || this.S.got[i.id] || !this.S.vis.includes(i.id)) return false;
    if (i.ok && !i.ok()) return false;
    const c = this.price(i), w = this.acts[this.S.act].wallet();
    for (const k in c) if (!(w[k] >= c[k] - 1e-9)) return false;
    return true;
  },
  buyIdea(id) {
    const i = this.ideaById[id];
    if (!this.canBuy(i)) return false;
    this.acts[this.S.act].pay(this.price(i));
    if (!i.repeat) { this.S.got[id] = 1; }
    this.S.vis = this.S.vis.filter(x => x !== id);
    if (i.say) this.say(typeof i.say === 'function' ? i.say() : i.say);
    this.emit('bought', id);
    i.do && i.do();
    return true;
  },
  has(id) { return !!this.S.got[id]; },

  toAct(n) {
    const S = this.S;
    S.act = n; S.goto = 0; S.vis = []; S.queue = [];
    this.acts[n].init();
    this.emit('act', n);
  },

  // ---- mélodie : 10 notes, puis un vide ----
  note() {
    const S = this.S;
    const i = S.dots;
    S.dots = (S.dots + 1) % 11;
    this.emit('note', i); // i === 10 : silence
  },

  // ---- sauvegarde ----
  encode(state) {
    return JSON.stringify(state, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? { $n: String(v) } : v);
  },
  decode(text) {
    // un texte de sauvegarde peut venir d'ailleurs : aucune balise ne doit atteindre la page
    return JSON.parse(text, (k, v) => typeof v === 'string' ? v.replace(/</g, '‹') : v && typeof v === 'object' && '$n' in v ? Number(v.$n) : v);
  },
  // compare deux parties : la plus avancée gagne
  better(a, b) {
    if (!a) return b; if (!b) return a;
    if ((a.gen || 0) !== (b.gen || 0)) return (a.gen || 0) > (b.gen || 0) ? a : b;
    if (a.act !== b.act) return a.act > b.act ? a : b;
    return (b.t || 0) > (a.t || 0) ? b : a;
  },
  // partie d'ici face à celle du compte : 'ici', 'la' (remplacer) ou 'demander'
  choix(ici, la) {
    if (!la) return 'ici'; if (!ici) return 'la';
    const peu = s => s.t < 60 && s.act === 1 && !(s.gen > 0);
    if (ici.id === la.id) return this.better(ici, la) === la ? 'la' : 'ici';
    if ((ici.old || []).includes(la.id) || peu(la)) return 'ici'; // effacée ou remplacée ici, exprès
    return peu(ici) ? 'la' : 'demander';
  },
  // `n` prend la place de `o` par décision du joueur
  remplace(n, o) { const x = [...(n.old || []), ...(o.old || []), o.id, n.id]; n.id = this.fresh().id; n.old = [...new Set(x)].filter(Boolean).slice(-12); return n; },
  valid(s) { return !!(s && s.v === 1 && s.act >= 1 && s.act <= 5 && s['a' + s.act] && s.got && Array.isArray(s.log)); },

  // absence : chaque acte décide ce qu'il rattrape
  away(sec) {
    const S = this.S;
    if (sec < 3) return null;
    S.stats.away++; S.stats.awayMs += sec * 1000;
    const a = this.acts[S.act];
    if (!a.away) return null;
    this.quiet = true;
    let r = null;
    try { r = a.away(sec); } finally { this.quiet = false; }
    return r;
  },
};
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const pick = a => a[Math.floor(G.rnd() * a.length)];
