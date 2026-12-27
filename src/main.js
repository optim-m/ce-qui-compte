/* Démarrage, boucle, évènements, absence, sauvegarde automatique, fin. */
const Main = (() => {
  let on = false, last = 0, wall = 0, acc = 0, pt = 0, saveT = 0, paused = false, ending = false, neuf = false, averti = false;
  const now = () => Date.now();

  // ---- évènements du moteur ----
  const H = {
    note: i => { Son.note(i); UI.dots(); },
    jump: n => Scene.jump(Math.min(4, n)),
    idea: () => Son.fx('idee'),
    reveal: () => { UI.layout(); UI.shift(); UI.revT = 1; Son.fx('idee'); },
    tierdone: () => { Son.fx('lune'); UI.toast('Tout le monde dort.'); },
    flash: () => { Scene.P.flash = 1; Son.fx('choc'); },
    cry: () => Son.fx('belle'),
    dream: () => { Son.fx('lune'); G.once('tipdream', 'Quelque chose passe devant la fenêtre. On doit pouvoir l’attraper.'); },
    dawn: () => { Save.local(); }, night: () => { UI.layout(); UI.shift(); },
    recount: () => { UI.roll = { t: 0, d: 3.4, a: G.S.legacy.sheep }; Son.fx('remonte'); },
    selfcount: () => UI.bump(1),
    watch: id => { Son.fx('veil'); UI.layout(); UI.toast(WATCH.find(w => w.id === id).nom + ' ne dort pas'); }, watchdone: () => { Son.fx('lune'); UI.shift(); },
    last: () => { UI.layout(); Son.fx('veil'); }, lastbtn: () => { UI.layout(); Son.ambiance(2, 0); },
    human: () => UI.layout(), dive: k => { Son.ambiance(3, k); UI.layout(); }, floor: k => { Son.fx('etage'); Son.ambiance(3, k); },
    surface: r => { Son.fx(r.ok ? 'remonte' : 'choc'); Son.ambiance(3, 0); UI.layout(); UI.shift(); if (r.ok) UI.toast('+' + r.ec + (r.ec > 1 ? ' échos' : ' écho')); Save.local(); },
    alarm: () => Son.fx('reveil'), event: () => Son.fx('idee'),
    eventdone: f => { const p = []; if (f.k) p.push(f.k > 1 ? 'deux étages plus bas' : 'un étage plus bas'); if (f.e) p.push((f.e > 0 ? '+' : '−') + Math.abs(f.e) + ' échos'); if (f.s) p.push((f.s > 0 ? '+' : '−') + Math.abs(f.s) + ' de sommeil'); if (f.d) p.push(f.d > 1 ? 'on fatigue plus vite' : 'on fatigue moins vite'); if (p.length) UI.toast(p.join(' · ')); },
    fond: () => { Son.ambiance(3, 12); UI.layout(); UI.shift(); },
    blackjump: () => { Scene.P.black = 0.01; UI.debord(); },
    overflow: () => { UI.blind = null; UI.fitN = null; $('n')._t = null; Scene.P.flash = 0; Son.ambiance(4, 0); UI.layout(); },
    infbump: () => { const n = $('n'); n.animate && n.animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 110); },
    hotel: () => { UI.layout(); Son.fx('veil'); }, omega: () => { UI.layout(); Son.fx('lune'); }, tower: () => { UI.layout(); Son.fx('lune'); }, diag: () => UI.layout(), diagfound: () => Son.fx('lune'),
    stair: () => UI.layout(), fall: () => UI.layout(),
    blackgo: () => { Scene.P.black = 0.01; },
    pulse: () => { const n = $('n'); n.animate && n.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 2200, iterations: 6 }); },
    minbtn: () => { UI.paint(); UI.layout(); }, one: () => { UI.empreinte(true); Son.fx('lune'); UI.bump(0); }, reg2: () => Son.fx('tic'),
    minute: () => { UI.empreinte(false); document.documentElement.dataset.min = 1; Save.local(); wake(); UI.paint(); UI.layout(); },
    poke: n => { UI.bump(1); Son.note(G.S.dots % 10); G.say(n === 1 ? '« Je savais que vous reviendriez. » La minute repart du début.' : n === 2 ? 'Un de plus. Le registre aussi.' : n === 3 ? '« On ne se refait pas. »' : 'Encore une minute, depuis le début.', n % 2 ? 'm' : ''); Save.local(); },
  };
  function drain() { const q = G.q; if (!q.length) return; G.q = []; for (const e of q) { const f = H[e.type]; if (f) { try { f(e.data); } catch (x) { report(x); } } } }
  function report(x) { if (Main.errs.length < 20) Main.errs.push(String(x && x.stack || x)); if (window.console) console.error(x); }

  // ---- boucle ----
  function frame(t) {
    requestAnimationFrame(frame); if (!on) return;
    let dt = (t - last) / 1000; if (dt < 0.026) return; last = t;
    const w = now(), gap = (w - wall) / 1000; wall = w;
    try {
      if (gap > 3 && !UI.hold) back(gap);
      dt = Math.min(dt, 0.25);
      const S = G.S, stop = UI.hold || paused || (S.act === 3 && S.a3.phase === 'dive' && UI.over);
      if (stop) acc = 0; else { acc += dt; let n = 0; while (acc >= 0.1 && n++ < 4) { acc -= 0.1; G.tick(0.1); } if (S.act === 5 && S.a5.phase === 'minute') A5.watch(w); }
      drain(); state();
      if ((pt += dt) >= 0.1) { pt = 0; UI.paint(); }
      UI.counter(dt); Scene.frame(dt);
      if ((saveT += dt) > 10) { saveT = 0; Save.local(); Save.push(); if (!Save.ok && !Save.cloud && !averti && S.t > 90) { averti = true; UI.toast('Rien ne s’enregistre ici : voir les réglages'); } }
    } catch (x) { report(x); }
  }
  // écrans dictés par l'état (valables aussi après un rechargement)
  function state() {
    const S = G.S; if (UI.hold || paused) return;
    if (S.goto) { const n = S.goto; UI.title(n, n === 2 ? ['Vous passez la barrière.'] : n === 4 ? ['Un de plus.'] : [], () => { if (G.S.goto) G.toAct(n); G.q = []; Save.local(); Save.push(true); }); return; }
    if (S.act === 1 && S.a1.phase === 'dawn' && !(UI.over && UI.over._abs)) UI.aube();
    else if (S.act === 2 && S.a2.last === 4) UI.generique();
    else if (S.act === 3 && S.a3.phase === 'dive' && S.a3.dive && S.a3.dive.h) UI.horloger();
    else if (S.act === 5) { const a = S.a5; if (a.phase === 'minute') { if (!document.documentElement.dataset.min) { document.documentElement.dataset.min = 1; wake(); } marchand(a); } else if (a.phase === 'deal') deal(); else if (a.phase === 'end' && !ending) fin(); }
  }

  // ---- absence ----
  function back(sec) {
    const S = G.S; acc = 0; Scene.P.jump = [];
    if (S.act === 5 && S.a5.phase === 'minute') { A5.watch(now(), true); return; }
    if (S.act === 3 && S.a3.phase === 'dive') { if (!UI.over && !(S.a3.dive && S.a3.dive.h)) pause(S.a3.dive.k ? 'Vous êtes encore à l’étage −' + S.a3.dive.k + '.' : 'Vous n’êtes pas encore au premier étage.'); return; }
    const r = G.away(sec); G.q = G.q.filter(e => ['reveal', 'tier', 'watch'].includes(e.type)); UI.disp = null; UI.shift();
    if (sec > 90 && r) absence(sec, r);
  }
  function pause(t) { paused = true; const o = UI.veil({ cl: 'centre' }); o.int.append(el('h1', '', 'Une pause'), el('p', 'grand', t)); o.pied.append(UI.big('Reprendre', () => { Son.unlock(); o.close(); paused = false; })); }
  function absence(sec, r) {
    if (UI.over) return; const o = UI.veil({ cl: 'centre', seul: 1 }); o.v._abs = 1;
    o.int.append(el('h1', '', Num.dur(sec) + ' d’absence'), el('p', 'grand', G.S.act === 3 ? 'Personne n’est descendu. Quelques échos sont remontés tout seuls.' : r.loup ? 'Le loup est là. Personne n’a osé compter.' : 'Quelqu’un a compté à votre place. Moins vite.'));
    const t = el('table', 'c'); for (const [a, b] of [['Moutons', r.sheep], ['Minutes', r.min], ['Laine', r.l], ['Pensées', r.p], ['Humains endormis', r.H], ['Échos', r.ec]]) if (b >= 1) t.append(el('tr', '', el('td', '', a), el('td', '', '+' + Num.short(Math.floor(b))))); o.int.append(t);
    if (r.dawn) o.int.append(el('p', '', 'Le jour s’est levé sans vous attendre.'));
    if (sec > 14400) { const L = G.S.log.slice(-5); o.int.append(el('h2', '', 'Où vous en étiez'), ...L.map(([x, c]) => el('p', c || '', x))); }
    o.pied.append(UI.big('Reprendre', () => { Son.unlock(); o.close(); }));
  }

  // ---- la minute ----
  let lock = null; async function wake() { try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; } }
  const OFFRES = [[8, 'Un mouton. Je vous le fais à une minute.'], [18, 'Offert, alors.'], [28, 'Une autre nuit ? Je reprends l’ancienne.'], [38, 'Vous allez vous ennuyer.'], [46, 'Moi aussi.'], [52, '… Bonne nuit.'], [56, '']];
  let mk = -1, arm = 0;
  function marchand(a) {
    const e = (now() - a.last) / 1000; let i = -1; OFFRES.forEach(([s], k) => { if (e >= s) i = k; });
    if (arm && now() - arm < 6000) return; if (arm) { arm = 0; mk = -2; }
    if (i === mk) return; mk = i; const m = $('marchand'), s = i < 0 ? '' : OFFRES[i][1];
    if (!s) { m.classList.remove('la'); setTimeout(() => { if (!m.classList.contains('la')) m.hidden = true; }, 800); return; }
    m.hidden = false; m.classList.add('la'); m.firstElementChild.textContent = ty('« ' + s + ' »');
  }
  function signer() { const a = G.S.a5; if (a.phase !== 'minute') return; if (!arm) { arm = now(); $('marchand').firstElementChild.textContent = 'Lui rendre la minute, et tout recommencer ?'; return; } if (now() - arm < 500) return; arm = 0; $('marchand').hidden = true; A5.accept(); }
  function deal() { UI.noir([['« Marché conclu. Vous ne le regretterez pas. On n’aura pas le temps. »', 'm', 900, 5200], ['Mardi.', 'vers', 5800, 8200]], 9600, { then: () => { UI.title(1, [], () => { A5.again(pick(['chiens', 'plume', 'nuit'])); G.q = []; Save.local(); Save.push(true); }); return 'reste'; } }); }

  // ---- fin ----
  function fin() {
    ending = true; const S = G.S, a = S.a5; try { lock && lock.release(); } catch (e) {} lock = null; $('marchand').hidden = true; document.documentElement.dataset.min = 1;
    document.querySelectorAll('.voile:not(#boot)').forEach(v => v.remove()); UI.over = null;
    if (a.vu) return generique(true); Save.local(); Save.push(true);
    Son.ambiance(5, 0); const k = $('pts').lastElementChild; setTimeout(() => { k.className = 'on'; const n = () => Son.note(10, true); if (Son.ac && Son.ac.state !== 'running') Promise.race([Son.ac.resume(), new Promise(r => setTimeout(r, 1000))]).then(n, n); else n(); }, 900);
    UI.paint(); $('n').animate && $('n').animate([{ opacity: 0 }, { opacity: 1 }], 2600);
    (UI.ntl = UI.ntl || []).push(setTimeout(() => { if (G.S === S) generique(false); }, 9000));
  }
  function generique(court) {
    const S = G.S, a = S.a5, T = S.t + (S.past ? S.past.t : 0), L = [], P = 4600; let t = 1400;
    const add = (x, c, d = P) => { L.push([x, c || '', t, t + d - 1300]); t += d; };
    if (!court) { if (a.slept) add('Vous aussi, vous avez fermé les yeux.'); add('Plus personne ne compte.'); add('Il ne manque personne.'); add('Mercredi.', 'vers'); add('Agnès met du sucre dans son café.'); add('Elle ajoute une feuille, à son nom. Trente-huit.', '', 6200); add('Ce qui compte', 'vers', 4600); }
    const b = el('div'); b.style.cssText = 'width:100%;max-width:420px;text-align:left;font-size:16px';
    const tb = el('table', 'c'); tb.style.cssText = '--line:#3a3a36;--mut:#b5ada0'; const L1 = S.legacy || {};
    for (const [x, y] of [['Temps de jeu', Num.dur(T)], ['Nuits', String(L1.nights || 1)], ['Comptés à la main', Num.full(S.stats.taps + (S.past ? S.past.taps : 0))], ['Plongées', String(S.stats.dives)], ['« Encore cinq minutes »', String(S.stats.snooze)], ['Veilleurs laissés debout', String(S.stats.spared)], ['Moutons perdus par le compteur', String(S.stats.lost)], ['Fois où vous avez touché le mouton noir', String(S.stats.black)], ['Minutes ratées', String(S.stats.minuteFails)]]) tb.append(el('tr', '', el('td', '', x), el('td', '', y)));
    b.append(tb, el('p', '', 'Recommencer mardi, avec un souvenir :')); b.style.setProperty('--btn', '#efe7d6'); b.style.setProperty('--btnk', '#111'); b.style.setProperty('--line', '#4a4a46'); b.style.setProperty('--ink', '#efe7d6');
    b.lastChild.style.opacity = 1; const B = [['chiens', 'Quatre chiens'], ['plume', 'Une plume'], ['nuit', 'Des paupières plus lourdes']].filter(([k]) => !S.ng.bonus[k]);
    for (const [k, n] of B.length ? B : [['', 'Sans rien de plus']]) { const u = el('button', 'large creux', n); u.type = 'button'; let ar = 0; u.onclick = () => { if (!ar) { ar = 1; u.textContent = n + ' : toucher encore'; setTimeout(() => { ar = 0; u.textContent = n; }, 3500); return; } ending = false; $('pts').lastElementChild.className = 'vide'; UI.title(1, [], () => { A5.again(k); G.q = []; Save.local(); Save.push(true); }); }; b.append(u); }
    b.append(el('p', '', 'Ou s’arrêter là. C’était le but.')); b.lastChild.style.cssText = 'opacity:.75;text-align:center;margin-top:16px';
    const w = el('div'); w.append(b); L.push([w, 'finc', t]); UI.noir(L, 0);
    if (!court) UI.ntl.push(setTimeout(() => { if (G.S === S) { a.vu = 1; Save.local(); Save.push(true); } }, t)); // rechargée avant, la page rejoue tout le texte
  }

  // ---- départ ----
  function boot() {
    UI.init(); Scene.init($('cv')); const s = Save.load(); G.start(s || null);
    neuf = !s; document.documentElement.dataset.act = G.S.act;
    if (s && s.saved) wall = s.saved; else wall = now();
    document.addEventListener('pointerdown', e => {
      if (on && G.S) { const k = clamp(Math.floor(e.clientX / innerWidth * 24), 0, 23) + ',' + clamp(Math.floor(e.clientY / innerHeight * 48), 0, 47); G.S.map[k] = (G.S.map[k] || 0) + 1; }
      if (on && G.S.act === 5 && G.S.a5.phase === 'minute' && !UI.hold && !e.target.closest('#marchand')) { A5.poke(now()); }
    }, true);
    for (const v of ['touchend', 'click', 'pointerup']) document.addEventListener(v, () => on && Son.unlock(), { passive: true });
    for (const v of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(v, e => { if (!(e.target.closest && e.target.closest('textarea'))) e.preventDefault(); }, { passive: false });
    $('marchand').firstElementChild.onclick = signer;
    document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { Save.local(); Save.push(true); try { Son.ac && Son.ac.suspend(); } catch (e) {} } else { last = performance.now(); Son.reveil(); if (G.S.act === 5 && G.S.a5.phase === 'minute') wake(); } });
    addEventListener('pagehide', () => on && Save.local());
    addEventListener('error', e => report(e.error || e.message)); addEventListener('unhandledrejection', e => report(e.reason));
    try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => { if (on) Save.local(); return { e: G.encode(G.S) }; }); } catch (e) {}
    const b = $('commencer'); b.textContent = neuf ? 'Commencer' : 'Reprendre'; $('titre2').textContent = neuf ? 'Il est 23 h 47.' : 'Acte ' + ['', 'I', 'II', 'III', 'IV', 'V'][G.S.act] + ' · ' + Num.dur(G.S.t + (G.S.past ? G.S.past.t : 0)) + ' de jeu';
    b.onclick = () => { if (on || UI.over) return; Son.unlock(); go(neuf); };
    $('version').textContent = 'Version ' + VERSION.n; $('aicode').hidden = !neuf; $('aicode').onclick = () => { if (!on && !UI.over) UI.coller(); };
    const web = typeof Web !== 'undefined' && Web.accueil(neuf); if (web) { $('titre2').after(web); if (neuf) { b.textContent = 'Jouer ici'; b.classList.add('creux'); } }
    document.documentElement.classList.add('vite');
    try { UI.mount(); } catch (x) { // sauvegarde illisible : l'autre emplacement, sinon une partie neuve
      report(x); let bon = false; for (const [, z] of Save.all().slice(1)) { try { G.S = z; UI.mount(); bon = true; break; } catch (y) { report(y); } }
      if (!bon) { G.S = null; G.start(null); neuf = true; wall = now(); UI.mount(); b.textContent = 'Commencer'; $('titre2').textContent = 'Il est 23 h 47.'; }
    }
    requestAnimationFrame(frame);
    Save.surPerte(ailleurs); Save.connect(remote);
    // rechargement à chaud (nouvelle version publiée) : on reprend sans repasser par le titre
    try { const h = window.claude && window.claude.hot; if (h && h.ready) h.ready(d => { if (on || !d || !d.e) return; let z = null; try { z = G.decode(d.e); } catch (e) {} if (z && G.valid(z) && take(z, false, true)) go(false); }); } catch (e) {}
  }
  function go(nouveau) {
    $('boot').classList.add('sort'); setTimeout(() => $('boot').remove(), 900); UI.over = null; last = performance.now(); Save.prendre();
    if (nouveau) wall = now(); on = true; setTimeout(() => document.documentElement.classList.remove('vite'), 300);
    if (nouveau && G.S.t < 1) UI.title(1);
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
  }
  // une autre partie existe sur le compte. verdict 'la' : elle prolonge celle-ci ; 'demander' : on ne peut pas choisir seul
  function remote(s, verdict, fini) {
    const T = z => z.t + (z.past ? z.past.t : 0);
    if (!on && verdict === 'la') { neuf = false; take(s, false, true); $('commencer').textContent = 'Reprendre'; $('titre2').textContent = 'Partie retrouvée · ' + Num.dur(T(s)) + ' de jeu'; return fini(false); }
    if (on && verdict === 'la' && G.S.t < 60 && !(G.S.gen > 0)) { fini(false); return take(s, true); }
    if (on && verdict === 'la' && (s.gen || 0) === (G.S.gen || 0) && s.act === G.S.act && s.t - G.S.t < 60) return fini(true); // quelques secondes d'écart : même partie
    const ask = () => {
      if (!on || UI.over || UI.hold || G.S.act === 5 && ['minute', 'end'].includes(G.S.a5.phase)) return setTimeout(ask, 1500);
      const v = G.choix(G.S, s); if (v === 'ici') return fini(true);
      const d = z => 'acte ' + ['', 'I', 'II', 'III', 'IV', 'V'][z.act] + ', ' + Num.dur(T(z)) + ' de jeu', o = UI.veil({ cl: 'centre', seul: 1 });
      o.int.append(el('h1', '', v === 'la' ? 'Plus loin, ailleurs' : 'Deux parties'), el('p', 'grand', (v === 'la' ? 'Cette partie a continué sur un autre appareil : ' : 'Votre compte garde une autre partie : ') + d(s) + '.'), el('p', '', 'Celle-ci : ' + d(G.S) + '. On n’en garde qu’une.'));
      // deux touchers espacés : l'une des deux parties va disparaître
      const deux = (t, f, creux) => { let a = 0; const b = UI.big(t, () => { if (!o.ok()) return; if (!a) { a = performance.now(); b.textContent = (creux ? 'Effacer l’autre' : 'Effacer celle-ci') + ' ? Toucher encore'; setTimeout(() => { a = 0; b.textContent = t; }, 4000); return; } if (performance.now() - a < 500) return; o.close(); f(); }, creux); return b; };
      o.pied.append(deux(v === 'la' ? 'Reprendre la plus avancée' : 'Prendre l’autre', () => { fini(false); s.old = [...(s.old || []), G.S.id].slice(-12); take(s, true); }), deux('Garder celle-ci', () => { G.remplace(G.S, s); Save.local(); fini(true); }, true));
    }; ask();
  }
  // un autre onglet a pris la main : celui-ci n'écrit plus
  function ailleurs() {
    const poser = () => {
      if (UI.hold) return setTimeout(poser, 1500); paused = true; const o = UI.veil({ cl: 'centre', seul: 1 });
      o.int.append(el('h1', '', 'Un autre onglet'), el('p', 'grand', 'La partie continue ailleurs. Ici, plus rien ne s’enregistre.'));
      o.pied.append(UI.big('Reprendre ici', () => { if (!o.ok()) return; const s = Save.load(); o.close(); paused = false; Save.prendre(); if (s) take(s, true); }));
    }; poser();
  }
  function nettoyer() { (UI.ntl || []).forEach(clearTimeout); (UI.ntl2 || []).forEach(clearTimeout); ending = false; paused = false; mk = -1; arm = 0; G.q = []; UI.roll = null; UI.blind = null; UI.fitN = null; UI.disp = null; }
  function take(s, live, boot0) {
    const avant = G.S; nettoyer(); UI.jour(); G.S = s; wall = boot0 ? (s.saved || now()) : now();
    try { UI.mount(); UI.acts[s.act].counter(); } catch (x) { report(x); G.S = avant; UI.mount(); UI.toast('Sauvegarde illisible'); return false; }
    if (!boot0) { Save.local(); Save.push(true); } if (live) UI.toast('Partie chargée'); return true;
  }
  // une partie venue d'un code, en jeu ou depuis l'écran de départ
  function charger(s) {
    const n = G.remplace(s, G.S); if (on) return take(n, true);
    if (neuf) n.old = []; // rien n'a été remplacé : si le compte garde une autre version de cette partie, on posera la question
    if (!take(n, false, true)) return false; neuf = false; Son.unlock(); go(false); Save.local(); Save.push(true); UI.toast('Partie chargée'); return true;
  }
  function reset() { UI.title(1, [], () => { const N = UI.ntl; UI.ntl = null; nettoyer(); UI.ntl = N; const o = G.S, S = G.remplace(G.fresh(), o); S.opt = o.opt; G.S = S; A1.init(); wall = now(); Save.local(); Save.push(true); }); }
  return { boot, take, charger, reset, errs: [], get on() { return on; }, get neuf() { return neuf; }, _go: go };
})();

// le nombre déborde : de vrais carrés, jusqu'à ce que l'écran n'en puisse plus
UI.debord = function () {
  let b; try { b = BigInt(1e200) * 7n + BigInt(Math.floor(Math.random() * 9e15)); } catch (e) { return; } this.blind = 1;
  const n = $('n'), W = $('compteur').clientWidth; cls(n, 'mur', true); let i = 0;
  const step = () => { if (!this.blind) return; const s = b.toString(); n._t = s; n.textContent = Num.group(s).split(FIN).join(FIN + '\u200b'); const A = Math.min(innerHeight * 0.5, 130 + i * 90); n.style.fontSize = clamp(Math.sqrt(W * A / (s.length * 1.33 * 0.5 * 1.2)), 4, 20).toFixed(1) + 'px'; Son.fx('choc'); if (++i < 5) { b = b * b; setTimeout(step, 480); } }; step();
};
Main.boot();
