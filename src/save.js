/* Sauvegarde : deux emplacements locaux en alternance, plus la copie privée du compte si elle existe.
   Règles : un seul onglet écrit à la fois ; la copie du compte est relue avant chaque écriture ;
   rien n'est écrit tant que le joueur n'a pas répondu à une question sur deux parties différentes. */
const Save = (() => {
  const K = 'ce-qui-compte.', mem = {}, MOI = Math.random().toString(36).slice(2, 12);
  let slot = 0, ref = null, prochain = 0, busy = false, pend = false, err = 0, attente = false, frozen = false, okLocal = true, garde = false, arrivee = null, perdu = null;
  const ls = {
    get(k) { try { const v = localStorage.getItem(K + k); if (v != null) return v; } catch (e) {} return mem[k] || null; },
    set(k, v) { mem[k] = v; try { localStorage.setItem(K + k, v); return true; } catch (e) { return false; } },
    del(k) { delete mem[k]; try { localStorage.removeItem(K + k); } catch (e) {} },
  };

  // un texte devient une partie complète et saine, ou rien
  function parse(t) {
    try {
      const s = G.decode(t); if (!G.valid(s)) return null;
      const f = G.fresh();
      for (const k in f) if (s[k] == null && f[k] != null) s[k] = f[k];
      for (const k in f.stats) if (typeof s.stats[k] !== 'number') s.stats[k] = 0;
      for (const k of ['queue', 'vis', 'old']) if (!Array.isArray(s[k])) s[k] = [];
      s.vis = s.vis.filter(i => G.ideaById[i]); s.log = s.log.filter(x => Array.isArray(x) && typeof x[0] === 'string');
      const moi = G.S, q = G.q, a = s['a' + s.act]; G.q = [];
      try { // champs absents : repris d'un acte tout neuf
        const n = G.fresh(); n.act = s.act; n.legacy = s.legacy || { sheep: 1e12, min: 0, dogs: 0, nights: 9, taken: {} }; if (!s.legacy && s.act > 1) s.legacy = n.legacy;
        for (let i = 1; i < s.act; i++) n['a' + i] = s['a' + i] || {}; G.S = n; G.acts[s.act].init(); const r = n['a' + s.act]; for (const k in r) if (a[k] === undefined) a[k] = r[k];
      } catch (e) { /* la partie est gardée telle quelle */ } finally { G.S = moi; G.q = q; }
      return s;
    } catch (e) { return null; }
  }
  const all = () => ['0', '1'].map(k => [k, parse(ls.get(k) || '')]).filter(x => x[1]).sort((x, y) => (y[1].saved || 0) - (x[1].saved || 0));
  function load() { const A = all(); slot = A.length && A[0][0] === '0' ? 1 : 0; return A.length ? A[0][1] : null; }
  // faux si un autre onglet a pris la main depuis
  function aMoi() { if (frozen) return false; if (garde && ls.get('onglet') !== MOI) { frozen = true; perdu && perdu(); return false; } return true; }
  function local() {
    if (!G.S || !aMoi()) return false;
    G.S.saved = Date.now();
    okLocal = ls.set(String(slot), G.encode(G.S)); slot = 1 - slot; return okLocal;
  }
  // cet onglet devient le seul à écrire
  function prendre() { garde = ls.set('onglet', MOI); frozen = false; }

  const delai = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('délai')), ms))]);
  // la partie trouvée sur le compte : l'ignorer, la prendre, ou demander. Vrai si l'on peut écrire.
  function voir(snap) {
    const d = snap.exists ? snap.data() : null; if (!d || d.par === MOI || typeof d.json !== 'string') return true;
    const s = parse(d.json); if (!s) return true;
    const v = G.choix(G.S, s); if (v === 'ici') return true;
    attente = true; arrivee(s, v, ecrire => { attente = false; if (ecrire) push(true, true); }); return false;
  }
  async function connect(f) {
    arrivee = f;
    try {
      const w = window.claude; if (!w || !w.use) return;
      const [db, user] = await Promise.all([w.use('db'), w.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const r = db.doc('data/users/' + id + '/partie');
      // un seul abonnement pour toute la séance : la première lecture confirmée ouvre l'écriture, les suivantes signalent un autre appareil
      r.onSnapshot(snap => { if (snap.metadata && (snap.metadata.fromCache || snap.metadata.hasPendingWrites)) return; ref = r; if (!attente && aMoi()) voir(snap); }, () => {});
    } catch (e) { /* pas de copie en ligne : la partie locale suffit */ }
  }
  async function push(force, sur) { // sur : écrire sans relire, le joueur vient de choisir
    if (!ref || attente || !G.S || !aMoi()) return;
    const now = Date.now(); if (!force && now < prochain) return;
    if (busy) { pend = true; return; }
    busy = true; prochain = now + 45000;
    try {
      if (!sur) { const sn = await delai(ref.get(), 15000); if (sn.metadata && sn.metadata.fromCache) throw new Error('cache'); if (attente || frozen || !voir(sn)) return; }
      await delai(ref.set({ json: G.encode(G.S), t: Math.round(G.S.t), acte: G.S.act, gen: G.S.gen || 0, le: Date.now(), par: MOI }), 20000); err = 0;
    } catch (e) { err++; prochain = now + Math.min(err, 6) * 30000; } finally { busy = false; if (pend) { pend = false; if (!err) prochain = 0; } }
  }
  const b64 = s => { const u = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < u.length; i += 4096) r += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return btoa(r); };
  const un64 = t => { const r = atob(t.replace(/\s+/g, '')); const u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new TextDecoder().decode(u); };
  // code de partie : « CQC2. », la partie compressée en base64, puis un point final (il manque si le code a été coupé)
  const tuyau = async (o, T) => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(T)).arrayBuffer());
  const oct64 = u => { let r = ''; for (let i = 0; i < u.length; i += 4096) r += String.fromCharCode.apply(null, u.subarray(i, i + 4096)); return btoa(r); };
  async function code() { const j = G.encode(G.S); try { return 'CQC2.' + oct64(await tuyau(j, new CompressionStream('deflate'))) + '.'; } catch (e) { return 'CQC1.' + b64(j) + '.'; } }
  // rend { s } ou { mal: raison }
  async function lire(t) {
    t = String(t || ''); if (t.length > 1e6) return { mal: 'Ce texte est bien trop long.' }; const m = /CQC([12])\.([A-Za-z0-9+/=\s]+)(\.?)/.exec(t);
    if (!m) return { mal: 'Ce n’est pas un code de ce jeu.' };
    try { const c = m[2].replace(/\s+/g, ''), s = parse(m[1] === '1' ? un64(c) : new TextDecoder().decode(await tuyau(Uint8Array.from(atob(c), x => x.charCodeAt(0)), new DecompressionStream('deflate')))); if (s) return { s }; } catch (e) {}
    return { mal: m[3] ? 'Ce code est abîmé. Copiez-le de nouveau, en entier.' : 'Il manque la fin de ce code. Copiez-le de nouveau, en entier.' };
  }
  return {
    load, all, local, connect, push, prendre, code, lire,
    text: () => 'CQC1.' + b64(G.encode(G.S)),
    read(t) { t = (t || '').trim(); if (!t.startsWith('CQC1.')) return null; try { return parse(un64(t.slice(5))); } catch (e) { return null; } },
    wipe() { ls.del('0'); ls.del('1'); },
    freeze(v) { frozen = v; },
    surPerte(f) { perdu = f; },
    get ok() { return okLocal; },
    get cloud() { return ref ? (err ? 2 : 1) : 0; }, // 0 : aucune, 1 : à jour, 2 : en attente du réseau
  };
})();
