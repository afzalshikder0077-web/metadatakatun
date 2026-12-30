// @ts-nocheck
/* Browser-only upload/tune logic, ported unchanged from the owner's original page. */
export function initKatun() {
  var ctl = new AbortController(), sig = { signal: ctl.signal };
  var $ = function (i) { return document.getElementById(i) };
  var drop = $('drop'), out = $('out'), statusEl = $('status'), prog = $('prog'), media = $('media'), dl = $('dl'), again = $('again');
  var lastURL = null;

  $('bGallery').onclick = function () { $('fGallery').click() };
  $('fGallery').onchange = function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) handle(f) };
  ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('over') }, sig) });
  ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('over') }, sig) });
  drop.addEventListener('drop', function (e) { var f = e.dataTransfer.files[0]; if (f) handle(f) }, sig);
  again.onclick = function () { reset(); window.scrollTo({ top: 0, behavior: 'smooth' }) };

  function reset() { media.innerHTML = ''; out.style.display = 'none'; dl.hidden = true; again.hidden = true; prog.hidden = true; if (lastURL) { URL.revokeObjectURL(lastURL); lastURL = null } }
  function show(msg, busy) { out.style.display = 'block'; statusEl.textContent = msg; prog.hidden = !busy }
  function rnd(a, b) { return a + Math.random() * (b - a) }

  /* edit settings: no crop, random tune of 1% or less */
  function params() { return { crop: 0, sat: rnd(0.99, 1.01), con: rnd(0.99, 1.01), bri: rnd(0.99, 1.01) } }
  var filterOK = (function () { try { var c = document.createElement('canvas').getContext('2d'); c.filter = 'saturate(1.1)'; return c.filter === 'saturate(1.1)' } catch (e) { return false } })();
  function filterStr(p) { return 'saturate(' + p.sat + ') contrast(' + p.con + ') brightness(' + p.bri + ')' }
  function pixelTune(ctx, w, h, p) {
    var d = ctx.getImageData(0, 0, w, h), a = d.data, i, r, g, b, l;
    for (i = 0; i < a.length; i += 4) {
      r = a[i]; g = a[i + 1]; b = a[i + 2]; l = .299 * r + .587 * g + .114 * b;
      r = l + (r - l) * p.sat; g = l + (g - l) * p.sat; b = l + (b - l) * p.sat;
      r = ((r - 128) * p.con + 128) * p.bri; g = ((g - 128) * p.con + 128) * p.bri; b = ((b - 128) * p.con + 128) * p.bri;
      a[i] = r < 0 ? 0 : r > 255 ? 255 : r; a[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; a[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    }
    ctx.putImageData(d, 0, 0);
  }
  function drawTuned(ctx, src, sw, sh, p, ow, oh) {
    var cx = sw * p.crop, cy = sh * p.crop;
    if (filterOK) { ctx.filter = filterStr(p); ctx.drawImage(src, cx, cy, sw - 2 * cx, sh - 2 * cy, 0, 0, ow, oh); ctx.filter = 'none' }
    else { ctx.drawImage(src, cx, cy, sw - 2 * cx, sh - 2 * cy, 0, 0, ow, oh); pixelTune(ctx, ow, oh, p) }
  }

  function handle(file) {
    reset();
    if (file.type.indexOf('image') === 0) doImage(file);
    else if (file.type.indexOf('video') === 0) doVideo(file);
    else show('শুধু ছবি বা ভিডিও দেওয়া যাবে।', false);
  }

  function loadImg(file) {
    if (window.createImageBitmap) { return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(fallback) }
    return fallback();
    function fallback() { return new Promise(function (res, rej) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { res(im) }; im.onerror = rej; im.src = u }) }
  }
  function finish(blob, ext, isVideo) {
    lastURL = URL.createObjectURL(blob);
    var el = document.createElement(isVideo ? 'video' : 'img');
    el.src = lastURL; if (isVideo) { el.controls = true; el.playsInline = true } else el.alt = 'আপলোড করা ছবি';
    media.innerHTML = ''; media.appendChild(el);
    dl.href = lastURL; dl.download = 'katun-' + Date.now() + '.' + ext; dl.hidden = false; again.hidden = false; prog.hidden = true;
    show('আপলোড সম্পন্ন হয়েছে ✓', false);
  }

  function doImage(file) {
    show('আপলোড হচ্ছে…', true); prog.removeAttribute('value');
    loadImg(file).then(function (im) {
      var sw = im.width || im.naturalWidth, sh = im.height || im.naturalHeight, p = params();
      var cw = sw * (1 - 2 * p.crop), ch = sh * (1 - 2 * p.crop), k = Math.min(1, 4096 / Math.max(cw, ch));
      var ow = Math.round(cw * k), oh = Math.round(ch * k);
      var c = document.createElement('canvas'); c.width = ow; c.height = oh;
      drawTuned(c.getContext('2d'), im, sw, sh, p, ow, oh);
      c.toBlob(function (b) { b ? finish(b, 'jpg', false) : show('ছবিটি প্রসেস করা যায়নি।', false) }, 'image/jpeg', 0.93);
    }).catch(function () { show('ছবিটি খোলা যায়নি।', false) });
  }

  function doVideo(file) {
    if (!window.MediaRecorder) { show('এই ব্রাউজারে ভিডিও আপলোড সাপোর্ট করে না। ছবি দিন বা অন্য ব্রাউজার চেষ্টা করুন।', false); return }
    show('আপলোড হচ্ছে… ট্যাবটি খোলা রাখুন', true); prog.value = 0;
    var u = URL.createObjectURL(file), v = document.createElement('video');
    v.src = u; v.playsInline = true; v.preload = 'auto';
    v.onerror = function () { URL.revokeObjectURL(u); show('ভিডিওটি খোলা যায়নি।', false) };
    v.onloadedmetadata = function () {
      var p = params(), sw = v.videoWidth, sh = v.videoHeight; p.sat = 1; p.con = 1; p.bri = rnd(1.004, 1.009);
      var cw = sw * (1 - 2 * p.crop), ch = sh * (1 - 2 * p.crop), k = Math.min(1, 1280 / Math.max(cw, ch));
      var ow = Math.round(cw * k / 2) * 2, oh = Math.round(ch * k / 2) * 2;
      var c = document.createElement('canvas'); c.width = ow; c.height = oh;
      var ctx = c.getContext('2d'), stream = c.captureStream(30), ac = null;
      try {
        var AC = window.AudioContext || window.webkitAudioContext; ac = new AC();
        var src = ac.createMediaElementSource(v), dest = ac.createMediaStreamDestination();
        src.connect(dest); dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t) });
      } catch (e) { v.muted = true }
      var types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'], mime = '';
      for (var i = 0; i < types.length; i++) { if (MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break } }
      var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : { videoBitsPerSecond: 5000000 }), chunks = [];
      rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data) };
      rec.onstop = function () {
        URL.revokeObjectURL(u); if (ac) ac.close();
        var type = rec.mimeType || mime || 'video/webm';
        finish(new Blob(chunks, { type: type }), type.indexOf('mp4') > -1 ? 'mp4' : 'webm', true);
      };
      var done = false;
      function frame() {
        if (done) return;
        drawTuned(ctx, v, sw, sh, p, ow, oh);
        if (v.duration) prog.value = v.currentTime / v.duration;
        requestAnimationFrame(frame);
      }
      v.onended = function () { done = true; setTimeout(function () { rec.stop() }, 150) };
      if (ac && ac.state === 'suspended') ac.resume();
      rec.start(500);
      v.play().then(frame).catch(function () { done = true; try { rec.stop() } catch (e) { } show('ভিডিওটি প্রসেস করা যায়নি। আবার চেষ্টা করুন।', false) });
    };
  }

  return function () { ctl.abort() };
}
