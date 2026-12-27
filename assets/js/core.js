/* 《404 号房间不存在》公共脚本：状态、加密校验、档案袋侧栏。密码只存 SHA-256，明文不入库。 */
(function () {
  'use strict';
  var ORIG_SRC = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  var HASHES = {"oa":"3b0c3e120088a9a090bb0c56148bcb66e65470ae6b9449725d10f708ba73277d","zip":"02374ff4a374b3d447ed63813d6422009c5b21b9d5f52b3420bc02606c310d1e","cctv":"bcddf07cbefb6d79e144759392edeb28519a4fc2acb48bcaa8b35f721e4e955d","ch04":"75992a5ac67ff644d3063976c2effd10bdd93fcc109798e3d5c1acf2e530d01a","override":"b5101e9edc56bdf6e018ea268528f0dfc50f703931ef9e0383637c0804aa78ad","private":"c959a96ae496c82d23e88b7b8ac36f6d08c20af1b30c766577781f4f0fd012f4","card":"1196493c7c92693ee82379316d71e84b35db22cb862ae640cdc1755f9144f9c8","tut28":"59e19706d51d39f66711c2653cd7eb1291c94d9b55eb14bda74ce4dc636d015a","law44":"71ee45a3c0db9a9865f7313dd3372cf60dca6479d46261f3542eb9346e4a04d6","chen28":"59e19706d51d39f66711c2653cd7eb1291c94d9b55eb14bda74ce4dc636d015a"};
  var KEY = 'guiqi404_state_v1';

  // 站点根目录：core.js 位于 <root>/assets/js/core.js
  var scripts = document.getElementsByTagName('script');
  var ROOT = '';
  for (var i = 0; i < scripts.length; i++) {
    var s = scripts[i].getAttribute('src') || '';
    var k = s.indexOf('assets/js/core.js');
    if (k >= 0) { ROOT = s.slice(0, k); break; }
  }

  var EVIDENCE = [
    { id: 'e1', name: '① 维保测试单 WX-20141003-07（v1 原件）', desc: '门禁联动、四层新风消防停机两项测试未通过；郑世昌批示“节后换，先顶住”。' },
    { id: 'e2', name: '② 门禁原始日志 access_20141003.csv', desc: 'C404 在 23:41:07 进 404；03:41:20 内侧把手开门 6 秒；03:53:10 再开 4 秒；03:53:14 关上。' },
    { id: 'e3', name: '③ CH04 走廊尽头监控关键帧 ×4', desc: '03:48:12 / 03:52:40 / 03:53:10 / 04:04:19 —— 消防员被指去了 403。' },
    { id: 'e4', name: '④ 话务详单：分机 404 → 前台 0（01:24）', desc: '2014-10-04 03:43:40 主叫，通话 84 秒，前台 0414 接听。' },
    { id: 'e5', name: '⑤ 磁带 TAPE-B：01:24 求救电话录音', desc: '“是 404，不是 403……把布草架挪开就是 404。”' },
    { id: 'e6', name: '⑥ 住宿登记副卡（宋遥 · 404）', desc: '正面：404 / 403B / 宋遥 / 2014-09-29 / C404。背面蓝字：“先画门，再画墙。”“名字要写对。”' }
  ];

  var DEFAULT_STATE = function () {
    return { v: 1, name: '', flags: {}, evidence: [], notes: [], hints: {}, ending: '', seen: {} };
  };
  var S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = DEFAULT_STATE();
  if (!S.flags) S.flags = {};
  if (!S.evidence) S.evidence = [];
  if (!S.notes) S.notes = [];
  if (!S.hints) S.hints = {};
  if (!S.seen) S.seen = {};

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function has(f) { return !!S.flags[f]; }
  function setFlag(f, v) {
    if (v === undefined) v = true;
    if (S.flags[f] === v) return false;
    S.flags[f] = v; save(); return true;
  }
  function addEvidence(id) {
    if (S.evidence.indexOf(id) < 0) {
      S.evidence.push(id); save(); toast('📁 已收入证据：' + (byId(id) ? byId(id).name : id)); refreshHelper(); return true;
    }
    return false;
  }
  function byId(id) { for (var i = 0; i < EVIDENCE.length; i++) if (EVIDENCE[i].id === id) return EVIDENCE[i]; return null; }
  function addNote(t) {
    if (!t) return;
    for (var i = 0; i < S.notes.length; i++) if (S.notes[i] === t) return;
    S.notes.push(t); save(); refreshHelper();
  }
  function hasEvidence(id) { return S.evidence.indexOf(id) >= 0; }

  // ---------- 密码 ----------
  function norm(v) {
    return String(v == null ? '' : v).trim().toLowerCase()
      .replace(/[\s，。、,.!！?？;；:：'"“”‘’()（）\-_]/g, '');
  }
  function sha256hex(str) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    // 非安全上下文极简兜底（不应发生）
    return Promise.reject(new Error('当前页面不是安全上下文，无法校验密码，请通过 http(s) 访问。'));
  }
  function checkPwd(input, key) {
    return sha256hex(norm(input)).then(function (h) { return h === HASHES[key]; }).catch(function () { return false; });
  }

  // ---------- AES-GCM 解密（密文由构建脚本用 PBKDF2-SHA256 100000 轮派生） ----------
  function b64ToBuf(b64) {
    var bin = atob(b64), len = bin.length, u = new Uint8Array(len);
    for (var i = 0; i < len; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function decrypt(enc, password) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('当前环境不支持加密解密，请使用 http(s) 访问。'));
    var salt = b64ToBuf(enc.s), iv = b64ToBuf(enc.i), ct = b64ToBuf(enc.c);
    return crypto.subtle.importKey('raw', new TextEncoder().encode(norm(password)), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, ct); })
      .then(function (buf) { return new TextDecoder().decode(buf); });
  }

  // ---------- 小提示条 ----------
  var toastTimer = null;
  function toast(t) {
    var el = document.getElementById('gj-toast');
    if (!el) { el = document.createElement('div'); el.id = 'gj-toast'; el.className = 'gj-toast'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  // ---------- 档案袋侧栏 ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var helperBuilt = false, curTab = 'ev';

  function buildHelper() {
    if (helperBuilt) return;
    helperBuilt = true;
    var fab = document.createElement('button');
    fab.id = 'gj-fab'; fab.type = 'button'; fab.innerHTML = '🧷 档案袋<span class="n" id="gj-n"></span>';
    document.body.appendChild(fab);
    var d = document.createElement('aside');
    d.id = 'gj-drawer';
    d.innerHTML =
      '<div class="gj-dhead"><b>档案袋</b><button type="button" id="gj-close" aria-label="关闭">×</button></div>' +
      '<div style="background:#f3eee1;border-bottom:1px solid #ddd5c3;padding:5px 12px;font-size:12px;color:#5c5342;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
      '<span>工单 LW-2026-0404</span><a href="' + ROOT + 'desk/" style="color:#1c3f73;font-weight:700;text-decoration:none">⌂ 回档案员工作台</a></div>' +
      '<div class="gj-tabs">' +
      '<button type="button" data-tab="ev" class="on">证据</button>' +
      '<button type="button" data-tab="notes">线索</button>' +
      '<button type="button" data-tab="hint">提示</button>' +
      '<button type="button" data-tab="prog">进度</button>' +
      '<button type="button" data-tab="util">工具</button>' +
      '</div>' +
      '<div class="gj-dbody">' +
      '<div class="gj-pane on" id="gj-pane-ev"></div>' +
      '<div class="gj-pane" id="gj-pane-notes"></div>' +
      '<div class="gj-pane" id="gj-pane-hint"></div>' +
      '<div class="gj-pane" id="gj-pane-prog"></div>' +
      '<div class="gj-pane" id="gj-pane-util">' +
      '<div class="gj-tiny">档案员：<b id="gj-username">未署名</b></div>' +
      '<div class="gj-srcbox-ext" style="margin-top:8px;border:1px solid #cdd9e8;background:#f3f7fd;padding:8px 10px;border-radius:4px">' +
      '<div style="font-size:12px;font-weight:700;color:#1c3f73">🌐 外部查证工具箱（真实网站 · 新窗口打开）</div>' +
      '<div style="font-size:12px;line-height:1.9;margin-top:4px">' +
      '<a href="https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202307/t20230726_3207767.html" target="_blank" rel="noopener noreferrer">《消防法》全文 · 首都之窗 ↗</a><br>' +
      '<a href="http://www.chenggu.gov.cn/cgxzf/cgztzl/rdzl/cgxf/202504/8c480b559647419ab0ce180602a878a7.shtml" target="_blank" rel="noopener noreferrer">宾馆饭店消防安全指南 · 城固县政府 ↗</a></div>' +
      '<details style="margin-top:6px;font-size:11.5px;color:#4b4233;background:#fff;padding:5px 7px;border-radius:3px;border:1px dashed #c9bfa6"><summary style="cursor:pointer;color:#6b5428;font-weight:700">离线法条摘录（网页打不开时点这里）</summary>' +
      '<p style="margin:5px 0"><b>第 28 条</b>：不得占用、堵塞、封闭疏散通道、安全出口、消防车通道；人员密集场所门窗不得设置影响逃生和灭火救援的障碍物。</p>' +
      '<p style="margin:5px 0"><b>第 44 条</b>：任何人发现火灾都应当立即报警；人员密集场所发生火灾，现场工作人员应当立即组织、引导在场人员疏散。</p></details></div><hr class="gj-sep">' +
      '<div class="gj-tiny">手机不方便改地址栏时，可在这里输入站内路径直达（相对仓库根目录，例如 <span class="mono">oa/login</span>）：</div>' +
      '<div class="gj-go"><input id="gj-go-input" placeholder="hotel/" autocomplete="off"><button type="button" class="gj-btn" id="gj-go-btn">前往</button></div>' +
      '<div class="gj-tiny" id="gj-path-preview"></div><hr class="gj-sep">' +
      '<button type="button" class="gj-btn ghost" id="gj-src-btn">查看本页网页源码（Ctrl+U）</button>' +
      '<div id="gj-src-box" class="hide" style="margin-top:8px"></div><hr class="gj-sep">' +
      '<button type="button" class="gj-btn ghost" id="gj-export-btn">导出存档码</button>' +
      '<button type="button" class="gj-btn ghost" id="gj-import-btn">导入存档码</button>' +
      '<button type="button" class="gj-btn danger" id="gj-reset-btn">清空存档重来</button>' +
      '<div class="gj-tiny" id="gj-save-box" style="margin-top:8px;word-break:break-all"></div>' +
      '<hr class="gj-sep"><div class="gj-tiny">进度自动保存在本浏览器。换设备请用“导出存档码”。</div>' +
      '</div></div>';
    document.body.appendChild(d);
    fab.addEventListener('click', function () { d.classList.toggle('open'); refreshHelper(); });
    document.getElementById('gj-close').addEventListener('click', function () { d.classList.remove('open'); });
    var tabs = d.querySelectorAll('.gj-tabs button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        curTab = this.getAttribute('data-tab');
        for (var j = 0; j < tabs.length; j++) tabs[j].classList.toggle('on', tabs[j] === this);
        var panes = d.querySelectorAll('.gj-pane');
        for (var k = 0; k < panes.length; k++) panes[k].classList.toggle('on', panes[k].id === 'gj-pane-' + curTab);
        refreshHelper();
      });
    }
    document.getElementById('gj-go-input').addEventListener('input', function () {
      var v = this.value.trim().replace(/^\.?\//, '').replace(/\/index\.html?$/i, '/').replace(/\.html?$/i, '/');
      document.getElementById('gj-path-preview').textContent = v ? '将前往：' + ROOT + v : '';
    });
    document.getElementById('gj-go-btn').addEventListener('click', function () {
      var v = document.getElementById('gj-go-input').value.trim();
      if (!v) return;
      v = v.replace(/\/index\.html?$/i, '/').replace(/\.html?$/i, '/');
      if (!/\.[a-z0-9]{2,4}$/i.test(v) && !v.endsWith('/')) v += '/';
      var base = location.href.split('#')[0];
      var rootAbs = new URL(ROOT || './', base).href;
      location.href = new URL(v.replace(/^\/+/, ''), rootAbs).href;
    });
    document.getElementById('gj-src-btn').addEventListener('click', function () {
      var box = document.getElementById('gj-src-box');
      if (box.classList.contains('hide')) {
        box.innerHTML = '<pre class="gj-src">' + esc(ORIG_SRC) + '</pre>'; box.classList.remove('hide');
      } else { box.classList.add('hide'); }
    });
    document.getElementById('gj-export-btn').addEventListener('click', function () {
      var code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      document.getElementById('gj-save-box').textContent = code;
      try { if (navigator.clipboard) navigator.clipboard.writeText(code); toast('存档码已生成并尝试复制'); } catch (e) { }
    });
    document.getElementById('gj-import-btn').addEventListener('click', function () {
      var box = document.getElementById('gj-save-box');
      if (box.dataset.mode !== 'import') {
        box.dataset.mode = 'import';
        box.innerHTML = '<input id="gj-import-input" placeholder="粘贴存档码后按回车" style="width:100%;padding:5px;border:1px solid #c9bda6;border-radius:3px">';
        document.getElementById('gj-import-input').focus();
        document.getElementById('gj-import-input').addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            try {
              var obj = JSON.parse(decodeURIComponent(escape(atob(this.value.trim()))));
              if (!obj || obj.v !== 1) throw new Error('bad');
              S = obj; if (!S.flags) S.flags = {}; if (!S.evidence) S.evidence = []; if (!S.notes) S.notes = []; if (!S.hints) S.hints = {}; if (!S.seen) S.seen = {};
              save(); toast('存档已导入，正在刷新…'); setTimeout(function () { location.reload(); }, 600);
            } catch (e) { toast('存档码无效'); }
          }
        });
      }
    });
    document.getElementById('gj-reset-btn').addEventListener('click', function () {
      if (confirm('确定清空全部进度，从序幕重新开始吗？')) {
        S = DEFAULT_STATE(); save(); location.href = ROOT;
      }
    });
  }

  function hintKey() { return (window.GJ_PAGE && window.GJ_PAGE.id) || (document.body && document.body.dataset.page) || location.pathname; }

  function refreshHelper() {
    if (!helperBuilt) return;
    var n = document.getElementById('gj-n');
    var cnt = 0;
    for (var i = 0; i < S.evidence.length; i++) cnt++;
    n.textContent = cnt ? cnt + '/6' : '';
    document.getElementById('gj-username').textContent = S.name || '未署名';

    // 证据
    var ev = '';
    for (var j = 0; j < EVIDENCE.length; j++) {
      var e = EVIDENCE[j], got = hasEvidence(e.id);
      ev += '<div class="gj-ev ' + (got ? '' : 'miss') + '">' + (got ? '<span class="ok">已归档</span>' : '<span class="ok" style="color:#aaa">未取得</span>') +
        '<b>' + esc(e.name) + '</b><small>' + (got ? esc(e.desc) : '还没有拿到这件原始件。') + '</small></div>';
    }
    ev += '<div class="gj-tiny">证据用于终章「锁定只读归档」，也是质询旧聊天时唯一的底牌。</div>';
    document.getElementById('gj-pane-ev').innerHTML = ev;

    // 线索
    var nt = '';
    for (var k = S.notes.length - 1; k >= 0; k--) nt += '<div class="gj-note">' + esc(S.notes[k]) + '</div>';
    document.getElementById('gj-pane-notes').innerHTML = nt || '<div class="gj-tiny">还没有线索。读到可疑的地方时，会自动记在这里。</div>';

    // 提示
    var hints = (window.GJ_PAGE && window.GJ_PAGE.hints) || [];
    var pk = hintKey(), lv = S.hints[pk] || 0, hh = '';
    if (!hints.length) hh = '<div class="gj-tiny">这一页没有提示。随便点点，或回上一页看看。</div>';
    else {
      for (var h = 0; h < hints.length; h++) {
        if (h < lv) hh += '<div class="gj-hint-lv"><div class="lv">提示 ' + (h + 1) + '</div>' + esc(hints[h]) + '</div>';
        else if (h === lv) hh += '<div class="gj-hint-lv"><div class="lv">提示 ' + (h + 1) + '（点击揭示）</div><button type="button" class="gj-btn" id="gj-hint-show">显示提示 ' + (h + 1) + '</button></div>';
        else hh += '<div class="gj-hint-lv locked"><div class="lv">提示 ' + (h + 1) + '</div>先看完上一条。</div>';
      }
    }
    document.getElementById('gj-pane-hint').innerHTML = hh;
    var hb = document.getElementById('gj-hint-show');
    if (hb) hb.addEventListener('click', function () { S.hints[pk] = Math.min(hints.length, lv + 1); save(); refreshHelper(); });

    // 进度
    var f = S.flags || {};
    function row(label, done, extra) {
      return '<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px dashed #e8e2d3;font-size:12px"><span>' + esc(label) + '</span><span style="color:' + (done ? '#1b7a3e' : '#999') + ';font-weight:700;white-space:nowrap">' + (done ? '✓ 已完成' : (extra || '未完成')) + '</span></div>';
    }
    var stage = !S.name ? '尚未在签到台署名' : (!f.tutorialDone && !f.tutorialSkipped ? '新手引导阶段（可做测试单或跳过）' : (S.ending ? '已达成结局：' + (S.ending === 'found' ? '《这次有人开门》' : S.ending === 'notfound' ? '《确认无异常》' : '《换房入住》') : '正式归档进行中'));
    var pr = '<div class="gj-tiny" style="margin-bottom:8px">当前阶段：' + esc(stage) + '<br>署名档案员：<b>' + esc(S.name || '未署名') + '</b> · 证据 <b>' + S.evidence.length + ' / 6</b></div>';
    pr += '<div style="font-weight:700;margin:8px 0 4px;color:#1c3f73">正式工单进度</div>' +
      row('核心证据收集（6 件自由收集）', S.evidence.length >= 6, S.evidence.length + '/6 件') +
      row('质询林国栋前三张证据牌', !!(f.chat1 && f.chat2 && f.chat3), [f.chat1, f.chat2, f.chat3].filter(Boolean).length + '/3') +
      row('分支①：法条质询《未寄出的离职信》', !!f.law44Done) +
      row('分支②：老陈 03:47 报警更正帖', !!f.chenThreadDone) +
      row('解封《内部情况说明》第 9–11 页', !!f.reportRestored) +
      row('公开发布共享档案（真结局）', !!f.sharePublished);
    pr += '<div style="font-weight:700;margin:12px 0 4px;color:#1c3f73">新手测试单（5 项）</div>' +
      row('1. 点链接打开旧公告', !!f.tutLink) + row('2. 查看源码找注释线索', !!f.tutSrc) + row('3. 改地址栏拼出备份页', !!f.tutUrl) +
      row('4. 用临雾搜做一次搜索', !!f.tutSearch) + row('5. 真实网页查消防法条款', !!f.tutExt) +
      '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px">' +
      '<a class="gj-btn" style="text-decoration:none" href="' + ROOT + 'desk/">档案员工作台</a>' +
      '<a class="gj-btn ghost" style="text-decoration:none" href="' + ROOT + 'desk/workorder/">正式工单</a>' +
      '<a class="gj-btn ghost" style="text-decoration:none" href="' + ROOT + 'desk/tutorial/">新手测试单</a></div>';
    document.getElementById('gj-pane-prog').innerHTML = pr;

    // 工具页注入：若页面有 <script type="application/json" id="gj-digest">，显示已读标记
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }
  ready(function () {
    buildHelper();
    refreshHelper();
  });

  // ---------- 页面小工具 ----------
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(sel, ev, fn) { var el = typeof sel === 'string' ? qs(sel) : sel; if (el) el.addEventListener(ev, fn); return el; }
  function go(rel) { location.href = ROOT + rel; }
  function requireOa() {
    if (!has('oaLogin')) { location.replace(ROOT + 'oa/login/'); return false; }
    return true;
  }
  function requireName() { return S.name || ''; }
  function setName(n) { S.name = String(n || '').trim().slice(0, 12); save(); refreshHelper(); }
  function show(el, v) { var e = typeof el === 'string' ? qs(el) : el; if (e) e.classList[v === false ? 'add' : 'remove']('hide'); }
  function setMsg(el, text, ok) { var e = typeof el === 'string' ? qs(el) : el; if (!e) return; e.textContent = text; e.className = 'msg ' + (ok ? 'ok' : 'err'); }
  function fmtSub(sec) { sec = Math.max(0, Math.floor(sec)); return ('0' + Math.floor(sec / 60)).slice(-2) + ':' + ('0' + (sec % 60)).slice(-2); }

  window.GJ = {
    ROOT: ROOT, state: function () { return S; }, save: save, has: has, setFlag: setFlag, addEvidence: addEvidence, hasEvidence: hasEvidence,
    addNote: addNote, EVIDENCE: EVIDENCE, checkPwd: checkPwd, decrypt: decrypt, norm: norm, toast: toast,
    qs: qs, qsa: qsa, on: on, go: go, requireOa: requireOa, requireName: requireName, setName: setName,
    show: show, setMsg: setMsg, fmtSub: fmtSub, refreshHelper: refreshHelper, esc: esc, resetState: function () { S = DEFAULT_STATE(); save(); }
  };
})();