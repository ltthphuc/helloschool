/* HelloSchool — app luyện đọc: nhìn chữ, đọc, máy nhận diện giọng nói, đúng thì lên level. */
(function () {
  'use strict';
  var VERSION = '1.0';
  var KEY = 'doc_tieng_anh_v1';
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Lưu tiến độ trên máy ----------
  var S = load();
  function load() {
    var d = { name: '', accent: 'en-US', autoSay: false, unlocked: 0, stars: {}, best: {} };
    try { Object.assign(d, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  // ---------- Chuyển màn hình ----------
  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    window.scrollTo(0, 0);
  }

  // ---------- Kiểm tra trình duyệt ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function checkSupport() {
    var msg = [];
    var ua = navigator.userAgent;
    if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(ua)) {
      msg.push('Em đang mở trong Zalo/Facebook nên micro có thể không chạy. Bấm ⋮ hoặc ⋯ rồi chọn <b>Mở bằng trình duyệt</b> (Chrome hoặc Safari).');
    }
    if (!SR) {
      msg.push('Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy dùng <b>Chrome</b> (Android) hoặc <b>Safari</b> (iPhone).');
    } else if (!window.isSecureContext) {
      msg.push('Trang phải mở bằng địa chỉ <b>https://</b> thì mới dùng được micro.');
    }
    if (navigator.onLine === false) msg.push('Máy đang mất mạng: nhận diện giọng nói cần có internet.');
    $('warn').innerHTML = msg.join('<br>');
    $('warn').classList.toggle('hidden', !msg.length);
  }
  window.addEventListener('online', checkSupport);
  window.addEventListener('offline', checkSupport);

  // ---------- Đọc mẫu (Text-to-speech) ----------
  var voices = [];
  function loadVoices() { if (window.speechSynthesis) voices = speechSynthesis.getVoices(); }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function say(text, slow) {
    if (!window.speechSynthesis) { alert('Máy chưa hỗ trợ đọc mẫu.'); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = S.accent;
    var v = voices.filter(function (x) { return x.lang && x.lang.replace('_', '-') === S.accent; })[0] ||
      voices.filter(function (x) { return /^en/i.test(x.lang); })[0];
    if (v) u.voice = v;
    u.rate = slow ? 0.55 : 0.85;
    speechSynthesis.speak(u);
  }

  // ---------- Nghe giọng (Speech recognition) ----------
  var rec = null;
  /* Nghe 1 lần. cb.onText(câu tạm), cb.onDone(danh sách phương án | null, mãLỗi) */
  function listen(cb) {
    var Rec = window.__FakeSR || SR; // __FakeSR: chỉ dùng khi kiểm thử
    if (!Rec) { cb.onDone(null, 'unsupported'); return; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    var r = new Rec();
    rec = r;
    r.lang = 'en-US';
    r.interimResults = true;
    r.maxAlternatives = 5;
    r.continuous = false;
    var finished = false, lastAlts = null, err = null;
    function done(alts, e) {
      if (finished) return;
      finished = true; rec = null;
      cb.onDone(alts, e);
    }
    r.onresult = function (ev) {
      var res = ev.results[ev.results.length - 1];
      var alts = [];
      for (var i = 0; i < res.length; i++) if (res[i].transcript) alts.push(res[i].transcript.trim());
      // Ghép các đoạn (nếu máy chia câu thành nhiều phần)
      if (ev.results.length > 1) {
        var whole = '';
        for (var k = 0; k < ev.results.length; k++) whole += ' ' + ev.results[k][0].transcript;
        alts.unshift(whole.trim());
      }
      lastAlts = alts;
      if (alts[0]) cb.onText(alts[0]);
      if (res.isFinal) { try { r.stop(); } catch (e) { } done(alts, null); }
    };
    r.onerror = function (ev) { err = ev.error; };
    r.onend = function () {
      // Safari đôi khi kết thúc mà không báo "isFinal": dùng câu tạm cuối cùng
      if (lastAlts && lastAlts.length) done(lastAlts, null);
      else done(null, err || 'no-speech');
    };
    try { r.start(); } catch (e) { done(null, 'start'); }
  }
  function stopListen() { if (rec) { try { rec.stop(); } catch (e) { } } }

  function errText(e) {
    switch (e) {
      case 'not-allowed': case 'service-not-allowed':
        return 'Máy chưa cho dùng micro. Bấm biểu tượng 🔒 trên thanh địa chỉ → cho phép <b>Micro</b>, rồi thử lại.';
      case 'network': return 'Không kết nối được máy chủ nhận diện. Kiểm tra mạng internet rồi thử lại.';
      case 'audio-capture': return 'Không tìm thấy micro trên máy.';
      case 'unsupported': return 'Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy dùng Chrome hoặc Safari.';
      case 'aborted': return '';
      default: return 'Chưa nghe thấy gì. Bấm 🎤 và đọc to, rõ hơn nhé.';
    }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- Màn hình chính ----------
  function starText(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function renderHome() {
    $('helloText').textContent = S.name ? 'Chào ' + S.name + '!' : 'Chào bạn! (đặt tên ở ⚙️)';
    $('passPct').textContent = Math.round(CONFIG.passRate * 100) + '%';
    var total = 0, box = $('levels');
    box.innerHTML = '';
    LEVELS.forEach(function (lv, i) {
      var st = S.stars[i] || 0; total += st;
      var b = document.createElement('button');
      b.className = 'lv' + (i > S.unlocked ? ' locked' : '') + (i === S.unlocked ? ' current' : '');
      b.innerHTML = '<div class="ic">' + lv.icon + '</div><div class="no">LEVEL ' + (i + 1) + '</div>' +
        '<div class="nm">' + esc(lv.title) + '</div><div class="ds">' + esc(lv.desc) + '</div>' +
        '<div class="st">' + starText(st) + '</div>';
      b.onclick = function () {
        if (i > S.unlocked) { alert('Em cần qua Level ' + i + ' trước nhé!'); return; }
        startLevel(i);
      };
      box.appendChild(b);
    });
    $('totalStars').textContent = total;
    checkSupport();
    show('home');
  }

  // ---------- Luyện đọc ----------
  var P = null; // { lv, idx, used, done, results: [] }
  function startLevel(i) {
    P = { lv: i, idx: 0, results: [] };
    $('playTitle').textContent = 'Level ' + (i + 1) + ': ' + LEVELS[i].title;
    show('play');
    showItem();
  }
  function cur() { return LEVELS[P.lv].items[P.idx]; }

  function showItem() {
    var it = cur(), n = LEVELS[P.lv].items.length;
    P.used = 0; P.done = false;
    $('playCount').textContent = (P.idx + 1) + '/' + n;
    $('barFill').style.width = (P.idx / n * 100) + '%';
    $('pic').textContent = it.pic || '';
    renderWord(null);
    $('meaning').textContent = it.vi || '';
    $('feedback').innerHTML = '';
    $('btnNext').classList.add('hidden');
    $('btnSkip').classList.add('hidden');
    $('btnMic').disabled = false;
    $('micHint').textContent = 'Bấm 🎤 rồi đọc to';
    renderTries();
    if (S.autoSay) setTimeout(function () { say(it.en); }, 300);
  }
  function renderWord(words) {
    var it = cur(), el = $('word');
    el.classList.toggle('long', it.en.length > 18);
    if (!words) { el.textContent = it.en; return; }
    el.innerHTML = words.map(function (w) {
      return '<span class="w ' + (w.ok ? 'ok' : 'bad') + '">' + esc(w.text) + '</span>';
    }).join(' ');
  }
  function renderTries() {
    var s = '';
    for (var i = 0; i < CONFIG.tries; i++) s += i < P.used ? '❌' : '⚪';
    $('tries').textContent = P.done ? '' : s;
  }

  function micClick() {
    if (rec) { stopListen(); return; }
    if (P.done) return;
    var btn = $('btnMic');
    btn.classList.add('listening');
    $('micHint').textContent = 'Đang nghe… đọc đi em! (bấm lại để dừng)';
    $('feedback').innerHTML = '';
    listen({
      onText: function (t) { $('feedback').innerHTML = '<span class="heard">“' + esc(t) + '”</span>'; },
      onDone: function (alts, e) {
        btn.classList.remove('listening');
        $('micHint').textContent = 'Bấm 🎤 rồi đọc to';
        if (!alts) { $('feedback').innerHTML = '<span class="no">' + errText(e) + '</span>'; return; }
        check(alts);
      }
    });
  }

  function check(alts) {
    var it = cur();
    var r = Match.judge(it.en, alts, CONFIG.sentenceRate == null ? 0.85 : CONFIG.sentenceRate);
    P.used++;
    renderWord(r.words);
    var heard = '<div class="heard">Máy nghe được: “' + esc(r.heard || alts[0] || '') + '”</div>';
    if (r.extra) heard += '<div class="no">Thừa từ: <b>' + esc(r.extraWords.join(' ')) + '</b> — chỉ đọc đúng chữ trên màn hình.</div>';
    if (r.pass) {
      finishItem(true);
      var praise = ['Tuyệt vời!', 'Giỏi quá!', 'Chính xác!', 'Đúng rồi!', 'Xuất sắc!'];
      var msg = r.score >= 1 ? praise[Math.floor(Math.random() * praise.length)] : 'Đạt rồi! Chú ý thêm từ màu đỏ nhé.';
      $('feedback').innerHTML = '<div class="big good">✅ ' + msg + '</div>' + heard;
    } else if (P.used >= CONFIG.tries) {
      finishItem(false);
      $('feedback').innerHTML = '<div class="big no">Chưa đúng — mình sang câu khác nhé</div>' + heard +
        '<div>Từ màu đỏ là từ máy chưa nghe rõ. Bấm 🔊 để nghe lại cách đọc.</div>';
    } else {
      renderTries();
      var head = r.score >= 0.5 ? 'Gần đúng rồi, thử lại nhé! (' + Math.round(r.score * 100) + '%)' : 'Chưa đúng, thử lại nhé!';
      $('feedback').innerHTML = '<div class="big no">' + head + '</div>' + heard +
        (r.words.some(function (w) { return !w.ok; }) ? '<div>Chú ý các từ màu đỏ. Bấm 🔊 để nghe mẫu.</div>' : '');
      $('btnSkip').classList.remove('hidden');
    }
  }

  function finishItem(ok) {
    P.done = true;
    P.results[P.idx] = { en: cur().en, ok: ok, tries: P.used };
    $('btnMic').disabled = true;
    $('btnSkip').classList.add('hidden');
    $('btnNext').classList.remove('hidden');
    $('btnNext').textContent = P.idx + 1 < LEVELS[P.lv].items.length ? 'Câu tiếp ➜' : 'Xem kết quả ➜';
    $('tries').textContent = '';
  }

  function next() {
    if (P.idx + 1 < LEVELS[P.lv].items.length) { P.idx++; showItem(); }
    else endLevel();
  }

  // ---------- Kết quả level ----------
  function endLevel() {
    var items = LEVELS[P.lv].items, n = items.length;
    var ok = 0, pts = 0;
    P.results.forEach(function (r) { if (r && r.ok) { ok++; pts += CONFIG.tries + 1 - r.tries; } });
    var need = Math.ceil(CONFIG.passRate * n);
    var pass = ok >= need;
    var ratio = pts / (n * CONFIG.tries);
    var stars = !pass ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1;
    var lv = P.lv;
    if (stars > (S.stars[lv] || 0)) S.stars[lv] = stars;
    if (ok > (S.best[lv] || 0)) S.best[lv] = ok;
    var last = lv + 1 >= LEVELS.length;
    if (pass && !last && S.unlocked < lv + 1) S.unlocked = lv + 1;
    save();

    $('resEmoji').textContent = pass ? (last ? '🏆' : '🎉') : '💪';
    $('resTitle').textContent = pass ? (last ? 'Em đã hoàn thành mọi level!' : 'Qua level ' + (lv + 1) + '!') : 'Chưa qua level — cố lên!';
    $('resStars').textContent = starText(stars);
    $('resText').innerHTML = 'Đọc đúng <b>' + ok + '/' + n + '</b> câu (cần ' + need + ').' +
      (pass ? '' : '<br>Luyện lại các câu màu đỏ rồi thử lần nữa nhé.');
    $('resList').innerHTML = items.map(function (it, i) {
      var r = P.results[i];
      var mark = r && r.ok ? '✅' : '❌';
      var t = r && r.ok ? ' <small>(lần ' + r.tries + ')</small>' : '';
      return '<div>' + mark + ' ' + esc(it.en) + t + '</div>';
    }).join('');
    $('btnNextLevel').classList.toggle('hidden', !pass || last);
    $('barFill').style.width = '100%';
    show('result');
  }

  // ---------- Cài đặt ----------
  function openSettings() {
    $('inName').value = S.name;
    $('inAccent').value = S.accent;
    $('inAutoSay').checked = !!S.autoSay;
    $('testMicOut').innerHTML = '';
    $('ver').textContent = VERSION;
    show('settings');
  }
  function closeSettings() {
    S.name = $('inName').value.trim();
    S.accent = $('inAccent').value;
    S.autoSay = $('inAutoSay').checked;
    save();
    renderHome();
  }

  // ---------- Gắn nút ----------
  $('btnSettings').onclick = openSettings;
  $('btnSetBack').onclick = closeSettings;
  $('btnBack').onclick = function () { stopListen(); if (window.speechSynthesis) speechSynthesis.cancel(); renderHome(); };
  $('btnSay').onclick = function () { say(cur().en, false); };
  $('btnSlow').onclick = function () { say(cur().en, true); };
  $('btnMic').onclick = micClick;
  $('btnNext').onclick = next;
  $('btnSkip').onclick = function () {
    finishItem(false);
    $('feedback').innerHTML = '<div class="no">Đã bỏ qua câu này.</div>';
  };
  $('btnNextLevel').onclick = function () { startLevel(Math.min(P.lv + 1, LEVELS.length - 1)); };
  $('btnRetry').onclick = function () { startLevel(P.lv); };
  $('btnHome').onclick = renderHome;
  $('btnUnlock').onclick = function () {
    var c = prompt('Nhập mã giáo viên:');
    if (c == null) return;
    if (c.trim() === String(CONFIG.teacherCode)) {
      S.unlocked = LEVELS.length - 1; save(); alert('Đã mở khóa mọi level trên máy này.');
    } else alert('Mã không đúng.');
  };
  $('btnReset').onclick = function () {
    if (!confirm('Xóa toàn bộ tiến độ (level, sao) trên máy này?')) return;
    S.unlocked = 0; S.stars = {}; S.best = {}; save(); alert('Đã xóa tiến độ.');
  };
  $('btnTestMic').onclick = function () {
    var out = $('testMicOut');
    out.innerHTML = '<span class="heard">Đang nghe… đọc một câu tiếng Anh</span>';
    listen({
      onText: function (t) { out.innerHTML = '<span class="heard">“' + esc(t) + '”</span>'; },
      onDone: function (alts, e) {
        out.innerHTML = alts ? '✅ Micro hoạt động. Máy nghe được: <b>“' + esc(alts[0]) + '”</b>'
          : '<span class="no">' + errText(e) + '</span>';
      }
    });
  };

  // ---------- Cài lên màn hình chính / chạy offline giao diện ----------
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(function () { });
  }

  renderHome();
})();
