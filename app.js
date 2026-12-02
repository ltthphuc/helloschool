/* HelloSchool — app luyện đọc: nhìn chữ, đọc, máy nhận diện giọng nói, đúng thì lên level. */
(function () {
  'use strict';
  var VERSION = '2.0';
  var KEY = 'doc_tieng_anh_v1';
  var $ = function (id) { return document.getElementById(id); };
  var R = window.HelloRank;

  // ================= Lưu trên máy =================
  /* S = { accent, autoSay, cur: 'anon' | pid | null,
           profiles: { pid: {role, name, lop} },
           prog: { 'anon'|pid: { unlocked, stars:{lv:n}, pass:{lv:{t,first,stars}} } } } */
  var S = load();
  function load() {
    var d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
    var s = { accent: d.accent || 'en-US', autoSay: !!d.autoSay, cur: d.cur || null,
      profiles: d.profiles || {}, prog: d.prog || {} };
    if (d.unlocked != null && !d.prog) { // dữ liệu bản 1.0 -> chuyển sang người dùng ẩn danh
      s.prog.anon = { unlocked: d.unlocked || 0, stars: d.stars || {}, pass: {} };
    }
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function me() { return S.cur && S.cur !== 'anon' ? S.profiles[S.cur] : null; }
  function prog() {
    var k = S.cur || 'anon';
    var p = S.prog[k] = S.prog[k] || { unlocked: 0, stars: {}, pass: {} };
    p.stars = p.stars || {}; p.pass = p.pass || {};
    if (p.unlocked > LEVELS.length - 1) p.unlocked = LEVELS.length - 1;
    return p;
  }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    window.scrollTo(0, 0);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtDate(t) {
    if (!t) return '';
    var d = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function whoText(p) {
    if (!p) return '🙈 Ẩn danh';
    return p.role === 'gv' ? '👩‍🏫 ' + p.name : '🧑‍🎓 ' + p.name + (p.lop ? ' – ' + p.lop : '');
  }

  // ================= Kiểm tra trình duyệt =================
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function checkSupport() {
    var msg = [], ua = navigator.userAgent;
    if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\//i.test(ua)) {
      msg.push('Em đang mở trong Zalo/Facebook nên micro có thể không chạy. Bấm ⋮ hoặc ⋯ rồi chọn <b>Mở bằng trình duyệt</b> (Chrome hoặc Safari).');
    }
    if (!SR) msg.push('Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy dùng <b>Chrome</b> (Android) hoặc <b>Safari</b> (iPhone).');
    else if (!window.isSecureContext) msg.push('Trang phải mở bằng địa chỉ <b>https://</b> thì mới dùng được micro.');
    if (navigator.onLine === false) msg.push('Máy đang mất mạng: nhận diện giọng nói cần có internet.');
    $('warn').innerHTML = msg.join('<br>');
    $('warn').classList.toggle('hidden', !msg.length);
  }
  window.addEventListener('online', checkSupport);
  window.addEventListener('offline', checkSupport);

  // ================= Đọc mẫu =================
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

  // ================= Nghe giọng =================
  var rec = null;
  function listen(cb) {
    var Rec = window.__FakeSR || SR; // __FakeSR: chỉ dùng khi kiểm thử
    if (!Rec) { cb.onDone(null, 'unsupported'); return; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    var r = new Rec();
    rec = r;
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    var finished = false, lastAlts = null, err = null;
    function done(alts, e) { if (finished) return; finished = true; rec = null; cb.onDone(alts, e); }
    r.onresult = function (ev) {
      var res = ev.results[ev.results.length - 1], alts = [];
      for (var i = 0; i < res.length; i++) if (res[i].transcript) alts.push(res[i].transcript.trim());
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
      if (lastAlts && lastAlts.length) done(lastAlts, null); // Safari đôi khi không báo isFinal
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

  // ================= Chọn người dùng =================
  var whoRole = null;
  function openWelcome() {
    whoRole = null;
    document.querySelectorAll('.role').forEach(function (b) { b.classList.remove('on'); });
    $('whoForm').classList.add('hidden');
    var ids = Object.keys(S.profiles);
    $('recentWrap').classList.toggle('hidden', !ids.length);
    $('recent').innerHTML = '';
    ids.forEach(function (pid) {
      var b = document.createElement('button');
      b.className = 'ghost';
      b.textContent = whoText(S.profiles[pid]);
      b.onclick = function () { useProfile(pid); };
      $('recent').appendChild(b);
    });
    show('welcome');
  }
  function pickRole(role) {
    if (role === 'anon') { S.cur = 'anon'; save(); renderHome(); return; }
    whoRole = role;
    document.querySelectorAll('.role').forEach(function (b) { b.classList.toggle('on', b.dataset.role === role); });
    $('whoForm').classList.remove('hidden');
    $('lopWrap').classList.toggle('hidden', role !== 'hs');
    $('inWhoName').focus();
  }
  function whoGo() {
    var name = R.norm($('inWhoName').value), lop = R.norm($('inWhoLop').value).toUpperCase();
    if (name.length < 2) { alert('Hãy nhập họ và tên.'); return; }
    if (whoRole === 'hs' && !lop) { alert('Học sinh hãy nhập lớp (ví dụ 6A1).'); return; }
    var p = { role: whoRole, name: name.slice(0, 40), lop: whoRole === 'hs' ? lop.slice(0, 20) : '' };
    var pid = R.profileId(p);
    S.profiles[pid] = p;
    useProfile(pid);
  }
  function useProfile(pid) {
    S.cur = pid; save();
    renderHome();
    syncFromCloud();
  }
  // Lấy tiến độ đã lưu trên máy chủ (học ở máy khác) -> mở khóa level tương ứng
  function syncFromCloud() {
    var p = me();
    if (!p || Cloud.backend === 'off') return;
    var pid = S.cur;
    Cloud.flush().catch(function () { });
    Cloud.loadAll().then(function (people) {
      var mine = people.filter(function (x) { return x.pid === pid; })[0];
      if (!mine || S.cur !== pid) return;
      var g = prog(), changed = false;
      Object.keys(mine.pass).forEach(function (lv) {
        var e = mine.pass[lv], l = g.pass[lv], i = parseInt(lv, 10);
        if (!l || e.stars > l.stars || e.t > l.t) {
          g.pass[lv] = { t: Math.max(e.t, l ? l.t : 0), first: Math.min(e.first, l ? l.first : Infinity), stars: Math.max(e.stars, l ? l.stars : 0) };
          changed = true;
        }
        if ((g.stars[i] || 0) < e.stars) { g.stars[i] = e.stars; changed = true; }
        if (i + 1 > g.unlocked && i + 1 < LEVELS.length) { g.unlocked = i + 1; changed = true; }
      });
      if (changed) { save(); if ($('home').classList.contains('active')) renderHome(); }
    }).catch(function () { });
  }

  // ================= Màn hình chính =================
  function starText(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function tierOf(i) { for (var k = i; k >= 0; k--) if (LEVELS[k].tier) return LEVELS[k].tier; return ''; }
  function renderHome() {
    if (!S.cur) { openWelcome(); return; }
    var g = prog(), p = me();
    $('helloText').textContent = whoText(p);
    $('passPct').textContent = Math.round(CONFIG.passRate * 100) + '%';
    var total = 0, box = $('levels'), grid = null, lastTier = null;
    box.innerHTML = '';
    LEVELS.forEach(function (lv, i) {
      var tier = tierOf(i);
      if (tier !== lastTier || !grid) {
        lastTier = tier;
        if (tier) { var h = document.createElement('h3'); h.className = 'tier'; h.textContent = tier; box.appendChild(h); }
        grid = document.createElement('div'); grid.className = 'levels'; box.appendChild(grid);
      }
      var st = g.stars[i] || 0; total += st;
      var b = document.createElement('button');
      b.className = 'lv' + (i > g.unlocked ? ' locked' : '') + (i === g.unlocked ? ' current' : '');
      b.innerHTML = '<div class="ic">' + lv.icon + '</div><div class="no">LEVEL ' + (i + 1) + '</div>' +
        '<div class="nm">' + esc(lv.title) + '</div><div class="ds">' + esc(lv.desc) + '</div>' +
        '<div class="st">' + starText(st) + '</div>';
      b.onclick = function () {
        if (i > g.unlocked) { alert('Em cần qua Level ' + i + ' trước nhé!'); return; }
        startLevel(i);
      };
      grid.appendChild(b);
    });
    $('totalStars').textContent = total;
    var pend = Cloud.pendingCount();
    $('syncNote').textContent = pend && p ? '⏳ Còn ' + pend + ' kết quả chưa gửi lên bảng xếp hạng (sẽ tự gửi khi có mạng).' : '';
    $('syncNote').classList.toggle('hidden', !(pend && p));
    checkSupport();
    show('home');
    if (g.unlocked > 3) { // cuộn tới level đang học
      var cur = box.querySelector('.lv.current');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
    }
  }

  // ================= Luyện đọc =================
  var P = null; // { lv, idx, used, total, done, results: [] }
  function startLevel(i) {
    P = { lv: i, idx: 0, results: [] };
    $('playTitle').textContent = 'Level ' + (i + 1) + ': ' + LEVELS[i].title;
    show('play');
    showItem();
  }
  function cur() { return LEVELS[P.lv].items[P.idx]; }

  function showItem() {
    var it = cur(), n = LEVELS[P.lv].items.length;
    P.used = 0; P.total = 0; P.done = false;
    $('playCount').textContent = (P.idx + 1) + '/' + n;
    $('barFill').style.width = (P.idx / n * 100) + '%';
    $('pic').textContent = it.pic || '';
    renderWord(null);
    $('meaning').textContent = it.vi || '';
    $('feedback').innerHTML = '';
    setButtons('reading');
    renderTries();
    if (S.autoSay) setTimeout(function () { say(it.en); }, 300);
  }
  /* reading: đang đọc | failed1: sai, còn lượt | out: hết lượt | done: đã xong câu */
  function setButtons(state) {
    $('btnMic').disabled = state === 'out' || state === 'done';
    $('btnMic').classList.remove('listening');
    $('micHint').textContent = state === 'out' ? 'Hết ' + CONFIG.tries + ' lượt đọc' : state === 'done' ? '' : 'Bấm 🎤 rồi đọc to';
    $('btnSkip').classList.toggle('hidden', state !== 'failed1');
    $('btnRetryItem').classList.toggle('hidden', state !== 'out');
    $('btnNext').classList.toggle('hidden', state !== 'out' && state !== 'done');
    var last = P.idx + 1 >= LEVELS[P.lv].items.length;
    $('btnNext').textContent = state === 'out' ? (last ? 'Bỏ qua, xem kết quả ➜' : 'Qua câu khác ➜') : (last ? 'Xem kết quả ➜' : 'Câu tiếp ➜');
  }
  function renderWord(words) {
    var it = cur(), el = $('word');
    el.classList.toggle('long', it.en.length > 18);
    el.classList.toggle('xlong', it.en.length > 45);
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
    if (P.done || P.used >= CONFIG.tries) return;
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
    P.used++; P.total++;
    renderWord(r.words);
    var heard = '<div class="heard">Máy nghe được: “' + esc(r.heard || alts[0] || '') + '”</div>';
    // Đọc nhầm từ (pen -> ten) thì từ đó đã tô đỏ; chỉ báo "thừa" khi nói nhiều từ hơn số từ đọc sai
    var nRed = r.words.filter(function (w) { return !w.ok; }).length;
    if (r.extra > nRed) heard += '<div class="no">Thừa từ: <b>' + esc(r.extraWords.join(' ')) + '</b> — chỉ đọc đúng chữ trên màn hình.</div>';
    var hasRed = r.words.some(function (w) { return !w.ok; });
    if (!r.pass) heard += aspTip(r.words);
    if (r.pass) {
      finishItem(true);
      var praise = ['Tuyệt vời!', 'Giỏi quá!', 'Chính xác!', 'Đúng rồi!', 'Xuất sắc!'];
      var msg = r.score >= 1 ? praise[Math.floor(Math.random() * praise.length)] : 'Đạt rồi! Chú ý thêm từ màu đỏ nhé.';
      $('feedback').innerHTML = '<div class="big good">✅ ' + msg + '</div>' + heard;
    } else if (P.used >= CONFIG.tries) {
      renderTries();
      setButtons('out');
      $('feedback').innerHTML = '<div class="big no">Hết ' + CONFIG.tries + ' lượt rồi!</div>' + heard +
        '<div>Bấm 🔊 nghe lại cách đọc, rồi chọn <b>Đọc lại câu này</b> hoặc <b>Qua câu khác</b>.</div>';
    } else {
      renderTries();
      setButtons('failed1');
      var head = r.score >= 0.5 ? 'Gần đúng rồi, thử lại nhé! (' + Math.round(r.score * 100) + '%)' : 'Chưa đúng, thử lại nhé!';
      $('feedback').innerHTML = '<div class="big no">' + head + '</div>' + heard +
        (hasRed ? '<div>Chú ý các từ màu đỏ. Bấm 🔊 để nghe mẫu.</div>' : '');
    }
  }

  /* Gợi ý bật hơi: từ đọc sai bắt đầu bằng p / t / k / c cứng (pen, ten, cat).
     Tiếng Việt đọc các âm này không bật hơi nên máy hay nghe nhầm (pen -> ten). */
  function aspTip(words) {
    for (var i = 0; i < words.length; i++) {
      if (words[i].ok) continue;
      var w = String(words[i].text).toLowerCase().replace(/^[^a-z]+/, '');
      var m = /^(p|t|k|c)(?![hs])/.exec(w);
      if (!m || (m[1] === 'c' && /^c[eiy]/.test(w))) continue;
      var w0 = w.replace(/[^a-z'].*$/, '');
      return '<div class="tip">💡 Âm <b>' + esc(m[1]) + '</b> đầu từ “' + esc(w0) +
        '” phải <b>bật hơi mạnh</b>: để tờ giấy trước miệng, đọc thấy giấy rung là đúng.</div>';
    }
    return '';
  }

  function finishItem(ok) {
    P.done = true;
    P.results[P.idx] = { en: cur().en, ok: ok, tries: P.total };
    setButtons('done');
    $('tries').textContent = '';
  }
  function retryItem() { // hết lượt -> đọc lại thêm lượt mới (sao tính theo tổng số lần đọc)
    P.used = 0;
    renderWord(null);
    $('feedback').innerHTML = '';
    setButtons('reading');
    renderTries();
  }
  function next() {
    if (!P.done) finishItem(false); // hết lượt mà chọn qua câu khác
    if (P.idx + 1 < LEVELS[P.lv].items.length) { P.idx++; showItem(); }
    else endLevel();
  }

  // ================= Kết quả level =================
  function endLevel() {
    var items = LEVELS[P.lv].items, n = items.length, ok = 0, pts = 0;
    P.results.forEach(function (r) { if (r && r.ok) { ok++; pts += Math.max(0, CONFIG.tries + 1 - r.tries); } });
    var need = Math.ceil(CONFIG.passRate * n);
    var pass = ok >= need;
    var ratio = pts / (n * CONFIG.tries);
    var stars = !pass ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1;
    var lv = P.lv, g = prog(), last = lv + 1 >= LEVELS.length;
    if (stars > (g.stars[lv] || 0)) g.stars[lv] = stars;
    if (pass && !last && g.unlocked < lv + 1) g.unlocked = lv + 1;
    $('resSync').textContent = '';
    if (pass) {
      var now = Date.now(), old = g.pass[lv];
      var entry = { t: now, first: old && old.first ? old.first : now, stars: Math.max(stars, old ? old.stars || 0 : 0) };
      g.pass[lv] = entry;
      var p = me();
      if (p && Cloud.backend !== 'off') {
        $('resSync').textContent = '⏳ Đang lưu lên bảng xếp hạng…';
        Cloud.savePass(p, lv, entry).then(function () {
          $('resSync').textContent = '✅ Đã lưu lên bảng xếp hạng.';
        }, function (e) {
          $('resSync').textContent = '⚠️ Chưa lưu được (' + Cloud.errText(e) + ') — sẽ tự gửi lại sau.';
        });
      } else if (!p) {
        $('resSync').textContent = 'Chế độ ẩn danh: kết quả không vào bảng xếp hạng.';
      }
    }
    save();

    $('resEmoji').textContent = pass ? (last ? '🏆' : '🎉') : '💪';
    $('resTitle').textContent = pass ? (last ? 'Em đã hoàn thành mọi level!' : 'Qua level ' + (lv + 1) + '!') : 'Chưa qua level — cố lên!';
    $('resStars').textContent = starText(stars);
    $('resText').innerHTML = 'Đọc đúng <b>' + ok + '/' + n + '</b> câu (cần ' + need + ').' +
      (pass ? '' : '<br>Luyện lại các câu chưa đúng rồi thử lần nữa nhé.');
    $('resList').innerHTML = items.map(function (it, i) {
      var r = P.results[i];
      var t = r && r.ok ? ' <small>(' + r.tries + ' lần đọc)</small>' : '';
      return '<div>' + (r && r.ok ? '✅' : '❌') + ' ' + esc(it.en) + t + '</div>';
    }).join('');
    $('btnNextLevel').classList.toggle('hidden', !pass || last);
    $('barFill').style.width = '100%';
    show('result');
  }

  // ================= Bảng xếp hạng =================
  var RK = { days: 7, role: 'all', shown: 10, people: null };
  function openRank() {
    RK.shown = 10;
    show('rank');
    loadRank();
  }
  function loadRank() {
    $('rankStatus').textContent = 'Đang tải…';
    $('rankList').innerHTML = '';
    $('btnRankMore').classList.add('hidden');
    Cloud.loadAll().then(function (people) {
      RK.people = people; renderRank();
    }, function (e) {
      RK.people = null;
      $('rankStatus').textContent = '⚠️ ' + Cloud.errText(e);
    });
  }
  function renderRank() {
    if (!RK.people) return;
    var list = R.rank(RK.people, RK.days, Date.now(), RK.role);
    var mine = S.cur && S.cur !== 'anon' ? S.cur : null;
    var myPos = -1;
    list.forEach(function (x, i) { if (x.pid === mine) myPos = i; });
    $('rankStatus').innerHTML = list.length ? list.length + ' người đã vượt qua ít nhất 1 level trong ' + RK.days + ' ngày qua.' +
      (myPos >= 0 ? ' Em đang xếp thứ <b>' + (myPos + 1) + '</b>.' : '') : 'Chưa có ai trong ' + RK.days + ' ngày qua. Hãy là người đầu tiên! 💪';
    var medal = ['🥇', '🥈', '🥉'];
    $('rankList').innerHTML = list.slice(0, RK.shown).map(function (x, i) {
      return '<div class="rk' + (x.pid === mine ? ' me' : '') + '">' +
        '<span class="pos">' + (medal[i] || (i + 1)) + '</span>' +
        '<span class="who"><b>' + esc(x.name) + '</b><small>' + (x.role === 'gv' ? 'Giáo viên' : 'Lớp ' + esc(x.lop)) + '</small></span>' +
        '<span class="sc"><b>' + x.count + ' level</b><small>⭐ ' + x.stars + '</small></span></div>';
    }).join('');
    var left = list.length - RK.shown;
    $('btnRankMore').classList.toggle('hidden', left <= 0);
    $('btnRankMore').textContent = 'Xem thêm ' + Math.min(10, left) + ' người ▾ (còn ' + left + ')';
  }
  function tabs(boxId, attr, fn) {
    document.querySelectorAll('#' + boxId + ' button').forEach(function (b) {
      b.onclick = function () {
        document.querySelectorAll('#' + boxId + ' button').forEach(function (x) { x.classList.toggle('on', x === b); });
        fn(b.dataset[attr]);
      };
    });
  }
  tabs('rankDays', 'd', function (d) { RK.days = parseInt(d, 10); RK.shown = 10; renderRank(); });
  tabs('rankRole', 'r', function (r) { RK.role = r; RK.shown = 10; renderRank(); });

  // ================= Quản trị =================
  var AD = { people: [] };
  function sha256(text) {
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('Trình duyệt không hỗ trợ mã hóa (cần https).'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function openAdmin() {
    var logged = sessionStorage.getItem('hs_admin') === '1';
    $('admLogin').classList.toggle('hidden', logged);
    $('admPanel').classList.toggle('hidden', !logged);
    $('btnAdmOut').classList.toggle('hidden', !logged);
    $('admLoginMsg').textContent = '';
    show('admin');
    if (logged) loadAdmin();
    else $('inAdmUser').focus();
  }
  function adminLogin() {
    var u = $('inAdmUser').value.trim(), pw = $('inAdmPass').value;
    sha256(pw).then(function (h) {
      if (u === CONFIG.admin.user && h === CONFIG.admin.passHash) {
        sessionStorage.setItem('hs_admin', '1');
        $('inAdmPass').value = '';
        openAdmin();
      } else $('admLoginMsg').textContent = 'Sai tài khoản hoặc mật khẩu.';
    }, function (e) { $('admLoginMsg').textContent = e.message; });
  }
  function loadAdmin() {
    $('admSum').textContent = 'Đang tải…';
    $('admRows').innerHTML = '';
    Cloud.loadAll().then(function (people) {
      AD.people = people;
      var lops = {};
      people.forEach(function (p) { if (p.role === 'hs' && p.lop) lops[p.lop] = 1; });
      var cur = $('fLop').value;
      $('fLop').innerHTML = '<option value="">Mọi lớp</option>' + Object.keys(lops).sort(cmpLop).map(function (l) {
        return '<option' + (l === cur ? ' selected' : '') + '>' + esc(l) + '</option>';
      }).join('');
      renderAdmin();
    }, function (e) { $('admSum').textContent = '⚠️ ' + Cloud.errText(e); });
  }
  function cmpLop(a, b) { return String(a).localeCompare(String(b), 'vi', { numeric: true }); }
  function adminFiltered() {
    var q = R.norm($('fName').value).toLowerCase(), role = $('fRole').value, lop = $('fLop').value;
    var lv = $('fLevel').value, days = parseInt($('fDays').value, 10);
    var since = days ? Date.now() - days * R.DAY : 0;
    return AD.people.map(function (p) {
      var lvs = Object.keys(p.pass).filter(function (k) { return p.pass[k].t >= since; })
        .map(Number).sort(function (a, b) { return a - b; });
      var stars = 0, last = 0;
      lvs.forEach(function (k) { stars += p.pass[k].stars || 0; last = Math.max(last, p.pass[k].t); });
      return { p: p, lvs: lvs, stars: stars, last: last };
    }).filter(function (x) {
      if (q && x.p.name.toLowerCase().indexOf(q) < 0) return false;
      if (role !== 'all' && x.p.role !== role) return false;
      if (lop && x.p.lop !== lop) return false;
      if (lv !== '' && x.lvs.indexOf(parseInt(lv, 10)) < 0) return false;
      if (days && !x.lvs.length) return false;
      return true;
    }).sort(function (a, b) {
      return b.lvs.length - a.lvs.length || b.stars - a.stars || cmpLop(a.p.lop, b.p.lop) || a.p.name.localeCompare(b.p.name, 'vi');
    });
  }
  function renderAdmin() {
    var rows = adminFiltered();
    var hs = rows.filter(function (x) { return x.p.role === 'hs'; }).length;
    $('admSum').textContent = rows.length + ' người (' + hs + ' học sinh, ' + (rows.length - hs) + ' giáo viên) — tổng ' +
      AD.people.length + ' người có tên. Bấm vào một dòng để xem chi tiết.';
    $('admRows').innerHTML = rows.map(function (x, i) {
      var top = x.lvs.length ? 'Level ' + (x.lvs[x.lvs.length - 1] + 1) : '—';
      return '<tr data-pid="' + x.p.pid + '"><td>' + (i + 1) + '</td><td>' + esc(x.p.name) + '</td><td>' +
        (x.p.role === 'gv' ? '<i>GV</i>' : esc(x.p.lop)) + '</td><td>' + x.lvs.length + ' <small>⭐' + x.stars + '</small></td><td>' + top +
        '</td><td><small>' + fmtDate(x.last) + '</small></td></tr>' +
        '<tr class="det hidden" id="det_' + x.p.pid + '"><td colspan="6">' + (x.lvs.map(function (k) {
          var e = x.p.pass[k];
          return '<div>✅ <b>Level ' + (k + 1) + '</b> ' + esc(LEVELS[k] ? LEVELS[k].title : '') + ' — ' + starText(e.stars) +
            ' <small>(qua lần đầu ' + fmtDate(e.first) + (e.t !== e.first ? ', gần nhất ' + fmtDate(e.t) : '') + ')</small></div>';
        }).join('') || '<i>Chưa qua level nào trong khoảng thời gian này.</i>') + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="center">Không có ai.</td></tr>';
    var cnt = LEVELS.map(function () { return 0; });
    rows.forEach(function (x) { x.lvs.forEach(function (k) { if (cnt[k] != null) cnt[k]++; }); });
    $('admLevels').innerHTML = LEVELS.map(function (l, k) {
      var pct = rows.length ? Math.round(cnt[k] / rows.length * 100) : 0;
      return '<div class="lvstat"><span>Level ' + (k + 1) + ': ' + esc(l.title) + '</span><span class="lvbar"><i style="width:' + pct + '%"></i></span><b>' + cnt[k] + '</b></div>';
    }).join('');
  }
  function adminCsv() {
    var rows = adminFiltered();
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [['STT', 'Họ tên', 'Vai trò', 'Lớp', 'Số level đã qua', 'Tổng sao', 'Level đã qua', 'Lần gần nhất'].join(',')];
    rows.forEach(function (x, i) {
      lines.push([i + 1, x.p.name, x.p.role === 'gv' ? 'Giáo viên' : 'Học sinh', x.p.lop, x.lvs.length, x.stars,
        x.lvs.map(function (k) { return k + 1; }).join(' '), fmtDate(x.last)].map(q).join(','));
    });
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    var d = new Date();
    a.download = 'HelloSchool_ket_qua_' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function adminPass() {
    var p1 = prompt('Nhập mật khẩu MỚI cho tài khoản quản trị:');
    if (!p1) return;
    if (prompt('Nhập lại mật khẩu mới:') !== p1) { alert('Hai lần nhập không khớp.'); return; }
    sha256(p1).then(function (h) {
      prompt('Mã băm của mật khẩu mới (hãy sao chép).\nDán mã này vào data.js → CONFIG.admin.passHash rồi đưa bản mới lên GitHub:', h);
    });
  }
  $('fLevel').innerHTML = '<option value="">Mọi level</option>' + LEVELS.map(function (l, k) {
    return '<option value="' + k + '">Đã qua Level ' + (k + 1) + ': ' + esc(l.title) + '</option>';
  }).join('');
  ['fName', 'fRole', 'fLop', 'fLevel', 'fDays'].forEach(function (id) { $(id).oninput = renderAdmin; $(id).onchange = renderAdmin; });
  $('admRows').onclick = function (ev) {
    var tr = ev.target.closest('tr[data-pid]');
    if (tr) { var d = $('det_' + tr.dataset.pid); if (d) d.classList.toggle('hidden'); }
  };

  // ================= Cài đặt =================
  function openSettings() {
    $('setWho').textContent = whoText(me());
    $('inAccent').value = S.accent;
    $('inAutoSay').checked = !!S.autoSay;
    $('testMicOut').innerHTML = '';
    $('ver').textContent = VERSION;
    show('settings');
  }
  function closeSettings() {
    S.accent = $('inAccent').value;
    S.autoSay = $('inAutoSay').checked;
    save();
    renderHome();
  }

  // ================= Gắn nút =================
  document.querySelectorAll('.role').forEach(function (b) { b.onclick = function () { pickRole(b.dataset.role); }; });
  $('btnWhoGo').onclick = whoGo;
  $('inWhoName').onkeydown = $('inWhoLop').onkeydown = function (e) { if (e.key === 'Enter') whoGo(); };
  $('btnSwitch').onclick = openWelcome;
  $('btnSetSwitch').onclick = function () { closeSettings(); openWelcome(); };
  $('btnRank').onclick = openRank;
  $('btnRankBack').onclick = renderHome;
  $('btnRankReload').onclick = loadRank;
  $('btnRankMore').onclick = function () { RK.shown += 10; renderRank(); };
  $('btnSettings').onclick = openSettings;
  $('btnSetBack').onclick = closeSettings;
  $('btnBack').onclick = function () { stopListen(); if (window.speechSynthesis) speechSynthesis.cancel(); renderHome(); };
  $('btnSay').onclick = function () { say(cur().en, false); };
  $('btnSlow').onclick = function () { say(cur().en, true); };
  $('btnMic').onclick = micClick;
  $('btnNext').onclick = next;
  $('btnRetryItem').onclick = retryItem;
  $('btnSkip').onclick = function () {
    finishItem(false);
    $('feedback').innerHTML = '<div class="no">Đã bỏ qua câu này.</div>';
  };
  $('btnNextLevel').onclick = function () { startLevel(Math.min(P.lv + 1, LEVELS.length - 1)); };
  $('btnRetry').onclick = function () { startLevel(P.lv); };
  $('btnHome').onclick = renderHome;
  $('btnAdmin').onclick = openAdmin;
  $('btnAdmBack').onclick = openSettings;
  $('btnAdmLogin').onclick = adminLogin;
  $('inAdmPass').onkeydown = function (e) { if (e.key === 'Enter') adminLogin(); };
  $('btnAdmOut').onclick = function () { sessionStorage.removeItem('hs_admin'); openAdmin(); };
  $('btnAdmReload').onclick = loadAdmin;
  $('btnAdmCsv').onclick = adminCsv;
  $('btnAdmPass').onclick = adminPass;
  $('btnUnlock').onclick = function () {
    var c = prompt('Nhập mã giáo viên:');
    if (c == null) return;
    if (c.trim() === String(CONFIG.teacherCode)) {
      prog().unlocked = LEVELS.length - 1; save(); alert('Đã mở khóa mọi level cho người dùng này trên máy.');
    } else alert('Mã không đúng.');
  };
  $('btnReset').onclick = function () {
    if (!confirm('Xóa tiến độ (level, sao) của "' + whoText(me()) + '" trên máy này?\n(Kết quả đã lưu trên bảng xếp hạng vẫn giữ nguyên.)')) return;
    S.prog[S.cur || 'anon'] = { unlocked: 0, stars: {}, pass: {} }; save(); alert('Đã xóa tiến độ trên máy.');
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

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').catch(function () { });
  }

  if (me()) syncFromCloud();
  renderHome();
})();
