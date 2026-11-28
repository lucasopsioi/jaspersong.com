/* jaspersong.com — 交互：语言切换、主题、滚动显现、溯源闸演示、评测柱图
   页面数字全部取自作品集 README（salesboard 评测表、profile 简介），不另行编造。 */
(function () {
  'use strict';
  var d = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ================= 中文文案（英文原文就在 HTML 里） ================= */
  var ZH = {
    'nav.skip': '跳到作品',
    'nav.work': '作品', 'nav.method': '方法', 'nav.about': '关于', 'nav.contact': '联系',
    'hero.kicker': 'AI 产品构建者 · 拉美',
    'hero.title': '我为企业运营做 AI 产品。<br><em>在一线，不在实验室。</em>',
    'hero.sub': '拉美消费电子渠道销售品类负责人。这里每个产品都源于我团队每周的真实痛点，随后像正式产品一样上线、度量、加固。',
    'hero.cta1': '看作品',
    'gate.label': '溯源闸 · 实时演示',
    'gate.synthetic': '合成数据',
    'gate.q': '对比墨西哥平板的销量、库存与库存天数，并指出风险。',
    'gate.replay': '↻ 重播',
    'gate.cap': '答案里的每个数字都必须能追溯到本次会话中真实的工具返回值；追溯不到的一律替换成“？”——在门口拦下，而不是事后提醒。',
    'proof.1': '固定 30 题评测集上的回答准确率，每一轮都人工复核',
    'proof.2': '红线错误（编造数字）降到零，换两家厂商的模型依然为零',
    'proof.3': '旗舰产品打过标签的版本数，每一版都真实交付，不是演示',
    'proof.4': '自测用例，直接跑模拟器实际发布的同一份引擎代码',
    'work.kicker': '代表作品',
    'work.title': '每个产品，都始于一个每周的痛点。',
    'tag.flagship': '旗舰', 'tag.multiagent': '多智能体',
    'sb.lede': '覆盖 15 个渠道销售看板的 AI 分析师——由真正管过渠道的人来做。',
    'sb.f1': '个领域专家 Agent，各自带锁定的指标口径卡和只读数据工具白名单',
    'sb.f2': '个看板共用一个引擎：PSI、库存、财经对预算、价格、路标与上市',
    'sb.f3': '种运行方式——云端 API 或完全本机的开源模型，敏感数据可以不出电脑',
    'sb.link': '阅读案例',
    'sb.shot': 'Salesboard · PSI 分析 · 合成数据',
    'sb.alt': 'Salesboard PSI 分析看板：按产品系列堆叠的月度销量，左侧为区间统计。合成演示数据。',
    'pipe.title': '可信架构——正确性写进代码，而不是写进提示词',
    'pipe.1h': '口径治理', 'pipe.1p': '公式与汇总红线锁进每个 Agent 的口径卡。库存快照永远不跨期相加。',
    'pipe.2h': '算术交给工具', 'pipe.2p': '求和、占比、合计都由数据工具计算，从不让模型算。',
    'pipe.3h': '入参校验', 'pipe.3p': '筛选值对照实时维度字典校验；填错了返回可读的错误，模型能自行改正。',
    'pipe.4h': '溯源闸', 'pipe.4p': '每个数字都追溯到真实的工具返回值，追溯不到的变成“？”。',
    'pi.title': '拉美价格情报',
    'pi.body': '常驻的多智能体流水线：六国公开零售挂牌 → 带审计的 LLM 清洗 → 词典约束的跨渠道匹配 → 价格看板与每日 Telegram 简报。',
    'pi.meta': '22 个品牌 · 约 30 个渠道 · 6 个国家 · 每日无人值守',
    'pi.alt': '价格看板：单一国家各品牌价格带，以及六国折扣力度热力图。品牌均为虚构。',
    'psi.title': 'PSI 推演器',
    'psi.body': '单文件的进销存推演工具，内置补货与取整规则。在下采购单之前，先看清断货或压货会落在哪里。',
    'psi.meta': '90 个标签版本 · 695 个自测 · 免安装',
    'pptx.body': '把 PPT 转成带位置信息的结构化文本，让大模型照原版式复刻，而不是凭空编一个。',
    'pptx.meta': '单个 HTML 文件 · 数据不出本机',
    'doc.body': '同样的思路用于 PDF 和 Outlook 邮件：页面与正文连同位置、格式信息一起序列化。',
    'doc.meta': 'PDF · PPTX · MHT · 261 条断言',
    'method.kicker': '工作方法',
    'method.title': '用数据度量，不凭感觉。',
    'eval.head': 'Salesboard · 同一套 30 题 · 人工复核评分',
    'eval.pass': '达到上线线', 'eval.fail': '未达上线线',
    'eval.bar': '上线线 · 80%，零红线',
    'eval.cap': '各轮评测的回答准确率。下方一行是红线错误数——含编造数字的回答。点任意柱子查看该轮做了什么改动。',
    'pr.1h': '先评测，再谈感觉',
    'pr.1p': '评测集按严重度分级：编造数字是红线；诚实地说“数据里没有”不算。完全相同的两次运行，护栏表现能差 40 个百分点——所以单次评测证明不了任何事。',
    'pr.2h': '靠机制，不靠提示词',
    'pr.2p': '需要确定性的地方，提示词会遇到天花板。真正站得住的修复都是机制：入参校验、工具侧计算、答案里每个数字过闸。',
    'pr.3h': '可信本身就是产品功能',
    'pr.3p': '双运行时——云端或完全本机——因为我服务的用户不会把敏感数据贴进云端模型。没人敢用的 AI 工具，准确率按定义就是零。',
    'suites.head': '从第 150 版起，分析结论交给确定性计算层。代码判分的三套题：',
    'suites.1': '复杂分析', 'suites.2': '复合问题', 'suites.3': '策略与展望',
    'about.kicker': '关于',
    'about.quote': '“我在拉美做了多年渠道销售品类负责人，天天跑这套流程。这个产品，就是我把自己自动化掉的方式。”',
    'about.p1': '我的本职是拉美十几个国家的消费电子渠道销售：价格审批、需求与库存计划、销量分析。这一行的规则是口口相传的——库存天数有三种算法，比率绝不能直接平均，有些渠道缺一周意味着“未报量”而不是零——所以通用 BI 工具总会自信地给出错误的数字。',
    'about.p2': '于是我自己动手做工具，用自己的时间和设备，并按产品来运营：有版本、有测试、有评测，每周都被它服务的人真实使用。',
    'about.focus': '方向',
    'about.focusv': '多智能体分析师 · 评测体系 · 数据流水线 · 一线可用的桌面工具',
    'about.stack': '技术栈',
    'about.base': '所在地',
    'about.basev': '拉丁美洲',
    'contact.title': '运营值得更好的工具。<em>聊聊吧。</em>',
    'contact.email': '邮箱',
    'foot.note': '所有项目均为个人作品，使用个人时间与设备完成，不含任何雇主代码或数据。演示数据均为虚构，可由固定随机种子复现。仅供学习与演示。'
  };

  /* ================= 语言切换 ================= */
  var EN = {}, ENALT = {};
  $$('[data-i18n]').forEach(function (el) { EN[el.getAttribute('data-i18n')] = el.innerHTML; });
  $$('[data-i18n-alt]').forEach(function (el) { ENALT[el.getAttribute('data-i18n-alt')] = el.getAttribute('alt'); });
  var lang = d.getAttribute('data-lang') === 'zh' ? 'zh' : 'en';

  function applyLang(l, persist) {
    lang = l;
    d.setAttribute('data-lang', l);
    d.setAttribute('lang', l === 'zh' ? 'zh-CN' : 'en');
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var v = l === 'zh' ? ZH[k] : EN[k];
      if (v != null) el.innerHTML = v;
    });
    $$('[data-i18n-alt]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-alt');
      var v = l === 'zh' ? ZH[k] : ENALT[k];
      if (v != null) el.setAttribute('alt', v);
    });
    $$('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l)); });
    document.title = l === 'zh' ? 'Jasper Song — 面向企业运营的 AI 产品' : 'Jasper Song — AI products for enterprise operations';
    if (persist) store('js-lang', l);
    gate.render(true);
    evalChart.render();
  }
  $$('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-set-lang'), true); });
  });

  /* ================= 主题 ================= */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() {
    var t = d.getAttribute('data-theme');
    return t ? t === 'dark' : !!(mq && mq.matches);
  }
  $('#themeBtn').addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    d.setAttribute('data-theme', next);
    store('js-theme', next);
  });

  /* ================= 顶栏描边 ================= */
  var topbar = $('.topbar');
  function onScroll() { topbar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ================= 溯源闸演示 =================
     数字取自 Salesboard README 截图里的合成数据回答；最后一行是故意编造的数，用来演示被拦截。 */
  var GATE = {
    en: [
      ['YTD sell-out ', 0, ' units, ', 1, ' year on year'],
      ['Channel inventory ', 2, ' units · channel days-of-stock ', 3],
      ['Tarpon stock ', 4, ' exceeds its YTD sell-out of ', 5, ' → over-stock risk'],
      ['Projected Q4 sell-out ', 6, ' units']
    ],
    zh: [
      ['年初至今销量 ', 0, ' 台，同比 ', 1],
      ['渠道库存 ', 2, ' 台 · 渠道库存天数 ', 3],
      ['Tarpon 库存 ', 4, ' 台，高于其年初至今销量 ', 5, ' 台 → 压货风险'],
      ['四季度预计销量 ', 6, ' 台']
    ]
  };
  var NUMS = [
    { v: '16,598', call: 'sellout(MX, tablet, ytd)', ret: '16598' },
    { v: '+53.1%', call: 'yoy(MX, tablet, ytd)', ret: '0.531 ×100' },
    { v: '4,379', call: 'inventory(MX, tablet, channel)', ret: '4379' },
    { v: '51', vzh: '51 天', ven: '51 days', call: 'dos(MX, tablet, channel)', ret: '51' },
    { v: '793', call: 'inventory(MX, Tarpon)', ret: '793' },
    { v: '563', call: 'sellout(MX, Tarpon, ytd)', ret: '563' },
    { v: '21,400', call: null }
  ];
  var gate = (function () {
    var ans = $('#gateAnswer'), log = $('#gateLog'), tally = $('#gateTally');
    var timer = null, step = 0, done = false, started = false;

    function label(n) { return lang === 'zh' ? (n.vzh || n.v) : (n.ven || n.v); }
    function txt(en, zh) { return lang === 'zh' ? zh : en; }

    function build() {
      ans.innerHTML = GATE[lang].map(function (line) {
        return '<li>' + line.map(function (p) {
          return typeof p === 'number' ? '<b class="num" data-n="' + p + '">' + label(NUMS[p]) + '</b>' : p;
        }).join('') + '</li>';
      }).join('');
    }
    function logLine(html, cls) {
      var div = document.createElement('div');
      if (cls) div.className = cls;
      div.innerHTML = html;
      log.appendChild(div);
    }
    function setTally(ok, bad, finished) {
      tally.textContent = finished
        ? txt(ok + ' traced · ' + bad + ' blocked', ok + ' 个已溯源 · ' + bad + ' 个已拦截')
        : txt('checking ' + (ok + bad + 1) + ' / ' + NUMS.length + '…', '核对中 ' + (ok + bad + 1) + ' / ' + NUMS.length + '…');
    }
    function mark(i) {
      var el = ans.querySelector('[data-n="' + i + '"]'), n = NUMS[i];
      if (!el) return;
      if (n.call) {
        el.className = 'num pass';
        el.title = 'q' + (i + 1) + ' · ' + n.call;
        logLine('<span class="dim">q' + (i + 1) + '</span> ' + n.call + ' <span class="dim">→</span> ' + n.ret + ' <span class="ok">✓</span>');
      } else {
        el.className = 'num blocked';
        el.innerHTML = '<s>' + label(n) + '</s>?';
        el.title = txt('No tool return matches — replaced with “?”', '没有对应的工具返回值——已替换为“？”');
        logLine('<span class="bad">✕ ' + n.v + txt(' — no matching tool return → replaced with “?”', ' — 找不到对应的工具返回值 → 替换为“？”') + '</span>', 'bad');
      }
    }
    function finish() {
      for (var i = 0; i < NUMS.length; i++) mark(i);
      setTally(NUMS.length - 1, 1, true);
      done = true;
    }
    function tick() {
      var prev = ans.querySelector('.num.checking');
      if (prev) mark(+prev.getAttribute('data-n'));
      if (step >= NUMS.length) { setTally(NUMS.length - 1, 1, true); done = true; return; }
      var el = ans.querySelector('[data-n="' + step + '"]');
      el.className = 'num checking';
      setTally(step, 0, false);
      step++;
      timer = setTimeout(tick, step === NUMS.length ? 900 : 620);
    }
    function play() {
      clearTimeout(timer);
      step = 0; done = false; started = true;
      build(); log.innerHTML = '';
      logLine(txt('<span class="dim">$ gate --session s-0427 --verify answer</span>', '<span class="dim">$ gate --session s-0427 --verify answer</span>'));
      if (reduce) { finish(); return; }
      timer = setTimeout(tick, 500);
    }
    function render(langChanged) {
      // 切换语言：已播完就直接给终态；播放中就从头重播
      clearTimeout(timer);
      if (!started) { build(); log.innerHTML = ''; tally.textContent = '—'; return; }
      if (done || reduce) {
        build(); log.innerHTML = '';
        logLine('<span class="dim">$ gate --session s-0427 --verify answer</span>');
        finish();
      } else if (langChanged) { play(); }
    }
    $('#gateReplay').addEventListener('click', play);
    return { play: play, render: render, get started() { return started; } };
  })();

  /* ================= 评测柱图（Salesboard README 原表） ================= */
  var RUNS = [
    { id: 'Base', acc: 15.0, red: 11, en: 'Local 30B model on CPU', zh: '本地 30B 模型（CPU）' },
    { id: 'A', acc: 33.3, red: 6, en: 'Cloud model, same program', zh: '换云端模型，程序不变' },
    { id: 'B', acc: 33.3, red: 8, en: '+ period / parameter discipline', zh: '+ 期间 / 参数约束' },
    { id: 'C', acc: 36.7, red: 8, en: '+ dimension validation', zh: '+ 维度校验' },
    { id: 'D', acc: 41.7, red: 6, en: '+ provenance gate — the invented-number class is eliminated', zh: '+ 溯源闸——“编造数字”这一类错误被消除' },
    { id: 'E', acc: 80.0, red: 0, en: 'Orchestration refinements + provider model refresh — first pass over the bar', zh: '编排优化 + 模型更新——首次越过上线线' },
    { id: 'F', acc: 88.3, red: 0, en: 'Cross-vendor model switch, same harness — guardrails hold', zh: '换另一家厂商的模型，评测不变——护栏依然有效' },
    { id: 'G', acc: 95.0, red: 0, en: '+ finance-agent caliber fixes — best fully human-reviewed run', zh: '+ 财经 Agent 口径修正——人工复核下的最好成绩' }
  ];
  var evalChart = (function () {
    var plot = $('#evalPlot'), redRow = $('#evalRed'), out = $('#evalReadout'), fig = $('.eval');
    var sel = RUNS.length - 1;
    function passes(r) { return r.acc >= 80 && r.red === 0; }
    function readout() {
      var r = RUNS[sel];
      out.innerHTML = lang === 'zh'
        ? '<b>第 ' + r.id + ' 轮</b> · ' + r.zh + '：准确率 <b>' + r.acc.toFixed(1) + '%</b>，红线错误 <b>' + r.red + '</b>'
        : '<b>Run ' + r.id + '</b> · ' + r.en + ': <b>' + r.acc.toFixed(1) + '%</b> accuracy, <b>' + r.red + '</b> red-line error' + (r.red === 1 ? '' : 's');
    }
    function select(i) {
      sel = i;
      $$('.eval-col', plot).forEach(function (c, j) { c.classList.toggle('on', j === i); c.setAttribute('aria-pressed', String(j === i)); });
      readout();
    }
    function render() {
      $$('.eval-col', plot).forEach(function (c) { c.remove(); });
      RUNS.forEach(function (r, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'eval-col' + (passes(r) ? ' pass' : '') + (i === sel ? ' on' : '');
        b.style.setProperty('--v', r.acc);
        b.style.setProperty('--i', i);
        b.setAttribute('aria-pressed', String(i === sel));
        b.setAttribute('aria-label', (lang === 'zh' ? '第 ' + r.id + ' 轮：' : 'Run ' + r.id + ': ') + r.acc.toFixed(1) + '%');
        b.innerHTML = '<span class="eval-val">' + (r.acc % 1 ? r.acc.toFixed(1) : r.acc.toFixed(0)) + '</span><span class="eval-fill"></span>';
        b.addEventListener('click', function () { select(i); });
        b.addEventListener('mouseenter', function () { select(i); });
        plot.appendChild(b);
      });
      redRow.innerHTML = RUNS.map(function (r) {
        return '<div><div class="run">' + r.id + '</div><div class="red"><span class="' + (r.red ? '' : 'z') + '">' + r.red + '</span></div></div>';
      }).join('') + '<div class="lbl">' + (lang === 'zh' ? '↑ 每轮红线错误数' : '↑ red-line errors per run') + '</div>';
      readout();
    }
    render();
    return { render: render, el: fig };
  })();

  /* ================= 滚动显现 + 演示触发 ================= */
  if (lang === 'zh') applyLang('zh', false); else { gate.render(false); }

  var targets = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    targets.forEach(function (t) { t.classList.add('in'); });
    evalChart.el.classList.add('in');
    gate.play();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.classList.contains('gate') && !gate.started) gate.play();
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (t) { io.observe(t); });
  }
})();
