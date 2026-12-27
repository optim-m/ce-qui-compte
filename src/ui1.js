/* Acte I : la chambre. */
const OU = ['', 'le palier', 'l’immeuble', 'la rue', 'le quartier', 'la ville'];
UI.acts[1] = {
  sh: H => { const g = G.S.got; return !g.min ? H * 0.60 : !g.dogs ? H * 0.52 : clamp(H * 0.30, 186, 280); },
  clock() { const a = G.S.a1; if (A1.k('heure') && a.phase === 'night') return '--:--'; if (a.phase !== 'night') return '07:00'; const r = A1.rule(); let m = a.clock * (433 + (r === 7 ? 60 : 0)) / A1.len(); if (r === 7 && m >= 193) m -= 60; m = Math.floor(23 * 60 + 47 + m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  counter() {
    const a = G.S.a1, cache = A1.k('compte') && a.phase === 'night';
    return { n: cache ? null : Math.floor(a.total + 1e-6), html: cache ? '?' : null, max: 72,
      sous: a.total < 1 ? '' : (a.total < 1.99 && !cache ? 'mouton' : 'moutons') + (a.F > 0 ? ' · ' + Num.short(a.F, 1) + ' par seconde' : ''),
      reg: G.S.got.reg && cache ? 'Registre : ?, plus un' : '', regn: G.S.got.reg && !cache };
  },
  button: { vis: () => G.S.a1.phase === 'night', label: () => 'Compter' + (G.S.a1.total < 3 ? ' un mouton' : ''), sub: () => { const a = G.S.a1, p = a.tapPow + (G.has('hautevoix') ? A1.flow() * 0.25 : 0); const v = A1.tapMin(); return p > 1 ? '+' + Num.tiny(p) + (v ? ' · +' + Num.tiny(v) + ' min' : '') : ''; }, tap: () => A1.tap() },
  ideasOn: () => G.has('pens'),
  build(B) {
    // jauge et monnaies
    const J = UI.gauge(10), jl = el('span', '', 'Paupières'), jb = el('b'), w = el('div', 'plein', jl, J.g, jb);
    const m = UI.stat('minutes'), p = UI.stat('pensées'); $('stats').append(w, m.d, p.d);
    B(() => {
      const a = G.S.a1, g = G.has('min') || G.has('pens') ? A1.gains() : null;
      UI.vis(w, G.S.seen.eye1); J.set(a.d, G.has('pens') ? 0.5 : null); txt(jb, a.d < 0.08 ? 'grandes ouvertes' : a.d < 0.35 ? 'lourdes' : a.d < 0.65 ? 'demi-sommeil' : a.d < 0.9 ? 'closes' : 'cousues');
      if (UI.vis(m.d, G.has('min'))) UI.layout(); if (g) { txt(m.d.childNodes[1], Math.floor(a.min) < 2 ? ' minute ' : ' minutes '); txt(m.b, Num.tiny(Math.floor(a.min))); txt(m.sp, '+' + Num.tiny(a.phase === 'night' ? g.m : 0) + '/s'); }
      UI.vis(p.d, G.has('pens')); if (g) { txt(p.b, A1.k('question') ? '?' : Num.tiny(Math.floor(a.pens)) + '/' + Num.tiny(a.cap)); txt(p.sp, a.pens >= a.cap ? 'plein' : '+' + Num.dec(a.phase === 'night' ? g.p : 0, 1) + '/s'); }
    });
  },
  tabs: [
    { id: 'troupeau', nom: 'Troupeau', vis: () => G.has('dogs'),
      hot: () => { const a = G.S.a1; return !!(a.offer && a.min >= a.offer.cost); },
      build(root, B) {
        // cadence
        const c1 = el('div'), c2 = el('div'); root.append(c1, c2);
        const et = el('b'), l1 = el('div', 'lig', el('span', '', 'Votre rythme, le sien'), et); c1.append(l1);
        const u1 = UI.slider(c1, { nom: 'Cadence', get: () => G.S.a1.cad / 100, set: v => { G.S.a1.cad = v * 100; }, a: 'plus lent', b: 'plus vite', val: () => Math.round(G.S.a1.cad) + ' par minute', zone: () => { if (A1.k('chanson')) return null; const b = G.S.a1.breath / 100, w = a_w() / 100 * 0.62; return [b - w, b + w]; } });
        c1.append(el('p', 'note', 'Dans son souffle, elle s’endort. Un peu à côté, elle pense.'));
        const e2 = el('b'); c2.append(el('div', 'lig', el('span', '', 'Le métronome'), e2));
        const u2 = UI.slider(c2, { nom: 'Métronome', get: () => G.S.a1.set, set: v => { G.S.a1.set = v; }, a: 'la laisser penser', b: 'lui fermer les yeux', val: () => '' });
        B(() => {
          const a = G.S.a1, met = G.has('metro'); UI.vis(c1, G.has('cadence') && !met); UI.vis(c2, met);
          if (met) { u2(); const g = A1.gains(); txt(e2, '+' + Num.tiny(g.m) + ' min · +' + Num.dec(g.p, 1) + ' pensées /s'); }
          else { u1(); const x = a.acc == null ? 1 : a.acc; txt(et, x > 0.93 ? 'à l’unisson' : x > 0.6 ? 'presque' : x > 0.25 ? 'à côté' : 'à contretemps'); }
        });
        // quand un chien de plus ne servirait à rien, le dire
        const trop = () => { const a = G.S.a1; return a.tier && a.tier < 5 && a.path >= A1.cap() && A1.flow() - 1 >= A1.cap() ? 'Assez de moutons pour les voisins d’ici. Voyez plus loin.' : G.has('sup') && A1.fcap() >= A1.fsup() ? 'Il n’y a plus de moutons à faire passer. Voyez le Marchand, plus bas.' : ''; };
        UI.row(root, B, { nom: 'Chien de berger', n: () => G.S.a1.dogs ? '× ' + G.S.a1.dogs : '', dit: () => { if (trop()) return trop(); const x = 0.25 * G.S.a1.fm * A1.flowMul(); return (x < 10 ? Num.dec(x, 2) : Num.short(x, 1)) + (x >= 2 ? ' moutons' : ' mouton') + ' par seconde, chacun'; }, cost: () => A1.dogCost(), show: k => A1.k('chemin') ? '?' : Num.tiny(k), unit: 'minutes', can: () => G.S.a1.min >= A1.dogCost(), buy: () => A1.buyDog(), hold: true });
        UI.row(root, B, { nom: 'Berger', n: () => G.S.a1.shep ? '× ' + G.S.a1.shep : '', dit: () => trop() || Num.of(10 * G.S.a1.fm * A1.flowMul() * (G.has('syndicat') ? 2 : 1), 'moutons par seconde, chacun', 1), vis: () => G.has('berger'), cost: () => A1.shepCost(), unit: 'minutes', can: () => G.S.a1.min >= A1.shepCost(), buy: () => A1.buyShep(), hold: true });
        const h = el('h2', '', 'Le Marchand de sable'), info = el('p', 'note'); root.append(h, info);
        const cache = f => A1.k('nomm') ? 'Il ne dit pas ce que c’est.' : f();
        UI.row(root, B, { nom: () => A1.k('nomm') ? 'Quelque chose' : 'Plus de têtes', n: () => A1.k('nomm') ? '' : Num.group(String(A1.FLOCK[G.S.a1.flock])), dit: () => cache(() => { const a = G.S.a1, x = A1.FLOCK[a.flock + 1]; return x ? 'Prochain troupeau : ' + Num.group(String(x)) + ' moutons par voyage' : 'Quarante mille. Il n’a pas plus gros.'; }), vis: () => G.has('sup'), cost: () => A1.flockCost(), unit: 'minutes', can: () => G.S.a1.min >= A1.flockCost(), buy: () => A1.buyFlock() });
        UI.row(root, B, { nom: () => A1.k('nomm') ? 'Autre chose' : 'Plus de voyages', n: () => A1.k('nomm') ? '' : Num.group(String(A1.TRIPS[G.S.a1.trips])) + ' /min', dit: () => cache(() => { const a = G.S.a1, x = A1.TRIPS[a.trips + 1]; return x ? 'Passer à ' + Num.group(String(x)) + ' voyages par minute' : 'Le camion ne s’arrête plus.'; }), vis: () => G.has('sup'), cost: () => A1.tripCost(), unit: 'minutes', can: () => G.S.a1.min >= A1.tripCost(), buy: () => A1.buyTrip() });
        const of = () => { const o = G.S.a1.offer; return o && A1.OFFERS.find(x => x.id === o.id); };
        UI.row(root, B, { nom: () => (of() || {}).nom || '', dit: () => { const o = of(); return o ? o.dit + ' ' + o.eff + '.' : ''; }, vis: () => !!of() && G.S.a1.phase === 'night', cost: () => (G.S.a1.offer || {}).cost, unit: 'ce soir', can: () => G.S.a1.offer && G.S.a1.min >= G.S.a1.offer.cost, buy: () => A1.buyOffer() });
        B(() => { const s = G.has('sup'); UI.vis(h, s); UI.vis(info, s); if (s) { const f = A1.flowMul(), c = A1.fcap() * f, u = A1.fsup() * f; txt(info, c >= u ? 'Il livre ' + Num.of(u, u < 2 ? 'mouton par seconde' : 'moutons par seconde', 1) + '. Vos chiens pourraient en faire passer ' + Num.short(c, 1) + ' : il manque des moutons.' : 'Il livre ' + Num.of(u, u < 2 ? 'mouton par seconde' : 'moutons par seconde', 1) + '. Vous en faites passer ' + Num.short(c, 1) + '.'); } });
      } },
    { id: 'voisins', nom: 'Voisins', vis: () => G.has('tiers'), mark: () => { const a = G.S.a1, T = A1.TIERS[a.tier]; return T && a.min >= T.cost ? 1 : 0; },
      build(root, B) {
        const l = el('span'), b = el('b'), J = UI.gauge(14), n = el('p', 'note'); const w = el('div', '', el('div', 'lig', l, b), J.g, n); root.append(w);
        B(() => { const a = G.S.a1; UI.vis(w, a.tier); if (!a.tier) return; const c = A1.cap(); txt(l, 'Endormis, ' + ({ 1: 'sur le palier', 2: 'dans l’immeuble', 3: 'dans la rue', 4: 'dans le quartier', 5: 'en ville' })[a.tier]); txt(b, Num.short(Math.floor(a.N)) + ' / ' + Num.short(c)); J.set(a.N / c); const k = A1.keff(); txt(n, a.path >= c && a.N >= c * 0.97 && a.F - 1 >= c && A1.TIERS[a.tier] ? 'Ils dorment tous. Plus de moutons n’y changerait rien : il faut d’autres voisins.' : a.F - 1 < c && a.N > k * 0.9 ? 'Il faut un mouton par seconde et par dormeur. Vos moutons ne suffisent plus.' : 'Plus ses paupières sont lourdes, plus vite ils s’endorment. Tous se réveillent à 7 h.'); });
        UI.row(root, B, { nom: () => { const T = A1.TIERS[G.S.a1.tier]; return T ? T.nom : ''; }, dit: () => { const T = A1.TIERS[G.S.a1.tier]; return T ? 'Compter assez fort pour ' + Num.of(T.cap, 'dormeurs') + '. Chacun rapporte ses minutes.' : ''; }, vis: () => !!A1.TIERS[G.S.a1.tier], cost: () => (A1.TIERS[G.S.a1.tier] || {}).cost, unit: 'minutes', can: () => G.S.a1.min >= A1.TIERS[G.S.a1.tier].cost, buy: () => A1.buyTier() });
        const box = el('div'); root.append(box); let k = -1;
        B(() => { const a = G.S.a1, d = A1.TIERS.filter(t => t.cap <= a.path); if (k === d.length) return; k = d.length; box.replaceChildren(...(k ? [el('h2', '', 'Déjà endormis une fois')] : []), ...d.map(t => el('div', 'lig', el('span', '', t.nom), el('b', '', Num.short(t.cap))))); });
      } },
    UI.ideasTab('Idées', (root, B) => {
      const b = el('button', 'idee oui', el('div', 't', el('span', '', 'Le compte est bon'), el('span', '', 'une fois par nuit')), el('div', 'd', 'Six plaques, une cible. Le carnet se remplit d’un coup.')); b.type = 'button'; b.hidden = true; root.append(b); UI.press(b, () => { if (!UI.guard()) return false; UI.calcul(); return true; }); B(() => { if (UI.vis(b, A1.calcReady())) UI.shift(); });
    }),
  ],
};

// ---- le jour se lève ----
UI.aube = function () {
  const a = G.S.a1, c = a.card; if (!c || a.phase !== 'dawn' || this.over && this.over._aube) return;
  const o = this.veil({ seul: 1 }); o.v._aube = 1; Son.fx('aube');
  o.int.append(el('h1', '', 'Mardi.'), el('p', 'grand', c.txt));
  const t = el('table', 'c'); for (const [x, y] of [['Nuit', c.n + (c.n === 1 ? 're' : 'e') + ' · ' + c.nom], ['Moutons passés', Num.short(Math.floor(c.tot))], ['Minutes gagnées', Num.short(Math.floor(c.min))], c.peak >= 1 ? ['Voisins endormis', Num.short(c.peak)] : null].filter(Boolean)) t.append(el('tr', '', el('td', '', x), el('td', '', y)));
  o.int.append(t);
  let sel = a.knots.slice(0, a.kmax);
  if (a.kmax) {
    o.int.append(el('h2', '', a.kmax === 1 ? 'Un nœud au mouchoir, pour cette nuit' : 'Deux nœuds au mouchoir, pour cette nuit'));
    const bs = A1.KNOTS.map(k => { const b = el('button', 'noeud', el('b', '', k.nom), el('span', '', k.fait + ' On oublie ' + k.oubli + '.')); b.type = 'button'; b.onclick = () => { if (sel.includes(k.id)) sel = sel.filter(x => x !== k.id); else { sel.push(k.id); while (sel.length > a.kmax) sel.shift(); } up(); }; return b; });
    const up = () => bs.forEach((b, i) => { cls(b, 'on', sel.includes(A1.KNOTS[i].id)); b.setAttribute('aria-pressed', sel.includes(A1.KNOTS[i].id)); }); up(); o.int.append(...bs);
  }
  o.pied.append(this.big('Se recoucher', () => { if (!o.ok()) return; o.close(); A1.nextNight(sel); this.paint(); Save.local(); }));
};

// ---- le compte est bon ----
UI.tirage = function () {
  const r = n => Math.floor(Math.random() * n);
  for (let g = 0; g < 5000; g++) {
    const pool = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 25, 50, 75, 100], P = []; for (let i = 0; i < 6; i++) P.push(pool.splice(r(pool.length), 1)[0]);
    let L = P.slice(), sol = [], used = 0; const steps = 3 + r(3);
    for (let s = 0; s < steps && L.length > 1; s++) {
      const i = r(L.length); const x = L.splice(i, 1)[0], j = r(L.length), y = L.splice(j, 1)[0], a = Math.max(x, y), b = Math.min(x, y), O = ['+', '×', '+', '−', '×', '÷'][r(6)];
      let v = O === '+' ? a + b : O === '−' ? a - b : O === '×' ? a * b : a % b === 0 ? a / b : 0;
      if (!v || v === a || v > 2500 || (O === '×' || O === '÷') && b === 1) { L.push(x, y); continue; }
      sol.push(`${a} ${O} ${b} = ${v}`); L.push(v); used++;
      if (used >= 3 && v >= 101 && v <= 999 && !P.includes(v)) {
        // ne garder que les étapes utiles
        const need = [v], keep = []; for (let q = sol.length - 1; q >= 0; q--) { const [l, z] = sol[q].split(' = '), n = need.indexOf(+z); if (n >= 0) { need.splice(n, 1); keep.unshift(sol[q]); const m = l.split(' '); need.push(+m[0], +m[2]); } }
        const dispo = P.slice(); if (!need.every(x => { const n = dispo.indexOf(x); if (n < 0) return false; dispo.splice(n, 1); return true; })) break;
        if (keep.length >= 3) return { P, T: v, sol: keep };
      }
    }
  }
  return { P: [100, 7, 5, 3, 2, 1], T: 735, sol: ['100 + 5 = 105', '105 × 7 = 735'] };
};
UI.calcul = function () {
  if (!A1.calcReady() || this.over) return;
  const R = G.S.a1.tir || (G.S.a1.tir = this.tirage());
  const o = this.veil(), cib = el('div', 'cible', String(R.T)), msg = el('p', 'note'), pl = el('div', 'plaques'), op = el('div', 'ops');
  msg.style.textAlign = 'center'; msg.style.minHeight = '20px';
  let V = R.P.map(v => v), hist = [], a = -1, k = null, fini = false; const lines = el('p', 'note'); lines.style.textAlign = 'center';
  const best = () => V.reduce((b, v) => v != null && Math.abs(v - R.T) < Math.abs(b - R.T) ? v : b, Infinity);
  const bp = V.map((_, i) => { const b = el('button', 'plaque'); b.type = 'button'; b.onclick = () => o.ok() && tap(i); pl.append(b); return b; });
  const bo = ['+', '−', '×', '÷'].map(s => { const b = el('button', 'plaque', s); b.type = 'button'; b.onclick = () => { if (!o.ok()) return; if (a < 0 || fini) { msg.textContent = 'Une plaque d’abord.'; return; } k = s; up(); }; op.append(b); return b; });
  const tap = i => {
    if (fini || V[i] == null) return; if (a < 0 || !k || a === i) { a = a === i ? -1 : i; k = null; return up(); }
    const x = V[a], y = V[i], v = k === '+' ? x + y : k === '×' ? x * y : k === '−' ? x - y : x / y;
    if (v <= 0 || v % 1) { msg.textContent = k === '÷' ? 'Ça ne tombe pas juste.' : 'Pas en dessous de un.'; Son.fx('non'); k = null; return up(); }
    hist.push([V.slice(), lines.textContent]); lines.textContent = (lines.textContent ? lines.textContent + '  ·  ' : '') + `${x} ${k} ${y} = ${v}`; V[a] = null; V[i] = v; a = i; k = null; Son.fx('tic'); msg.textContent = ''; up(); if (v === R.T) done(0);
  };
  const done = e => { fini = true; G.S.a1.tir = null; const g = A1.calcDone(e); msg.textContent = e ? 'Il fallait : ' + R.sol.join('  ·  ') : 'Le compte est bon.'; if (g) this.toast('+' + Num.tiny(g) + ' pensées'); Son.fx(e ? 'veil' : 'lune'); up(); };
  const undo = el('button', 'gros', 'Annuler'), ok = this.big('', () => { if (!o.ok()) return; if (fini) return o.close(); done(Math.abs(best() - R.T)); }); undo.type = 'button';
  undo.onclick = () => { const h = hist.pop(); if (h && !fini) { V = h[0]; lines.textContent = h[1]; a = -1; k = null; up(); } };
  const up = () => { bp.forEach((b, i) => { txt(b, V[i] == null ? '·' : String(V[i])); cls(b, 'vide', V[i] == null); cls(b, 'on', i === a); }); bo.forEach((b, i) => cls(b, 'on', '+−×÷'[i] === k)); undo.disabled = !hist.length || fini; txt(ok, fini ? 'Refermer' : 'S’arrêter à ' + best()); };
  o.int.append(el('h1', '', 'Le compte est bon'), el('p', 'note', 'Une plaque, une opération, une autre plaque. Chaque plaque ne sert qu’une fois.'), cib, pl, op, lines, msg);
  o.pied.append(el('div', 'duo', undo, el('button', 'gros', 'Plus tard')), ok); o.pied.firstChild.lastChild.onclick = () => o.ok() && o.close(); o.pied.firstChild.style.marginBottom = '10px'; up();
};
