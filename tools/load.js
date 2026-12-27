// charge la logique pure (sans DOM) dans un contexte Node
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function load(seed) {
  const files = ['num.js', 'core.js', 'act1.js', 'act2.js', 'act3.js', 'act4.js', 'act5.js'].map(f => path.join(__dirname, '../src', f)).filter(f => fs.existsSync(f));
  let src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n');
  src += '\n;globalThis.__x = { G, Num, A1: typeof A1!=="undefined"?A1:null, A2: typeof A2!=="undefined"?A2:null, A3: typeof A3!=="undefined"?A3:null, A4: typeof A4!=="undefined"?A4:null, A5: typeof A5!=="undefined"?A5:null };';
  const ctx = vm.createContext({ console, Math, JSON, BigInt, Number });
  vm.runInContext(src, ctx, { filename: 'jeu.js' });
  const x = ctx.__x;
  if (seed != null) { let s = seed >>> 0; x.G.rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  return x;
};
