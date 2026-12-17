/* سُفرة — مولّد الرسوم التوضيحية الأصلية والأصوات.
   كل صورة طبق تُرسم من مكونات الوصفة نفسها: لا صور فوتوغرافية ولا حقوق طرف ثالث. */
(function () {
  var S = window.__SUFRA__; if (!S) return;

  function hash(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x >>> 0; }
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function rgb2hex(a) { return '#' + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return ('0' + v.toString(16)).slice(-2); }).join(''); }
  function shade(h, f) { var a = hex2rgb(h); return rgb2hex(a.map(function (v) { return f < 0 ? v * (1 + f) : v + (255 - v) * f; })); }

  var KW = [
    [/أرز|رز\b|مكرونة|شعرية|كسكس|برغل|نودلز|معكرونة/, ['#f7efd8', '#ecdfc0', '#fcf7ea']],
    [/طماطم|بندورة|صلصة|معجون/, ['#d94b3a', '#b93b2c', '#e8705a']],
    [/عدس|فول|حمص|بقوليات|لوبيا/, ['#9a6a33', '#7d5227', '#c1904f']],
    [/بصل|ثوم|كراث/, ['#eeddc2', '#e3cfa8']],
    [/لحم|لحمة|بقري|ضأن|خراف|كفتة|كباب|سجق|ريش/, ['#8b3a2e', '#6f2c22', '#a9523f']],
    [/دجاج|فراخ|ديك|بانيه/, ['#d9a441', '#c08c30', '#e8bd63']],
    [/سمك|جمبري|روبيان|سلمون|تونة|بحري/, ['#a9c9d6', '#8fb3c3', '#d3e4ea']],
    [/جبن|قشطة|موزاريلا|بارميزان/, ['#f7e08a', '#efd070', '#fdf0b8']],
    [/لبن|زبادي|لبنة|كريمة|حليب|قشدة/, ['#fbf6ee', '#f2e9da']],
    [/شوكولاتة|كاكاو|نسكافيه|قهوة|موكا/, ['#4a2c17', '#3a2211', '#6b4226']],
    [/عسل|سكر|قطر|كراميل|تمر\b|دبس/, ['#d9a13b', '#c2862a', '#efc06a']],
    [/فلفل|شطة|هريسة|حار|تشيلي/, ['#c0392b', '#a32d20', '#d95b4a']],
    [/ليمون/, ['#e5d94b', '#d4c83a']],
    [/باذنجان/, ['#5b3a6b', '#472d55', '#7a5289']],
    [/جزر/, ['#e08a2e', '#c9761f']],
    [/بطاطس|بطاطا/, ['#e8c67a', '#d8b463']],
    [/سبانخ|بقدونس|كزبرة|جرجير|خضرة|خضار|فاصوليا|بامية|بازلاء|ملوخية|كوسة|نعناع|ريحان|سلطة/, ['#3f8f45', '#2f7038', '#63ad5f']],
    [/زيتون/, ['#4e6b2e', '#3d5524']],
    [/لوز|جوز|فستق|بندق|مكسرات|سمسم|صنوبر/, ['#b98a4a', '#a2743a', '#d3a86a']],
    [/فراولة|تفاح|موز|برتقال|فاكهة|مانجو|عنب|رمان|خوخ|مشمش|أناناس/, ['#d63b52', '#c22a41', '#ea6b7e']],
    [/أفوكادو/, ['#6f9e3f', '#5b8532']],
    [/عجين|دقيق|خبز|طحين|سميد|فطير|معجنات|بقسماط/, ['#e0c08a', '#cfae74', '#f0d6ab']]
  ];

  function palette(r) {
    var txt = (r.name || '') + ' ' + (r.desc || '') + ' ' + (r.ing || []).map(function (i) { return i[2]; }).join(' ');
    var cols = [];
    for (var i = 0; i < KW.length && cols.length < 6; i++) {
      if (KW[i][0].test(txt)) { for (var j = 0; j < KW[i][1].length && cols.length < 6; j++) if (cols.indexOf(KW[i][1][j]) < 0) cols.push(KW[i][1][j]); }
    }
    if (!cols.length) cols = ['#e0b070', '#c98a3f', '#f0d6ab'];
    return cols;
  }

  var DRINK = /عصير|شاي|قهوة|مشروب|سموذي|كوكتيل|لبن رايب|عرقسوس|تمر هندي|كركديه|قمر الدين|موهيتو/;
  var SOUP = /شوربة|حساء|شوربا/;
  var SWEET = /كيك|بسكويت|كنافة|بسبوسة|مهلبية|حلوى|حلى|بودينج|تارت|كريب|بان كيك|دونات|موس|جيلاتي|آيس كريم|رز بلبن|قطايف|أم علي/;

  function pieces(rnd, cols, n, cx, cy, rx, ry, rMin, rMax) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var ang = rnd() * Math.PI * 2, rad = Math.pow(rnd(), 0.5);
      var x = cx + Math.cos(ang) * rad * rx, y = cy + Math.sin(ang) * rad * ry - (1 - rad) * 5;
      var a = rMin + rnd() * (rMax - rMin), b = a * (0.62 + rnd() * 0.42);
      var c = cols[Math.floor(rnd() * cols.length)];
      var d = rnd();
      if (d < 0.22) c = shade(c, 0.26); else if (d < 0.4) c = shade(c, -0.24);
      out += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + a.toFixed(1) + '" ry="' + b.toFixed(1) + '" fill="' + c + '" transform="rotate(' + (rnd() * 180 - 90).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" opacity="' + (0.9 + rnd() * 0.1).toFixed(2) + '"/>';
    }
    return out;
  }
  function dots(rnd, col, n, cx, cy, rx, ry) {
    var o = '';
    for (var i = 0; i < n; i++) {
      var a = rnd() * Math.PI * 2, rr = 0.45 + rnd() * 0.5;
      o += '<circle cx="' + (cx + Math.cos(a) * rr * rx).toFixed(1) + '" cy="' + (cy + Math.sin(a) * rr * ry).toFixed(1) + '" r="' + (1.8 + rnd() * 2.2).toFixed(1) + '" fill="' + col + '" opacity="0.9"/>';
    }
    return o;
  }

  function art(r, cuisineColor) {
    var seed = hash(r.id + '|' + r.name);
    var rnd = rng(seed);
    var cols = palette(r);
    var base = cuisineColor || '#b5481f';
    var bg1 = shade(base, 0.18), bg2 = shade(base, -0.58);
    var txt = r.name + ' ' + (r.desc || '');
    var kind = DRINK.test(txt) ? 'drink' : (SOUP.test(txt) ? 'soup' : 'plate');
    var sweet = SWEET.test(txt);
    var hot = !sweet && kind !== 'drink';
    var dark = shade(cols[0], -0.45);
    var body = '', steam = '';

    if (kind === 'drink') {
      body =
        '<defs><clipPath id="c' + seed + 'D"><path d="M154 118h92l-7 84c-1 7-6 11-13 11h-52c-7 0-12-4-13-11z"/></clipPath></defs>' +
        '<ellipse cx="200" cy="212" rx="66" ry="12" fill="#000" opacity="0.22"/>' +
        '<path d="M148 96h104l-9 108c-1 9-8 14-17 14h-52c-9 0-16-5-17-14z" fill="#ffffff" opacity="0.92"/>' +
        '<path d="M154 118h92l-7 84c-1 7-6 11-13 11h-52c-7 0-12-4-13-11z" fill="' + shade(cols[0], -0.1) + '"/>' +
        '<path d="M154 118h92l-2 24h-88z" fill="' + shade(cols[0], 0.3) + '" opacity="0.9"/>' +
        '<g clip-path="url(#c' + seed + 'D)">' + pieces(rnd, cols, 10, 200, 160, 40, 34, 7, 13) + '</g>' +
        '<rect x="150" y="92" width="100" height="10" rx="5" fill="#ffffff" opacity="0.95"/>' +
        '<path d="M186 70l10-34M214 70l-6-34" stroke="' + shade(cols[cols.length - 1], -0.1) + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="196" cy="34" r="8" fill="' + cols[cols.length - 1] + '"/>';
    } else if (kind === 'soup') {
      body =
        '<defs><clipPath id="c' + seed + 'S"><ellipse cx="200" cy="140" rx="92" ry="26"/></clipPath></defs>' +
        '<ellipse cx="200" cy="196" rx="106" ry="18" fill="#000" opacity="0.22"/>' +
        '<path d="M92 140h216c0 44-30 74-108 74S92 184 92 140z" fill="url(#p' + seed + ')"/>' +
        '<ellipse cx="200" cy="140" rx="108" ry="34" fill="#f2ece0"/>' +
        '<ellipse cx="200" cy="141" rx="94" ry="27" fill="' + dark + '"/>' +
        '<ellipse cx="200" cy="139" rx="92" ry="25" fill="' + shade(cols[0], -0.1) + '" opacity="0.85"/>' +
        '<g clip-path="url(#c' + seed + 'S)">' + pieces(rnd, cols, 22, 200, 140, 80, 20, 7, 13) + dots(rnd, cols[cols.length - 1], 6, 200, 140, 78, 18) + '</g>';
    } else {
      body =
        '<ellipse cx="200" cy="186" rx="116" ry="30" fill="#000" opacity="0.22"/>' +
        '<ellipse cx="200" cy="176" rx="118" ry="44" fill="url(#p' + seed + ')"/>' +
        '<ellipse cx="200" cy="172" rx="98" ry="34" fill="#000" opacity="0.05"/>' +
        '<g clip-path="url(#c' + seed + ')">' +
          '<ellipse cx="200" cy="156" rx="82" ry="32" fill="' + dark + '"/>' +
          pieces(rnd, cols, 34, 200, 154, 82, 29, 8, 15) +
          dots(rnd, cols[cols.length - 1], 7, 200, 154, 78, 26) +
        '</g>' +
        '<ellipse cx="200" cy="176" rx="118" ry="44" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.55"/>' +
        '<ellipse cx="150" cy="120" rx="34" ry="10" fill="#ffffff" opacity="0.12" transform="rotate(-18 150 120)"/>';
    }

    if (hot) steam = '<g opacity="0.28" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M172 92c-9-12 9-20 0-32"/><path d="M200 84c-9-12 9-20 0-32"/><path d="M228 92c-9-12 9-20 0-32"/></g>';
    if (sweet) steam = '<g opacity="0.5" fill="#ffffff">' + dots(rnd, '#ffffff', 9, 200, 150, 90, 34) + '</g>';

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250">' +
      '<defs>' +
      '<linearGradient id="g' + seed + '" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="' + bg1 + '"/><stop offset="1" stop-color="' + bg2 + '"/></linearGradient>' +
      '<radialGradient id="p' + seed + '" cx="0.45" cy="0.35" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece6da"/></radialGradient>' +
      '<clipPath id="c' + seed + '"><ellipse cx="200" cy="154" rx="92" ry="32"/></clipPath>' +
      '</defs>' +
      '<rect width="400" height="250" fill="url(#g' + seed + ')"/>' +
      '<circle cx="332" cy="44" r="72" fill="#ffffff" opacity="0.06"/>' +
      '<circle cx="58" cy="216" r="56" fill="#ffffff" opacity="0.05"/>' +
      steam + body +
      '</svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  var byId = {}; (S.cu || []).forEach(function (c) { byId[c.id] = c; });
  S.imgs = {};
  (S.rs || []).forEach(function (r) { S.imgs[r.id] = art(r, byId[r.c] && byId[r.c].color); });

  /* ---- أصوات مركّبة داخل المتصفح (بدون ملفات صوت) ---- */
  function wav(dur, fn) {
    var sr = 22050, n = Math.floor(sr * dur), buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf);
    function ws(o, s) { for (var i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }
    ws(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
    ws(36, 'data'); dv.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) {
      var t = i / sr, v = fn(t, dur);
      v = Math.max(-1, Math.min(1, v));
      dv.setInt16(44 + i * 2, v * 32767, true);
    }
    var b = new Uint8Array(buf), s = '';
    for (var k = 0; k < b.length; k++) s += String.fromCharCode(b[k]);
    return 'data:audio/wav;base64,' + btoa(s);
  }
  function env(t, dur, a) { var at = a || 0.006; return t < at ? t / at : Math.pow(1 - (t - at) / (dur - at), 1.8); }
  S.snd = {
    tap: wav(0.045, function (t) { return (Math.random() * 2 - 1) * env(t, 0.045) * 0.35; }),
    pop: wav(0.10, function (t) { var f = 620 - 3800 * t; return Math.sin(2 * Math.PI * f * t) * env(t, 0.10) * 0.45; }),
    step: wav(0.09, function (t) { return (Math.sin(2 * Math.PI * 300 * t) > 0 ? 0.28 : -0.28) * env(t, 0.09); }),
    success: wav(0.34, function (t) { var f = t < 0.16 ? 660 : 990; return Math.sin(2 * Math.PI * f * t) * env(t, 0.34) * 0.4; }),
    timer: wav(0.55, function (t) { var on = (t % 0.18) < 0.10 ? 1 : 0; return Math.sin(2 * Math.PI * 1050 * t) * on * env(t, 0.55, 0.004) * 0.35; }),
    fav: wav(0.16, function (t) { var f = 520 + 2600 * t; return Math.sin(2 * Math.PI * f * t) * env(t, 0.16) * 0.4; })
  };
})();
