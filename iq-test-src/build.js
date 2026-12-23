// node build.js  → out/ (또는 OUT=폴더 node build.js)
// index.html, admin.html, _worker.js 를 만듭니다. 미리보기 그림은 og/make.py 로 따로 만듭니다.
const fs = require('fs'), D = __dirname, rd = f => fs.readFileSync(D + '/' + f, 'utf8');
const VER = '6';
const ch = rd('characters.js'), e = rd('engine.js'), u = rd('ui.js');
for (const x of [ch, e, u]) if (x.includes('</script')) throw new Error('script tag inside js');
require(D + '/characters.js'); const C = globalThis.IQC;
const CLS = [['130 이상', '최우수', '2.2%'], ['120–129', '우수', '6.7%'], ['110–119', '평균 상', '16.1%'], ['90–109', '평균', '50.0%'], ['80–89', '평균 하', '16.1%'], ['70–79', '경계선', '6.7%'], ['69 이하', '매우 낮음', '2.2%']];
const rows = C.TIERS.map((t, i) => `<li><i style="background:${t.bg}">${C.charSVG(t.k)}</i><div><b>${t.name}</b><span>${t.line}</span></div><em>${CLS[i][0]}<small>${CLS[i][1]}, ${CLS[i][2]}</small></em></li>`).join('');
let t = rd('template.html');
const put = (k, v) => { if (!t.includes(k)) throw new Error('missing ' + k); t = t.split(k).join(v); };
put('/*__CHAR__*/', ch); put('/*__ENGINE__*/', e); put('/*__UI__*/', u); put('<!--__TIERROWS__-->', rows);
const OUT = process.env.OUT || D + '/out';
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(OUT + '/index.html', t);
const tiers = JSON.stringify(C.TIERS.map(x => ({ k: x.k, min: x.min, name: x.name, line: x.line })));
const w = rd('og/worker.src.js').replace('/*__TIERS__*/', tiers).replace('/*__VER__*/', VER);
fs.writeFileSync(OUT + '/_worker.js', w);
let adm = rd('og/admin.src.html'); if (!adm.includes('/*__CHAR__*/')) throw new Error('admin char');
adm = adm.split('/*__CHAR__*/').join(ch);
fs.writeFileSync(OUT + '/admin.html', adm);
console.log('index', t.length, 'worker', w.length, 'admin', adm.length);
