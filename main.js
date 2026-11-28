/* jaspersong.com — interactions: nav state, source-check demo, charts, scroll reveal.
   Every figure on the page comes from the linked repositories' READMEs; chart and demo data are fictional. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- nav hairline on scroll ---------- */
  var nav = $('.gnav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 4); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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

  /* mini bars in the highlights tile */
  var mini = $('#miniBars');
  if (mini) {
    mini.innerHTML = RUNS.map(function (r, i) {
      return '<i class="' + (passes(r) ? 'pass' : '') + '" style="--v:' + r.acc + ';--i:' + i + '"></i>';
    }).join('');
  }

  /* full chart */
  (function () {
    var plot = $('#evalPlot'), axis = $('#evalAxis'), kpi = $('#evalKpi'), kpiL = $('#evalKpiL');
    if (!plot) return;
    var sel = RUNS.length - 1;
    function show(i) {
      sel = i;
      var r = RUNS[i];
      kpi.textContent = r.acc.toFixed(1) + '%';
      kpiL.innerHTML = '<b>Round ' + r.id + '</b> · ' + r.note + ' · ' + r.red + ' red-line error' + (r.red === 1 ? '' : 's');
      $$('.eval-col', plot).forEach(function (c, j) { c.classList.toggle('on', j === i); c.setAttribute('aria-pressed', String(j === i)); });
    }
    RUNS.forEach(function (r, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'eval-col' + (passes(r) ? ' pass' : '');
      b.style.setProperty('--v', r.acc);
      b.style.setProperty('--i', i);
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
    show(sel);
  })();

  /* ---------- stacked area chart (fictional, fixed seed) ---------- */
  (function () {
    var svg = $('#areaChart');
    if (!svg) return;
    var seed = 20260415;
    function rnd() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
    var N = 20, W = 960, H = 320, top = 16, bottom = 8;
    var SERIES = [
      { name: 'Anchovy', base: 5200, color: '#2997ff' },
      { name: 'Coral', base: 3600, color: '#7a5cff' },
      { name: 'Marlin', base: 2400, color: '#e14bd6' }
    ];
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var data = SERIES.map(function (s, k) {
      var out = [];
      for (var i = 0; i < N; i++) {
        var m = i % 12;
        var season = 1 + 0.22 * Math.sin((m - 2) / 12 * Math.PI * 2) + (m === 10 ? 0.35 : m === 11 ? 0.5 : 0) + (m === 5 ? 0.25 : 0);
        var trend = 1 + 0.012 * i * (k === 2 ? 2 : 1);
        out.push(s.base * season * trend * (0.92 + rnd() * 0.16));
      }
      return out;
    });
    var stacks = [], acc = new Array(N).fill(0);
    data.forEach(function (row) { acc = acc.map(function (v, i) { return v + row[i]; }); stacks.push(acc.slice()); });
    var max = Math.max.apply(null, stacks[stacks.length - 1]) * 1.08;
    function x(i) { return i * (W / (N - 1)); }
    function y(v) { return H - bottom - (v / max) * (H - top - bottom); }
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
    var defs = '<defs>' + SERIES.map(function (s, k) {
      return '<linearGradient id="ag' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.color + '" stop-opacity=".95"/><stop offset="1" stop-color="' + s.color + '" stop-opacity=".35"/></linearGradient>';
    }).join('') + '</defs>';
    var grid = [0.25, 0.5, 0.75].map(function (f) {
      var gy = (top + (H - top - bottom) * f).toFixed(1);
      return '<line x1="0" x2="' + W + '" y1="' + gy + '" y2="' + gy + '" stroke="#2c2c2e" stroke-width="1" vector-effect="non-scaling-stroke"/>';
    }).join('');
    var areas = '';
    for (var k = stacks.length - 1; k >= 0; k--) {
      var upper = stacks[k].map(function (v, i) { return [x(i), y(v)]; });
      var lower = (k === 0 ? new Array(N).fill(0) : stacks[k - 1]).map(function (v, i) { return [x(i), y(v)]; }).reverse();
      var d = 'M' + upper[0][0] + ',' + upper[0][1] + seg(upper) + ' L' + lower[0][0].toFixed(1) + ',' + lower[0][1].toFixed(1) + seg(lower) + ' Z';
      areas += '<path d="' + d + '" fill="url(#ag' + k + ')"/>';
      areas += '<path d="M' + upper[0][0] + ',' + upper[0][1] + seg(upper) + '" fill="none" stroke="' + SERIES[k].color + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    }
    svg.innerHTML = defs + grid + areas;

    var axis = document.createElement('div');
    axis.className = 'chart-x';
    axis.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < N; i += 3) {
      var s = document.createElement('span');
      s.style.left = (i / (N - 1) * 100) + '%';
      s.textContent = MONTHS[i % 12] + ' ’' + (25 + Math.floor(i / 12));
      axis.appendChild(s);
    }
    svg.parentNode.insertBefore(axis, svg.nextSibling);
    $('#areaLegend').innerHTML = SERIES.map(function (s) {
      return '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>';
    }).join('');
  })();

  /* ---------- source-check demo (fictional figures) ---------- */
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
    var ans = $('#gateAnswer'), log = $('#gateLog'), tally = $('#gateTally');
    var timer = null, step = 0, started = false;
    function build() {
      ans.innerHTML = LINES.map(function (line) {
        return '<li>' + line.map(function (p) {
          return typeof p === 'number' ? '<span class="num" data-n="' + p + '">' + NUMS[p].v + '</span>' : p;
        }).join('') + '</li>';
      }).join('');
      log.innerHTML = '';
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
    }
    function done() { tally.textContent = (NUMS.length - 1) + ' verified · 1 removed'; }
    function tick() {
      if (step > 0) mark(step - 1);
      if (step >= NUMS.length) { done(); return; }
      ans.querySelector('[data-n="' + step + '"]').className = 'num checking';
      tally.textContent = 'Checking ' + (step + 1) + ' of ' + NUMS.length + '…';
      step++;
      timer = setTimeout(tick, 650);
    }
    function play() {
      clearTimeout(timer);
      started = true; step = 0; build();
      if (reduce) { for (var i = 0; i < NUMS.length; i++) mark(i); done(); return; }
      tally.textContent = 'Checking…';
      timer = setTimeout(tick, 600);
    }
    build();
    $('#gateReplay').addEventListener('click', play);
    return { play: play, started: function () { return started; } };
  })();

  /* ---------- scroll reveal ---------- */
  var targets = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(function (t) { t.classList.add('in'); });
    gate.play();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.classList.contains('device') && !gate.started()) setTimeout(gate.play, 500);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    targets.forEach(function (t) { io.observe(t); });
  }
})();
