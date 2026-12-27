/* Son : une boîte à musique, un souffle, et beaucoup de silence. Tout est synthétisé. */
const Son = (() => {
  let ac = null, out, amb, ambG, filt, lfoG, drone = [], lastNote = 0, live = 0, wanted = null;
  // do do do ré mi ré do mi ré ré … (la onzième note n'est jamais jouée, sauf à la fin)
  const MEL = [523.25, 523.25, 523.25, 587.33, 659.26, 587.33, 523.25, 659.26, 587.33, 587.33, 523.25];
  const on = () => G.S && G.S.opt.snd, onA = () => G.S && G.S.opt.amb;

  function unlock() {
    try {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C();
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ac.destination);
        out = ac.createGain(); out.gain.value = 0.8; out.connect(comp);
        buildAmb(); if (wanted) ambiance(...wanted);
      }
      if (ac.state !== 'running') { const p = ac.resume(); p && p.catch && p.catch(() => {}); }
    } catch (e) { ac = null; }
  }
  const ready = () => ac && ac.state === 'running';

  function buildAmb() {
    const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.2; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 4 - 4000 / ac.sampleRate;
    filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    amb = ac.createGain(); amb.gain.value = 0.6; ambG = ac.createGain(); ambG.gain.value = 0;
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.12; lfoG = ac.createGain(); lfoG.gain.value = 0.35; lfo.connect(lfoG); lfoG.connect(amb.gain); lfo.start();
    s.connect(filt); filt.connect(amb); amb.connect(ambG); ambG.connect(out); s.start();
    for (const m of [1, 1.5, 2.01]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 65.4 * m; g.gain.value = 0; o.connect(g); g.connect(ambG); o.start(); drone.push({ o, g, m }); }
  }
  // act 1..5 ; depth : étage (acte III) ou 0..1
  function ambiance(act, depth = 0) {
    wanted = [act, depth]; if (!ac) return;
    const t = ac.currentTime, T = [0, 0.055, 0.045, 0.06, 0.012, 0.05][act] * (onA() ? 1 : 0);
    ambG.gain.setTargetAtTime(T, t, 0.9);
    filt.frequency.setTargetAtTime([0, 420, 900, Math.max(110, 520 * Math.pow(0.84, depth)), 200, 420][act], t, 1.2);
    const base = act === 3 ? 82.4 * Math.pow(0.915, depth) : act === 2 ? 98 : 65.4, vol = act === 3 ? 0.20 + 0.035 * depth : act === 4 ? 0.9 : 0.0;
    for (const d of drone) { d.o.frequency.setTargetAtTime(base * d.m, t, 1.5); d.g.gain.setTargetAtTime(vol / (d.m * 1.6), t, 1.5); }
  }

  function tone(f, o = {}) {
    if (!ready() || !on() || live > 12) return;
    const t = ac.currentTime + (o.at || 0), g = ac.createGain(), v = (o.v || 0.2), len = o.len || 1.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(out); live++;
    let left = 0;
    for (const [m, a, ty] of o.parts || [[1, 1, 'sine'], [2, 0.28, 'sine'], [3.98, 0.14, 'sine']]) {
      const x = ac.createOscillator(), h = ac.createGain(); x.type = ty || 'sine'; x.frequency.setValueAtTime(f * m, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to * m, t + len * 0.9); h.gain.value = a; x.connect(h); h.connect(g); x.start(t); x.stop(t + len + 0.05);
      left++; x.onended = () => { x.disconnect(); h.disconnect(); if (--left === 0) { g.disconnect(); live--; } };
    }
  }
  const TIM = {
    1: [[1, 1, 'sine'], [2, 0.28, 'sine'], [3.98, 0.14, 'sine']],
    2: [[1, 1, 'triangle'], [2, 0.12, 'sine']],
    3: [[0.5, 1, 'sine'], [1.004, 0.45, 'sine'], [1.5, 0.1, 'sine']],
    4: [[1, 1, 'square']],
    5: [[1, 1, 'sine'], [2, 0.2, 'sine']],
  };
  function note(i, force) {
    const now = performance.now(); if (i === 10 && !force) return; // silence
    if (now - lastNote < 85 && !force) return; lastNote = now;
    const act = G.S.act;
    tone(MEL[i], { v: act === 4 ? 0.035 : act === 3 ? 0.24 : 0.2, len: force ? 3.4 : act === 4 ? 0.12 : 1.1, parts: TIM[act] });
  }
  const fx = {
    buy() { tone(392, { v: 0.09, len: 0.22 }); tone(587.3, { v: 0.08, len: 0.35, at: 0.06 }); },
    non() { tone(150, { v: 0.09, len: 0.14, parts: [[1, 1, 'triangle']] }); },
    idee() { tone(783.99, { v: 0.05, len: 0.9 }); tone(1046.5, { v: 0.045, len: 1.1, at: 0.09 }); },
    reveil() { for (let i = 0; i < 3; i++) tone(1318, { v: 0.05, len: 0.10, at: i * 0.16, parts: [[1, 1, 'square']] }); },
    aube() { tone(880, { v: 0.05, len: 0.12, parts: [[1, 1, 'square']] }); tone(880, { v: 0.05, len: 0.12, at: 0.2, parts: [[1, 1, 'square']] }); },
    etage() { const k = G.S.a3 && G.S.a3.dive ? G.S.a3.dive.k : 1; tone(300 * Math.pow(0.9, k), { to: 150 * Math.pow(0.9, k), v: 0.16, len: 0.9 }); },
    remonte() { tone(180, { to: 420, v: 0.12, len: 0.8 }); },
    choc() { tone(110, { to: 45, v: 0.26, len: 0.7, parts: [[1, 1, 'triangle']] }); },
    lune() { tone(1174.7, { v: 0.07, len: 1.4 }); tone(1568, { v: 0.05, len: 1.6, at: 0.1 }); },
    veil() { tone(329.6, { v: 0.09, len: 1.6 }); tone(246.9, { v: 0.09, len: 2.2, at: 0.25 }); },
    tic() { tone(1900, { v: 0.03, len: 0.03, parts: [[1, 1, 'square']] }); },
    marche() { const k = G.S.a5 ? G.S.a5.step : 0; tone(660 * Math.pow(0.92, k), { v: 0.12, len: 0.7, parts: TIM[5] }); },
    belle() { tone(420, { to: 330, v: 0.05, len: 0.45, parts: [[1, 1, 'sawtooth'], [1.02, 0.6, 'sawtooth']] }); },
  };
  // retour au premier plan : sans créer de contexte, iOS n'en accepte un neuf que sous un doigt
  function reveil() { try { if (ac && ac.state !== 'running') { const p = ac.resume(); p && p.catch && p.catch(() => {}); } } catch (e) {} }
  return { unlock, reveil, note, ambiance, fx: k => { try { fx[k] && fx[k](); } catch (e) {} }, setAmb: () => wanted && ambiance(...wanted), get ac() { return ac; } };
})();
