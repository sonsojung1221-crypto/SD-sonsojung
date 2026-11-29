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
const addItem = (blob, type, tag = '') => {
  if (autoSave) { if (native) saveNative(blob, type, tag).catch(() => {}); else downloadBlob(blob, type, tag); }
  return tx('readwrite', s => s.add({ blob, type, tag, time: Date.now() }));
};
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

async function capture() {
  if (busy || !stream || !preview.videoWidth) return;
  busy = true;
  const c = document.createElement('canvas');
  c.width = preview.videoWidth; c.height = preview.videoHeight;
  const ctx = c.getContext('2d');
  if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(preview, 0, 0);
  if ($('stealth').hidden) { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  await addItem(blob, 'photo');
  await refreshThumb();
  busy = false;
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
  const makeRecorder = (recTracks, tag) => {
    const chunks = [];
    const r = new MediaRecorder(new MediaStream(recTracks), { mimeType: mime });
    r.ondataavailable = e => e.data.size && chunks.push(e.data);
    r.onstop = async () => {
      const blob = new Blob(chunks, { type: mime.split(';')[0] });
      if (blob.size) await addItem(blob, 'video', tag);
      await refreshThumb();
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

// ---------- UI ----------
let thumbUrl;
async function refreshThumb() {
  const list = await allItems();
  if (thumbUrl) URL.revokeObjectURL(thumbUrl);
  const img = $('thumbImg');
  const first = list[0];
  if (first && !isVideo(first)) { thumbUrl = URL.createObjectURL(first.blob); img.src = thumbUrl; }
  else img.removeAttribute('src');
}

let urls = [];
async function openGallery() {
  const list = await allItems();
  urls.forEach(URL.revokeObjectURL); urls = [];
  const grid = $('grid'); grid.innerHTML = '';
  list.forEach(p => {
    const u = URL.createObjectURL(p.blob); urls.push(u);
    const wrap = document.createElement('div'); wrap.className = 'item' + (isVideo(p) ? ' vid' : '');
    let el;
    if (isVideo(p)) { el = document.createElement('video'); el.src = u + '#t=0.1'; el.muted = true; el.preload = 'metadata'; el.playsInline = true; }
    else { el = new Image(); el.src = u; el.alt = '사진'; }
    el.onclick = () => openViewer(p, u);
    wrap.appendChild(el); grid.appendChild(wrap);
  });
  $('empty').hidden = list.length > 0;
  $('gallery').hidden = false;
}
let current;
function openViewer(p, u) {
  current = p;
  const v = isVideo(p);
  $('viewerImg').hidden = v; $('viewerVideo').hidden = !v;
  if (v) $('viewerVideo').src = u; else $('viewerImg').src = u;
  const a = $('viewerSave'); a.href = u;
  a.download = 'silent-' + new Date(p.time).toISOString().replace(/[:.]/g, '-') + (p.tag === 'original' ? '-original' : '') + '.' + extOf(p);
  $('viewer').hidden = false;
}
function closeViewer() { $('viewerVideo').pause(); $('viewer').hidden = true; }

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
$('closeGallery').onclick = () => { $('gallery').hidden = true; refreshThumb(); };
$('viewerClose').onclick = closeViewer;
$('viewerDelete').onclick = async () => {
  if (!confirm('삭제할까요?')) return;
  await delItem(current.id); closeViewer(); openGallery();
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
  if (!native || !current) return;
  e.preventDefault();
  saveNative(current.blob, isVideo(current) ? 'video' : 'photo', current.tag || '').then(() => alert('갤러리에 저장했습니다.'));
};
// 볼륨 업: 사진 / 볼륨 다운: 영상 (※ 브라우저가 볼륨 키를 전달하는 기기에서만 동작)
document.addEventListener('keydown', e => {
  const camera = $('gallery').hidden && $('viewer').hidden;
  if (!camera) return;
  if (e.key === 'AudioVolumeUp' || e.key === 'VolumeUp') { e.preventDefault(); shoot(); }
  else if (e.key === 'AudioVolumeDown' || e.key === 'VolumeDown') { e.preventDefault(); toggleRecord(); }
  else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); shoot(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (!stream?.active) startCamera();
  if (!$('stealth').hidden) keepAwake();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
refreshThumb();
startCamera();
