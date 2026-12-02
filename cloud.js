/* Lưu kết quả lên máy chủ (Firebase) để có bảng xếp hạng + trang quản trị.
   Chỉ người có nhập tên (giáo viên / học sinh) mới được lưu; người ẩn danh chỉ lưu trên máy.

   Dữ liệu: /<dbPrefix>/users/<uid>/p/<pid> = { name, role: 'hs'|'gv', lop, t,
                                               pass: { <số level>: { t, first, stars } } }
     uid  = tài khoản ẩn danh của trình duyệt (Firebase Anonymous)
     pid  = mã của người dùng (vai trò + tên + lớp) -> nhiều em dùng chung 1 máy không ghi đè nhau,
            1 em dùng nhiều máy thì được gộp lại.
     pass.t = lần qua level gần nhất (dùng cho bảng 7 ngày / 30 ngày), first = lần qua đầu tiên. */
(function (root) {
  'use strict';
  var DAY = 86400000;

  // ---------- Hàm thuần (dùng được cả trong trang kiểm thử) ----------
  function norm(s) { return String(s == null ? '' : s).trim().replace(/\s+/g, ' '); }

  function profileId(p) {
    var key = [p.role, norm(p.name).toLowerCase(), norm(p.lop).toLowerCase().replace(/\s+/g, '')].join('|');
    // Băm FNV-1a 2 lần (2 hạt giống khác nhau) -> 16 ký tự hex
    function fnv(str, seed) {
      var h = seed >>> 0;
      for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return ('0000000' + h.toString(16)).slice(-8);
    }
    return 'p' + fnv(key, 2166136261) + fnv(key, 33554467);
  }

  // Gộp dữ liệu mọi trình duyệt theo người dùng (pid)
  function aggregate(users) {
    var map = {};
    Object.keys(users || {}).forEach(function (uid) {
      var ps = (users[uid] && users[uid].p) || {};
      Object.keys(ps).forEach(function (pid) {
        var r = ps[pid] || {};
        var a = map[pid];
        if (!a) a = map[pid] = { pid: pid, name: '', role: 'hs', lop: '', t: 0, pass: {} };
        if ((r.t || 0) >= a.t) { a.name = norm(r.name); a.role = r.role === 'gv' ? 'gv' : 'hs'; a.lop = norm(r.lop); a.t = r.t || 0; }
        var pass = r.pass || {};
        Object.keys(pass).forEach(function (lv) {
          var e = pass[lv] || {}, b = a.pass[lv];
          if (!b) { a.pass[lv] = { t: e.t || 0, first: e.first || e.t || 0, stars: e.stars || 0 }; return; }
          b.t = Math.max(b.t, e.t || 0);
          b.first = Math.min(b.first || Infinity, e.first || e.t || Infinity);
          b.stars = Math.max(b.stars, e.stars || 0);
        });
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; }).filter(function (a) { return a.name; });
  }

  /* Bảng xếp hạng: đếm số level đã qua trong <days> ngày gần nhất (days = 0: mọi lúc).
     Xếp: nhiều level hơn > nhiều sao hơn > xong sớm hơn. role: 'all' | 'hs' | 'gv' */
  function rank(people, days, now, role) {
    now = now || Date.now();
    var since = days ? now - days * DAY : 0;
    var out = [];
    (people || []).forEach(function (p) {
      if (role && role !== 'all' && p.role !== role) return;
      var lvs = Object.keys(p.pass).filter(function (lv) { return p.pass[lv].t >= since; });
      if (!lvs.length) return;
      var stars = 0, last = 0, top = -1;
      lvs.forEach(function (lv) {
        stars += p.pass[lv].stars || 0;
        last = Math.max(last, p.pass[lv].t);
        top = Math.max(top, parseInt(lv, 10));
      });
      out.push({ pid: p.pid, name: p.name, role: p.role, lop: p.lop, count: lvs.length, stars: stars, last: last, top: top });
    });
    out.sort(function (a, b) { return b.count - a.count || b.stars - a.stars || a.last - b.last; });
    return out;
  }

  // ---------- Kết nối máy chủ ----------
  var cfg = root.HELLO_CONFIG || { backend: 'off' };
  var backend = cfg.backend || 'off';
  try { // ?backend=local để thử mà không đụng tới dữ liệu thật
    var q = new URLSearchParams(location.search).get('backend');
    if (q) backend = q;
  } catch (e) { }
  if (backend === 'firebase' && !root.firebase) backend = 'off';
  var prefix = cfg.dbPrefix || 'hello';
  var PENDING = 'helloschool_pending';
  var FAKE = 'helloschool_fake_db';

  function timeout(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms || 12000); })]);
  }

  var readyP = null, uid = null;
  function ready() {
    if (readyP) return readyP;
    if (backend === 'off') { readyP = Promise.reject(new Error('off')); readyP.catch(function () { }); return readyP; }
    if (backend === 'local') { uid = 'local'; readyP = Promise.resolve(); return readyP; }
    readyP = timeout(new Promise(function (res, rej) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(cfg.firebase);
        var auth = firebase.auth();
        var un = auth.onAuthStateChanged(function (u) {
          un();
          if (u) { uid = u.uid; res(); return; }
          auth.signInAnonymously().then(function (c) { uid = c.user.uid; res(); }, rej);
        }, rej);
      } catch (e) { rej(e); }
    }), 15000);
    readyP.catch(function () { readyP = null; }); // lỗi thì lần sau thử lại
    return readyP;
  }

  function fakeDb() { try { return JSON.parse(localStorage.getItem(FAKE) || '{}'); } catch (e) { return {}; } }

  function writeOne(job) {
    var base = prefix + '/users/' + uid + '/p/' + job.pid;
    var upd = { name: job.name, role: job.role, lop: job.lop || '', t: job.t };
    upd['pass/' + job.lv] = job.entry;
    if (backend === 'local') {
      var db = fakeDb();
      db[uid] = db[uid] || { p: {} };
      var r = db[uid].p[job.pid] = db[uid].p[job.pid] || { pass: {} };
      r.name = upd.name; r.role = upd.role; r.lop = upd.lop; r.t = upd.t;
      r.pass = r.pass || {}; r.pass[job.lv] = job.entry;
      localStorage.setItem(FAKE, JSON.stringify(db));
      return Promise.resolve();
    }
    return timeout(firebase.database().ref(base).update(upd));
  }

  function pending() { try { return JSON.parse(localStorage.getItem(PENDING) || '[]'); } catch (e) { return []; } }
  function setPending(a) { try { localStorage.setItem(PENDING, JSON.stringify(a)); } catch (e) { } }

  // Gửi các kết quả còn chờ (mất mạng lúc học thì lần sau gửi bù)
  var flushing = null;
  function flush() {
    if (flushing) return flushing;
    flushing = ready().then(function () {
      var jobs = pending();
      var chain = Promise.resolve();
      jobs.forEach(function (j) {
        chain = chain.then(function () {
          return writeOne(j).then(function () {
            setPending(pending().filter(function (x) { return x.id !== j.id; }));
          });
        });
      });
      return chain;
    }).then(function () { flushing = null; }, function (e) { flushing = null; throw e; });
    return flushing;
  }

  /* Ghi 1 lần qua level. profile: {role,name,lop}; entry: {t, first, stars} */
  function savePass(profile, lv, entry) {
    if (backend === 'off') return Promise.reject(new Error('off'));
    var job = { id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), pid: profileId(profile),
      name: norm(profile.name).slice(0, 40), role: profile.role === 'gv' ? 'gv' : 'hs',
      lop: norm(profile.lop).slice(0, 20), t: entry.t, lv: String(lv), entry: entry };
    // Gộp: cùng người + cùng level thì chỉ giữ bản mới nhất
    setPending(pending().filter(function (x) { return !(x.pid === job.pid && x.lv === job.lv); }).concat([job]));
    return flush();
  }

  /* Đọc toàn bộ người dùng (đã gộp theo pid) */
  function loadAll() {
    return ready().then(function () {
      if (backend === 'local') return aggregate(fakeDb());
      return timeout(firebase.database().ref(prefix + '/users').once('value')).then(function (s) {
        return aggregate(s.val() || {});
      });
    });
  }

  function errText(e) {
    var m = String(e && (e.code || e.message) || e);
    if (/off/.test(m)) return 'Bảng xếp hạng đang tắt.';
    if (/permission|PERMISSION/i.test(m)) return 'Máy chủ chưa cho phép (cần cập nhật luật bảo mật Firebase).';
    if (/timeout|network|offline/i.test(m)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
    if (/admin-restricted|operation-not-allowed/i.test(m)) return 'Firebase chưa bật đăng nhập ẩn danh (Anonymous).';
    return 'Lỗi máy chủ: ' + m;
  }

  if (root.addEventListener) root.addEventListener('online', function () { if (pending().length) flush().catch(function () { }); });

  root.Cloud = {
    backend: backend, ready: ready, savePass: savePass, loadAll: loadAll, flush: flush,
    pendingCount: function () { return pending().length; }, errText: errText
  };
  root.HelloRank = { profileId: profileId, aggregate: aggregate, rank: rank, norm: norm, DAY: DAY };
})(typeof window !== 'undefined' ? window : this);
