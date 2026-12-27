/* Actes IV et V : l'hôtel, la file, le car noir ; puis la descente et la minute. */
UI.acts[4] = {
  sh: H => { const a = G.S.a4; return a.phase === 'inf' ? H * 0.64 : a.phase === 'hotel' ? clamp(H * 0.25, 150, 210) : a.phase === 'diag' ? clamp(H * 0.24, 140, 200) : clamp(H * 0.42, 220, 400); },
  counter() { const a = G.S.a4; const s = a.phase === 'inf' ? (a.tapn ? 'un de plus' : '') : a.phase === 'diag' ? (a.diag.stage === 'end' ? 'il en manque un' : '') : a.tower ? (a.tower >= 9 ? 'epsilon zéro' : 'et ainsi de suite') : a.can ? A4.lire() : ''; return { n: null, html: A4.html(), sous: s }; },
  clock: () => '23:47',
  button: { vis: () => { const a = G.S.a4; return a.phase === 'inf' || a.phase === 'ord' && a.can >= 1 && !a.tower; }, label: () => 'Un de plus', tap: () => A4.tap() },
  ideasOn: () => false,
  build(B) {
    const X = $('extra'), b1 = el('button', 'gros', 'Un car', el('small', '', '+ ω')), b2 = el('button', 'gros', 'Tous les cars'), s2 = el('small'); s2.innerHTML = '+ ω²'; b2.append(s2); const duo = el('div', 'duo', b1, b2); duo.style.marginBottom = '10px'; duo.hidden = true; X.append(duo);
    for (const [b, i] of [[b1, 1], [b2, 2]]) b.onclick = () => { if (A4.addBus(i)) { UI.bump(1); UI.paint(); } };
    B(() => { const a = G.S.a4, v = a.phase === 'ord' && !a.tower; UI.vis(duo, v && a.can >= 2); UI.vis(b2, v && a.can >= 3); });
    const I = el('div'), Hb = el('div'), D = el('div'); $('panneaux').append(I, Hb, D);
    UI.ideasTab().build(I, f => B(f)); I.firstChild.remove(); const it = I; B(() => UI.vis(it, G.S.vis.length > 0));
    UI.hotel(Hb, B); UI.diagonale(D, B);
  },
};
UI.hotel = function (root, B) {
  const h = el('div', 'etage'), t = el('p'), but = el('p', 'sig'), plan = el('div', 'ch'), regs = el('div'), msg = el('p', 'sig'), go = UI.big('Attribuer les chambres', () => {
    if (!UI.guard()) return; const r = A4.submit(); if (!r) return; if (r.ok) { Son.fx('lune'); UI.shift(); UI.layout(); Save.local(); } else { txt(msg, r.msg); Son.fx('non'); } UI.paint(); }), ind = el('p', 'note');
  t.style.margin = '6px 0'; go.style.marginTop = '14px'; root.append(h, t, but, plan, regs, msg, go, ind); let id = null, sig = '';
  const signe = d => d === 0 ? '' : d > 0 ? ' + ' + d : ' − ' + -d, F = (c, v, d) => (c === 1 ? v : c + ' × ' + v) + signe(d);
  B(() => {
    const a = G.S.a4, H = HOTEL[a.h], v = a.phase === 'hotel' && a.open && !!H; if (UI.vis(root, v)) { UI.shift(); UI.layout(); } if (!v) { id = null; return; }
    if (id !== H.id) {
      id = H.id; sig = ''; msg._t = null; txt(msg, ''); txt(h, H.titre); txt(t, H.txt); txt(but, H.but); regs.replaceChildren(); $('panneaux').scrollTop = 0; const p = a.p;
      if (H.cards) { H.cards.forEach((c, i) => { const b = el('button', 'noeud', el('b', '', c.nom), c.sub ? el('span', '', c.sub) : null); b.type = 'button'; b.onclick = () => { p.card = i; txt(msg, ''); UI.paint(); }; b._i = i; regs.append(b); }); regs.append(el('p', 'note', H.note)); }
      else {
        const line = (nom, coul, v, get, st) => { const f = el('div', 'f'); const s = el('div', 'rg', ...st); const r = el('div', 'regle', f, s); regs.append(r); r._up = () => htm(f, `<span class="pc ${coul}"></span>${nom} : chambre <b>${get()}</b>`); };
        const S = (o, k, lim, n) => [el('span', '', n), UI.stepper(() => o[k], x => { o[k] = x; txt(msg, ''); UI.paint(); }, lim[0], lim[1]).d];
        line('Client de la chambre n', 'g', 'n', () => F(p.a, 'n', p.b), [...S(p, 'a', H.a, '×'), ...S(p, 'b', H.b, '+')]);
        H.grp.forEach((g, i) => { const q = p.g[i]; line(g.fix ? g.nom : g.nom + ', numéro k', 'c' + i, 'k', () => g.fix ? q.d : F(q.c, 'k', q.d), g.fix ? S(q, 'd', g.dr, 'n°') : [...S(q, 'c', g.cr, '×'), ...S(q, 'd', g.dr, '+')]); });
      }
    }
    for (const r of regs.children) { r._up && r._up(); if (r._i != null) cls(r, 'on', a.p.card === r._i); }
    const s = JSON.stringify(a.p); if (s !== sig) { sig = s; const L = A4.layout(24), ch = []; for (let i = 1; i <= 24; i++) { const w = L.rooms[i], d = el('div', w ? w[0][0] + (w.length > 1 ? ' x' : '') : ''); d.append(el('s', '', String(i))); if (w) d.append(w.length > 1 ? w.length + ' !' : (H.cards && w[0][2] ? w[0][2] + '·' : '') + w[0][1]); ch.push(d); } plan.replaceChildren(...ch); }
    UI.vis(msg, !!msg._t); const hi = A4.hint(); UI.vis(ind, !!hi); if (hi) txt(ind, 'Le mouton noir, à voix basse : ' + hi);
  });
};
UI.diagonale = function (root, B) {
  const p1 = el('p', 'note', 'La liste complète des moutons noirs. Chacun a une infinité de boucles, noires ou blanches. En voici six.'), g = el('div', 'diag'), p2 = el('p'), add = UI.big('L’ajouter à la liste', () => { if (!UI.guard()) return; if (A4.addRow()) { Son.fx('buy'); UI.shift(); UI.paint(); } }); root.append(p1, p2, g, add); let sig = '';
  B(() => {
    const a = G.S.a4, d = a.diag, v = a.phase === 'diag' && !!d; if (UI.vis(root, v)) { UI.shift(); UI.layout(); } if (!v) return;
    const s = JSON.stringify(d); if (s !== sig) {
      sig = s; g.replaceChildren(); const R = A4.row();
      d.g.forEach((r, i) => { g.append(el('span', '', String(i + 1))); r.forEach((x, j) => { const c = i === j && d.stage === 'play' && !d.flip[i], b = el(c ? 'button' : 'div', 'b' + (x ? ' n' : '')); if (c) { b.type = 'button'; b.setAttribute('aria-label', 'Boucle ' + (i + 1) + ' du mouton ' + (i + 1)); b.onclick = () => { if (A4.flip(i)) { UI.shift(); UI.lastLayout = 0; UI.paint(); } }; } g.append(b); }); g.append(el('span', '', '…')); });
      g.append(el('div', 'sep'), el('span', '', '?')); R.forEach(x => g.append(el('div', 'b' + (x == null ? ' vide' : x ? ' n' : '')))); g.append(el('span', '', '…'));
    }
    txt(p2, d.stage === 'play' ? (d.round ? 'Encore une fois. La diagonale, boucle par boucle.' : 'Fabriquez un mouton qui n’y est pas : touchez les boucles entourées, une par ligne. Il aura la couleur contraire.') : d.stage === 'found' ? 'Il n’est nulle part dans la liste.' : 'La liste est complète. Il en manque un.');
    UI.vis(add, d.stage === 'found');
  });
};

// ---------------- acte V ----------------
UI.acts[5] = {
  sh: H => { const p = G.S.a5.phase, st = parseFloat(getComputedStyle($('haut')).top) - 8 || 0; return p === 'down' ? clamp(H * 0.34, 190, 300) : H - 74 - st - (p === 'ready' ? $('bas').offsetHeight || 112 : 0); },
  clock: () => G.S.a5.phase === 'end' ? '23:48' : '23:47',
  counter() { const a = G.S.a5; if (a.phase === 'end') return { n: null, html: 'Elle dort.', sous: '' }; return a.phase === 'down' ? { n: null, html: A5.html(), sous: '' } : { n: a.n, max: 96, sous: '', regn: !!a.reg }; },
  button: { vis: () => { const a = G.S.a5; return a.phase === 'down' && !a.ask && a.step < 11 || a.phase === 'ready'; }, label: () => G.S.a5.phase === 'ready' ? 'Rendre la minute' : 'Descendre', sub: () => G.S.a5.phase === 'ready' ? 'Pendant une minute, ne comptez rien. Ne touchez à rien.' : '', tap: () => { const a = G.S.a5; if (a.phase === 'ready') { A5.begin(Date.now()); return 0; } if (UI.lastStair && performance.now() - UI.lastStair < 450) return 0; UI.lastStair = performance.now(); if (A5.stepDown()) { Son.fx('marche'); UI.paint(); return 1; } return 0; } },
  ideasOn: () => false,
  build(B) {
    const root = $('panneaux'), ask = el('div', 'choix'), q = el('p'), m = el('div', 'marches'); root.append(ask, m); ask.append(q);
    const bs = [['Trois', 3], ['Mille', 1000], ['Un milliard', 1e9]].map(([t, n]) => { const b = el('button', 'gros', t); b.type = 'button'; b.onclick = () => { if (!UI.guard()) return; A5.answer(n); Son.fx('marche'); UI.shift(); UI.layout(); UI.paint(); }; ask.append(b); return b; });
    let k = '';
    B(() => {
      const a = G.S.a5, d = a.phase === 'down'; if (UI.vis(ask, d && !!a.ask)) UI.shift(); txt(q, a.ask === 'exp' ? 'Par quel nombre remplacer le petit oméga ?' : 'Combien de moutons, au juste ?'); UI.vis(m, d && !a.ask);
      if (d && k !== a.step + '|' + a.exp) { k = a.step + '|' + a.exp; m.replaceChildren(...STAIRS.map((s, i) => { const e = el('div', i < a.step ? 'fait' : i === a.step ? 'on' : ''); e.style.marginLeft = i * 4 + 'px'; e.innerHTML = i <= a.step ? (s.h || (i === 3 ? 'ω<sup>' + (a.exp ? Num.tiny(a.exp) : '?') + '</sup>' : '?')) : i === STAIRS.length - 1 ? '0' : '·'; return e; }).slice(Math.max(0, a.step - 2))); }
    });
  },
};
// l'empreinte de tous les doigts
UI.empreinte = function (on) {
  const c = $('carte'), x = c.getContext('2d'), W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
  const M = G.S.map; let mx = 1; for (const k in M) mx = Math.max(mx, M[k]); x.globalCompositeOperation = 'lighter';
  for (const k in M) { const [i, j] = k.split(',').map(Number), v = Math.log(1 + M[k]) / Math.log(1 + mx), cx = (i + 0.5) / 24 * W, cy = (j + 0.5) / 48 * H, r = 16 + 26 * v, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(240,212,150,${0.10 + 0.5 * v})`); g.addColorStop(1, 'rgba(240,212,150,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
  c.classList.toggle('on', on);
};
