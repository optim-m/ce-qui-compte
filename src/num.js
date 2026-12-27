/* Nombres : formats français, échelle longue (million, milliard, billion, billiard…). */
const FIN = '\u202f'; // espace fine insécable

const Num = (() => {
  // Préfixes de Conway-Wechsler, version française
  const U = ['', 'un', 'duo', 'tre', 'quattuor', 'quin', 'se', 'septe', 'octo', 'nove'];
  const D = ['', 'déci', 'viginti', 'triginta', 'quadraginta', 'quinquaginta', 'sexaginta', 'septuaginta', 'octoginta', 'nonaginta'];
  const SMALL = ['', 'm', 'b', 'tr', 'quadr', 'quint', 'sext', 'sept', 'oct', 'non'];

  // nom de 10^(6n) (suffixe illion) ou 10^(6n+3) (suffixe illiard)
  function illion(n, ard) {
    const suf = ard ? 'illiard' : 'illion';
    if (n < 10) return SMALL[n] + suf;
    const u = n % 10, d = Math.floor(n / 10);
    let stem = U[u] + D[d];
    stem = stem.replace(/[aei]$/, '');
    return stem + suf;
  }

  function group(str) { return str.replace(/\B(?=(\d{3})+(?!\d))/g, FIN); }

  // entier complet, tous les chiffres
  function full(x) {
    if (x === Infinity) return '∞';
    if (!(x === x)) return '?';
    if (x < 0) return '−' + full(-x);
    x = Math.floor(x + 1e-9);
    if (x < 1e15) return group(String(x));
    return group(BigInt(x).toString());
  }

  function dec(x, p) {
    let s = x.toFixed(p);
    if (p > 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',');
  }

  // court : 12 408 · 4,21 millions · 3,1 × 10^45 au besoin
  function short(x, p = 2) {
    if (x === Infinity) return '∞';
    if (!(x === x)) return '?';
    if (x < 0) return '−' + short(-x, p);
    if (x < 10) return dec(x, x % 1 && x < 10 ? 1 : 0);
    if (x < 1e6) return group(String(Math.floor(x + 1e-9)));
    let e = Math.floor(Math.log10(x) + 1e-12);
    let k = Math.floor(e / 3);
    let m = x / Math.pow(10, k * 3);
    if (m >= 1000) { m /= 1000; k++; }
    const n = Math.floor(k / 2), ard = k % 2 === 1;
    const digits = m >= 100 ? 0 : m >= 10 ? Math.min(1, p) : p;
    const ms = dec(Math.floor(m * Math.pow(10, digits) + 1e-6) / Math.pow(10, digits), digits);
    return ms + '\u00a0' + illion(n, ard) + (m >= 2 ? 's' : '');
  }

  // très court, pour les boutons : 1,2 M / 3,4 Md puis notation scientifique
  function tiny(x) {
    if (x === Infinity) return '∞';
    if (x < 0) return '−' + tiny(-x);
    if (x < 10) return dec(x, 1);
    if (x < 1e5) return group(String(Math.floor(x + 1e-9)));
    if (x < 1e6) return Math.floor(x / 1e3) + FIN + 'k';
    if (x < 1e9) return dec(x / 1e6, x < 1e7 ? 2 : x < 1e8 ? 1 : 0) + FIN + 'M';
    if (x < 1e12) return dec(x / 1e9, x < 1e10 ? 2 : x < 1e11 ? 1 : 0) + FIN + 'Md';
    let e = Math.floor(Math.log10(x) + 1e-12), m = x / Math.pow(10, e);
    if (m >= 9.995) { m = 1; e++; }
    return dec(m, 1) + '·10' + sup(e);
  }

  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n) { return String(n).split('').map(c => SUP[c] || c).join(''); }

  function pct(x, p = 0) { return dec(x * 100, p) + FIN + '%'; }

  function dur(s) {
    s = Math.max(0, Math.round(s));
    if (s < 60) return s + ' s';
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
    if (h) return h + ' h ' + String(m).padStart(2, '0');
    const r = s % 60;
    return m + ' min' + (r && m < 10 ? ' ' + String(r).padStart(2, '0') : '');
  }

  // « 12 moutons », « 1,2 million de moutons », « 3 milliards d’humains »
  function of(x, nom, p) { return short(x, p) + (x >= 1e6 && Number.isFinite(x) ? (/^[aeéèhiou]/i.test(nom) ? ' d’' : ' de ') : ' ') + nom; }

  return { of, full, short, tiny, pct, dur, dec, group, sup, illion };
})();
if (typeof module !== 'undefined') module.exports = { Num, FIN };
