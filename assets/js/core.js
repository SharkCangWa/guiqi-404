
(function () {
  'use strict';
  var ORIG_SRC = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  var HASHES = {"oa":"3b0c3e120088a9a090bb0c56148bcb66e65470ae6b9449725d10f708ba73277d","zip":"02374ff4a374b3d447ed63813d6422009c5b21b9d5f52b3420bc02606c310d1e","cctv":"bcddf07cbefb6d79e144759392edeb28519a4fc2acb48bcaa8b35f721e4e955d","ch04":"75992a5ac67ff644d3063976c2effd10bdd93fcc109798e3d5c1acf2e530d01a","override":"b5101e9edc56bdf6e018ea268528f0dfc50f703931ef9e0383637c0804aa78ad","private":"c959a96ae496c82d23e88b7b8ac36f6d08c20af1b30c766577781f4f0fd012f4","card":"1196493c7c92693ee82379316d71e84b35db22cb862ae640cdc1755f9144f9c8","tut28":"59e19706d51d39f66711c2653cd7eb1291c94d9b55eb14bda74ce4dc636d015a","law44":"71ee45a3c0db9a9865f7313dd3372cf60dca6479d46261f3542eb9346e4a04d6","chen28":"59e19706d51d39f66711c2653cd7eb1291c94d9b55eb14bda74ce4dc636d015a"};
  var KEY = 'guiqi404_state_v1';

  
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
    return { v: 1, name: '', flags: {}, evidence: [], notes: [], ending: '', seen: {}, unreadNotes: 0, flowStage: -1, chatLog: [], muted: false, searchHistory: [] };
  };
  var S = null;
  try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = DEFAULT_STATE();
  if (!S.flags) S.flags = {};
  if (!S.evidence) S.evidence = [];
  if (!S.notes) S.notes = [];
  if (!S.seen) S.seen = {};
  if (!Array.isArray(S.chatLog)) S.chatLog = [];
  if (typeof S.unreadNotes !== 'number') S.unreadNotes = 0;
  if (typeof S.flowStage !== 'number') S.flowStage = -1;
  if (typeof S.muted !== 'boolean') S.muted = false;
  if (!Array.isArray(S.searchHistory)) S.searchHistory = [];
  if (S.hints) delete S.hints;

  var CORE_DOSSIERS = [
    { id: 'hotel-room404', label: '404 旧房页' },
    { id: 'arch-2013', label: '2013 年房价快照' },
    { id: 'arch-20141004', label: '2014-10-04 草稿快照' },
    { id: 'arch-20141005', label: '2014-10-05 正式公告' },
    { id: 'blog-sketch', label: '宋遥手绘实测图' },
    { id: 'blog-private', label: '博客私密文章', flag: 'privRead' },
    { id: 'mail-qin', label: '秦老师退信', flag: 'mailQinRead' },
    { id: 'mail-song', label: '宋遥家书', flag: 'songRead' },
    { id: 'oa-maintenance-v1', label: '维保 v1 工单' },
    { id: 'oa-cctv-ch04', label: 'CH04 监控帧' },
    { id: 'oa-tapes-play', label: 'TAPE-B 录音', flag: 'heardCall' },
    { id: 'oa-records-annex', label: '事故说明第 9–11 页', flag: 'reportRestored' }
  ];

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function has(f) { return !!S.flags[f]; }
  function setFlag(f, v) {
    if (v === undefined) v = true;
    if (S.flags[f] === v) return false;
    S.flags[f] = v; save(); return true;
  }
  function addSearchHistory(term) {
    term = String(term == null ? '' : term).trim();
    if (!term) return;
    S.searchHistory = (S.searchHistory || []).filter(function (x) { return x !== term; });
    S.searchHistory.unshift(term);
    if (S.searchHistory.length > 8) S.searchHistory.length = 8;
    save();
  }
  function clearSearchHistory() { S.searchHistory = []; save(); }
  function syncAudio() {
    var list = document.querySelectorAll('audio');
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      a.muted = !!S.muted;
      if (S.muted && !a.paused) { try { a.pause(); } catch (e) { } }
    }
    var m = document.getElementById('gj-mute');
    if (m) {
      var mt = S.muted ? '🔇 已静音' : '🔊 声音';
      var mtitle = S.muted ? '全站静音已开启，点击恢复声音' : '全站声音已开启，点击静音';
      var mp = S.muted ? 'true' : 'false';
      if (m.textContent !== mt) m.textContent = mt;
      if (m.getAttribute('aria-pressed') !== mp) m.setAttribute('aria-pressed', mp);
      if (m.title !== mtitle) m.title = mtitle;
      m.classList.toggle('off', !!S.muted);
    }
  }
  function toggleMute() {
    S.muted = !S.muted; save(); syncAudio();
    toast(S.muted ? '已开启全站静音：录音与广播不会播放。点右下角「已静音」可恢复。' : '已开启全站声音：录音与广播需要手动点击播放。');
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
    S.notes.push(t);
    S.unreadNotes = (S.unreadNotes || 0) + 1;
    save(); refreshHelper();
  }
  function hasEvidence(id) { return S.evidence.indexOf(id) >= 0; }

  
  function norm(v) {
    return String(v == null ? '' : v).trim().toLowerCase()
      .replace(/[\s，。、,.!！?？;；:：'"“”‘’()（）\-_]/g, '');
  }
  
  function normalizeArticle(v) {
    var s = String(v == null ? '' : v).trim().toLowerCase();
    s = s.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    s = s.replace(/[\s，。、,.!！?？;；:：'"“”‘’()（）\-_《》〈〉【】\[\]]/g, '');
    s = s.replace(/^中华人民共和国消防法/, '').replace(/^消防法/, '');
    s = s.replace(/^第/, '').replace(/条$/, '');
    if (s === '二十八') return '28';
    if (s === '四十四') return '44';
    return s;
  }
  function sha256hex(str) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      });
    }
    
    return Promise.reject(new Error('系统暂不可用，请刷新后重试。'));
  }
  
  function normalizeOverride(v) {
    var s = norm(v).replace(/[《》〈〉【】\[\]]/g, '');
    if (s === '先画门再画墙名字要写对门在哪边家就在哪边') return '先画门再画墙';
    return s;
  }
  function checkPwd(input, key) {
    return sha256hex(key === 'override' ? normalizeOverride(input) : norm(input)).then(function (h) { return h === HASHES[key]; }).catch(function () { return false; });
  }

  
  function b64ToBuf(b64) {
    var bin = atob(b64), len = bin.length, u = new Uint8Array(len);
    for (var i = 0; i < len; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function decrypt(enc, password) {
    if (!window.crypto || !window.crypto.subtle) return Promise.reject(new Error('当前无法打开，请刷新后重试。'));
    var salt = b64ToBuf(enc.s), iv = b64ToBuf(enc.i), ct = b64ToBuf(enc.c);
    return crypto.subtle.importKey('raw', new TextEncoder().encode(norm(password)), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      })
      .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, ct); })
      .then(function (buf) { return new TextDecoder().decode(buf); });
  }

  
  var toastTimer = null;
  function toast(t) {
    var el = document.getElementById('gj-toast');
    if (!el) { el = document.createElement('div'); el.id = 'gj-toast'; el.className = 'gj-toast'; document.body.appendChild(el); }
    el.textContent = t; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  
  function confirmBox(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var back = document.createElement('div');
      back.className = 'gj-modal-back'; back.id = 'gj-modal';
      back.innerHTML = '<div class="gj-modal" role="dialog" aria-modal="true" aria-labelledby="gj-modal-title">' +
        '<div class="gj-modal-hd" id="gj-modal-title">' + esc(opts.title || '请确认') + '</div>' +
        '<div class="gj-modal-bd">' + esc(opts.text || '') + '</div>' +
        '<div class="gj-modal-ft"><button type="button" class="gj-btn ghost" id="gj-modal-cancel">' + esc(opts.cancelText || '取消') + '</button>' +
        '<button type="button" class="gj-btn ' + (opts.danger ? 'danger' : '') + '" id="gj-modal-ok">' + esc(opts.okText || '确认') + '</button></div></div>';
      document.body.appendChild(back);
      function close(v) {
        if (back.parentNode) back.parentNode.removeChild(back);
        document.removeEventListener('keydown', onkey);
        resolve(v);
      }
      function onkey(e) {
        if (e.key === 'Escape') { e.preventDefault(); close(false); }
      }
      document.getElementById('gj-modal-ok').addEventListener('click', function () { close(true); });
      document.getElementById('gj-modal-cancel').addEventListener('click', function () { close(false); });
      back.addEventListener('click', function (e) { if (e.target === back) close(false); });
      document.addEventListener('keydown', onkey);
      document.getElementById(opts.danger ? 'gj-modal-cancel' : 'gj-modal-ok').focus();
    });
  }
  var helperBuilt = false, curTab = 'ev';

  function buildHelper() {
    if (helperBuilt) return;
    helperBuilt = true;
    var fab = document.createElement('button');
    var mute = document.createElement('button');
    mute.id = 'gj-mute'; mute.type = 'button'; mute.setAttribute('aria-pressed', 'false'); mute.textContent = '🔊 声音';
    mute.addEventListener('click', toggleMute);
    document.body.appendChild(mute);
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
      '<button type="button" data-tab="notes">线索<span id="gj-note-dot" class="gj-dot hide"></span></button>' +
      '<button type="button" data-tab="prog">进度</button>' +
      '<button type="button" data-tab="util">工具</button>' +
      '</div>' +
      '<div class="gj-dbody">' +
      '<div class="gj-pane on" id="gj-pane-ev"></div>' +
      '<div class="gj-pane" id="gj-pane-notes"></div>' +
      '<div class="gj-pane" id="gj-pane-prog"></div>' +
      '<div class="gj-pane" id="gj-pane-util">' +
      '<div class="gj-tiny">档案员：<b id="gj-username">未署名</b></div>' +
      '<div class="gj-srcbox-ext" style="margin-top:8px;border:1px solid #cdd9e8;background:#f3f7fd;padding:8px 10px;border-radius:4px">' +
      '<div style="font-size:12px;font-weight:700;color:#1c3f73">🌐 外部公开资料（新窗口打开）</div>' +
      '<div style="font-size:12px;line-height:1.9;margin-top:4px">' +
      '<a href="https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202307/t20230726_3207767.html" target="_blank" rel="noopener noreferrer">《消防法》全文 · 首都之窗 ↗</a><br>' +
      '<a href="http://www.chenggu.gov.cn/cgxzf/cgztzl/rdzl/cgxf/202504/8c480b559647419ab0ce180602a878a7.shtml" target="_blank" rel="noopener noreferrer">宾馆饭店消防安全指南 · 城固县政府 ↗</a></div>' +
      '</div><hr class="gj-sep">' +
      '<div class="gj-tiny">手机不方便改地址栏时，可在这里输入站内路径直达（例如 <span class="mono">oa/login</span>）：</div>' +
      '<div class="gj-go"><input id="gj-go-input" placeholder="hotel/" autocomplete="off"><button type="button" class="gj-btn" id="gj-go-btn">前往</button></div>' +
      '<div class="gj-tiny" id="gj-path-preview"></div><hr class="gj-sep">' +
      '<button type="button" class="gj-btn ghost" id="gj-src-btn">查看本页网页源码（Ctrl+U）</button>' +
      '<div id="gj-src-box" class="hide" style="margin-top:8px"></div><hr class="gj-sep">' +
      '<button type="button" class="gj-btn ghost" id="gj-export-btn">导出本机记录</button>' +
      '<button type="button" class="gj-btn ghost" id="gj-import-btn">导入本机记录</button>' +
      '<button type="button" class="gj-btn danger" id="gj-reset-btn">重置本机记录</button>' +
      '<div class="gj-tiny" id="gj-save-box" style="margin-top:8px;word-break:break-all"></div>' +
      '<hr class="gj-sep"><div class="gj-tiny">进度只保存在本浏览器，清除浏览器数据或更换设备会丢失；换设备或清理前请先用“导出本机记录”备份。</div>' +
      '</div></div>';
    document.body.appendChild(d);
    fab.addEventListener('click', function () { d.classList.toggle('open'); refreshHelper(); });
    document.getElementById('gj-close').addEventListener('click', function () { d.classList.remove('open'); });
    var tabs = d.querySelectorAll('.gj-tabs button');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        curTab = this.getAttribute('data-tab');
        if (curTab === 'notes' && S.unreadNotes) { S.unreadNotes = 0; save(); }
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
      try { if (navigator.clipboard) navigator.clipboard.writeText(code); toast('本机记录已生成并尝试复制'); } catch (e) { }
    });
    document.getElementById('gj-import-btn').addEventListener('click', function () {
      var box = document.getElementById('gj-save-box');
      if (box.dataset.mode !== 'import') {
        box.dataset.mode = 'import';
        box.innerHTML = '<input id="gj-import-input" placeholder="粘贴本机记录后按回车" style="width:100%;padding:5px;border:1px solid #c9bda6;border-radius:3px">';
        document.getElementById('gj-import-input').focus();
        document.getElementById('gj-import-input').addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            try {
              var obj = JSON.parse(decodeURIComponent(escape(atob(this.value.trim()))));
              if (!obj || obj.v !== 1) throw new Error('bad');
              S = obj; if (!S.flags) S.flags = {}; if (!S.evidence) S.evidence = []; if (!S.notes) S.notes = []; if (!S.seen) S.seen = {};
              if (!Array.isArray(S.chatLog)) S.chatLog = [];
              if (typeof S.unreadNotes !== 'number') S.unreadNotes = 0;
              if (typeof S.flowStage !== 'number') S.flowStage = -1;
              if (typeof S.muted !== 'boolean') S.muted = false;
              if (!Array.isArray(S.searchHistory)) S.searchHistory = [];
              if (S.hints) delete S.hints;
              save(); syncAudio(); toast('本机记录已导入，正在刷新…'); setTimeout(function () { location.reload(); }, 600);
            } catch (e) { toast('记录码无效'); }
          }
        });
      }
    });
    document.getElementById('gj-reset-btn').addEventListener('click', function () {
      confirmBox({ title: '重置本机工单记录', text: '确定重置本机工单记录，从签到台重新开始吗？', okText: '确认重置', cancelText: '取消', danger: true }).then(function (ok) {
        if (ok) { S = DEFAULT_STATE(); save(); try { sessionStorage.removeItem('gq_access_html'); localStorage.removeItem('gq_access_html'); } catch (e) { } location.replace(ROOT || './'); }
      });
    });
    
    var lastY = window.scrollY || 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      if (Math.abs(y - lastY) < 8) return;
      if (y > lastY + 8 && y > 120) fab.classList.add('tuck');
      else if (y < lastY - 8) fab.classList.remove('tuck');
      lastY = y;
    }, { passive: true });
    
    var navToggle = document.getElementById('oa-nav-toggle');
    if (navToggle) {
      navToggle.addEventListener('click', function () {
        var side = document.getElementById('oa-side');
        if (!side) return;
        var open = side.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  }

  
  function computeFlow() {
    var f = S.flags || {}, seen = S.seen || {};
    function sv() { for (var i = 0; i < arguments.length; i++) if (seen[arguments[i]]) return true; return false; }
    var named = !!S.name || !!f.gotName;
    var tutDone = !!(f.tutorialDone || f.tutorialSkipped);
    var evN = S.evidence.length;
    var chatN = (f.chat1 ? 1 : 0) + (f.chat2 ? 1 : 0) + (f.chat3 ? 1 : 0);
    var mails = !!((f.mailZhengRead || sv('mail-zheng')) && (f.mailQinRead || sv('mail-qin')));
    var hotelSeen = sv('hotel-index', 'hotel-rooms', 'hotel-reviews', 'hotel-history', 'hotel-notice', 'hotel-room404', 'hotel-drafts', 'hotel-team2013') || !!f.saw404Page || !!f.sawDraft;
    var outerSeen = sv('bbs-index', 'bbs-t1042', 'bbs-t1088', 'bbs-t1047', 'bbs-life', 'blog-index', 'blog-p1', 'blog-p2', 'blog-p3', 'blog-drafts', 'blog-sketch', 'blog-private', 'blog-about', 'arch-2013', 'arch-20141004', 'arch-20141005', 'archive-index', 'search-index') || !!f.privRead || !!f.chenThreadDone || !!f.law44Done;
    var loginClue = sv('hotel-history', 'hotel-notice', 'hotel-team2013', 'bbs-t1088', 'blog-drafts', 'oa-login');
    var endingName = S.ending === 'found' ? '这次有人开门'
      : (S.ending === 'notfound' ? '确认无异常'
        : (S.ending === 'checkout' ? '全部退房' : '换房入住'));
    var finished = !!(S.ending && f.sharePublished);

    var idx = 0;
    if (S.ending) idx = 6;
    else if (f.sharePublished || f.reportRestored) idx = 6;
    else if (chatN >= 3) idx = 5;
    else if (evN >= 6) idx = 4;
    else if (f.oaLogin && evN >= 1) idx = 3;
    else if (f.oaLogin) idx = 2;
    else if (named && tutDone) idx = 1;

    var stages = [
      {
        title: '序幕 · 签到与入职', short: '签到入职',
        items: [
          { label: '在签到台留下档案员署名', done: named },
          { label: '阅读项目简报', done: !!(f.briefRead || f.workorderUnlocked) },
          { label: '完成或跳过新手测试单', done: tutDone }
        ],
        advice: '先把入职手续走完：在签到台署名、看项目简报，再决定做新手测试单还是直接跳过。',
        next: function () {
          if (!named) return [{ label: '去签到台署名', href: '', primary: true }];
          if (!f.briefRead && !f.workorderUnlocked) return [{ label: '去读项目简报', href: 'desk/brief/', primary: true }];
          if (!tutDone) return [{ label: '去新手测试单（可跳过）', href: 'desk/tutorial/', primary: true }];
          return [{ label: '进入正式工单', href: 'desk/workorder/', primary: true }];
        }
      },
      {
        title: '外围调查 · 摸清 404', short: '外围调查',
        items: [
          { label: '读过临时邮箱里的两封关键来信', done: mails },
          { label: '浏览过归栖旅馆官网', done: hotelSeen },
          { label: '翻过论坛、博客或网页时光机', done: outerSeen },
          { label: '找到与前台员工或 OA 登录规则有关的公开线索', done: loginClue }
        ],
        advice: '先在外围网站找 404 曾存在过的痕迹，以及前台员工/OA 登录规则的公开线索；准备好后去 OA 登录页进入内网归档资料。',
        next: function () {
          return [{ label: '打开 OA 登录页', href: 'oa/login/', primary: true }, { label: '回工作台继续查公开站点', href: 'desk/' }];
        }
      },
      {
        title: '进入内网 OA', short: '进入 OA',
        items: [
          { label: '登录旅馆 OA', done: !!f.oaLogin },
          { label: '浏览 OA 工作台或交接班日志', done: sv('oa-index', 'oa-handover') },
          { label: '开始查看「2014-10 归档资料」', done: evN >= 1 }
        ],
        advice: '你已经进入内网。先看工作台公告与交接班日志，再按自己的节奏打开「2014-10 归档资料」里的各模块，收齐原始件。',
        next: function () {
          return [{ label: '打开 OA 工作台', href: 'oa/', primary: true }, { label: '翻交接班日志', href: 'oa/handover/' }];
        }
      },
      {
        title: '收齐原始件', short: '收齐原始件',
        items: EVIDENCE.map(function (e) { return { label: e.name, done: hasEvidence(e.id) }; }),
        advice: '继续查看 OA 左侧「2014-10 归档资料」里的各模块，原始件收齐后再进行质询。',
        next: function () {
          return [{ label: '打开 OA 总台', href: 'oa/', primary: true }, { label: '回工作台', href: 'desk/' }];
        }
      },
      {
        title: '质询与补充核查', short: '质询与补充核查',
        items: [
          { label: '在旧聊天中完成第 1 项证据质询', done: !!f.chat1 },
          { label: '在旧聊天中完成第 2 项证据质询', done: !!f.chat2 },
          { label: '在旧聊天中完成第 3 项证据质询', done: !!f.chat3 }
        ],
        advice: '六件原始件已经收齐。下一步去「与前台 0414 的旧聊天」，用手中的原始件逐项质询；两条补充核查属于可选内容，不影响主流程。',
        next: function () {
          return [{ label: '打开旧聊天质询', href: 'oa/chat/', primary: true }, { label: '打开 OA 总台', href: 'oa/' }];
        }
      },
      {
        title: '调阅《“10·4”事故说明》缺页', short: '调阅事故说明',
        items: [
          { label: '在残页拼合台拼齐住宿登记副卡', done: !!(f.ledgerDone || hasEvidence('e6')) },
          { label: '在事故说明中调阅第 9–11 页', done: !!f.reportRestored }
        ],
        advice: '回到 OA 整理「事故说明」与「残页拼合台」，调阅《“10·4”事故说明》第 9–11 页；这一步完成后即可进入最后的清理终端。',
        next: function () {
          return [{ label: '打开事故说明', href: 'oa/records/', primary: true }, { label: '残页拼合台', href: 'oa/restore/' }];
        }
      },
      {
        title: finished ? '归档完成 · 记录《' + endingName + '》' : (S.ending ? '最后的归档 · 清理终端（已形成《' + endingName + '》记录）' : '最后的归档 · 清理终端与公开发布'), short: '清理终端与发布',
        items: [
          { label: '中止 CLEANUP_404 自动清理', done: !!f.cleanupStopped },
          { label: '将已收齐的原始件锁定为只读归档', done: !!f.evidenceLocked },
          { label: '让 404 门牌归位', done: !!f.doorPlaced },
          { label: '在疏散图上画好逃生路线', done: !!f.routeDrawn },
          { label: '公开发布共享档案', done: !!f.sharePublished },
          { label: '完成一次归档处理', done: !!(S.ending || f.endingFound || f.endingCheckin || f.checkoutDone) }
        ],
        advice: finished ? '本次归档已形成记录《' + endingName + '》。可以回到工作台继续复核材料，或重置本机记录后重新处理。'
          : (f.sharePublished ? '共享档案已经发布，打开共享档案页查看最终归档记录。'
            : (S.ending ? '本次已形成记录《' + endingName + '》。如需继续完成归档，回到「清理终端」完成四步并公开发布共享档案。'
              : '最后的归档步骤在「清理终端 CLEANUP_404」：中止自动清理、锁定原始件、让 404 门牌归位、在疏散图上画好逃生路线，最后公开发布共享档案；也可以回「房态管理」看看新变化。')),
        next: function () {
          if (finished) {
            var arr = [];
            if (f.sharePublished) arr.push({ label: '打开共享档案页', href: 'share/record/', primary: true });
            arr.push({ label: '回到档案员工作台', href: 'desk/' });
            return arr;
          }
          if (f.sharePublished) return [{ label: '打开共享档案页', href: 'share/record/', primary: true }, { label: '回工作台', href: 'desk/' }];
          return [{ label: '打开清理终端', href: 'oa/cleanup/', primary: true }, { label: '回房态管理看看变化', href: 'oa/pms/' }];
        }
      }
    ];

    var st = stages[idx];
    var items = st.items || [];
    var doneCount = 0;
    for (var i = 0; i < items.length; i++) if (items[i].done) doneCount++;
    var branches = [
      { label: '法条质询《未寄出的离职信》（可选）', done: !!f.law44Done },
      { label: '老陈 03:47 报警更正帖（可选）', done: !!f.chenThreadDone },
      { label: '事故复盘 · 时间线重建（可选）', done: !!f.reviewTimelineDone },
      { label: '事故复盘 · 证据—结论配对（可选）', done: !!f.reviewEvidenceDone },
      { label: '秦松柏老师回信（可选）', done: !!f.mailReplyDone },
      { label: '2015 年消防复查验收表（可选）', done: !!f.recheckRead },
      { label: '403 房客回忆帖（可选）', done: !!f.bbsT1096Read },
      { label: '往期 12 张工单模板比对（可选）', done: !!f.workorderDiffDone },
      { label: '历次工单与历史关联人送审（可选）', done: !!f.allOrdersSubmitted },
      { label: '归档记录《全部退房》（可选）', done: !!f.checkoutDone }
    ];
    var coreRead = 0;
    for (var c = 0; c < CORE_DOSSIERS.length; c++) {
      var cd = CORE_DOSSIERS[c];
      if (cd.flag ? !!f[cd.flag] : !!seen[cd.id]) coreRead++;
    }
    var reviewDone = (f.reviewTimelineDone ? 1 : 0) + (f.reviewEvidenceDone ? 1 : 0);
    var pct = Math.round(((idx + (items.length ? doneCount / items.length : 0)) / stages.length) * 100);
    return {
      idx: idx, total: stages.length, stages: stages, stage: st, items: items, doneCount: doneCount,
      branches: branches, showBranches: !!(f.oaLogin || idx >= 2),
      coreRead: coreRead, coreTotal: CORE_DOSSIERS.length, reviewDone: reviewDone, reviewTotal: 2,
      next: st.next(), advice: st.advice, endingName: endingName, finished: finished,
      pct: Math.max(4, Math.min(100, pct)), evidenceCount: evN
    };
  }

  function flowHTML(mode) {
    var flow = computeFlow(), wide = mode === 'hub';
    var h = '<div class="gj-flow' + (wide ? ' gj-flow-wide' : '') + '">';
    var meta = '当前阶段：' + esc(flow.stage.short) + ' · 已归档证据 ' + flow.evidenceCount + ' 件';
    if (flow.finished) meta = '已完成 · 核心档案 ' + flow.coreRead + ' / ' + flow.coreTotal + ' · 证据 ' + flow.evidenceCount + ' / 6 · 复盘 ' + flow.reviewDone + ' / ' + flow.reviewTotal;
    h += '<div class="gj-flow-head"><div class="gj-flow-kicker">' + (flow.finished ? '归档完成' : '当前阶段') + '</div>' +
      '<div class="gj-flow-title">' + esc(flow.stage.title) + '</div>' +
      '<div class="gj-flow-bar"><span style="width:' + flow.pct + '%"></span></div>' +
      '<div class="gj-flow-meta">' + meta + '</div></div>';
    if (flow.next && flow.next.length) {
      h += '<div class="gj-flow-next"><div class="gj-flow-label">下一步方向</div><div class="gj-flow-advice">' + esc(flow.advice) + '</div><div class="gj-flow-actions">';
      for (var i = 0; i < flow.next.length; i++) {
        var n = flow.next[i];
        h += '<a class="gj-flow-btn' + (n.primary ? ' primary' : '') + '" href="' + ROOT + n.href + '">' + esc(n.label) + ' →</a>';
      }
      h += '</div></div>';
    }
    var displayItems = flow.items;
    if (flow.stage.short === '收齐原始件') {
      displayItems = [];
      for (var m = 0; m < flow.items.length; m++) if (flow.items[m].done) displayItems.push(flow.items[m]);
    }
    h += '<div class="gj-flow-label">本阶段清单 <span>已完成 ' + flow.doneCount + ' 项</span></div><div class="gj-flow-list">';
    if (displayItems.length) {
      for (var j = 0; j < displayItems.length; j++) {
        var it = displayItems[j];
        h += '<div class="gj-flow-item' + (it.done ? ' done' : '') + '"><span class="mk">' + (it.done ? '✓' : '○') + '</span><span>' + esc(it.label) + '</span></div>';
      }
    } else {
      h += '<div class="gj-flow-item"><span class="mk">○</span><span>尚未归集到原始件。</span></div>';
    }
    h += '</div>';
    if (flow.showBranches) {
      h += '<div class="gj-flow-label" style="margin-top:12px">补充核查 <span>另行记录</span></div><div class="gj-flow-list">';
      for (var b = 0; b < flow.branches.length; b++) {
        var br = flow.branches[b];
        h += '<div class="gj-flow-item' + (br.done ? ' done' : '') + '"><span class="mk">' + (br.done ? '✓' : '○') + '</span><span>' + esc(br.label) + '</span></div>';
      }
      h += '</div>';
    }
    h += '<div class="gj-flow-label" style="margin-top:12px">工单流转记录</div><div class="gj-flow-steps">';
    for (var k = 0; k < flow.stages.length; k++) {
      var cls = (flow.finished || k < flow.idx) ? ' done' : (k === flow.idx ? ' now' : '');
      h += '<div class="gj-flow-step' + cls + '"><b>' + (k + 1) + '</b><span>' + esc(flow.stages[k].short) + '</span></div>';
    }
    h += '</div></div>';
    return h;
  }
  function refreshHelper() {
    if (!helperBuilt) return;
    var n = document.getElementById('gj-n');
    n.textContent = S.evidence.length ? String(S.evidence.length) : '';
    document.getElementById('gj-username').textContent = S.name || '未署名';
    var nd = document.getElementById('gj-note-dot');
    if (nd) nd.classList.toggle('hide', !S.unreadNotes);
    var flow = computeFlow();
    if (flow.idx !== S.flowStage) {
      var firstFlow = S.flowStage < 0;
      S.flowStage = flow.idx; save();
      if (!firstFlow) toast('归档进度已更新：' + flow.stage.short);
    }

    
    var ev = '', evGot = 0;
    for (var j = 0; j < EVIDENCE.length; j++) {
      var e = EVIDENCE[j];
      if (!hasEvidence(e.id)) continue;
      evGot++;
      ev += '<div class="gj-ev"><span class="ok">已归档</span><b>' + esc(e.name) + '</b><small>' + esc(e.desc) + '</small></div>';
    }
    if (evGot) ev = '<div class="gj-tiny" style="margin-bottom:6px">已归档 ' + evGot + ' 件原始件。</div>' + ev +
      '<div class="gj-tiny">证据用于最后的只读归档，也是核对旧聊天时的依据。</div>';
    else ev = '<div class="gj-tiny">尚未归档原始件。查看相关页面后，原始件会自动收进档案袋。</div>';
    document.getElementById('gj-pane-ev').innerHTML = ev;

    
    var nt = '';
    for (var k = S.notes.length - 1; k >= 0; k--) nt += '<div class="gj-note">' + esc(S.notes[k]) + '</div>';
    if (nt) nt = '<div class="gj-tiny" style="margin-bottom:6px">自动记录了 ' + S.notes.length + ' 条线索，最新的在最上面。</div>' + nt;
    document.getElementById('gj-pane-notes').innerHTML = nt || '<div class="gj-tiny">还没有线索。读到可疑的地方时，会自动记在这里。</div>';

    
    var pr = flowHTML('drawer') +
      '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px">' +
      '<a class="gj-btn" style="text-decoration:none" href="' + ROOT + 'desk/">档案员工作台</a>' +
      '<a class="gj-btn ghost" style="text-decoration:none" href="' + ROOT + 'desk/workorder/">正式工单</a>' +
      '<a class="gj-btn ghost" style="text-decoration:none" href="' + ROOT + 'desk/tutorial/">新手测试单</a></div>' +
      '<div class="gj-tiny" style="margin-top:8px">流转记录只保留核查进度与待办方向，具体内容以原始页面为准；可按任意顺序继续核查。</div>';
    document.getElementById('gj-pane-prog').innerHTML = pr;
    syncAudio();
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }
  ready(function () {
    var seenId = window.GJ_PAGE && window.GJ_PAGE.id;
    if (seenId && !S.seen[seenId]) { S.seen[seenId] = 1; save(); }
    buildHelper();
    refreshHelper();
    syncAudio();
    applyBackLinks();
    document.addEventListener('play', function (e) {
      if (e.target && e.target.tagName === 'AUDIO' && S.muted) {
        try { e.target.pause(); } catch (err) { }
        toast('已开启全站静音。点右下角「已静音」可恢复声音。');
      }
    }, true);
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () { if (S.muted) syncAudio(); }).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document && !(t.hasAttribute && t.hasAttribute('data-reset-run'))) t = t.parentNode;
      if (t && t !== document) {
        e.preventDefault();
        confirmBox({ title: '重置本机工单记录', text: '确定重置本机工单记录，从签到台重新开始吗？', okText: '确认重置', cancelText: '取消', danger: true }).then(function (ok) {
          if (ok) { S = DEFAULT_STATE(); save(); try { sessionStorage.removeItem('gq_access_html'); localStorage.removeItem('gq_access_html'); } catch (e) { } location.replace(ROOT || './'); }
        });
      }
    });
  });

  
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(sel, ev, fn) { var el = typeof sel === 'string' ? qs(sel) : sel; if (el) el.addEventListener(ev, fn); return el; }
  function go(rel) { location.href = ROOT + rel; }
  function safeNext(raw) {
    if (!raw) return '';
    try {
      var u = new URL(raw, location.href);
      if (u.origin !== location.origin) return '';
      var base = new URL(ROOT || './', location.href).pathname;
      if (base !== '/' && u.pathname.indexOf(base) !== 0) return '';
      var rel = u.pathname.slice(base === '/' ? 0 : base.length).replace(/^\//, '');
      if (rel.indexOf('oa/') !== 0 || rel.indexOf('oa/login') === 0) return '';
      return u.pathname + u.search + u.hash;
    } catch (e) { return ''; }
  }
  function requireOa() {
    if (!has('oaLogin')) {
      var here = location.pathname + location.search + location.hash;
      location.replace(ROOT + 'oa/login/?next=' + encodeURIComponent(here));
      return false;
    }
    return true;
  }
  function applyBackLinks() {
    var ref = '';
    try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        if (u.origin === location.origin && !(u.pathname === location.pathname && u.search === location.search)) {
          ref = u.pathname + u.search + u.hash;
        }
      }
    } catch (e) { }
    if (!ref) return;
    qsa('a[data-back]').forEach(function (a) {
      a.setAttribute('href', ref);
      a.textContent = '← 返回上一页';
    });
  }
  function requireName() { return S.name || ''; }
  function setName(n) { S.name = String(n || '').trim().slice(0, 12); save(); refreshHelper(); }
  function show(el, v) { var e = typeof el === 'string' ? qs(el) : el; if (e) e.classList[v === false ? 'add' : 'remove']('hide'); }
  function setMsg(el, text, ok) { var e = typeof el === 'string' ? qs(el) : el; if (!e) return; e.textContent = text; e.className = 'msg ' + (ok ? 'ok' : 'err'); }
  function fmtSub(sec) { sec = Math.max(0, Math.floor(sec)); return ('0' + Math.floor(sec / 60)).slice(-2) + ':' + ('0' + (sec % 60)).slice(-2); }

  window.GJ = {
    ROOT: ROOT, state: function () { return S; }, save: save, has: has, setFlag: setFlag, addEvidence: addEvidence, hasEvidence: hasEvidence,
    addNote: addNote, EVIDENCE: EVIDENCE, checkPwd: checkPwd, decrypt: decrypt, norm: norm, normalizeArticle: normalizeArticle, normalizeOverride: normalizeOverride, toast: toast,
    qs: qs, qsa: qsa, on: on, go: go, safeNext: safeNext, requireOa: requireOa, requireName: requireName, setName: setName,
    show: show, setMsg: setMsg, fmtSub: fmtSub, refreshHelper: refreshHelper, esc: esc, confirmBox: confirmBox,
    addSearchHistory: addSearchHistory, clearSearchHistory: clearSearchHistory, syncAudio: syncAudio, toggleMute: toggleMute,
    coreDossiers: function () { return CORE_DOSSIERS.slice(); },
    getFlow: computeFlow, flowHTML: flowHTML,
    resetState: function () { S = DEFAULT_STATE(); save(); try { sessionStorage.removeItem('gq_access_html'); localStorage.removeItem('gq_access_html'); } catch (e) { } }
  };
})();