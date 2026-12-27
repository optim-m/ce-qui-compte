/* Acte V — Ouvre-moi ta porte. La descente, zéro, et une minute. */
const STAIRS = [
  { h: 'ε<sub>0</sub>', b: 'Descendre' },
  { h: 'ω<sup>ω<sup>ω</sup></sup>', b: 'Descendre', say: 'La première marche est toujours la plus haute.' },
  { h: 'ω<sup>ω</sup>', b: 'Descendre', say: ['« La note est infinie. Je vous la fais à un près. » Il baisse le rideau de l’hôtel.', 'm'] },
  { h: '', b: 'Descendre', ask: 'exp', say: 'Il faut remplacer un oméga par un nombre. N’importe lequel. C’est vous qui choisissez.' },
  { h: 'ω<sup>2</sup>·9 + ω·4', b: 'Descendre', say: 'Les rêves sont rendus à leurs propriétaires. Les dents aussi.' },
  { h: 'ω<sup>2</sup>·4 + ω·7', b: 'Descendre', say: 'Le boulanger allume le four. Il a rêvé de pain. Il ne dira pas de qui.' },
  { h: 'ω<sup>2</sup>', b: 'Descendre', say: 'L’infirmière éteint une veilleuse, puis la rallume.' },
  { h: 'ω·12 + 5', b: 'Descendre', say: 'Le phare se remet à tourner. Un bateau l’attendait.' },
  { h: 'ω·3', b: 'Descendre', say: 'Le développeur relit la dernière ligne. Il commence à zéro, maintenant.' },
  { h: 'ω·2', b: 'Descendre', say: 'Dix-huitième lever de soleil. L’astronaute appelle. Quelqu’un répond.' },
  { h: 'ω', b: 'Descendre', say: 'Le loup s’est réveillé le premier. Il a fait le tour des moutons, et il est parti sans compter.' },
  { h: '', b: 'Descendre', ask: 'n', say: 'Le dernier oméga. À sa place, un nombre. Un vrai.' },
];
const A5 = {
  MIN: 60000,
  init() {
    const S = G.S;
    S.a5 = { step: 0, phase: 'down', n: 0, n0: 0, exp: 0, ask: null, t: 0, z: 0, fails: 0, last: 0, touched: 0, hint: 0, deal: 0, slept: 0 };
    G.emit('act5');
    G.say('Vous montiez depuis un moment. Descendre va plus vite. Ça ne se voit pas d’en haut.');
  },
  wallet() { return {}; }, pay() {},
  html() {
    const a = G.S.a5;
    if (a.phase === 'down') {
      if (a.step === 3) return 'ω<sup>' + (a.exp ? Num.tiny(a.exp) : '?') + '</sup>';
      if (a.step >= 11) return a.n0 ? Num.full(a.n) : '?';
      return STAIRS[a.step].h;
    }
    return Num.full(a.n);
  },
  stepDown() {
    const S = G.S, a = S.a5;
    if (a.phase !== 'down' || a.ask) return false;
    if (a.step >= 11) return false;
    a.step++; S.stats.taps++;
    const s = STAIRS[a.step];
    if (Array.isArray(s.say)) G.say(s.say[0], s.say[1]); else if (s.say) G.say(s.say);
    if (s.ask) a.ask = s.ask;
    G.emit('stair', a.step);
    return true;
  },
  answer(n) {
    const a = G.S.a5; if (!a.ask) return;
    if (a.ask === 'exp') { a.exp = n; G.say(n > 1e6 ? 'Un milliard. Vous verrez : ça ne change rien.' : n > 100 ? 'Mille. C’est un nombre raisonnable. On arrivera au même endroit.' : 'Trois. Vous êtes pressé, ou vous avez compris.'); }
    else { a.n0 = n; a.n = n; a.phase = 'fall'; a.t = 0; G.say(n > 10 ? 'On rentre les moutons. Par troupeaux entiers. Les derniers, un par un.' : 'On rentre les moutons. Un par un.'); G.emit('fall'); }
    a.ask = null;
  },
  tick(dt) {
    const S = G.S, a = S.a5;
    if (a.phase === 'fall') {
      a.t += dt;
      const D = a.n0 <= 10 ? 5 : 9, x = clamp(a.t / D, 0, 1);
      // descente en logarithme : les grands nombres fondent, les petits s'attardent
      a.n = x >= 1 ? 0 : Math.max(1, Math.floor(Math.pow(a.n0, 1 - x) + (a.n0 <= 10 ? (a.n0 - 1) * (1 - x) * 0.4 : 0)));
      if (a.n > a.n0) a.n = a.n0;
      if (x >= 1) {
        a.n = 0; a.phase = 'zero'; a.z = 0;
        G.seq([[3, 'Il n’en reste pas un. Le pré est vide.'], [5, 'Il reste moi. Je n’ai sauté qu’une fois. C’était pour être compté.'], [6, { ev: 'blackgo' }]]);
      }
    } else if (a.phase === 'zero' && a.gone) {
      a.z += dt;
      if (a.z > 40 && a.hint < 1) { a.hint = 1; G.say('« Pas dans le pré. »', 'm'); }
      if (a.z > 75 && a.hint < 2) { a.hint = 2; G.say('« Plus haut. »', 'm'); }
      if (a.z > 110 && a.hint < 3) { a.hint = 3; G.emit('pulse'); }
    }
  },
  touchCounter() { // la seule chose jamais touchable
    const S = G.S, a = S.a5;
    if (a.phase !== 'zero' || !a.gone) return false;
    a.phase = 'one'; a.n = 1; S.stats.taps++;
    G.emit('one');
    G.seq([[9, { ev: 'reg2' }], [5, 'Tant qu’on compte, il en manque un.'], [6, { say: '« Vous me la rendez ? Elle a servi. »', cls: 'h' }], [2, { ev: 'minbtn' }]]);
    return true;
  },
  // la minute : mesurée à l'horloge réelle
  begin(now) { const a = G.S.a5; if (a.phase !== 'ready') return; a.phase = 'minute'; a.last = now; a.t0 = now; G.emit('minute'); },
  poke(now) { // un doigt sur l'écran pendant la minute
    const S = G.S, a = S.a5; if (a.phase !== 'minute') return false;
    if (now < a.last) a.last = now; // l'horloge du téléphone a reculé
    if (now - a.last < 1500) return false;
    if (now - a.last >= this.MIN) { this.finish(now, true); return false; }
    a.n++; a.fails++; S.stats.minuteFails++; S.stats.taps++; a.last = now;
    G.emit('poke', a.fails);
    return true;
  },
  watch(now, back) { const a = G.S.a5; if (a && now < a.last) a.last = now; if (a && a.phase === 'minute' && now - a.last >= this.MIN) { this.finish(now, back && now - a.last > this.MIN + 4000); return true; } return false; },
  finish(now, slept) { const a = G.S.a5; a.phase = 'end'; a.slept = slept ? 1 : 0; a.dur = now - a.last; G.S.ng.done = (G.S.ng.done || 0) + 1; G.emit('end', a.slept); },
  accept() { const a = G.S.a5; if (a.phase !== 'minute') return; a.deal = 1; a.phase = 'deal'; G.emit('deal'); },
  // nouvelle nuit : l'état repart, le bonus reste
  again(bonus) {
    const o = G.S, n = G.fresh((o.gen || 0) + 1);
    n.ng = { bonus: Object.assign({}, o.ng.bonus), done: o.ng.done || 0 };
    if (bonus) n.ng.bonus[bonus] = 1;
    n.id = o.id; n.old = o.old || []; n.opt = o.opt; n.past = { t: (o.past ? o.past.t : 0) + o.t, taps: (o.past ? o.past.taps : 0) + o.stats.taps };
    G.S = n; A1.init(); G.emit('act', 1);
    return n;
  },
  away() { return null; },
};
G.acts[5] = A5;
G.fx.blackgo = () => { G.S.a5.gone = 1; G.emit('blackgo'); };
G.fx.reg2 = () => { G.S.a5.reg = 2; G.emit('reg2'); };
G.fx.minbtn = () => { G.S.a5.phase = 'ready'; G.emit('minbtn'); };
