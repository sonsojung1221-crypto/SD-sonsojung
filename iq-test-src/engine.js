(function (root) {
  'use strict';
  /* ---------- 난수 ---------- */
  function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function RNG(seed) {
    const r = mul(seed >>> 0);
    return {
      f: r, i: n => Math.floor(r() * n), int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: a => a[Math.floor(r() * a.length)], chance: p => r() < p,
      shuf: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    };
  }
  const hasB = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  const jo = (w, a, b) => w + (hasB(w) ? a : b);
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------- 도형 ---------- */
  const SH = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'star', 'pentagon', 'cross'];
  const KN = { circle: '원', square: '사각형', triangle: '삼각형', diamond: '마름모', hexagon: '육각형', star: '별', pentagon: '오각형', cross: '십자' };
  const FL = ['o', 'g', 'f'];
  const FN = { o: '흰', g: '회색', f: '검은' }, FN2 = { o: '흰색', g: '회색', f: '검정' }, ZN = ['작은', '중간', '큰'];
  const poly = (cx, cy, R, n, rot) => range(n).map(i => { const a = (rot + 360 * i / n) * Math.PI / 180; return f1(cx + R * Math.cos(a)) + ',' + f1(cy + R * Math.sin(a)); }).join(' ');
  function shp(s, cx, cy, r, f) {
    const c = 'f' + f;
    if (s === 'circle') return `<circle class="${c}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/>`;
    if (s === 'square') { const h = r * .85; return `<rect class="${c}" x="${f1(cx - h)}" y="${f1(cy - h)}" width="${f1(2 * h)}" height="${f1(2 * h)}"/>`; }
    if (s === 'triangle') return `<polygon class="${c}" points="${poly(cx, cy + r * .18, r * 1.2, 3, -90)}"/>`;
    if (s === 'diamond') return `<polygon class="${c}" points="${poly(cx, cy, r * 1.15, 4, -90)}"/>`;
    if (s === 'hexagon') return `<polygon class="${c}" points="${poly(cx, cy, r * 1.05, 6, 0)}"/>`;
    if (s === 'pentagon') return `<polygon class="${c}" points="${poly(cx, cy + r * .08, r * 1.1, 5, -90)}"/>`;
    if (s === 'star') { const R = r * 1.25; return `<polygon class="${c}" points="${range(10).map(i => { const a = (-90 + 36 * i) * Math.PI / 180, q = i % 2 ? R * .45 : R; return f1(cx + q * Math.cos(a)) + ',' + f1(cy + q * Math.sin(a)); }).join(' ')}"/>`; }
    if (s === 'cross') { const w = r * .38, R = r * 1.05; return `<polygon class="${c}" points="${[[-w, -R], [w, -R], [w, -w], [R, -w], [R, w], [w, w], [w, R], [-w, R], [-w, w], [-R, w], [-R, -w], [-w, -w]].map(([x, y]) => f1(cx + x) + ',' + f1(cy + y)).join(' ')}"/>`; }
    return '';
  }
  const C100 = x => `<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`;
  const LAY = { 1: [[50, 50]], 2: [[29, 50], [71, 50]], 3: [[50, 29], [29, 69], [71, 69]], 4: [[29, 29], [71, 29], [29, 71], [71, 71]] };
  const lay = n => { if (LAY[n]) return LAY[n]; const rows = Math.ceil(n / 3); return range(n).map(i => { const r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3), k = i - r * 3; return [50 + (k - (inRow - 1) / 2) * 26, 50 + (r - (rows - 1) / 2) * 26]; }); };
  const SEG = { T: [20, 20, 80, 20], B: [20, 80, 80, 80], L: [20, 20, 20, 80], R: [80, 20, 80, 80], H: [20, 50, 80, 50], V: [50, 20, 50, 80], '/': [20, 80, 80, 20], '\\': [20, 20, 80, 80] };
  const SK = ['T', 'B', 'L', 'R', 'H', 'V', '/', '\\'];
  let GUIDE = ''; for (const y of [20, 50, 80]) for (const x of [20, 50, 80]) GUIDE += `<circle class="gd" cx="${x}" cy="${y}" r="2.4"/>`;
  const CORN = [[22, 22], [22, 78], [78, 78], [78, 22]];
  function cellSVG(c) {
    if (c.t === 'g') { const n = c.n, r = n === 1 ? [12, 18, 25][c.z] : n <= 4 ? 15 : 10; return lay(n).map(([x, y]) => shp(c.s, x, y, r, c.f)).join(''); }
    if (c.t === 's') return GUIDE + c.L.map(k => { const [a, b, d, e] = SEG[k]; return `<line class="sg" x1="${a}" y1="${b}" x2="${d}" y2="${e}"/>`; }).join('');
    if (c.t === 'r') {
      const g = c.g === 'arrow' ? '<line class="sg" x1="50" y1="80" x2="50" y2="30"/><polygon class="ff" points="50,16 40,33 60,33"/>'
        : c.g === 'pac' ? '<path class="ff" d="M50 50 L61.3 23.3 A29 29 0 1 1 38.7 23.3 Z"/>'
          : '<line class="sg" x1="38" y1="80" x2="38" y2="20"/><polygon class="ff" points="38,20 70,31 38,42"/>';
      return `<g transform="rotate(${c.a} 50 50)">${g}</g>`;
    }
    if (c.t === 'h') return `<rect class="fr" x="10" y="10" width="80" height="80" rx="4"/><g transform="rotate(${c.h} 50 50)"><line class="sg" x1="50" y1="50" x2="50" y2="27"/><polygon class="ff" points="50,17 44,28 56,28"/></g><circle class="ff" cx="50" cy="50" r="4"/><circle class="ff" cx="${CORN[c.k][0]}" cy="${CORN[c.k][1]}" r="7"/>`;
    if (c.t === 'c') { const dy = c.o === 'triangle' ? 32 * .18 : c.o === 'pentagon' ? 32 * .08 : 0; return shp(c.o, 50, 50, 32, 'o') + shp(c.i, 50, 50 + dy, 11, 'f'); }
    if (c.t === 'm') { let s = ''; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const on = c.M.some(p => p[0] === x && p[1] === y); s += `<rect class="${on ? 'mf' : 'mo'}" x="${20 + x * 20}" y="${20 + y * 20}" width="20" height="20"/>`; } return s; }
    return '';
  }
  function ckey(c) {
    if (c.t === 'g') return `g${c.s}${c.f}${c.n}${c.z}`;
    if (c.t === 's') return 's' + SK.filter(k => c.L.includes(k)).join('');
    if (c.t === 'r') return `r${c.g}${((c.a % 360) + 360) % 360}`;
    if (c.t === 'h') return `h${c.h}${c.k}`;
    if (c.t === 'c') return `c${c.o}${c.i}`;
    if (c.t === 'm') return 'm' + c.M.map(p => p.join('')).sort().join(',');
    return '';
  }
  function matrixSVG(cell) {
    let s = '<svg class="mx" viewBox="0 0 300 300" role="img" aria-label="3×3 도형 행렬, 오른쪽 아래 칸이 비어 있음">';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const q = r === 2 && c === 2;
      s += `<g transform="translate(${c * 100} ${r * 100})"><rect class="cl${q ? ' q' : ''}" x="3" y="3" width="94" height="94" rx="4"/>${q ? '<text class="qm" x="50" y="66" text-anchor="middle">?</text>' : cellSVG(cell(r, c))}</g>`;
    }
    return s + '</svg>';
  }

  /* ---------- 1. 행렬 추론 ---------- */
  const G = (s, f, n = 1, z = 2) => ({ t: 'g', s, f, n, z });
  const nOK = c => c.t !== 'g' || (c.n >= 1 && c.n <= 9);
  const sortDiff = (R, list, A, keys) => R.shuf(list).map(c => [c, keys.reduce((s, k) => s + (c[k] !== A[k]), 0)]).filter(x => x[1] > 0).sort((p, q) => p[1] - q[1]).map(x => x[0]);
  const S_ = L => ({ t: 's', L: SK.filter(x => L.includes(x)) });
  const MX = [];
  MX.push([-2.2, 1.4, R => {
    const s = R.shuf(SH).slice(0, 3), f = R.pick(['o', 'f']), up = R.chance(.6), st = up ? 1 + R.i(2) : 3 + R.i(2), d = up ? 1 : -1;
    const cell = (r, c) => G(s[r], f, st + d * c), A = cell(2, 2), n = A.n;
    return { cell, A, exp: `가로줄마다 같은 도형이 오른쪽으로 갈수록 ${up ? '하나씩 늘어납니다' : '하나씩 줄어듭니다'}. 셋째 줄은 ${KN[s[2]]} ${n}개입니다.`,
      cands: [G(s[2], f, n - d), G(s[2], f, n + d), G(s[0], f, n), G(s[1], f, n), G(s[2], f === 'o' ? 'f' : 'o', n), G(R.pick(SH.filter(x => !s.includes(x))), f, n), G(s[2], 'g', n), G(s[2], f, n + 2 * d), G(s[2], f, 5), G(s[2], f, 1)] };
  }]);
  MX.push([-1.7, 1.5, R => {
    const mode = R.pick(['sf', 'sz', 'fs']), s = R.shuf(SH).slice(0, 3), fl = R.shuf(FL), zz = R.shuf([0, 1, 2]), f0 = R.pick(['o', 'f']);
    let cell, exp;
    if (mode === 'sf') { cell = (r, c) => G(s[c], fl[r]); exp = `세로줄은 도형 종류를, 가로줄은 색을 정합니다. 셋째 세로줄은 ${KN[s[2]]}, 셋째 가로줄은 ${FN2[fl[2]]}입니다.`; }
    else if (mode === 'sz') { cell = (r, c) => G(s[c], f0, 1, zz[r]); exp = `세로줄은 도형 종류를, 가로줄은 크기를 정합니다. 셋째 세로줄은 ${KN[s[2]]}, 셋째 가로줄은 ${ZN[zz[2]]} 크기입니다.`; }
    else { cell = (r, c) => G(s[r], fl[c]); exp = `가로줄은 도형 종류를, 세로줄은 색을 정합니다. 셋째 가로줄은 ${KN[s[2]]}, 셋째 세로줄은 ${FN2[fl[2]]}입니다.`; }
    const A = cell(2, 2), all = [];
    for (const x of SH) for (const f of FL) for (const z of [0, 1, 2]) all.push(G(x, f, 1, z));
    const near = sortDiff(R, all.filter(c => s.includes(c.s)), A, ['s', 'f', 'z']);
    return { cell, A, exp, cands: [...near.slice(0, 5), G(A.s, A.f, 2, 2), ...near.slice(5)] };
  }]);
  MX.push([-1.2, 1.5, R => {
    const g = R.pick(['arrow', 'pac', 'flag']), d1 = R.pick([45, -45, 90, -90]), d2 = R.pick([45, 90, 135, 180, -90]), a0 = R.i(8) * 45;
    const ang = (r, c) => (((a0 + r * d2 + c * d1) % 360) + 360) % 360, cell = (r, c) => ({ t: 'r', g, a: ang(r, c) });
    return { cell, A: cell(2, 2), cands: [cell(2, 1), cell(2, 0), ...R.shuf([0, 45, 90, 135, 180, 225, 270, 315]).map(a => ({ t: 'r', g, a }))],
      exp: `오른쪽으로 한 칸 갈 때마다 ${d1 > 0 ? '시계' : '반시계'} 방향으로 ${Math.abs(d1)}°씩 돌아갑니다. 셋째 줄 둘째 칸에서 한 번 더 돌린 모양이 답입니다.` };
  }]);
  MX.push([-0.7, 1.6, R => {
    const s = R.shuf(SH).slice(0, 3), fl = R.shuf(FL), a1 = R.pick([1, 2]), a2 = 3 - a1, o1 = R.i(3), o2 = R.i(3);
    const cell = (r, c) => G(s[(a1 * r + c + o1) % 3], fl[(a2 * r + c + o2) % 3]), A = cell(2, 2), all = [];
    s.forEach(x => FL.forEach(f => all.push(G(x, f))));
    return { cell, A, cands: [...sortDiff(R, all, A, ['s', 'f']), G(R.pick(SH.filter(x => !s.includes(x))), A.f), G(A.s, A.f, 2)],
      exp: `모든 가로줄과 세로줄에 ${jo(s.map(x => KN[x]).join('·'), '이', '가')} 한 번씩, 흰색·회색·검정이 한 번씩 나옵니다. 셋째 줄에 빠진 것은 ${jo(KN[A.s], '과', '와')} ${FN2[A.f]}입니다.` };
  }]);
  MX.push([-0.3, 1.5, R => {
    const rows = [], used = new Set();
    for (let r = 0; r < 3; r++) { let A, B, k; do { const p = R.shuf(SK), na = 1 + R.i(2), nb = 1 + R.i(2); A = p.slice(0, na); B = p.slice(na, na + nb); k = [...A, ...B].sort().join(''); } while (used.has(k)); used.add(k); rows.push([A, B]); }
    const cell = (r, c) => S_(c === 0 ? rows[r][0] : c === 1 ? rows[r][1] : [...rows[r][0], ...rows[r][1]]), A = cell(2, 2), U = A.L, out = SK.filter(x => !U.includes(x));
    const cands = [S_(rows[2][0]), S_(rows[2][1])];
    U.forEach(x => cands.push(S_(U.filter(y => y !== x)), S_([...U.filter(y => y !== x), R.pick(out)])));
    R.shuf(out).forEach(x => cands.push(S_([...U, x])));
    return { cell, A, cands, exp: '첫째 칸과 둘째 칸의 선을 겹쳐 그린 것이 셋째 칸입니다.' };
  }]);
  MX.push([0.3, 1.7, R => {
    const op = R.pick(['x', 'x', 'd']), ok = (A, B) => A.some(x => B.includes(x)) && A.some(x => !B.includes(x)) && B.some(x => !A.includes(x));
    const rows = []; for (let r = 0; r < 3; r++) { let A, B; do { A = R.shuf(SK).slice(0, 2 + R.i(2)); B = R.shuf(SK).slice(0, 2 + R.i(2)); } while (!ok(A, B)); rows.push([A, B]); }
    const xr = (A, B) => [...A.filter(x => !B.includes(x)), ...B.filter(x => !A.includes(x))], df = (A, B) => A.filter(x => !B.includes(x)), F = op === 'x' ? xr : df;
    const cell = (r, c) => S_(c < 2 ? rows[r][c] : F(...rows[r])), A = cell(2, 2), [A3, B3] = rows[2], out = SK.filter(x => !A.L.includes(x));
    const cands = [S_([...A3, ...B3]), S_(A3.filter(x => B3.includes(x))), S_((op === 'x' ? df : xr)(A3, B3)), S_(A3), S_(B3)];
    A.L.forEach(x => cands.push(S_(A.L.filter(y => y !== x)))); R.shuf(out).forEach(x => cands.push(S_([...A.L, x])));
    return { cell, A, cands, exp: op === 'x' ? '두 칸을 겹치되, 두 칸에 모두 있는 선은 지워지고 한쪽에만 있는 선만 남습니다.' : '첫째 칸에서 둘째 칸과 겹치는 선을 지운 것이 셋째 칸입니다. 둘째 칸에만 있는 선은 옮겨 오지 않습니다.' };
  }]);
  MX.push([0.7, 1.7, R => {
    const dh = R.pick([90, -90]), dk = R.pick([1, -1]); let h0, k0;
    do { h0 = range(3).map(() => R.i(4) * 90); k0 = range(3).map(() => R.i(4)); } while (new Set(h0.map((h, i) => h + '_' + k0[i])).size < 3);
    const cell = (r, c) => ({ t: 'h', h: (((h0[r] + dh * c) % 360) + 360) % 360, k: (((k0[r] + dk * c) % 4) + 4) % 4 }), A = cell(2, 2), all = [];
    for (const h of [0, 90, 180, 270]) for (let k = 0; k < 4; k++) all.push({ t: 'h', h, k });
    return { cell, A, cands: [cell(2, 1), ...sortDiff(R, all, A, ['h', 'k'])],
      exp: `오른쪽으로 갈 때마다 바늘은 ${dh > 0 ? '시계' : '반시계'} 방향으로 90°, 검은 점은 모서리를 따라 ${dk > 0 ? '반시계' : '시계'} 방향으로 한 칸씩 움직입니다. 두 규칙을 함께 적용해야 합니다.` };
  }]);
  const OPF = { '+': (a, b) => a + b, '-': (a, b) => a - b, 'x': (a, b) => a * b }, OPN = { '+': '더한', '-': '뺀', 'x': '곱한' }, OPS = { '+': '+', '-': '−', 'x': '×' };
  function arithRows(R, op) {
    for (let t = 0; t < 300; t++) {
      const rows = range(3).map(() => { let a, b; do { a = 1 + R.i(6); b = 1 + R.i(5); } while (!(OPF[op](a, b) >= 1 && OPF[op](a, b) <= 9)); return [a, b, OPF[op](a, b)]; });
      const alt = Object.keys(OPF).filter(o => o !== op);
      if (alt.every(o => rows.slice(0, 2).some(([a, b, c]) => OPF[o](a, b) !== c)) && alt.every(o => OPF[o](rows[2][0], rows[2][1]) !== rows[2][2]) && new Set(rows.map(x => x.join())).size === 3) return rows;
    }
    throw new Error('rows');
  }
  MX.push([1.1, 1.6, R => {
    const op = R.pick(['+', '-', 'x']), rows = arithRows(R, op), s = R.shuf(SH).slice(0, 3), f = R.pick(['o', 'f']), o1 = R.i(3);
    const cell = (r, c) => G(s[(r + c + o1) % 3], f, rows[r][c]), A = cell(2, 2), n = A.n, cands = [];
    Object.keys(OPF).forEach(o => cands.push(G(A.s, f, OPF[o](rows[2][0], rows[2][1]))));
    cands.push(G(A.s, f, n + 1), G(A.s, f, n - 1)); s.filter(x => x !== A.s).forEach(x => cands.push(G(x, f, n)));
    cands.push(G(A.s, f === 'o' ? 'f' : 'o', n), G(R.pick(SH.filter(x => !s.includes(x))), f, n), G(A.s, f, n + 2), G(A.s, f, n - 2));
    return { cell, A, cands: cands.filter(nOK), exp: `가로줄마다 세 도형이 한 번씩 나오고, 셋째 칸의 개수는 첫째 칸과 둘째 칸을 ${OPN[op]} 값입니다(${rows[0][0]}${OPS[op]}${rows[0][1]}=${rows[0][2]}, ${rows[1][0]}${OPS[op]}${rows[1][1]}=${rows[1][2]}). 셋째 줄은 ${rows[2][0]}${OPS[op]}${rows[2][1]}=${n}, ${KN[A.s]} ${n}개입니다.` };
  }]);
  MX.push([1.5, 1.8, R => {
    const pool = SH.filter(x => x !== 'cross'), P = [], seen = new Set();
    for (let r = 0; r < 3; r++) { let t; do { t = R.shuf(pool).slice(0, 3); } while (seen.has(t.join())); seen.add(t.join()); P.push(t); }
    const cell = (r, c) => ({ t: 'c', o: P[r][c], i: P[r][(c + 1) % 3] }), A = cell(2, 2), [a, b, c] = P[2], cc = x => ({ t: 'c', o: x[0], i: x[1] });
    const cands = [[c, b], [a, c], [c, c], [b, a], [a, a], ...R.shuf(pool.filter(x => ![a, c].includes(x))).map(x => [c, x]), [b, c]].map(cc);
    return { cell, A, cands, exp: '한 칸의 안쪽 도형이 다음 칸의 바깥 도형이 되고, 셋째 칸의 안쪽 도형은 다시 첫째 칸의 바깥 도형으로 돌아갑니다.' };
  }]);
  const DIRN = { '10': '오른쪽', '20': '왼쪽', '01': '아래', '02': '위', '11': '오른쪽 아래', '22': '왼쪽 위', '12': '오른쪽 위', '21': '왼쪽 아래' };
  function mshift(R, nc, steps) {
    const all = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) all.push([x, y]);
    const sh = (B, v) => B.map(([x, y]) => [(x + v[0] + 9) % 3, (y + v[1] + 9) % 3]), key = B => B.map(p => p.join('')).sort().join(',');
    let base; do { base = R.shuf(all).slice(0, nc); } while (new Set([0, 1, 2].flatMap(a => [0, 1, 2].map(b => key(sh(base, [a, b]))))).size < 9);
    const [v1, v2] = steps, at = (r, c) => sh(base, [v1[0] * c + v2[0] * r, v1[1] * c + v2[1] * r]), cell = (r, c) => ({ t: 'm', M: at(r, c) }), A = cell(2, 2);
    const cands = [cell(2, 1), cell(1, 2)];
    for (const a of R.shuf([0, 1, 2])) for (const b of [0, 1, 2]) cands.push({ t: 'm', M: sh(base, [a, b]) });
    cands.splice(3, 0, { t: 'm', M: A.M.map(([x, y]) => [2 - x, y]) }, { t: 'm', M: A.M.map(([x, y]) => [x, 2 - y]) });
    return { cell, A, cands, exp: `검은 칸 무늬가 오른쪽으로 한 칸 갈 때마다 ${DIRN[v1.join('')]}으로 1칸, 아래 줄로 갈 때마다 ${DIRN[v2.join('')]}으로 1칸 밀립니다. 가장자리를 넘어간 칸은 반대편으로 다시 들어옵니다.` };
  }
  MX.push([1.9, 1.7, R => { const h = R.chance(.5), a = [R.pick([1, 2]), 0], b = [0, R.pick([1, 2])]; return mshift(R, 3, h ? [a, b] : [b, a]); }]);
  MX.push([2.3, 1.6, R => {
    const op = R.pick(['+', '-']), rows = arithRows(R, op), s = R.shuf(SH).slice(0, 3), fl = R.shuf(FL), a1 = R.pick([1, 2]), a2 = 3 - a1, o1 = R.i(3), o2 = R.i(3);
    const cell = (r, c) => G(s[(a1 * r + c + o1) % 3], fl[(a2 * r + c + o2) % 3], rows[r][c]), A = cell(2, 2), n = A.n, cands = [];
    s.filter(x => x !== A.s).forEach(x => cands.push(G(x, A.f, n))); FL.filter(x => x !== A.f).forEach(f => cands.push(G(A.s, f, n)));
    Object.keys(OPF).forEach(o => cands.push(G(A.s, A.f, OPF[o](rows[2][0], rows[2][1]))));
    cands.push(G(A.s, A.f, n + 1), G(A.s, A.f, n - 1)); s.forEach(x => FL.forEach(f => cands.push(G(x, f, n))));
    return { cell, A, cands: cands.filter(nOK), exp: `세 가지 규칙이 동시에 적용됩니다. 도형 종류와 색은 각 가로·세로줄에 한 번씩 나오고, 개수는 첫째 칸과 둘째 칸을 ${OPN[op]} 값입니다. 셋째 줄: ${rows[2][0]}${OPS[op]}${rows[2][1]}=${n}, ${FN[A.f]} ${KN[A.s]} ${n}개.` };
  }]);
  MX.push([2.7, 1.5, R => {
    const V = [[1, 0], [2, 0], [0, 1], [0, 2], [1, 1], [2, 2], [1, 2], [2, 1]]; let v1, v2;
    do { v1 = R.pick(V); v2 = R.pick(V); } while (v1.join() === v2.join() || (v1[0] === 0 && v2[0] === 0) || (v1[1] === 0 && v2[1] === 0) || (v1[0] + v2[0]) % 3 === 0 && (v1[1] + v2[1]) % 3 === 0);
    return mshift(R, 4, [v1, v2]);
  }]);
  function genMatrix(lvl, R) {
    const g = MX[lvl][2](R), ka = ckey(g.A), seen = new Set([ka]), ds = [];
    for (const c of g.cands) { const k = ckey(c); if (!seen.has(k) && nOK(c)) { seen.add(k); ds.push(c); } if (ds.length === 7) break; }
    if (ds.length < 7) throw new Error('few');
    const opts = [g.A, ...ds].map(c => C100(cellSVG(c)));
    return { q: '가로·세로 규칙을 찾아 ? 칸에 들어갈 그림을 고르세요.', fig: matrixSVG(g.cell), opts, kind: 'fig', exp: g.exp };
  }

  /* ---------- 2. 수열 ---------- */
  function predictions(s) {
    const out = [], n = s.length, d = s.slice(1).map((v, i) => v - s[i]);
    const all = (a, f) => a.every(f);
    if (all(d, x => x === d[0])) out.push(s[n - 1] + d[0]);
    if (s.every(v => v !== 0)) { const r = s[1] / s[0]; if (Number.isInteger(r) && all(s.slice(1), (v, i) => v === s[i] * r)) out.push(s[n - 1] * r); }
    const d2 = d.slice(1).map((v, i) => v - d[i]); if (d2.length >= 2 && all(d2, x => x === d2[0])) out.push(s[n - 1] + d[d.length - 1] + d2[0]);
    if (n >= 4 && all(s.slice(2), (v, i) => v === s[i] + s[i + 1])) out.push(s[n - 1] + s[n - 2]);
    if (n >= 5 && all(s.slice(3), (v, i) => v === s[i] + s[i + 1] + s[i + 2])) out.push(s[n - 1] + s[n - 2] + s[n - 3]);
    if (n >= 4 && s[1] !== s[0]) { const m = (s[2] - s[1]) / (s[1] - s[0]); if (Number.isInteger(m)) { const c = s[1] - m * s[0]; if (all(s.slice(1), (v, i) => v === m * s[i] + c)) out.push(m * s[n - 1] + c); } }
    if (n >= 6) { const od = s.filter((_, i) => i % 2 === 0), ev = s.filter((_, i) => i % 2 === 1), ar = a => a.slice(2).every((v, i) => v - a[i + 1] === a[1] - a[0]); if (ar(od) && ar(ev)) { const t = n % 2 === 0 ? od : ev; out.push(t[t.length - 1] + t[1] - t[0]); } }
    if (d.length >= 3 && d.every(v => v !== 0)) { const r = d[1] / d[0]; if (Number.isInteger(r) && all(d.slice(1), (v, i) => v === d[i] * r)) out.push(s[n - 1] + d[d.length - 1] * r); }
    return out;
  }
  const SER = [
    [-2.0, 1.3, R => { const a = 1 + R.i(20), d = 2 + R.i(8), s = range(5).map(i => a + i * d); return { s, x: a + 5 * d, w: [a + 5 * d - 1, a + 5 * d + 1, a + 6 * d], e: `${d}씩 커집니다.` }; }],
    [-1.5, 1.4, R => { const r = R.pick([2, 3]), a = 1 + R.i(r === 2 ? 6 : 4), n = r === 2 ? 5 : 4, s = range(n).map(i => a * r ** i), l = s[n - 1]; return { s, x: l * r, w: [l + l - s[n - 2], l * r + r, l * r - r, l * (r + 1)], e: `${r}을 곱해 나갑니다.` }; }],
    [-1.0, 1.5, R => { let a = 1 + R.i(10), d = 1 + R.i(4); const k = 1 + R.i(3), s = [a]; for (let i = 0; i < 5; i++) { s.push(s[i] + d); d += k; } return { s, x: s[5] + d, w: [s[5] + d - k, s[5] + d + k, s[5] + d + 1], e: `이웃한 수의 차이가 ${k}씩 커집니다.` }; }],
    [-0.5, 1.5, R => { const a = 1 + R.i(5), b = a + R.i(5), s = [a, b]; while (s.length < 6) s.push(s[s.length - 1] + s[s.length - 2]); const x = s[5] + s[4]; return { s, x, w: [x - 1, x + 1, s[5] + (s[5] - s[4]), s[5] * 2], e: '앞의 두 수를 더한 값이 다음 수입니다.' }; }],
    [0.0, 1.6, R => { const p0 = 1 + R.i(9), p = 2 + R.i(4), q0 = 22 + R.i(15), q = -(2 + R.i(3)), s = []; for (let i = 0; i < 7; i++) s.push(i % 2 === 0 ? p0 + (i / 2) * p : q0 + ((i - 1) / 2) * q); const x = q0 + 3 * q; return { s, x, w: [s[6] + p, x + q, x - q, s[6] - 2], e: `홀수 번째 수는 ${p}씩 커지고, 짝수 번째 수는 ${-q}씩 작아집니다. 다음은 짝수 번째입니다.` }; }],
    [0.4, 1.6, R => { const m = R.pick([2, 3]), k = 1 + R.i(4), sg = R.pick([1, -1]), a = m === 2 ? 3 + R.i(5) : 2 + R.i(3), s = [a]; for (let i = 1; i < 7; i++) s.push(i % 2 === 1 ? s[i - 1] * m : s[i - 1] + sg * k); const x = s[6] * m; return { s, x, w: [s[6] + sg * k, x + sg * k, x - 1, x + 2], e: `×${m}와 ${sg > 0 ? '+' : '−'}${k}를 번갈아 합니다.` }; }],
    [0.8, 1.6, R => { const d0 = 1 + R.i(3), r = R.pick([2, 2, 3]), a = 1 + R.i(9), s = [a]; let d = d0; for (let i = 0; i < 5; i++) { s.push(s[i] + d); d *= r; } const x = s[5] + d; return { s, x, w: [x - d / r, s[5] * 2, x + 1, x - 2], e: `이웃한 수의 차이가 ${r}배씩 커집니다.` }; }],
    [1.2, 1.6, R => { const t = R.pick(['sq', 'pr', 'tri']), D = t === 'sq' ? [1, 4, 9, 16, 25, 36] : t === 'pr' ? [2, 3, 5, 7, 11, 13] : [1, 3, 6, 10, 15, 21], a = 1 + R.i(9), s = [a]; for (let i = 0; i < 5; i++) s.push(s[i] + D[i]); const x = s[5] + D[5]; return { s, x, w: [x - 1, x + 1, s[5] + D[4] + (D[4] - D[3]), x + 2], e: `이웃한 수의 차이가 ${t === 'sq' ? '제곱수(1, 4, 9, 16, …)' : t === 'pr' ? '소수(2, 3, 5, 7, 11, …)' : '삼각수(1, 3, 6, 10, …)'}입니다.` }; }],
    [1.6, 1.7, R => { if (R.chance(.5)) { const m = R.pick([2, 3]), c = (1 + R.i(4)) * R.pick([1, -1]), a = m === 2 ? 3 + R.i(5) : 2 + R.i(2), s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] * m + c); const x = s[4] * m + c; return { s, x, w: [x - c, x + c, s[4] + (s[4] - s[3]) * m, x + 1], e: `앞의 수에 ${m}을 곱하고 ${c > 0 ? c + '을(를) 더한' : (-c) + '을(를) 뺀'} 값이 다음 수입니다.` }; } const a = 1 + R.i(4), s = [a]; for (let i = 2; i <= 5; i++) s.push(s[i - 2] * 2 + i); const x = s[4] * 2 + 6; return { s, x, w: [x - 1, s[4] * 2 + 5, x + 1, s[4] * 2], e: 'n번째 수 = (앞의 수 × 2) + n 입니다.' }; }],
    [2.0, 1.7, R => { const g0 = 1 + R.i(3), a0 = 30 + R.i(20), st = 3 + R.i(4), s = []; for (let i = 0; i < 8; i++) s.push(i % 2 === 0 ? g0 * 2 ** (i / 2) : a0 - ((i - 1) / 2) * st); const x = g0 * 16; return { s, x, w: [x - st, s[6] + st, s[7] - st, x / 2 + x / 4], e: `홀수 번째 수는 2배씩, 짝수 번째 수는 ${st}씩 작아집니다. 다음은 홀수 번째입니다.` }; }],
    [2.4, 1.6, R => { const s = [R.i(3), 1 + R.i(2), 1 + R.i(3)]; while (s.length < 7) s.push(s[s.length - 1] + s[s.length - 2] + s[s.length - 3]); const n = s.length, x = s[n - 1] + s[n - 2] + s[n - 3]; return { s, x, w: [s[n - 1] + s[n - 2], x - 1, x + 1, s[n - 1] * 2], e: '앞의 세 수를 더한 값이 다음 수입니다.' }; }],
    [2.8, 1.5, R => { let d1 = 1 + R.i(3), d2 = 1 + R.i(3); const a = 1 + R.i(9), s = [a, a + d1, a + d1 + d2]; while (s.length < 7) { const d = d1 + d2; d1 = d2; d2 = d; s.push(s[s.length - 1] + d); } const x = s[6] + d1 + d2; return { s, x, w: [s[6] + d2, s[6] + s[5], x - 1, x + 2], e: `이웃한 수의 차이(${s.slice(1).map((v, i) => v - s[i]).join(', ')})가 앞의 두 차이를 더해 만들어집니다.` }; }]
  ];
  function genSeries(lvl, R) {
    const g = SER[lvl][2](R), x = g.x;
    if (g.s.some(v => v < 0) || x <= 0 || x > 5000) throw new Error('range');
    if (predictions(g.s).some(p => p !== x)) throw new Error('ambiguous');
    const step = Math.max(1, Math.abs(g.s[g.s.length - 1] - g.s[g.s.length - 2]));
    const pool = [...new Set([...g.w, x - 1, x + 1, x - 2, x + 2, x - step, x + step, x - 10, x + 10, x + 3, x - 3].map(Math.round))].filter(v => v > 0 && v !== x && !g.s.includes(v) || (v > 0 && v !== x && g.w.includes(v)));
    const lo = R.shuf(pool.filter(v => v < x)), hi = R.shuf(pool.filter(v => v > x)), pri = v => g.w.includes(v) ? 0 : 1;
    lo.sort((a, b) => pri(a) - pri(b)); hi.sort((a, b) => pri(a) - pri(b));
    let p = R.i(5); p = Math.min(p, lo.length); if (4 - p > hi.length) p = 4 - hi.length; if (p < 0 || p > lo.length) throw new Error('pool');
    const vals = [...lo.slice(0, p), x, ...hi.slice(0, 4 - p)].sort((a, b) => a - b);
    return { q: '규칙을 찾아 ? 자리에 들어갈 수를 고르세요.', fig: `<div class="seq">${g.s.map(v => `<span>${v}</span>`).join('')}<span class="qn">?</span></div>`, opts: vals.map(String), ansVal: String(x), kind: 'num', exp: `${g.e} 따라서 답은 ${x}입니다.`, sorted: true };
  }

  /* ---------- 3. 관계 유추 (문항 은행) ---------- */
  const AN = [
    ['뜨겁다', '차갑다', '무겁다', '가볍다', ['단단하다', '크다', '느리다', '무게'], -1.9, '서로 반대말입니다.'],
    ['의사', '병원', '교사', '학교', ['학생', '칠판', '수업', '교과서'], -1.8, '사람과 그 사람이 일하는 곳의 관계입니다.'],
    ['소금', '짜다', '설탕', '달다', ['하얗다', '녹다', '맵다', '사탕'], -1.6, '물질과 그 맛의 관계입니다.'],
    ['씨앗', '나무', '알', '새', ['둥지', '껍질', '부화', '노른자'], -1.5, '처음 모습과 자라난 모습의 관계입니다.'],
    ['겨울', '여름', '밤', '낮', ['저녁', '새벽', '달', '잠'], -1.3, '서로 반대되는 때입니다.'],
    ['펜', '쓰다', '칼', '자르다', ['날카롭다', '부엌', '칼날', '요리'], -1.2, '도구와 그 도구로 하는 일의 관계입니다.'],
    ['운전사', '자동차', '조종사', '비행기', ['공항', '하늘', '승무원', '날개'], -1.2, '사람과 그 사람이 모는 탈것의 관계입니다.'],
    ['시간', '시계', '온도', '온도계', ['날씨', '계절', '열', '섭씨'], -1.1, '재는 양과 그것을 재는 도구의 관계입니다.'],
    ['귤', '과일', '배추', '채소', ['김치', '무', '밭', '초록'], -1.1, '어떤 것과 그것이 속한 종류의 관계입니다.'],
    ['넓다', '좁다', '깊다', '얕다', ['높다', '길다', '물', '바다'], -1.0, '서로 반대말입니다.'],
    ['책', '도서관', '그림', '미술관', ['화가', '물감', '액자', '전시'], -1.0, '물건과 그것을 모아 두는 곳의 관계입니다.'],
    ['화가', '붓', '목수', '망치', ['나무', '집', '의자', '톱밥'], -0.9, '사람과 그 사람이 쓰는 도구의 관계입니다.'],
    ['애벌레', '나비', '올챙이', '개구리', ['연못', '알', '물고기', '꼬리'], -0.8, '어린 모습과 다 자란 모습의 관계입니다.'],
    ['탄생', '사망', '일출', '일몰', ['정오', '새벽', '태양', '노을'], -0.7, '시작과 끝의 관계입니다.'],
    ['3', '9', '4', '16', ['8', '12', '20', '64'], -0.6, '앞의 수를 제곱한 값입니다.'],
    ['작가', '소설', '작곡가', '교향곡', ['지휘자', '피아노', '음악회', '가수'], -0.5, '만드는 사람과 그 작품의 관계입니다.'],
    ['나무', '종이', '우유', '치즈', ['소', '컵', '흰색', '목장'], -0.4, '재료와 그것으로 만든 것의 관계입니다.'],
    ['가뭄', '비', '굶주림', '음식', ['배고픔', '식당', '농사', '갈증'], -0.3, '부족한 상태와 그것을 해결하는 것의 관계입니다.'],
    ['확대', '축소', '낙관', '비관', ['긍정', '희망', '관찰', '절망'], -0.2, '서로 반대말입니다.'],
    ['문장', '단어', '단어', '글자', ['뜻', '문단', '책', '소리'], 0.0, '전체와 그것을 이루는 부분의 관계입니다.'],
    ['시작', '끝', '원인', '결과', ['이유', '과정', '근거', '동기'], 0.2, '서로 짝을 이루는 반대 개념입니다. 이유·근거·동기는 원인과 비슷한 말입니다.'],
    ['정사각형', '정육면체', '원', '구', ['원기둥', '원뿔', '반지름', '타원'], 0.3, '평면 도형과 그것을 입체로 늘린 도형의 관계입니다. 모든 방향으로 같은 것이 정육면체와 구입니다.'],
    ['증가', '감소', '수입', '지출', ['소득', '저축', '이익', '세금'], 0.3, '서로 반대말입니다. 소득은 수입과 비슷한 말입니다.'],
    ['북', '동', '위', '오른쪽', ['아래', '왼쪽', '앞', '남'], 0.4, '시계 방향으로 90° 돌린 방향입니다.'],
    ['연필심', '흑연', '유리', '모래', ['창문', '투명', '깨지다', '거울'], 0.5, '물건과 그 원료의 관계입니다.'],
    ['우연', '필연', '거짓', '진실', ['사실', '정직', '소문', '비밀'], 0.6, '서로 반대 개념입니다.'],
    ['겸손', '오만', '관대', '인색', ['너그러움', '친절', '겸허', '용서'], 0.7, '서로 반대말입니다. 너그러움은 관대와 비슷한 말입니다.'],
    ['낭비', '절약', '방심', '경계', ['실수', '무시', '안심', '태만'], 0.8, '서로 반대말입니다.'],
    ['은유', '비유', '참새', '새', ['날다', '비둘기', '둥지', '작다'], 0.9, '하위 개념과 그것을 포함하는 상위 개념의 관계입니다. 은유는 비유의 한 종류입니다.'],
    ['단조롭다', '다채롭다', '희박하다', '조밀하다', ['희미하다', '부족하다', '엷다', '드물다'], 1.0, '서로 반대말입니다. 희박하다(드문드문하다)의 반대는 조밀하다(빽빽하다)입니다.']
  ];
  function genAnalogy(lvl, R) {
    const [a, b, c, d, ds, , e] = AN[lvl];
    return { q: '관계가 같도록 빈칸에 알맞은 말을 고르세요.', fig: `<p class="an">${a} : ${b} = ${c} : ( ? )</p>`, opts: [d, ...ds], kind: 'txt', exp: `${a}–${b}: ${e} ${c}–${d}도 같은 관계입니다.` };
  }

  /* ---------- 4. 논리 추론 ---------- */
  const NAMES = ['민수', '지훈', '현우', '태호', '서연', '지아', '도윤', '하준', '수아', '예린', '준서', '유나', '시우', '나연'];
  const ORDN = ['가장', '두 번째로', '세 번째로', '네 번째로', '다섯 번째로', '여섯 번째로'];
  const FR = [
    { gt: (a, b) => `${jo(a, '은', '는')} ${b}보다 키가 크다.`, lt: (a, b) => `${jo(a, '은', '는')} ${b}보다 키가 작다.`, q: k => `키가 ${ORDN[k]} 큰 사람은?`, ql: '키가 가장 작은 사람은?', w: '키가 큰 순서' },
    { gt: (a, b) => `${jo(a, '은', '는')} ${b}보다 먼저 도착했다.`, lt: (a, b) => `${jo(a, '은', '는')} ${b}보다 늦게 도착했다.`, q: k => `${ORDN[k]} 도착한 사람은?`.replace('가장 도착', '가장 먼저 도착'), ql: '가장 늦게 도착한 사람은?', w: '도착한 순서' },
    { gt: (a, b) => `${a}의 점수는 ${b}보다 높다.`, lt: (a, b) => `${a}의 점수는 ${b}보다 낮다.`, q: k => `점수가 ${ORDN[k]} 높은 사람은?`, ql: '점수가 가장 낮은 사람은?', w: '점수가 높은 순서' }
  ];
  function perms(n) { const out = [], a = range(n); const go = k => { if (k === n) { out.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; go(0); return out; }
  const PERMS = {}; const getPerms = n => PERMS[n] || (PERMS[n] = perms(n));
  const ORDL = [{ n: 3, m: 'chain', ask: 'end' }, { n: 4, m: 'chain', ask: 'mid' }, { n: 5, m: 'chain', ask: 'mid' }, { n: 5, m: 'rand', det: 1 }, { n: 6, m: 'rand', det: 1 }, { n: 6, m: 'rand', det: 2 }];
  function genOrder(p, R) {
    const L = ORDL[p], n = L.n, who = R.shuf(NAMES).slice(0, n), fr = R.pick(FR); // who[i] = i번째(0=가장 위)
    const want = L.det === 2 ? R.chance(.5) : true;
    let clues, k, cons, atK, det, tries = 0;
    for (;;) {
      if (++tries > 400) throw new Error('ord');
      if (L.m === 'chain') clues = R.shuf(range(n - 1).map(i => [i, i + 1]));
      else { const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]); clues = R.shuf(pairs).slice(0, n - 1 + R.i(2)); }
      k = L.ask === 'end' ? R.pick([0, n - 1]) : L.ask === 'mid' ? 1 + R.i(n - 2) : R.i(n);
      cons = getPerms(n).filter(P => { const pos = []; P.forEach((v, i) => pos[v] = i); return clues.every(([a, b]) => pos[a] < pos[b]); });
      atK = [...new Set(cons.map(P => P[k]))]; det = atK.length === 1;
      if (L.m === 'chain') break;
      if (det !== want) continue;
      if (det && cons.length === 1) continue;
      break;
    }
    const txt = clues.map(([a, b]) => R.chance(.5) ? fr.gt(who[a], who[b]) : fr.lt(who[b], who[a]));
    const q = k === n - 1 && R.chance(.6) ? fr.ql : fr.q(k);
    const unk = '알 수 없다';
    let opts, exp;
    const ordStr = P => P.map(i => who[i]).join(' → ');
    if (det) {
      const ans = who[atK[0]], others = R.shuf(who.filter(w => w !== ans)).slice(0, n === 3 ? 2 : 3);
      opts = [ans, ...others, unk];
      exp = cons.length === 1 ? `조건을 이으면 ${fr.w}가 ${jo(ordStr(cons[0]), '으로', '로')} 하나로 정해집니다. 따라서 답은 ${ans}입니다.` : `${fr.w}가 완전히 정해지지는 않지만, 가능한 순서를 모두 따져 보면 그 자리에는 항상 ${jo(ans, '이', '가')} 옵니다. 예: ${ordStr(cons[0])} / ${ordStr(cons[cons.length - 1])}`;
    } else {
      const c1 = cons.find(P => P[k] === atK[0]), c2 = cons.find(P => P[k] === atK[1]);
      opts = [unk, ...R.shuf(who).slice(0, 4)];
      exp = `조건만으로는 순서가 하나로 정해지지 않아 답을 알 수 없습니다. 예를 들어 ${ordStr(c1)}도 가능하고 ${ordStr(c2)}도 가능해서, 그 자리에 ${jo(who[atK[0]], '과', '와')} ${who[atK[1]]} 모두 올 수 있습니다.`;
    }
    return { q, fig: `<ul class="pr">${txt.map(t => `<li>${t}</li>`).join('')}</ul>`, opts, kind: 'txt', exp, pinLast: unk, raw: { n, clues, k, who, opts } };
  }
  const TERMS = ['루미', '차보', '네코', '도라', '피소', '마루', '키베', '소토', '바니', '레무', '토파', '니코'];
  const stTxt = (s, T) => { const X = T[s.x], Y = T[s.y]; return s.t === 'A' ? `모든 ${X}는 ${Y}이다.` : s.t === 'E' ? `어떤 ${X}도 ${Y}가 아니다.` : s.t === 'I' ? `어떤 ${X}는 ${Y}이다.` : `어떤 ${X}는 ${Y}가 아니다.`; };
  function stEval(s, cfg, nt) {
    const R = (1 << nt);
    for (let r = 1; r < R; r++) {
      if (!(cfg >> (r - 1) & 1)) continue;
      const hx = r >> s.x & 1, hy = r >> s.y & 1;
      if (s.t === 'A' && hx && !hy) return false;
      if (s.t === 'E' && hx && hy) return false;
      if (s.t === 'I' && hx && hy) return true;
      if (s.t === 'O' && hx && !hy) return true;
    }
    return s.t === 'A' || s.t === 'E';
  }
  function sylModels(prem, nt) {
    const R = 1 << nt, NC = 1 << (R - 1), out = [];
    for (let cfg = 1; cfg < NC; cfg++) {
      let ok = true;
      for (let t = 0; t < nt && ok; t++) { let any = false; for (let r = 1; r < R; r++) if ((cfg >> (r - 1) & 1) && (r >> t & 1)) { any = true; break; } ok = any; }
      if (ok && prem.every(p => stEval(p, cfg, nt))) out.push(cfg);
    }
    return out;
  }
  const SYLC = {};
  function sylCache(nt) {
    if (SYLC[nt]) return SYLC[nt];
    const R = 1 << nt, NC = 1 << (R - 1), ne = new Uint8Array(NC);
    for (let cfg = 1; cfg < NC; cfg++) { let ok = true; for (let t = 0; t < nt && ok; t++) { let any = false; for (let r = 1; r < R; r++) if ((cfg >> (r - 1) & 1) && (r >> t & 1)) { any = true; break; } ok = any; } ne[cfg] = ok ? 1 : 0; }
    const ST = allStatements(nt), id = {}; ST.forEach((s, i) => id[sk(s)] = i);
    const tv = ST.map(s => { const a = new Uint8Array(NC); for (let cfg = 1; cfg < NC; cfg++) a[cfg] = stEval(s, cfg, nt) ? 1 : 0; return a; });
    return SYLC[nt] = { NC, ne, ST, id, tv };
  }
  function allStatements(nt) { const o = []; for (let x = 0; x < nt; x++) for (let y = 0; y < nt; y++) if (x !== y) for (const t of 'AEIO') o.push({ t, x, y }); return o; }
  const sk = s => s.t + s.x + s.y;
  function genSyl(p, R) {
    const nt = p === 6 ? 4 : 3, T = R.shuf(TERMS).slice(0, nt), Tp = 'AEIO';
    let prem;
    if (p === 1) prem = [{ t: 'A', x: 0, y: 1 }, { t: 'A', x: 1, y: 2 }];
    else { prem = []; for (let i = 0; i < nt - 1; i++) { const t = R.pick(Tp), fl = R.chance(.5); prem.push(fl ? { t, x: i + 1, y: i } : { t, x: i, y: i + 1 }); } }
    const Cc = sylCache(nt), tvOf = s => Cc.tv[Cc.id[sk(s)]], pv = prem.map(tvOf), models = [];
    for (let cfg = 1; cfg < Cc.NC; cfg++) if (Cc.ne[cfg] && pv.every(a => a[cfg])) models.push(cfg);
    if (!models.length) throw new Error('inconsistent');
    const ST = Cc.ST, nec = s => { const a = tvOf(s); return models.every(m => a[m]); }, pos = s => { const a = tvOf(s); return models.some(m => a[m]); };
    const premEq = s => { const a = tvOf(s); return pv.some(b => { for (let cfg = 1; cfg < Cc.NC; cfg++) if (Cc.ne[cfg] && a[cfg] !== b[cfg]) return false; return true; }); };
    const ends = s => (s.x === 0 && s.y === nt - 1) || (s.x === nt - 1 && s.y === 0);
    const necEnd = ST.filter(s => ends(s) && nec(s)), strong = necEnd.filter(s => s.t === 'A' || s.t === 'E');
    let ans = null, none = false;
    if (p === 1) ans = { t: 'A', x: 0, y: nt - 1 };
    else if (p === 2) { if (prem.every(s => s.t === 'A') || !necEnd.length) throw new Error('p2'); ans = R.pick(strong.length ? strong : necEnd); if (ans.t === 'O') throw new Error('p2o'); }
    else if (p === 3) { if (necEnd.length) throw new Error('p3'); const imm = ST.filter(s => !ends(s) && nec(s) && !prem.some(pp => sk(pp) === sk(s))); if (!imm.length) throw new Error('p3b'); ans = R.pick(imm); }
    else if (p === 4) { if (!necEnd.length || strong.length || !necEnd.some(s => s.t === 'O')) throw new Error('p4'); ans = R.pick(necEnd.filter(s => s.t === 'O')); }
    else if (p === 5) { if (ST.some(s => nec(s) && !premEq(s))) throw new Error('p5'); none = true; }
    else { if (!necEnd.length) throw new Error('p6'); ans = R.pick(strong.length ? strong : necEnd); }
    const bad = ST.filter(s => !nec(s) && !premEq(s));
    const tempt = R.shuf(bad.filter(s => ends(s))).sort((a, b) => (pos(b) - pos(a)));
    const ds = [...tempt, ...R.shuf(bad.filter(s => !ends(s)))].slice(0, none ? 4 : 4);
    if (ds.length < 4) throw new Error('ds');
    const NONE = '반드시 참인 것은 없다.';
    const opts = none ? [NONE, ...ds.map(s => stTxt(s, T))] : [stTxt(ans, T), ...ds.slice(0, p === 1 ? 4 : 3).map(s => stTxt(s, T)), ...(p === 1 ? [] : [NONE])];
    const t1 = stTxt(tempt[0] || ds[0], T);
    const exp = none ? `전제를 모두 만족하면서도 보기의 각 문장이 거짓이 되는 경우가 있습니다. 예를 들어 "${t1}"는 그럴듯해 보이지만 전제만으로는 보장되지 않습니다. 따라서 반드시 참인 문장은 없습니다.`
      : p === 1 ? `모든 ${jo(T[0], '이', '가')} ${T[1]} 안에 있고, 모든 ${jo(T[1], '이', '가')} ${T[2]} 안에 있으므로, ${T[0]}는 모두 ${T[2]} 안에 들어갑니다.`
        : `전제가 참인 경우를 모두 따져 보면 "${stTxt(ans, T)}"는 항상 참입니다. 반면 "${t1}"는 전제를 만족하면서도 거짓인 경우가 있어 반드시 참은 아닙니다.`;
    return { q: '전제가 모두 참일 때, 반드시 참인 것은?', fig: `<ul class="pr">${prem.map(s => `<li>${stTxt(s, T)}</li>`).join('')}</ul><p class="cap">모든 낱말은 실제로 하나 이상 존재한다고 봅니다.</p>`, opts, kind: 'txt', exp, pinLast: none ? null : NONE, raw: { nt, prem, ans, none, ds: ds.slice(0, none ? 4 : p === 1 ? 4 : 3) } };
  }
  const TTL = ['A', 'B', 'C'];
  function ttTxt(s) {
    const nm = x => x === s.s ? '나' : TTL[x];
    if (s.k === 'is') return `${TTL[s.x]}는 ${s.v ? '진실족' : '거짓족'}이다.`;
    if (s.k === 'same') return `${nm(s.x)}와 ${nm(s.y)}는 같은 족이다.`.replace('나와 나', '나');
    if (s.k === 'diff') return `${nm(s.x)}와 ${nm(s.y)}는 다른 족이다.`;
    if (s.k === 'cnt') return `우리 중 거짓족은 정확히 ${s.m}명이다.`;
    return `${nm(s.x)}와 ${nm(s.y)} 중 적어도 한 명은 거짓족이다.`;
  }
  function ttEval(s, A) {
    if (s.k === 'is') return A[s.x] === s.v;
    if (s.k === 'same') return A[s.x] === A[s.y];
    if (s.k === 'diff') return A[s.x] !== A[s.y];
    if (s.k === 'cnt') return A.filter(v => !v).length === s.m;
    return !A[s.x] || !A[s.y];
  }
  function genTT(p, R) {
    const n = p === 1 ? 2 : 3, kinds = p === 3 ? ['is', 'same', 'diff', 'cnt', 'least'] : ['is', 'same', 'diff'];
    const st = range(n).map(s => {
      const k = R.pick(kinds), o = range(n).filter(x => x !== s);
      if (k === 'is') return { k, s, x: R.pick(o), v: R.chance(.5) };
      if (k === 'cnt') return { k, s, m: R.i(n + 1) };
      const pair = R.chance(.5) ? [s, R.pick(o)] : R.shuf(o).slice(0, 2);
      if (pair.length < 2) return { k: 'is', s, x: o[0], v: R.chance(.5) };
      return { k, s, x: pair[0], y: pair[1] };
    });
    if (p === 3 && !st.some(s => s.k === 'cnt' || s.k === 'least')) throw new Error('need');
    const asg = range(1 << n).map(m => range(n).map(i => !!(m >> i & 1)));
    const ok = A => st.every(s => ttEval(s, A) === A[s.s]);
    const sol = asg.filter(ok);
    if (sol.length !== 1) throw new Error('uniq');
    const S = sol[0], str = A => A.map((v, i) => `${TTL[i]} ${v ? '진실' : '거짓'}`).join(', ');
    const viol = A => st.filter(s => ttEval(s, A) !== A[s.s]).length;
    const alts = R.shuf(asg.filter(A => !ok(A))).sort((a, b) => viol(a) - viol(b)).slice(0, n === 2 ? 3 : 3);
    const alt = alts[0], bad = st.find(s => ttEval(s, alt) !== alt[s.s]), v = ttEval(bad, alt);
    const exp = `가능한 ${1 << n}가지 경우를 모두 따져 보면, 모든 말과 모순이 없는 경우는 "${str(S)}" 하나뿐입니다. 예를 들어 "${str(alt)}"라면 ${TTL[bad.s]}의 말("${ttTxt(bad)}")이 ${v ? '참' : '거짓'}이 되는데, ${TTL[bad.s]}는 ${alt[bad.s] ? '진실족이라 거짓말을 할 수 없습니다' : '거짓족이라 참말을 할 수 없습니다'}.`;
    return { q: `${n === 2 ? '두' : '세'} 사람은 각각 어느 족일까요?`, fig: `<ul class="pr"><li>진실족은 항상 참말만, 거짓족은 항상 거짓말만 한다.</li>${st.map(s => `<li>${TTL[s.s]}: "${ttTxt(s)}"</li>`).join('')}</ul>`, opts: [str(S), ...alts.map(str), '알 수 없다'], kind: 'txt', exp, pinLast: '알 수 없다', raw: { n, st, alts } };
  }

  /* ---------- 5. 공간: 도형 회전 ---------- */
  const MUL = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  const OPM = { R90: [[0, -1], [1, 0]], L90: [[0, 1], [-1, 0]], R180: [[-1, 0], [0, -1]], FH: [[-1, 0], [0, 1]], FV: [[1, 0], [0, -1]], I: [[1, 0], [0, 1]] };
  const DIH = [OPM.I, OPM.R90, OPM.R180, OPM.L90, OPM.FH, MUL(OPM.R90, OPM.FH), MUL(OPM.R180, OPM.FH), MUL(OPM.L90, OPM.FH)];
  const mk = M => M.flat().join(',');
  function polyo(R, n) {
    for (let t = 0; t < 2000; t++) {
      const c = [[0, 0]], has = (x, y) => c.some(p => p[0] === x && p[1] === y);
      while (c.length < n) { const [x, y] = R.pick(c), [dx, dy] = R.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (!has(x + dx, y + dy)) c.push([x + dx, y + dy]); }
      const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])), cells = c.map(([x, y]) => [x - mx, y - my]);
      const w = Math.max(...cells.map(p => p[0])) + 1, h = Math.max(...cells.map(p => p[1])) + 1;
      if (w > 4 || h > 4 || w < 2 || h < 2) continue;
      const imgs = DIH.map(M => normKey(cells, M));
      if (new Set(imgs).size === 8) return cells;
    }
    throw new Error('poly');
  }
  function normKey(cells, M) { const p = cells.map(([x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y]); const mx = Math.min(...p.map(q => q[0])), my = Math.min(...p.map(q => q[1])); return p.map(([x, y]) => (x - mx) + ':' + (y - my)).sort().join(' '); }
  function pomi(cells, tf) {
    const w = Math.max(...cells.map(p => p[0])) + 1, h = Math.max(...cells.map(p => p[1])) + 1, z = 15;
    return `<g transform="translate(50 50) ${tf}">${cells.map(([x, y]) => `<rect class="pc" x="${f1((x - w / 2) * z)}" y="${f1((y - h / 2) * z)}" width="${z}" height="${z}"/>`).join('')}</g>`;
  }
  const tfM = M => `matrix(${M[0][0]} ${M[1][0]} ${M[0][1]} ${M[1][1]} 0 0)`;
  const tfA = (a, m) => `rotate(${a}) scale(${m} 1)`;
  const origFig = cells => `<svg class="sfig" viewBox="0 0 100 100" role="img" aria-label="원래 도형"><rect class="fr" x="2" y="2" width="96" height="96" rx="6"/>${pomi(cells, '')}</svg><span class="cap">원래 도형</span>`;
  function dihOpts(R, cells, ans, pri) {
    const seen = new Set([mk(ans)]), list = [ans];
    for (const M of [...pri, ...R.shuf(DIH)]) { if (!seen.has(mk(M))) { seen.add(mk(M)); list.push(M); } if (list.length === 5) break; }
    dihOpts.last = { cells, list };
    return list.map(M => C100(pomi(cells, tfM(M))));
  }
  const ROT = [
    [-1.6, 1.4, R => { const cells = polyo(R, 5), cw = R.chance(.5), A = cw ? OPM.R90 : OPM.L90; return { q: `위 도형을 ${cw ? '시계' : '반시계'} 방향으로 90° 돌린 모양은?`, fig: origFig(cells), opts: dihOpts(R, cells, A, [cw ? OPM.L90 : OPM.R90, OPM.FH, MUL(A, OPM.FH)]), kind: 'fig5', exp: `${cw ? '시계' : '반시계'} 방향 90° 회전은 위쪽이 ${cw ? '오른쪽' : '왼쪽'}으로 가는 회전입니다. 뒤집힌(거울상) 보기는 돌리기만 해서는 만들 수 없습니다.` }; }],
    [-0.9, 1.5, R => { const cells = polyo(R, 6), t = R.pick(['R180', 'L90']), A = OPM[t]; return { q: t === 'R180' ? '위 도형을 180° 돌린 모양은?' : '위 도형을 시계 방향으로 270° 돌린 모양은?', fig: origFig(cells), opts: dihOpts(R, cells, A, [t === 'R180' ? OPM.FV : OPM.R90, OPM.FH, MUL(A, OPM.FH)]), kind: 'fig5', exp: t === 'R180' ? '180° 회전은 위아래와 좌우가 함께 바뀌는 것으로, 상하 뒤집기나 좌우 뒤집기와는 다릅니다.' : '시계 방향 270°는 반시계 방향 90°와 같습니다.' }; }],
    [-0.2, 1.5, R => { const cells = polyo(R, 6), ang = R.shuf([30, 75, 120, 165, 210, 255, 300, 345]).slice(0, 5); return { q: '보기 중 위 도형을 돌리기만 해서는 만들 수 없는 것은?', fig: origFig(cells), opts: ang.map((a, i) => C100(pomi(cells, tfA(a, i === 0 ? -1 : 1)))), kind: 'fig5', exp: '나머지는 모두 원래 도형을 여러 각도로 돌린 것이고, 이 보기만 뒤집힌 거울상이라 회전만으로는 만들 수 없습니다.' }; }],
    [0.5, 1.6, R => { const cells = polyo(R, 7), ang = R.shuf([20, 65, 110, 155, 200, 245, 290, 335]).slice(0, 5); return { q: '보기 중 위 도형을 돌리기만 한 것(뒤집지 않은 것)은?', fig: origFig(cells), opts: ang.map((a, i) => C100(pomi(cells, tfA(a, i === 0 ? 1 : -1)))), kind: 'fig5', exp: '나머지 넷은 모두 거울상(뒤집힌 모양)을 돌린 것입니다. 튀어나온 칸이 어느 쪽으로 꺾이는지를 원래 도형과 비교하면 구별됩니다.' }; }],
    [1.0, 1.6, R => { const cells = polyo(R, 7), f = R.pick(['FH', 'FV']), r = R.pick(['R90', 'L90']), A = MUL(OPM[r], OPM[f]); return { q: `위 도형을 ${f === 'FH' ? '좌우' : '상하'}로 뒤집은 다음, ${r === 'R90' ? '시계' : '반시계'} 방향으로 90° 돌린 모양은?`, fig: origFig(cells), opts: dihOpts(R, cells, A, [MUL(OPM[f], OPM[r]), OPM[r], OPM[f]]), kind: 'fig5', exp: '먼저 뒤집고 나서 돌려야 합니다. 순서를 바꾸면(돌린 뒤 뒤집기) 결과가 달라집니다.' }; }],
    [1.5, 1.6, R => { const cells = polyo(R, 8), f = R.pick(['FH', 'FV']), r = R.pick(['R90', 'L90']), A = MUL(OPM[f], OPM[r]); return { q: `위 도형을 ${r === 'R90' ? '시계' : '반시계'} 방향으로 90° 돌린 다음, ${f === 'FH' ? '좌우' : '상하'}로 뒤집은 모양은?`, fig: origFig(cells), opts: dihOpts(R, cells, A, [MUL(OPM[r], OPM[f]), OPM[r], MUL(OPM.R180, A)]), kind: 'fig5', exp: '먼저 돌리고 나서 뒤집어야 합니다. 뒤집은 뒤 돌린 모양(순서를 바꾼 것)과 헷갈리기 쉽습니다.' }; }],
    [1.9, 1.5, R => countRot(R, 7, 6)],
    [2.3, 1.4, R => countRot(R, 8, 8)]
  ];
  function countRot(R, n, m) {
    const cells = polyo(R, n), k = m === 6 ? 1 + R.i(5) : 2 + R.i(5), flags = R.shuf(range(m).map(i => i < k)), ang = flags.map(() => R.i(36) * 10);
    const grid = `<svg class="cfig" viewBox="0 0 ${m / 2 * 100} 200" role="img" aria-label="돌리거나 뒤집은 도형 ${m}개">${flags.map((s, i) => `<g transform="translate(${(i % (m / 2)) * 100} ${Math.floor(i / (m / 2)) * 100})"><rect class="fr" x="4" y="4" width="92" height="92" rx="6"/>${pomi(cells, tfA(ang[i], s ? 1 : -1))}</g>`).join('')}</svg>`;
    const lo = k - R.pick(range(5).filter(p => k - p >= 0 && k - p + 4 <= m)), opts = range(5).map(i => String(lo + i));
    return { q: `아래 ${m}개 중 위 도형을 돌리기만 한 것(뒤집지 않은 것)은 모두 몇 개인가요?`, fig: origFig(cells) + grid, opts, ansVal: String(k), kind: 'num', sorted: true, exp: `${m}개 중 ${k}개는 원래 도형을 돌린 것이고, 나머지 ${m - k}개는 뒤집힌 거울상을 돌린 것입니다.` };
  }

  /* ---------- 6. 공간: 종이 접기 + 전개도 ---------- */
  function genFold(nf, np, R) {
    let reg = { x0: 0, x1: 8, y0: 0, y1: 8 }; const steps = [];
    const a1 = R.pick(['v', 'h']), axes = [a1, a1 === 'v' ? 'h' : 'v', a1].slice(0, nf);
    for (const ax of axes) {
      const mid = ax === 'v' ? (reg.x0 + reg.x1) / 2 : (reg.y0 + reg.y1) / 2, keepLow = R.chance(.5);
      steps.push({ ax, mid, keepLow, reg: { ...reg } });
      reg = ax === 'v' ? (keepLow ? { ...reg, x1: mid } : { ...reg, x0: mid }) : (keepLow ? { ...reg, y1: mid } : { ...reg, y0: mid });
    }
    const inR = []; for (let y = reg.y0; y < reg.y1; y++) for (let x = reg.x0; x < reg.x1; x++) inR.push([x, y]);
    const punch = R.shuf(inR).slice(0, np);
    const refl = (H, s) => H.concat(H.map(([x, y]) => s.ax === 'v' ? [2 * s.mid - 1 - x, y] : [x, 2 * s.mid - 1 - y]));
    const trans = (H, s) => { const w = s.ax === 'v' ? (s.reg.x1 - s.reg.x0) / 2 : (s.reg.y1 - s.reg.y0) / 2, d = s.keepLow ? w : -w; return H.concat(H.map(([x, y]) => s.ax === 'v' ? [x + d, y] : [x, y + d])); };
    const wrongAx = (H, s) => { const c = s.ax === 'v' ? { ax: 'h', mid: 4 } : { ax: 'v', mid: 4 }; return refl(H, c); };
    const unfold = (f, skip) => { let H = punch.map(p => p.slice()); for (let i = steps.length - 1; i >= 0; i--) { if (i === skip) continue; H = (f[i] || refl)(H, steps[i]); } return H; };
    const key = H => [...new Set(H.map(p => p.join(':')))].sort().join(' ');
    const ans = unfold({}), K = key(ans), cand = [];
    cand.push(unfold({}, 0));
    for (let i = 0; i < steps.length; i++) cand.push(unfold({ [i]: trans }));
    for (let i = 0; i < steps.length; i++) cand.push(unfold({ [i]: wrongAx }));
    cand.push(ans.map(([x, y]) => [7 - y, x]));
    const mv = ans.map(p => p.slice()), j = R.i(mv.length); mv[j] = [Math.min(7, mv[j][0] + 1), mv[j][1]]; cand.push(mv);
    cand.push(ans.map(([x, y]) => [x, 7 - y]), ans.map(([x, y]) => [7 - x, y]));
    const seen = new Set([K]), ds = [];
    for (const H of cand) { if (H.some(([x, y]) => x < 0 || x > 7 || y < 0 || y > 7)) continue; const k = key(H); if (!seen.has(k)) { seen.add(k); ds.push(H); } if (ds.length === 4) break; }
    if (ds.length < 4) throw new Error('fold');
    const paper = H => `<rect class="pp" x="10" y="10" width="80" height="80"/><line class="cr" x1="50" y1="10" x2="50" y2="90"/><line class="cr" x1="10" y1="50" x2="90" y2="50"/>` + [...new Set(H.map(p => p.join(':')))].map(s => s.split(':').map(Number)).map(([x, y]) => `<circle class="ff" cx="${15 + x * 10}" cy="${15 + y * 10}" r="3.6"/>`).join('');
    // 그림: 단계별 패널
    const P = 64, gap = 78, u = 8, W = gap * (nf + 1);
    const head = (cx, cy, x, y) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bx = x - ux * 7, by = y - uy * 7; return `<polygon class="ah" points="${f1(x)},${f1(y)} ${f1(bx - uy * 4)},${f1(by + ux * 4)} ${f1(bx + uy * 4)},${f1(by - ux * 4)}"/>`; };
    let fig = `<svg class="pf3" viewBox="0 0 ${W} 100" style="width:min(100%,${Math.round(W * 1.55)}px)" role="img" aria-label="종이를 ${nf}번 접고 구멍을 뚫는 순서">`;
    steps.forEach((s, i) => {
      const ox = 7 + i * gap, oy = 6, r = s.reg, X = v => ox + v * u, Y = v => oy + v * u;
      fig += `<rect class="gh" x="${ox}" y="${oy}" width="${P}" height="${P}"/><rect class="pp" x="${X(r.x0)}" y="${Y(r.y0)}" width="${(r.x1 - r.x0) * u}" height="${(r.y1 - r.y0) * u}"/>`;
      if (s.ax === 'v') {
        const fx = X(s.mid), from = s.keepLow ? X((s.mid + r.x1) / 2) : X((r.x0 + s.mid) / 2), to = s.keepLow ? X((r.x0 + s.mid) / 2) : X((s.mid + r.x1) / 2), yy = Y((r.y0 + r.y1) / 2);
        fig += `<line class="cr2" x1="${fx}" y1="${Y(r.y0)}" x2="${fx}" y2="${Y(r.y1)}"/><path class="ar" d="M${from} ${yy} Q${fx} ${yy - 22} ${to} ${yy}"/>${head(fx, yy - 22, to, yy)}`;
      } else {
        const fy = Y(s.mid), from = s.keepLow ? Y((s.mid + r.y1) / 2) : Y((r.y0 + s.mid) / 2), to = s.keepLow ? Y((r.y0 + s.mid) / 2) : Y((s.mid + r.y1) / 2), xx = X((r.x0 + r.x1) / 2);
        fig += `<line class="cr2" x1="${X(r.x0)}" y1="${fy}" x2="${X(r.x1)}" y2="${fy}"/><path class="ar" d="M${xx} ${from} Q${xx + 22} ${fy} ${xx} ${to}"/>${head(xx + 22, fy, xx, to)}`;
      }
      fig += `<text class="ft" x="${ox + P / 2}" y="94" text-anchor="middle">접기 ${i + 1}</text>`;
    });
    { const ox = 7 + nf * gap, oy = 6, X = v => ox + v * u, Y = v => oy + v * u; fig += `<rect class="gh" x="${ox}" y="${oy}" width="${P}" height="${P}"/><rect class="pp" x="${X(reg.x0)}" y="${Y(reg.y0)}" width="${(reg.x1 - reg.x0) * u}" height="${(reg.y1 - reg.y0) * u}"/>${punch.map(([x, y]) => `<circle class="ff" cx="${X(x + .5)}" cy="${Y(y + .5)}" r="3"/>`).join('')}<text class="ft" x="${ox + P / 2}" y="94" text-anchor="middle">구멍 뚫기</text>`; }
    fig += '</svg>';
    return { q: `정사각형 종이를 그림처럼 ${nf}번 접고 구멍을 뚫었습니다. 다시 펼치면 어떤 모양일까요?`, fig, opts: [ans, ...ds].map(H => C100(paper(H))), kind: 'fig5', exp: `펼칠 때마다 구멍이 접는 선을 기준으로 대칭 복사됩니다. 구멍 ${np}개 × ${2 ** nf} = ${np * 2 ** nf}개이고, 접는 선 가까이 뚫린 구멍은 펼친 뒤에도 그 접는 선 가까이에 짝을 이룹니다.` };
  }
  function foldNet(cells) {
    const key = c => c.join(','), map = new Map(cells.map((c, i) => [key(c), i])), st = new Array(cells.length);
    st[0] = { n: [0, 0, -1], e: [1, 0, 0], s: [0, 1, 0] }; const neg = v => v.map(x => -x || 0), q = [0];
    while (q.length) {
      const i = q.shift(), [x, y] = cells[i], f = st[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = map.get(key([x + dx, y + dy])); if (j === undefined || st[j]) continue;
        st[j] = dx === 1 ? { n: f.e, e: neg(f.n), s: f.s } : dx === -1 ? { n: neg(f.e), e: f.n, s: f.s } : dy === 1 ? { n: f.s, s: neg(f.n), e: f.e } : { n: neg(f.s), s: f.n, e: f.e };
        q.push(j);
      }
    }
    return st.map(s => s.n);
  }
  function randNet(R) {
    for (let t = 0; t < 5000; t++) {
      const c = [[0, 0]], has = (x, y) => c.some(p => p[0] === x && p[1] === y);
      while (c.length < 6) { const [x, y] = R.pick(c), [dx, dy] = R.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (!has(x + dx, y + dy)) c.push([x + dx, y + dy]); }
      const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])), cells = R.shuf(c.map(([x, y]) => [x - mx, y - my]));
      const N = foldNet(cells); if (new Set(N.map(v => v.join())).size === 6) return { cells, N };
    }
    throw new Error('net');
  }
  const ICONS = ['circle', 'square', 'triangle', 'diamond', 'star', 'hexagon', 'cross', 'pentagon'];
  function genNet(p, R) {
    const { cells, N } = randNet(R), sy = R.shuf(ICONS).slice(0, 6), opp = (i, j) => N[i].every((v, k) => v === -N[j][k]);
    const oppOf = i => range(6).find(j => opp(i, j));
    const inline = (i, j) => { const [a, b] = [cells[i], cells[j]]; if (a[1] === b[1] && Math.abs(a[0] - b[0]) === 2) return cells.some(c => c[1] === a[1] && c[0] === (a[0] + b[0]) / 2); if (a[0] === b[0] && Math.abs(a[1] - b[1]) === 2) return cells.some(c => c[0] === a[0] && c[1] === (a[1] + b[1]) / 2); return false; };
    const z = 30, pd = 6, w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, W = w * z + 2 * pd, H = h * z + 2 * pd;
    const fig = `<svg class="net" viewBox="0 0 ${W} ${H}" style="width:min(100%,${Math.round(W * 1.8)}px)" role="img" aria-label="정육면체 전개도">${cells.map(([x, y], i) => `<rect class="nt" x="${pd + x * z}" y="${pd + y * z}" width="${z}" height="${z}"/>` + shp(sy[i], pd + x * z + z / 2, pd + y * z + z / 2, 8, 'f')).join('')}</svg>`;
    const pairs = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) pairs.push([i, j]);
    const oppPairs = pairs.filter(([i, j]) => opp(i, j)), adj = pairs.filter(([i, j]) => !opp(i, j));
    const exp0 = `접으면 서로 마주 보는 면은 ${oppPairs.map(([i, j]) => `${KN[sy[i]]}–${KN[sy[j]]}`).join(', ')}입니다. 한 줄로 이어진 세 면에서는 양 끝 면이 마주 봅니다.`;
    const icon = s => `<svg viewBox="0 0 40 40" aria-hidden="true">${shp(s, 20, 20, 11, 'f')}</svg>`;
    const pairSvg = ss => `<svg viewBox="0 0 ${ss.length * 50} 40" aria-hidden="true">${ss.map((s, i) => shp(s, 22 + i * 50, 20, 11, 'f') + (i ? `<line class="sg" x1="${i * 50 - 6}" y1="20" x2="${i * 50 + 6}" y2="20" style="stroke-width:3"/>` : '')).join('')}</svg>`;
    if (p === 1 || p === 2) {
      const X = R.shuf(range(6)).find(i => inline(i, oppOf(i)) === (p === 1)); if (X === undefined) throw new Error('nx');
      const o = oppOf(X), others = R.shuf(range(6).filter(i => i !== X && i !== o)).slice(0, 4);
      return { q: `이 전개도를 접어 정육면체를 만들 때, ${KN[sy[X]]} 모양 면과 마주 보는 면은?`, fig, opts: [o, ...others].map(i => icon(sy[i])), kind: 'fig5', exp: exp0 };
    }
    if (p === 3) {
      const ans = R.pick(oppPairs), ds = R.shuf(adj).slice(0, 4);
      return { q: '이 전개도를 접어 정육면체를 만들 때, 서로 마주 보는 두 면을 바르게 짝지은 것은?', fig, opts: [ans, ...ds].map(pr => pairSvg(pr.map(i => sy[i]))), kind: 'pair', exp: exp0 };
    }
    const tri = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = j + 1; k < 6; k++) tri.push([i, j, k]);
    const good = tri.filter(t => !opp(t[0], t[1]) && !opp(t[0], t[2]) && !opp(t[1], t[2])), bad = tri.filter(t => !good.includes(t));
    return { q: '이 전개도를 접어 정육면체를 만들 때, 한 꼭짓점에서 함께 만나는 세 면은?', fig, opts: [R.pick(good), ...R.shuf(bad).slice(0, 4)].map(t => pairSvg(t.map(i => sy[i]))), kind: 'pair', exp: exp0 + ' 세 면 중 어느 두 면도 마주 보지 않아야 한 꼭짓점에서 만납니다.' };
  }

  /* ---------- 소검사 정의 ---------- */
  const ladder = (arr, c) => arr.map(([b, a, g]) => ({ b, a, c, g }));
  /* ======================================================================
     새 문항 유형 (링크 버전 4부터)
     - 저울 추론: 웩슬러 성인 지능검사 4판의 Figure Weights 형식
     - 다른 그림 찾기: 커텔 문화공평검사의 Classification, CogAT Figure Classification 형식
     - 수 관계 유추: CogAT·CAT4 Number Analogies 형식
     - 정육면체 돌리기: ICAR Three-Dimensional Rotation 형식
     - 낱말 분류: CogAT Verbal Classification 형식
     ====================================================================== */
  const PL = { circle: '원', triangle: '삼각형', square: '사각형', star: '별', diamond: '마름모', hexagon: '육각형', pentagon: '오각형' };
  const multisetKey = m => m.slice().sort().join('');
  function msets(k, maxN) { // 길이 1..maxN 인 중복조합(문자 A,B,C,D)
    const out = [], L = 'ABCD'.slice(0, k);
    const go = (start, cur) => { if (cur.length) out.push(cur.slice()); if (cur.length === maxN) return; for (let i = start; i < k; i++) { cur.push(L[i]); go(i, cur); cur.pop(); } };
    go(0, []); return out;
  }
  const wsum = (m, w) => m.reduce((s, x) => s + w[x], 0);

  /* ---------- 저울 추론 ---------- */
  // 각 수준: 무게(가장 가벼운 것이 1 이상), 균형 잡힌 저울들(왼쪽=오른쪽)
  const WT = [
    { w: { A: 2, B: 1 }, eq: [['A', 'BB']] },
    { w: { A: 3, B: 2 }, eq: [['AA', 'BBB']] },
    { w: { A: 4, B: 2, C: 1 }, eq: [['A', 'BB'], ['B', 'CC']] },
    { w: { A: 3, B: 2, C: 1 }, eq: [['A', 'BC'], ['B', 'CC']] },
    { w: { A: 5, B: 3, C: 1 }, eq: [['A', 'BCC'], ['B', 'CCC']] },
    { w: { A: 3, B: 1, C: 1 }, eq: [['AB', 'CCCC'], ['A', 'BCC']] },
    { w: { A: 6, B: 3, C: 2, D: 1 }, eq: [['A', 'BB'], ['B', 'CD'], ['C', 'DD']] },
    { w: { A: 4, B: 3, C: 2, D: 1 }, eq: [['AD', 'BC'], ['B', 'CD'], ['C', 'DD']] },
    { w: { A: 6, B: 4, C: 2, D: 1 }, eq: [['AB', 'CCCCC'], ['A', 'BC'], ['C', 'DD']] }
  ];
  const WSH = [['circle', 'f'], ['triangle', 'o'], ['square', 'g'], ['star', 'f'], ['diamond', 'o'], ['hexagon', 'g']];
  function panRow(items, cx, y, S) { const n = items.length, gap = n >= 5 ? 14 : 18, r = n >= 5 ? 7 : 8.6; return items.map((x, i) => shp(S[x][0], cx + (i - (n - 1) / 2) * gap, y + (n >= 5 ? 2 : 0), r, S[x][1])).join(''); }
  function scaleSVG(left, right, S, q) {
    const pan = cx => `<line class="sg2" x1="${cx}" y1="20" x2="${cx - 46}" y2="60"/><line class="sg2" x1="${cx}" y1="20" x2="${cx + 46}" y2="60"/><path class="tray" d="M${cx - 48} 60 Q${cx} 74 ${cx + 48} 60 Z"/>`;
    return `<svg viewBox="0 0 200 92" aria-hidden="true"><path class="stand" d="M100 24 L93 86 L107 86 Z"/><line class="sg" x1="82" y1="87" x2="118" y2="87"/><line class="beam" x1="50" y1="20" x2="150" y2="20"/><circle class="ff" cx="100" cy="20" r="3.5"/>${pan(50)}${pan(150)}${panRow(left, 50, 49, S)}${q ? '<text class="qm2" x="150" y="58" text-anchor="middle">?</text>' : panRow(right, 150, 49, S)}</svg>`;
  }
  const rowSVG = (m, S) => `<svg viewBox="0 0 ${m.length * 20 + 6} 24" aria-hidden="true">${m.map((x, i) => shp(S[x][0], 13 + i * 20, 12, 8, S[x][1])).join('')}</svg>`;
  function genWeights(lvl, R) {
    const T = WT[lvl], ks = Object.keys(T.w), k = ks.length, w = T.w;
    const sh = R.shuf(WSH.slice()).slice(0, k), S = {}; ks.forEach((x, i) => { S[x] = sh[i]; });
    const all = msets(k, 5), eqKeys = new Set(T.eq.flatMap(([l, r]) => [multisetKey([...l]), multisetKey([...r])]));
    // 물음: 왼쪽 2~3개. 답: 같은 무게의 다른 묶음
    const qs = all.filter(m => m.length >= 2 && m.length <= 3 && !eqKeys.has(multisetKey(m)) && new Set(m).size >= (lvl >= 3 ? 2 : 1));
    const Q = R.pick(qs), tq = wsum(Q, w);
    const same = all.filter(m => wsum(m, w) === tq && m.length <= 5 && multisetKey(m) !== multisetKey(Q) && !eqKeys.has(multisetKey(m)));
    let ans = R.shuf(same.filter(m => !m.some(x => Q.includes(x))));
    if (!ans.length && k <= 2) ans = R.shuf(same);
    if (!ans.length) throw new Error('noans');
    const A = ans[0], used = new Set([multisetKey(A)]), ds = [];
    // 오답: 개수만 같은 묶음, 무게가 1~2 차이 나는 묶음
    const pool = R.shuf(all.filter(m => m.length <= 5 && wsum(m, w) !== tq && Math.abs(wsum(m, w) - tq) <= Math.max(2, w[ks[k - 1]] * 2)));
    pool.sort((a, b) => (Math.abs(a.length - A.length) - Math.abs(b.length - A.length)) + (R.f() - .5));
    for (const m of pool) { const key = multisetKey(m); if (used.has(key)) continue; used.add(key); ds.push(m); if (ds.length === 4) break; }
    if (ds.length < 4) throw new Error('few');
    const eqs = R.shuf(T.eq.map(([l, r]) => R.chance(.5) ? [[...l], [...r]] : [[...r], [...l]]));
    const unit = ks.filter(x => w[x] === Math.min(...ks.map(y => w[y])))[0];
    const nm = x => PL[S[x][0]];
    const val = ks.map(x => `${nm(x)} ${w[x] / w[unit] % 1 ? f1(w[x] / w[unit]) : w[x] / w[unit]}`).join(', ');
    return {
      q: '위 저울들은 모두 수평입니다. 마지막 저울이 수평이 되려면 ? 자리에 무엇을 올려야 할까요?',
      fig: `<div class="wts">${eqs.map(([l, r]) => scaleSVG(l, r, S)).join('')}${scaleSVG(Q, [], S, true)}</div>`,
      opts: [A, ...ds].map(m => rowSVG(m, S)), kind: 'pair',
      exp: `${nm(unit)}의 무게를 1로 놓으면 ${val}입니다. 왼쪽은 ${f1(tq / w[unit])}이므로 무게가 같은 것은 ${A.map(nm).join(', ')} 묶음입니다.`
    };
  }

  /* ---------- 다른 그림 찾기 ---------- */
  const no41 = arr => { const c = {}; arr.forEach(v => { c[v] = (c[v] || 0) + 1; }); return !Object.values(c).includes(4); };
  const FCS = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'star', 'pentagon', 'cross'];
  const SIDES = { triangle: 3, square: 4, diamond: 4, pentagon: 5, hexagon: 6 };
  function arrowTo(x, y, deg) { return `<g transform="rotate(${deg} ${x} ${y})"><line class="sg" x1="${x}" y1="${y + 14}" x2="${x}" y2="${y - 8}"/><polygon class="ff" points="${x},${y - 17} ${x - 6},${y - 6} ${x + 6},${y - 6}"/></g>`; }
  const FLAG = '<path class="ff" d="M36 18 H70 V31 H49 V43 H64 V56 H49 V82 H36 Z"/>';
  const FC = [
    R => { // 모양
      const [a, b] = R.shuf(FCS.slice()).slice(0, 2), odd = R.int(0, 4), fills = R.pick([['f', 'f', 'o', 'o', 'g'], ['o', 'o', 'f', 'f', 'f'], ['g', 'g', 'o', 'o', 'o'], ['f', 'f', 'g', 'g', 'g']]), fl = R.shuf(fills.slice());
      const sz = R.shuf([16, 16, 22, 22, 28]);
      const P = range(5).map(i => ({ s: i === odd ? b : a, f: fl[i], z: sz[i] }));
      if (!no41(P.map(p => p.f)) || !no41(P.map(p => p.z))) throw new Error('41');
      return { P: P.map(p => shp(p.s, 50, 50, p.z, p.f)), odd, exp: `나머지는 모두 ${KN[a]}인데, 이것만 ${KN[b]}입니다. 색과 크기는 상관없습니다.` };
    },
    R => { // 색
      const [a, b] = R.shuf(['f', 'o', 'g']).slice(0, 2), odd = R.int(0, 4), sh = R.shuf(FCS.slice()).slice(0, 5);
      const P = range(5).map(i => ({ s: sh[i], f: i === odd ? b : a }));
      return { P: P.map(p => shp(p.s, 50, 50, 26, p.f)), odd, exp: `나머지는 모두 ${FN2[a]}인데, 이것만 ${FN2[b]}입니다. 모양은 상관없습니다.` };
    },
    R => { // 개수
      const n = R.int(2, 4), m = n + R.pick([-1, 1]), odd = R.int(0, 4), sh = R.pick([['circle', 'square'], ['triangle', 'star'], ['diamond', 'circle'], ['square', 'triangle']]), shs = R.shuf([sh[0], sh[0], sh[1], sh[1], R.pick(sh)]);
      if (m < 1) throw new Error('m');
      const fl = R.shuf(['f', 'f', 'o', 'o', 'g']);
      const P = range(5).map(i => ({ s: shs[i], f: fl[i], n: i === odd ? m : n }));
      if (!no41(shs) || !no41(fl)) throw new Error('41');
      return { P: P.map(p => cellSVG({ t: 'g', s: p.s, f: p.f, n: p.n, z: 1 })), odd, exp: `나머지는 모두 도형이 ${n}개인데, 이것만 ${m}개입니다.` };
    },
    R => { // 안팎 모양 일치
      const outs = R.shuf(['circle', 'square', 'triangle', 'diamond', 'hexagon', 'pentagon']).slice(0, 5), odd = R.int(0, 4);
      const P = outs.map((o, i) => { let inn = o; if (i === odd) inn = R.pick(outs.filter(x => x !== o)); return { o, i: inn }; });
      return { P: P.map(p => cellSVG({ t: 'c', o: p.o, i: p.i })), odd, exp: `나머지는 모두 바깥 도형과 안쪽 도형의 모양이 같은데, 이것만 ${KN[P[odd].o]} 안에 ${KN[P[odd].i]}이 들어 있습니다.` };
    },
    R => { // 점 개수 = 변의 수
      const shs = R.shuf(['triangle', 'square', 'diamond', 'pentagon', 'hexagon']), odd = R.int(0, 4);
      const P = shs.map((s, i) => { let d = SIDES[s]; if (i === odd) d += R.pick(d <= 3 ? [1] : [-1, 1]); return { s, d }; });
      const dots = (n) => { const pts = n <= 4 ? LAY[n] : lay(n); return pts.map(([x, y]) => `<circle class="ff" cx="${f1(50 + (x - 50) * .5)}" cy="${f1(53 + (y - 50) * .5)}" r="4"/>`).join(''); };
      return { P: P.map(p => shp(p.s, 50, 50, 34, 'o') + dots(p.d)), odd, exp: `나머지는 모두 안쪽 점의 개수가 도형의 변의 수와 같은데, 이것만 ${SIDES[P[odd].s]}변 도형에 점이 ${P[odd].d}개입니다.` };
    },
    R => { // 거울상
      const angs = R.shuf([0, 45, 90, 135, 180, 225, 270, 315]).slice(0, 5), odd = R.int(0, 4);
      const P = angs.map((a, i) => `<g transform="rotate(${a} 50 50)${i === odd ? ' translate(100 0) scale(-1 1)' : ''}">${FLAG}</g>`);
      return { P, odd, exp: '나머지 넷은 같은 F 모양을 돌려 놓은 것인데, 이것만 뒤집혀(거울상) 있어서 돌리기만 해서는 만들 수 없습니다.' };
    },
    R => { // 좌우 대칭 격자
      const odd = R.int(0, 4), P = [], cnt = [];
      for (let i = 0; i < 5; i++) {
        let M;
        for (let t = 0; t < 200; t++) {
          M = []; for (let y = 0; y < 3; y++) { if (R.chance(.5)) M.push([1, y]); const s = R.chance(.5); if (s) { M.push([0, y]); M.push([2, y]); } }
          if (i === odd) { const y = R.int(0, 2), side = R.pick([0, 2]), other = 2 - side; const has = p => M.some(q => q[0] === p[0] && q[1] === p[1]); if (has([side, y]) && has([other, y])) M = M.filter(q => !(q[0] === other && q[1] === y)); else if (!has([side, y]) && !has([other, y])) M.push([side, y]); else continue; }
          if (M.length >= 3 && M.length <= 7) break;
        }
        P.push(cellSVG({ t: 'm', M })); cnt.push(M.length);
      }
      if (!no41(cnt) || !no41(cnt.map(c => c % 2))) throw new Error('41');
      return { P, odd, exp: '나머지는 모두 가운데 세로줄을 기준으로 좌우가 똑같은데(좌우 대칭), 이것만 대칭이 아닙니다.' };
    },
    R => { // 화살표가 검은 점을 가리킴
      const odd = R.int(0, 4), dirs = R.shuf([0, 45, 90, 135, 180, 225, 270, 315]).slice(0, 5);
      const P = dirs.map((d, i) => { const a = d * Math.PI / 180, dx = 50 + 34 * Math.sin(a), dy = 50 - 34 * Math.cos(a); const ad = i === odd ? d + R.pick([90, 135, 180, 225, 270]) : d; return `<circle class="fr" cx="50" cy="50" r="44"/><circle class="ff" cx="${f1(dx)}" cy="${f1(dy)}" r="6"/><circle class="fo" cx="${f1(100 - dx)}" cy="${f1(100 - dy)}" r="6"/>${arrowTo(50, 52, ad)}`; });
      return { P, odd, exp: '나머지는 모두 화살표가 검은 점을 가리키는데, 이것만 다른 곳을 가리킵니다.' };
    },
    R => { // 검은 것과 흰 것의 수가 같음
      const odd = R.int(0, 4), P = [], tot = [];
      for (let i = 0; i < 5; i++) {
        const n = R.pick([4, 6]), b = i === odd ? n / 2 + R.pick([-1, 1]) : n / 2, sh = R.pick(['circle', 'square', 'triangle', 'diamond']);
        const fills = R.shuf([...Array(b).fill('f'), ...Array(n - b).fill('o')]);
        P.push(lay(n).map(([x, y], j) => shp(sh, x, y, 9, fills[j])).join('')); tot.push(n);
      }
      if (!no41(tot)) throw new Error('41');
      return { P, odd, exp: '나머지는 모두 검은 도형과 흰 도형의 개수가 같은데, 이것만 개수가 다릅니다.' };
    }
  ];
  function genClass(lvl, R) {
    const g = FC[lvl](R), opts = g.P.map((p, i) => C100(p) + `<i hidden>${i}</i>`);
    return { q: '다섯 개 중 나머지 넷과 규칙이 다른 하나를 고르세요.', fig: '', opts, kind: 'fig5', ansVal: opts[g.odd], exp: g.exp };
  }

  /* ---------- 수 관계 유추 ---------- */
  // 숫자 뒤 조사: 받침 있는 숫자(1,3,6,7,8,0, 그리고 10·100처럼 끝이 0인 수)
  const nB = n => { n = Math.abs(n); return n % 10 === 0 ? true : [1, 3, 6, 7, 8].includes(n % 10); };
  const eul = n => n + (nB(n) ? '을' : '를'), ro = n => n + (nB(n) && ![1, 7, 8].includes(Math.abs(n) % 10) ? '으로' : '로');
  const NAR = [
    { n: 2, f: R => { const k = R.int(2, 9); return { fn: x => x + k, t: `왼쪽 수에 ${eul(k)} 더합니다`, xs: [1, 30] }; } },
    { n: 2, f: R => { const k = R.int(2, 5); return { fn: x => x * k, t: `왼쪽 수에 ${eul(k)} 곱합니다`, xs: [2, 12] }; } },
    { n: 2, f: R => { const k = R.int(2, 6); return { fn: x => x / k, t: `왼쪽 수를 ${ro(k)} 나눕니다`, xs: [2, 12], mul: k }; } },
    { n: 3, f: R => { const a = R.int(2, 4), b = R.pick([-3, -2, -1, 1, 2, 3, 5]); return { fn: x => a * x + b, t: `왼쪽 수에 ${eul(a)} 곱하고 ${eul(Math.abs(b))} ${b > 0 ? '더합니다' : '뺍니다'}`, xs: [1, 12] }; } },
    { n: 3, f: R => { const k = R.pick([0, 1, -1, 2]); return { fn: x => x * x + k, t: `왼쪽 수를 제곱${k ? `하고 ${eul(Math.abs(k))} ${k > 0 ? '더합니다' : '뺍니다'}` : '합니다'}`, xs: [2, 11] }; } },
    { n: 3, f: R => { const a = R.int(1, 4), b = R.int(2, 3); return { fn: x => (x + a) * b, t: `왼쪽 수에 ${eul(a)} 더한 뒤 ${eul(b)} 곱합니다`, xs: [1, 12] }; } },
    { n: 3, f: R => { const k = R.int(1, 3); return { fn: x => x * (x + k), t: `왼쪽 수에 그 수보다 ${k} 큰 수를 곱합니다`, xs: [2, 10] }; } },
    { n: 3, f: R => { const a = R.int(3, 6), b = R.int(5, 15); return { fn: x => a * x - b, t: `왼쪽 수에 ${eul(a)} 곱하고 ${eul(b)} 뺍니다`, xs: [4, 15] }; } }
  ];
  function naFamilies() {
    const F = [];
    for (let k = -20; k <= 20; k++) F.push(x => x + k);
    for (let a = 2; a <= 9; a++) for (let b = -20; b <= 20; b++) F.push(x => a * x + b);
    for (let k = 2; k <= 9; k++) F.push(x => x / k);
    for (let k = -5; k <= 5; k++) { F.push(x => x * x + k); F.push(x => x * (x + k)); }
    for (let a = 1; a <= 5; a++) for (let b = 2; b <= 4; b++) F.push(x => (x + a) * b);
    return F;
  }
  let NAF = null;
  function genNumAnalogy(lvl, R) {
    const L = NAR[lvl], g = L.f(R), m = g.mul || 1;
    const xs = new Set(); while (xs.size < L.n + 1) xs.add(R.int(g.xs[0], g.xs[1]) * m);
    const X = [...xs], ex = X.slice(0, L.n), tx = X[L.n], ty = g.fn(tx);
    if (ex.some(x => !Number.isInteger(g.fn(x)) || g.fn(x) < 0) || !Number.isInteger(ty) || ty < 0 || ty > 999) throw new Error('range');
    NAF = NAF || naFamilies();
    const preds = new Set(NAF.filter(f => ex.every(x => f(x) === g.fn(x))).map(f => f(tx)).filter(Number.isFinite));
    if (preds.size !== 1) throw new Error('ambiguous');
    const lures = new Set([ty + 1, ty - 1, ty + R.pick([2, 3]), tx + (g.fn(ex[0]) - ex[0]), Math.round(tx * g.fn(ex[0]) / ex[0]), ty + 10, ty - 10, ty * 2].filter(v => v >= 0 && v !== ty && Number.isInteger(v)));
    const ds = R.shuf([...lures]).slice(0, 4); if (ds.length < 4) throw new Error('few');
    return {
      q: '왼쪽 수가 오른쪽 수로 바뀌는 규칙이 모두 같습니다. ? 에 알맞은 수를 고르세요.',
      fig: `<div class="nar">${ex.map(x => `<p><span>${x}</span><i>→</i><span>${g.fn(x)}</span></p>`).join('')}<p><span>${tx}</span><i>→</i><span class="qn">?</span></p></div>`,
      opts: [String(ty), ...ds.map(String)], kind: 'num', sorted: true, ansVal: String(ty),
      exp: `${g.t}. ${tx}에 같은 규칙을 쓰면 ${ty}입니다.`
    };
  }

  /* ---------- 정육면체 돌리기 ---------- */
  // 면: 0 위(+z) 1 아래(-z) 2 앞(-y) 3 뒤(+y) 4 오른쪽(+x) 5 왼쪽(-x)
  const CFN = [[0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0]];
  const OPP = [1, 0, 3, 2, 5, 4];
  let ROTS = null;
  function cubeRots() {
    const out = [], perms3 = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    for (const p of perms3) for (let s = 0; s < 8; s++) {
      const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1];
      for (let i = 0; i < 3; i++) M[i][p[i]] = sg[i];
      const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
      if (det === 1) out.push(M);
    }
    return out;
  }
  const mv = (M, v) => [0, 1, 2].map(i => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
  const faceAt = (M, dir) => CFN.findIndex(n => { const w = mv(M, n); return w[0] === dir[0] && w[1] === dir[1] && w[2] === dir[2]; });
  function views() { ROTS = ROTS || cubeRots(); return ROTS.map(M => [faceAt(M, [0, 0, 1]), faceAt(M, [0, -1, 0]), faceAt(M, [1, 0, 0])]); } // [위, 왼쪽 앞면, 오른쪽 앞면]
  const SYM = {
    dot: '<circle class="ff" cx="50" cy="50" r="21"/>',
    ring: '<circle class="fo3" cx="50" cy="50" r="23" vector-effect="non-scaling-stroke"/>',
    plus: '<path class="ff" d="M42 22 H58 V42 H78 V58 H58 V78 H42 V58 H22 V42 H42 Z"/>',
    sq: '<rect class="ff" x="30" y="30" width="40" height="40"/>',
    dia: '<polygon class="fo3" points="50,20 80,50 50,80 20,50" vector-effect="non-scaling-stroke"/>',
    four: '<circle class="ff" cx="34" cy="34" r="8.5"/><circle class="ff" cx="66" cy="34" r="8.5"/><circle class="ff" cx="34" cy="66" r="8.5"/><circle class="ff" cx="66" cy="66" r="8.5"/>'
  };
  const SYMN = { dot: '검은 원', ring: '빈 원', plus: '십자', sq: '검은 사각형', dia: '마름모', four: '점 네 개' };
  function cubeSVG(v, lab) {
    const T = [[50, 12], [84, 31], [50, 50], [16, 31]], face = (O, u, w, s, cls) => `<polygon class="${cls}" points="${[O, [O[0] + u[0], O[1] + u[1]], [O[0] + u[0] + w[0], O[1] + u[1] + w[1]], [O[0] + w[0], O[1] + w[1]]].map(p => p.map(f1).join(',')).join(' ')}"/><g transform="matrix(${f1(u[0] / 100 * 1000) / 1000} ${f1(u[1] / 100 * 1000) / 1000} ${f1(w[0] / 100 * 1000) / 1000} ${f1(w[1] / 100 * 1000) / 1000} ${O[0]} ${O[1]})">${SYM[lab[s]]}</g>`;
    return C100(face(T[3], [34, -19], [34, 19], v[0], 'cf0') + face([16, 31], [34, 19], [0, 38], v[1], 'cf1') + face([50, 50], [34, -19], [0, 38], v[2], 'cf2'));
  }
  let PERM6 = null;
  function genCube(lvl, R) {
    const V = views(), SY = Object.keys(SYM), lab = R.shuf(SY.slice()), img = (L, v) => v.map(f => L[f]).join('|');
    const v1 = R.pick(V), v2 = R.pick(V.filter(v => v.filter(f => v1.includes(f)).length === 1));
    const i1 = img(lab, v1), i2 = img(lab, v2), seen = new Set([...v1, ...v2]);
    // 두 그림과 맞는 정육면체를 모두 찾아, 보기마다 정답 여부가 하나로 정해지는지 확인합니다.
    PERM6 = PERM6 || perms(6);
    const cons = PERM6.map(p => p.map(i => SY[i])).filter(L => { const s = new Set(V.map(v => img(L, v))); return s.has(i1) && s.has(i2); }).map(L => new Set(V.map(v => img(L, v))));
    const always = t => cons.every(c => c.has(t)), never = t => cons.every(c => !c.has(t));
    const okV = v => v.every(f => seen.has(f)) && img(lab, v) !== i1 && img(lab, v) !== i2;
    let pool = V.filter(okV);
    pool = lvl === 0 ? pool.filter(v => v.every(f => v1.includes(f)) || v.every(f => v2.includes(f))) : pool.filter(v => v.some(f => v1.includes(f) && !v2.includes(f)) && v.some(f => v2.includes(f) && !v1.includes(f)));
    pool = pool.filter(v => always(img(lab, v)));
    if (!pool.length) throw new Error('noans');
    const ans = R.pick(pool), ai = img(lab, ans), used = new Set([ai]), ds = [];
    const mirror = v => [v[0], v[2], v[1]], sv = [...seen];
    const opp = () => { const pairs = sv.filter(f => seen.has(OPP[f])); if (!pairs.length) return null; const f = R.pick(pairs), h = R.pick(sv.filter(x => x !== f && x !== OPP[f])); return R.shuf([f, OPP[f], h]); };
    const plan = lvl <= 1 ? ['o', 'o', 'o'] : lvl === 2 ? ['m', 'm', 'o'] : ['m', 'm', 'm'];
    for (const t of plan) {
      for (let i = 0; i < 80; i++) {
        let v;
        if (t === 'o') v = opp();
        else if (lvl >= 4 && !ds.length) v = mirror(ans);
        else v = mirror(R.pick(V.filter(x => x.every(f => seen.has(f)))));
        if (!v || new Set(v).size !== 3) continue;
        const k = img(lab, v); if (used.has(k) || !never(k)) continue;
        used.add(k); ds.push(v); break;
      }
    }
    if (ds.length < 3) throw new Error('few');
    const hid = range(6).find(f => !seen.has(f)), pairs = sv.filter(f => seen.has(OPP[f]) && f < OPP[f]);
    return {
      q: '위의 두 그림은 같은 정육면체를 다른 방향에서 본 것입니다. 이 정육면체를 돌려서 나올 수 있는 모습은?',
      fig: `<div class="cubes">${cubeSVG(v1, lab)}${cubeSVG(v2, lab)}</div>`,
      opts: [ans, ...ds].map(v => cubeSVG(v, lab)), kind: 'fig',
      exp: `두 그림에 함께 보이는 ${SYMN[lab[OPP[hid]]]} 면을 기준으로 둘레의 네 면이 차례로 이어집니다. 그래서 ${pairs.map(f => `${SYMN[lab[f]]}와 ${SYMN[lab[OPP[f]]]}`).join(', ')}는 서로 마주 보는 면이라 한 번에 보일 수 없습니다. 또 한 꼭짓점에 모인 세 면의 도는 순서(시계 방향)는 돌려도 바뀌지 않습니다.`
    };
  }

  /* ---------- 낱말 분류 ---------- */
  const VCB = [
    [['과일', ['사과', '포도', '복숭아', '수박', '딸기', '귤', '참외', '자두']], ['가구', ['의자', '책상', '침대', '옷장', '소파']]],
    [['악기', ['피아노', '기타', '바이올린', '드럼', '플루트', '첼로']], ['채소', ['당근', '오이', '양파', '시금치', '감자']]],
    [['색깔', ['빨강', '파랑', '노랑', '초록', '보라', '주황']], ['날씨', ['비', '바람', '안개', '우박', '천둥']]],
    [['포유류', ['호랑이', '고래', '박쥐', '사슴', '원숭이', '코끼리']], ['새', ['참새', '독수리', '펭귄', '타조', '비둘기']]],
    [['현악기', ['바이올린', '첼로', '기타', '하프', '가야금', '거문고']], ['관악기', ['플루트', '트럼펫', '클라리넷', '단소', '색소폰']]],
    [['행성', ['수성', '금성', '화성', '목성', '토성', '천왕성']], ['스스로 빛나는 별', ['태양', '북극성', '시리우스']]],
    [['길이 단위', ['미터', '센티미터', '킬로미터', '인치', '마일', '피트']], ['무게 단위', ['그램', '킬로그램', '톤', '파운드']]],
    [['자르는 도구', ['칼', '가위', '톱', '도끼', '낫']], ['재는 도구', ['자', '저울', '온도계', '줄자', '각도기']]],
    [['의료 관련 직업', ['의사', '간호사', '약사', '치과의사', '한의사', '물리치료사']], ['법률 관련 직업', ['변호사', '판사', '법무사']]],
    [['늘어남을 뜻하는 말', ['늘다', '불어나다', '증가하다', '커지다', '많아지다', '확대되다']], ['줄어듦을 뜻하는 말', ['줄다', '감소하다', '작아지다', '축소되다']]],
    [['기쁨을 뜻하는 말', ['기쁘다', '즐겁다', '신나다', '흐뭇하다', '반갑다']], ['슬픔을 뜻하는 말', ['슬프다', '서운하다', '쓸쓸하다', '우울하다']]],
    [['때를 가리키는 말', ['어제', '내일', '오늘', '모레', '그제']], ['곳을 가리키는 말', ['여기', '거기', '저기']]],
    [['육식 동물', ['사자', '호랑이', '늑대', '표범', '독수리', '상어']], ['초식 동물', ['소', '사슴', '기린', '토끼', '코끼리']]],
    [['알을 낳는 동물', ['닭', '거북', '개구리', '연어', '악어', '오리']], ['새끼를 낳는 동물', ['개', '고래', '말', '고양이', '박쥐']]],
    [['재생 에너지', ['태양광', '풍력', '수력', '지열', '조력']], ['화석 연료', ['석탄', '석유', '천연가스']]],
    [['금속', ['철', '구리', '알루미늄', '니켈', '아연', '나트륨']], ['비금속 원소', ['탄소', '산소', '질소', '수소', '네온']]]
  ];
  const VCL = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14, 15]];
  const jo2 = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b); };
  function genVerbalClass(lvl, R) {
    let [X, Y] = VCB[R.pick(VCL[lvl])];
    if (Y[1].length >= 4 && R.chance(.3)) [X, Y] = [Y, X];
    const four = R.shuf(X[1].slice()).slice(0, 4), odd = R.pick(Y[1]);
    if (four.includes(odd)) throw new Error('dup');
    return { q: '다섯 낱말 중 나머지 넷과 성질이 다른 하나를 고르세요.', fig: '', opts: [odd, ...four], kind: 'txt', exp: `나머지는 모두 ${X[0]}이고, ${jo2(odd, '은', '는')} ${Y[0]}입니다.` };
  }

  /* ======================================================================
     다섯 유형 구성(링크 버전 5): 행렬, 도형 유추, 다른 하나 찾기, 수열, 전개도
     ====================================================================== */
  /* ---------- 도형 유추 A:B = C:? ---------- */
  const inv = x => x === 'f' ? 'o' : 'f';
  const nest = (a, fa, b, fb) => shp(a, 50, 50, 34, fa) + shp(b, 50, 50 + (a === 'triangle' ? 6 : a === 'pentagon' ? 3 : 0), 12, fb);
  const nest3 = (L, fl) => shp(L[0], 50, 50, 40, fl[0]) + shp(L[1], 50, 50, 23, fl[1]) + shp(L[2], 50, 50, 9, fl[2]);
  const ROUND = ['circle', 'square', 'diamond', 'hexagon', 'pentagon', 'triangle'];
  const ALL9 = range(9).map(i => [i % 3, Math.floor(i / 3)]);
  const GT = { r90: ([x, y]) => [2 - y, x], l90: ([x, y]) => [y, 2 - x], r180: ([x, y]) => [2 - x, 2 - y], lr: ([x, y]) => [2 - x, y], tb: ([x, y]) => [x, 2 - y], d1: ([x, y]) => [y, x], d2: ([x, y]) => [2 - y, 2 - x], id: p => p };
  const GTN = { r90: '시계 방향으로 90° 돌린', l90: '반시계 방향으로 90° 돌린', r180: '180° 돌린', lr: '좌우로 뒤집은', tb: '위아래로 뒤집은' };
  const gkey = M => M.map(p => p.join('')).sort().join(), gmap = (M, t) => M.map(GT[t]), gneg = M => ALL9.filter(p => !M.some(q => q[0] === p[0] && q[1] === p[1])), gsvg = M => cellSVG({ t: 'm', M });
  function asym(R, n) { for (let t = 0; t < 500; t++) { const M = R.shuf(ALL9.slice()).slice(0, n); if (new Set(Object.keys(GT).map(k => gkey(gmap(M, k)))).size === 8) return M; } throw new Error('asym'); }
  function gridAnalogy(R, ts, neg) {
    const t = R.pick(ts), A = asym(R, R.pick([3, 4])); let C; do { C = asym(R, 4); } while (gkey(C) === gkey(A));
    const F = M => neg ? gneg(gmap(M, t)) : gmap(M, t), ds = R.shuf(Object.keys(GT).filter(k => k !== t)).map(k => neg ? gneg(gmap(C, k)) : gmap(C, k));
    if (neg) ds.splice(1, 0, gmap(C, t), gneg(C));
    else ds.unshift(C);
    return { A: gsvg(A), B: gsvg(F(A)), C: gsvg(C), D: gsvg(F(C)), ds: ds.map(gsvg), e: `A를 ${GTN[t]} 다음${neg ? ' 검은 칸과 흰 칸을 서로 바꾼 것이' : '의 모습이'} B입니다. C에도 똑같이 적용합니다.` };
  }
  const FA = [
    [-2.0, 1.3, R => { const [a, b, c] = R.shuf(SH.slice()), f = R.pick(['f', 'o']), g = (s, x, r = 28) => shp(s, 50, 50, r, x);
      return { A: g(a, f), B: g(a, inv(f)), C: g(b, f), D: g(b, inv(f)), ds: [g(b, f), g(a, inv(f)), g(b, 'g'), g(c, inv(f)), g(b, inv(f), 15)], e: `모양은 그대로 두고 색만 ${f === 'f' ? '검정에서 흰색' : '흰색에서 검정'}으로 바뀝니다.` }; }],
    [-1.5, 1.4, R => { const [p, q] = R.shuf(['arrow', 'pac', 'flag']), d = R.pick([90, -90, 180]), a = R.i(4) * 90, b = R.i(8) * 45, g = (s, x) => cellSVG({ t: 'r', g: s, a: ((x % 360) + 360) % 360 });
      return { A: g(p, a), B: g(p, a + d), C: g(q, b), D: g(q, b + d), ds: [g(q, b), ...R.shuf([45, 90, 135, 180, 225, 270, 315]).map(x => g(q, b + x))], e: d === 180 ? '180° 돌아갑니다.' : `${d > 0 ? '시계' : '반시계'} 방향으로 90° 돌아갑니다.` }; }],
    [-1.0, 1.4, R => { const [a, b] = R.shuf(['circle', 'square', 'triangle', 'diamond']), f = R.pick(['f', 'o']), k = R.pick([1, -1]), n = k > 0 ? 1 + R.i(2) : 3 + R.i(2), m = k > 0 ? 2 + R.i(2) : 3 + R.i(2), g = (s, x, c) => cellSVG({ t: 'g', s, f: x, n: c, z: 2 });
      return { A: g(a, f, n), B: g(a, inv(f), n + k), C: g(b, f, m), D: g(b, inv(f), m + k), ds: [g(b, f, m + k), g(b, inv(f), m), g(b, inv(f), m - k), g(a, inv(f), m + k), g(b, 'g', m + k)], e: `개수가 하나 ${k > 0 ? '늘고' : '줄고'} 색이 반대로 바뀝니다.` }; }],
    [-0.5, 1.5, R => { const [a, b, c, d] = R.shuf(ROUND.slice()), g = (o, i) => nest(o, 'o', i, 'f');
      return { A: g(a, b), B: g(b, a), C: g(c, d), D: g(d, c), ds: [g(c, d), g(d, d), g(c, c), nest(d, 'f', c, 'o'), g(d, a)], e: '바깥 도형과 안쪽 도형이 자리를 바꿉니다. 색은 바깥이 흰색, 안쪽이 검정 그대로입니다.' }; }],
    [0.0, 1.5, R => gridAnalogy(R, ['lr', 'tb'], false)],
    [0.5, 1.5, R => { const [a, b, c, d] = R.shuf(ROUND.slice());
      return { A: nest(a, 'o', b, 'f'), B: nest(b, 'f', a, 'o'), C: nest(c, 'o', d, 'f'), D: nest(d, 'f', c, 'o'), ds: [nest(d, 'o', c, 'f'), nest(c, 'f', d, 'o'), nest(c, 'o', d, 'f'), nest(d, 'f', c, 'g'), nest(d, 'f', d, 'o')], e: '바깥과 안쪽 도형이 색을 지닌 채로 자리를 바꿉니다. 그래서 바깥은 검정, 안쪽은 흰색이 됩니다.' }; }],
    [0.9, 1.5, R => gridAnalogy(R, ['r90', 'l90'], false)],
    [1.3, 1.5, R => gridAnalogy(R, ['lr', 'tb'], true)],
    [1.7, 1.5, R => { const p = R.shuf(['circle', 'square', 'diamond', 'hexagon', 'pentagon', 'triangle']), X = p.slice(0, 3), Y = p.slice(3), F = ['o', 'g', 'f'], cy = L => [L[2], L[0], L[1]], g = L => nest3(L, F), [a, b, c] = Y;
      return { A: g(X), B: g(cy(X)), C: g(Y), D: g(cy(Y)), ds: [g([b, c, a]), g([c, b, a]), g([a, c, b]), g([b, a, c]), g(Y)], e: '가장 안쪽 도형이 가장 바깥으로 나오고, 나머지 둘은 한 겹씩 안으로 들어갑니다. 색의 순서는 바뀌지 않습니다.' }; }],
    [2.1, 1.5, R => gridAnalogy(R, ['r90', 'l90', 'r180'], true)]
  ];
  function genFigAnalogy(lvl, R) {
    const g = FA[lvl][2](R), seen = new Set([g.D]), ds = [];
    for (const d of g.ds) { if (!seen.has(d)) { seen.add(d); ds.push(d); } if (ds.length === 4) break; }
    if (ds.length < 4) throw new Error('few');
    const cell = (x, y, s, l) => `<g transform="translate(${x} ${y})"><rect class="cl${s ? '' : ' q'}" x="2" y="2" width="96" height="96" rx="5"/>${s || '<text class="qm" x="50" y="67" text-anchor="middle">?</text>'}<text class="al" x="${x ? 110 : -10}" y="55" text-anchor="${x ? 'start' : 'end'}">${l}</text></g>`;
    const arr = y => `<line class="sg" x1="112" y1="${y}" x2="134" y2="${y}"/><polygon class="ff" points="146,${y} 133,${y - 7} 133,${y + 7}"/>`;
    return { q: 'A가 B로 바뀐 규칙을 C에 똑같이 적용하면 무엇이 될까요?', fig: `<svg class="fa" viewBox="-28 0 312 214" role="img" aria-label="A에서 B로, C에서 물음표로 바뀌는 도형 유추">${cell(0, 0, g.A, 'A')}${arr(50)}${cell(158, 0, g.B, 'B')}${cell(0, 114, g.C, 'C')}${arr(164)}${cell(158, 114, '', '')}</svg>`, opts: [g.D, ...ds].map(C100), kind: 'fig5', exp: g.e };
  }

  /* ---------- 다른 하나 찾기: 새 규칙 ---------- */
  const ngon = (n, r, a, c) => `<polygon class="f${c}" points="${poly(50, 50, r, n, a)}"/>`;
  function oddSides(R) {
    const ev = R.chance(.5), M = ev ? [4, 6, 8] : [3, 5, 7], X = R.pick(ev ? [3, 5, 7] : [4, 6, 8]), odd = R.i(5), ns = R.shuf([...M, R.pick(M)]), fl = R.shuf(['f', 'f', 'o', 'o', 'g']);
    ns.splice(odd, 0, X);
    return { P: ns.map((n, i) => ngon(n, 32 + R.i(3) * 3, R.i(12) * 30 + 7, fl[i])), odd, exp: `나머지는 모두 변의 수가 ${ev ? '짝수' : '홀수'}인데, 이것만 ${X}개로 ${ev ? '홀수' : '짝수'}입니다.` };
  }
  function crossLines(R, k) {
    for (let t = 0; t < 4000; t++) {
      const L = range(4).map(() => { const a = R.f() * Math.PI, l = 26 + R.f() * 13, mx = Math.max(0, 41 - l * Math.abs(Math.cos(a))), my = Math.max(0, 41 - l * Math.abs(Math.sin(a))), x = 50 + (R.f() * 2 - 1) * Math.min(18, mx), y = 50 + (R.f() * 2 - 1) * Math.min(18, my); return [x - l * Math.cos(a), y - l * Math.sin(a), x + l * Math.cos(a), y + l * Math.sin(a), a]; });
      if (L.some(s => s.slice(0, 4).some(v => v < 8 || v > 92))) continue;
      const X = []; let ok = true;
      for (let i = 0; i < 4 && ok; i++) for (let j = i + 1; j < 4; j++) {
        const [a, b] = [L[i], L[j]], d = (a[2] - a[0]) * (b[3] - b[1]) - (a[3] - a[1]) * (b[2] - b[0]); if (Math.abs(d) < 1e-6) continue;
        const u = ((b[0] - a[0]) * (b[3] - b[1]) - (b[1] - a[1]) * (b[2] - b[0])) / d, v = ((b[0] - a[0]) * (a[3] - a[1]) - (b[1] - a[1]) * (a[2] - a[0])) / d;
        if (u > 0 && u < 1 && v > 0 && v < 1) { if (Math.abs(Math.sin(a[4] - b[4])) < .45) { ok = false; break; } X.push([a[0] + u * (a[2] - a[0]), a[1] + u * (a[3] - a[1])]); }
      }
      if (!ok || X.length !== k || X.some((p, i) => X.some((q, j) => j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 13))) continue;
      const dseg = (px, py, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], u = Math.max(0, Math.min(1, ((px - s[0]) * dx + (py - s[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - s[0] - u * dx, py - s[1] - u * dy); };
      for (let i = 0; i < 4 && ok; i++) for (let j = 0; j < 4; j++) if (i !== j) { if (dseg(L[i][0], L[i][1], L[j]) < 9 || dseg(L[i][2], L[i][3], L[j]) < 9) { ok = false; break; } }
      if (!ok) continue;
      return L.map(s => `<line class="sg" x1="${f1(s[0])}" y1="${f1(s[1])}" x2="${f1(s[2])}" y2="${f1(s[3])}"/>`).join('');
    }
    throw new Error('cross');
  }
  function oddCross(R) { const n = R.pick([2, 3]), m = n === 2 ? 3 : R.pick([2, 4]), odd = R.i(5); return { P: range(5).map(i => crossLines(R, i === odd ? m : n)), odd, exp: `선은 모두 네 개씩입니다. 나머지는 선이 만나는 점이 ${n}개인데, 이것만 ${m}개입니다.` }; }
  const CHI = [[[0, 0], [0, 1], [0, 2], [1, 2], [1, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 1]]];
  function oddMirror(R) {
    let B = R.pick(CHI); if (R.chance(.5)) B = B.map(([x, y]) => [-x, y]);
    const rot = (M, k) => { let P = M; while (k--) P = P.map(([x, y]) => [-y, x]); return P; }, odd = R.i(5), rs = R.shuf([0, 1, 2, 3]), z = 20;
    const draw = M => { const xs = M.map(p => p[0]), ys = M.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1; return M.map(([x, y]) => `<rect class="pc" x="${f1(50 + (x - x0 - w / 2) * z)}" y="${f1(50 + (y - y0 - h / 2) * z)}" width="${z}" height="${z}"/>`).join(''); };
    const P = rs.map(k => draw(rot(B, k))); P.splice(odd, 0, draw(rot(B.map(([x, y]) => [-x, y]), R.i(4))));
    return { P, odd, exp: '나머지 넷은 돌리면 서로 똑같이 겹쳐지는데, 이것만 좌우가 뒤집힌 모양이라 돌려서는 겹쳐지지 않습니다.' };
  }
  const OD = [[-1.8, FC[0]], [-1.3, FC[2]], [-0.8, FC[3]], [-0.3, FC[5]], [0.1, oddSides], [0.4, FC[4]], [0.7, FC[8]], [1.0, FC[6]], [1.4, oddMirror], [1.8, oddCross]];
  function genOdd(lvl, R) { const g = OD[lvl][1](R), opts = g.P.map((p, i) => C100(p) + `<i hidden>${i}</i>`); return { q: '다섯 개 중 규칙이 다른 하나를 고르세요.', fig: '', opts, kind: 'fig5', ansVal: opts[g.odd], exp: g.exp }; }

  /* ---------- 전개도를 접은 정육면체 고르기 ---------- */
  function genCubeNet(cross, can, nm, R) {
    let net;
    if (cross) { const k = R.i(4); let c = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]]; for (let i = 0; i < k; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); c = c.map(([x, y]) => [x - mx, y - my]); net = { cells: c, N: foldNet(c) }; } else net = randNet(R);
    const { cells, N } = net, sy = R.shuf(Object.keys(SYM)), lab = CFN.map(n => sy[N.findIndex(v => v.every((x, i) => x === n[i]))]), V = R.shuf(views()), ok = new Set(V.map(v => v.join('')));
    const corner = v => v.slice().sort().join(''), good = [], gc = new Set();
    for (const v of V) if (!gc.has(corner(v))) { gc.add(corner(v)); good.push(v); }
    const bad = []; for (const v of R.shuf(good.slice())) bad.push([v[0], v[2], v[1]]);
    const nBad = can ? 3 : 1, B = bad.slice(0, Math.min(nm, nBad)), used = new Set(B.map(v => v.join('')));
    while (B.length < nBad) { const f = R.i(6), h = R.pick(range(6).filter(x => x !== f && x !== OPP[f])), v = R.shuf([f, OPP[f], h]), k = v.join(''); if (!used.has(k)) { used.add(k); B.push(v); } }
    if (B.some(v => ok.has(v.join('')))) throw new Error('bad');
    const opts = can ? [good[0], ...B] : [B[0], ...good.slice(0, 3)];
    const z = 34, pd = 5, w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1;
    const fig = `<svg class="net" viewBox="0 0 ${w * z + 2 * pd} ${h * z + 2 * pd}" style="width:min(100%,${Math.round((w * z + 10) * 1.6)}px)" role="img" aria-label="정육면체 전개도">${cells.map(([x, y], i) => `<rect class="nt" x="${pd + x * z}" y="${pd + y * z}" width="${z}" height="${z}"/><svg x="${pd + x * z}" y="${pd + y * z}" width="${z}" height="${z}" viewBox="0 0 100 100">${SYM[sy[i]]}</svg>`).join('')}</svg>`;
    const pairs = [0, 2, 4].map(f => `${SYMN[lab[f]]}–${SYMN[lab[f + 1]]}`).join(', '), isM = !can && nm > 0;
    return { q: `이 전개도를 그림이 바깥으로 오게 접었을 때 만들 수 ${can ? '있는' : '없는'} 정육면체는?`, fig, opts: opts.map(v => cubeSVG(v, lab)), kind: 'fig',
      exp: `접으면 서로 마주 보는 면은 ${pairs}입니다. 마주 보는 면은 한 그림에 함께 보일 수 없습니다. ${can ? '남은 보기는 한 꼭짓점에 모인 세 면의 도는 순서까지 전개도와 맞아야 합니다.' : isM ? '정답은 세 면이 한 꼭짓점에 모이기는 하지만, 도는 순서가 전개도와 반대라서 만들 수 없습니다.' : '정답은 마주 보는 두 면이 함께 보여서 만들 수 없습니다.'}` };
  }
  const NT = [[-1.4, R => genNet(1, R)], [-0.9, R => genCubeNet(true, true, 0, R)], [-0.4, R => genNet(2, R)], [0.1, R => genCubeNet(true, false, 0, R)], [0.6, R => genCubeNet(false, true, 1, R)], [1.0, R => genNet(3, R)], [1.5, R => genCubeNet(false, false, 1, R)], [1.9, R => genCubeNet(false, true, 3, R)]];

  const SUBS = {
    MR: { name: '행렬 추론', idx: 'FR', kind: 'cat', lim: 90, short: '행렬', what: '3×3 그림에서 가로·세로 규칙을 찾아 빈칸을 채웁니다.', L: MX.map((m, i) => ({ b: m[0], a: m[1], c: 1 / 8, g: R => genMatrix(i, R) })) },
    SR: { name: '수열 추론', idx: 'FR', kind: 'cat', lim: 75, short: '수열', what: '수가 바뀌는 규칙을 찾아 다음 수를 고릅니다.', L: SER.map((m, i) => ({ b: m[0], a: m[1], c: .2, g: R => genSeries(i, R) })) },
    RO: { name: '도형 회전', idx: 'VS', kind: 'cat', lim: 60, short: '회전', what: '도형을 머릿속에서 돌리고 뒤집어 봅니다.', L: ladder(ROT, .2) },
    VZ: { name: '공간 시각화', idx: 'VS', kind: 'cat', lim: 80, short: '시각화', what: '종이를 접어 구멍을 뚫거나, 전개도를 접어 정육면체를 만들어 봅니다.', L: [
      { b: -1.2, a: 1.4, c: .2, g: R => genFold(1, 1, R) }, { b: -0.3, a: 1.5, c: .2, g: R => genFold(2, 1, R) }, { b: -0.3, a: 1.4, c: .2, g: R => genNet(1, R) },
      { b: 0.5, a: 1.5, c: .2, g: R => genFold(2, 2, R) }, { b: 0.7, a: 1.5, c: .2, g: R => genNet(2, R) }, { b: 1.1, a: 1.6, c: .2, g: R => genFold(3, 1, R) },
      { b: 1.3, a: 1.5, c: .2, g: R => genNet(3, R) }, { b: 1.7, a: 1.5, c: .2, g: R => genFold(3, 2, R) }, { b: 1.9, a: 1.4, c: .2, g: R => genNet(4, R) }] },
    AN: { name: '관계 유추', idx: 'VR', kind: 'cat', lim: 45, short: '유추', bank: true, what: '두 낱말의 관계를 찾아 같은 관계의 낱말을 고릅니다.', L: AN.map((x, i) => ({ b: x[5], a: 1.3, c: .2, g: R => genAnalogy(i, R) })) },
    LG: { name: '논리 추론', idx: 'VR', kind: 'cat', lim: 100, short: '논리', what: '순서 정하기, 삼단논법, 참말·거짓말 문제에서 반드시 성립하는 답을 찾습니다.', L: [
      [-1.6, 1.3, .25, R => genOrder(0, R)], [-0.9, 1.4, .2, R => genOrder(1, R)], [-0.8, 1.3, .2, R => genSyl(1, R)], [-0.2, 1.5, .2, R => genOrder(2, R)], [-0.1, 1.4, .2, R => genSyl(2, R)],
      [0.4, 1.5, .2, R => genTT(1, R)], [0.5, 1.5, .2, R => genOrder(3, R)], [0.6, 1.3, .2, R => genSyl(3, R)], [1.1, 1.5, .2, R => genOrder(4, R)], [1.2, 1.5, .2, R => genTT(2, R)],
      [1.2, 1.4, .2, R => genSyl(4, R)], [1.6, 1.4, .2, R => genOrder(5, R)], [1.7, 1.3, .2, R => genSyl(5, R)], [1.9, 1.4, .2, R => genTT(3, R)], [2.1, 1.3, .2, R => genSyl(6, R)]].map(([b, a, c, g]) => ({ b, a, c, g })) },
    DF: { name: '숫자 바로 기억', idx: 'WM', kind: 'wm', short: '바로', mode: 'f', start: 3, max: 9, norm: [6.6, 1.2], what: '화면에 하나씩 나오는 숫자를 본 순서대로 입력합니다.' },
    DB: { name: '숫자 거꾸로 기억', idx: 'WM', kind: 'wm', short: '거꾸로', mode: 'b', start: 2, max: 8, norm: [5.1, 1.3], what: '화면에 나온 숫자를 거꾸로 입력합니다.' },
    DS: { name: '숫자 순서 정렬', idx: 'WM', kind: 'wm', short: '정렬', mode: 's', start: 2, max: 8, norm: [5.6, 1.3], what: '화면에 나온 숫자를 작은 수부터 차례로 입력합니다.' },
    SS: { name: '기호 찾기', idx: 'PS', kind: 'ps', short: '기호찾기', task: 'search', norm: { 120: [40, 8], 60: [20, 5], 30: [10, 3.2] }, what: '왼쪽 기호 두 개 중 하나가 오른쪽에 있는지 빠르게 판단합니다.' },
    CD: { name: '기호 짝짓기', idx: 'PS', kind: 'ps', short: '짝짓기', task: 'code', norm: { 90: [48, 10], 45: [24, 6] }, what: '위의 표를 보고 숫자에 맞는 기호를 빠르게 고릅니다.' },
    FW: { name: '저울 추론', idx: 'FR', kind: 'cat', lim: 90, short: '저울', what: '수평인 저울들에서 무게 관계를 찾아 마지막 저울을 맞춥니다.', L: WT.map((_, i) => ({ b: [-1.7, -1.1, -0.6, -0.1, 0.4, 0.8, 1.2, 1.6, 2.0][i], a: 1.4, c: .2, g: R => genWeights(i, R) })) },
    FC: { name: '다른 그림 찾기', idx: 'FR', kind: 'cat', lim: 60, short: '다른 그림', what: '다섯 그림 중 규칙이 다른 하나를 찾습니다.', L: FC.map((_, i) => ({ b: [-1.9, -1.4, -0.8, -0.2, 0.3, 0.8, 1.2, 1.5, 1.9][i], a: 1.3, c: .2, g: R => genClass(i, R) })) },
    NA: { name: '수 관계 유추', idx: 'FR', kind: 'cat', lim: 60, short: '수 관계', what: '두세 쌍의 수에 숨은 같은 규칙을 찾아 빈칸을 채웁니다.', L: NAR.map((_, i) => ({ b: [-1.8, -1.2, -0.7, -0.1, 0.4, 0.9, 1.4, 1.9][i], a: 1.4, c: .2, g: R => genNumAnalogy(i, R) })) },
    CR: { name: '정육면체 돌리기', idx: 'VS', kind: 'cat', lim: 75, short: '정육면체', what: '같은 정육면체를 다른 방향에서 본 모습을 찾습니다.', L: [-0.9, -0.2, 0.5, 1.1, 1.7].map((b, i) => ({ b, a: 1.4, c: .25, g: R => genCube(i, R) })) },
    VC: { name: '낱말 분류', idx: 'VR', kind: 'cat', lim: 40, short: '낱말', what: '다섯 낱말 중 성질이 다른 하나를 찾습니다.', L: VCL.map((_, i) => ({ b: [-1.8, -1.0, -0.3, 0.5, 1.2][i], a: 1.3, c: .2, g: R => genVerbalClass(i, R) })) },
    M5: { name: '행렬 추론', idx: 'MA', kind: 'cat', lim: 90, short: '행렬', what: '3×3 칸의 가로·세로 규칙을 찾아 빈칸에 들어갈 그림을 고릅니다.', L: MX.map((m, i) => ({ b: m[0], a: m[1], c: 1 / 8, g: R => genMatrix(i, R) })) },
    A5: { name: '도형 유추', idx: 'FA', kind: 'cat', lim: 75, short: '유추', what: 'A가 B로 바뀐 규칙을 찾아 C에 똑같이 적용합니다.', L: FA.map((m, i) => ({ b: m[0], a: m[1], c: .2, g: R => genFigAnalogy(i, R) })) },
    O5: { name: '다른 하나 찾기', idx: 'OD', kind: 'cat', lim: 60, short: '다른 하나', what: '다섯 도형 중 혼자만 규칙이 다른 하나를 찾습니다.', L: OD.map((m, i) => ({ b: m[0], a: 1.4, c: .2, g: R => genOdd(i, R) })) },
    S5: { name: '수열 추론', idx: 'NS', kind: 'cat', lim: 75, short: '수열', what: '수가 바뀌는 규칙을 찾아 다음 수를 고릅니다.', L: SER.map((m, i) => ({ b: m[0], a: m[1], c: .2, g: R => genSeries(i, R) })) },
    N5: { name: '전개도 접기', idx: 'CN', kind: 'cat', lim: 80, short: '전개도', what: '전개도를 머릿속에서 접어 어떤 정육면체가 되는지 찾습니다.', L: NT.map((m, i) => ({ b: m[0], a: 1.4, c: i % 2 || i === 4 || i === 6 ? .25 : .2, g: m[1] })) }
  };
  // 지금 쓰는 검사 구성(링크 버전 5). 다섯 유형을 두세 바퀴 돌며 번갈아 냅니다.
  // blk는 순서대로 나오는 묶음의 문항 수, n은 유형별 합계입니다. 최근에 나온 규칙은 다시 내지 않습니다(uniq).
  const PLAN = {
    quick: { name: '간단 검사', min: 15, order: ['M5', 'A5', 'O5', 'S5', 'N5', 'M5', 'A5', 'O5', 'S5', 'N5', 'M5'], blk: [3, 3, 3, 3, 2, 3, 2, 2, 2, 2, 2], n: { M5: 8, A5: 5, O5: 5, S5: 5, N5: 4 }, uniq: 1 },
    full: { name: '정밀 검사', min: 25, order: ['M5', 'A5', 'O5', 'S5', 'N5', 'M5', 'A5', 'O5', 'S5', 'N5', 'M5', 'A5', 'O5', 'S5', 'N5', 'M5'], blk: [3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 2, 2, 2, 2, 3], n: { M5: 12, A5: 8, O5: 8, S5: 8, N5: 6 }, uniq: 1 }
  };
  // 링크 버전 4 구성(예전 링크 다시 계산용). 유형을 잘게 나눠 같은 유형이 길게 이어지지 않게 섞었습니다.
  // 작업기억은 길이마다 한 번만 풀고 한 번 틀리면 끝납니다.
  const PLAN4 = {
    quick: { name: '간단 검사', min: 20, order: ['MR', 'AN', 'RO', 'FW', 'DF', 'SR', 'VC', 'VZ', 'NA', 'SS', 'FC', 'LG', 'CR', 'CD'], n: { MR: 4, AN: 2, RO: 2, FW: 3, SR: 2, VC: 2, VZ: 2, NA: 2, FC: 2, LG: 3, CR: 2 }, t: { SS: 60, CD: 45 }, rel: { WM: .78, PS: .80 }, ws: { DF: 4 }, wper: 1, wnorm: { DF: [6.3, 1.3] }, noprac: ['DF'] },
    full: { name: '정밀 검사', min: 40, order: ['MR', 'AN', 'RO', 'FW', 'DF', 'SR', 'VC', 'VZ', 'NA', 'SS', 'FC', 'LG', 'CR', 'DB', 'CD'], n: { MR: 6, AN: 3, RO: 4, FW: 4, SR: 4, VC: 3, VZ: 4, NA: 3, FC: 3, LG: 4, CR: 4 }, t: { SS: 120, CD: 90 }, rel: { WM: .84, PS: .85 }, ws: { DF: 4, DB: 3 }, wper: 1, wnorm: { DF: [6.3, 1.3], DB: [4.8, 1.4] }, noprac: ['DF'] }
  };
  // 링크 버전 3 구성(예전 링크 다시 계산용).
  const PLAN3 = {
    quick: { name: '간단 검사', min: 17, order: ['MR', 'DF', 'AN', 'RO', 'SS', 'SR', 'LG', 'VZ', 'CD'], n: { MR: 7, SR: 5, RO: 4, VZ: 3, AN: 3, LG: 4 }, t: { SS: 60, CD: 45 }, rel: { WM: .78, PS: .80 }, ws: { DF: 4 }, wper: 1, wnorm: { DF: [6.3, 1.3] }, noprac: ['DF'] },
    full: { name: '정밀 검사', min: 40, order: ['MR', 'DF', 'AN', 'RO', 'SS', 'SR', 'DB', 'LG', 'VZ', 'CD'], n: { MR: 12, SR: 8, RO: 6, VZ: 6, AN: 4, LG: 6 }, t: { SS: 120, CD: 90 }, rel: { WM: .84, PS: .85 }, ws: { DF: 4, DB: 3 }, wper: 1, wnorm: { DF: [6.3, 1.3], DB: [4.8, 1.4] }, noprac: ['DF'] }
  };
  // 예전 링크(버전 2)를 같은 점수로 다시 계산하기 위한 구성.
  const PLAN2 = {
    mini: { name: '5분 검사', min: 5, order: ['MR', 'AN', 'RO', 'DF', 'SS'], n: { MR: 3, AN: 2, RO: 2 }, t: { SS: 30 }, rel: { WM: .72, PS: .70 }, ws: { DF: 4 }, psd: 1.6, t0: 0 },
    quick: { name: '간단 검사', min: 20, order: ['MR', 'DF', 'AN', 'RO', 'SS', 'SR', 'DB', 'LG', 'VZ', 'CD'], n: { MR: 7, SR: 5, RO: 4, VZ: 3, AN: 3, LG: 4 }, t: { SS: 60, CD: 45 }, rel: { WM: .84, PS: .80 } },
    full: { name: '정밀 검사', min: 45, order: ['MR', 'DF', 'AN', 'RO', 'SS', 'SR', 'DB', 'LG', 'VZ', 'CD', 'DS'], n: { MR: 12, SR: 8, RO: 6, VZ: 6, AN: 4, LG: 6 }, t: { SS: 120, CD: 90 }, rel: { WM: .88, PS: .85 } }
  };
  const planOf = T => (T && T.pv >= 5 ? PLAN : T && T.pv === 4 ? PLAN4 : T && T.pv === 3 ? PLAN3 : PLAN2)[T && T.mode] || null;
  const IDX = { FR: { name: '유동추론', full: '유동추론 지표', what: '처음 보는 문제에서 규칙을 찾아내는 능력' }, VS: { name: '시공간', full: '시공간 지표', what: '도형을 머릿속에서 돌리고 접어 보는 능력' }, VR: { name: '언어추론', full: '언어추론 지표', what: '낱말의 관계와 말로 된 조건에서 결론을 끌어내는 능력' }, WM: { name: '작업기억', full: '작업기억 지표', what: '정보를 잠깐 붙잡아 두고 바꾸어 쓰는 능력' }, PS: { name: '처리속도', full: '처리속도 지표', what: '단순한 시각 정보를 빠르고 정확하게 처리하는 능력' } };
  const KEYS5 = ['MA', 'FA', 'OD', 'NS', 'CN'], SUB5 = { MA: 'M5', FA: 'A5', OD: 'O5', NS: 'S5', CN: 'N5' };
  for (const k of KEYS5) IDX[k] = { name: SUBS[SUB5[k]].name, full: SUBS[SUB5[k]].name, what: SUBS[SUB5[k]].what };
  const AGES = ['13–15세', '16–19세', '20–29세', '30–39세', '40–49세', '50–59세', '60–69세', '70세 이상'];
  const AGEOFF = { FR: [-.45, -.15, 0, -.1, -.3, -.55, -.85, -1.2], VS: [-.45, -.15, 0, -.1, -.3, -.55, -.85, -1.2], VR: [-.4, -.15, 0, 0, -.05, -.15, -.3, -.5], WM: [-.3, -.1, 0, -.05, -.15, -.3, -.45, -.7], PS: [-.3, 0, 0, -.2, -.5, -.8, -1.1, -1.5] };
  for (const k of KEYS5) AGEOFF[k] = AGEOFF.FR;

  function makeItem(sub, lvl, seed) {
    const it = SUBS[sub].L[lvl];
    for (let t = 0; t < 600; t++) {
      const R = RNG(seed + t * 7919);
      try {
        const g = it.g(R);
        let ord;
        if (g.sorted) ord = range(g.opts.length).sort((a, b) => +g.opts[a] - +g.opts[b]);
        else { ord = R.shuf(range(g.opts.length)); if (g.pinLast) { const pi = g.opts.indexOf(g.pinLast); if (pi >= 0) ord = [...ord.filter(i => i !== pi), pi]; } }
        const ai = g.ansVal !== undefined ? g.opts.indexOf(g.ansVal) : 0;
        if (ai < 0 || new Set(g.opts).size !== g.opts.length) throw new Error('opts');
        return { sub, lvl, seed, b: it.b, a: it.a, c: it.c, q: g.q, fig: g.fig, kind: g.kind, exp: g.exp, opts: ord.map(i => g.opts[i]), ans: ord.indexOf(ai), raw: g.raw };
      } catch (e) { if (t === 599) throw e; }
    }
  }

  /* ---------- 채점 ---------- */
  const GRID = range(161).map(i => -4 + i * .05);
  const P3 = (it, t) => it.c + (1 - it.c) / (1 + Math.exp(-1.7 * it.a * (t - it.b)));
  // psd: 사전분포 표준편차. 문항이 아주 적은 5분 검사는 평균 쪽으로 지나치게 끌리지 않게 조금 넓게 씁니다.
  function eap(items, psd = 1) {
    let sw = 0, st = 0, st2 = 0;
    for (const t of GRID) { let L = Math.exp(-(t ** 2) / (2 * psd * psd)); for (const it of items) { const p = P3(it, t); L *= it.u ? p : 1 - p; } sw += L; st += L * t; st2 += L * t * t; }
    const m = st / sw; return { t: m, se: Math.sqrt(Math.max(st2 / sw - m * m, 0)) };
  }
  function info(it, t) { const P = P3(it, t), Q = 1 - P, k = 1.7 * it.a; return k * k * (Q / P) * ((P - it.c) / (1 - it.c)) ** 2; }
  function nextLevel(sub, log, seed, plan) {
    const L = SUBS[sub].L, idx = SUBS[sub].idx, R = RNG(seed), pl = plan || {}, psd = pl.psd || 1;
    const mine = log.filter(r => SUBS[r.sub].idx === idx).map(r => ({ ...SUBS[r.sub].L[r.lvl], u: r.ok }));
    const all = log.map(r => ({ ...SUBS[r.sub].L[r.lvl], u: r.ok }));
    const t0 = pl.t0 !== undefined ? pl.t0 : -0.8;
    const th = mine.length >= 2 ? eap(mine, psd).t : all.length ? eap(all, psd).t : t0;
    const target = log.length === 0 ? t0 : th;
    const used = log.filter(r => r.sub === sub).map(r => r.lvl), last = used[used.length - 1];
    let cand = L.map((it, i) => ({ i, v: info(it, target) }));
    if (SUBS[sub].bank) cand = cand.filter(x => !used.includes(x.i));
    else if (pl.uniq) { const rec = used.slice(-(L.length - 4)); cand = cand.filter(x => !rec.includes(x.i)); }
    else if (cand.length > 2) cand = cand.filter(x => x.i !== last);
    cand.sort((a, b) => b.v - a.v);
    return (cand.length > 1 && R.f() < .35 ? cand[1] : cand[0]).i;
  }
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); };
  const Phi = z => .5 * (1 + erf(z / Math.SQRT2));
  const comp = (zs, r) => zs.reduce((s, z) => s + z, 0) / Math.sqrt(zs.length + zs.length * (zs.length - 1) * r);
  const CLS = [[130, '최우수', '2.2%', '130 이상'], [120, '우수', '6.7%', '120–129'], [110, '평균 상', '16.1%', '110–119'], [90, '평균', '50.0%', '90–109'], [80, '평균 하', '16.1%', '80–89'], [70, '경계선', '6.7%', '70–79'], [-1e9, '매우 낮음', '2.2%', '69 이하']];
  const cls = v => CLS.find(c => v >= c[0])[1];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wstart = (plan, s) => (plan.ws && plan.ws[s]) || SUBS[s].start;
  // per: 길이마다 푸는 횟수. 2번이면 맞힌 수의 절반, 1번이면 맞힌 수만큼 늘어난 길이가 기억 폭입니다.
  function wmSpan(res, start, per = 2) { return start - 1 + res.filter(r => r.ok).length / per; }
  function score(S) {
    const plan = planOf(S), age = S.age, idx = {}, subs = {}, psd = plan.psd || 1;
    const items = S.log.map(r => ({ ...SUBS[r.sub].L[r.lvl], u: r.ok ? 1 : 0, sub: r.sub, rt: r.rt, to: r.to }));
    const v5 = S.pv >= 5, keys = v5 ? KEYS5 : ['FR', 'VS', 'VR', 'WM', 'PS'];
    for (const k of v5 ? KEYS5 : ['FR', 'VS', 'VR']) {
      const its = items.filter(x => SUBS[x.sub].idx === k), e = eap(its, psd);
      idx[k] = { z: e.t - AGEOFF[k][age], se: e.se, theta: e.t, n: its.length, k: its.filter(x => x.u).length };
    }
    for (const s of plan.order) {
      const D = SUBS[s];
      if (D.kind === 'cat') { const its = items.filter(x => x.sub === s), e = eap(its, psd); subs[s] = { z: e.t - AGEOFF[D.idx][age], raw: `${its.filter(x => x.u).length}/${its.length}`, top: its.length ? Math.max(...its.filter(x => x.u).map(x => x.b), -9) : -9 }; }
      else if (D.kind === 'wm') { const r = S.res[s]; if (!r) continue; const sp = wmSpan(r.trials, wstart(plan, s), plan.wper || 2), nm = (plan.wnorm && plan.wnorm[s]) || D.norm; subs[s] = { z: (sp - nm[0]) / nm[1] - AGEOFF.WM[age], raw: (m => m ? `최장 ${m}자리` : '통과 없음')(r.trials.filter(t => t.ok).reduce((m, t) => Math.max(m, t.len), 0)), span: sp }; }
      else { const r = S.res[s]; if (!r) continue; const T = plan.t[s], [m, sd] = D.norm[T], net = Math.max(0, r.ok - r.bad); subs[s] = { z: (net - m) / sd - AGEOFF.PS[age], raw: `${r.ok}개 정답, ${r.bad}개 오류`, net, ok: r.ok, bad: r.bad }; }
      subs[s].scaled = clamp(Math.round(10 + 3 * subs[s].z), 1, 19);
    }
    if (!v5) for (const k of ['WM', 'PS']) { const zs = plan.order.filter(s => SUBS[s].idx === k && subs[s]).map(s => subs[s].z); idx[k] = { z: zs.length ? comp(zs, .6) : 0, se: Math.sqrt(1 - plan.rel[k]) }; }
    for (const k of keys) { const v = idx[k]; v.score = clamp(Math.round(100 + 15 * v.z), 40, 160); v.sep = 15 * v.se; v.lo = clamp(Math.round(100 + 15 * (v.z - 1.96 * v.se)), 40, 160); v.hi = clamp(Math.round(100 + 15 * (v.z + 1.96 * v.se)), 40, 160); v.pct = Phi(v.z) * 100; v.cls = cls(v.score); }
    const compo = (ks, r) => { const z = comp(ks.map(k => idx[k].z), r), se = Math.sqrt(ks.reduce((s, k) => s + idx[k].se ** 2, 0)) / Math.sqrt(ks.length + ks.length * (ks.length - 1) * r), sc = clamp(Math.round(100 + 15 * z), 40, 160); return { z, se, score: sc, sep: 15 * se, lo: clamp(Math.round(100 + 15 * (z - 1.96 * se)), 40, 160), hi: clamp(Math.round(100 + 15 * (z + 1.96 * se)), 40, 160), pct: Phi(z) * 100, cls: cls(sc) }; };
    // 버전 5의 IQ는 모든 문항을 한꺼번에 놓고 추정합니다. 문항이 많은 행렬 추론의 비중이 자연히 가장 큽니다.
    const joint = () => { const e = eap(items, psd), z = e.t - AGEOFF.FR[age], q = v => clamp(Math.round(100 + 15 * v), 40, 160), sc = q(z); return { z, se: e.se, score: sc, sep: 15 * e.se, lo: q(z - 1.96 * e.se), hi: q(z + 1.96 * e.se), pct: Phi(z) * 100, cls: cls(sc) }; };
    const FSIQ = v5 ? joint() : compo(keys, .5), GAI = v5 ? null : compo(['FR', 'VS', 'VR'], .55), CPI = v5 ? null : compo(['WM', 'PS'], .45);
    const mean = keys.reduce((s, k) => s + idx[k].score, 0) / 5, mse = keys.reduce((s, k) => s + idx[k].sep ** 2, 0) / 25;
    const disc = keys.map(k => { const d = idx[k].score - mean, crit = 1.96 * Math.sqrt(idx[k].sep ** 2 + mse); return { k, d, crit, sw: d >= crit ? 'S' : d <= -crit ? 'W' : '' }; });
    const gc = v5 ? null : { d: GAI.score - CPI.score, crit: 1.96 * Math.sqrt(GAI.sep ** 2 + CPI.sep ** 2) };
    let l0 = 0, E = 0, V = 0;
    items.forEach(it => { const t = idx[SUBS[it.sub].idx].theta, p = P3(it, t), q = 1 - p, lg = Math.log(p / q); l0 += it.u ? Math.log(p) : Math.log(q); E += p * Math.log(p) + q * Math.log(q); V += p * q * lg * lg; });
    const lz = V > 0 ? (l0 - E) / Math.sqrt(V) : 0;
    const rapid = items.filter(x => !x.to && x.rt < 2500).length, timeouts = items.filter(x => x.to).length;
    const psAtt = ['SS', 'CD'].reduce((s, k) => s + (subs[k] ? subs[k].ok + subs[k].bad : 0), 0), psBad = ['SS', 'CD'].reduce((s, k) => s + (subs[k] ? subs[k].bad : 0), 0);
    return { idx, subs, FSIQ, GAI, CPI, disc, gc, lz, rapid, timeouts, psErr: psAtt ? psBad / psAtt : 0, n: items.length, k: items.filter(x => x.u).length };
  }

  /* ---------- 작업기억·처리속도 재료 ---------- */
  function wmSeq(mode, len, seed) {
    const R = RNG(seed), s = [];
    if (mode === 's') return R.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, len);
    while (s.length < len) { const d = 1 + R.i(9); if (d !== s[s.length - 1]) s.push(d); }
    return s;
  }
  const wmKey = (mode, seq) => mode === 'f' ? seq.join('') : mode === 'b' ? seq.slice().reverse().join('') : seq.slice().sort((a, b) => a - b).join('');
  const LSEG = []; { const P = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) P.push([x, y]); for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const [a, b] = [P[i], P[j]]; if (Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1) LSEG.push([a, b]); } }
  function glyphs(seed, n) {
    const R = RNG(seed), out = [];
    for (let t = 0; t < 20000 && out.length < n; t++) {
      const g = R.shuf(range(LSEG.length)).slice(0, 3).sort((a, b) => a - b);
      const pts = g.flatMap(i => LSEG[i].map(p => p.join())), cnt = {}; pts.forEach(p => cnt[p] = (cnt[p] || 0) + 1);
      const conn = g.every(i => LSEG[i].some(p => cnt[p.join()] > 1));
      if (!conn) continue;
      if (out.some(o => o.filter(x => g.includes(x)).length > 1)) continue;
      out.push(g);
    }
    return out;
  }
  const glyphSVG = g => `<svg viewBox="0 0 40 40" aria-hidden="true">${g.map(i => { const [a, b] = LSEG[i]; return `<line class="gl" x1="${8 + a[0] * 12}" y1="${8 + a[1] * 12}" x2="${8 + b[0] * 12}" y2="${8 + b[1] * 12}"/>`; }).join('')}</svg>`;
  function ssTrial(seed, nG) { const R = RNG(seed), t = R.shuf(range(nG)).slice(0, 2), yes = R.chance(.5), others = R.shuf(range(nG).filter(i => !t.includes(i))).slice(0, yes ? 4 : 5); const s = yes ? R.shuf([...others, R.pick(t)]) : others; return { t, s, yes }; }

  root.IQE_dih = dihOpts;
  root.IQE = { RNG, SUBS, PLAN, PLAN2, PLAN3, PLAN4, KEYS5, planOf, wstart, IDX, AGES, AGEOFF, CLS, cls, makeItem, nextLevel, score, eap, P3, Phi, shp, C100, matrixSVG, cellSVG, wmSeq, wmKey, wmSpan, glyphs, glyphSVG, ssTrial, info,
    _t: { MX, SER, ROT, predictions, genMatrix, genSeries, genOrder, genSyl, genTT, genFold, genNet, foldNet, polyo, DIH, normKey, sylModels, stEval, allStatements, ttEval, AN, LSEG } };
})(typeof window !== 'undefined' ? window : globalThis);
