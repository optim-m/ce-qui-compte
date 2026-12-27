/* Interface : outils, coque commune (compteur, journal, onglets, idées, voiles). */
const $ = id => document.getElementById(id);
// typographie : espaces insécables devant les ponctuations hautes et dans les guillemets
const ty = s => String(s).replace(/« /g, '«\u00a0').replace(/ ([»?!:;%])/g, '\u00a0$1');
function el(tag, cls, ...kids) {
  const n = document.createElement(tag); if (cls) n.className = cls;
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(ty(k)));
  return n;
}
const txt = (n, s) => { if (n._t !== s) { n._t = s; n.textContent = ty(s); } };
const htm = (n, s) => { if (n._t !== s) { n._t = s; n.innerHTML = s; } };
const cls = (n, c, v) => { v = !!v; if ((n['_c' + c]) !== v) { n['_c' + c] = v; n.classList.toggle(c, v); } };
const sty = (n, k, v) => { if (n['_s' + k] !== v) { n['_s' + k] = v; n.style.setProperty(k, v); } };

const UI = {
  acts: {}, hold: 0, tab: null, tabs: [], binds: [], tabBinds: [], common: [], disp: 0, lastLayout: 0, lastCount: 0, over: null, blind: null, pageAt: 0,
  VERS: [null, 'Au clair de la lune,', 'Prête-moi ta plume', 'Ma chandelle est morte,', 'Je n’ai plus de feu.', 'Ouvre-moi ta porte,'],

  vis(n, v) { v = !!v; if (n.hidden === v) { n.hidden = !v; return true; } if (n._v === undefined) { n._v = 1; n.hidden = !v; } return false; },
  shift() { this.lastLayout = performance.now(); },
  // un achat est ignoré juste après un déplacement de la mise en page
  guard() { return performance.now() - this.lastLayout > 280; },

  init() {
    const pts = $('pts'); for (let i = 0; i < 11; i++) pts.append(el('i', i === 10 ? 'vide' : ''));
    $('journal').onclick = () => this.journal();
    $('reglages').onclick = e => { e.stopPropagation(); this.settings(); };
    this.plus = []; for (let i = 0; i < 6; i++) { const p = el('span', 'plus'); $('scene').append(p); this.plus.push(p); }
    this.pi = 0;
    const b = $('compter');
    b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; e.preventDefault(); Son.unlock(); b.classList.add('bas'); this.count(); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => b.classList.remove('bas'));
    b.addEventListener('click', e => { if (e.detail === 0) this.count(); }); // clavier, lecteur d'écran
    $('scene').addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = $('cv').getBoundingClientRect(), id = Scene.hit(e.clientX - r.left, e.clientY - r.top);
      if (e.target.closest('#n')) return this.touchCounter();
      if (id) return this.sceneTap(id);
      const A = this.acts[G.S.act]; A.scene && A.scene();
    });
    addEventListener('resize', () => { this.layout(); this.fitN = null; });
    if (window.ResizeObserver) new ResizeObserver(() => { Scene.resize(); try { G.S && Scene.frame(0); } catch (e) {} }).observe($('scene'));
  },

  count() {
    if (this.hold || this.over) return;
    const A = this.acts[G.S.act], B = A.button; if (!B || !B.vis() || (B.off && B.off())) return;
    this.lastCount = performance.now();
    const v = B.tap(); if (!v) return;
    this.bump(v);
  },
  bump(v) {
    const n = $('n'); if (n.animate) n.animate([{ transform: 'scale(1.045)' }, { transform: 'scale(1)' }], { duration: 130, easing: 'ease-out' });
    if (typeof v === 'number' && v > 0 && G.S.act !== 4) this.float('+' + Num.tiny(v));
  },
  float(s) {
    const p = this.plus[this.pi++ % this.plus.length]; p.textContent = s;
    const x = (Math.random() - 0.5) * 120; const top = $('n').offsetHeight + $('compteur').offsetTop - 14; p.style.top = top + 'px';
    if (p.animate) p.animate([{ opacity: 0, transform: `translate(${x}px, 18px)` }, { opacity: 1, transform: `translate(${x}px, 4px)`, offset: 0.2 }, { opacity: 0, transform: `translate(${x}px, -26px)` }], { duration: 800, easing: 'ease-out' });
  },

  touchCounter() {
    const S = G.S;
    if (S.act === 5 && A5.touchCounter()) return;
    if (S.act === 5 || this.hold) return;
    S.stats.counter++;
    if (S.stats.counter === 1) G.say('Ne touchez pas au compteur.');
    else if (S.stats.counter === 4) G.say('On ne touche pas au compteur.');
  },
  sceneTap(id) {
    const S = G.S; if (this.hold) return;
    if (id === 'dream') { const t = A1.catchDream(); if (t) { Son.fx('lune'); this.toast(t); } return; }
    if (id === 'black') {
      S.stats.black++;
      if (S.act === 1 || S.act === 2) { if (S.t - (this.lastBlack || -99) > 4 || S.stats.black < 2) { this.lastBlack = S.t; G.say('Rien à signaler.'); } }
      else if (S.act === 3) { if (S.a3.phase === 'fond' && S.a3.fs === 1) return this.count(); if (S.a3.phase === 'surface' && S.t - (this.lastBlack || -99) > 8) { this.lastBlack = S.t; G.say(pick(['Je dors. Enfin, presque.', 'Descendez, je vous rejoins.', 'Rien à signaler. Pour une fois que c’est vrai.'])); } }
      Son.fx('belle');
    }
  },

  // ---- mise en page ----
  layout() {
    const A = this.acts[G.S.act], H = $('app').clientHeight || innerHeight, v = A.sh ? A.sh(H) : 0.34 * H;
    sty($('scene'), '--sh', Math.round(v) + 'px');
  },
  mount() {
    const act = G.S.act, A = this.acts[act];
    document.documentElement.dataset.act = act; delete document.documentElement.dataset.min;
    this.binds = []; this.tabBinds = []; this.tabs = []; this.ideaEls = null;
    $('stats').replaceChildren(); $('panneaux').replaceChildren(); $('extra').replaceChildren(); $('onglets').replaceChildren();
    $('compter').hidden = true; this.disp = null; this.fitN = null; this.journalN = -1; Scene.reset();
    $('carte').classList.remove('on'); $('marchand').hidden = true;
    A.build && A.build(f => { this.binds.push(f); });
    for (const t of A.tabs || []) {
      const b = el('button', '', t.nom), dot = el('i'); dot.hidden = true; b.append(dot); b.type = 'button';
      this.press(b, () => { if (performance.now() - this.lastCount > 160) this.open(t.id); return true; });
      const root = el('div', 'pan'); root.hidden = true; $('panneaux').append(root); $('onglets').append(b);
      const o = { t, b, dot, root, binds: [], built: false, y: 0, seen: 0 }; this.tabs.push(o);
    }
    this.tab = null; this.open((A.tabs && A.tabs[0] || {}).id); this.layout(); this.paint(); this.dots();
    Son.ambiance(act, 0);
  },
  open(id) {
    const o = this.tabs.find(x => x.t.id === id); if (!o) return;
    const P = $('panneaux'); const old = this.tabs.find(x => x.t.id === this.tab); if (old) { old.y = P.scrollTop; old.root.hidden = true; }
    if (!o.built) { o.built = true; o.t.build(o.root, f => o.binds.push(f)); }
    o.root.hidden = false; this.tab = id; o.seen = o.t.mark ? o.t.mark() : 0; o.root._y = 1; P.scrollTop = o.y; this.shift();
    for (const f of o.binds) f();
    for (const x of this.tabs) cls(x.b, 'on', x === o);
  },
  paint() { // 10 fois par seconde
    const S = G.S, A = this.acts[S.act];
    for (const f of this.binds) f();
    let shown = 0;
    for (const o of this.tabs) {
      const v = o.t.vis(); if (this.vis(o.b, v)) this.lastTabs = performance.now(); if (v) shown++;
      if (v && o.t.id !== this.tab) { const m = o.t.mark ? o.t.mark() : 0, h = o.t.hot ? o.t.hot() : false; o.dot.hidden = !(h || m > o.seen); if (m < o.seen) o.seen = m; } else o.dot.hidden = true;
      if (!v && o.t.id === this.tab) { const n = this.tabs.find(x => x.t.vis()); if (n) this.open(n.t.id); else o.root.hidden = true; }
      if (o.t.id === this.tab && v) { if (o.root.hidden) { o.root.hidden = false; } for (const f of o.binds) f(); }
    }
    this.vis($('onglets'), shown > 1);
    const B = A.button, c = $('compter'); cls(c, 'serre', shown > 1); cls(c, 'leger', B && B.light && B.light());
    const bv = B && B.vis(); this.vis(c, bv);
    if (bv) { if (this.bl === undefined) { c.append(this.bl = el('span'), this.bs = el('small')); } txt(this.bl, B.label()); const s = B.sub ? B.sub() || '' : ''; txt(this.bs, s); this.vis(this.bs, !!s); cls(c, 'off', B.off && B.off()); }
    this.vis($('bas'), bv || shown > 1 || $('extra').childElementCount > 0 && ![...$('extra').children].every(x => x.hidden));
    this.sub(); this.log();
  },
  sub() {
    const c = this.acts[G.S.act].counter();
    if ('sousHtml' in c) htm($('sousn'), c.sousHtml || ''); else txt($('sousn'), c.sous || '');
    if (!c.regn) txt($('reg'), c.reg || ''); this.vis($('reg'), !!(c.reg || c.regn));
    txt($('led'), this.acts[G.S.act].clock ? this.acts[G.S.act].clock() : '23:47');
  },
  // 30 fois par seconde
  counter(dt) {
    const c = this.acts[G.S.act].counter(), n = $('n');
    if (this.blind) return;
    if (c.html != null) { if (n._t !== c.html) { htm(n, c.html); cls(n, 'mur', false); this.fit(n, 60); } return; }
    let v = c.n; if (this.disp == null || !Number.isFinite(v) || !Number.isFinite(this.disp)) this.disp = v;
    else if (this.roll) { const k = Math.min(1, (this.roll.t += dt) / this.roll.d), e = 1 - Math.pow(1 - k, 3); this.disp = Math.pow(10, (1 - e) * Math.log10(Math.max(1, this.roll.a)) + e * Math.log10(Math.max(1, v))); if (k >= 1) { this.roll = null; this.disp = v; } }
    else { const d = v - this.disp; if (Math.abs(d) < 3 || Math.abs(d) < Math.abs(v) * 1e-9) this.disp = v; else if (d > 0 && v > 1e4 && this.disp > 0 && v / this.disp > 30) this.disp = Math.pow(10, Math.log10(this.disp) + (Math.log10(v) - Math.log10(this.disp)) * Math.min(1, dt * 3.2)); else this.disp += d * Math.min(1, dt * 9); }
    const s = Num.full(this.disp), wall = s.length > 23; if (c.regn) txt($('reg'), 'Registre : ' + Num.full(Math.floor(this.disp + 1e-6) + 1));
    if (wall) { const h = s.split(FIN).join(FIN + '\u200b'); if (n._t !== h) { n._t = h; n.textContent = h; if (this.fitN !== 'w' + s.length) { this.fitN = 'w' + s.length; cls(n, 'mur', true); const W = $('compteur').clientWidth, a = c.area || 104; n.style.fontSize = clamp(Math.sqrt(W * a / (s.length * 0.60 * 1.2)), 11.5, 34).toFixed(1) + 'px'; } } return; }
    cls(n, 'mur', false); if (n._t !== s) { txt(n, s); this.fit(n, c.max || 68); }
  },
  fit(n, max) {
    const key = (n._t || '').replace(/\d/g, '0') + max; if (this.fitN === key) return; this.fitN = key;
    n.style.fontSize = max + 'px'; const w = n.offsetWidth, W = $('compteur').clientWidth; if (w > W) n.style.fontSize = Math.max(13, Math.floor(max * W / w * 10) / 10) + 'px';
  },
  dots() { const d = G.S.dots, k = $('pts').children; for (let i = 0; i < 10; i++) cls(k[i], 'on', i < d); },
  log() {
    const L = G.S.log; const key = L.length + '|' + (L.length ? L[L.length - 1][0] : ''); if (this.journalN === key) return; this.journalN = key;
    const box = $('lignes'); box.replaceChildren(...L.slice(-4).map(([t, c]) => el('p', c || '', t)));
    if (box.animate) box.animate([{ transform: 'translateY(14px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
  },
  toast(s) { const t = $('toast'); t.textContent = ty(s); t.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => t.classList.remove('on'), 1900); },
  banner(s) { this.toast(s); },

  // ---- briques ----
  // ligne d'achat : {nom, n?, dit, cost, buy, vis, show?}
  row(root, B, o) {
    const t = el('div', 't'), nm = el('span'), em = el('em'), d = el('div', 'd'), b = el('button', 'ach'), c = el('span'), sm = el('small'); b.type = 'button'; t.append(nm, ' ', em); b.append(c, sm);
    const r = el('div', 'row', el('div', '', t, d), b); r.hidden = true; root.append(r);
    const buy = () => { if (!this.guard()) return false; const ok = o.buy(); if (ok) { Son.fx('buy'); this.paint(); } return ok; };
    this.press(b, buy, o.hold);
    B(() => {
      const v = !o.vis || o.vis(); if (this.vis(r, v)) this.shift(); if (!v) return;
      txt(nm, typeof o.nom === 'function' ? o.nom() : o.nom); txt(em, o.n ? o.n() : ''); txt(d, typeof o.dit === 'function' ? o.dit() : o.dit || '');
      const k = o.cost(), max = k === Infinity; txt(c, max ? 'Au maximum' : o.show ? o.show(k) : Num.tiny(k)); txt(sm, max ? '' : o.unit || ''); cls(b, 'non', !o.can());
      b.setAttribute('aria-label', (typeof o.nom === 'function' ? o.nom() : o.nom) + ', acheter');
    });
    return r;
  },
  // appui simple, ou maintenu pour répéter
  press(b, fn, hold) {
    // au doigt, l'action part au relâchement : aucun « click » n'arrive quand l'autre pouce est posé ailleurs
    let tm = 0, eat = false, id = null, x0 = 0, y0 = 0, fait = -1e9;
    const stop = () => { clearTimeout(tm); tm = 0; };
    b.addEventListener('click', e => { if (eat || performance.now() - fait < 700) { eat = false; return; } if (!fn() && e.detail) Son.fx('non'); });
    b.addEventListener('pointerdown', e => { eat = false; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; stop(); if (!hold) return; const go = () => { eat = true; if (fn()) tm = setTimeout(go, 95); else tm = 0; }; tm = setTimeout(go, 430); });
    b.addEventListener('pointermove', e => { if (e.pointerId === id && Math.hypot(e.clientX - x0, e.clientY - y0) > 12) { stop(); id = null; } });
    b.addEventListener('pointerup', e => { const bon = e.pointerId === id && !eat && e.pointerType === 'touch'; stop(); id = null; if (bon) { fait = performance.now(); if (!fn()) Son.fx('non'); } });
    for (const v of ['pointercancel', 'pointerleave']) b.addEventListener(v, () => { stop(); id = null; });
  },
  slider(root, o) { // {get, set, zone?, val, a, b}
    const zone = el('div', 'zone'), pt = el('div', 'pt'), val = el('div', 'val'), g = el('div', 'gliss', el('div', 'rail'), zone, pt, val); root.append(g);
    g.setAttribute('role', 'slider'); g.tabIndex = 0; g.setAttribute('aria-label', o.nom); g.setAttribute('aria-valuemin', 0); g.setAttribute('aria-valuemax', 100);
    if (o.a) root.append(el('div', 'bouts', el('span', '', o.a), el('span', '', o.b)));
    let id = null, x0 = 0, v0 = 0, at0 = 0, sur = false;
    const W = () => g.clientWidth - 28;
    g.addEventListener('pointerdown', e => { if (id != null) return; id = e.pointerId; try { g.setPointerCapture(id); } catch (_) {} x0 = e.clientX; sur = false; at0 = (e.clientX - g.getBoundingClientRect().left - 14) / W(); }); // rien ne bouge avant un vrai glissé : le doigt veut peut-être faire défiler
    g.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!sur) { if (Math.abs(e.clientX - x0) < 6) return; sur = true; if (Math.abs(at0 - o.get()) > 0.13) o.set(clamp(at0, 0, 1)); v0 = o.get(); x0 = e.clientX; } o.set(clamp(v0 + (e.clientX - x0) / W(), 0, 1)); up(); });
    g.addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; if (!sur) { o.set(clamp(at0, 0, 1)); up(); } });
    for (const v of ['pointercancel', 'lostpointercapture']) g.addEventListener(v, e => { if (e.pointerId === id) id = null; });
    g.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 0.04 : e.key === 'ArrowLeft' ? -0.04 : 0; if (d) { o.set(clamp(o.get() + d, 0, 1)); up(); e.preventDefault(); } });
    const up = () => {
      const v = o.get(); sty(pt, 'left', `calc(14px + (100% - 28px) * ${v.toFixed(4)})`); sty(val, 'left', `clamp(40px, calc(14px + (100% - 28px) * ${v.toFixed(4)}), calc(100% - 40px))`); txt(val, o.val ? o.val() : ''); g.setAttribute('aria-valuenow', Math.round(v * 100));
      const z = o.zone && o.zone(); zone.hidden = !z; if (z) { sty(zone, 'left', `calc(14px + (100% - 28px) * ${clamp(z[0], 0, 1).toFixed(3)})`); sty(zone, 'width', `calc((100% - 28px) * ${(clamp(z[1], 0, 1) - clamp(z[0], 0, 1)).toFixed(3)})`); }
    };
    return up;
  },
  gauge(h) { const i = el('i'), u = el('u'); u.hidden = true; const g = el('div', 'jauge', i, u); if (h) g.style.height = h + 'px'; return { g, set(v, m) { sty(i, 'transform', 'scaleX(' + clamp(v, 0, 1).toFixed(3) + ')'); if (m != null) { u.hidden = false; sty(u, 'left', (clamp(m, 0, 1) * 100).toFixed(1) + '%'); } else u.hidden = true; }, col(c) { sty(i, 'background', c); } }; },
  stat(nom) { const b = el('b'), sp = el('small'); return { d: el('div', '', b, ' ' + nom + ' ', sp), b, sp }; },
  stepper(get, set, min, max, fmt) {
    const m = el('button', '', '−'), p = el('button', '', '+'), b = el('b'); m.type = p.type = 'button'; m.setAttribute('aria-label', 'moins'); p.setAttribute('aria-label', 'plus');
    const up = () => { txt(b, fmt ? fmt(get()) : String(get())); m.disabled = get() <= min; p.disabled = get() >= max; };
    this.press(m, () => { if (get() <= min) return false; set(get() - 1); up(); return true; }, true); this.press(p, () => { if (get() >= max) return false; set(get() + 1); up(); return true; }, true); up();
    return { d: el('div', 'pas', m, b, p), up };
  },

  // ---- idées ----
  ideasTab(nom = 'Idées', head) {
    return {
      id: 'idees', nom, vis: () => this.acts[G.S.act].ideasOn(), mark: () => G.S.vis.filter(i => G.canBuy(G.ideaById[i])).length,
      build: (root, B) => {
        head && head(root, B);
        const box = el('div'), vide = el('p', 'note', 'Rien pour l’instant. Ça vient quand on n’y pense pas.'); root.append(vide, box);
        const E = {};
        B(() => {
          const V = G.S.vis;
          for (const id of V) if (!E[id]) {
            const I = G.ideaById[id], c = el('span'), e = el('div', 'e', I.eff || ''), b = el('button', 'idee neuf', el('div', 't', el('span', '', I.nom), c), el('div', 'd', I.txt), I.eff ? e : null); b.type = 'button';
            this.press(b, () => { if (b._p || !this.guard()) return true; if (!G.buyIdea(id)) return false; b._p = 1; b.classList.add('pris'); Son.fx('idee'); delete E[id]; this.shift(); setTimeout(() => { b.remove(); this.shift(); }, 260); this.paint(); return true; });
            box.append(b); E[id] = { b, c, I, e };
          }
          for (const id in E) { const { b, c, I, e } = E[id]; if (!V.includes(id) && !b._p) { b.remove(); delete E[id]; continue; } txt(c, this.priceText(G.price(I))); cls(b, 'oui', G.canBuy(I)); if (I.P) txt(e, I.eff + (I.ok() ? '' : ' · à partir de ' + Num.of(I.P, 'moutons'))); }
          const s = G.S.act === 2 && !V.length ? A2.prochain() : 0; txt(vide, s ? 'Rien pour l’instant. La prochaine viendra vers ' + Num.of(Number(s.toPrecision(2)), 'moutons') + ', ou au prochain veilleur.' : 'Rien pour l’instant. Ça vient quand on n’y pense pas.'); this.vis(vide, !V.length);
        });
      },
    };
  },
  priceText(c) { const u = { p: ['pensée', 'pensées'], l: ['laine', 'laine'], e: ['écho', 'échos'], m: ['min', 'min'] }; const r = []; for (const k in c) if (c[k] > 0) r.push(Num.tiny(c[k]) + ' ' + u[k][c[k] >= 2 ? 1 : 0]); return r.join(' · '); },

  // ---- voiles ----
  veil(opt = {}) { // {pied:[...], cl, close}
    const int = el('div', 'int' + (opt.cl ? ' ' + opt.cl : '')), pied = el('div', 'pied'), v = el('div', 'voile', int, pied);
    v.setAttribute('role', 'dialog'); document.body.append(v); const prev = this.over; this.over = v; const at = performance.now(), mn = opt.seul ? 1000 : 350;
    if (opt.seul) { sty(pied, 'pointer-events', 'none'); sty(pied, 'opacity', '.35'); setTimeout(() => { sty(pied, 'pointer-events', 'auto'); sty(pied, 'opacity', '1'); }, 900); } // ouvert sans le joueur : un pouce lancé ne doit pas le refermer
    const o = { v, int, pied, closed: false, ok: () => performance.now() - at > mn, close: () => { if (o.closed) return; o.closed = true; v.classList.add('sort'); this.over = prev && prev.isConnected ? prev : null; setTimeout(() => v.remove(), 520); this.shift(); } };
    return o;
  },
  big(label, fn, creux) { const b = el('button', 'large' + (creux ? ' creux' : ''), label); b.type = 'button'; b.onclick = fn; return b; },
  journal() {
    if (this.over || this.hold || G.S.act === 5 && ['minute', 'end'].includes(G.S.a5.phase)) return; const o = this.veil();
    o.int.append(el('h1', '', 'Journal'));
    for (const [t, c] of G.S.log) o.int.append(el('p', c || '', t));
    o.pied.append(this.big('Refermer', () => o.close())); requestAnimationFrame(() => { o.int.scrollTop = 1e6; });
  },
  settings() {
    if (this.over) return; const o = this.veil(), S = G.S; o.v._regl = o;
    o.int.append(el('h1', '', 'Réglages'));
    const tog = (nom, k, after) => { const b = el('b'), r = el('button', 'regl', el('span', '', nom), b); r.type = 'button'; const up = () => { txt(b, G.S.opt[k] ? 'Oui' : 'Non'); r.setAttribute('aria-pressed', !!G.S.opt[k]); }; r.onclick = () => { G.S.opt[k] = G.S.opt[k] ? 0 : 1; up(); after && after(); }; up(); o.int.append(r); };
    tog('Notes et sons', 'snd', () => { Son.unlock(); G.S.opt.snd && Son.fx('buy'); }); tog('Fond sonore', 'amb', () => { Son.unlock(); Son.setAmb(); });
    o.int.append(el('p', 'note', 'Si vous n’entendez rien, vérifiez que l’iPhone n’est pas en mode silencieux.'));
    const T = S.t + (S.past ? S.past.t : 0);
    const t = el('table', 'c'); for (const [a, b] of [['Temps de jeu', Num.dur(T)], ['Comptés à la main', Num.full(S.stats.taps + (S.past ? S.past.taps : 0))], ['Copie en ligne', ['Non', 'Oui', 'En attente du réseau'][Save.cloud]]]) t.append(el('tr', '', el('td', '', a), el('td', '', b)));
    o.int.append(el('h2', '', 'Partie'), t, el('p', 'note', Save.local() || Save.ok ? 'La partie s’enregistre toute seule sur cet appareil.' : Save.cloud ? 'Cet appareil refuse d’enregistrer. La partie est gardée en ligne, sur votre compte. Par prudence, copiez aussi le code.' : 'Cet appareil refuse d’enregistrer : la partie sera perdue à la fermeture. Copiez le code avant de partir.'),
      el('h2', '', 'Code de partie'), el('p', 'note', 'Toute la partie tient dans un code. Gardez-le à l’abri, dans une note par exemple, ou collez-le dans le jeu sur un autre appareil.'));
    const st = el('p', 'note'); st.setAttribute('role', 'status'); let code = '', vu = 0; const pret = async () => { const n = ++vu, c = await Save.code(); if (n === vu) code = c; }; pret();
    const maj = setInterval(() => o.closed ? clearInterval(maj) : pret(), 1500); // le code est prêt avant le toucher : l'iPhone n'autorise la copie que tout de suite
    o.int.append(el('div', 'duo', this.gros('Copier le code', () => this.copier(code || Save.text(), st)), this.gros('Coller un code', () => this.coller())), st);
    let a2 = 0; const raz = this.big('Tout recommencer', () => { a2++; if (a2 === 1) raz.textContent = 'Effacer cette partie pour de bon ?'; else { o.close(); Main.reset(); } }, true);
    o.int.append(raz, el('h2', '', 'Version ' + VERSION.n), el('p', 'note', 'Du ' + VERSION.le + '. Caractères : Averia Serif Libre, de Dan Sayers, licence OFL. Tout le reste a été compté à la main.'));
    if (typeof Web !== 'undefined') Web.neuve().then(n => { if (n && !o.closed && Save.ok) raz.nextSibling.nextSibling.after(this.big('Passer à la version ' + n, () => { Save.local(); location.reload(); }, true)); });
    o.pied.append(this.big('Revenir', () => o.close()));
  },

  gros(label, fn) { const b = el('button', 'gros', label); b.type = 'button'; b.onclick = fn; return b; },
  // copie immédiate ; sinon le code s'affiche, sélectionné
  async copier(code, st) {
    try { await navigator.clipboard.writeText(code); st.textContent = 'Code copié (' + Num.full(code.length) + ' caractères).'; return true; } catch (e) {}
    const ta = el('textarea', 'svg'); ta.value = code; ta.readOnly = true; ta.setAttribute('aria-label', 'Code de partie'); st.after(ta); ta.focus(); ta.setSelectionRange(0, code.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    if (ok) { ta.remove(); st.textContent = 'Code copié (' + Num.full(code.length) + ' caractères).'; } else st.textContent = 'Le code est sélectionné : copiez-le à la main.'; return ok;
  },
  // coller un code : lu d'un toucher si l'appareil l'autorise, sinon collé dans le cadre
  coller() {
    let lu = null; try { lu = navigator.clipboard.readText(); } catch (e) {}
    const o = this.veil(), ta = el('textarea', 'svg'), st = el('p', 'note'), quoi = el('p', 'grand'); let s = null, n = 0, arm = 0; if (!Main.on) o.v.style.zIndex = 55;
    ta.setAttribute('aria-label', 'Code de partie'); ta.spellcheck = false; ta.autocapitalize = 'off'; ta.setAttribute('autocorrect', 'off'); ta.placeholder = 'CQC2.…'; st.setAttribute('role', 'status');
    const joue = () => Main.on || !Main.neuf, nom = 'Charger cette partie', b = this.big(nom, () => {
      if (!o.ok() || !s) return; if (joue() && !arm) { arm = performance.now(); b.textContent = 'Remplacer la partie en cours ? Toucher encore'; return; } if (joue() && performance.now() - arm < 500) return;
      ta.blur(); o.close(); while (this.over && this.over._regl) this.over._regl.close(); Main.charger(s);
    });
    const voir = async () => { const k = ++n; arm = 0; b.textContent = nom; s = null; b.disabled = true; quoi.textContent = ''; if (!ta.value.trim()) { st.textContent = 'Touchez longuement le cadre, puis « Coller ».'; return; } const r = await Save.lire(ta.value); if (k !== n) return;
      if (r.mal) { st.textContent = r.mal; return; } s = r.s; b.disabled = false; st.textContent = 'Le code est bon.'; quoi.textContent = 'Acte ' + ['', 'I', 'II', 'III', 'IV', 'V'][s.act] + ', ' + Num.dur(s.t + (s.past ? s.past.t : 0)) + ' de jeu.'; };
    ta.addEventListener('input', voir); ta.addEventListener('blur', () => scrollTo(0, 0));
    o.int.append(el('h1', '', 'Coller un code'), el('p', '', 'Le code copié depuis les réglages du jeu, ici ou sur un autre appareil.'), ta, st, quoi); o.pied.append(b, this.big('Revenir', () => { ta.blur(); o.close(); }, true)); o.pied.lastChild.style.marginTop = '10px';
    voir(); if (lu && lu.then) lu.then(x => { if (!o.closed && !ta.value && x) { ta.value = x; voir(); } }, () => {});
  },

  // ---- noir : titres d'actes, génériques ----
  // lines : [texte ou nœud, classe, apparaît à, disparaît à (ms)] ; cover : appelé une fois l'écran noir ; then : à la fin ('reste' = garder le noir)
  noir(lines, dur, o = {}) {
    const N = $('noir'), T = this.ntl = this.ntl || []; T.forEach(clearTimeout); T.length = 0;
    this.hold = 1; N.replaceChildren(); N.classList.add('on');
    lines.forEach(([t, c, a, z]) => {
      const p = el('p', c || ''); p.append(t.nodeType ? t : ty(t)); p.hidden = true; N.append(p);
      T.push(setTimeout(() => { p.hidden = false; void p.offsetWidth; p.classList.add('on'); }, a));
      if (z) T.push(setTimeout(() => p.classList.remove('on'), z), setTimeout(() => p.remove(), z + 1300));
    });
    if (o.cover) T.push(setTimeout(o.cover, 1300));
    if (dur) T.push(setTimeout(() => { if (o.then && o.then() === 'reste') return; this.jour(); }, dur));
  },
  jour() { $('noir').classList.remove('on'); this.hold = 0; },
  title(act, before = [], prep) {
    const t = before.length ? before.length * 2800 + 1100 : 900;
    this.noir([...before.map((s, i) => [s, '', 700 + i * 2800, t - 700]), [this.VERS[act], 'vers', t + 500]], t + 4200, { cover: () => { prep && prep(); this.mount(); } });
  },
};
