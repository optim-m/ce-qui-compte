/* Acte II : le pré, les rêves, les veilleurs. */
UI.compo = ['S', 'D', 'P']; UI.ci = 0;
const fils = (k, g) => el('span', 'fils' + (g ? ' g' : ''), ...String(k).split('').map(c => { const i = el('i'); i.style.background = THREADS[c].col; return i; }));
UI.acts[2] = {
  sh: H => { const a = G.S.a2; return a.intro ? H * 0.58 : a.last ? H * 0.66 : clamp(H * 0.29, 180, 270); },
  counter() {
    const S = G.S, a = S.a2, old = a.intro && !a.rec;
    const n = a.last === 4 ? Math.floor(a.P) : Math.floor(old ? S.legacy.sheep : a.P);
    return { n, max: 64, sous: a.last ? Num.full(Math.floor(a.H)) + ' dorment' : a.intro ? 'moutons' : 'moutons · ' + (a.rP < 0 ? '−' : '+') + Num.short(Math.abs(a.rP || 0), 1) + ' par seconde', regn: !old && a.last !== 4 };
  },
  button: { vis: () => G.S.a2.last === 2, label: () => 'Compter un mouton', tap: () => A2.lastTap() },
  ideasOn: () => G.has('idees2') && !G.S.a2.last,
  scene() { const v = A2.pet(); if (v) UI.float('+' + Num.tiny(v) + ' laine'); },
  build(B) {
    const l = UI.stat('laine'), p = UI.stat('pensées'), h = UI.stat('humains dorment'); $('stats').append(h.d, l.d, p.d); h.d.style.flex = '1 1 100%';
    B(() => {
      const a = G.S.a2, on = !a.intro && !a.last; UI.vis(h.d, on && G.has('metier')); UI.vis(l.d, on && G.has('tonte')); UI.vis(p.d, on && G.has('idees2')); if (!on) return;
      txt(h.b, Num.of(Math.floor(a.H), 'humains')); txt(h.d.childNodes[1], ' dorment'); txt(l.b, Num.tiny(Math.floor(a.l))); txt(l.sp, '+' + Num.tiny(a.rl || 0) + '/s'); txt(p.b, Num.tiny(Math.floor(a.p))); txt(p.sp, '+' + Num.dec(a.rp || 0, 1) + '/s');
    });
  },
  tabs: [
    { id: 'pre', nom: 'Pré', vis: () => !G.S.a2.intro && !G.S.a2.last, mark: () => G.S.a2.M < 24 && G.has('tonte') && G.S.a2.l >= A2.packCost() ? 1 : 0,
      build(root, B) {
        const l = el('span', '', 'Le pré'), b = el('b'), J = UI.gauge(14), n = el('p', 'note'); root.append(el('div', 'lig', l, b), J.g, n);
        const h = el('h2', '', 'Les chiens'), libre = el('p', 'note'); root.append(h, libre);
        const D = { r: 'Plus d’agneaux.', a: 'Plus de place : ils poussent l’horizon.', t: 'De la laine, mais un peu moins d’agneaux.', g: 'Contre le loup.' };
        for (const k of ['r', 'a', 't', 'g']) {
          const st = UI.stepper(() => G.S.a2.posts[k], v => { A2.post(k, v > G.S.a2.posts[k] ? 1 : -1); }, 0, 99), d = el('div', 'd'), r = el('div', 'row', el('div', '', el('div', 't', A2.POSTS[k].nom), d), st.d); r.hidden = true; root.append(r);
          B(() => { const a = G.S.a2; if (UI.vis(r, k === 't' ? G.has('tonte') : k === 'g' ? a.wolf > 0 : true)) UI.shift(); st.up(); const q = A2.rates(); txt(d, D[k] + (k === 'a' ? ' +' + Num.pct(q.k * 60, 1) + ' par minute.' : k === 'g' ? a.wolf === 2 ? ' Il dort. Plus besoin.' : ' Il en prend ' + Num.short(q.wolf * a.P, 1) + ' par seconde.' : '')); });
        }
        UI.row(root, B, { nom: 'Une meute de plus', n: () => String(G.S.a2.M), dit: () => G.S.a2.M >= 24 ? 'Vingt-quatre meutes. Une par heure.' : 'Une équipe à placer où vous voulez.', vis: () => G.has('tonte'), cost: () => G.S.a2.M >= 24 ? Infinity : A2.packCost(), unit: 'laine', can: () => G.S.a2.M < 24 && G.S.a2.l >= A2.packCost(), buy: () => A2.buyPack() });
        B(() => { const a = G.S.a2, f = A2.freePacks(); J.set(a.P / a.K); txt(b, 'plein à ' + Num.pct(a.P / a.K)); txt(n, a.P > a.K * 0.9 ? 'Il n’y a presque plus de place. Il faut arpenter.' : a.P < a.K * 0.4 ? 'Il reste de la place : rassemblez.' : 'De la place pour ' + Num.short(Math.floor(a.K)) + '.'); txt(libre, f ? f + (f > 1 ? ' meutes attendent un ordre.' : ' meute attend un ordre.') : 'Une meute en plus quelque part, une en moins ailleurs.'); });
      } },
    { id: 'reves', nom: 'Rêves', vis: () => G.has('metier') && !G.S.a2.last, mark: () => A2.canWeave(A2.key(UI.compo)) || G.S.a2.l >= A2.weaveCost() && G.S.a2.order.length < 35 ? 1 : 0,
      build(root, B) {
        const comp = UI.composer(root, B);
        const go = UI.big('', () => { if (!UI.guard()) return; const a = G.S.a2, k = A2.key(UI.compo); let ok = false; if (!a.known[k]) { ok = A2.weave(k); if (ok) Son.fx('lune'); } else if (a.prog.length < a.slots) { A2.setProg(a.prog.length, k); ok = true; Son.fx('buy'); } else { const i = UI.slot == null ? 0 : UI.slot % a.slots; A2.setProg(i, k); UI.slot = (i + 1) % a.slots; ok = true; Son.fx('buy'); } if (!ok) Son.fx('non'); UI.paint(); }); root.append(go);
        B(() => { const a = G.S.a2, k = A2.key(UI.compo), kn = a.known[k]; txt(go, !kn ? 'Tisser ce rêve · ' + Num.tiny(A2.weaveCost()) + ' laine' : a.prog.length < a.slots ? 'L’ajouter au programme' : a.slots === 1 ? 'Le mettre au programme' : 'Le mettre en place n° ' + (UI.slot == null ? 1 : UI.slot % a.slots + 1)); go.disabled = !kn && !A2.canWeave(k); });
        // ce que changerait ce rêve, avant de décider
        const av = el('p', 'note'); av.style.marginTop = '8px'; root.append(av);
        B(() => {
          const a = G.S.a2, k = A2.key(UI.compo); if (UI.vis(av, a.known[k] && a.prog.length > 0)) UI.shift(); if (!a.known[k]) return;
          const P = a.prog.slice(); if (P.length < a.slots) P.push(k); else P[UI.slot == null ? 0 : UI.slot % a.slots] = k; const h = p => Num.short(Math.floor(2.1e6 * Math.sqrt(a.P / 40000) * A2.q(A2.effects(p))));
          txt(av, 'Dormeurs possibles : ' + h(a.prog) + ' maintenant, ' + h(P) + ' avec lui.');
        });
        const h = el('h2', '', 'Le programme de la nuit'), box = el('div'), eff = el('p', 'note'); root.append(h, box, eff); let sig = '';
        B(() => {
          const a = G.S.a2, s = a.prog.join() + '|' + a.slots + '|' + UI.slot;
          if (s !== sig) {
            sig = s; box.replaceChildren();
            for (let i = 0; i < a.slots; i++) {
              const k = a.prog[i]; if (!k) { box.append(el('div', 'row', el('div', 'd', 'Place libre'))); continue; }
              const f = A2.fresh(i, a.prog), nx = el('button', '', '↓'), rm = el('button', '', '×'); nx.type = rm.type = 'button'; nx.setAttribute('aria-label', 'descendre'); rm.setAttribute('aria-label', 'retirer');
              nx.onclick = () => { A2.moveProg(i); UI.paint(); }; rm.onclick = () => { A2.delProg(i); UI.slot = null; UI.paint(); }; if (a.prog.length < 2) nx.disabled = true;
              const t = el('div', 't', fils(k), ' ' + DREAMS[k][0]); t.style.display = 'flex'; t.style.gap = '9px'; t.style.alignItems = 'center';
              const m = el('div', '', t, el('div', 'd', f >= 0.95 ? 'Frais.' : f > 0.6 ? 'Fraîcheur ' + Num.pct(f) + '.' : 'Déjà vu. Fraîcheur ' + Num.pct(f) + '.')); m.onclick = () => { UI.slot = i; UI.compo = k.split(''); UI.paint(); };
              box.append(el('div', 'row', m, el('div', 'pas', nx, rm)));
            }
          }
          const r = A2.rates(), e = r.ef, m = c => (1 + 0.22 * e.e[c]) * A2.kb(c); const L = [['Pensées', 'S'], ['naissances', 'D'], ['horizon', 'P'], a.threads > 3 ? ['laine', 'A'] : null].filter(Boolean).map(([n, c]) => n + ' ×' + Num.dec(m(c), 2)).concat(a.threads > 4 ? ['sommeil ×' + Num.dec(1 + 0.10 * e.e.V, 2)] : []).join(', ');
          txt(eff, L + '. Ces rêves peuvent endormir ' + Num.of(Math.floor(r.Hmax), 'humains') + '.' + (a.slots > 1 ? ' Deux rêves de suite qui partagent un fil lassent.' : ''));
        });
        const h2 = el('h2'), box2 = el('div', 'puces'); root.append(h2, box2); let c2 = -1;
        B(() => { const a = G.S.a2; if (c2 === a.order.length) return; c2 = a.order.length; txt(h2, 'Répertoire, ' + c2 + ' sur 35'); h2.hidden = !c2; box2.replaceChildren(...a.order.map(k => { const b = el('button', 'puce', fils(k), DREAMS[k][0]); b.type = 'button'; b.onclick = () => { UI.compo = k.split(''); comp(); $('panneaux').scrollTop = 0; UI.paint(); }; return b; })); });
      } },
    { id: 'veil', nom: 'Veilleurs', vis: () => G.has('metier') && !G.S.a2.last, hot: () => G.S.a2.open,
      build(root, B) {
        const cl = el('span'), cb = el('b'), J = UI.gauge(14), cn = el('p', 'note'); const clos = el('div', '', el('div', 'lig', cl, cb), J.g, cn); root.append(clos);
        const nom = el('div', 'etage'), ou = el('p', 'note'), tx = el('p', 'grand'), aide = el('p', 'sig'), hl = el('div', 'lig'), HJ = UI.gauge(12); tx.style.fontSize = '18px'; const ouv = el('div', '', nom, ou, tx, aide, el('div'), hl); root.append(ouv); hl.append(el('span', '', 'Il s’endort'), HJ.g); HJ.g.style.flex = '1';
        const comp = el('div'); root.append(comp); UI.composer(comp, B);
        const env = UI.big('', () => { if (!UI.guard()) return; if (A2.send(A2.key(UI.compo))) Son.fx('buy'); else Son.fx('non'); UI.paint(); }); comp.append(env);
        const hist = el('div'); root.append(hist); let hs = '';
        let arm = 0; const laisser = W => W && W.elle ? 'La laisser éveillée' : 'Le laisser éveillé', lais = UI.big('Le laisser éveillé', () => { if (!UI.guard()) return; if (!arm) { arm = 1; lais.textContent = (A2.cur().elle ? 'Elle' : 'Il') + ' restera debout. Vous êtes sûr ?'; setTimeout(() => { arm = 0; }, 4000); return; } arm = 0; A2.spare(); UI.shift(); UI.paint(); }, true); root.append(lais);
        const done = el('div'); root.append(done); let dn = -1;
        B(() => {
          const a = G.S.a2, W = A2.cur(), op = !!(W && a.open); if (UI.vis(ouv, op)) UI.shift(); UI.vis(clos, !op); UI.vis(comp, op && W.type !== 'cond'); UI.vis(lais, op && W.type !== 'non'); UI.vis(hist, op);
          const lim = W ? W.H : A2.goal(); const prev = a.gate ? WATCH[a.gate - 1].H : 2.1e6;
          if (!op) { txt(cl, W ? 'Avant le prochain veilleur' : 'Tout le monde'); txt(cb, Num.short(Math.floor(a.H)) + ' / ' + Num.short(lim)); J.set((a.H - prev) / Math.max(1, lim - prev)); const r = A2.rates(); txt(cn, r.Hmax < lim ? 'Vos rêves plafonnent à ' + Num.short(Math.floor(r.Hmax)) + '. Il faut plus de moutons, ou de meilleurs rêves.' : 'Le sommeil gagne, de proche en proche.'); }
          else {
            txt(nom, W.nom); txt(ou, W.ou); txt(tx, W.txt); txt(aide, W.type === 'mm' ? 'Envoyez un rêve. ' + (W.elle ? 'Elle' : 'Il') + ' vous dira combien de fils étaient les bons.' : W.aide || 'Rien à lui proposer, sans doute.'); UI.vis(hl, W.type === 'cond' && W.dur > 0); HJ.set(a.hold / (W.dur || 1)); txt(hl.firstChild, W.cond && W.cond(a) ? 'Ses yeux se ferment' : W.elle ? 'Elle ne dort pas' : 'Il ne dort pas'); if (!arm) { const s = laisser(W); if (lais.textContent !== s) lais.textContent = s; }
            txt(env, a.wait > 0 ? (W.elle ? 'Elle regarde…' : 'Il regarde…') : 'Lui envoyer ce rêve · ' + Num.tiny(A2.sendCost()) + ' laine'); env.disabled = a.wait > 0 || a.l < A2.sendCost();
            const s = JSON.stringify(a.hist); if (s !== hs) { hs = s; hist.replaceChildren(...a.hist.slice().reverse().map(([k, n]) => el('div', 'lig', el('span', 'fils', ...fils(k).childNodes), Object.assign(el('span', '', DREAMS[k][0]), { style: 'flex:1' }), el('b', '', n == null ? 'en attente' : n < 0 ? '« non »' : n + ' sur 3')))); }
          }
          if (dn !== a.gate) { dn = a.gate; arm = 0; done.replaceChildren(...(dn ? [el('h2', '', 'Couchés')] : []), ...WATCH.slice(0, dn).map(w => el('div', 'lig', el('span', '', w.nom), el('b', '', w.id === 'horloger' || (a.spared || []).includes(w.id) ? (w.elle ? 'éveillée' : 'éveillé') : 'dort'))).reverse()); }
        });
      } },
    UI.ideasTab(),
  ],
};
// trois bobines à garnir
UI.composer = function (root, B) {
  const slots = el('div', 'duo'), pal = el('div', 'puces'), nm = el('p', 'note'); nm.style.minHeight = '40px'; root.append(slots, nm, pal); slots.style.margin = '14px 0 4px';
  const ss = [0, 1, 2].map(i => { const f = el('span', 'fils g', el('i')), n = el('small'), b = el('button', 'gros', f, n); b.type = 'button'; b.style.display = 'grid'; b.style.justifyItems = 'center'; b.style.gap = '4px'; b.onclick = () => { UI.ci = i; up(); }; slots.append(b); return { b, i: f.firstChild, n }; });
  const ps = TORD.split('').map(c => { const b = el('button', 'puce deux', fils(c), el('span', '', THREADS[c].nom, el('small', '', THREADS[c].eff))); b.type = 'button'; b.hidden = true; b.onclick = () => { UI.compo[UI.ci] = c; UI.ci = (UI.ci + 1) % 3; Son.fx('tic'); UI.paint(); }; pal.append(b); return [c, b]; });
  const up = () => { const a = G.S.a2, k = A2.key(UI.compo); ss.forEach((s, i) => { sty(s.i, 'background', THREADS[UI.compo[i]].col); txt(s.n, THREADS[UI.compo[i]].nom); sty(s.b, 'box-shadow', i === UI.ci ? 'inset 0 0 0 2.5px var(--ink)' : 'inset 0 0 0 1.5px var(--line)'); }); ps.forEach(([c, b], i) => UI.vis(b, i < a.threads)); txt(nm, a.known[k] ? '« ' + DREAMS[k][0] + ' ». ' + DREAMS[k][1] : 'Un rêve que personne n’a encore fait.'); };
  B(up); return up;
};

// ---- faux générique ----
UI.generique = function () {
  const S = G.S, a = S.a2, N = Math.floor(a.P), sp = a.spared || [], dorm = WATCH.filter(w => w.id !== 'horloger' && !sp.includes(w.id)).map(w => w.nom.toLowerCase()), P = 3400;
  const reg = el('span', '', 'Registre : ' + Num.full(N)), fin = el('span', '', 'Moutons comptés : ' + Num.full(N), el('br'), reg);
  const L = [['Ce qui compte', 'vers'], [`${S.legacy.nights} nuits, un mardi`], [dorm.length ? 'Par ordre d’endormissement : ' + dorm.join(', ') + ', et vous seriez aimable de baisser la lumière.' : 'Par ordre d’endormissement : personne que vous connaissiez.'], ...(sp.length ? [['Restent debout : ' + sp.map(i => WATCH.find(w => w.id === i).nom.toLowerCase()).join(', ') + '.']] : []), ['L’Horloger, dans son propre rôle'], ['Sable : le Marchand. Il ne sera pas repris.'], ['Avec Agnès, troisième gauche, dans le rôle de quelqu’un qui dort']];
  const lines = L.map(([t, c], i) => [t, c, 1600 + i * P, 1600 + (i + 1) * P - 1400]); const t = 1600 + L.length * P;
  lines.push([fin, '', t, t + 11500]);
  if (!S.opt.fast) { this.ntl2 = [setTimeout(() => Son.note(0, true), 1700), setTimeout(() => { reg.textContent = 'Registre : ' + Num.full(N + 1); Son.fx('tic'); Son.note(4, true); }, t + 6500)]; }
  this.noir(lines, t + 13500, { then: () => { this.title(3, [], () => { G.toAct(3); G.q = []; Save.local(); Save.push(true); }); return 'reste'; } });
};
