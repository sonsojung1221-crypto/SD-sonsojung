// Cloudflare Pages 고급 모드 워커.
// 1) 결과 링크(/r/<IQ>/<코드>)를 열면 카카오톡 등 미리보기용 og 태그를 그 점수와 결과 동물로 바꿔 index.html을 돌려줍니다.
// 2) /api/save 로 끝난 검사 결과를 D1 데이터베이스(바인딩 이름 DB)에 저장합니다.
// 3) /api/admin/* 는 관리자 페이지(/admin)용이며 ADMIN_KEY 비밀번호가 있어야 열립니다.
const TIERS = [{"k":"owl","min":130,"name":"천재 부엉이","line":"남들 잘 때 우주를 계산하는 타입"},{"k":"dolphin","min":120,"name":"영리한 돌고래","line":"머리 회전이 파도보다 빠른 타입"},{"k":"fox","min":110,"name":"눈치 빠른 여우","line":"문제 보자마자 답 냄새부터 맡는 타입"},{"k":"cat","min":90,"name":"마음먹으면 하는 고양이","line":"할 수 있는데 굳이 안 하는 타입"},{"k":"panda","min":80,"name":"배부른 판다","line":"생각보다 간식이 먼저인 타입"},{"k":"sloth","min":70,"name":"느긋한 나무늘보","line":"정답까지 아주 천천히 가는 타입"},{"k":"fish","min":-1000000000,"name":"3초 금붕어","line":"방금 푼 문제도 까먹는 타입"}];
const IMG_VER = '6';
const B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SHARE = /^\/r\/(\d{2,3})\/([0-9A-Za-z]{8,600})\/?$/;
const CODE = /^[0-9A-Za-z]{8,600}$/;

// 링크 코드를 바이트로 풀고 검사합니다(점수 계산은 페이지가 합니다).
function decode(code) {
  try {
    let n = 0n;
    for (const c of code) { const v = B62.indexOf(c); if (v < 0) return null; n = n * 62n + BigInt(v); }
    const b = []; while (n > 1n) { b.unshift(Number(n & 255n)); n >>= 8n; }
    if (n !== 1n || b.length < 12) return null;
    const cs = b.pop(); if ((b.reduce((s, x) => s + x, 0) & 255) !== cs || b[0] < 2 || b[0] > 5) return null;
    const nl = b[10]; if (11 + nl > b.length) return null;
    const name = new TextDecoder().decode(new Uint8Array(b.slice(11, 11 + nl))).replace(/[<>"'&`\\\u0000-\u001f]/g, '').trim().slice(0, 20);
    return { mode: b[1] & 16 ? 'mini' : b[1] & 1 ? 'full' : 'quick', age: (b[1] >> 1) & 7, name };
  } catch (e) { return null; }
}
const nameOf = code => (decode(code) || {}).name || '';

const setAttr = (name, v) => ({ element(e) { e.setAttribute(name, v); } });
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

/* ---------- 저장소 ---------- */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL, ts INTEGER NOT NULL,
    iq INTEGER NOT NULL, lo INTEGER, hi INTEGER, pct REAL, tier TEXT, mode TEXT, age INTEGER, name TEXT,
    gai INTEGER, cpi INTEGER, fr INTEGER, vs INTEGER, vr INTEGER, wm INTEGER, ps INTEGER,
    dur INTEGER, lz REAL, flags INTEGER, via TEXT, device TEXT, app TEXT, country TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_results_ts ON results(ts)`
];
let ready = null;
const ensure = db => ready || (ready = db.batch(SCHEMA.map(s => db.prepare(s))).catch(e => { ready = null; throw e; }));

const int = (v, a, b) => { const x = Math.round(Number(v)); return Number.isFinite(x) && x >= a && x <= b ? x : null; };
const num = (v, a, b) => { const x = Number(v); return Number.isFinite(x) && x >= a && x <= b ? x : null; };
function uaInfo(ua) {
  ua = ua || '';
  const device = /iPad|Tablet|SM-T|Tab/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  const app = /KAKAOTALK/i.test(ua) ? 'kakao' : /Instagram/i.test(ua) ? 'instagram' : /FBAN|FBAV/i.test(ua) ? 'facebook' : /\bLine\//i.test(ua) ? 'line' : /NAVER\(inapp/i.test(ua) ? 'naver' : /Everytimeapp/i.test(ua) ? 'everytime' : '';
  return { device, app };
}

// 이 사이트 말고도 결과를 보낼 수 있는 주소
const ALLOW = ['https://sonsojung1221-crypto.github.io'];
function cors(res, request) { const o = request.headers.get('origin'); if (ALLOW.includes(o)) { res.headers.set('access-control-allow-origin', o); res.headers.set('vary', 'origin'); } return res; }

async function save(request, env, url) {
  if (!env.DB) return json({ error: 'no-db' }, 503);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin && !ALLOW.includes(origin)) return json({ error: 'origin' }, 403);
  const raw = await request.text(); if (raw.length > 4000) return json({ error: 'too-big' }, 413);
  let d; try { d = JSON.parse(raw); } catch (e) { return json({ error: 'json' }, 400); }
  if (!d || typeof d.code !== 'string' || !CODE.test(d.code)) return json({ error: 'code' }, 400);
  const meta = decode(d.code); if (!meta) return json({ error: 'code' }, 400);
  const iq = int(d.iq, 40, 160); if (iq === null) return json({ error: 'iq' }, 400);
  const t = TIERS.find(x => iq >= x.min), u = uaInfo(request.headers.get('user-agent'));
  const sc = k => int(d[k], 40, 160);
  await ensure(env.DB);
  const r = await env.DB.prepare(`INSERT OR IGNORE INTO results (code, ts, iq, lo, hi, pct, tier, mode, age, name, gai, cpi, fr, vs, vr, wm, ps, dur, lz, flags, via, device, app, country)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24)`)
    .bind(d.code, Date.now(), iq, sc('lo'), sc('hi'), num(d.pct, 0, 100), t.k, meta.mode, int(meta.age, 0, 7), meta.name || null,
      sc('gai'), sc('cpi'), sc('fr'), sc('vs'), sc('vr'), sc('wm'), sc('ps'), int(d.dur, 0, 86400), num(d.lz, -20, 20), int(d.flags, 0, 9),
      d.via === 'share' ? 'share' : 'direct', u.device, u.app || null, String((request.cf && request.cf.country) || '').slice(0, 2) || null)
    .run();
  return json({ ok: true, saved: !!(r.meta && r.meta.changes) });
}

/* ---------- 관리자 ---------- */
async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const p = new Uint8Array(x), q = new Uint8Array(y); let r = 0; for (let i = 0; i < p.length; i++) r |= p[i] ^ q[i]; return r === 0;
}
const DAY = 86400000, KST = 9 * 3600000;

async function admin(request, env, url) {
  if (!env.ADMIN_KEY) return json({ error: 'no-key' }, 503);
  let key = ''; const auth = request.headers.get('authorization') || ''; try { key = auth.startsWith('Bearer ') ? decodeURIComponent(auth.slice(7)) : ''; } catch (e) {}
  if (!key || !(await same(key, env.ADMIN_KEY))) { await new Promise(r => setTimeout(r, 400)); return json({ error: 'auth' }, 401); }
  if (!env.DB) return json({ error: 'no-db' }, 503);
  await ensure(env.DB);
  const db = env.DB, p = url.pathname;

  if (p === '/api/admin/stats') {
    const today = Math.floor((Date.now() + KST) / DAY) * DAY - KST, from = today - 29 * DAY;
    const q = s => db.prepare(s);
    const [tot, tod, hist, tiers, modes, via, dev, app, ages, ab, days, ctry] = await db.batch([
      q('SELECT COUNT(*) n, AVG(iq) avg, MIN(ts) first, MAX(ts) last FROM results'),
      q('SELECT COUNT(*) n FROM results WHERE ts >= ?1').bind(today),
      q('SELECT (iq / 5) * 5 b, COUNT(*) c FROM results GROUP BY b ORDER BY b'),
      q('SELECT tier k, COUNT(*) c FROM results GROUP BY tier'),
      q('SELECT mode k, COUNT(*) c FROM results GROUP BY mode'),
      q('SELECT via k, COUNT(*) c FROM results GROUP BY via'),
      q('SELECT device k, COUNT(*) c FROM results GROUP BY device'),
      q("SELECT COALESCE(app, '') k, COUNT(*) c FROM results GROUP BY k"),
      q('SELECT age k, COUNT(*) c, AVG(iq) a FROM results GROUP BY age ORDER BY age'),
      q('SELECT AVG(fr) fr, AVG(vs) vs, AVG(vr) vr, AVG(wm) wm, AVG(ps) ps, AVG(dur) dur FROM results'),
      q('SELECT CAST((ts + ?1) / ?2 AS INTEGER) d, COUNT(*) c, AVG(iq) a FROM results WHERE ts >= ?3 GROUP BY d ORDER BY d').bind(KST, DAY, from),
      q("SELECT COALESCE(country, '') k, COUNT(*) c FROM results GROUP BY k ORDER BY c DESC LIMIT 8")
    ]);
    const rows = r => r.results || [];
    return json({ total: rows(tot)[0], today: rows(tod)[0].n, todayDay: Math.floor((Date.now() + KST) / DAY), hist: rows(hist), tiers: rows(tiers), modes: rows(modes), via: rows(via), device: rows(dev), app: rows(app), ages: rows(ages), ab: rows(ab)[0], days: rows(days), country: rows(ctry) });
  }
  if (p === '/api/admin/list') {
    const before = int(url.searchParams.get('before'), 1, 1e15), lim = int(url.searchParams.get('limit'), 1, 500) || 50;
    const s = (url.searchParams.get('q') || '').trim().slice(0, 20);
    const r = await db.prepare(`SELECT id, ts, iq, lo, hi, pct, tier, mode, age, name, gai, cpi, fr, vs, vr, wm, ps, dur, lz, flags, via, device, app, country, code FROM results
      WHERE (?1 IS NULL OR id < ?1) AND (?2 = '' OR name LIKE ?3) ORDER BY id DESC LIMIT ?4`).bind(before, s, '%' + s.replace(/[%_]/g, '') + '%', lim).all();
    return json({ rows: r.results || [] });
  }
  if (p === '/api/admin/delete' && request.method === 'POST') {
    let d; try { d = await request.json(); } catch (e) { return json({ error: 'json' }, 400); }
    const id = int(d && d.id, 1, 1e15); if (!id) return json({ error: 'id' }, 400);
    const r = await db.prepare('DELETE FROM results WHERE id = ?1').bind(id).run();
    return json({ ok: true, deleted: (r.meta && r.meta.changes) || 0 });
  }
  return json({ error: 'not-found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        if (url.pathname === '/api/save' && request.method === 'POST') return cors(await save(request, env, url), request);
        if (url.pathname.startsWith('/api/admin/')) return await admin(request, env, url);
        return json({ error: 'not-found' }, 404);
      } catch (e) { return json({ error: 'server', detail: String(e && e.message || e).slice(0, 200) }, 500); }
    }

    const m = url.pathname.match(SHARE);
    const home = url.pathname === '/' || url.pathname === '/index.html';
    if ((!m && !home) || (request.method !== 'GET' && request.method !== 'HEAD')) return env.ASSETS.fetch(request);

    const page = await env.ASSETS.fetch(new Request(new URL('/', url), { method: request.method, headers: request.headers }));
    if (!page.ok || !(page.headers.get('content-type') || '').includes('text/html')) return page;

    const o = url.origin;
    let title, desc, image, link;
    if (m) {
      const iq = Math.max(40, Math.min(160, parseInt(m[1], 10))), t = TIERS.find(x => iq >= x.min), nm = nameOf(m[2]);
      title = `${nm ? nm + ' 님' : '친구'}의 IQ는 ${iq}, ${t.name}`;
      desc = `${t.line}. 자세한 결과를 보고 나도 무료로 검사해 보기`;
      image = `${o}/og/${iq}.png?v=${IMG_VER}`;
      link = o + url.pathname;
    } else {
      image = `${o}/og.png?v=${IMG_VER}`;
      link = o + '/';
    }

    let rw = new HTMLRewriter()
      .on('html', setAttr('data-share', 'path'))
      .on('meta[property="og:image"]', setAttr('content', image))
      .on('head', { element(e) { e.append(`<meta property="og:url" content="${link}"><link rel="canonical" href="${o}/">`, { html: true }); } });
    if (m) {
      rw = rw
        .on('title', { element(e) { e.setInnerContent(title); } })
        .on('meta[property="og:title"]', setAttr('content', title))
        .on('meta[property="og:description"]', setAttr('content', desc))
        .on('meta[name="description"]', setAttr('content', desc))
        .on('meta[name="robots"]', setAttr('content', 'noindex, follow'));
    }
    const out = rw.transform(page), h = new Headers(out.headers);
    h.delete('content-length'); h.delete('etag');
    h.set('cache-control', 'public, max-age=0, must-revalidate');
    return new Response(out.body, { status: 200, headers: h });
  }
};
