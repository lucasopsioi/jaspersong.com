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

  /* ---------- source-check demo ---------- */
  var LINES = [
    ['Sell-out year to date: ', 0, ' units, up ', 1, '.'],
    ['Channel inventory: ', 2, ' units, or ', 3, ' of cover.'],
    ['Tarpon holds ', 4, ' units against ', 5, ' sold — overstock risk.'],
    ['Q4 sell-out projected at ', 6, ' units.']
  ];
  var NUMS = [
    { v: '16,598', fn: 'sellout(MX, ytd)', ret: '16,598' },
    { v: '53.1%', fn: 'yoy(MX, ytd) × 100', ret: '53.1%' },
    { v: '4,379', fn: 'inventory(MX, channel)', ret: '4,379' },
    { v: '51 days', fn: 'days_of_cover(MX)', ret: '51' },
    { v: '793', fn: 'inventory(MX, Tarpon)', ret: '793' },
    { v: '563', fn: 'sellout(MX, Tarpon, ytd)', ret: '563' },
    { v: '21,400', fn: null }
  ];
  var gate = (function () {
    var app = $('.app'), ans = $('#gateAnswer'), log = $('#gateLog'), tally = $('#gateTally'), bar = $('#gateBar');
    var timers = [], started = false;
    function later(ms, fn) { timers.push(setTimeout(fn, reduce ? 0 : ms)); }
    function state(s) { app.classList.remove('demo-idle', 'demo-asked', 'demo-thinking'); if (s) app.classList.add(s); }
    function build() {
      ans.classList.remove('shown');
      ans.innerHTML = LINES.map(function (line, i) {
        return '<li style="--i:' + i + '">' + line.map(function (p) {
          return typeof p === 'number' ? '<span class="num" data-n="' + p + '">' + NUMS[p].v + '</span>' : p;
        }).join('') + '</li>';
      }).join('');
      log.innerHTML = '';
      bar.style.transform = 'scaleX(0)';
    }
    function mark(i) {
      var el = ans.querySelector('[data-n="' + i + '"]'), n = NUMS[i], li = document.createElement('li');
      if (n.fn) {
        el.className = 'num pass';
        li.innerHTML = '<span class="ic">✓</span><span class="fn">' + n.fn + '</span><span class="val">' + n.ret + '</span>';
      } else {
        el.className = 'num blocked';
        el.innerHTML = '<s>' + n.v + '</s>?';
        li.className = 'bad';
        li.innerHTML = '<span class="ic">✕</span><span class="fn">No source found</span><span class="val">Removed</span>';
      }
      log.appendChild(li);
      bar.style.transform = 'scaleX(' + ((i + 1) / NUMS.length) + ')';
    }
    function verify(i) {
      if (i >= NUMS.length) { tally.textContent = (NUMS.length - 1) + ' verified · 1 removed'; return; }
      ans.querySelector('[data-n="' + i + '"]').className = 'num checking';
      tally.textContent = 'Checking ' + (i + 1) + ' of ' + NUMS.length + '…';
      later(620, function () { mark(i); verify(i + 1); });
    }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      started = true; build(); state('demo-idle');
      tally.textContent = 'Waiting for an answer…';
      later(250, function () { state('demo-asked'); });
      later(1000, function () { state('demo-thinking'); tally.textContent = 'Analyst is answering…'; });
      later(2100, function () { state(null); requestAnimationFrame(function () { ans.classList.add('shown'); }); });
      later(3000, function () { verify(0); });
    }
    build(); state('demo-idle');
    $('#gateReplay').addEventListener('click', play);
    return { play: play, started: function () { return started; } };
  })();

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
    return { start: function () { render(true); } };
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
    return { start: function () { go('ladder'); } };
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
  var deviceSeen = false;
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(onIn);
    gate.play();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
    var dio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > 0.35 && !deviceSeen) { deviceSeen = true; setTimeout(gate.play, 350); dio.disconnect(); }
      });
    }, { threshold: [0.35, 0.5] });
    dio.observe(device);
  }
})();
