/* Mouvements des 68 figures de l'arbre, joués par Bonhomme.
   Cible devant (+z). w = tour du corps vers la gauche ; appel « triche » sur la jambe droite, « swing » sur la gauche.
   approx : figure sans démonstration vérifiée, signalée comme telle dans la fiche. */
const Figures = (() => {
  const garde = { la: [38, 18, 95], ra: [48, 14, 105] }, ouverts = { la: [15, 75, 25], ra: [15, 75, 25] }, hauts = { la: [160, 14, 20], ra: [160, 14, 20] },
    serres = { la: [50, 6, 125], ra: [50, 6, 125] }, derriere = { la: [-50, 18, 10], ra: [-50, 18, 10] }, tete = { la: [150, 50, 135], ra: [150, 50, 135] };
  const plie = [28, 6, 50], REPOS = { p: 0, r: 0, b: 6, l: 0, t: 0, lj: [20, 7, 14], rj: [-14, 8, 16], ...garde };
  const autre = j => j === 'lj' ? 'rj' : 'lj';
  const fin = w => [[.3, { ...REPOS, w }], [.5, {}]];
  const DEPARTS = {
    triche: [[0, { ...REPOS, w: -90 }], [.35, { w: -70, b: 12, ...ouverts, lj: [30, 14, 40], rj: [-10, 18, 40] }], [.3, { w: 80, b: 16, ...ouverts, lj: [-22, 12, 22], rj: [34, 8, 40] }],
      [.2, { w: 180, b: 40, la: [30, 30, 30], ra: [40, 20, 40], lj: [-28, 16, 28], rj: [34, 6, 58] }], [.18, { w: 255, p: -12, b: 8, la: [120, 30, 30], ra: [60, 50, 40], lj: [70, 25, 30], rj: [2, 4, 8] }]],
    pop: [[0, { ...REPOS, w: -60 }], [.35, { w: -30, b: 28, ...derriere, lj: [52, 12, 82], rj: [52, 12, 82] }], [.2, { w: 50, b: 0, la: [110, 40, 30], ra: [110, 40, 30], lj: [0, 8, 4], rj: [0, 8, 4] }]],
    swing: [[0, { ...REPOS, w: -20 }], [.3, { w: 0, b: 14, ...ouverts, lj: [32, 6, 40], rj: [-30, 8, 20] }], [.18, { b: 16, ...derriere, lj: [18, 5, 42], rj: [-5, 8, 40] }], [.16, { w: 0, p: -14, b: -6, ...hauts, lj: [-4, 4, 6], rj: [72, 6, 12] }]],
    skip: [[0, { ...REPOS, w: -90 }], [.35, { w: -100, b: 10, ...ouverts, lj: [34, 8, 45], rj: [-8, 12, 30] }], [.25, { w: 40, b: 6, ...ouverts, lj: [2, 5, 8], rj: [70, 18, 80] }]]
  };
  const FRAPPES = { // [écart de tour avant le contact, jambe armée], contact, retrait
    round: j => [[-65, { [j]: [68, 45, 115] }], [0, { [j]: [35, 104, 2] }], [55, { [j]: [55, 70, 40] }]],
    hook: j => [[-70, { [j]: [75, 40, 70] }], [0, { [j]: [12, 106, 4] }], [55, { [j]: [-24, 72, 60] }]],
    croissant: j => [[-60, { [j]: [70, 20, 20] }], [0, { [j]: [62, 80, 2] }], [50, { [j]: [30, 45, 20] }]],
    double: () => [[-70, { lj: [70, 20, 60], rj: [70, 20, 60] }], [0, { lj: [100, 5, 2], rj: [100, 5, 2], b: 20 }], [60, { lj: [55, 10, 30], rj: [55, 10, 30] }]]
  };
  const receptions = (jambe, w, corps = {}) => ({ w, p: 0, r: 0, b: 26, ...ouverts, [jambe]: plie, [autre(jambe)]: [-34, 34, 24], ...corps });

  // coups de pied sautés, axe presque vertical : v(départ, [[tour, jambe, frappe], …], jambe de réception, tour final, hauteur, durée)
  function v(depart, coups, jambe, wFin, h, duree, plus = {}) {
    const cles = DEPARTS[depart].map(([d, o]) => [d, { ...o }]), a = cles.length - 1, w0 = cles[a][1].w, points = [];
    coups.forEach(([w, j, type]) => FRAPPES[type](j).forEach(([dw, o], k) => points.push([w + dw, { p: k === 1 ? -(plus.penche ?? 26) : -14, b: 4, ...(coups.length === 1 && k === 0 && type !== 'double' ? { [autre(j)]: [48, 10, 85] } : {}), ...(k === 0 ? serres : { la: [30, 40, 70], ra: [30, 40, 70] }), ...plus.bras, ...o }])));
    let garde1 = points.filter(q => q[0] > w0 + 15 && q[0] < wFin - 10).sort((x, y) => x[0] - y[0]);
    if (garde1.length && garde1[0][0] - w0 > 170) garde1.unshift([(w0 + garde1[0][0]) / 2, { p: -6, b: 2, ...serres, lj: [42, 4, 62], rj: [28, 4, 48], ...plus.bras }]);
    let avant = w0;
    garde1.concat([[wFin, receptions(jambe, wFin, plus.bras)]]).forEach(([w, o]) => { cles.push([Math.max(.045, (w - avant) / (wFin - w0) * duree), { ...o, w }]); avant = w; });
    const b = cles.length - 1, wg = wFin + (jambe === 'both' ? 0 : 60), rond = Math.round((wg + 90) / 360) * 360 - 90;
    cles.push([.22, { w: (wFin + rond) / 2, b: 18 }], ...fin(rond));
    return { cles, sauts: [[a, b, h, plus.av || 0]], vue: plus.vue ?? -.35, approx: plus.approx };
  }

  // figures renversées : le bassin fait un salto arrière pendant que le corps vrille de w0 à w1
  function i(depart, w1, jambe, h, duree, plus = {}) {
    const cles = DEPARTS[depart].map(([d, o]) => [d, { ...o }]), a = cles.length - 1, s = depart === 'swing', w0 = plus.w0 ?? (s ? 0 : 200);
    if (!s) { cles[a - 1][1] = { ...cles[a - 1][1], w: 130, b: 62, p: 0, la: [60, 40, 10], ra: [70, 30, 10] }; cles[a] = [.2, { w: w0, p: -38, b: 18, ...ouverts, lj: [-38, 30, 8], rj: [4, 4, 10], }]; }
    if (plus.main) { cles[a - 1][1].b = 80; cles[a] = [.22, { w: 180, p: 0, b: 118, la: [70, 14, 4], ra: [70, 14, 4], lj: [-48, 24, 8], rj: [22, 4, 22] }]; }
    const n = plus.tours || 1, fr = (x, o) => [x, { p: -30 - (330 * n - 45) * x, w: plus.main ? 180 + (x < .45 ? x * 50 : 22 + (w1 - 202) * (x - .45) / .55) : w0 + (w1 - w0) * (plus.tard ? x * x * (3 - 2 * x) : x), b: 0, ...serres, ...(plus.main ? surMains(x) : {}), ...o }];
    const suite = plus.suite || [[.22, { lj: [20, 50, 15], rj: [10, 20, 60] }], [.45, { lj: [70, 40, 10], rj: [20, 50, 25] }], [.7, { lj: [30, 30, 30], rj: [70, 45, 8] }]];
    const pts = suite.map(([x, o]) => fr(x, o)).concat([[1, { ...receptions(jambe, w1), p: -360 * n + 14, b: 38, ...plus.arrivee }]]);
    let av = 0; pts.forEach(([x, o]) => { cles.push([(x - av) * duree, o]); av = x; });
    const b = cles.length - 1, rond = Math.round((w1 + 60) / 360) * 360;
    cles.push([.24, { p: -360 * n, w: (w1 + rond) / 2, b: 20, ...garde }], [.3, { ...REPOS, p: -360 * n, w: rond }], [.5, {}]);
    return { cles, sauts: plus.main ? [] : [[a, b, h, plus.av || 0]], vue: plus.vue ?? 1.25, approx: plus.approx };
  }
  // en appui sur les mains : le buste plonge d'abord, puis les jambes passent au-dessus
  function surMains(x) {
    const t = [[0, 0, 118, 70], [.22, -62, 82, 100], [.45, -140, 28, 150], [.66, -215, 0, 165], [.84, -285, 22, 140], [1, -346, 38, 30]], k = Math.max(1, t.findIndex(q => q[0] >= x)), [A, B] = [t[k - 1], t[k]], u = (x - A[0]) / (B[0] - A[0]), m = j => A[j] + (B[j] - A[j]) * u;
    return { p: m(1), b: m(2), la: [m(3), 14, 4], ra: [m(3), 14, 4] };
  }
  const libre = (cles, sauts = [], vue = -.5, approx) => ({ cles: [[0, { ...REPOS, w: -90, ...cles[0][1] }], ...cles.slice(1), [.5, {}]], sauts, vue, approx });
  const G = { ...REPOS, w: -90 };

  const swipe = [[.2, { lj: [30, 60, 10], rj: [15, 20, 60] }], [.42, { lj: [60, 50, 20], rj: [70, 30, 100] }], [.66, { lj: [35, 15, 60], rj: [40, 100, 2] }], [.84, { lj: [25, 8, 40], rj: [20, 70, 20] }]];
  const carpe = [[.25, { lj: [20, 30, 15], rj: [15, 15, 50] }], [.5, { lj: [60, 35, 15], rj: [60, 35, 15] }], [.75, { lj: [40, 20, 35], rj: [40, 30, 35] }]];
  const groupeCork = [[.2, { rj: [80, 15, 10], lj: [10, 8, 30] }], [.42, { rj: [50, 25, 20], lj: [30, 8, 60] }], [.65, { rj: [25, 20, 40], lj: [20, 10, 40] }], [.85, { rj: [10, 25, 20], lj: [25, 8, 20] }]];
  const A = { approx: true };

  const F = {
    base: () => libre([[0, {}], [.35, { b: 30, ...derriere, lj: [55, 10, 88], rj: [55, 10, 88] }], [.18, { b: -4, ...hauts, lj: [0, 7, 4], rj: [0, 7, 4] }], [.5, { b: 24, ...ouverts, lj: [38, 9, 62], rj: [38, 9, 62] }], [.35, G]], [[2, 3, .42]], .5),
    // au sol
    'k-round': () => libre([[0, {}], [.3, { w: -70, b: 12, lj: [14, 6, 24], rj: [-26, 10, 30] }], [.22, { w: 10, b: 8, p: -8, ...serres, lj: [4, 4, 14], rj: [70, 50, 115] }], [.14, { w: 62, p: -24, la: [30, 30, 90], ra: [-20, 40, 20], lj: [4, 4, 8], rj: [35, 100, 2] }], [.18, { w: 75, p: -14, ...serres, rj: [70, 50, 110] }], [.3, { w: 90, p: 0, b: 12, ...garde, lj: [-16, 8, 18], rj: [24, 8, 20] }]]),
    'k-hook': () => libre([[0, {}], [.3, { b: 12, lj: [24, 8, 34], rj: [-14, 8, 34] }], [.24, { w: -130, p: -10, ...serres, lj: [78, 45, 95], rj: [2, 4, 12] }], [.16, { w: -110, p: -26, lj: [52, 98, 4] }], [.16, { w: -75, la: [-30, 50, 20], lj: [-5, 100, 6] }], [.12, { w: -60, p: -18, lj: [-24, 72, 80] }], [.32, { ...G }]]),
    'k-sidekick': () => libre([[0, {}], [.28, { b: 12, lj: [-8, 8, 30], rj: [18, 8, 34] }], [.26, { w: -110, p: -10, ...serres, lj: [95, 25, 125], rj: [2, 4, 14] }], [.14, { w: -125, p: -32, ra: [40, 20, 100], la: [-20, 40, 15], lj: [8, 116, 0] }], [.2, {}], [.2, { w: -105, p: -12, ...serres, lj: [90, 30, 120] }], [.3, { ...G }]]),
    'k-balar': () => libre([[0, {}], [.4, { w: 60, b: 62, la: [70, 12, 5], ra: [70, 12, 5], lj: [105, 10, 140], rj: [10, 40, 20] }], [.16, { w: 120, b: 75, lj: [110, 10, 145], rj: [0, 78, 2] }], [.4, { w: 400, b: 75, rj: [-6, 78, 2] }], [.4, { w: 450, b: 30, ...ouverts, lj: [40, 8, 60], rj: [-10, 20, 40] }], [.3, { ...G, w: 630 }]].map((c, n, t) => n === t.length - 1 ? [.35, { ...REPOS, w: 450, lj: [-14, 8, 16], rj: [20, 7, 14] }] : c), [], -.4),
    'k-balav': () => libre([[0, {}], [.4, { w: -60, b: 30, la: [30, 60, 5], ra: [40, 30, 60], lj: [110, 12, 145], rj: [-10, 62, 20] }], [.26, { w: 0, b: 20, lj: [108, 14, 145], rj: [45, 75, 4] }], [.13, { w: 50, b: 22, rj: [62, 68, 3] }], [.14, { w: 100, b: 24, rj: [78, 30, 2] }], [.4, { w: 90, b: 22, ...ouverts, lj: [30, 10, 60], rj: [36, 8, 50] }], [.3, { ...REPOS, w: 90, lj: [-14, 8, 16], rj: [20, 7, 14] }]]),
    'k-swingc': () => libre([[0, { w: 0 }], [.35, { b: 14, ...ouverts, lj: [30, 6, 34], rj: [-34, 8, 14] }], [.28, { b: 4, ...derriere, lj: [6, 5, 24], rj: [0, 6, 34] }], [.24, { b: -10, p: -6, ...hauts, lj: [-4, 4, 6], rj: [86, 6, 4] }], [.3, { b: 6, p: 0, ...ouverts, rj: [10, 8, 30], lj: [6, 5, 16] }], [.28, { b: 14, lj: [30, 6, 34], rj: [-34, 8, 14] }], [.28, { b: 4, ...derriere, lj: [6, 5, 24], rj: [0, 6, 34] }], [.24, { b: -10, p: -6, ...hauts, lj: [-4, 4, 6], rj: [86, 6, 4] }], [.4, { ...REPOS, w: 0 }]], [], .9),
    'k-compasso': () => libre([[0, {}], [.4, { w: 40, b: 70, ...ouverts, lj: [30, 8, 40], rj: [10, 10, 40] }], [.26, { w: 110, b: 112, la: [80, 10, 6], ra: [80, 20, 6], lj: [-20, 30, 20], rj: [40, 6, 44] }], [.2, { w: 190, b: 122, lj: [-85, 25, 2], rj: [34, 6, 30] }], [.22, { w: 300, b: 115, lj: [-70, 60, 4] }], [.3, { w: 290, b: 50, ...ouverts, lj: [-10, 30, 25], rj: [24, 8, 40] }], [.35, { ...REPOS, w: 270 }]], [], -.4),
    'k-palmkick': () => i('triche', 480, 'rj', 0, .85, { main: true, suite: swipe, vue: 1.1 }),
    'k-reversao': () => i('triche', 390, 'rj', 0, .9, { main: true, suite: [[.25, { lj: [10, 40, 6], rj: [0, 25, 30] }], [.5, { lj: [55, 45, 6], rj: [-15, 40, 20] }], [.75, { lj: [40, 20, 40], rj: [40, 40, 12] }]], vue: 1.1 }),
    'k-ekick': () => i('triche', 405, 'rj', 0, .85, { main: true, suite: [[.22, { lj: [20, 50, 6], rj: [10, 20, 40] }], [.42, { rj: [50, 45, 6], lj: [10, 20, 70] }], [.66, { lj: [10, 85, 4], rj: [6, 6, 16] }], [.84, { lj: [-10, 75, 20], rj: [58, 6, 34] }]], vue: 1.1 }),
    'k-machine': () => i('triche', 390, 'rj', 0, .85, { main: true, vue: 1.1 }),
    'k-spyder': () => i('triche', 370, 'rj', .12, .55, { vue: 1.1 }),
    'k-blaster': () => libre([[0, {}], [.35, { w: -110, b: 40, la: [40, 50, 10], ra: [60, 30, 10], lj: [34, 8, 60], rj: [-20, 10, 40] }], [.26, { w: -20, b: 85, la: [30, 60, 40], ra: [95, 25, 4], lj: [30, 12, 50], rj: [-30, 45, 60] }], [.18, { w: 40, b: 95, r: 10, rj: [10, 105, 2], lj: [22, 10, 34] }], [.22, { w: 130, b: 92, rj: [50, 70, 10] }], [.3, { w: 215, r: 0, b: 60, ...ouverts, lj: [28, 8, 50], rj: [10, 20, 40] }], [.35, { ...REPOS, w: 270 }]]),
    'k-kaiden': () => i('triche', 520, 'rj', 0, .8, { main: true, suite: swipe, vue: 1.1, ...A }),
    'k-coindrop': () => libre([[0, {}], [.4, { w: 0, b: 40, la: [60, 40, 20], ra: [80, 20, 10], lj: [34, 10, 60], rj: [30, 20, 70] }], [.3, { w: 60, p: 40, b: 70, ra: [120, 10, 10], la: [70, 40, 40], lj: [-10, 40, 20], rj: [30, 20, 70] }], [.3, { w: 170, p: 82, b: 25, ...serres, lj: [20, 55, 25], rj: [60, 40, 60] }], [.35, { w: 330, p: 88, b: 30, lj: [70, 45, 20], rj: [70, 45, 20] }], [.35, { w: 450, p: 86, b: 35, lj: [90, 30, 100], rj: [60, 30, 80] }], [.45, { w: 450, p: 20, b: 40, ...ouverts, lj: [90, 12, 120], rj: [70, 12, 110] }], [.4, { ...REPOS, w: 450 }]], [], .9, true),
    // sautés, axe vertical
    'k-tornado': () => v('triche', [[425, 'rj', 'round']], 'lj', 520, .42, .5),
    'k-lazyboy': () => v('triche', [[420, 'rj', 'round']], 'rj', 600, .5, .6, { bras: tete, penche: 45 }),
    'k-540': () => v('triche', [[420, 'rj', 'round']], 'rj', 600, .55, .62, { penche: 62 }),
    'k-720': () => v('triche', [[630, 'lj', 'hook']], 'rj', 735, .55, .64, { penche: 34 }),
    'k-900': () => v('triche', [[780, 'rj', 'round']], 'lj', 880, .62, .7),
    'k-900-hyper': () => v('triche', [[770, 'rj', 'round']], 'rj', 940, .64, .74, { penche: 34 }),
    'k-900-rodeo': () => v('triche', [[780, 'rj', 'round']], 'lj', 880, .62, .72, { bras: { ra: [70, 10, 40], la: [60, 50, 30] } }),
    'k-1080': () => v('triche', [[990, 'lj', 'hook']], 'rj', 1095, .68, .76, { penche: 34 }),
    'k-1260': () => v('triche', [[1140, 'rj', 'round']], 'lj', 1240, .74, .82),
    'k-1440': () => v('triche', [[1350, 'lj', 'hook']], 'rj', 1455, .8, .88, { penche: 34 }),
    'k-1620': () => v('triche', [[1500, 'rj', 'round']], 'lj', 1600, .86, .94),
    'k-swing-900': () => v('swing', [[420, 'rj', 'round']], 'lj', 520, .62, .7),
    'k-720-double': () => v('triche', [[400, 'lj', 'croissant'], [635, 'lj', 'hook']], 'rj', 740, .6, .7, { penche: 34 }),
    'k-hurriken': () => v('triche', [[345, 'lj', 'croissant'], [640, 'lj', 'hook'], [985, 'lj', 'hook']], 'rj', 1090, .7, .85),
    'k-jacknife': () => v('triche', [[415, 'rj', 'round'], [625, 'lj', 'hook']], 'rj', 730, .62, .72, { penche: 36 }),
    'k-wacknife': () => v('triche', [[385, 'rj', 'croissant'], [585, 'lj', 'hook']], 'rj', 680, .55, .64, { penche: 36 }),
    'k-parafuso': () => v('triche', [[430, 'rj', 'double']], 'rj', 590, .58, .64, { penche: 48 }),
    'k-paraknife': () => v('triche', [[410, 'rj', 'double'], [610, 'lj', 'hook']], 'rj', 730, .64, .74, { penche: 44 }),
    'k-dleg': () => v('pop', [[230, 'rj', 'double']], 'both', 380, .62, .7, { penche: 80, vue: .9 }),
    'k-skip-hook': () => v('skip', [[270, 'lj', 'hook']], 'rj', 360, .22, .4, { penche: 34 }),
    'k-360': () => v('pop', [[290, 'lj', 'croissant']], 'both', 370, .5, .56, { penche: 12 }),
    'k-360-hyper': () => v('pop', [[290, 'lj', 'croissant']], 'lj', 420, .5, .58, { penche: 16, ...A }),
    'k-feilong': () => v('pop', [[270, 'lj', 'croissant'], [430, 'rj', 'croissant']], 'lj', 510, .56, .64, { ...A }),
    'k-feilong-knife': () => v('pop', [[270, 'lj', 'croissant'], [430, 'rj', 'croissant'], [640, 'lj', 'hook']], 'rj', 735, .64, .76, { ...A }),
    'k-swing-sidekick': () => v('swing', [[230, 'rj', 'round']], 'lj', 330, .4, .5, { ...A }),
    'k-flik': () => v('swing', [[70, 'rj', 'round'], [265, 'lj', 'hook'], [430, 'rj', 'round']], 'lj', 520, .55, .68, { ...A }),
    'k-shaolin': () => v('swing', [[70, 'rj', 'round'], [265, 'lj', 'hook']], 'rj', 370, .52, .62, { ...A }),
    'k-stabnife': () => v('swing', [[420, 'rj', 'round'], [625, 'lj', 'hook']], 'rj', 730, .62, .74, { ...A }),
    'k-narabong': () => {
      const a = F['k-skip-hook'](), b = F['k-tornado'](), n = a.cles.length - 3, tour = 360;
      const cles = a.cles.slice(0, n).concat(b.cles.slice(3).map(([d, o]) => [Math.max(d, .16), { p: 0, ...o, ...(o.w === undefined ? {} : { w: o.w + tour }) }]));
      return { cles, sauts: [a.sauts[0], b.sauts[0].map((x, k) => k < 2 ? x + n - 3 : x)], vue: -.35, approx: true };
    },
    // renversés
    'k-raiz': () => i('triche', 370, 'rj', .4, .68),
    'k-lotus': () => i('swing', 150, 'lj', .5, .72, { suite: carpe, ...A }),
    'k-sideswipe': () => i('triche', 545, 'rj', .5, .68, { suite: swipe }),
    'k-swipe-knife': () => i('triche', 700, 'rj', .58, .76, { suite: [[.18, { lj: [30, 60, 10], rj: [15, 20, 60] }], [.36, { rj: [40, 95, 4], lj: [40, 15, 60] }], [.55, { rj: [40, 30, 60], lj: [70, 40, 70] }], [.75, { lj: [12, 100, 4], rj: [30, 8, 50] }], [.88, { lj: [-20, 70, 40], rj: [26, 6, 40] }]] }),
    'k-snapuswipe': () => i('triche', 905, 'rj', .62, .8, { suite: [[.25, { lj: [40, 25, 30], rj: [30, 10, 60] }], [.5, { lj: [30, 6, 50], rj: [50, 15, 80] }], [.72, { lj: [30, 10, 50], rj: [40, 98, 2] }], [.86, { lj: [25, 8, 40], rj: [20, 70, 20] }]] }),
    'k-snapu-hyper': () => i('triche', 905, 'rj', .64, .82, { suite: swipe, ...A }),
    'k-double-snapu': () => i('triche', 1265, 'rj', .74, .92, { suite: [[.25, { lj: [30, 8, 30], rj: [25, 6, 40] }], [.55, { lj: [25, 5, 40], rj: [35, 8, 60] }], [.76, { lj: [30, 10, 50], rj: [40, 98, 2] }], [.88, { lj: [25, 8, 40], rj: [20, 70, 20] }]], ...A }),
    'k-snapuknife': () => i('triche', 1060, 'rj', .7, .88, { suite: [[.25, { lj: [30, 15, 30], rj: [30, 10, 60] }], [.48, { rj: [40, 95, 4], lj: [30, 12, 60] }], [.62, { rj: [35, 20, 60], lj: [60, 30, 70] }], [.8, { lj: [12, 100, 4], rj: [28, 8, 45] }], [.9, { lj: [-20, 70, 40] }]], ...A }),
    'k-900-swipe': () => i('triche', 905, 'rj', .66, .84, { suite: swipe, ...A }),
    'k-900-snapu': () => i('triche', 1265, 'rj', .74, .94, { suite: swipe, ...A }),
    'k-cheat-plate': () => i('triche', 720, 'lj', .6, .8, { suite: carpe, ...A }),
    'k-afrotwist': () => i('triche', 1080, 'lj', .68, .88, { suite: groupeCork, ...A }),
    'k-mcdirty': () => i('pop', 760, 'lj', .62, .8, { w0: 60, suite: swipe, ...A }),
    'k-gainer': () => i('swing', 0, 'lj', .48, .72, { suite: groupeCork, arrivee: { rj: plie, lj: [-20, 12, 30] }, av: .5 }),
    'k-cork': () => i('swing', 360, 'lj', .58, .8, { suite: groupeCork, tard: true, av: .5 }),
    'k-dragonfly': () => i('swing', 360, 'lj', .6, .84, { suite: [[.24, { rj: [40, 98, 0], lj: [20, 8, 60] }], [.4, { rj: [45, 60, 20], lj: [30, 8, 60] }], [.65, { rj: [25, 20, 40], lj: [20, 10, 40] }], [.85, { rj: [10, 25, 20], lj: [25, 8, 20] }]], tard: true, av: .5 }),
    triple: () => i('swing', 1080, 'lj', .78, .98, { suite: [[.2, { rj: [40, 8, 15], lj: [15, 5, 20] }], [.4, { rj: [18, 2, 16], lj: [16, 2, 16] }], [.6, { rj: [18, 2, 16], lj: [16, 2, 16] }], [.82, { rj: [20, 12, 20], lj: [25, 8, 20] }]], av: .6 }),
    swing: () => libre([[0, { w: 0 }], [.3, { b: 14, ...ouverts, lj: [32, 6, 40], rj: [-30, 8, 20] }], [.14, { rj: [10, 6, 48], lj: [16, 5, 24] }], [.16, { p: -6, b: -4, ...hauts, lj: [0, 4, 8], rj: [80, 6, 6] }], [.26, { p: 0, b: 12, ...ouverts, lj: [-12, 6, 20], rj: [44, 6, 20] }], [.2, { b: 14, ...derriere, rj: [26, 6, 44], lj: [-30, 8, 20] }], [.2, { p: -8, b: -6, ...hauts, rj: [-2, 4, 6], lj: [84, 6, 6] }], [.4, { ...REPOS, w: 0 }]], [], .9),
    // acrobaties
    back: () => libre([[0, { w: 0 }], [.4, { b: 34, ...derriere, lj: [55, 7, 88], rj: [55, 7, 88] }], [.2, { p: -6, b: -4, ...hauts, lj: [0, 5, 2], rj: [0, 5, 2] }], [.14, { p: -60, b: 10, la: [130, 12, 20], ra: [130, 12, 20], lj: [60, 6, 60], rj: [60, 6, 60] }], [.24, { p: -205, b: 35, la: [60, 14, 60], ra: [60, 14, 60], lj: [120, 9, 130], rj: [120, 9, 130] }], [.12, { p: -285, b: 30, lj: [80, 8, 80], rj: [80, 8, 80] }], [.14, { p: -345, b: 34, ...ouverts, lj: [40, 8, 52], rj: [40, 8, 52] }], [.35, { p: -360, b: 6, ...garde, lj: [2, 7, 6], rj: [2, 7, 6] }]], [[2, 6, .62]], 1.45),
    bhs: () => libre([[0, { w: 0 }], [.4, { p: -8, b: 22, ...derriere, lj: [70, 6, 88], rj: [70, 6, 88] }], [.22, { p: -40, b: -22, la: [165, 8, 2], ra: [165, 8, 2], lj: [-6, 5, 10], rj: [-6, 5, 10] }], [.22, { p: -128, b: -34, la: [178, 6, 0], ra: [178, 6, 0], lj: [-28, 4, 20], rj: [-28, 4, 20] }], [.16, { p: -182, b: -6, lj: [0, 3, 0], rj: [0, 3, 0] }], [.2, { p: -262, b: 24, lj: [50, 4, 4], rj: [50, 4, 4] }], [.16, { p: -325, b: 28, la: [150, 10, 6], ra: [150, 10, 6], lj: [36, 5, 30], rj: [36, 5, 30] }], [.35, { p: -360, b: 0, ...hauts, lj: [2, 5, 4], rj: [2, 5, 4] }], [.3, garde]], [[2, 3, .1, -.5], [4, 6, .16, -.4]], 1.45),
    round: () => libre([[0, { w: 0 }], [.3, { b: 8, ...hauts, lj: [60, 6, 60], rj: [-6, 5, 8] }], [.24, { b: 40, lj: [46, 6, 44], rj: [-30, 6, 6] }], [.28, { w: 25, p: 56, b: 76, la: [128, 8, 2], ra: [128, 8, 2], lj: [48, 8, 24], rj: [-42, 12, 4] }], [.16, { w: 60, p: 112, b: 44, la: [155, 8, 2], ra: [155, 8, 2], lj: [20, 18, 8], rj: [-30, 24, 4] }], [.16, { w: 110, p: 172, b: 6, lj: [6, 26, 4], rj: [-6, 26, 4] }], [.16, { w: 178, p: 232, b: 10, lj: [36, 4, 4], rj: [36, 4, 4] }], [.18, { w: 180, p: 318, b: 26, la: [150, 10, 6], ra: [150, 10, 6], lj: [36, 5, 34], rj: [36, 5, 34] }], [.16, { p: 352, b: 0, ...hauts, lj: [0, 5, 2], rj: [0, 5, 2] }], [.4, { p: 360, b: 18, ...ouverts, lj: [30, 7, 46], rj: [30, 7, 46] }], [.35, { b: 4, ...garde, lj: [2, 7, 6], rj: [2, 7, 6] }]], [[6, 7, .16, .35], [8, 9, .32]], 1.45)
  };
  F['k-base'] = F.base; F.cork = F['k-cork'];

  const pret = {};
  const lire = id => pret[id] ??= (() => { const f = (F[id] || F.base)(); f.cles.forEach(([, o]) => { for (const c of ['lj', 'rj']) if (o.both) o[c] = o.both; }); return { ...Bonhomme.calculer(f), vue: f.vue, approx: !!f.approx }; })();
  return { lire, noms: Object.keys(F) };
})();
