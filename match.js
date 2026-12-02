/* So khớp câu học sinh đọc (máy nghe được) với câu mẫu.
   Không phải chấm phát âm: chỉ so "máy nghe ra chữ gì" với chữ cần đọc.
   Dùng được cả trong trình duyệt (window.Match) lẫn trang kiểm thử. */
(function (root) {
  'use strict';

  // Viết tắt -> dạng đầy đủ (để "I'm" và "I am" được coi là giống nhau)
  var CONTR = {
    "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is',
    "it's": 'it is', "we're": 'we are', "they're": 'they are',
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
    "can't": 'can not', "cannot": 'can not', "isn't": 'is not', "aren't": 'are not',
    "wasn't": 'was not', "weren't": 'were not', "won't": 'will not',
    "what's": 'what is', "that's": 'that is', "there's": 'there is',
    "where's": 'where is', "who's": 'who is', "how's": 'how is', "here's": 'here is',
    "let's": 'let us', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will',
    "i've": 'i have', "you've": 'you have', "we've": 'we have', "i'd": 'i would',
    "haven't": 'have not', "hasn't": 'has not', "shouldn't": 'should not',
    "couldn't": 'could not', "wouldn't": 'would not', "o'clock": 'oclock'
  };

  // Các từ đọc giống nhau: máy có thể viết ra từ nào cũng được tính đúng
  var HOMO = [
    ['to', 'two', 'too'], ['for', 'four'], ['ate', 'eight'], ['one', 'won'],
    ['right', 'write'], ['see', 'sea'], ['hi', 'high'], ['bye', 'by', 'buy'],
    ['know', 'no'], ['new', 'knew'], ['hear', 'here'], ['their', 'there'],
    ['son', 'sun'], ['meet', 'meat'], ['flower', 'flour'], ['red', 'read'],
    ['blue', 'blew'], ['i', 'eye'], ['ok', 'okay'], ['mom', 'mum', 'mam'],
    ['colour', 'color'], ['grey', 'gray'], ['favourite', 'favorite'],
    ['mr', 'mister'], ['mrs', 'missus'], ['dad', 'daddy'], ['tv', 'television'],
    ['week', 'weak'], ['wear', 'where'], ['whole', 'hole'], ['ant', 'aunt'],
    ['pair', 'pear'], ['night', 'knight'], ['hour', 'our'], ['tail', 'tale'],
    ['sweet', 'suite'], ['fair', 'fare'], ['plane', 'plain'], ['dear', 'deer'], ['practise', 'practice'], ['programme', 'program'],
    ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter']
  ];
  var CANON = {};
  HOMO.forEach(function (g) { g.forEach(function (w) { CANON[w] = g[0]; }); });

  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight',
    'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  function numWords(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
    if (n < 1000) {
      var r = n % 100;
      return ONES[Math.floor(n / 100)] + ' hundred' + (r ? ' ' + numWords(r) : '');
    }
    if (n < 1000000) {
      var k = n % 1000;
      return numWords(Math.floor(n / 1000)) + ' thousand' + (k ? ' ' + numWords(k) : '');
    }
    return null;
  }

  var ORD = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth',
    7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth', 11: 'eleventh', 12: 'twelfth',
    13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth', 16: 'sixteenth', 17: 'seventeenth',
    18: 'eighteenth', 19: 'nineteenth', 20: 'twentieth' };

  // Một từ (đã chữ thường) -> danh sách token chuẩn hóa
  function wordTokens(w) {
    w = w.toLowerCase().replace(/[‘’`´]/g, "'")
      .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
    if (!w) return [];
    if (CONTR[w]) return CONTR[w].split(' ');
    // 1st, 2nd, 3rd... -> first, second, third
    var ord = w.match(/^(\d+)(st|nd|rd|th)$/);
    if (ord) {
      var on = parseInt(ord[1], 10);
      if (ORD[on]) return [ORD[on]];
      w = ord[1];
    }
    // Giờ: 7:00 -> seven oclock, 9:30 -> nine thirty
    var tm = w.match(/^(\d{1,2})[:.](\d{2})$/);
    if (tm) {
      var hh = numWords(parseInt(tm[1], 10)), mm = parseInt(tm[2], 10);
      return (hh + ' ' + (mm === 0 ? 'oclock' : (mm < 10 ? 'oh ' : '') + numWords(mm))).split(' ');
    }
    // 10,000 -> 10000
    if (/^\d{1,3}(,\d{3})+$/.test(w)) w = w.replace(/,/g, '');
    if (/^\d+$/.test(w)) {
      var nw = numWords(parseInt(w, 10));
      if (nw) return nw.split(' ').map(function (t) { return CANON[t] || t; });
    }
    w = w.replace(/'s$/, 's').replace(/'/g, '');
    return w ? [CANON[w] || w] : [];
  }

  // Cắt câu thành các từ hiển thị (giữ dấu câu để hiện ra), mỗi từ có token riêng
  function splitDisplay(text) {
    return String(text).replace(/[-–—]/g, ' ').split(/\s+/).filter(Boolean).map(function (w) {
      return { text: w, tokens: wordTokens(w) };
    });
  }

  function tokens(text) {
    var out = [];
    splitDisplay(text).forEach(function (d) { out.push.apply(out, d.tokens); });
    return out;
  }

  function editDist(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
          d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[m][n];
  }

  // Hai token có được coi là giống nhau không: phải trùng hẳn (đồng âm đã quy về 1 dạng).
  // Không cho "gần giống" nữa: teacher ≠ teachers, brother ≠ brothers.
  function same(a, b) { return a === b; }

  // Tiếng ậm ừ không tính là từ thừa; lặp lại liền nhau (nói vấp) chỉ tính 1 lần
  var FILLER = { uh: 1, um: 1, uhm: 1, er: 1, erm: 1, ah: 1, eh: 1, hmm: 1, mm: 1 };
  function cleanHeard(h) {
    var out = [];
    h.forEach(function (x) {
      if (FILLER[x]) return;
      if (out.length && out[out.length - 1] === x) return;
      out.push(x);
    });
    return out;
  }

  // Dãy con chung dài nhất: đánh dấu token nào của câu mẫu đã được nghe thấy
  function lcsMatch(t, h) {
    var m = t.length, n = h.length, L = [], i, j;
    for (i = 0; i <= m; i++) { L[i] = new Array(n + 1).fill(0); }
    for (i = m - 1; i >= 0; i--) {
      for (j = n - 1; j >= 0; j--) {
        L[i][j] = same(t[i], h[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      }
    }
    var hit = new Array(m).fill(false), hHit = new Array(n).fill(false);
    i = 0; j = 0;
    while (i < m && j < n) {
      if (same(t[i], h[j])) { hit[i] = true; hHit[j] = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++;
      else j++;
    }
    return { hit: hit, hHit: hHit };
  }

  // Từ ghép viết liền / viết rời: "good bye" ~ "goodbye", "class room" ~ "classroom"
  function joinCompounds(t, h) {
    var tset = {}, pairs = {};
    t.forEach(function (x, i) { tset[x] = 1; if (i + 1 < t.length) pairs[x + t[i + 1]] = [x, t[i + 1]]; });
    var out = [];
    for (var i = 0; i < h.length; i++) {
      var a = h[i], b = h[i + 1];
      if (b != null && !tset[a] && tset[a + b]) { out.push(a + b); i++; continue; }
      if (!tset[a] && pairs[a]) { out.push(pairs[a][0], pairs[a][1]); continue; }
      out.push(a);
    }
    return out;
  }

  /* So câu mẫu với 1 câu máy nghe được.
     Trả về { score: 0..1, words: [{text, ok}], extra: số từ thừa } */
  function compareOne(target, heard) {
    var disp = splitDisplay(target);
    var t = [], owner = [];
    disp.forEach(function (d, k) { d.tokens.forEach(function (x) { t.push(x); owner.push(k); }); });
    var h = joinCompounds(t, cleanHeard(tokens(heard)));
    var lm = lcsMatch(t, h), hit = lm.hit;
    // Mạo từ "a/an" đứng đầu (a pen, an elephant) đọc nhẹ nên máy hay bỏ sót:
    // thiếu nó thì không trừ điểm. Đọc thành từ khác (the pen) vẫn bị tính là thừa từ.
    if (t.length > 1 && (t[0] === 'a' || t[0] === 'an') && !hit[0]) hit[0] = true;
    var okTok = hit.filter(Boolean).length;
    var words = disp.map(function (d, k) {
      var mine = hit.filter(function (_, i) { return owner[i] === k; });
      return { text: d.text, ok: mine.length === 0 || mine.every(Boolean) };
    });
    // Từ thừa (nói thêm từ không có trong đề) bị trừ điểm như từ đọc sai:
    // đề "Sorry" mà đọc "I am sorry" -> 1/3 -> sai
    var extraWords = h.filter(function (_, j) { return !lm.hHit[j]; });
    var extra = extraWords.length;
    var score = t.length ? okTok / (t.length + extra) : 0;
    return { score: Math.min(1, score), words: words, extra: extra, extraWords: extraWords, heard: heard };
  }

  /* So câu mẫu với nhiều phương án máy nghe được, lấy phương án tốt nhất.
     need: tỉ lệ tối thiểu (0..1). Câu ≤ 3 từ bắt buộc đúng hết, không thừa từ. */
  function judge(target, alternatives, need) {
    if (need == null) need = 0.85;
    var best = null;
    (alternatives || []).forEach(function (a) {
      var r = compareOne(target, a);
      if (!best || r.score > best.score) best = r;
    });
    if (!best) best = compareOne(target, '');
    var n = tokens(target).length;
    var req = n <= 3 ? 1 : need;
    best.pass = best.score >= req - 1e-9;
    best.need = req;
    return best;
  }

  root.Match = { tokens: tokens, compareOne: compareOne, judge: judge, numWords: numWords };
})(typeof window !== 'undefined' ? window : this);
