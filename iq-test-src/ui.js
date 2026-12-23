{
  const E = window.IQE, Z = window.IQC, SUBS = E.SUBS, PLAN = E.PLAN, IDX = E.IDX, KEY = 'iq-test-v2', FAST = !!window.__IQ_FAST;
  const KEYS4 = ['FR', 'VS', 'VR', 'WM', 'PS'], KEYS5 = E.KEYS5, ISH = { MA: 'square', FA: 'triangle', OD: 'star', NS: 'circle', CN: 'cross', FR: 'triangle', VS: 'square', VR: 'circle', WM: 'hexagon', PS: 'diamond' };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => Date.now();
  const hs = (...a) => a.reduce((h, x) => Math.imul(h ^ (x >>> 0), 2654435761) >>> 0, 2166136261);
  const newSeed = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0] >>> 1; } catch (e) { return Math.floor(Math.random() * 2147483647); } };
  const fresh = () => ({ v: 2, pv: 5, phase: 'intro', mode: 'quick', age: -1, name: '', seed: 0, start: 0, end: 0, si: 0, stage: 'inst', log: [], cur: null, res: {}, wm: null, via: 'direct', sent: false });
  const HKEY = 'iq-hist-v1', ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  const hist = () => { try { const a = JSON.parse(localStorage.getItem(HKEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x.c === 'string' && x.iq) : []; } catch (e) { return []; } };
  const setHist = a => { try { if (a.length) localStorage.setItem(HKEY, JSON.stringify(a.slice(0, 30))); else localStorage.removeItem(HKEY); } catch (e) {} };
  let S = fresh(), sending = false, timer = null, ros = [], resolver = null, tos = [], ps = null, view = '', curItem = null, wmIn = null, hero = null, shared = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const valid = d => d && d.v === 2 && ['intro', 'run', 'result'].includes(d.phase) && Array.isArray(d.log) && !!E.planOf(d);
  const load = d => { if (valid(d)) return d; try { const x = JSON.parse(localStorage.getItem(KEY) || 'null'); if (valid(x)) return x; } catch (e) {} return fresh(); };
  const P = () => E.planOf(S), sub = () => P().order[S.si];
  const later = (f, ms) => tos.push(setTimeout(f, ms));
  function stopAll() { clearInterval(timer); timer = null; tos.forEach(clearTimeout); tos = []; if (ps) { clearInterval(ps.iv); ps = null; } ros.forEach(r => r.disconnect()); ros = []; }
  const mmss = ms => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}분 ${String(t % 60).padStart(2, '0')}초`; };
  const ymd = t => { const d = new Date(t); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
  const icon = k => `<svg viewBox="0 0 60 60" aria-hidden="true">${E.shp(ISH[k], 30, ISH[k] === 'triangle' ? 26 : 30, 22, 'l')}</svg>`;
  const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); };
  const pctT = p => p >= 99.9 ? '99.9+' : p < .1 ? '0.1 미만' : p < 1 || p > 99 ? p.toFixed(1) : String(Math.round(p));
  const topT = p => { const up = p >= 50, t = up ? 100 - p : p, v = t < .1 ? '0.1% 미만' : t < 1 ? t.toFixed(1) + '%' : Math.round(t) + '%'; return (up ? '상위 ' : '하위 ') + v; };

  /* ---------- 공유 링크 ---------- */
  const B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', EPOCH = Date.UTC(2020, 0, 1);
  function toCode(bytes) { let n = 1n; for (const b of bytes) n = (n << 8n) | BigInt(b); let s = ''; while (n > 0n) { s = B62[Number(n % 62n)] + s; n /= 62n; } return s; }
  function fromCode(s) { let n = 0n; for (const c of s) { const v = B62.indexOf(c); if (v < 0) throw new Error('char'); n = n * 62n + BigInt(v); } const out = []; while (n > 1n) { out.unshift(Number(n & 255n)); n >>= 8n; } if (n !== 1n) throw new Error('sentinel'); return out; }
  function pack(T) {
    const b = [T.pv >= 5 ? 5 : T.pv >= 4 ? 4 : T.pv >= 3 ? 3 : 2, (T.mode === 'full' ? 1 : T.mode === 'mini' ? 16 : 0) | (T.age << 1)], sd = T.seed >>> 0;
    b.push(sd >>> 24 & 255, sd >>> 16 & 255, sd >>> 8 & 255, sd & 255);
    const day = Math.max(0, Math.floor((T.start - EPOCH) / 864e5)), used = Math.min(65535, Math.round(((T.end || T.start) - T.start) / 2000));
    b.push(day >> 8 & 255, day & 255, used >> 8 & 255, used & 255);
    let nm = [...new TextEncoder().encode((T.name || '').slice(0, 20))]; if (nm.length > 60) nm = []; b.push(nm.length, ...nm);
    // 버전 4부터: 수준 5비트(32단계)와 응답 3비트. 응답이 없으면 응답 칸에 시간 초과 여부를 넣습니다.
    const v4 = T.pv >= 4;
    for (const r of T.log) { const nul = r.resp === null, rp = nul ? (r.to ? 1 : 0) : r.resp; b.push(v4 ? (r.lvl & 31) | ((rp & 7) << 5) : (r.lvl & 15) | (((nul ? 0 : r.resp) & 7) << 4) | (r.to ? 128 : 0), Math.min(127, Math.round(r.rt / 500)) | (nul ? 128 : 0)); }
    for (const s of E.planOf(T).order) {
      const D = SUBS[s];
      if (D.kind === 'wm') { const t = (T.res[s] && T.res[s].trials) || []; let bits = 0; t.forEach((x, i) => { if (x.ok) bits |= 1 << i; }); b.push(t.length, bits >> 8 & 255, bits & 255); }
      else if (D.kind === 'ps') { const r = T.res[s] || { ok: 0, bad: 0 }; b.push(Math.min(255, r.ok), Math.min(255, r.bad)); }
    }
    b.push(b.reduce((s, x) => s + x, 0) & 255);
    return toCode(b);
  }
  function unpack(code) {
    const b = fromCode(code), cs = b.pop(); if ((b.reduce((s, x) => s + x, 0) & 255) !== cs) throw new Error('checksum');
    let p = 0; const rd = () => { if (p >= b.length) throw new Error('short'); return b[p++]; };
    const pv = rd(); if (pv < 2 || pv > 5) throw new Error('ver');
    const ma = rd(), mode = ma & 16 ? 'mini' : ma & 1 ? 'full' : 'quick', age = (ma >> 1) & 7; if (ma > 31 || (ma & 17) === 17) throw new Error('mode');
    const seed = ((rd() << 24) >>> 0) + (rd() << 16) + (rd() << 8) + rd();
    const day = (rd() << 8) + rd(), used = ((rd() << 8) + rd()) * 2000, nl = rd(), nb = []; for (let i = 0; i < nl; i++) nb.push(rd());
    const name = new TextDecoder().decode(new Uint8Array(nb)).slice(0, 20), start = EPOCH + day * 864e5 + 12 * 36e5, plan = E.planOf({ pv, mode }), log = [], res = {};
    if (!plan) throw new Error('plan');
    for (const [bi, s] of plan.order.entries()) {
      const D = SUBS[s]; if (D.kind !== 'cat') continue;
      for (let i = 0; i < (plan.blk ? plan.blk[bi] : plan.n[s]); i++) {
        const b1 = rd(), b2 = rd(), lvl = pv >= 4 ? b1 & 31 : b1 & 15; if (lvl >= D.L.length) throw new Error('lvl');
        const nul = !!(b2 & 128), rbits = pv >= 4 ? (b1 >> 5) & 7 : (b1 >> 4) & 7, resp = nul ? null : rbits, seedI = hs(seed, log.length, lvl, 13), it = E.makeItem(s, lvl, seedI);
        if (resp !== null && resp >= it.opts.length) throw new Error('resp');
        log.push({ sub: s, lvl, seed: seedI, resp, ok: resp !== null && resp === it.ans, rt: (b2 & 127) * 500, to: pv >= 4 ? nul && rbits === 1 : !!(b1 & 128) });
      }
    }
    for (const s of plan.order) {
      const D = SUBS[s];
      if (D.kind === 'wm') { const n = rd(), bits = (rd() << 8) + rd(); if (n > 16) throw new Error('wm'); res[s] = { trials: Array.from({ length: n }, (_, i) => ({ len: E.wstart(plan, s) + Math.floor(i / (plan.wper || 2)), ok: !!(bits >> i & 1), seq: '', resp: '' })) }; }
      else if (D.kind === 'ps') res[s] = { ok: rd(), bad: rd() };
    }
    if (p !== b.length) throw new Error('extra');
    return { v: 2, pv, phase: 'result', mode, age, name, seed, start, end: start + used, si: 0, stage: 'inst', log, res, cur: null, wm: null };
  }
  const baseURL = () => location.href.split('#')[0];
  // 워커가 있는 실제 사이트에서는 /r/<IQ>/<코드> 주소를 써서 카톡 미리보기에 점수와 동물이 뜨게 합니다.
  const SHARE_PATH = /\/r\/(\d{2,3})\/([0-9A-Za-z]{8,600})\/?$/;
  const rootPath = () => location.pathname.replace(/\/r\/[^]*$/, '/').replace(/[^/]*$/, '');
  const pathMode = () => document.documentElement.dataset.share === 'path' && /^https?:$/.test(location.protocol);
  // 저장 주소: Cloudflare에서는 같은 사이트, 다른 곳(GitHub Pages)에서는 iq-api 메타 태그에 적힌 주소.
  const apiBase = () => { if (pathMode()) return location.origin + rootPath(); const u = ((document.querySelector('meta[name=iq-api]') || {}).content || '').trim(); return /^https?:\/\//.test(u) && /^https?:$/.test(location.protocol) ? u.replace(/\/*$/, '/') : ''; };
  if (apiBase()) document.documentElement.setAttribute('data-save', '');
  const linkOf = (T, iq) => pathMode() ? `${location.origin}${rootPath()}r/${iq}/${pack(T)}` : baseURL() + '#r-' + pack(T);

  /* ---------- 공통 ---------- */
  function opsHtml(it, sel, rev) {
    return it.opts.map((o, j) => {
      let cl = 'op'; if (!rev && sel === j) cl += ' sel'; if (rev && j === it.ans) cl += ' ok'; else if (rev && sel === j) cl += ' no';
      const body = it.kind === 'num' ? `<span class="num">${o}</span>` : it.kind === 'txt' ? `<span class="tx">${o}</span>` : o;
      return `<button type="button" class="${cl}" data-j="${j}"${rev ? ' disabled' : ''} aria-pressed="${sel === j}" aria-label="${j + 1}번 보기${rev && j === it.ans ? ', 정답' : ''}"><span class="bb">${j + 1}</span>${body}</button>`;
    }).join('');
  }
  function bar(label, right, frac) {
    const N = P().order.length, pct = P().blk ? S.log.length / P().blk.reduce((a, x) => a + x, 0) * 100 : (S.si + (frac || 0)) / N * 100;
    return `<div class="bar"><div class="barin"><span class="sec">${label}</span><span class="cnt" id="cnt">${right || ''}</span><span class="tm" id="tm" hidden></span><button type="button" class="qlnk" id="quit">그만두기</button></div><div class="prog"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
  }
  function ask(t, p, yes) { $('#mt').textContent = t; $('#mp').textContent = p; $('#myes').textContent = yes; $('#modal').hidden = false; $('#myes').focus(); return new Promise(r => { resolver = r; }); }
  function closeModal(v) { $('#modal').hidden = true; if (resolver) { const r = resolver; resolver = null; r(v); } }
  function layout(ph) { $('#intro').hidden = ph !== 'intro'; $('#info').hidden = ph !== 'intro'; $('#plate').hidden = ph !== 'intro'; $('#mast').hidden = ph === 'run'; $('#run').hidden = ph !== 'run'; $('#result').hidden = ph !== 'result'; $('#foot').hidden = ph === 'run'; }
  function show() {
    stopAll(); view = ''; shared = null;
    layout(S.phase);
    if (S.phase === 'run') runView(); else if (S.phase === 'result') drawResult(S, false); else drawIntro();
    window.scrollTo(0, 0);
  }
  function route() {
    const h = location.hash, pm = location.pathname.match(SHARE_PATH);
    const code = h.startsWith('#r-') ? h.slice(3) : pm ? pm[2] : null;
    if (code) {
      let T = null; try { T = unpack(code); } catch (e) { T = null; }
      if (T) {
        stopAll(); view = ''; shared = T; layout('result'); drawResult(T, true); window.scrollTo(0, 0); ss('iq-via', 'share');
        const iq = E.score(T).FSIQ.score;
        if (pm && !h && +pm[1] !== iq) { try { history.replaceState(null, '', `${rootPath()}r/${iq}/${code}`); } catch (e) {} }
        return;
      }
      if (pm && !h) { try { history.replaceState(null, '', rootPath()); } catch (e) {} }
      show(); const n = document.createElement('p'); n.className = 'err'; n.textContent = '공유 링크를 읽지 못했어요. 링크가 중간에 잘리지 않았는지 확인해 주세요.'; $('.lede').after(n); return;
    }
    show();
  }
  function clearHash() { try { history.replaceState(null, '', (SHARE_PATH.test(location.pathname) ? rootPath() : location.pathname) + location.search); } catch (e) { location.hash = ''; } }

  /* ---------- 첫 화면 ---------- */
  const FIVE = { MA: '회전과 이동, 선 겹치기와 지우기, 개수와 크기 변화', FA: '색 반전, 뒤집기, 안팎 바꾸기, 돌리기', OD: '거울상, 변의 수, 선의 교차점, 대칭', NS: '일정한 차이와 배수, 번갈아 나오는 두 규칙', CN: '접었을 때 만들 수 있는 것과 없는 것' };
  function drawIntro() {
    if (!hero) newHero(); else renderHero();
    bell('#pcurve', { regions: true });
    $('#five').innerHTML = KEYS5.map(k => `<li>${icon(k)}<div><b>${IDX[k].name}</b><small>${FIVE[k]}</small></div><span>${IDX[k].what}</span></li>`).join('');
    if (S.age >= 0) $('#age').value = String(S.age);
    $('#nm').value = S.name || '';
    const m = document.querySelector(`input[name=mode][value=${S.mode}]`); if (m) m.checked = true;
    drawHist();
  }
  function drawHist() {
    const box = $('#hist'); if (!box) return; const a = hist();
    box.hidden = !a.length; if (!a.length) { box.innerHTML = ''; return; }
    const href = x => pathMode() ? `${rootPath()}r/${x.iq}/${x.c}` : `#r-${x.c}`;
    box.innerHTML = `<div class="hhd"><h2 class="dsp">내 지난 결과</h2><button type="button" class="lnk" id="hclr">기록 지우기</button></div>
      <ul>${a.map(x => { const t = Z.TIERS.find(y => y.k === x.k) || Z.tierOf(x.iq); return `<li><a href="${esc(href(x))}"><i style="background:${t.bg}">${Z.charSVG(t.k)}</i><b>${x.iq}</b><span>${esc(t.name)}<small>${ymd(x.t)} ${(PLAN[x.m] || E.PLAN2[x.m] || PLAN.quick).name}</small></span><em>보기</em></a></li>`; }).join('')}</ul>
      <p class="small">이 기기에만 저장된 기록입니다.</p>`;
  }
  function newHero() { const lv = [2, 3, 4, 5][Math.floor(Math.random() * 4)]; hero = { it: E.makeItem('MR', lv, newSeed()), sel: null }; renderHero(); }
  function renderHero() {
    const it = hero.it, done = hero.sel !== null;
    $('#hp').innerHTML = `${it.fig}<div class="hpo ops">${it.opts.map((o, j) => `<button type="button" class="op${done ? (j === it.ans ? ' ok' : j === hero.sel ? ' no' : '') : ''}" data-h="${j}"${done ? ' disabled' : ''} aria-label="${j + 1}번 보기"><span class="bb">${j + 1}</span>${o}</button>`).join('')}</div><p class="hfb" aria-live="polite">${done ? (hero.sel === it.ans ? `<b>정답이에요.</b> ${it.exp}` : `<b>아쉬워요.</b> '정답'이라고 표시된 것이 답이에요. ${it.exp}`) : '가로줄과 세로줄의 규칙을 찾아 ? 칸에 들어갈 그림을 고르세요.'}</p>`;
  }

  /* ---------- 진행 ---------- */
  function runView() {
    stopAll();
    const id = sub(); if (!id) { finishAll(); return; }
    const D = SUBS[id];
    // 두 번째로 만나는 유형은 설명 없이 바로 이어서 냅니다.
    if (S.stage === 'inst' && P().blk && S.log.some(r => r.sub === id)) { S.stage = 'item'; save(); }
    if (S.stage === 'inst') instView(id, D);
    else if (D.kind === 'cat') itemView(id, D);
    else if (D.kind === 'wm') wmView(id, D);
    else psView(id, D);
  }
  function instView(id, D) {
    view = 'inst';
    let body = '', rules = '', btn = '시작하기';
    if (D.kind === 'cat') {
      const ex = E.makeItem(id, 0, 9000 + id.charCodeAt(0) * 31 + id.charCodeAt(1));
      body = `<div class="exbox"><p class="exl">예시 문제, 점수에 들어가지 않습니다</p><p class="q2">${ex.q}</p>${ex.fig ? `<div class="fig0">${ex.fig}</div>` : ''}<div class="ops k-${ex.kind}">${opsHtml(ex, ex.ans, true)}</div><p class="ex"><b>풀이</b>${ex.exp}</p></div>`;
      rules = `${P().blk ? `모두 ${P().n[id]}문항이고 다른 유형과 번갈아 나와요. ` : `${P().n[id]}문항, `}문항마다 ${D.lim}초 안에 풀어요. 맞히면 더 어려운 문제가, 틀리면 더 쉬운 문제가 나옵니다. 답을 확정하면 되돌릴 수 없고, 모르겠으면 "잘 모르겠어요"를 누르세요.`;
    } else if (D.kind === 'wm') {
      const ans = E.wmKey(D.mode, [3, 8, 2]).split('').join(' ');
      rules = `숫자가 하나씩 나타났다 사라져요. 다 나온 뒤 ${D.mode === 'f' ? '본 순서 그대로' : D.mode === 'b' ? '거꾸로, 마지막 숫자부터' : '작은 수부터 차례로'} 입력하세요. ${(P().wper || 2) === 1 ? `${E.wstart(P(), id)}자리부터 시작해 한 자리씩 늘어나고, 한 번 틀리면 끝납니다.` : `${E.wstart(P(), id)}자리부터 시작하고 길이마다 두 번씩 나오며, 같은 길이를 두 번 다 틀리면 끝납니다.`}`;
      body = `<div class="exbox"><p class="exl">예시</p><p style="margin:0">3, 8, 2가 차례로 나오면 <b>${ans}</b>를 입력합니다.</p></div>`;
      btn = (P().noprac || []).includes(id) ? '시작하기' : '연습해 보기';
    } else {
      rules = `${P().t[id]}초 동안 최대한 많이 푸세요. 빠르기와 정확함이 둘 다 중요해요. 틀린 답은 맞힌 개수에서 빠지니 찍지 마세요.`;
      body = `<div class="exbox"><p class="exl">푸는 법</p><p style="margin:0">${D.task === 'search' ? '파란 칸의 기호 두 개 중 하나라도 오른쪽 다섯 개 안에 똑같이 있으면 <b>있다</b>, 없으면 <b>없다</b>를 누릅니다. 키보드로는 ←가 있다, →가 없다입니다.' : '위 표에서 가운데 숫자와 짝인 기호를 찾아 아래에서 고릅니다. 표는 계속 보여요.'}</p></div>`;
      btn = '연습해 보기';
    }
    $('#run').innerHTML = bar(D.name, P().blk ? `유형 ${S.si + 1} / ${KEYS5.length}` : `${S.si + 1} / ${P().order.length}`) + `<div class="tst inst"><p class="idx">${icon(D.idx)}${IDX[D.idx].full}</p><h2 class="dsp">${D.name}</h2><p class="lead2">${D.what}</p><p class="rules2">${rules}</p>${body}<div class="nav"><button type="button" class="btn pri" id="go">${btn}</button></div></div>`;
  }
  const limMs = D => (FAST ? 4 : D.lim) * 1000;
  function itemView(id, D) {
    view = 'item';
    if (!S.cur || S.cur.sub !== id) { const lvl = E.nextLevel(id, S.log, hs(S.seed, S.log.length, 7), P()); S.cur = { sub: id, lvl, seed: hs(S.seed, S.log.length, lvl, 13), t0: now(), sel: null }; save(); }
    curItem = E.makeItem(id, S.cur.lvl, S.cur.seed);
    const done = S.log.filter(r => r.sub === id).length, n = P().n[id];
    $('#run').innerHTML = bar(D.name, P().blk ? `${S.log.length + 1} / ${P().blk.reduce((a, x) => a + x, 0)}` : `${done + 1} / ${n}`, done / n) + `<div class="tst"><div class="tline" id="tl" aria-hidden="true"><i id="pi" style="width:100%"></i></div><h2 class="q">${curItem.q}</h2>${curItem.fig ? `<div class="fig0">${curItem.fig}</div>` : ''}<div class="ops k-${curItem.kind}" id="ops">${opsHtml(curItem, S.cur.sel, false)}</div><div class="nav"><button type="button" class="btn line" id="skip">잘 모르겠어요</button><button type="button" class="btn pri" id="ok"${S.cur.sel === null ? ' disabled' : ''}>답 확정</button></div></div>`;
    $('#tm').hidden = false; tickItem(); timer = setInterval(tickItem, 250);
  }
  function tickItem() {
    if (!S.cur || view !== 'item') return;
    const L = limMs(SUBS[S.cur.sub]), left = L - (now() - S.cur.t0);
    if (left <= 0) { submitItem(null, true); return; }
    const tm = $('#tm'), pi = $('#pi'); if (!tm || !pi) return;
    tm.textContent = Math.ceil(left / 1000) + '초'; tm.classList.toggle('warn', left < 10000); pi.style.width = (left / L * 100).toFixed(1) + '%'; $('#tl').classList.toggle('warn', left < 10000);
  }
  function pickItem(j) { if (!S.cur) return; S.cur.sel = j; save(); $$('#ops .op').forEach((b, k) => { b.classList.toggle('sel', k === j); b.setAttribute('aria-pressed', k === j); }); $('#ok').disabled = false; }
  function submitItem(resp, to) {
    if (!S.cur) return;
    const c = S.cur, it = curItem && curItem.seed === c.seed ? curItem : E.makeItem(c.sub, c.lvl, c.seed);
    S.log.push({ sub: c.sub, lvl: c.lvl, seed: c.seed, resp, ok: resp !== null && resp === it.ans, rt: now() - c.t0, to: !!to }); S.cur = null;
    const bk = P().blk;
    if (bk ? S.log.length >= bk.slice(0, S.si + 1).reduce((a, x) => a + x, 0) : S.log.filter(r => r.sub === c.sub).length >= P().n[c.sub]) { S.si++; S.stage = 'inst'; }
    save(); runView(); window.scrollTo(0, 0);
  }
  function wmView(id, D) {
    const prac = S.stage === 'prac';
    const st = E.wstart(P(), id), per = P().wper || 2;
    if (!S.wm || S.wm.sub !== id) S.wm = { sub: id, len: st, trial: 0, trials: [], n: 0 };
    const W = S.wm, len = prac ? 2 : W.len, seq = E.wmSeq(D.mode, len, hs(S.seed, id.charCodeAt(0), id.charCodeAt(1), W.n++, prac ? 77 : 1)); save();
    $('#run').innerHTML = bar(D.name, prac ? '연습' : per === 1 ? `${len}자리` : `${len}자리, ${W.trial + 1}번째`, prac ? 0 : Math.min(.95, (len - st) / (D.max - st + 1))) + `<div class="tst"><div class="dd" aria-live="polite"><span id="dg"><small>준비</small></span></div><p class="cap" style="text-align:center">숫자를 잘 보세요</p></div>`;
    view = 'wmshow';
    const on = FAST ? 30 : 700, off = FAST ? 15 : 150; let t = FAST ? 40 : 700;
    seq.forEach(d => { later(() => { const g = $('#dg'); if (g) g.textContent = d; }, t); t += on; later(() => { const g = $('#dg'); if (g) g.textContent = ''; }, t); t += off; });
    later(() => wmInput(id, D, seq, prac), t + (FAST ? 10 : 250));
  }
  function wmInput(id, D, seq, prac) {
    view = 'wmin'; wmIn = { id, D, seq, prac, v: [] };
    const hint = D.mode === 'f' ? '본 순서대로' : D.mode === 'b' ? '거꾸로' : '작은 수부터';
    $('#run').querySelector('.tst').innerHTML = `<p class="q" style="text-align:center">숫자 ${seq.length}개를 <b>${hint}</b> 입력하세요</p><div class="slots" id="slots"></div><div class="fb" id="fb"></div><div class="kp" id="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}<button type="button" class="sm" data-k="del">지우기</button><button type="button" class="sm" data-k="clr">처음부터</button><button type="button" class="act" data-k="ok" disabled>확인</button></div>`;
    wmDraw();
  }
  function wmDraw() { const w = wmIn; $('#slots').innerHTML = w.seq.map((_, i) => `<i class="${i < w.v.length ? 'on' : ''}">${w.v[i] ?? ''}</i>`).join(''); $('#kp [data-k=ok]').disabled = w.v.length !== w.seq.length; }
  function wmKey(k) {
    const w = wmIn; if (!w || view !== 'wmin') return;
    if (k === 'del') w.v.pop(); else if (k === 'clr') w.v = []; else if (k === 'ok') { if (w.v.length === w.seq.length) wmDone(); return; } else if (w.v.length < w.seq.length) w.v.push(+k);
    wmDraw();
  }
  function wmDone() {
    const w = wmIn, D = w.D, key = E.wmKey(D.mode, w.seq), ok = w.v.join('') === key; view = 'wmfb';
    if (w.prac) {
      const fb = $('#fb'); fb.className = 'fb ' + (ok ? '' : 'bad'); fb.textContent = ok ? '맞았어요.' : `정답은 ${key.split('').join(' ')}였어요.`;
      $('#kp').outerHTML = `<div class="nav" style="position:static"><button type="button" class="btn line" id="again">다시 연습</button><button type="button" class="btn pri" id="real">본 검사 시작</button></div>`;
      return;
    }
    const W = S.wm; W.trials.push({ len: w.seq.length, seq: w.seq.join(''), resp: w.v.join(''), ok });
    const per = P().wper || 2;
    if (W.trial + 1 < per) W.trial++;
    else {
      if (W.trials.slice(-per).every(t => !t.ok) || W.len >= D.max) { S.res[w.id] = { trials: W.trials }; S.wm = null; S.si++; S.stage = 'inst'; save(); runView(); return; }
      W.len++; W.trial = 0;
    }
    save(); runView();
  }
  function psView(id, D) {
    const prac = S.stage === 'prac', G = E.glyphs(hs(S.seed, 5150), 12), T = FAST ? 3 : P().t[id], pal = E.RNG(hs(S.seed, 616)).shuf([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    ps = { id, D, prac, G, pal, ok: 0, bad: 0, n: 0, last: 0, end: 0, T, iv: null, lock: false };
    const keyRow = D.task === 'code' ? `<div class="cdk" aria-label="숫자와 기호 짝 표">${G.slice(0, 9).map((g, i) => `<div><b>${i + 1}</b>${E.glyphSVG(g)}</div>`).join('')}</div>` : '';
    $('#run').innerHTML = bar(D.name, prac ? '연습' : `${T}초`) + `<div class="tst"><div class="tline" id="tl" aria-hidden="true"${prac ? ' hidden' : ''}><i id="pi" style="width:100%"></i></div>${keyRow}<div id="psa"></div></div>`;
    if (prac) { view = 'ps'; psTrial(); return; }
    view = 'cd'; let c = FAST ? 1 : 3;
    const cd = () => { if (!ps) return; if (c === 0) { ps.end = now() + T * 1000; $('#tm').hidden = false; ps.iv = setInterval(psTick, 200); view = 'ps'; psTrial(); psTick(); return; } $('#psa').innerHTML = `<div class="cdown">${c}</div>`; c--; later(cd, FAST ? 30 : 800); };
    cd();
  }
  function psTick() { if (!ps) return; const left = ps.end - now(), tm = $('#tm'), pi = $('#pi'); if (left <= 0) { psFinish(); return; } if (tm) { tm.textContent = Math.ceil(left / 1000) + '초'; tm.classList.toggle('warn', left < 10000); } if (pi) pi.style.width = (left / (ps.T * 1000) * 100).toFixed(1) + '%'; }
  function psTrial() {
    const p = ps, seed = hs(S.seed, p.id.charCodeAt(0), p.n, p.prac ? 3 : 1);
    if (p.D.task === 'search') {
      const t = E.ssTrial(seed, 12); p.ans = t.yes;
      $('#psa').innerHTML = `<div class="ss"><div class="tg2" aria-label="찾을 기호">${t.t.map(i => E.glyphSVG(p.G[i])).join('')}</div><div class="sr" aria-label="찾아볼 곳">${t.s.map(i => E.glyphSVG(p.G[i])).join('')}</div></div><div class="yn"><button type="button" class="btn pri" data-a="1">있다</button><button type="button" class="btn line" data-a="0">없다</button></div><div class="fb" id="fb"></div>`;
    } else {
      const R = E.RNG(seed); let d; do { d = 1 + R.i(9); } while (d === p.last); p.last = d; p.ans = d - 1;
      $('#psa').innerHTML = `<p class="cdq">${d}</p><div class="cdp">${p.pal.map(k => `<button type="button" data-a="${k}" aria-label="기호 ${k + 1}">${E.glyphSVG(p.G[k])}</button>`).join('')}</div><div class="fb" id="fb"></div>`;
    }
  }
  function psAnswer(a) {
    const p = ps; if (!p || p.lock || view !== 'ps') return;
    const ok = p.D.task === 'search' ? (a === 1) === p.ans : a === p.ans;
    p.n++;
    if (p.prac) {
      p.lock = true; const fb = $('#fb'); fb.className = 'fb ' + (ok ? '' : 'bad');
      fb.textContent = ok ? '맞았어요.' : p.D.task === 'search' ? `틀렸어요. 정답은 "${p.ans ? '있다' : '없다'}"예요.` : '틀렸어요. 위 표를 다시 확인하세요.';
      later(() => { if (!ps) return; p.lock = false; if (p.n >= 3) { view = 'psdone'; $('#psa').innerHTML = `<p class="q" style="text-align:center">연습 끝. 본 검사는 ${P().t[p.id]}초 동안 진행돼요.</p><div class="nav" style="position:static"><button type="button" class="btn line" id="again">다시 연습</button><button type="button" class="btn pri" id="real">본 검사 시작</button></div>`; } else psTrial(); }, FAST ? 10 : 900);
      return;
    }
    if (ok) p.ok++; else p.bad++;
    psTrial();
  }
  function psFinish() { const p = ps; clearInterval(p.iv); S.res[p.id] = { ok: p.ok, bad: p.bad, n: p.n }; ps = null; S.si++; S.stage = 'inst'; save(); runView(); window.scrollTo(0, 0); }
  function finishAll() {
    S.phase = 'result'; S.end = now(); save();
    try { const iq = E.score(S).FSIQ.score, c = pack(S); setHist([{ c, iq, k: Z.tierOf(iq).k, m: S.mode, t: S.start }, ...hist().filter(x => x.c !== c)]); } catch (e) {}
    show();
  }
  // 실제 사이트(워커가 있는 곳)에서만 운영자 통계용으로 결과를 한 번 보냅니다.
  function sendResult(T, R) {
    if (T !== S || S.sent || !apiBase() || sending) return;
    const K = T.pv >= 5 ? KEYS5 : KEYS4, F = R.FSIQ, IX = R.idx, flags = (R.lz < -1.65) + (R.rapid >= Math.max(3, R.n * .1)) + (R.timeouts >= R.n * .3) + (R.psErr > .2);
    const body = { code: pack(T), iq: F.score, lo: F.lo, hi: F.hi, pct: Math.round(F.pct * 100) / 100, fr: IX[K[0]].score, vs: IX[K[1]].score, vr: IX[K[2]].score, wm: IX[K[3]].score, ps: IX[K[4]].score, dur: Math.round(((T.end || now()) - T.start) / 1000), lz: Math.round(R.lz * 100) / 100, flags, via: T.via || 'direct' };
    sending = true;
    fetch(`${apiBase()}api/save`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(body), keepalive: true })
      .then(r => { if (r.ok && S === T) { S.sent = true; save(); } })
      .catch(() => {})
      .finally(() => { sending = false; });
  }

  /* ---------- 결과 ---------- */
  function bell(id, o) {
    const s = $(id); if (!s) return;
    const draw = () => {
      const W = s.clientWidth, H = s.clientHeight; if (W < 20 || H < 20) return;
      const has = o.score != null, L = 14, Rr = 14, T = has ? 42 : 26, B = 30, a = 55, b = 145, cl = v => Math.min(b, Math.max(a, v)), big = W >= 560;
      const X = v => L + (cl(v) - a) / (b - a) * (W - L - Rr), base = H - B, Y = v => base - Math.exp(-(((v - 100) / 15) ** 2) / 2) * (base - T);
      let line = ''; for (let v = a; v <= b + 1e-9; v += .5) line += (v === a ? 'M' : 'L') + X(v).toFixed(1) + ' ' + Y(v).toFixed(1);
      let out = '';
      if (has) { const cut = cl(o.score); let area = `M${X(a).toFixed(1)} ${base}`; for (let v = a; v <= cut; v += .5) area += `L${X(v).toFixed(1)} ${Y(v).toFixed(1)}`; area += `L${X(cut).toFixed(1)} ${Y(cut).toFixed(1)}L${X(cut).toFixed(1)} ${base}Z`; out += `<path d="${area}" style="fill:var(--act);fill-opacity:.14"/>`; }
      if (o.regions) {
        out += [70, 85, 100, 115, 130].map(t => `<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${Y(t).toFixed(1)}" y2="${base}" style="stroke:var(--rule)" stroke-width="1"/>`).join('');
        out += [[55, 70, '2.1%'], [70, 85, '13.6%'], [85, 100, '34.1%'], [100, 115, '34.1%'], [115, 130, '13.6%'], [130, 145, '2.1%']].map(([p, q, t]) => { const m = (p + q) / 2, h = base - Y(m), inside = h > 52; return `<text class="${inside && big ? 'pct' : ''}" x="${X(m).toFixed(1)}" y="${(inside ? base - 14 : Y(m) - 10).toFixed(1)}" text-anchor="middle">${t}</text>`; }).join('');
      }
      out += `<path d="${line}" fill="none" style="stroke:var(--act)" stroke-width="1.8"/><line x1="${L}" x2="${W - Rr}" y1="${base}" y2="${base}" style="stroke:var(--mid)" stroke-width="1"/>`;
      if (has) {
        const cut = cl(o.score), lx = Math.min(W - 26, Math.max(26, X(o.score)));
        out += `<line x1="${X(o.lo).toFixed(1)}" x2="${X(o.hi).toFixed(1)}" y1="${base - 6}" y2="${base - 6}" style="stroke:var(--act);stroke-opacity:.5" stroke-width="4" stroke-linecap="round"/><line x1="${X(o.score).toFixed(1)}" x2="${X(o.score).toFixed(1)}" y1="${T - 6}" y2="${base}" style="stroke:var(--ink)" stroke-width="1.2"/><circle cx="${X(o.score).toFixed(1)}" cy="${Y(cut).toFixed(1)}" r="5" style="fill:var(--ink)"/><text class="ml" x="${lx.toFixed(1)}" y="${T - 14}" text-anchor="middle">${o.score}</text>`;
      }
      out += (W < 480 ? [70, 100, 130] : [55, 70, 85, 100, 115, 130, 145]).map(t => `<text x="${X(t).toFixed(1)}" y="${base + 20}" text-anchor="middle">${t}</text>`).join('');
      s.innerHTML = out;
    };
    const r = new ResizeObserver(draw); r.observe(s); ros.push(r); draw();
  }
  function radar(IX, KEYS) {
    const W = 380, H = 300, cx = 190, cy = 160, M = 108, R = v => (Math.min(145, Math.max(55, v)) - 55) / 90 * M;
    const pt = (r, i) => { const a = (-90 + 72 * i) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const poly = rs => rs.map((r, i) => pt(r, i).map(v => v.toFixed(1)).join(',')).join(' ');
    const ring = v => poly(KEYS.map(() => R(v)));
    const spokes = KEYS.map((k, i) => { const [x, y] = pt(M, i); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
    const lab = (i, k) => {
      const [x, y] = pt(M, i), t = `<tspan class="rl">${IDX[k].name}</tspan> <tspan class="rs">${IX[k].score}</tspan>`;
      if (i === 0) return `<text x="${cx}" y="${(y - 14).toFixed(1)}" text-anchor="middle">${t}</text>`;
      if (i === 1) return `<text x="${W - 2}" y="${(y - 14).toFixed(1)}" text-anchor="end">${t}</text>`;
      if (i === 4) return `<text x="2" y="${(y - 14).toFixed(1)}" text-anchor="start">${t}</text>`;
      return `<text x="${x.toFixed(1)}" y="${(y + 26).toFixed(1)}" text-anchor="middle">${t}</text>`;
    };
    return `<div class="radar"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="다섯 항목 점수: ${KEYS.map(k => IDX[k].name + ' ' + IX[k].score).join(', ')}">
      <g fill="none" style="stroke:var(--rule)" stroke-width="1">${spokes}<polygon points="${ring(145)}"/><polygon points="${ring(130)}"/><polygon points="${ring(70)}"/></g>
      <polygon points="${ring(100)}" fill="none" style="stroke:var(--mid)" stroke-width="1" stroke-dasharray="3 4"/>
      <polygon points="${poly(KEYS.map(k => R(IX[k].score)))}" style="fill:var(--act);fill-opacity:.16;stroke:var(--act)" stroke-width="1.8" stroke-linejoin="round"/>
      ${KEYS.map((k, i) => { const [x, y] = pt(R(IX[k].score), i); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" style="fill:var(--act)"/>`; }).join('')}
      ${KEYS.map((k, i) => lab(i, k)).join('')}
    </svg><p>점선은 평균 100, 바깥쪽일수록 높은 점수입니다</p></div>`;
  }
  function drawResult(T, isShared) {
    const v5 = T.pv >= 5, KEYS = v5 ? KEYS5 : KEYS4, nw = v5 ? '유형' : '능력', R = E.score(T), F = R.FSIQ, G = R.GAI, C = R.CPI, IX = R.idx, plan = E.planOf(T);
    const used = (T.end || now()) - T.start, ageL = E.AGES[T.age] || '', nm = T.name ? esc(T.name) : '';
    const scl = (v, a, b) => ((Math.min(b, Math.max(a, v)) - a) / (b - a) * 100).toFixed(2) + '%';
    const track = (v, lo, hi, a, b, al, ah) => `<div class="tk"><i class="av" style="left:${scl(al, a, b)};width:calc(${scl(ah, a, b)} - ${scl(al, a, b)})"></i>${lo !== null ? `<i class="ci" style="left:${scl(lo, a, b)};width:calc(${scl(hi, a, b)} - ${scl(lo, a, b)})"></i>` : ''}<i class="dt" style="left:${scl(v, a, b)}"></i></div>`;
    const disc = Object.fromEntries(R.disc.map(d => [d.k, d])), best = KEYS.reduce((a, k) => IX[k].score > IX[a].score ? k : a, KEYS[0]);
    const rank = Math.min(100, Math.max(1, Math.round(100 - F.pct)));
    const Sx = KEYS.filter(k => disc[k].sw === 'S'), Wx = KEYS.filter(k => disc[k].sw === 'W'), nameList = ks => ks.map(k => IDX[k].name).join(', ');
    const p2 = v5 ? '이 점수는 다섯 유형의 문제를 한꺼번에 놓고 추정한 값입니다. 문항이 가장 많은 행렬 추론이 가장 크게 반영됩니다.' : Math.abs(R.gc.d) >= R.gc.crit
      ? `추론 능력을 모은 일반능력지수(${G.score})가 기억과 속도를 모은 인지효율지수(${C.score})보다 ${Math.abs(R.gc.d)}점 ${R.gc.d > 0 ? '높습니다' : '낮습니다'}. 통계적으로 의미 있는 차이라서, ${R.gc.d > 0 ? '생각하는 힘 자체는 전체 IQ보다 일반능력지수가 더 정확하게 보여 줍니다' : '빠르고 정확하게 처리하고 기억하는 효율이 추론보다 상대적인 강점입니다'}.`
      : `일반능력지수(${G.score})와 인지효율지수(${C.score})의 차이가 ${Math.abs(R.gc.d)}점으로 크지 않아, 전체 IQ가 전반적인 수준을 잘 대표합니다.`;
    let p3 = '';
    if (Sx.length) p3 += `${jo(nameList(Sx), '이', '가')} 다른 ${nw}들의 평균보다 뚜렷하게 높은 강점입니다. `;
    if (Wx.length) p3 += `${jo(nameList(Wx), '은', '는')} 상대적인 약점으로 나왔습니다. 이 사람 안에서 상대적으로 낮다는 뜻이지, 꼭 평균보다 낮다는 뜻은 아닙니다.`;
    if (!p3) p3 = `다섯 ${nw} 가운데 자기 평균에서 의미 있게 벗어난 것이 없어, 점수가 고른 편입니다.`;
    const flags = [];
    if (R.lz < -1.65) flags.push(`쉬운 문제를 틀리고 어려운 문제를 맞히는 등 응답 패턴이 난이도 순서와 잘 맞지 않습니다(응답 일관성 ${R.lz.toFixed(2)}).`);
    if (R.rapid >= Math.max(3, R.n * .1)) flags.push(`2.5초 안에 답한 추론 문제가 ${R.rapid}개라 충분히 생각하지 않고 답했을 수 있습니다.`);
    if (R.timeouts >= R.n * .3) flags.push(`시간이 초과된 문제가 ${R.timeouts}개로 많습니다. 시간이 넉넉했다면 점수가 더 높았을 수 있습니다.`);
    if (R.psErr > .2) flags.push(`속도 과제의 오류율이 ${Math.round(R.psErr * 100)}%로 높아 처리속도 점수가 낮게 나왔을 수 있습니다.`);
    const p4 = flags.length ? flags.join(' ') + ' 해석할 때 주의하고, 조용한 환경에서 다시 해 보기를 권합니다.' : '응답 패턴, 응답 속도, 오류율이 모두 정상 범위라 이번 결과는 비교적 믿을 만합니다.';
    const who = nm ? `${nm} 님의 IQ` : (isShared ? '공유받은 IQ 결과' : '나의 IQ');
    const TT = Z.tierOf(F.score);
    const text = `IQ 테스트 결과 ${F.score}, ${topT(F.pct)}\n결과 동물은 ${TT.name}. ${TT.line}\n제일 잘한 ${nw}은 ${IDX[best].name} ${IX[best].score}\n자세한 결과 보고 나도 해 보기`;
    const link = linkOf(T, F.score), framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
    const shareBox = isShared
      ? `<div class="sbtn"><button type="button" class="btn main" id="me">나도 검사하기</button></div><p class="fine2" style="margin:0">이 결과는 링크에 담긴 응답으로 다시 계산한 것입니다. 문제는 사람마다 새로 만들어져서, 직접 하면 다른 문제가 나옵니다.</p>`
      : `<div><div class="sbtn"><button type="button" class="btn main" id="sh">결과 공유하기</button><button type="button" class="btn" id="cl">링크 복사</button><button type="button" class="btn" id="ct">문구 복사</button></div><p class="sstat" id="sst" aria-live="polite">${framed ? '미리보기 화면이라 링크 주소가 실제와 다를 수 있습니다. 웹사이트에 올리면 그 주소로 만들어집니다.' : ''}</p></div><p class="stext" id="stx">${esc(text)}\n<a href="${esc(link)}">${esc(link)}</a></p>`;
    const subRows = [...new Set(plan.order)].map(s => { const x = R.subs[s]; if (!x) return ''; return `<div class="prow"><div class="pn">${icon(SUBS[s].idx)}<span><b>${SUBS[s].name}</b><small>${x.raw}</small></span></div>${track(x.scaled, null, null, 1, 19, 8, 12)}<div class="pv">${x.scaled}</div></div>`; }).join('');
    const rlab = r => r.ok ? '정답' : r.to ? '시간 초과' : r.resp === null ? '모름' : '오답';
    const wmTbl = ['DF', 'DB', 'DS'].filter(s => T.res[s] && T.res[s].trials.length && T.res[s].trials[0].seq).map(s => `<h3 style="font-size:18px;font-weight:600;margin:32px 0 8px">${SUBS[s].name}</h3><div class="scroll"><table class="tbl"><thead><tr><th class="n">길이</th><th>나온 숫자</th><th>정답</th><th>입력</th><th>결과</th></tr></thead><tbody>${T.res[s].trials.map(t => `<tr><td class="n">${t.len}</td><td>${t.seq.split('').join(' ')}</td><td>${E.wmKey(SUBS[s].mode, t.seq.split('').map(Number)).split('').join(' ')}</td><td>${t.resp.split('').join(' ')}</td><td>${t.ok ? '맞음' : '틀림'}</td></tr>`).join('')}</tbody></table></div>`).join('');
    const tr = (lab, sub2, X) => `<tr><td><b>${lab}</b><br><small style="color:var(--mute)">${sub2}</small></td><td class="n"><b>${X.score}</b></td><td class="n">${X.lo}–${X.hi}</td><td class="n">${pctT(X.pct)}</td><td style="white-space:nowrap">${X.cls}</td></tr>`;
    $('#result').innerHTML = `
      ${isShared ? `<div class="sbar"><div class="sbin"><span>${nm ? nm + ' 님이' : '친구가'} 공유한 IQ 테스트 결과입니다.</span><button type="button" class="btn pri" id="me2">나도 검사하기</button></div></div>` : ''}
      <section class="rcard"><div class="rw">
        <div class="rtop"><b>${who}</b><span>${plan.name}, ${ageL}, ${ymd(T.start)}</span></div>
        <div class="rgrid">
          <div><p class="iqv dsp" aria-label="IQ ${F.score}">${F.score}</p><p class="verdict">${F.cls}. 같은 나이대 ${topT(F.pct)}.</p><p class="cirow">95% 신뢰구간 ${F.lo}–${F.hi}${T.mode === 'mini' ? '. 5분 검사라 범위가 넓어요' : ''}</p>
            <div class="rtype"><i style="background:${TT.bg}">${Z.charSVG(TT.k)}</i><div><b>${TT.name}</b><span>${TT.line}</span><small>IQ ${TT.range} 구간의 결과 동물</small></div></div></div>
          ${radar(IX, KEYS)}
        </div>
        <div class="rfig"><svg id="curve" role="img" aria-label="평균 100, 표준편차 15 정규분포에서 IQ ${F.score}의 위치"></svg></div>
        <div class="share">${shareBox}</div>
      </div></section>
      <section class="rsec"><div class="two">
        <div><h2 class="dsp">${v5 ? 'IQ 점수' : '합산 점수'}</h2><p class="sub">${v5 ? '' : '일반능력지수는 추론 세 능력을, 인지효율지수는 작업기억과 처리속도를 합친 점수입니다. '}같은 나이대 100명이 함께 보면 대략 ${rank}번째에 해당합니다.</p>
          <div class="scroll"><table class="tbl"><thead><tr><th>점수</th><th class="n">점수</th><th class="n">신뢰구간</th><th class="n">백분위</th><th>분류</th></tr></thead><tbody>${tr('전체 IQ', `다섯 ${nw}`, F)}${v5 ? KEYS.map(k => tr(IDX[k].name, R.subs[plan.order.find(s => SUBS[s].idx === k)].raw + ' 정답', IX[k])).join('') : tr('일반능력지수', '추론 세 능력', G) + tr('인지효율지수', '작업기억, 처리속도', C)}</tbody></table></div></div>
        <div><h2 class="dsp">응답 신뢰도</h2><p class="sub">${flags.length ? '<span class="warnc">해석할 때 주의가 필요합니다.</span>' : '정상 범위입니다.'}</p><dl class="vl">
          <div><dt>걸린 시간</dt><dd>${mmss(used)}</dd></div><div><dt>시간 초과 문제</dt><dd>${R.timeouts}개</dd></div><div><dt>2.5초 안에 답한 문제</dt><dd>${R.rapid}개</dd></div>
          ${v5 ? '' : `<div><dt>속도 과제 오류율</dt><dd>${Math.round(R.psErr * 100)}%</dd></div>`}<div><dt>응답 일관성 (l<sub>z</sub>)</dt><dd class="${R.lz < -1.65 ? 'warnc' : ''}">${R.lz.toFixed(2)}</dd></div></dl></div>
      </div></section>
      <section class="rsec"><h2 class="dsp">${nw}별 점수</h2><p class="sub">점은 점수, 옅은 막대는 95% 신뢰구간, 회색 띠는 평균 범위(90–110)입니다. 강점과 약점은 자기 평균과 비교해 통계적으로 의미 있는 차이만 표시합니다.</p>
        <div class="prow hd"><div class="pn"></div><div class="scl">${[70, 85, 100, 115, 130].map(t => `<span style="left:${scl(t, 55, 145)}">${t}</span>`).join('')}</div><div class="pv"></div></div>
        ${KEYS.map(k => { const x = IX[k], d = disc[k]; return `<div class="prow"><div class="pn">${icon(k)}<span><b>${IDX[k].full}${d.sw ? `<span class="tag ${d.sw}">${d.sw === 'S' ? '강점' : '약점'}</span>` : ''}</b><small>${x.cls}, 백분위 ${pctT(x.pct)}, ${x.lo}–${x.hi}</small></span></div>${track(x.score, x.lo, x.hi, 55, 145, 90, 110)}<div class="pv">${x.score}</div></div>`; }).join('')}
      </section>
      ${v5 ? '' : `<section class="rsec"><h2 class="dsp">세부 과제 점수</h2><p class="sub">평균 10, 표준편차 3인 환산점수(1–19)입니다. 회색 띠는 평균 범위(8–12)입니다.</p>
        <div class="prow hd"><div class="pn"></div><div class="scl">${[1, 4, 7, 10, 13, 16, 19].map(t => `<span style="left:${scl(t, 1, 19)}">${t}</span>`).join('')}</div><div class="pv"></div></div>${subRows}
      </section>`}
      <section class="rsec"><div class="two">
        <div class="txt"><h2 class="dsp">해석</h2>
          <p>전체 IQ는 ${F.score}로 '${F.cls}' 범위이고, ${ageL} 기준 백분위 ${pctT(F.pct)}입니다. 측정 오차를 고려하면 실제 수준은 95% 확률로 ${F.lo}–${F.hi} 사이에 있습니다.</p>
          <p>${p2}</p><p>${p3}</p><p>${p4}</p></div>
        <div><h2 class="dsp">${nw} 간 차이</h2><p class="sub">각 ${nw}이 다섯 ${nw}의 평균과 얼마나 다른지, 그 차이가 우연을 넘는지 봅니다.</p>
          <div class="scroll"><table class="tbl"><thead><tr><th>${nw}</th><th class="n">평균과 차이</th><th class="n">기준</th><th>판정</th></tr></thead><tbody>${R.disc.map(d => `<tr><td>${IDX[d.k].name}</td><td class="n">${d.d > 0 ? '+' : ''}${d.d.toFixed(1)}</td><td class="n">±${d.crit.toFixed(1)}</td><td>${d.sw === 'S' ? '강점' : d.sw === 'W' ? '약점' : '차이 없음'}</td></tr>`).join('')}</tbody></table></div></div>
      </div></section>
      <section class="rsec"><div class="two">
        <div class="method"><h2 class="dsp">점수를 낸 방법</h2>
          <p>추론 과제는 3모수 문항반응이론으로 실력을 추정하면서, 매번 그 추정치에서 가장 많은 정보를 주는 난이도의 문제를 골랐습니다. 문제는 검사 코드 ${T.seed.toString(36).toUpperCase()}에 따라 만들어져서 같은 코드면 같은 문제가 다시 나옵니다.</p>
          ${v5 ? '<p>전체 IQ는 모든 문항의 정답 여부와 난이도를 합쳐 한 번에 추정했고, 유형별 점수는 그 유형의 문항만으로 추정했습니다. 유형별 문항 수가 적어 오차 범위가 넓습니다. 나이대 보정은 일반적인 연령 추세를 반영한 근사치입니다.</p>' : '<p>작업기억은 통과한 시행 수로 기억 폭을, 처리속도는 맞힌 수에서 틀린 수를 뺀 값을 기준치와 비교했습니다. 능력별 점수와 합산 점수는 과제 사이의 상관을 고려해 합쳤고, 나이대 보정은 일반적인 연령 추세를 반영한 근사치입니다.</p>'}
          <p>문제 난이도와 기준치는 실제 응시자 자료로 맞춘 값이 아니라 설계값이므로, 모든 점수는 추정치입니다.</p></div>
        <div><h2 class="dsp">분류 기준</h2><p class="sub">웩슬러식 지능검사에서 쓰는 분류 이름과 이론적 인구 비율입니다.</p>
          <table class="tbl"><thead><tr><th>점수</th><th>분류</th><th>결과 동물</th><th class="n">인구 비율</th></tr></thead><tbody>${E.CLS.map((c, i) => `<tr class="${c[1] === F.cls ? 'you' : ''}"><td>${c[3]}</td><td>${c[1]}</td><td>${Z.TIERS[i].name}</td><td class="n">${c[2]}</td></tr>`).join('')}</tbody></table></div>
      </div></section>
      <section class="rsec">
        <div class="rvt"><h2 class="dsp">문제별 채점</h2><label class="tg"><input type="checkbox" id="wr"> 틀린 문제만 보기</label></div>
        <div class="rv" id="rv">${T.log.map((r, i) => `<details class="${r.ok ? 'okr' : ''}" data-i="${i}"><summary><span class="rn">${i + 1}</span><span class="rd">${SUBS[r.sub].name}<small>난이도 ${r.lvl + 1}단계, ${Math.round(r.rt / 1000)}초</small></span><span class="rr ${r.ok ? '' : 'x'}">${rlab(r)}</span></summary><div class="rbody"></div></details>`).join('')}</div>
        ${wmTbl}
      </section>
      <section class="endnote"><div class="acts">${isShared ? '<button type="button" class="btn pri" id="me3">나도 검사하기</button>' : '<button type="button" class="btn line" id="again2">새 문제로 다시 하기</button>'}</div>
        <p class="sub" style="margin-top:16px">참고용 검사입니다. 학습, 진로, 임상 판단에는 임상심리전문가가 실시하는 표준화 지능검사를 받으세요.</p></section>`;
    const res = $('#result'); res.dataset.text = text; res.dataset.link = link; res._log = T.log;
    bell('#curve', { score: F.score, lo: F.lo, hi: F.hi });
    if (!isShared) sendResult(T, R);
  }
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    try { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
  }
  function selectShare() { const el = $('#stx'); if (!el) return; const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }

  /* ---------- 이벤트 ---------- */
  $('#hp').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b || !hero || hero.sel !== null) return; hero.sel = +b.dataset.h; renderHero(); });
  $('#hnew').addEventListener('click', newHero);
  // 밝은(흑백) 화면과 어두운 화면 전환. 고르지 않았으면 기기 설정을 따릅니다.
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>';
  function paintTheme() {
    const t = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark', b = $('#tgl');
    if (b) { b.innerHTML = t === 'light' ? `${MOON}<span>어둡게</span>` : `${SUN}<span>흑백</span>`; b.setAttribute('aria-label', t === 'light' ? '어두운 화면으로 바꾸기' : '흰 바탕 흑백 화면으로 바꾸기'); }
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'light' ? '#FFFFFF' : '#111318');
  }
  $('#tgl').addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('iq-theme', t); } catch (e) {}
    paintTheme();
  });
  try { matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => { let saved = null; try { saved = localStorage.getItem('iq-theme'); } catch (x) {} if (!saved) { document.documentElement.setAttribute('data-theme', e.matches ? 'light' : 'dark'); paintTheme(); } }); } catch (e) {}
  paintTheme();
  $('#intro').addEventListener('click', async e => { if (e.target.id === 'hclr' && await ask('지난 결과 기록을 지울까요?', '이 기기에 저장된 목록만 지워집니다. 이미 공유한 링크는 그대로 열려요.', '지우기')) { setHist([]); drawHist(); } });
  // 이름 칸에 #비밀번호 를 쓰고 시작을 누르면 개발자 페이지로 갑니다. 비밀번호는 여기 없고 서버(ADMIN_KEY)가 확인합니다.
  function devGate() {
    const v = $('#nm').value.trim(); if (v[0] !== '#' || v.length < 2) return false;
    $('#nm').value = '';
    const u = apiBase(), er = $('#err');
    if (!u) { if (!er.dataset.t) er.dataset.t = er.textContent; er.textContent = '이 주소에는 아직 결과 저장 서버가 연결되지 않았어요.'; er.hidden = false; setTimeout(() => { er.hidden = true; er.textContent = er.dataset.t; }, 4000); return true; }
    location.href = `${u}admin#k=${encodeURIComponent(v.slice(1))}`; return true;
  }
  $('#nm').addEventListener('keydown', e => { if (e.key === 'Enter' && devGate()) e.preventDefault(); });
  $('#start').addEventListener('click', () => {
    if (devGate()) return;
    const age = $('#age').value; if (age === '') { $('#err').hidden = false; $('#age').focus(); return; }
    $('#err').hidden = true;
    S = Object.assign(fresh(), { phase: 'run', mode: document.querySelector('input[name=mode]:checked').value, age: +age, name: $('#nm').value.trim().slice(0, 20), seed: newSeed(), start: now(), via: ss('iq-via') === 'share' ? 'share' : 'direct' });
    save(); show();
  });
  $('#age').addEventListener('change', () => { $('#err').hidden = true; });
  $('#run').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'quit') { if (await ask('검사를 그만둘까요?', '지금까지의 답이 지워지고 첫 화면으로 돌아갑니다.', '그만두기')) { const k = { mode: S.mode, age: S.age, name: S.name }; S = Object.assign(fresh(), k); save(); show(); } return; }
    if (b.id === 'go') {
      const id = sub(), D = SUBS[id];
      if (D.kind === 'wm' && (P().noprac || []).includes(id)) { S.stage = 'task'; S.wm = { sub: id, len: E.wstart(P(), id), trial: 0, trials: [], n: 10 }; }
      else S.stage = D.kind === 'cat' ? 'item' : 'prac';
      save(); runView(); window.scrollTo(0, 0); return;
    }
    if (b.id === 'again') { runView(); return; }
    if (b.id === 'real') { const id = sub(), D = SUBS[id]; S.stage = 'task'; if (D.kind === 'wm') S.wm = { sub: id, len: E.wstart(P(), id), trial: 0, trials: [], n: (S.wm ? S.wm.n : 0) + 10 }; save(); runView(); window.scrollTo(0, 0); return; }
    if (view === 'item') { if (b.classList.contains('op')) pickItem(+b.dataset.j); else if (b.id === 'ok' && S.cur && S.cur.sel !== null) submitItem(S.cur.sel, false); else if (b.id === 'skip') submitItem(null, false); return; }
    if (view === 'wmin' && b.dataset.k) { wmKey(b.dataset.k); return; }
    if (view === 'ps' && b.dataset.a !== undefined) psAnswer(+b.dataset.a);
  });
  $('#result').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const res = $('#result'), text = res.dataset.text, link = res.dataset.link, st = $('#sst'), say = m => { if (st) st.textContent = m; };
    if (b.id === 'me' || b.id === 'me2' || b.id === 'me3') { clearHash(); show(); return; }
    if (b.id === 'sh') {
      if (navigator.share) { try { await navigator.share({ title: 'IQ 테스트 결과', text, url: link }); say('공유했어요.'); return; } catch (err) { if (err && err.name === 'AbortError') return; } }
      if (await copyText(text + '\n' + link)) say('문구와 링크를 복사했어요. 카톡이나 DM에 붙여 넣으세요.'); else { selectShare(); say('복사가 막혀 있어요. 아래 문구를 길게 눌러 복사하세요.'); }
      return;
    }
    if (b.id === 'cl') { if (await copyText(link)) say('링크를 복사했어요.'); else { selectShare(); say('복사가 막혀 있어요. 아래 링크를 길게 눌러 복사하세요.'); } return; }
    if (b.id === 'ct') { if (await copyText(text + '\n' + link)) say('문구와 링크를 복사했어요.'); else { selectShare(); say('복사가 막혀 있어요. 아래 문구를 길게 눌러 복사하세요.'); } return; }
    if (b.id === 'again2') { if (await ask('새 문제로 다시 할까요?', '지금 결과가 지워지고 첫 화면으로 돌아갑니다. 공유한 링크는 그대로 열려요.', '다시 하기')) { const k = { mode: S.mode, age: S.age, name: S.name }; S = Object.assign(fresh(), k); save(); show(); } }
  });
  $('#result').addEventListener('change', e => { if (e.target.id === 'wr') $('#rv').classList.toggle('wrong', e.target.checked); });
  $('#result').addEventListener('toggle', e => {
    const d = e.target; if (d.tagName !== 'DETAILS' || !d.open || d.dataset.f) return; d.dataset.f = '1';
    const r = $('#result')._log[+d.dataset.i], it = E.makeItem(r.sub, r.lvl, r.seed);
    d.querySelector('.rbody').innerHTML = `<p class="q2">${it.q}</p>${it.fig ? `<div class="fig0">${it.fig}</div>` : ''}<div class="ops k-${it.kind}">${opsHtml(it, r.resp, true)}</div><p class="ex"><b>해설</b>${it.exp}</p>`;
  }, true);
  $('#mno').addEventListener('click', () => closeModal(false));
  $('#myes').addEventListener('click', () => closeModal(true));
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(false); });
  document.addEventListener('keydown', e => {
    if (!$('#modal').hidden) { if (e.key === 'Escape') closeModal(false); return; }
    if (S.phase !== 'run' || $('#run').hidden || (e.target.closest && e.target.closest('input,select,textarea'))) return;
    if (view === 'item' && curItem) { const n = +e.key; if (n >= 1 && n <= curItem.opts.length) { pickItem(n - 1); e.preventDefault(); } else if (e.key === 'Enter' && S.cur && S.cur.sel !== null) { submitItem(S.cur.sel, false); e.preventDefault(); } }
    else if (view === 'wmin') { if (/^[1-9]$/.test(e.key)) wmKey(e.key); else if (e.key === 'Backspace') wmKey('del'); else if (e.key === 'Enter') wmKey('ok'); else return; e.preventDefault(); }
    else if (view === 'ps' && ps && ps.D.task === 'search') { if (e.key === 'ArrowLeft') psAnswer(1); else if (e.key === 'ArrowRight') psAnswer(0); else return; e.preventDefault(); }
  });
  window.addEventListener('hashchange', route);

  window.IQ_UI = { pack, unpack, opsHtml };
  window.claude?.hot?.snapshot?.(() => S);
  const start = d => { S = load(d); route(); };
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
