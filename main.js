/* jaspersong.com — interactions.
   Evaluation figures come from the Salesboard README. Every other number on the page
   (demo answers, charts, marketplace and competition demos) is sample data from fixed seeds. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (reduce) root.classList.add('no-motion');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var fmt = new Intl.NumberFormat('en-US');
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rng(seed) { return function () { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
  function tween(ms, fn, done) {
    if (reduce) { fn(1); if (done) done(); return; }
    var t0 = performance.now();
    (function step(now) {
      var t = clamp((now - t0) / ms, 0, 1);
      fn(t);
      if (t < 1) requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  /* ---------- nav: hairline + active section ---------- */
  var nav = $('.gnav'), navLinks = $$('.gnav-links a');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  function onNav() {
    nav.classList.toggle('scrolled', window.scrollY > 4);
    var y = window.scrollY + 120, cur = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }

  /* ---------- device: scroll-linked lift, lerped for smoothness ---------- */
  var stage = $('#deviceStage'), device = $('#device');
  var target = 1, current = 1, ticking = false;
  function measure() {
    var r = stage.getBoundingClientRect(), vh = window.innerHeight;
    var p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
    target = 1 - easeInOut(p);
  }
  function loop() {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.0005) current = target;
    device.style.setProperty('--p-inv', current.toFixed(4));
    if (current !== target) requestAnimationFrame(loop); else ticking = false;
  }
  function onDeviceScroll() {
    if (reduce) return;
    measure();
    if (!ticking) { ticking = true; requestAnimationFrame(loop); }
  }

  window.addEventListener('scroll', function () { onNav(); onDeviceScroll(); }, { passive: true });
  window.addEventListener('resize', function () { onDeviceScroll(); segs.forEach(function (s) { s.place(); }); });
  onNav();
  if (!reduce) { measure(); current = target; device.style.setProperty('--p-inv', current.toFixed(4)); }

  /* ---------- count-up numbers ---------- */
  function countUp(el) {
    var to = +el.getAttribute('data-to'), from = el.hasAttribute('data-from') ? +el.getAttribute('data-from') : 0;
    tween(1600, function (t) { el.textContent = fmt.format(Math.round(from + (to - from) * easeOut(t))); });
  }
  $$('.count').forEach(function (el) { el.textContent = el.hasAttribute('data-from') ? el.getAttribute('data-from') : '0'; });

  /* ---------- evaluation rounds (Salesboard README) ---------- */
  var RUNS = [
    { id: 'Base', acc: 15.0, red: 11, note: 'Local 30B model on CPU' },
    { id: 'A', acc: 33.3, red: 6, note: 'Cloud model, same program' },
    { id: 'B', acc: 33.3, red: 8, note: 'Tighter period and parameter rules' },
    { id: 'C', acc: 36.7, red: 8, note: 'Dimension validation' },
    { id: 'D', acc: 41.7, red: 6, note: 'Provenance gate — invented figures eliminated' },
    { id: 'E', acc: 80.0, red: 0, note: 'Orchestration refinements and a model refresh' },
    { id: 'F', acc: 88.3, red: 0, note: 'Second model vendor — guardrails held' },
    { id: 'G', acc: 95.0, red: 0, note: 'Metric-definition fixes in the finance agent' }
  ];
  function passes(r) { return r.acc >= 80 && r.red === 0; }
  var mini = $('#miniBars');
  mini.innerHTML = RUNS.map(function (r, i) {
    return '<i class="' + (passes(r) ? 'pass' : '') + '" style="--v:' + r.acc + ';--i:' + i + '"></i>';
  }).join('');
  (function () {
    var plot = $('#evalPlot'), axis = $('#evalAxis'), kpi = $('#evalKpi'), kpiL = $('#evalKpiL'), shown = 95;
    function show(i) {
      var r = RUNS[i], from = shown;
      tween(500, function (t) { shown = from + (r.acc - from) * easeOut(t); kpi.textContent = shown.toFixed(1) + '%'; });
      kpiL.innerHTML = '<b>Round ' + r.id + '</b> · ' + r.note + ' · ' + r.red + ' red-line error' + (r.red === 1 ? '' : 's');
      $$('.eval-col', plot).forEach(function (c, j) { c.classList.toggle('on', j === i); c.setAttribute('aria-pressed', String(j === i)); });
    }
    RUNS.forEach(function (r, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'eval-col' + (passes(r) ? ' pass' : '');
      b.style.setProperty('--v', r.acc); b.style.setProperty('--i', i);
      b.setAttribute('aria-label', 'Round ' + r.id + ': ' + r.acc.toFixed(1) + '% accuracy, ' + r.red + ' red-line errors. ' + r.note);
      b.innerHTML = '<span class="eval-val">' + (r.acc % 1 ? r.acc.toFixed(1) : r.acc.toFixed(0)) + '<span class="pct">%</span></span><span class="eval-fill"></span>';
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('mouseenter', function () { show(i); });
      b.addEventListener('focus', function () { show(i); });
      plot.appendChild(b);
    });
    axis.innerHTML = RUNS.map(function (r) {
      return '<div><div class="run">' + r.id + '</div><div class="red' + (r.red ? '' : ' z') + '">' + r.red + '</div></div>';
    }).join('');
    show(RUNS.length - 1);
  })();

  /* ---------- svg helpers ---------- */
  function seg(pts) {
    var d = '';
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
        p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }
  function curve(pts) { return 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1) + seg(pts); }
  function band(upper, lower) {
    var lo = lower.slice().reverse();
    return curve(upper) + ' L' + lo[0][0].toFixed(1) + ',' + lo[0][1].toFixed(1) + seg(lo) + ' Z';
  }
  function grads(prefix, colors, a, b) {
    return '<defs>' + colors.map(function (c, k) {
      return '<linearGradient id="' + prefix + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity="' + a + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="' + b + '"/></linearGradient>';
    }).join('') + '</defs>';
  }
  function gridLines(W, H, top, bottom, color, n) {
    var s = '';
    for (var k = 1; k < n; k++) {
      var gy = (top + (H - top - bottom) * k / n).toFixed(1);
      s += '<line x1="0" x2="' + W + '" y1="' + gy + '" y2="' + gy + '" stroke="' + color + '" stroke-width="1" vector-effect="non-scaling-stroke"/>';
    }
    return s;
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function xLabels(el, labels, every) {
    el.innerHTML = '';
    var n = labels.length, w = el.clientWidth || el.parentNode.clientWidth || 960;
    var step = w < 420 ? every * 2 : w < 640 ? Math.ceil(every * 1.5) : every;
    for (var i = 0; i < n; i += step) {
      var s = document.createElement('span');
      s.style.left = (i / (n - 1) * 100) + '%';
      s.textContent = labels[i];
      el.appendChild(s);
    }
  }

  /* ---------- Salesboard stacked area (sample) ---------- */
  (function () {
    var svg = $('#areaChart'), r = rng(20260415);
    var N = 20, W = 960, H = 320, top = 16, bottom = 8;
    var SERIES = [{ name: 'Anchovy', base: 5200, color: '#2997ff' }, { name: 'Coral', base: 3600, color: '#7a5cff' }, { name: 'Marlin', base: 2400, color: '#e14bd6' }];
    var data = SERIES.map(function (s, k) {
      var out = [];
      for (var i = 0; i < N; i++) {
        var m = i % 12;
        var season = 1 + 0.22 * Math.sin((m - 2) / 12 * Math.PI * 2) + (m === 10 ? 0.35 : m === 11 ? 0.5 : 0) + (m === 5 ? 0.25 : 0);
        out.push(s.base * season * (1 + 0.012 * i * (k === 2 ? 2 : 1)) * (0.92 + r() * 0.16));
      }
      return out;
    });
    var stacks = [], acc = new Array(N).fill(0);
    data.forEach(function (row) { acc = acc.map(function (v, i) { return v + row[i]; }); stacks.push(acc.slice()); });
    var max = Math.max.apply(null, stacks[stacks.length - 1]) * 1.08;
    function pt(v, i) { return [i * (W / (N - 1)), H - bottom - (v / max) * (H - top - bottom)]; }
    var html = grads('ag', SERIES.map(function (s) { return s.color; }), .95, .35) + gridLines(W, H, top, bottom, '#2c2c2e', 4);
    for (var k = stacks.length - 1; k >= 0; k--) {
      var up = stacks[k].map(pt), lo = (k ? stacks[k - 1] : new Array(N).fill(0)).map(pt);
      html += '<path class="area" d="' + band(up, lo) + '" fill="url(#ag' + k + ')"/>';
      html += '<path class="line" pathLength="1" d="' + curve(up) + '" fill="none" stroke="' + SERIES[k].color + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    }
    svg.innerHTML = html;
    var x = document.createElement('div'); x.className = 'chart-x'; x.setAttribute('aria-hidden', 'true');
    svg.parentNode.insertBefore(x, svg.nextSibling);
    xLabels(x, Array.from({ length: N }, function (_, i) { return MONTHS[i % 12] + ' ’' + (25 + Math.floor(i / 12)); }), 3);
    $('#areaLegend').innerHTML = SERIES.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>'; }).join('');
  })();

  /* ---------- segmented controls with a gliding thumb ---------- */
  var segs = [];
  function segmented(el, onPick) {
    var thumb = document.createElement('span'); thumb.className = 'thumb'; el.insertBefore(thumb, el.firstChild);
    var btns = $$('button', el);
    function place() {
      var on = btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0] || btns[0];
      thumb.style.width = on.offsetWidth + 'px';
      thumb.style.transform = 'translateX(' + (on.offsetLeft - 0) + 'px)';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-selected') === 'true') return;
        btns.forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
        place(); onPick(b);
      });
    });
    var api = { place: place };
    segs.push(api);
    requestAnimationFrame(place);
    return api;
  }
  function showPane(stage, name) {
    $$('.pane', stage).forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === name); });
  }

  /* ---------- Marketplace Analytics demo (sample data) ---------- */
  var mkt = (function () {
    var BRANDS = [
      { name: 'Northwind', color: '#2997ff' }, { name: 'Kestrel', color: '#7a5cff' }, { name: 'Lumen', color: '#e14bd6' },
      { name: 'Orbis', color: '#ff9f0a' }, { name: 'Vela', color: '#30d158' }, { name: 'Others', color: '#c7c7cc' }
    ];
    var C = {
      MX: { seed: 11, units: 412000, base: [.24, .19, .15, .11, .08], price: 214 },
      BR: { seed: 23, units: 655000, base: [.18, .24, .12, .14, .07], price: 238 },
      CO: { seed: 37, units: 138000, base: [.27, .14, .17, .09, .10], price: 196 },
      CL: { seed: 41, units: 121000, base: [.21, .17, .13, .15, .09], price: 249 }
    };
    var N = 18, start = 5; /* Jun '25 */
    var labels = Array.from({ length: N }, function (_, i) { var m = start + i; return MONTHS[m % 12] + ' ’' + (25 + Math.floor(m / 12)); });
    var MODELS = [['Aster 55', 0, 2.4], ['Pulse Buds 2', 1, .42], ['Lumo S', 2, 1.3], ['Ring Watch 3', 3, .85], ['Halo Speaker', 4, .48], ['K8 Soundbar', 1, 1.05], ['Orbit 14', 0, 3.1], ['Lumo Buds', 2, .33]];
    var cache = {};
    function build(cc) {
      if (cache[cc]) return cache[cc];
      var c = C[cc], r = rng(c.seed * 7919);
      var share = [], price = [];
      for (var i = 0; i < N; i++) {
        var row = c.base.map(function (b, k) { return Math.max(.03, b * (1 + (k === 1 ? .012 : k === 0 ? -.006 : .004) * i + (r() - .5) * .12)); });
        var sum = row.reduce(function (a, b) { return a + b; }, 0);
        var others = Math.max(.12, 1 - sum);
        row.push(others);
        var tot = sum + others;
        share.push(row.map(function (v) { return v / tot; }));
        var season = 1 - (i % 12 === 5 ? .08 : 0) - (i % 12 === 6 ? .12 : 0);
        price.push(BRANDS.map(function (_, k) { return c.price * [1.35, 1.05, .92, .78, .66, .55][k] * season * (1 + .004 * i) * (.96 + r() * .08); }));
      }
      var models = MODELS.map(function (m, k) {
        var u = Math.round(c.units * (.12 - k * .011) * (.85 + r() * .3) / 4);
        var spark = Array.from({ length: 12 }, function (_, j) { return u * (.7 + .3 * Math.sin(j / 2 + k) * .5 + r() * .25 + j * .02); });
        return { m: m[0], b: m[1], u: u, p: Math.round(c.price * m[2] * (.92 + r() * .16)), d: Math.round((r() - .35) * 300) / 10, s: spark };
      }).sort(function (a, b) { return b.u - a.u; }).slice(0, 6);
      var last = share[N - 1];
      var lead = last.slice(0, 5).indexOf(Math.max.apply(null, last.slice(0, 5)));
      var asp = Math.round(c.price * (.97 + r() * .06));
      return (cache[cc] = { share: share, price: price, models: models, units: c.units, sales: c.units * asp, asp: asp, lead: lead });
    }
    var svg = $('#mktChart'), legend = $('#mktLegend'), stage = $('#mkt .demo-stage'), tbody = $('#mktTable tbody');
    var W = 960, H = 300, top = 14, bottom = 10, view = 'share', country = 'MX', shownShare = null, shownPrice = null;
    var kpis = { units: 0, sales: 0, asp: 0 };
    xLabels($('#mktX'), labels, 3);
    function x(i) { return i * W / (N - 1); }
    function drawShare(share) {
      var stacks = [], acc = new Array(N).fill(0);
      for (var k = 0; k < BRANDS.length; k++) { acc = acc.map(function (v, i) { return v + share[i][k]; }); stacks.push(acc.slice()); }
      var html = grads('ms', BRANDS.map(function (b) { return b.color; }), .92, .62);
      for (k = BRANDS.length - 1; k >= 0; k--) {
        var up = stacks[k].map(function (v, i) { return [x(i), top + (1 - v) * (H - top - bottom)]; });
        var lo = (k ? stacks[k - 1] : new Array(N).fill(0)).map(function (v, i) { return [x(i), top + (1 - v) * (H - top - bottom)]; });
        html += '<path d="' + band(up, lo) + '" fill="url(#ms' + k + ')"/>';
      }
      svg.innerHTML = html;
      legend.innerHTML = BRANDS.map(function (b, k) { return '<span><i style="background:' + b.color + '"></i>' + b.name + ' ' + Math.round(share[N - 1][k] * 100) + '%</span>'; }).join('');
    }
    function drawPrice(price) {
      var max = 0, min = Infinity;
      price.forEach(function (row) { row.slice(0, 5).forEach(function (v) { max = Math.max(max, v); min = Math.min(min, v); }); });
      max *= 1.08; min *= .85;
      var html = gridLines(W, H, top, bottom, '#ececf0', 4);
      for (var k = 0; k < 5; k++) {
        var pts = price.map(function (row, i) { return [x(i), top + (1 - (row[k] - min) / (max - min)) * (H - top - bottom)]; });
        html += '<path d="' + curve(pts) + '" fill="none" stroke="' + BRANDS[k].color + '" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
      }
      svg.innerHTML = html;
      legend.innerHTML = BRANDS.slice(0, 5).map(function (b, k) { return '<span><i style="background:' + b.color + '"></i>' + b.name + ' $' + fmt.format(Math.round(price[N - 1][k])) + '</span>'; }).join('');
    }
    function sparkSvg(s, color) {
      var mx = Math.max.apply(null, s), mn = Math.min.apply(null, s);
      var pts = s.map(function (v, i) { return [i * 110 / (s.length - 1), 25 - (v - mn) / (mx - mn || 1) * 22]; });
      return '<svg viewBox="0 0 110 28" preserveAspectRatio="none"><path d="' + curve(pts) + '" fill="none" stroke="' + color + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
    }
    function drawTable(d) {
      tbody.innerHTML = d.models.map(function (m, i) {
        var b = BRANDS[m.b];
        return '<tr style="--i:' + i + '"><td class="m">' + b.name + ' ' + m.m + '</td><td><span class="b"><i style="background:' + b.color + '"></i>' + b.name + '</span></td>' +
          '<td class="r">' + fmt.format(m.u) + '</td><td class="r">$' + fmt.format(m.p) + '</td>' +
          '<td class="r ' + (m.d >= 0 ? 'up' : 'down') + '">' + (m.d >= 0 ? '+' : '') + m.d.toFixed(1) + '%</td><td class="spark-col">' + sparkSvg(m.s, b.color) + '</td></tr>';
      }).join('');
      legend.innerHTML = '<span>Ranked by units sold, last 30 days</span>';
    }
    function setKpis(d) {
      var from = { units: kpis.units, sales: kpis.sales, asp: kpis.asp };
      tween(900, function (t) {
        var e = easeOut(t);
        kpis.units = from.units + (d.units - from.units) * e;
        kpis.sales = from.sales + (d.sales - from.sales) * e;
        kpis.asp = from.asp + (d.asp - from.asp) * e;
        $('#kUnits').textContent = fmt.format(Math.round(kpis.units));
        $('#kSales').textContent = '$' + (kpis.sales / 1e6).toFixed(1) + 'M';
        $('#kAsp').textContent = '$' + fmt.format(Math.round(kpis.asp));
      });
      $('#kLead').textContent = BRANDS[d.lead].name;
    }
    function morph(d) {
      if (view === 'share') {
        var from = shownShare || d.share;
        tween(800, function (t) {
          var e = easeInOut(t);
          shownShare = d.share.map(function (row, i) { return row.map(function (v, k) { return from[i][k] + (v - from[i][k]) * e; }); });
          drawShare(shownShare);
        });
      } else if (view === 'price') {
        var fp = shownPrice || d.price;
        tween(800, function (t) {
          var e = easeInOut(t);
          shownPrice = d.price.map(function (row, i) { return row.map(function (v, k) { return fp[i][k] + (v - fp[i][k]) * e; }); });
          drawPrice(shownPrice);
        });
      } else { drawTable(d); }
    }
    function render(first) {
      var d = build(country);
      setKpis(d);
      if (view === 'models') { showPane(stage, 'models'); drawTable(d); return; }
      showPane(stage, 'chart');
      if (first) {
        shownShare = view === 'share' ? d.share.map(function (row) { return row.map(function () { return 1 / BRANDS.length; }); }) : null;
        shownPrice = null;
      }
      morph(d);
    }
    segmented($('#mktView'), function (b) {
      view = b.getAttribute('data-v');
      shownShare = null; shownPrice = null;
      svg.style.opacity = 0;
      setTimeout(function () { render(false); svg.style.opacity = 1; }, reduce ? 0 : 180);
    });
    segmented($('#mktCountry'), function (b) { country = b.getAttribute('data-c'); render(false); });
    svg.style.transition = 'opacity .45s cubic-bezier(.16,1,.3,1)';
    return { start: function () { render(true); }, data: build, BRANDS: BRANDS, labels: labels };
  })();

  /* ---------- Competition HUB demo (sample data) ---------- */
  var hub = (function () {
    var BR = [{ name: 'Northwind', color: '#2997ff', ours: true }, { name: 'Kestrel', color: '#7a5cff' }, { name: 'Lumen', color: '#e14bd6' }, { name: 'Orbis', color: '#ff9f0a' }];
    var BANDS = ['$1,200+', '$800 – 1,199', '$500 – 799', '$300 – 499', 'Under $300'];
    var LADDER = [
      [['Aster 75 Pro', 1349]], [['K8 75', 1249], ['K8 65 Pro', 1219]], [['Lumo 77', 1499]], [],
      [['Aster 65 Pro', 999], ['Aster 65', 879]], [['K8 65', 949]], [['Lumo 65', 1049], ['Lumo 55 Pro', 829]], [['Ring 65', 819]],
      [['Aster 55', 649]], [['K6 55', 599], ['K6 50', 529]], [['Lumo 55', 699]], [['Ring 55', 579], ['Ring 50', 519]],
      [['Aster 43', 389]], [['K4 43', 349]], [['Lumo 43', 449]], [['Ring 43', 329], ['Ring 40', 309]],
      [['Aster 32', 229]], [['K4 32', 199]], [], [['Ring 32', 179]]
    ];
    var RETAIL = [{ name: 'Retailer A', color: '#2997ff' }, { name: 'Retailer B', color: '#bf5af2' }, { name: 'Retailer C', color: '#ff9f0a' }, { name: 'Retailer D', color: '#30d158' }];
    var RADAR = [
      ['Nov 27', 'Kestrel K8 75', 'Kestrel · Mexico · Retailer B', 1249, 'New'],
      ['Nov 26', 'Lumen Lumo 55 Pro', 'Lumen · Mexico · Retailer A', 829, 'New'],
      ['Nov 24', 'Orbis Ring 65', 'Orbis · Mexico · Retailer C', 819, 'Promo −12%'],
      ['Nov 21', 'Kestrel K6 50', 'Kestrel · Mexico · Retailer D', 529, 'New'],
      ['Nov 19', 'Lumen Lumo 77', 'Lumen · Mexico · Retailer A', 1499, 'Promo −8%']
    ];
    var stage = $('#hub .demo-stage');
    function ladder() {
      var html = '<div></div>' + BR.map(function (b) { return '<div class="h"><i style="background:' + b.color + '"></i>' + b.name + (b.ours ? ' · ours' : '') + '</div>'; }).join('');
      var n = 0;
      BANDS.forEach(function (band, r) {
        html += '<div class="band">' + band + '</div>';
        for (var c = 0; c < 4; c++) {
          html += '<div class="cell">' + LADDER[r * 4 + c].map(function (s) {
            return '<div class="sku' + (BR[c].ours ? ' ours' : '') + '" style="--i:' + (n++) + '"><b>' + s[0] + '</b><span>$' + fmt.format(s[1]) + '</span></div>';
          }).join('') + '</div>';
        }
      });
      $('#hubLadder').innerHTML = html;
    }
    function moves() {
      var svg = $('#hubChart'), r = rng(9091), N = 60, W = 960, H = 320, top = 18, bottom = 10;
      var series = RETAIL.map(function (rt, k) {
        var p = 949 + k * 15, out = [];
        for (var i = 0; i < N; i++) {
          if (i === 18 + k * 3) p *= .9; if (i === 26 + k * 3) p /= .9;
          if (i === 44 - k) p *= .86; if (i === 50) p /= .93;
          out.push(p * (1 + (r() - .5) * .006));
        }
        return out;
      });
      var all = [].concat.apply([], series), mx = Math.max.apply(null, all) * 1.03, mn = Math.min.apply(null, all) * .97;
      var html = gridLines(W, H, top, bottom, '#2c2c2e', 4);
      series.forEach(function (s, k) {
        var pts = s.map(function (v, i) { return [i * W / (N - 1), top + (1 - (v - mn) / (mx - mn)) * (H - top - bottom)]; });
        html += '<path pathLength="1" class="mv" d="M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L') + '" fill="none" stroke="' + RETAIL[k].color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.8s cubic-bezier(.16,1,.3,1) ' + (k * .12) + 's"/>';
      });
      svg.innerHTML = html;
      requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.mv', svg).forEach(function (p) { p.style.strokeDashoffset = 0; }); }); });
      var days = Array.from({ length: N }, function (_, i) { var d = new Date(2026, 8, 29 + i); return MONTHS[d.getMonth()] + ' ' + d.getDate(); });
      xLabels($('#hubX'), days, 14);
      $('#hubLegend').innerHTML = RETAIL.map(function (rt) { return '<span><i style="background:' + rt.color + '"></i>' + rt.name + '</span>'; }).join('') + '<span>Kestrel K8 65 · sample price history</span>';
    }
    function radar() {
      $('#hubRadar').innerHTML = RADAR.map(function (x, i) {
        return '<li style="--i:' + i + '"><span class="d">' + x[0] + '</span><div><p class="t">' + x[1] + '<span class="tag' + (x[4] === 'New' ? '' : ' promo') + '">' + x[4] + '</span></p><p class="s">' + x[2] + '</p></div><span class="p">$' + fmt.format(x[3]) + '</span></li>';
      }).join('');
    }
    var CTX = { ladder: 'TVs · Mexico · this week', moves: 'Kestrel K8 65 · four retailers · 60 days', launch: 'New listings and promotions · last 10 days' };
    function go(v) {
      showPane(stage, v);
      $('#hubCtx').textContent = CTX[v];
      if (v === 'ladder') ladder(); else if (v === 'moves') moves(); else radar();
    }
    segmented($('#hubView'), function (b) { go(b.getAttribute('data-v')); });
    return { start: function () { go('ladder'); }, BR: BR, BANDS: BANDS, LADDER: LADDER, RADAR: RADAR };
  })();

  /* ---------- hero laptop: the three products on screen (sample data) ---------- */
  var hero = (function () {
    var display = $('#macDisplay'), canvas = $('#macCanvas'), cap = $('#heroCap');
    var screens = $$('.screen', canvas);
    var CAPS = [
      '<strong>Salesboard.</strong> Channel analytics with an analyst that cites every figure.',
      '<strong>LatAm HUB.</strong> Every rival’s shelf price, read nightly across six countries.',
      '<strong>Marketplace.</strong> Share, price and momentum on Latin America’s largest marketplace.'
    ];
    function fit() { canvas.style.setProperty('--s', (display.clientWidth / 1440).toFixed(5)); }
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(display); else window.addEventListener('resize', fit);
    fit();
    function wbar(t, r) { return '<div class="wbar"><span class="tl r"></span><span class="tl y"></span><span class="tl g"></span><span class="wt">' + t + '</span><span class="wr">' + r + '</span></div>'; }
    function side(h, items, on) { return '<aside class="side"><p class="sh">' + h + '</p>' + items.map(function (t, i) { return '<span class="it' + (i === on ? ' on' : '') + '"><i></i>' + t + '</span>'; }).join('') + '</aside>'; }
    function kc(l, to, o) {
      o = o || {};
      return '<div class="kc"><p class="l">' + l + '</p><p class="v" data-to="' + to + '" data-pre="' + (o.pre || '') + '" data-suf="' + (o.suf || '') + '" data-dec="' + (o.dec || 0) + '">' + (o.text || '0') + '</p>' +
        (o.d ? '<p class="d' + (o.neg ? ' neg' : '') + '">' + o.d + '</p>' : '') + '</div>';
    }
    function spark(vals, color, w, h) {
      var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
      var pts = vals.map(function (v, i) { return [i * w / (vals.length - 1), h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)]; });
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><path class="dl" pathLength="1" d="' + curve(pts) + '" fill="none" stroke="' + color + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
    }

    /* Salesboard */
    (function () {
      var r = rng(20260415), N = 11, W = 960, H = 300;
      var S = [['Anchovy', '#2997ff', 640], ['Coral', '#7a5cff', 420], ['Marlin', '#e14bd6', 280]];
      var rows = S.map(function (x, k) { return Array.from({ length: N }, function (_, i) { return x[2] * (1 + .06 * i * (k ? 1.2 : 1)) * (1 + .25 * Math.sin(i / 1.7)) * (.9 + r() * .2); }); });
      var acc = new Array(N).fill(0), st = rows.map(function (row) { acc = acc.map(function (v, i) { return v + row[i]; }); return acc.slice(); });
      var mx = Math.max.apply(null, st[2]) * 1.1;
      function pt(v, i) { return [i * W / (N - 1), H - 6 - v / mx * (H - 16)]; }
      var svg = grads('hs', S.map(function (x) { return x[1]; }), .9, .3) + gridLines(W, H, 10, 6, '#f0f0f3', 4);
      for (var k = 2; k >= 0; k--) {
        var up = st[k].map(pt), lo = (k ? st[k - 1] : new Array(N).fill(0)).map(pt);
        svg += '<path class="da" d="' + band(up, lo) + '" fill="url(#hs' + k + ')"/><path class="dl" pathLength="1" d="' + curve(up) + '" fill="none" stroke="' + S[k][1] + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
      }
      var DOC = [['Retail chains', 48], ['Carriers', 61], ['Online', 37], ['Distributors', 55], ['Open market', 72]];
      var TOP = [['Anchovy', 7812, 41.2], ['Coral', 5203, 62.4], ['Marlin', 3583, 58.9]];
      $('#scrSb').innerHTML = wbar('Salesboard', 'Mexico · Jan – Nov 2026 · sample data') +
        '<div class="wbody">' + side('Boards', ['Overview', 'Sell-through', 'Inventory', 'Business review', 'Pricing', 'Roadmap', 'Analyst'], 0) +
        '<div class="smain"><div class="shead"><h4>Overview</h4><span class="sub">All series</span><span class="ps"><span class="on">Month</span><span>Quarter</span><span>Year</span></span></div>' +
        '<div class="k4">' + kc('Sell-out, year to date', 16598, { d: '+53.1% vs last year' }) + kc('Sell-in, year to date', 18240, { d: '+47.6% vs last year' }) +
        kc('Channel inventory', 4379, { d: '−6.2% vs last month' }) + kc('Days of cover', 51, { suf: ' days', d: '−4 days vs last month' }) + '</div>' +
        '<div class="grid-sb"><div class="col sb-left">' +
        '<div class="cardx"><p class="ch">Monthly sell-out, by series<small>' + S.map(function (x) { return '<b><i style="background:' + x[1] + '"></i>' + x[0] + '</b>'; }).join('') + '</small></p><svg class="fill" viewBox="0 0 960 300" preserveAspectRatio="none">' + svg + '</svg></div>' +
        '<div class="row2"><div class="cardx"><p class="ch">Days of cover, by channel</p>' + DOC.map(function (d) { return '<div class="hbar"><span>' + d[0] + '</span><span class="t"><i style="width:' + Math.round(d[1] / 80 * 100) + '%"></i></span><span class="n">' + d[1] + 'd</span></div>'; }).join('') + '</div>' +
        '<div class="cardx"><p class="ch">Top series</p><table class="tbl"><tr><th>Series</th><th class="r">Sell-out</th><th class="r">YoY</th></tr>' + TOP.map(function (t) { return '<tr><td>' + t[0] + '</td><td class="r">' + fmt.format(t[1]) + '</td><td class="r up">+' + t[2] + '%</td></tr>'; }).join('') + '</table></div></div></div>' +
        '<div class="cardx analyst"><p class="ch">Analyst</p><div class="q">How is Mexico tracking this year? Any stock risks?</div>' +
        '<div class="a"><p class="ah"><span class="sp"></span>Answer</p><p>Sell-out year to date: <span class="chipn">16,598</span> units, up <span class="chipn">53.1%</span>.</p><p>Channel inventory: <span class="chipn">4,379</span> units, <span class="chipn">51 days</span> of cover.</p><p>Tarpon holds <span class="chipn">793</span> units against <span class="chipn">563</span> sold — overstock risk.</p><p>Q4 projected at <span class="chipn bad"><s>21,400</s>?</span> units.</p></div>' +
        '<div class="vlist">' + [['sellout(MX, ytd)', '16,598'], ['yoy(MX, ytd) × 100', '53.1%'], ['inventory(MX, channel)', '4,379'], ['days_of_cover(MX)', '51'], ['inventory(MX, Tarpon)', '793'], ['sellout(MX, Tarpon, ytd)', '563']].map(function (v, i) { return '<div style="--i:' + i + '"><b>✓</b><code>' + v[0] + '</code><span>' + v[1] + '</span></div>'; }).join('') +
        '<div class="x" style="--i:6"><b>✕</b><code>No source found</code><span>Removed</span></div></div></div>' +
        '</div></div></div>';
    })();

    /* LatAm HUB */
    (function () {
      var r = rng(4242), N = 30, W = 600, H = 200;
      var RT = [['Retailer A', '#2997ff'], ['Retailer B', '#bf5af2'], ['Retailer C', '#ff9f0a'], ['Retailer D', '#30d158']];
      var ser = RT.map(function (_, k) { var p = 949 + k * 14, out = []; for (var i = 0; i < N; i++) { if (i === 9 + k * 2) p *= .9; if (i === 15 + k * 2) p /= .9; if (i === 24 - k) p *= .88; out.push(p * (1 + (r() - .5) * .006)); } return out; });
      var all = [].concat.apply([], ser), mx = Math.max.apply(null, all) * 1.02, mn = Math.min.apply(null, all) * .98;
      var lines = gridLines(W, H, 8, 8, '#2a2a2c', 3) + ser.map(function (sr, k) {
        return '<path class="dl" pathLength="1" d="M' + sr.map(function (v, i) { return (i * W / (N - 1)).toFixed(1) + ',' + (8 + (1 - (v - mn) / (mx - mn)) * (H - 16)).toFixed(1); }).join(' L') + '" fill="none" stroke="' + RT[k][1] + '" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>';
      }).join('');
      var n = 0, lad = '<div></div>' + hub.BR.map(function (b) { return '<div class="h"><i style="background:' + b.color + '"></i>' + b.name + (b.ours ? ' · ours' : '') + '</div>'; }).join('');
      hub.BANDS.forEach(function (bd, ri) {
        lad += '<div class="b">' + bd + '</div>';
        for (var c = 0; c < 4; c++) lad += '<div class="c">' + hub.LADDER[ri * 4 + c].map(function (x) { return '<div class="s' + (hub.BR[c].ours ? ' o' : '') + '" style="--i:' + (n++) + '"><b>' + x[0] + '</b><span>$' + fmt.format(x[1]) + '</span></div>'; }).join('') + '</div>';
      });
      var MV = [['Orbis Ring 65', 'Retailer C', '−12%', 'dn', 819], ['Lumen Lumo 77', 'Retailer A', '−8%', 'dn', 1499], ['Kestrel K8 75', 'Retailer B', 'New', 'nw', 1249], ['Kestrel K6 50', 'Retailer D', 'New', 'nw', 529], ['Lumen Lumo 55', 'Retailer A', '+5%', 'up', 699]];
      $('#scrHub').innerHTML = wbar('LatAm HUB', 'Updated 05:40 · sample data') +
        '<div class="wbody">' + side('Boards', ['Today', 'Price board', 'Price trends', 'Launch radar', 'Weekly brief', 'Ask HUB'], 1) +
        '<div class="smain"><div class="shead"><h4>Price board</h4><span class="chipset"><span>Mexico</span><span>TVs</span><span>Last 30 days</span></span></div>' +
        '<div class="k4">' + kc('Price moves', 37, { d: '+9 vs last week' }) + kc('New listings', 5, { d: '+2 vs last week' }) + kc('Promotions live', 12, { d: '−3 vs last week', neg: true }) + kc('Average discount', 8.4, { suf: '%', dec: 1, d: '+1.2 pts' }) + '</div>' +
        '<div class="grid-hub"><div class="cardx"><p class="ch">Price ladder<small>Matched by tier, then price</small></p><div class="lad">' + lad + '</div></div>' +
        '<div class="col" style="grid-template-rows:auto minmax(0,1fr)"><div class="cardx"><p class="ch">This week’s moves</p>' + MV.map(function (m) { return '<div class="mv"><div><b>' + m[0] + '</b><small>' + m[1] + '</small></div><span class="c ' + m[3] + '">' + m[2] + '</span><span class="p">$' + fmt.format(m[4]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="cardx"><p class="ch">Kestrel K8 65 · four retailers<small>' + RT.map(function (x) { return '<b><i style="background:' + x[1] + '"></i>' + x[0].slice(-1) + '</b>'; }).join('') + '</small></p><svg class="fill" viewBox="0 0 600 200" preserveAspectRatio="none">' + lines + '</svg></div></div>' +
        '</div></div></div>';
    })();

    /* Marketplace */
    (function () {
      var d = mkt.data('MX'), B = mkt.BRANDS, N = d.share.length, W = 960, H = 340;
      var acc = new Array(N).fill(0), st = B.map(function (_, k) { acc = acc.map(function (v, i) { return v + d.share[i][k]; }); return acc.slice(); });
      function pt(v, i) { return [i * W / (N - 1), 4 + (1 - v) * (H - 8)]; }
      var svg = grads('hm', B.map(function (b) { return b.color; }), .92, .6);
      for (var k = B.length - 1; k >= 0; k--) svg += '<path class="da" d="' + band(st[k].map(pt), (k ? st[k - 1] : new Array(N).fill(0)).map(pt)) + '" fill="url(#hm' + k + ')"/>';
      var last = d.share[N - 1];
      $('#scrMkt').innerHTML = wbar('Marketplace Analytics', 'Updated 00:40 · sample data') +
        '<div class="wbody">' + side('Market', ['Overview', 'Brand share', 'Models', 'Price bands', 'Custom board'], 1) +
        '<div class="smain"><div class="shead"><h4>Brand share</h4><span class="sub">Mexico · last 18 months</span><span class="ps"><span class="on">MX</span><span>BR</span><span>CO</span><span>CL</span></span></div>' +
        '<div class="k4">' + kc('Units, last 30 days', d.units) + kc('Sales, USD', +(d.sales / 1e6).toFixed(1), { pre: '$', suf: 'M', dec: 1 }) + kc('Average price', d.asp, { pre: '$' }) +
        '<div class="kc"><p class="l">Leader</p><p class="v">' + B[d.lead].name + '</p><p class="d">' + Math.round(last[d.lead] * 100) + '% share</p></div></div>' +
        '<div class="grid-mkt"><div class="cardx"><p class="ch">Share of units, by brand<small>' + B.map(function (b, k) { return '<b><i style="background:' + b.color + '"></i>' + b.name + ' ' + Math.round(last[k] * 100) + '%</b>'; }).join('') + '</small></p><svg class="fill" viewBox="0 0 960 340" preserveAspectRatio="none">' + svg + '</svg></div>' +
        '<div class="cardx"><p class="ch">Top models</p><table class="tbl"><tr><th>Model</th><th class="r">Units</th><th class="r">Δ</th><th class="r">Trend</th></tr>' +
        d.models.map(function (m) { var b = B[m.b]; return '<tr><td><b>' + b.name + '</b> ' + m.m + '</td><td class="r">' + fmt.format(m.u) + '</td><td class="r ' + (m.d >= 0 ? 'up' : 'dn') + '">' + (m.d >= 0 ? '+' : '') + m.d.toFixed(1) + '%</td><td class="r">' + spark(m.s, b.color, 86, 22) + '</td></tr>'; }).join('') +
        '</table></div></div></div></div>';
    })();

    function counts(scr) {
      $$('.v[data-to]', scr).forEach(function (el) {
        var to = +el.getAttribute('data-to'), dec = +el.getAttribute('data-dec'), pre = el.getAttribute('data-pre'), suf = el.getAttribute('data-suf');
        tween(1400, function (t) { var v = to * easeOut(t); el.textContent = pre + (dec ? v.toFixed(dec) : fmt.format(Math.round(v))) + suf; });
      });
    }
    var cur = 0, timer = null, running = false, seg = $('#heroSeg'), btns = $$('button', seg), api;
    function show(i) {
      cur = i;
      screens.forEach(function (sc, j) { sc.classList.toggle('on', j === i); if (j !== i) sc.classList.remove('live'); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { screens[i].classList.add('live'); counts(screens[i]); }); });
      cap.innerHTML = CAPS[i];
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); });
      if (api) api.place();
      schedule();
    }
    function schedule() { clearTimeout(timer); if (running && !reduce) timer = setTimeout(function () { show((cur + 1) % screens.length); }, 7000); }
    api = segmented(seg, function (b) { show(+b.getAttribute('data-i')); });
    var first = true;
    function setRunning(on) {
      running = on;
      if (on && first) { first = false; show(0); } else schedule();
    }
    document.addEventListener('visibilitychange', function () { setRunning(!document.hidden && heroVisible); });
    var heroVisible = false;
    return { visible: function (v) { heroVisible = v; setRunning(v && !document.hidden); } };
  })();

  /* ---------- scroll reveal + one-time starters ---------- */
  var started = {};
  function onIn(el) {
    el.classList.add('in');
    if (el.id === 'mkt' && !started.mkt) { started.mkt = 1; mkt.start(); }
    if (el.id === 'hub' && !started.hub) { started.hub = 1; hub.start(); }
    $$('.count', el).forEach(function (c) { if (!c.dataset.done) { c.dataset.done = 1; countUp(c); } });
  }
  var targets = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(onIn);
    hero.visible(true);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { hero.visible(e.isIntersecting); });
    }, { threshold: 0.25 }).observe(device);
  }
})();
