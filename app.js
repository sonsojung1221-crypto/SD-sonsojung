// 무음 카메라: getUserMedia 영상 프레임을 canvas로 캡처하므로 셔터음이 나지 않습니다.
const $ = id => document.getElementById(id);
const preview = $('preview');
let stream = null, facing = 'environment', timer = 0, busy = false;
let audioCtx = null, stabilizer = null, recorder = null, rawRecorder = null, recStart = 0, recTick = null, micStream = null;
let wakeLock = null;
const native = window.AndroidBridge; // 안드로이드 앱(APK)에서만 존재

// ---------- 설정 (이 기기에 기억) ----------
const store = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} }
};
let hideRec = store.get('hideRec', false);   // 촬영 중 표시(빨간 시간/버튼 변화) 숨기기
let stab = store.get('stab', true);          // 영상 손떨림 보정
let autoSave = store.get('autoSaveV2', false); // 촬영 즉시 기기에 저장 (기본: 끔, 갤러리에서 '저장'을 눌러야 저장)

// ---------- 저장소 (IndexedDB) ----------
const dbReady = new Promise((res, rej) => {
  const r = indexedDB.open('silent-camera', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true });
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => {
  const db = await dbReady;
  return new Promise((res, rej) => {
    const t = db.transaction('photos', mode), s = t.objectStore('photos');
    const req = fn(s);
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
};
const addItem = (blob, type, tag = '', thumb = null) => {
  if (autoSave) { if (native) saveNative(blob, type, tag).catch(() => {}); else downloadBlob(blob, type, tag); }
  return tx('readwrite', s => s.add({ blob, type, tag, thumb, time: Date.now() }));
};
// 가장 최근 항목 하나만 읽기 (전체를 읽지 않음)
const latestItem = () => dbReady.then(db => new Promise(res => {
  const r = db.transaction('photos').objectStore('photos').openCursor(null, 'prev');
  r.onsuccess = () => res(r.result ? r.result.value : null);
  r.onerror = () => res(null);
}));

// ---------- 썸네일 (목록·버튼용 작은 사진: 원본 대신 써서 빠르고 메모리를 덜 씀) ----------
const THUMB = 240;
function thumbFrom(src, w, h) {
  const sc = Math.min(1, THUMB / Math.min(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * sc)); c.height = Math.max(1, Math.round(h * sc));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.7));
}
// 예전에 찍어 썸네일이 없는 항목용: 원본에서 한 번 만들어 저장
async function thumbFromItem(p) {
  if (!isVideo(p)) {
    const bmp = await createImageBitmap(p.blob);
    try { return await thumbFrom(bmp, bmp.width, bmp.height); } finally { bmp.close && bmp.close(); }
  }
  const v = document.createElement('video'), u = URL.createObjectURL(p.blob);
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
  try {
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; setTimeout(rej, 6000); });
    if (isFinite(v.duration) && v.duration > 0.2) { v.currentTime = 0.1; await new Promise(r => { v.onseeked = r; setTimeout(r, 2000); }); }
    return await thumbFrom(v, v.videoWidth, v.videoHeight);
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); }
}
// 웹: 촬영 즉시 파일로 내려받아 저장 (안드로이드는 다운로드 폴더, 아이폰은 파일 앱/저장 확인창)
function downloadBlob(blob, type, tag = '') {
  const isPhoto = type === 'photo';
  const ext = isPhoto ? 'jpg' : ((blob.type || '').includes('mp4') ? 'mp4' : 'webm');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'silent-' + new Date().toISOString().replace(/[:.]/g, '-') + (tag === 'original' ? '-original' : '') + '.' + ext;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
// 앱에서는 촬영물을 기기 갤러리에도 자동 저장
async function saveNative(blob, type, tag = '') {
  const ext = type === 'photo' ? 'jpg' : ((blob.type || '').includes('mp4') ? 'mp4' : 'webm');
  const name = 'silent-' + new Date().toISOString().replace(/[:.]/g, '-') + (tag === 'original' ? '-original' : '') + '.' + ext;
  const id = native.saveBegin(name, blob.type || 'image/jpeg', type);
  if (!id) return;
  const CH = 768 * 1024; // 3의 배수 → base64 조각을 독립적으로 디코드 가능
  for (let o = 0; o < blob.size; o += CH) {
    const b64 = await new Promise(r => {
      const fr = new FileReader();
      fr.onload = () => r(fr.result.split(',')[1]);
      fr.readAsDataURL(blob.slice(o, o + CH));
    });
    native.saveChunk(id, b64);
  }
  native.saveEnd(id);
}
const allItems = () => tx('readonly', s => s.getAll()).then(a => a.reverse());
const delItem = id => tx('readwrite', s => s.delete(id));
const clearItems = () => tx('readwrite', s => s.clear());
const isVideo = p => p.type === 'video' || (p.blob.type || '').startsWith('video');
const extOf = p => isVideo(p) ? ((p.blob.type || '').includes('mp4') ? 'mp4' : 'webm') : 'jpg';

// ---------- 카메라 ----------
function showMessage(text) { const m = $('message'); m.textContent = text; m.hidden = false; }

async function startCamera() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }
    });
    preview.srcObject = stream;
    preview.classList.toggle('front', facing === 'user');
    $('message').hidden = true;
  } catch (e) {
    showMessage('카메라를 사용할 수 없습니다.\n브라우저의 카메라 권한을 허용하고 HTTPS(또는 localhost)로 접속해 주세요.');
  }
}

const shotCanvas = document.createElement('canvas'); // 매번 새로 만들지 않고 재사용
async function capture() {
  if (busy || !stream || !preview.videoWidth) return;
  busy = true;
  try {
    const c = shotCanvas;
    c.width = preview.videoWidth; c.height = preview.videoHeight; // 크기 지정 시 이전 내용·변형 초기화
    const ctx = c.getContext('2d');
    if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(preview, 0, 0);
    if ($('stealth').hidden) { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    const [blob, thumb] = await Promise.all([new Promise(r => c.toBlob(r, 'image/jpeg', 0.92)), thumbFrom(c, c.width, c.height)]);
    await addItem(blob, 'photo', '', thumb);
    setThumb(thumb);
  } finally { busy = false; }
}

async function shoot() {
  if (!timer) return capture();
  const cd = $('countdown');
  if ($('stealth').hidden) cd.hidden = false;
  for (let n = timer; n > 0; n--) { cd.textContent = n; await new Promise(r => setTimeout(r, 1000)); }
  cd.hidden = true;
  capture();
}

// ---------- 영상 손떨림 보정 (소프트웨어, 미리보기 지연 + 앞뒤 프레임 평활화) ----------
// 1) 프레임마다 작은 흑백 이미지로 이전 프레임 대비 이동량을 구해 카메라 경로(C)를 누적합니다.
// 2) 약 0.3초 늦게 출력하면서, 앞뒤 프레임의 경로를 가우시안으로 섞은 부드러운 경로(S)를 만듭니다.
// 3) S - C 만큼 화면을 반대로 밀어 그립니다. 앞 프레임까지 보기 때문에 흔들림만 정확히 지워지고,
//    큰 보정이 필요 없어 확대는 8%면 충분합니다. 소리도 같은 시간만큼 지연시켜 싱크를 맞춥니다.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const parabola = (a, b, c) => { const den = a - 2 * b + c; return den > 0 ? clamp((a - c) / (2 * den), -0.5, 0.5) : 0; };

// 이전 프레임 p 대비 현재 프레임 c 의 내용이 (dx,dy) 만큼 이동했는지 SAD 로 탐색 (중심 ox,oy 주변 ±r, 가장자리 m 제외)
function sadSearch(p, c, w, h, ox, oy, r, m) {
  const n = 2 * r + 1, grid = new Float32Array(n * n);
  let best = Infinity, bx = ox, by = oy;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const sx = ox + dx, sy = oy + dy;
    let t = 0;
    for (let y = m; y < h - m; y++) {
      const row = y * w, prow = (y - sy) * w - sx;
      for (let x = m; x < w - m; x++) t += Math.abs(c[row + x] - p[prow + x]);
    }
    grid[(dy + r) * n + dx + r] = t;
    if (t < best) { best = t; bx = sx; by = sy; }
  }
  const ix = bx - ox + r, iy = by - oy + r;
  let fx = bx, fy = by;
  if (ix > 0 && ix < n - 1) fx += parabola(grid[iy * n + ix - 1], best, grid[iy * n + ix + 1]);
  if (iy > 0 && iy < n - 1) fy += parabola(grid[(iy - 1) * n + ix], best, grid[(iy + 1) * n + ix]);
  return [fx, fy];
}
const halve = (g, w, h) => {
  const cw = w >> 1, ch = h >> 1, o = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = 2 * y * w + 2 * x;
    o[y * cw + x] = (g[i] + g[i + 1] + g[i + w] + g[i + w + 1]) >> 2;
  }
  return o;
};
// 거친 해상도에서 크게 찾고, 원래 해상도에서 미세 조정 (계산량 약 1/6)
function estimateShift(pf, pc, cf, cc, w, h) {
  const [cx, cy] = sadSearch(pc, cc, w >> 1, h >> 1, 0, 0, 4, 5);
  return sadSearch(pf, cf, w, h, Math.round(cx * 2), Math.round(cy * 2), 2, 11);
}
// 프레임 k 주변(±hw)의 경로를 가우시안 가중 평균 (가장자리는 있는 프레임만 사용)
function smoothAt(P, k, n, hw, gw) {
  let s = 0, sw = 0;
  for (let j = Math.max(0, k - hw), e = Math.min(n - 1, k + hw); j <= e; j++) { const g = gw[j - k + hw]; s += g * P[j]; sw += g; }
  return s / sw;
}

function startStabilizer(fps) {
  const vw = preview.videoWidth, vh = preview.videoHeight;
  const sc = Math.min(1, ((navigator.deviceMemory || 0) >= 4 ? 1920 : 1280) / vw);
  const W = Math.round(vw * sc), H = Math.round(vh * sc);
  const HW = W > 1300 ? 8 : 10;                       // 앞뒤로 참고하는 프레임 수 (출력 지연 = HW 프레임)
  fps = fps || 30;
  const delay = HW / fps;
  const ZOOM = 1.08, MX = W * (ZOOM - 1) / 2, MY = H * (ZOOM - 1) / 2;
  const gw = Array.from({ length: 2 * HW + 1 }, (_, i) => Math.exp(-((i - HW) ** 2) / (2 * (HW / 2.5) ** 2)));

  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const octx = out.getContext('2d'); octx.imageSmoothingQuality = 'high';
  const SW = 160, SH = Math.max(40, Math.round(SW * vh / vw / 2) * 2), K = W / SW;
  const small = document.createElement('canvas'); small.width = SW; small.height = SH;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  const ring = Array.from({ length: HW + 2 }, () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d'); });
  const PX = [], PY = [];
  let n = 0, next = 0, Cx = 0, Cy = 0, pf = null, pc = null, running = true;

  const emit = k => {
    const tx = clamp(smoothAt(PX, k, n, HW, gw) - PX[k], -MX, MX);
    const ty = clamp(smoothAt(PY, k, n, HW, gw) - PY[k], -MY, MY);
    octx.setTransform(ZOOM, 0, 0, ZOOM, W / 2 * (1 - ZOOM) + tx, H / 2 * (1 - ZOOM) + ty);
    octx.drawImage(ring[k % ring.length].canvas, 0, 0);
  };
  const onFrame = () => {
    if (!running) return;
    if (preview.videoWidth) {
      sctx.drawImage(preview, 0, 0, SW, SH);
      const d = sctx.getImageData(0, 0, SW, SH).data, g = new Uint8Array(SW * SH);
      for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
      const gc = halve(g, SW, SH);
      if (pf) { const [dx, dy] = estimateShift(pf, pc, g, gc, SW, SH); Cx += dx * K; Cy += dy * K; }
      pf = g; pc = gc;
      PX.push(Cx); PY.push(Cy);
      ring[n % ring.length].drawImage(preview, 0, 0, W, H);
      n++;
      if (n - 1 - HW >= next) emit(next++);
    }
    schedule();
  };
  const schedule = () => preview.requestVideoFrameCallback ? preview.requestVideoFrameCallback(onFrame) : requestAnimationFrame(onFrame);
  schedule();
  const track = out.captureStream(fps).getVideoTracks()[0];
  return {
    track, delay,
    // 남은 프레임을 실제 속도로 마저 내보낸 뒤 끝냄 (지연된 마지막 0.3초까지 저장)
    flush() {
      running = false;
      return new Promise(res => {
        const step = () => { if (next >= n) return setTimeout(res, 1000 / fps); emit(next++); setTimeout(step, 1000 / fps); };
        step();
      });
    },
    stop() { running = false; track.stop(); }
  };
}

// ---------- 영상 촬영 ----------
async function toggleRecord() {
  if (recorder) return stopRecord();
  if (!stream) return;
  let tracks = [...stream.getVideoTracks()];
  const rawVideo = [...tracks];
  if (stab && HTMLCanvasElement.prototype.captureStream && preview.videoWidth) {
    try {
      const fr = stream.getVideoTracks()[0].getSettings().frameRate;
      stabilizer = startStabilizer(fr && fr > 5 ? fr : 30); tracks = [stabilizer.track];
    } catch (e) { stabilizer = null; }
  }
  try { // 소리는 마이크 허용 시에만 녹음
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) { micStream = null; }
  // 보정 영상은 화면이 delay 만큼 늦게 나오므로 소리도 같은 만큼 늦춰 싱크를 맞춤
  let stabAudio = micStream ? micStream.getAudioTracks() : [];
  if (stabilizer && micStream && window.AudioContext) {
    try {
      audioCtx = new AudioContext();
      const dl = audioCtx.createDelay(1); dl.delayTime.value = stabilizer.delay;
      const dst = audioCtx.createMediaStreamDestination();
      audioCtx.createMediaStreamSource(micStream).connect(dl); dl.connect(dst);
      stabAudio = dst.stream.getAudioTracks();
    } catch (e) { audioCtx = null; stabAudio = micStream.getAudioTracks(); }
  }
  tracks.push(...stabAudio);
  const types = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  const mime = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t));
  if (!mime) {
    if (stabilizer) { stabilizer.stop(); stabilizer = null; }
    if (audioCtx) { audioCtx.close(); audioCtx = null; }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    alert('이 브라우저는 영상 촬영을 지원하지 않습니다.'); return;
  }
  const thumbP = thumbFrom(preview, preview.videoWidth, preview.videoHeight).catch(() => null);
  const makeRecorder = (recTracks, tag) => {
    const chunks = [];
    const r = new MediaRecorder(new MediaStream(recTracks), { mimeType: mime });
    r.ondataavailable = e => e.data.size && chunks.push(e.data);
    r.onstop = async () => {
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      const thumb = await thumbP;
      if (blob.size) { await addItem(blob, 'video', tag, thumb); setThumb(thumb); }
    };
    return r;
  };
  const audio = micStream ? micStream.getAudioTracks() : [];
  recorder = makeRecorder(tracks, stabilizer ? 'stab' : '');
  // 손떨림 보정이 켜져 있으면 보정 전 원본 영상도 따로 같이 저장
  rawRecorder = stabilizer ? makeRecorder([...rawVideo, ...audio], 'original') : null;
  recorder.start(1000);
  if (rawRecorder) rawRecorder.start(1000);
  recStart = Date.now();
  if (!hideRec) { $('recBtn').classList.add('on'); $('badge').classList.add('rec'); }
  recTick = setInterval(() => {
    if (hideRec) return;
    const s = Math.floor((Date.now() - recStart) / 1000);
    $('badge').textContent = '● ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }, 500);
}
async function stopRecord() {
  if (!recorder) return;
  const r = recorder, raw = rawRecorder, st = stabilizer, mic = micStream, ctx = audioCtx;
  recorder = rawRecorder = stabilizer = micStream = audioCtx = null;
  clearInterval(recTick);
  $('recBtn').classList.remove('on');
  $('badge').classList.remove('rec');
  $('badge').textContent = '🔇 무음';
  const finish = () => { // 녹화가 모두 마무리된 뒤 자원 정리
    if (st) st.stop();
    if (ctx) ctx.close();
    if (mic) mic.getTracks().forEach(t => t.stop());
  };
  let pending = raw ? 2 : 1;
  const done = () => { if (--pending === 0) finish(); };
  r.addEventListener('stop', done);
  if (raw) { raw.addEventListener('stop', done); raw.stop(); } // 원본은 바로 종료
  if (st) await st.flush();                                   // 보정본은 지연된 마지막 프레임까지 내보낸 뒤 종료
  r.stop();
}

// ---------- 스텔스 모드 (검은 화면) ----------
async function keepAwake() {
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {}
}
function enterStealth() {
  $('stealth').hidden = false;
  if (native) native.setStealth(true);
  keepAwake();
  if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
}
function exitStealth() {
  $('stealth').hidden = true;
  if (native) native.setStealth(false);
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
// 위쪽 절반 터치: 사진 / 아래쪽 절반 터치: 영상 시작·종료 / 1.5초 길게 누르기: 스텔스 해제
(() => {
  const el = $('stealth'); let t = null, long = false;
  el.addEventListener('pointerdown', () => { long = false; t = setTimeout(() => { long = true; exitStealth(); }, 1500); });
  el.addEventListener('pointerup', e => {
    clearTimeout(t);
    if (long) return;
    (e.clientY < innerHeight / 2) ? shoot() : toggleRecord();
  });
  el.addEventListener('pointercancel', () => clearTimeout(t));
  el.addEventListener('contextmenu', e => e.preventDefault());
})();

// ---------- 카메라 버튼의 작은 사진 ----------
let thumbUrl = null;
function setThumb(blob) {
  const img = $('thumbImg');
  if (thumbUrl) URL.revokeObjectURL(thumbUrl);
  thumbUrl = blob ? URL.createObjectURL(blob) : null;
  if (thumbUrl) img.src = thumbUrl; else img.removeAttribute('src');
}
async function refreshThumb() {
  const p = await latestItem();
  setThumb(p ? (p.thumb || (isVideo(p) ? null : p.blob)) : null);
}

// ---------- 갤러리 (목록) ----------
let items = [], gridUrls = [], thumbQueue = Promise.resolve();
const grid = $('grid');
async function openGallery() {
  items = await allItems();
  gridUrls.forEach(URL.revokeObjectURL); gridUrls = [];
  const frag = document.createDocumentFragment();
  items.forEach((p, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'item' + (isVideo(p) ? ' vid' : '');
    wrap.dataset.i = i;
    const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    if (p.thumb) { const u = URL.createObjectURL(p.thumb); gridUrls.push(u); img.src = u; }
    else queueThumb(p, img);
    wrap.appendChild(img); frag.appendChild(wrap);
  });
  grid.replaceChildren(frag);
  $('empty').hidden = items.length > 0;
  $('gallery').hidden = false;
  if (!recorder) preview.pause(); // 목록을 보는 동안 카메라 화면 그리기 멈춤 (배터리 절약)
}
// 썸네일이 없는 예전 항목은 하나씩 차례로 만들어 저장 (한꺼번에 하면 버벅임)
function queueThumb(p, img) {
  thumbQueue = thumbQueue.then(async () => {
    if ($('gallery').hidden) return;
    try {
      const t = await thumbFromItem(p);
      if (!t) return;
      p.thumb = t;
      tx('readwrite', s => s.put(p)).catch(() => {});
      const u = URL.createObjectURL(t); gridUrls.push(u); img.src = u;
    } catch (e) {}
  });
}
function closeGallery() {
  $('gallery').hidden = true;
  grid.replaceChildren();
  gridUrls.forEach(URL.revokeObjectURL); gridUrls = [];
  preview.play().catch(() => {});
  refreshThumb();
}
grid.onclick = e => { const w = e.target.closest('.item'); if (w) openViewer(+w.dataset.i); };

// ---------- 크게 보기 (옆으로 넘겨 보기) ----------
// 가로로 늘어선 칸을 손가락으로 넘기면 한 장씩 멈춥니다(scroll-snap).
// 메모리를 아끼려고 지금 사진과 바로 옆 사진만 원본을 불러옵니다.
const track = $('track');
const fullUrls = new Map(), loaded = new Set();
let vIdx = -1;
const current = () => items[vIdx];
const fileName = p => 'silent-' + new Date(p.time).toISOString().replace(/[:.]/g, '-') + (p.tag === 'original' ? '-original' : '') + '.' + extOf(p);
function fullUrl(p) {
  let u = fullUrls.get(p.id);
  if (!u) { u = URL.createObjectURL(p.blob); fullUrls.set(p.id, u); }
  return u;
}
function loadSlide(i) {
  const slide = track.children[i];
  if (!slide || loaded.has(i)) return;
  const p = items[i];
  let el;
  if (isVideo(p)) { el = document.createElement('video'); el.controls = true; el.playsInline = true; el.preload = 'metadata'; }
  else { el = new Image(); el.alt = '사진'; el.decoding = 'async'; }
  el.src = fullUrl(p);
  slide.appendChild(el);
  loaded.add(i);
}
function unloadSlide(i) {
  const slide = track.children[i], p = items[i];
  loaded.delete(i);
  if (slide) {
    const el = slide.firstChild;
    if (el && el.tagName === 'VIDEO') { el.pause(); el.removeAttribute('src'); el.load(); }
    slide.replaceChildren();
  }
  const u = p && fullUrls.get(p.id);
  if (u) { URL.revokeObjectURL(u); fullUrls.delete(p.id); }
}
function showSlide(i) {
  if (i === vIdx || i < 0 || i >= items.length) return;
  const old = track.children[vIdx]?.firstChild;
  if (old && old.tagName === 'VIDEO') old.pause();
  vIdx = i;
  [...loaded].forEach(j => { if (Math.abs(j - i) > 1) unloadSlide(j); });
  for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < items.length) loadSlide(j);
  const p = items[i], a = $('viewerSave');
  a.href = fullUrl(p); a.download = fileName(p);
  $('counter').textContent = (i + 1) + ' / ' + items.length;
  $('prevBtn').disabled = i === 0;
  $('nextBtn').disabled = i === items.length - 1;
}
function openViewer(i) {
  const frag = document.createDocumentFragment();
  for (let j = 0; j < items.length; j++) { const d = document.createElement('div'); d.className = 'slide'; frag.appendChild(d); }
  track.replaceChildren(frag);
  loaded.clear(); vIdx = -1;
  $('viewer').hidden = false;
  track.scrollLeft = i * track.clientWidth;
  showSlide(i);
}
function closeViewer() {
  [...loaded].forEach(unloadSlide);
  fullUrls.forEach(u => URL.revokeObjectURL(u)); fullUrls.clear();
  track.replaceChildren();
  $('viewer').hidden = true; vIdx = -1;
}
const goSlide = d => {
  const i = clamp(vIdx + d, 0, items.length - 1);
  track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
};
let scrollRaf = 0;
track.addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0;
    const w = track.clientWidth;
    if (w && vIdx >= 0) showSlide(clamp(Math.round(track.scrollLeft / w), 0, items.length - 1));
  });
}, { passive: true });
addEventListener('resize', () => { if (vIdx >= 0) track.scrollLeft = vIdx * track.clientWidth; });
$('prevBtn').onclick = () => goSlide(-1);
$('nextBtn').onclick = () => goSlide(1);

$('shutter').onclick = shoot;
$('recBtn').onclick = toggleRecord;
$('stealthBtn').onclick = enterStealth;
function paintToggles() {
  $('stabBtn').classList.toggle('off', !stab);
  $('hideBtn').classList.toggle('off', !hideRec);
  $('saveBtn').classList.toggle('off', !autoSave);
}
$('stabBtn').onclick = () => { if (recorder) return; stab = !stab; store.set('stab', stab); paintToggles(); };
$('hideBtn').onclick = () => { hideRec = !hideRec; store.set('hideRec', hideRec); paintToggles(); };
$('saveBtn').onclick = () => { autoSave = !autoSave; store.set('autoSaveV2', autoSave); paintToggles(); };
paintToggles();
$('flipBtn').onclick = () => { if (recorder) return; facing = facing === 'user' ? 'environment' : 'user'; startCamera(); };
$('timerBtn').onclick = () => {
  timer = timer === 0 ? 3 : timer === 3 ? 10 : 0;
  $('timerLabel').textContent = timer ? timer + '초' : '끔';
};
$('thumb').onclick = $('galleryBtn').onclick = openGallery;
$('closeGallery').onclick = closeGallery;
$('viewerClose').onclick = closeViewer;
$('viewerDelete').onclick = async () => {
  const p = current();
  if (!p || !confirm('삭제할까요?')) return;
  const i = vIdx;
  await delItem(p.id);
  closeViewer();
  await openGallery();
  if (items.length) openViewer(Math.min(i, items.length - 1)); // 삭제 후 옆 사진으로 계속 보기
};
$('clearAll').onclick = async () => {
  if (confirm('모두 삭제할까요?')) { await clearItems(); openGallery(); }
};
// 앱(APK)에서 볼륨 버튼이 눌리면 네이티브가 호출: 업=사진, 다운=영상
window.nativeKey = k => {
  if (!$('gallery').hidden || !$('viewer').hidden) return;
  k === 'up' ? shoot() : toggleRecord();
};
// 앱(APK)에서는 '저장'을 누르면 기기 갤러리에 저장
$('viewerSave').onclick = e => {
  const p = current();
  if (!native || !p) return;
  e.preventDefault();
  saveNative(p.blob, isVideo(p) ? 'video' : 'photo', p.tag || '').then(() => alert('갤러리에 저장했습니다.'));
};
// 볼륨 업: 사진 / 볼륨 다운: 영상 (※ 브라우저가 볼륨 키를 전달하는 기기에서만 동작)
document.addEventListener('keydown', e => {
  if (!$('viewer').hidden) {
    if (e.key === 'ArrowLeft') goSlide(-1);
    else if (e.key === 'ArrowRight') goSlide(1);
    else if (e.key === 'Escape') closeViewer();
    return;
  }
  const camera = $('gallery').hidden;
  if (!camera) return;
  if (e.key === 'AudioVolumeUp' || e.key === 'VolumeUp') { e.preventDefault(); shoot(); }
  else if (e.key === 'AudioVolumeDown' || e.key === 'VolumeDown') { e.preventDefault(); toggleRecord(); }
  else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); shoot(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { // 다른 앱으로 가면 카메라를 꺼서 배터리 절약 (촬영 중이면 유지)
    if (!recorder && stream) { stream.getTracks().forEach(t => t.stop()); }
    return;
  }
  if (!stream?.active) startCamera();
  if (!$('stealth').hidden) keepAwake();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
refreshThumb();
startCamera();
