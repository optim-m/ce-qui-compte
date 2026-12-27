/* Acte III : les plongées. */
UI.acts[3] = {
  sh: H => { const a = G.S.a3; return a.phase === 'dive' ? clamp(H * 0.36, 200, 330) : a.phase !== 'surface' ? H * 0.64 : clamp(H * 0.33, 200, 310); },
  counter() {
    const a = G.S.a3; if (a.phase === 'intro') return { n: null, html: '&nbsp;', sous: '' };
    const d = a.dive, g = d ? A3.gainE() : 0, n = d ? Math.min(1e300, a.C + Math.floor(Math.pow(10, Math.min(300, g)))) : a.C;
    return { n, max: 66, area: a.phase === 'dive' ? 74 : 108, sous: d ? 'dont ' + UI.p10(g) + ' à remonter' : n < 1 ? '' : n < 2 ? 'homme' : n < 1e6 ? 'hommes' : a.phase === 'inf' ? '' : Num.short(n), regn: n >= 1 && n < 1e15 && a.phase !== 'dive', reg: n >= 1e15 && a.phase !== 'inf' && a.phase !== 'dive' ? 'Registre : un de plus' : '' };
  },
  button: {
    vis: () => { const a = G.S.a3; return a.phase === 'human' || a.phase === 'surface' || a.phase === 'fond' && a.fs === 1; },
    label: () => { const a = G.S.a3; return a.phase === 'fond' ? 'Le compter' : a.C < 1 ? 'Compter un homme' : 'Compter'; },
    sub: () => { const a = G.S.a3; return a.phase === 'surface' && a.gros ? '+' + Num.short(A3.tapPow(), 1) : ''; }, tap: () => A3.tap(), light: () => G.S.a3.phase === 'surface',
  },
  ideasOn: () => G.has('dive') && G.S.a3.phase === 'surface',
  build(B) {
    // échos
    const e = UI.stat('échos'), p = UI.stat('au plus bas'); $('stats').append(e.d, p.d);
    B(() => { const a = G.S.a3, v = a.dives > 0 && a.phase !== 'fond' && a.phase !== 'inf' && a.phase !== 'dive'; UI.vis(e.d, v); UI.vis(p.d, v); if (v) { txt(e.b, Num.tiny(a.ec)); txt(e.d.childNodes[1], a.ec < 2 ? ' écho ' : ' échos '); txt(p.b, a.deepest ? 'étage −' + a.deepest : '—'); } });
    // plongée : commandes en bas, à la place du bouton
    const X = $('extra'), up = el('button', 'gros', 'Remonter', el('small')), ho = el('button', 'gros', 'Rester', el('small')), dn = el('button', 'gros', 'Descendre', el('small')), duo = el('div', 'duo', up, ho, dn); duo.hidden = true; X.append(duo);
    up.onclick = () => { A3.setMove('up'); Son.fx('tic'); UI.paint(); }; ho.onclick = () => { A3.setMove('hold'); Son.fx('tic'); UI.paint(); }; dn.onclick = () => { A3.setMove('down'); Son.fx('tic'); UI.paint(); };
    B(() => {
      const a = G.S.a3, d = a.dive; UI.vis(duo, !!d && !d.alt && !d.ev && !d.h && a.phase === 'dive'); if (!d) return;
      cls(up, 'on', d.st === 'up'); cls(ho, 'on', d.st === 'hold'); cls(dn, 'on', d.st === 'down');
      txt(up.lastChild, d.st === 'up' ? (d.k ? 'étage −' + d.k : 'déjà') : 'coûte ' + Math.ceil(A3.climb())); txt(ho.lastChild, d.k ? 'écouté à ' + Num.pct(A3.part(d.at[d.k] || 0)) : ''); txt(dn.lastChild, d.k >= 11 ? 'plus rien ?' : 'vers −' + (d.k + 1)); UI.vis(ho, !d.auto); UI.vis(dn, !d.auto); dn.disabled = d.k >= 12;
    });
  },
  tabs: [
    { id: 'desc', nom: 'Descendre', vis: () => G.has('dive') && (G.S.a3.phase === 'surface' || G.S.a3.phase === 'dive'), hot: () => false,
      build(root, B) {
        const S1 = el('div'), S2 = el('div'); root.append(S1, S2);
        // --- en surface
        const rap = el('p', 'sig'), go = UI.big('Descendre', () => { if (!UI.guard()) return; if (A3.startDive()) { Son.fx('etage'); UI.shift(); UI.layout(); UI.paint(); } }); go.style.marginTop = '14px';
        const vl = el('div', 'puces'); const vb = [0, 1, 2, 3].map(i => { const b = el('button', 'puce', i ? 'Partir de −' + i * 3 : 'D’en haut'); b.type = 'button'; b.onclick = () => { G.S.a3.start = i * 3; UI.paint(); }; vl.append(b); return b; });
        const intro = el('p', 'note', 'Descendez, restez un peu, remontez. Le nombre se fait en bas : plus c’est profond, plus chaque seconde compte. Mais un étage s’épuise en une vingtaine de secondes. Gardez assez de sommeil pour remonter.'); S1.append(rap, go, vl, intro);
        B(() => { const a = G.S.a3, s = a.phase === 'surface'; if (UI.vis(S1, s)) UI.shift(); if (!s) return; UI.vis(rap, a.last); UI.vis(intro, a.dives < 4); UI.vis(vl, a.veil > 0); vb.forEach((b, i) => { UI.vis(b, i <= a.veil); cls(b, 'on', a.start === i * 3); });
          const l = a.last; if (l) txt(rap, (l.auto ? 'Le scaphandrier est remonté. ' : l.ok ? 'Remonté. ' : 'Réveillé en sursaut. ') + 'Étage −' + l.max + ', ' + UI.p10(l.E) + (l.E < 0.302 ? ' compté, ' : ' comptés, ') + l.ec + (l.ec > 1 ? ' échos' : ' écho') + (l.lost > 0 ? ' (' + l.lost + (l.lost > 1 ? ' perdus)' : ' perdu)') : '') + '.'); });
        const S = f => () => G.S.a3.phase === 'surface' && G.S.a3.dives > 0 && f();
        for (const k of ['lest', 'berc', 'corde']) UI.row(S1, B, { nom: A3.UP[k].nom, n: () => G.S.a3.up[k] ? 'niveau ' + G.S.a3.up[k] : '', dit: () => { const n = G.S.a3.up[k], U = A3.UP[k]; return U.dit + ' ' + U.val(n) + (n < U.c.length ? ' → ' + U.val(n + 1).replace(/^(descente|fatigue) /, '').replace(' des échos', '') : '') + '.'; }, vis: S(() => true), cost: () => A3.upCost(k), unit: 'échos', can: () => G.S.a3.ec >= A3.upCost(k), buy: () => A3.buyUp(k) });
        const sc = el('div'); S1.append(sc); sc.append(el('h2', '', 'Le scaphandrier'));
        const R = (nom, dit, s) => el('div', 'row', el('div', '', el('div', 't', nom), el('div', 'd', dit)), s.d);
        const p1 = UI.stepper(() => G.S.a3.pol.t, v => { G.S.a3.pol.t = v; }, 2, 25, v => v + ' s'), p2 = UI.stepper(() => G.S.a3.pol.s / 5, v => { G.S.a3.pol.s = v * 5; }, 0, 16, v => v * 5 + ' %'), p3 = UI.stepper(() => G.S.a3.pol.z, v => { G.S.a3.pol.z = v; }, 0, 6);
        sc.append(R('Rester', 'À chaque étage.', p1), R('Remonter à', 'Quand il lui reste ce sommeil, en plus du trajet.', p2), R('Encore cinq minutes', 'Réveils repoussés, au maximum.', p3), Object.assign(UI.big('L’envoyer', () => { if (UI.guard() && A3.startDive(true)) { Son.fx('etage'); UI.shift(); UI.layout(); UI.paint(); } }), { style: 'margin-top:12px' }), el('p', 'note', 'Il rapporte 80 % des échos, deux fois et demie plus vite. Il n’ira jamais plus bas que vous.'));
        B(() => UI.vis(sc, G.S.a3.scaph));
        // --- en plongée
        const nom = el('div', 'etage'), tps = el('p', 'note'), lg = el('div', 'lig'), lb = el('b'), J = UI.gauge(18), jn = el('p', 'note'), ec = el('div', 'lig'), eb = el('b'); lg.append(el('span', '', 'Sommeil'), lb); ec.append(el('span', '', 'Échos, si vous remontez'), eb);
        const cut = UI.big('Couper la corde', () => { if (UI.guard() && A3.cutRope()) { Son.fx('choc'); UI.shift(); UI.paint(); } }, true);
        const ch = el('div', 'choix'), cp = el('p'), c0 = el('button', 'gros', '', el('small')), c1 = el('button', 'gros', '', el('small')); c0.type = c1.type = 'button'; c0.prepend(el('span')); c1.prepend(el('span')); ch.append(cp, c0, c1);
        S2.append(nom, tps, lg, J.g, jn, ec, ch, cut);
        const act = b => { if (!UI.guard()) return; const d = G.S.a3.dive; if (!d) return; if (d.alt) { A3.alarm(b); Son.fx(b ? 'veil' : 'tic'); } else if (d.ev) { A3.choose(b); Son.fx('tic'); } UI.shift(); UI.paint(); };
        c0.onclick = () => act(0); c1.onclick = () => act(1); let was = '';
        B(() => {
          const a = G.S.a3, d = a.dive, v = a.phase === 'dive' && !!d; if (UI.vis(S2, v)) UI.shift(); if (!v) return;
          const F = FLOORS[Math.max(1, d.k)]; txt(nom, d.k ? '−' + d.k + ' · ' + F.nom : 'On s’endort'); txt(tps, d.k ? 'Une seconde là-haut, ' + F.t + ' ici.' + (F.regle ? ' ' + F.regle : '') : 'Vers le premier étage.');
          const need = A3.climb(); txt(lb, Math.max(0, Math.ceil(d.stab)) + ' %'); J.set(d.stab / 100, d.k ? need / 100 : null); J.col(d.stab < need ? 'var(--bad)' : 'var(--acc)');
          txt(jn, d.cut ? 'Sans corde : tout, ou rien.' : d.stab < need ? 'Trop tard pour remonter tranquillement. Montez quand même.' : 'Le trait : ce que coûte la remontée.');
          txt(eb, '+' + Num.tiny(Math.floor(A3.echo())));
          const k = d.alt || d.ev || ''; UI.vis(ch, !!k); UI.vis(cut, a.cut && !d.cut && d.k >= 4 && !d.auto && !k);
          if (k !== was) { was = k; UI.shift(); if (k) { $('panneaux').scrollTop = 0; ch.animate && ch.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260); } }
          const lab = (b, t, s) => { txt(b.firstChild, t); txt(b.lastChild, s); UI.vis(b.lastChild, !!s); };
          if (d.alt) { txt(cp, d.alt); lab(c0, 'L’étouffer', '−7 de sommeil'); lab(c1, 'Encore cinq minutes', 'échos ×1,18, fatigue ×1,13, il resonnera plus tôt'); }
          else if (d.ev) { const e = EVENTS.find(x => x[0] === d.ev); txt(cp, e[3]); lab(c0, e[4], ''); lab(c1, e[7], ''); }
          UI.vis(nom, !k); UI.vis(tps, !k); 
        });
      } },
    UI.ideasTab(),
    { id: 'etages', nom: 'Étages', vis: () => G.S.a3.deepest >= 2 && G.S.a3.phase === 'surface',
      build(root, B) { root.append(el('h2', '', 'Une seconde, là-haut')); const t = el('table', 'c'); root.append(t, el('p', 'note', 'Soixante fois plus lent à chaque étage.')); let n = -1; B(() => { const a = G.S.a3; if (n === a.deepest) return; n = a.deepest; t.replaceChildren(...FLOORS.slice(1, Math.min(11, n) + 1).map((f, i) => el('tr', '', el('td', '', '−' + (i + 1) + ' · ' + f.nom), el('td', '', f.t)))); }); } },
  ],
};
UI.p10 = E => E < 6 ? Num.full(Math.pow(10, E)) : '10' + Num.sup(Math.floor(E));

// ---- l'Horloger ----
UI.horloger = function () {
  if (this.over && this.over._h) return; const o = this.veil({ cl: 'centre' }); o.v._h = 1; Son.fx('veil');
  const w = el('div'); w.style.minHeight = '210px'; const say = (s, c) => { const p = el('p', 'grand ' + (c || ''), s); w.append(p); while (w.childElementCount > 3) w.firstChild.remove(); p.animate && p.animate([{ opacity: 0 }, { opacity: 1 }], 700); };
  const cv = el('canvas'); cv.style.cssText = 'width:200px;height:200px;margin:0 auto 18px;display:block'; cv.width = cv.height = 400; const c = cv.getContext('2d');
  o.int.append(cv, w); const b = this.big('Tenir', null); b.style.minHeight = '84px'; o.pied.append(b);
  let held = 0, down = false, fini = false, last = performance.now(), i = 0; const T = 13;
  const L = [[1.2, '« Elle m’a demandé encore une minute. Tout le monde demande ça. »'], [4.8, '« Elle, je la lui ai donnée. »'], [8, '« Ça pèse, une minute. Au bout d’un moment. »'], [11.4, '« Voilà. Je la reprends. »']];
  say('« Vous êtes venu. Personne ne vient. »', 'h'); setTimeout(() => say('« Tenez-moi ça un instant. »', 'h'), 1900);
  const press = v => { if (fini) return; if (v && !down) { down = true; Son.unlock(); b.textContent = 'Ne lâchez pas'; } else if (!v && down) { down = false; b.textContent = 'Tenir'; if (held < T) { say('« Ne la lâchez pas. C’est la sienne. »', 'h'); Son.fx('choc'); held = Math.max(0, held - 2); } } };
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (fini) return; try { b.setPointerCapture(e.pointerId); } catch (_) {} press(true); }); const finir = () => { if (!fini || o.closed) return; o.close(); A3.horlDone(); Son.fx('lune'); this.paint(); };
  b.addEventListener('pointerup', () => fini ? finir() : press(false)); b.addEventListener('pointercancel', () => press(false)); // iOS n'envoie pas de « click » après un long appui
  b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } }); b.addEventListener('keyup', () => press(false));
  const draw = () => {
    if (o.closed) return; const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; const h0 = held; if (down && !fini) held += dt;
    if (Math.floor(held) !== Math.floor(h0)) Son.fx('tic'); while (i < L.length && held >= L[i][0]) say(L[i++][1], 'h');
    const k = clamp(held / T, 0, 1), g = getComputedStyle(document.documentElement), ink = g.getPropertyValue('--ink'), acc = g.getPropertyValue('--acc'), tr = down ? Math.sin(n / 40) * (1 + 3 * k) : 0;
    c.clearRect(0, 0, 400, 400); c.save(); c.translate(200 + tr, 200); c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 176, 0, 7); c.stroke(); for (let q = 0; q < 60; q++) { const a = q / 60 * Math.PI * 2, r = q % 5 ? 164 : 150; c.lineWidth = q % 5 ? 2 : 5; c.beginPath(); c.moveTo(Math.sin(a) * r, -Math.cos(a) * r); c.lineTo(Math.sin(a) * 170, -Math.cos(a) * 170); c.stroke(); }
    c.lineCap = 'round'; const ha = (23.783 % 12) / 12 * Math.PI * 2, ma = 47 / 60 * Math.PI * 2, sa = k * Math.PI * 2; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ha) * 88, -Math.cos(ha) * 88); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(ma) * 134, -Math.cos(ma) * 134); c.stroke();
    c.strokeStyle = acc; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(sa) * 150, -Math.cos(sa) * 150); c.stroke(); c.restore();
    if (held >= T && !fini) { fini = true; b.textContent = 'Lâcher'; b.onclick = finir; }
    requestAnimationFrame(draw);
  }; draw();
};
