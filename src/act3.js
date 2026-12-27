/* Acte III — Ma chandelle est morte. Les moutons ne dorment pas : plongées, étage par étage. */
const FLOORS = [
  null,
  { nom: 'Le pré, vu de dos', t: '1 minute', dit: 'Ici, un homme ne dort pas. Il compte des moutons. Le troisième, c’est moi.' },
  { nom: 'La chambre du troisième', t: '1 heure', dit: 'Dans ce mouton-là, une femme ne dort pas. Elle compte des hommes. Vous voyez le principe.' },
  { nom: 'La salle d’attente', t: '2 jours et demi', slow: 1.7, noal: 1, dit: 'Une salle d’attente. Les tickets vont jusqu’à l’infini. On appelle le 4.', regle: 'On descend lentement. Aucun réveil.' },
  { nom: 'L’étage en trop', t: '5 mois', dit: 'L’immeuble n’a que six étages. Et dans l’autre sens.' },
  { nom: 'La cuisine', t: '25 ans', dit: 'Quelqu’un a salé le café de tout le monde.', ev: 1, regle: 'Il s’y passe toujours quelque chose.' },
  { nom: 'Le bureau', t: '1 500 ans', dit: 'Un bureau, une lampe, des feuilles. Trente-sept tampons. L’encre est presque neuve.' },
  { nom: 'L’atelier', t: '89 000 ans', dit: 'Des horloges, toutes à la même heure. Au fond, une lampe.' },
  { nom: 'Après les horloges', t: '5 millions d’années', noal: 1, drain: 1.25, dit: 'Plus rien ne sonne, ici. Je préférais quand ça sonnait.', regle: 'Aucun réveil. On s’y fatigue plus vite.' },
  { nom: 'Les autres', t: '320 millions d’années', ec: 1.6, dit: 'Ils sont tous là. Tous ceux que vous avez comptés. C’est eux qui vous regardent passer, pour une fois.', regle: 'Échos ×1,6.' },
  { nom: 'Avant le premier', t: '19 milliards d’années', dit: 'Un berger, un feu, une barrière neuve. Il en compte trois et s’endort content.' },
  { nom: 'L’escalier', t: '1 150 milliards d’années', drain: 1.1, dit: 'Un escalier sans marches. Il n’y a que des étages.' },
  { nom: 'Le fond', t: '—', dit: 'Au fond, il y a une chambre.' },
];
const ALARMS = ['Un coq.', 'Un téléphone, sous un oreiller.', 'Un four a fini.', 'Une alarme de voiture, à Lisbonne.', 'Quelqu’un ouvre des volets.', 'Le camion des poubelles.', 'Une notification.', 'Des oiseaux. Beaucoup trop tôt.', 'Le bébé du quatrième.', 'Une cloche. Elle insiste.', 'Un marteau-piqueur, à deux rues.', 'Une radio se déclenche : météo marine.', 'Un voisin prend une douche.', 'Quelqu’un a dit votre nom. Ou un nom.'];

// évènements : [id, étage min, max, texte, choix A, effet A, suite A, choix B, effet B, suite B, condition]
const EVENTS = [
  ['porte', 1, 12, 'Une porte de plus que dans vos souvenirs.', 'L’ouvrir', { s: -10, e: 4 }, 'Derrière, la même porte. Vous la refermez doucement.', 'La laisser', { s: 6 }, 'Elle s’ouvre quand même un peu, après votre passage.'],
  ['tobo', 2, 10, 'Un toboggan. Un panneau dit : « Réservé au personnel ».', 'Glisser', { k: 1, s: -8 }, 'Vous êtes le personnel.', 'Prendre l’escalier', { s: 4 }, 'On vous regarde passer avec respect.'],
  ['lunettes', 1, 6, 'Un vieil homme cherche ses lunettes. Il les a sur le nez.', 'Le lui dire', { e: 3, s: -4 }, '« Je sais. Je cherche ce qu’il y a derrière. »', 'Chercher avec lui', { e: 6, s: -10 }, 'Vous trouvez autre chose.'],
  ['lettre', 1, 8, 'Le facteur vous tend une lettre. Elle est pour plus bas.', 'La porter', { set: 'lettre' }, 'Elle ne pèse rien. C’est ce qui vous inquiète.', 'Refuser', { s: 6 }, 'Il la remet dans sa sacoche. Il a l’habitude.'],
  ['lettre2', 3, 12, 'Une boîte aux lettres, au milieu de rien. Elle porte le nom qui est sur l’enveloppe.', 'Poster la lettre', { e: 16, s: 8 }, 'Un étage plus bas, quelqu’un dit : « Ah. »', 'La lire', { e: 9, s: -8 }, '« Je suis bien arrivé. » Ce n’est pas signé.', 'lettre'],
  ['tasses', 2, 9, 'Deux tasses sur une table. La seconde est chaude.', 'La boire', { s: 15 }, 'Salé.', 'Attendre', { e: 8, s: -10 }, 'Personne ne vient. La tasse reste chaude.'],
  ['asc', 3, 10, 'Un ascenseur. Trente-huit personnes maximum. Ils sont trente-sept.', 'Monter dedans', { k: 1, e: 3, s: -10 }, 'Il s’arrête entre deux étages, par politesse, puis repart.', 'Le laisser partir', { s: 7 }, 'Il descend sans vous. Quelqu’un compte à l’intérieur.'],
  ['mer', 3, 11, 'Le couloir est inondé. Des poissons nagent à hauteur de poignée.', 'Nager', { k: 1, s: -9 }, 'L’eau est tiède. Quelqu’un nage dessous, à votre rythme.', 'Attendre la marée', { s: 10, d: 1.04 }, 'Elle descend par les escaliers, comme tout le monde.'],
  ['examen', 2, 9, 'Examen surprise. « Comptez ce qui manque. » Durée : quatre heures.', 'Répondre : 1', { e: 10, s: -4 }, 'Juste. On vous demande de justifier.', 'Rendre copie blanche', { s: 11 }, 'Note maximale, avec félicitations.'],
  ['chien', 1, 7, 'Un chien vous suit. Son nom est barré d’un trait.', 'L’inscrire', { set: 'chien', s: 5 }, 'Il s’assoit plus droit.', 'Continuer', { s: 2 }, 'Il continue aussi.'],
  ['chien2', 4, 12, 'Le chien barré est là. Il vous a attendu.', 'Le suivre', { k: 1 }, 'Il connaît un passage. Il est le seul à habiter ici.', 'S’asseoir avec lui', { s: 26 }, 'Il pose la tête sur votre pied. Vous ne saviez pas que vous en aviez un.', 'chien'],
  ['miroir', 3, 12, 'Un miroir. Vous n’êtes pas dedans. Moi non plus.', 'Insister', { e: 11, s: -12 }, 'Très loin, de l’autre côté, quelqu’un vous fait signe.', 'Le retourner', { s: 8 }, 'Au dos, il y a un prix.'],
  ['rideau', 4, 11, 'Derrière un rideau, une salle pleine. On n’attendait que vous.', 'Saluer', { e: 9, s: -5 }, 'Applaudissements. On vous demande de la refaire.', 'Fuir par la trappe', { k: 1, s: -10 }, 'C’était dans la pièce.'],
  ['phare', 3, 10, 'Le gardien de phare dort debout. Sa lampe tourne à l’envers.', 'L’éteindre', { s: 13 }, 'Il sourit. Le noir aussi.', 'La remettre à l’endroit', { e: 10, s: -8 }, 'Un bateau rentre. Vous ne saurez pas lequel.'],
  ['pain', 2, 8, 'Ça sent le pain. Quelqu’un d’autre l’a fait.', 'En prendre', { s: 17 }, 'Il est exactement comme vous l’auriez voulu. C’est un peu vexant.', 'En laisser', { e: 8 }, 'Le boulanger vous a vu. Il fait semblant de dormir.'],
  ['loup', 4, 12, 'Le loup est assis dans le couloir. Il compte à voix basse. Il en est à vous.', 'Lui dire le total', { e: 13, s: -10 }, '« C’est drôle. Moi aussi, j’en ai un de plus. »', 'Passer derrière lui', { s: -3 }, 'Il attend que vous soyez passé pour dire un nombre.'],
  ['sable', 1, 9, 'Du sable sur le palier. Il y en a dans toutes les chaussures.', 'Balayer', { s: 7 }, 'La concierge vous remercie. Elle aussi en a.', 'En garder une poignée', { d: 0.88 }, 'Il file entre les doigts, mais lentement. C’est fait pour.'],
  ['trouve', 3, 11, 'Les objets trouvés. On vous rend un parapluie, une dent et un mardi.', 'Prendre le mardi', { e: 14, d: 1.06 }, 'Il est encore bon.', 'Prendre la dent', { s: 11 }, 'Il en manquait une.'],
  ['tel', 2, 12, 'Un téléphone sonne. C’est pour vous.', 'Décrocher', { e: 10, s: -9 }, 'C’est vous. Vous n’avez pas le temps.', 'Laisser sonner', { s: -4, e: 4 }, 'Il s’arrête au moment où vous alliez décrocher.'],
  ['garcon', 1, 7, 'Un petit garçon compte contre un arbre. Il en est à quatre-vingt-dix-neuf.', 'Vous cacher', { s: 13 }, 'Il a dit cent. Il ne cherche pas. Il recommence.', 'Dire cent à sa place', { e: 9, s: -6 }, 'Il se retourne. « Trouvé. »'],
  ['biblio', 3, 11, 'Une bibliothèque. Tous les livres ont la même page : la suivante.', 'Lire', { e: 10, d: 1.04 }, 'Vous vous arrêtez juste avant de comprendre.', 'En remettre un droit', { s: 9 }, 'Toute l’étagère soupire.'],
  ['neige', 2, 10, 'Il a neigé à cet étage. Aucun pas.', 'Marcher', { k: 1, s: -7 }, 'Derrière vous, deux séries d’empreintes. Quatre petites, et les vôtres.', 'Faire le tour', { s: 7 }, 'Vous laissez la neige à quelqu’un qui la mérite.'],
  ['conc', 2, 12, 'La concierge balaie les étages. Elle dit que ça revient toujours.', 'L’aider', { s: 15 }, 'Elle vous montre un coin où ça ne revient pas.', 'Demander combien il y en a', { e: 9, s: -4 }, '« Ça dépend. Avec ou sans vous ? »'],
  ['trou', 4, 9, 'Un trou dans le plancher. En bas, quelqu’un regarde dans un trou du plafond.', 'Sauter', { k: 2, s: -20 }, 'Vous vous croisez. Il montait.', 'Faire signe', { e: 10, s: -3 }, 'Il a fait signe avant vous.'],
  ['astro', 4, 12, 'Une astronaute passe, très lentement, accrochée à rien. Elle compte les couchers de soleil.', 'Compter avec elle', { s: 15 }, 'Dix-sept. Vous êtes d’accord.', 'Lui montrer le bas', { k: 1, s: -7 }, '« C’est par là, le bas ? » Elle a l’air soulagée.'],
  ['march', 3, 11, 'Le Marchand tient un stand entre deux étages. « Promotion sur la descente. »', 'Acheter', { k: 2, e: -5, s: -6 }, '« Ne vous retournez pas. C’est compris dans le prix. »', 'Négocier', { e: 5, s: -4 }, '« Vous, vous dormirez quand vous serez vieux. » Il a l’air de l’espérer.'],
  ['statue', 5, 12, 'Une statue de mouton. La plaque dit : « Au dernier. »', 'Lire le dos', { e: 13, s: -7 }, 'Au dos : « Provisoire. »', 'La saluer', { s: 10 }, 'Elle baisse un peu la tête. Le vent, sans doute. Il n’y a pas de vent.'],
  ['robinet', 1, 10, 'Un robinet goutte. Vous comptez malgré vous.', 'Le fermer', { s: 12 }, 'Il goutte quand même, mais sans insister.', 'Compter jusqu’au bout', { e: 12, s: -11 }, 'Il n’y a pas de bout. Il y a un seau.'],
  ['infirm', 3, 11, 'L’infirmière vérifie que vous respirez. Elle note quelque chose.', 'Regarder la feuille', { e: 11, s: -6 }, 'Douze respirations par minute. En dessous, souligné : « qui ? »', 'Respirer', { s: 16 }, 'Elle hoche la tête et passe au lit suivant.'],
  ['photo', 2, 8, 'Dans un carton, une photo de vous en train de descendre.', 'La garder', { set: 'photo', e: 3 }, 'Elle est encore tiède.', 'La reposer', { s: 7 }, 'Sous la photo, il y en a une autre, où vous la reposez.'],
  ['photo2', 6, 12, 'La photo a changé. Dessus, vous remontez. Vous avez l’air de savoir quelque chose.', 'La croire', { s: 28 }, 'Vous vous tenez plus droit.', 'La déchirer', { e: 20, s: -10 }, 'Chaque moitié descend de son côté.', 'photo'],
  ['dev', 4, 12, 'Le développeur a trouvé l’erreur. Il refuse de dire où.', 'Insister', { e: 13, s: -9 }, '« Dans la boucle. Elle commence à un. »', 'Le laisser dormir', { s: 11 }, 'Il sourit. L’écran aussi.'],
  ['chaises', 4, 12, 'Des chaises, en cercle. Toutes sont vides, sauf une, qui l’est aussi.', 'S’asseoir', { s: 15 }, 'La conversation reprend.', 'Les compter', { e: 12, s: -7 }, 'Trente-huit.'],
  ['excuse', 6, 11, 'Une horloge s’excuse. Elle ne dit pas de quoi.', 'L’excuser', { s: 9, e: 5 }, 'Elle avance d’une seconde, puis se reprend.', 'Lui demander l’heure', { e: 12, s: -9 }, '« La même. »'],
  ['barr', 5, 12, 'Une barrière, seule, sans pré autour. Tout le monde fait le tour.', 'La sauter', { k: 1, e: 4, s: -8 }, 'Ah. C’est donc ça.', 'Faire le tour', { s: 6 }, 'De l’autre côté, c’est pareil, mais vu de derrière.'],
  ['chant', 5, 12, 'Quelqu’un fredonne. Il manque la fin.', 'Attendre la fin', { e: 13, s: -10 }, 'Elle ne vient pas. Ça recommence au début.', 'La chanter à sa place', { s: 9 }, 'Vous ouvrez la bouche. Rien.'],
  ['cles', 6, 12, 'Un trousseau : trente-huit clés, trente-sept étiquettes.', 'Essayer la dernière', { e: 17, s: -10 }, 'Elle ouvre tout, sauf une porte.', 'Rendre le trousseau', { s: 11 }, '« Il en manque ? » demande la concierge. Pas en clés.'],
];
const NEST = [ // emboîtement
  { m: 2, c: 3, nom: 'Ils comptent aussi', txt: 'Chacun de ceux que vous comptez en compte autant. Vous n’aviez pas demandé.', eff: 'Prochaines plongées : nombre au carré' },
  { m: 3, c: 9, nom: 'Et ceux-là aussi', txt: 'Forcément.', eff: 'Au cube' },
  { m: 4, c: 17, nom: 'Et ainsi de suite', txt: 'On aurait dû s’arrêter à « forcément ».', eff: 'Puissance 4' },
  { m: 5, c: 28, nom: 'Mise en abyme', txt: 'Sur le paquet, un mouton tient un paquet, sur lequel un mouton tient un paquet.', eff: 'Puissance 5' },
  { m: 6, c: 42, nom: 'L’écho', txt: 'Vous dites « un ». Ça répond « un, un, un, un ». Ça fait quatre.', eff: 'Puissance 6' },
  { m: 7, c: 58, nom: 'Le téléphone arabe', txt: 'À l’arrivée, le nombre est toujours plus grand. Et il a un accent.', eff: 'Puissance 7' },
  { m: 8, c: 76, nom: 'Les poupées', txt: 'Dans la plus petite, il y a un mot : « Ouvrez la plus grande. »', eff: 'Puissance 8' },
  { m: 10, c: 96, nom: 'La foule se compte', txt: 'Chacun compte les autres. Personne ne se compte. Le total est faux de la même façon partout.', eff: 'Puissance 10' },
  { m: 12, c: 118, nom: 'Le bruit de fond', txt: 'On n’entend plus les nombres. On entend qu’on compte.', eff: 'Puissance 12' },
  { m: 15, c: 140, nom: 'Compter comme on respire', txt: 'Sans y penser. Sans personne pour ne pas y penser.', eff: 'Puissance 15' },
];
const TWO53 = 9007199254740992;

const A3 = {
  init() {
    const S = G.S;
    S.a3 = {
      C: 0, E: 0, best: 0, ec: 0, m: 1, nest: 0, phase: 'intro', dive: null, deepest: 0, dives: 0,
      up: { lest: 0, berc: 0, corde: 0 }, vis: {}, veil: 0, start: 0, seen: {}, flags: {}, metH: 0, lost53: 0, gros: 0, cut: 0, scaph: 0,
      pol: { t: 9, s: 30, z: 0 }, tapn: 0, al: 1, last: null, t: 0,
    };
    G.seq([
      [5, 'Un mouton ne dort pas.'],
      [5, 'C’est moi.'],
      [5, 'J’écris ici depuis le début.'],
      [6, 'D’habitude je ne dis rien. Mais d’habitude, quelqu’un compte.'],
      [6, { ev: 'human' }],
    ]);
  },
  wallet() { return { e: G.S.a3.ec }; },
  pay(c) { if (c.e) G.S.a3.ec -= c.e; },

  tapPow() { const a = G.S.a3; return a.gros ? Math.max(1, a.C * 0.002) : 1; },
  tap() {
    const S = G.S, a = S.a3;
    if (a.phase === 'fond') return this.fondTap();
    if (a.phase !== 'surface' && a.phase !== 'human') return false;
    const before = a.C, p = this.tapPow();
    a.C = a.C + p; S.stats.taps++; a.tapn++;
    a.E = Math.log10(Math.max(1, a.C));
    G.note(); G.emit('jump', 1);
    if (a.C === before) {
      a.lost53++; S.stats.lost++;
      if (a.lost53 === 1) G.say('Tiens.');
      if (a.lost53 === 4) G.say('Il a sauté. Je l’ai vu. Le compteur, non.');
      if (a.lost53 === 7) { G.say('9 007 199 254 740 992. Au-delà, un de plus ne se voit plus. Ce n’est pas une image : vérifiez.'); S.got.t53 = 1; }
    }
    if (a.phase === 'human') {
      if (a.tapn === 1) G.say('Un homme en pyjama. Il s’excuse.');
      if (a.tapn === 5) G.say('Pour dormir, un mouton compte des gens. Je pensais que vous le saviez.');
      if (a.tapn === 14) G.say('Vous comptez bien. Je vous ai beaucoup regardé faire.');
      if (a.tapn === 24) { G.say('Voilà. Je m’endors. Ne vous arrêtez pas là.'); a.phase = 'surface'; a.ec = 0; G.seq([[4, 'Dedans, il y a quelqu’un qui ne dort pas. Descendez voir.'], [1, { ev: 'dive0' }]]); }
    }
    return p;
  },

  // ---- améliorations d'atelier ----
  UP: {
    lest: { nom: 'Lest', dit: 'On descend plus vite :', c: [4, 10, 18, 30, 46, 66], val: n => 'descente ' + Num.dec(6 * Math.pow(0.84, n), 1) + ' s' },
    berc: { nom: 'Berceuse', dit: 'Le sommeil tient mieux :', c: [5, 12, 22, 36, 54, 78, 105], val: n => 'fatigue ×' + Num.dec(Math.pow(0.82, n), 2) },
    corde: { nom: 'Corde', dit: 'Ce qu’on garde si on est réveillé en sursaut :', c: [4, 11, 24, 44], val: n => Num.pct([0.25, 0.42, 0.58, 0.74, 0.9][n]) + ' des échos' },
  },
  upCost(k) { const n = G.S.a3.up[k]; return this.UP[k].c[n] ?? Infinity; },
  buyUp(k) { const a = G.S.a3, c = this.upCost(k); if (a.ec < c) return false; a.ec -= c; a.up[k]++; G.emit('bought', k); return true; },
  downT() { const f = FLOORS[Math.min(12, G.S.a3.dive.k + 1)]; return 6 * Math.pow(0.84, G.S.a3.up.lest) * (f.slow || 1); },
  drain(k) { const a = G.S.a3, d = a.dive, f = FLOORS[Math.max(1, k)]; return 1.15 * Math.pow(1.22, Math.max(0, k - 1)) * Math.max(0.3, Math.pow(0.9, a.vis[k] || 0)) * Math.pow(0.82, a.up.berc) * (d ? d.dm : 1) * (f.drain || 1); },
  climb() { const d = G.S.a3.dive; let s = 0; if (d) for (let k = 1; k <= d.k; k++) s += this.drain(k) * 1.6 * 0.45; return s; },
  part(t) { return 1 - Math.exp(-t / 10); },
  gainE() { // exposant gagné par la plongée en cours
    const a = G.S.a3, d = a.dive; let s = 0;
    for (let k = 1; k <= 12; k++) s += 1.778 * this.part(d.at[k] || 0);
    return (1.3 + a.m * s) * (d.cut ? 1.2 : 1);
  },
  echo() {
    const a = G.S.a3, d = a.dive; let s = 0;
    for (let k = 1; k <= 12; k++) s += k * 1.1 * this.part(Math.max(0, (d.at[k] || 0) - (d.free >= k ? 1e9 : 0))) * (FLOORS[k].ec || 1);
    s += d.free * (d.free + 1) / 2 * 0.28;
    return Math.max(0, (s + d.eb) * d.em * (d.cut ? 1.5 : 1) * (d.auto ? 0.8 : 1));
  },

  startDive(auto) {
    const a = G.S.a3; if (a.phase !== 'surface' || a.dive) return false;
    const k0 = Math.min(a.start, a.veil * 3);
    const at = {}; for (let k = 1; k <= k0; k++) at[k] = 1e9;
    a.dive = { k: k0, t: 0, st: 'down', mv: 0, stab: 100, at, free: k0, dm: 1, em: 1, eb: 0, cut: 0, z: 0, al: (13 + G.rnd() * 6) * a.al, alt: null, ev: null, evN: 0, evV: [], T: 0, auto: auto ? 1 : 0, max: k0, res: null, evAt: 0 };
    a.phase = 'dive'; a.dives++; G.S.stats.dives++;
    G.emit('dive', k0);
    return true;
  },
  setMove(st) { const d = G.S.a3.dive; if (!d || d.alt || d.ev || d.h) return; if (st === 'down' && d.k >= 12) return; if (d.st !== st) { d.st = st; d.mv = 0; } },
  cutRope() { const a = G.S.a3, d = a.dive; if (!d || !a.cut || d.cut || d.k < 4) return false; d.cut = 1; G.say('La corde tombe. On ne l’entend pas arriver.'); return true; },

  tick(dt) {
    const S = G.S, a = S.a3;
    a.t += dt;
    if (a.phase === 'surface' && !a.dive) {
      if (a.dives) { a.C = a.C + a.C * 0.0004 * dt; a.E = Math.log10(Math.max(1, a.C)); }
      if (a.C >= TWO53 && !a.gros) G.once('g53', 'Neuf millions de milliards. Continuez à la main, pour voir.');
      this.beats(); return;
    }
    if (a.phase !== 'dive') return;
    const d = a.dive;
    if (d.alt || d.ev || d.h) return; // en pause : un choix attend
    const sp = d.auto ? 2.5 : 1; dt *= sp;
    d.T += dt;
    const f = FLOORS[Math.max(1, d.k)];
    d.stab -= this.drain(d.k) * dt * (d.st === 'up' ? 0.45 : 1);
    if (d.auto) this.autopilot(d);
    if (d.st === 'down') {
      d.mv += dt / this.downT();
      if (d.k > 0) d.at[d.k] = (d.at[d.k] || 0) + dt * 0.5;
      if (d.mv >= 1) { d.mv = 0; this.arrive(d.k + 1); if (!a.dive || a.phase !== 'dive') return; }
    } else if (d.st === 'up') {
      d.mv += dt / 1.6;
      if (d.mv >= 1) { d.mv = 0; d.k--; if (d.k <= 0) return this.surface(true); }
    } else if (d.k > 0) d.at[d.k] = (d.at[d.k] || 0) + dt;
    // réveils
    if (d.st !== 'up' && !f.noal && d.k > 0) {
      d.al -= dt;
      if (d.al <= 0) {
        if (d.auto) this.alarm(a.pol.z && d.z < a.pol.z ? 1 : 0);
        else { d.alt = pick(ALARMS); G.emit('alarm'); }
      }
    }
    if (a.dive === d && d.stab <= 0) this.surface(false);
  },
  // le scaphandrier : tient chaque étage le temps voulu, et garde de quoi remonter
  autopilot(d) {
    const a = G.S.a3, p = a.pol; if (d.st === 'up' || (d.st === 'down' && d.mv > 0)) return;
    const pas = 0.25, retour = k => { let s = 0; for (let i = 1; i <= k; i++) s += this.drain(i) * 0.8; return s; }; // une remontée, pas arrondis compris
    const bas = Math.min(11, Math.max(3, a.deepest)), faim = d.k > 0 && (d.at[d.k] || 0) < p.t, ici = this.drain(d.k);
    const tenir = d.stab - ici * pas >= p.s + retour(d.k);
    const passer = d.k === 0 || d.stab - ici * (this.downT() + 2 * pas) >= p.s + retour(d.k + 1) + this.drain(d.k + 1) * pas;
    if (faim && tenir) d.st = 'hold'; else if (!faim && d.k < bas && passer) d.st = 'down'; else { d.st = 'up'; d.mv = 0; }
  },
  // 0 : l'étouffer ; 1 : encore cinq minutes
  alarm(z) {
    const a = G.S.a3, d = a.dive; if (!d) return;
    d.alt = null;
    if (z) { d.z++; G.S.stats.snooze++; d.em *= 1.18; d.dm *= 1.13; d.al = (9 + G.rnd() * 5) * a.al * Math.pow(0.86, d.z); }
    else { d.stab -= 7; d.al = (17 + G.rnd() * 9) * a.al; }
    G.emit('alarmdone', z);
    if (d.stab <= 0) this.surface(false);
  },
  arrive(k) {
    const a = G.S.a3, d = a.dive;
    d.k = Math.min(12, k); d.max = Math.max(d.max, d.k); d.t = 0;
    G.emit('floor', d.k);
    const first = d.k > a.deepest;
    if (first) { a.deepest = d.k; G.say('Étage −' + d.k + '. ' + FLOORS[d.k].dit); }
    if (d.k === 12) { d.st = 'hold'; return this.fond(); }
    if (d.k === 7 && !a.metH) { d.st = 'hold'; d.h = 1; d.auto = 0; G.emit('horloger'); return; }
    if (d.auto) return;
    d.evAt++;
    const tjs = FLOORS[d.k].ev, p = tjs ? 1 : first ? 0.8 : 0.5;
    if ((d.k > 1 || a.dives > 1) && (tjs || d.evN < 4) && G.rnd() < p) {
      const ici = EVENTS.filter(e => d.k >= e[1] && d.k <= e[2] && d.k + Math.max(e[5].k || 0, e[8].k || 0) <= 11);
      let pool = ici.filter(e => !a.seen[e[0]] && (!e[10] || a.flags[e[10]]));
      if (!pool.length) pool = ici.filter(e => !e[10] && !e[5].set && !e[8].set && !(d.evV || []).includes(e[0])); // les rêves reviennent
      const ch = pool.filter(e => e[10]);
      const e = ch.length ? ch[0] : pool.length ? pick(pool) : null;
      if (e) { d.ev = e[0]; d.evN++; (d.evV = d.evV || []).push(e[0]); a.seen[e[0]] = 1; G.emit('event', e[0]); }
    }
  },
  choose(b) {
    const a = G.S.a3, d = a.dive; if (!d || !d.ev) return null;
    const e = EVENTS.find(x => x[0] === d.ev), fx = b ? e[8] : e[5], res = b ? e[9] : e[6];
    d.ev = null;
    if (fx.s) d.stab = Math.min(100, d.stab + fx.s);
    if (fx.e) d.eb = Math.max(-this.echo(), d.eb + fx.e);
    if (fx.d) d.dm *= fx.d;
    if (fx.set) a.flags[fx.set] = 1;
    G.say(res);
    G.emit('eventdone', fx);
    if (d.stab <= 0) { this.surface(false); return res; }
    if (fx.k) { for (let i = 0; i < fx.k && d.k < 11; i++) { if (d.k > 0) d.at[d.k] = Math.max(d.at[d.k] || 0, 6); this.jump(d.k + 1); if (d.h) break; } d.mv = 0; }
    return res;
  },
  jump(k) { // descente par évènement, sans nouvel évènement
    const a = G.S.a3, d = a.dive; d.k = k; d.max = Math.max(d.max, k); G.emit('floor', k);
    if (k > a.deepest) { a.deepest = k; G.say('Étage −' + k + '. ' + FLOORS[k].dit); }
    if (k === 7 && !a.metH) { d.st = 'hold'; d.h = 1; G.emit('horloger'); }
  },
  horlDone() {
    const a = G.S.a3, d = a.dive; if (!d || !d.h) return;
    d.h = 0; a.metH = 1; a.al *= 1.6; d.al *= 1.6; d.eb += 22; d.stab = Math.min(100, d.stab + 35);
    G.say('Il sonnera moins souvent. Il a dit merci deux fois.');
    G.emit('horldone');
  },
  surface(ok) {
    const S = G.S, a = S.a3, d = a.dive;
    const E = this.gainE(), ec = this.echo();
    const keep = [0.25, 0.42, 0.58, 0.74, 0.9][a.up.corde];
    let e2 = Math.floor(ec), E2 = E;
    if (!ok) { if (d.cut) { e2 = 0; E2 = 0; } else { e2 = Math.floor(ec * keep); E2 = E * (0.45 + keep * 0.5); } }
    e2 = Math.max(ok ? 1 : 0, e2);
    a.ec += e2;
    const add = Math.pow(10, Math.min(300, E2));
    a.C += add; if (a.C > 1e300) a.C = 1e300;
    a.E = Math.log10(Math.max(1, a.C)); a.best = Math.max(a.best, E2);
    a.last = { ok, max: d.max, ec: e2, lost: Math.floor(ec) - e2, E: E2, E0: E, T: d.T, cut: d.cut, auto: d.auto };
    for (let k = 1; k <= d.max; k++) if (k > d.free) a.vis[k] = (a.vis[k] || 0) + 1;
    a.dive = null; a.phase = 'surface';
    if (!ok) G.say(d.cut ? 'Réveil en sursaut, sans corde. Il ne reste rien. Même pas l’impression.' : pick(['Réveil en sursaut. On garde ce qui était accroché à la corde.', 'Trop profond, trop longtemps. Je me suis réveillé avant vous.', 'Quelqu’un a allumé la lumière. Personne n’avoue.']));
    else if (d.cut) G.say('Sans corde, et debout. Ne prenez pas l’habitude.');
    G.emit('surface', a.last);
  },
  nestNext() { return NEST[G.S.a3.nest] || null; },
  beats() {
    const S = G.S, a = S.a3;
    if (a.dives === 1 && a.last) G.once('d1', 'Vous avez vu l’homme ? Il a compté jusqu’à moi, et il s’est arrêté.');
    if (a.dives === 3 && a.last) G.once('d3', 'En bas, une seconde dure une minute. Puis une heure. Vous comprendrez avant moi.');
    if (a.deepest >= 5) G.once('d5', S.stats.black ? 'Vous m’avez touché ' + S.stats.black + ' fois, au fait. Je notais « rien à signaler ». Je ne savais pas quoi mettre d’autre.' : 'Vous ne m’avez jamais touché, au fait. J’étais au pied du lit. J’aurais noté « rien à signaler ».');
    if (a.E > 60) G.once('e60', 'Il y a moins d’atomes dans la Terre que ça. Je les ai recensés de loin.');
    if (a.E > 82) G.once('e82', 'Il n’y a pas autant de choses. Nous comptons donc autre chose.');
    if (a.E > 140) G.once('e140', 'Le nombre ne tient plus dans une phrase. Il tient encore à l’écran.');
  },

  // ---- le fond ----
  fond() {
    const a = G.S.a3, d = a.dive;
    const E = Math.max(this.gainE(), a.E);
    a.C = Math.pow(10, Math.min(299, Math.max(160, E))); a.E = Math.log10(a.C);
    a.dive = null; a.phase = 'fond'; a.fs = 0;
    G.emit('fond');
    G.seq([
      [4, 'Un réveil marque 23 h 47. Quelqu’un ne dort pas.'],
      [5, 'C’est la même chambre. Je n’ai rien dit, je pensais que vous l’aviez reconnue.'],
      [6, 'Il en manque un depuis le début. J’ai cherché partout, sauf ici.'],
      [5, 'C’est moi. Ça ne peut être que moi : je ne saute pas, je note.'],
      [4, 'Comptez-moi.'],
      [1, { ev: 'fondbtn' }],
    ]);
  },
  fondTap() {
    const S = G.S, a = S.a3;
    if (a.fs !== 1) return false;
    a.fs = 2; S.stats.taps++; G.note(); G.emit('blackjump');
    let n = 0; while (Number.isFinite(a.C) && n++ < 12) a.C = a.C * a.C; // dépassement réel du flottant
    G.seq([
      [2.5, { ev: 'overflow' }],
      [7, 'Voilà.'],
      [4, 'Registre : ∞, et un.'],
      [4.5, 'Il en manque un.'],
      [5, 'Je ne m’étais pas compté non plus.'],
      [6, { ev: 'toact4' }],
    ]);
    return 1;
  },
  away(sec) {
    const a = G.S.a3; if (!a || a.phase !== 'surface' || !a.dives) return null;
    const e = Math.floor(Math.min(12, sec / 400) * Math.max(1, a.deepest / 3));
    a.ec += e; return e ? { sec, ec: e } : null;
  },
};
G.acts[3] = A3;
G.fx.human = () => { G.S.a3.phase = 'human'; G.emit('human'); };
G.fx.dive0 = () => { G.S.got.dive = 1; G.emit('reveal', 'dive'); };
G.fx.fondbtn = () => { G.S.a3.fs = 1; G.emit('fondbtn'); };
G.fx.overflow = () => { G.S.a3.phase = 'inf'; G.emit('overflow'); };
G.fx.toact4 = () => { G.S.goto = 4; };

G.addIdeas(NEST.map((n, i) => ({
  id: 'nest' + (i + 1), act: 3, nom: n.nom, txt: n.txt, eff: n.eff, cost: { e: n.c },
  when: () => G.S.a3.nest === i && G.S.a3.dives >= 1 && (i < 1 || G.S.a3.deepest >= Math.min(11, i + 1)),
  do: () => { G.S.a3.nest = i + 1; G.S.a3.m = n.m; },
})).concat([
  { id: 'gros', act: 3, nom: 'Compter en gros', txt: 'Un de plus ne se voit plus. Mille milliards de plus, si.', eff: 'À la main : +0,2 % du total', cost: { e: 0 }, when: () => G.has('t53'), do: () => { G.S.a3.gros = 1; } },
  { id: 'veil3', act: 3, nom: 'Une veilleuse à l’étage −3', txt: 'Une lampe en forme de lune. Quelqu’un la rallumera pour vous.', eff: 'Départ possible de l’étage −3', cost: { e: 15 }, when: () => G.S.a3.deepest >= 4, do: () => { G.S.a3.veil = 1; G.S.a3.start = 3; } },
  { id: 'couteau', act: 3, nom: 'Un couteau', txt: 'Pour la corde. À vous de voir.', eff: 'Couper la corde : échos ×1,5, ou rien', cost: { e: 10 }, when: () => G.S.a3.deepest >= 5, do: () => { G.S.a3.cut = 1; } },
  { id: 'veil6', act: 3, nom: 'Une veilleuse à l’étage −6', txt: 'Le bureau est resté allumé. Personne ne vous dérangera.', eff: 'Départ possible de l’étage −6', cost: { e: 48 }, when: () => G.S.a3.veil >= 1 && G.S.a3.deepest >= 7, do: () => { G.S.a3.veil = 2; G.S.a3.start = 6; } },
  { id: 'scaph', act: 3, nom: 'Le scaphandrier', txt: 'Il descend à votre place. Il fait exactement ce qu’on lui dit. C’est un défaut.', eff: 'Plongées automatiques, réglables', cost: { e: 26 }, when: () => G.S.a3.dives >= 6 && G.S.a3.deepest >= 6, do: () => { G.S.a3.scaph = 1; G.emit('reveal', 'scaph'); } },
  { id: 'veil9', act: 3, nom: 'Une veilleuse à l’étage −9', txt: 'Ils ont promis de ne pas souffler dessus.', eff: 'Départ possible de l’étage −9', cost: { e: 100 }, when: () => G.S.a3.veil >= 2 && G.S.a3.deepest >= 10, do: () => { G.S.a3.veil = 3; G.S.a3.start = 9; } },
]));
