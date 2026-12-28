
(function () {
  'use strict';
  var G = window.GJ;
  if (!G) return;
  var S = G.state();
  var $ = G.qs, $$ = G.qsa, on = G.on;
  var page = (document.body && document.body.dataset.page) || '';
  var handlers = {};
  function assetUrl(p) { return /^https?:|^data:/i.test(p) ? p : (G.ROOT + String(p).replace(/^(\.\.\/)+|^\.\//, '')); }

  function flag(k, v) { S.flags[k] = (v === undefined ? true : v); G.save(); }
  function note(t) { G.addNote(t); }
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function mailReplyUnlocked() { return !!(S.flags.mailQinRead && S.flags.songRead && S.flags.reportRestored); }
  function handoverUnlocked() { return !!(S.flags.workordersSeen || S.flags.pmsHistorySeen); }
  function reviewReady() {
    if (!S.flags.oaLogin) return false;
    var evAll = G.EVIDENCE.every(function (e) { return G.hasEvidence(e.id); });
    return !!(evAll && S.flags.chat1 && S.flags.chat2 && S.flags.chat3 && S.flags.reportRestored);
  }
  function timelineDoneSync() {
    if (S.flags.reviewT1 && S.flags.reviewT2 && S.flags.reviewT3 && !S.flags.reviewTimelineDone) {
      flag('reviewTimelineDone');
      note('事故复盘：12 个时间点已按门禁、话务、监控与录音交叉核对并重建完成；可继续核对「证据—结论配对」。');
    }
  }
  function reviewTimelineCount() { return (S.flags.reviewT1 ? 1 : 0) + (S.flags.reviewT2 ? 1 : 0) + (S.flags.reviewT3 ? 1 : 0); }
  function firstUnfinishedTimeline() {
    if (!S.flags.reviewT1) return G.ROOT + 'oa/review-timeline/';
    if (!S.flags.reviewT2) return G.ROOT + 'oa/review-timeline-2/';
    if (!S.flags.reviewT3) return G.ROOT + 'oa/review-timeline-3/';
    return G.ROOT + 'oa/review-timeline-result/';
  }

  
  handlers.entry = function () {
    var nameInput = $('#entry-name'), msg = $('#entry-msg');
    var resumeOnLoad = !!S.name;
    function showAfter(asResume) {
      G.show('#entry-sign', false); G.show('#entry-after', true);
      var st = $('#entry-status');
      if (st) st.textContent = '已签到：档案员「' + S.name + '」。任务进行中。';
      var ret = $('#entry-return-box');
      if (asResume && ret) {
        G.show(ret, true);
        var flow = G.getFlow ? G.getFlow() : null;
        var prog = $('#entry-return-prog');
        if (prog && flow) {
          var line = '当前进度：' + flow.stage.short + '；已归档证据 ' + flow.evidenceCount + ' 件';
          if (S.ending) line += '；已形成归档记录《' + flow.endingName + '》';
          else if (flow.finished) line += '；归档已完成';
          prog.textContent = line;
        }
        var title = $('#entry-return-title'); if (title) title.textContent = '本机已有归档记录 · 档案员「' + S.name + '」';
        var resume = $('#entry-resume-btn');
        var needBrief = !(S.flags.briefRead || S.flags.workorderUnlocked);
        if (resume) {
          resume.setAttribute('href', G.ROOT + (needBrief ? 'desk/brief/' : 'desk/'));
          resume.textContent = needBrief ? '继续：先看项目简报 →' : (S.ending ? '返回档案员工作台 →' : '继续上次工单 →');
        }
        var rec = $('#entry-record-btn');
        if (rec) {
          if (S.ending) { rec.setAttribute('href', G.ROOT + 'endings/' + S.ending + '/'); rec.textContent = '查看归档记录《' + (flow ? flow.endingName : '归档') + '》'; }
          else { rec.setAttribute('href', G.ROOT + 'desk/workorder/'); rec.textContent = '查看当前工单与进度'; }
        }
        var fb = $('#entry-first-box h3'); if (fb) fb.textContent = '或者从项目简报重新开始';
        var bb = $('#entry-brief-btn'); if (bb) bb.textContent = '重看项目简报（约 30 秒）→';
      } else if (ret) {
        G.show(ret, false);
      }
    }
    if (S.name) { nameInput.value = S.name; showAfter(resumeOnLoad); }
    on('#entry-go', 'click', function () {
      var v = nameInput.value.trim();
      if (!v) { G.setMsg(msg, '请先写一个署名——它会写进归档确认单。', false); return; }
      var wasNew = !S.name;
      G.setName(v); flag('gotName'); showAfter(false); G.toast(wasNew ? '签到成功，欢迎你，' + v : '署名已更新，' + v);
    });
    nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#entry-go').click(); });
  };

  
  handlers['hotel-index'] = function () { };
  handlers['hotel-rooms'] = function () { };
  handlers['hotel-reviews'] = function () { };
  handlers['hotel-history'] = function () { };
  handlers['hotel-notice'] = function () { note('林国栋：2008 年入职，工号 0414，前台夜班领班。前台系统的登录规则记在宋遥博客草稿箱的备份说明里。'); };
  handlers['hotel-room404'] = function () {
    if (!S.flags.saw404Page) { flag('saw404Page'); note('2013 缓存页：404 无窗静音大床房 18.6㎡，¥168；2014-10-03 铜门牌被摘。它不在现行 39 间名单里。'); }
  };
  handlers['hotel-drafts'] = function () {
    if (!S.flags.sawDraft) { flag('sawDraft'); note('官网草稿箱：photo_20141003.jpg 拍到了灭火器箱顶住防火门；老赵在 OA 巡检系统补拍过挪开箱子的检验卡。'); }
  };
  
  function fillNames() {
    $$('[data-gj-name]').forEach(function (el) { el.textContent = S.name || '档案员'; });
  }
  handlers['desk-brief'] = function () {
    fillNames(); flag('briefRead');
    on('#brief-skip', 'click', function () {
      flag('tutorialSkipped'); flag('workorderUnlocked');
      location.replace(G.ROOT + 'desk/workorder/');
    });
  };
  handlers['desk-tutorial'] = function () {
    var KEYS = [
      ['tutLink', '第 1 步（点链接看公告）'], ['tutSrc', '第 2 步（看源码）'], ['tutUrl', '第 3 步（改地址栏）'],
      ['tutSearch', '第 4 步（临雾搜）'], ['tutExt', '第 5 步（外部查法条）']
    ];
    function refresh() {
      var done = 0;
      KEYS.forEach(function (it, idx) {
        var ok = !!S.flags[it[0]];
        if (ok) done++;
        var box = $('#tut-item-' + (idx + 1)), mk = $('[data-k="' + it[0] + '"]');
        if (box) box.classList.toggle('done', ok);
        if (mk) mk.textContent = ok ? '✓' : '○';
      });
      var bar = $('#tut-progress-bar');
      if (bar) bar.textContent = '当前进度：' + done + ' / 5' + (done === 5 ? '（全部完成！点击下方按钮生成正式工单）' : '');
      if (done === 5) G.setMsg('#tut-submit-msg', '', true);
      return done;
    }
    on('#tut-ext-btn', 'click', function () {
      var v = G.normalizeArticle(($('#tut-ext-input').value || '').trim());
      if (!v) { G.setMsg('#tut-ext-msg', '请输入条文序号。', false); return; }
      G.checkPwd(v, 'tut28').then(function (ok) {
        if (ok) { flag('tutExt'); G.setMsg('#tut-ext-msg', '✓ 核对无误。第 5 步已打勾。', true); refresh(); }
        else G.setMsg('#tut-ext-msg', '填写有误。', false);
      });
    });
    $('#tut-ext-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#tut-ext-btn').click(); });
    on('#tut-submit', 'click', function () {
      if (refresh() < 5) {
        var miss = KEYS.filter(function (it) { return !S.flags[it[0]]; }).map(function (it) { return it[1]; });
        G.setMsg('#tut-submit-msg', '还没全部完成，当前还差：' + miss.join('、') + '。（想直接做正式任务可点右上角「跳过测试」）', false);
        return;
      }
      flag('tutorialDone'); flag('workorderUnlocked');
      location.replace(G.ROOT + 'desk/workorder/');
    });
    on('#tut-skip', 'click', function () {
      flag('tutorialSkipped'); flag('workorderUnlocked'); location.replace(G.ROOT + 'desk/workorder/');
    });
    on('#tut-reset', 'click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); G.toast('按 1→5 顺序或任意顺序完成均可；第2、3步都在公告页源码与地址栏里完成。'); });
    refresh();
  };
  handlers['desk-workorder'] = function () {
    flag('workorderUnlocked');
  };
  handlers['desk-workorders'] = function () {
    if (!S.flags.workordersSeen) {
      flag('workordersSeen');
      note('平台往期工单归档：2015–2026 共 12 张夜班清理工单，2015–2024 委托方为郑世昌，2025–2026 委托方为郑雨桐；归档报酬均为 ¥800，派发时刻均为 10 月 4 日 22:40，附言同为三个“不要”。2015 年第一张工单的存根上有郑世昌签字。');
    }
    on('#wo-diff-btn', 'click', function () {
      var picked = $$('.wo-diff-cb').filter(function (cb) { return cb.checked; }).map(function (cb) { return cb.value; }).sort();
      var right = ['fee', 'reason', 'three', 'time'];
      var same = picked.length === right.length && picked.every(function (v, i) { return v === right[i]; });
      if (same) {
        if (!S.flags.workorderDiffDone) {
          flag('workorderDiffDone');
          note('12 张工单模板比对结果：归档报酬、委托事由、派发时刻与三不要附言完全相同；委托方姓名与委托年份不同。');
        }
        G.setMsg('#wo-diff-msg', '比对结果已记录。', true);
      } else {
        G.setMsg('#wo-diff-msg', '比对结果已记录。可对照工单原文继续核查。', false);
      }
    });
  };
  handlers['desk-platform-terms'] = function () {
    if (!S.flags.platformTermsRead) {
      flag('platformTermsRead');
      note('众服平台服务协议第四条：历史房号每年 10 月 5 日 00:00 年度结转，结转时仍空置的，系统自动把当前经营者或平台账号持有人登记为长包住客；第六条：公开全部历年工单与历史关联人名单后，可申请销户，停止生成年度核验工单。');
    }
  };
  handlers['desk-index'] = function () {
    fillNames();
    var flow = G.getFlow ? G.getFlow() : null;
    var st = $('#hub-status');
    if (st && flow) {
      var html = '<div class="hub-todo">' +
        '<div class="hub-todo-k">' + (flow.finished ? '当前工单 · 已归档' : '当前待办') + '</div>' +
        '<div class="hub-todo-title">' + G.esc(flow.stage.title) + '</div>' +
        '<p class="hub-todo-advice">' + G.esc(flow.advice) + '</p>';
      if (flow.next && flow.next.length) {
        html += '<div class="hub-todo-actions">';
        flow.next.forEach(function (n) {
          html += '<a class="gj-flow-btn' + (n.primary ? ' primary' : '') + '" href="' + G.ROOT + n.href + '">' + G.esc(n.label) + ' →</a>';
        });
        html += '</div>';
      }
      html += '</div>';
      st.innerHTML = html;
    }
    var ml = $('#hub-mail-link');
    if (ml) {
      var mailN = handoverUnlocked() ? 4 : 3;
      if (mailReplyUnlocked()) ml.textContent = S.flags.mailReplyDone ? '📬 临时邮箱（' + mailN + ' 封 · 退信已处理）' : '📬 临时邮箱（' + mailN + ' 封 · 有 1 封待处理）';
    }
    var hf = $('#hub-flow');
    if (hf && G.flowHTML) hf.innerHTML = G.flowHTML('hub');
    var pg = $('#hub-progress');
    if (pg) {
      var got = G.EVIDENCE.filter(function (e) { return G.hasEvidence(e.id); });
      var phtml = '';
      if (got.length) {
        phtml = '<div class="small" style="margin-bottom:8px"><b>已归档原始件 ' + got.length + ' 件</b>（用于最后的只读归档与旧聊天核对）：</div>';
        got.forEach(function (e) {
          phtml += '<div style="font-size:12px;padding:5px 0;border-bottom:1px dashed #e6ebf2;color:#1e6b3a">✅ ' + G.esc(e.name) + '</div>';
        });
      } else {
        phtml = '<div class="small muted">尚未归档原始件。</div>';
      }
      if (flow) {
        var doneBranches = flow.branches.filter(function (b) { return b.done; });
        if (doneBranches.length) {
          phtml += '<div class="small" style="margin:12px 0 4px"><b>补充核查记录</b></div>';
          doneBranches.forEach(function (b) {
            phtml += '<div style="font-size:12px;padding:4px 0;color:#1e6b3a">✅ ' + G.esc(b.label) + '</div>';
          });
        }
      }
      pg.innerHTML = phtml;
    }
    var tb = $('#hub-tut-box');
    if (tb) {
      if (S.flags.tutorialDone) tb.innerHTML = '<p class="small" style="color:#1e6b3a;margin:0">✓ 已完成全部 5 项测试归档。</p>';
      else if (S.flags.tutorialSkipped) tb.innerHTML = '<p class="small muted" style="margin:0">已跳过测试直接开始正式工单。想练手随时可去补做。</p>';
      else tb.innerHTML = '<p class="small muted" style="margin:0">尚未完成测试（可跳过，不影响正式工单）。</p>';
    }
  };  handlers['prac-notice'] = function () {
    var first = !S.flags.tutLink;
    flag('tutLink');
    if (first) G.toast('✓ 测试第 1 步已完成：点链接进入旧公告页。接着看本页源码（Ctrl+U）！');
  };
  handlers['prac-memo'] = function () {
    var first = !S.flags.tutUrl;
    flag('tutSrc'); flag('tutUrl');
    if (first) G.toast('✓ 测试第 2、3 步同时达成！');
  };
  handlers['hotel-team2013'] = function () {
    note('时光机附属团队缓存页：林国栋工号 0414、2008 年入职（另一条 OA 密码线索路径）。他的岗位格言是“把人平平安安送出门”。');
  };

  handlers['bbs-index'] = function () { };
  handlers['bbs-t1042'] = function () { note('论坛：5 楼 SY_04（宋遥的高中同学代管账号）说“前台单印 403，房卡 C404，别把她的房间记错”；有人提到旅馆《内部情况说明》“缺了第 9–11 页”。'); };
  handlers['bbs-t1088'] = function () { note('论坛：2013 年 404 无窗房还在正常售卖，¥168/晚，墙上有手绘假窗，独立新风。5 楼前员工补充：林国栋工号 0414，2008 年入职。'); };
  handlers['bbs-t1047'] = function () {
    note('论坛 2026 新帖：后厨老陈（陈福生，工号 0903）发帖更正，称 03:47 那个 119 是他打的，正文设有密码（问题出自《消防法》）。');
    function unlock(pwd) {
      G.decrypt(window.__ENC.chen, pwd).then(function (html) {
        $('#chen-body').innerHTML = '<div class="chen-dec-hd">楼主加密正文</div>' + html; G.show('#chen-body', true); G.show('#chen-gate', false);
        G.setMsg('#chen-msg', '已查看正文。', true);
        if (!S.flags.chenThreadDone) {
          flag('chenThreadDone');
          note('老陈陈福生更正证词：2014-10-04 03:47:10 的 119 是他在后巷用自己按键手机拨打的，当时喊的是“四楼西头有人”；郑世昌事后逼他把口径改成“一层配电箱轻微冒烟”。郑世昌 2025-11 病逝，老陈 2026-11-21 发文公开更正。');
        }
        G.toast('已查看本帖正文');
      }).catch(function () { G.setMsg('#chen-msg', '密码错误。', false); });
    }
    on('#chen-btn', 'click', function () {
      var raw = ($('#chen-pwd').value || '').trim();
      if (!raw) { G.setMsg('#chen-msg', '请输入密码。', false); return; }
      var v = G.normalizeArticle(raw);
      G.checkPwd(v, 'chen28').then(function (ok) { if (ok) unlock(v); else G.setMsg('#chen-msg', '密码错误。', false); });
    });
    $('#chen-pwd').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#chen-btn').click(); });
    if (S.flags.chenThreadDone) { $('#chen-pwd').placeholder = '请输入密码'; G.setMsg('#chen-msg', '已查看过本帖正文，如需再看请重新输入密码。', true); }
  };
  handlers['bbs-t1096'] = function () {
    if (!S.flags.bbsT1096Read) {
      flag('bbsT1096Read');
      note('论坛 2026 新帖（403 房客回忆）：2014 年国庆住 403，9 月 30 日入住、10 月 3 日 22:10 退房；几晚都听见隔壁有人咳嗽、挪椅子，敲墙还会被回敲；退房时前台多看了房卡一眼，说“你是 403，不是 404”。前厅老员工回帖确认 404 与 403 只隔一堵薄墙。');
    }
  };
  handlers['arch-2015-recheck'] = function () {
    if (!S.flags.recheck2015Seen) {
      flag('recheck2015Seen');
      note('2015-03-18 恢复营业公告（网页时光机快照）：称四层西端原 404 隔间已全部拆除、西侧疏散平台已恢复，2015-03-16 复查通过，3 月 18 日恢复营业（39 间）。');
    }
  };
  handlers['blog-index'] = function () {
    var q = new URLSearchParams(location.search);
    var cat = q.get('cat'), m = q.get('m'), tag = q.get('tag');
    if (!cat && !m && !tag) return;
    var items = $$('.post-item[data-cat]');
    var n = 0;
    items.forEach(function (el) {
      var ok = true;
      if (cat && el.getAttribute('data-cat') !== cat) ok = false;
      if (m && el.getAttribute('data-m') !== m) ok = false;
      if (tag && (' ' + el.getAttribute('data-tags') + ' ').indexOf(' ' + tag + ' ') < 0) ok = false;
      el.style.display = ok ? '' : 'none';
      if (ok) n++;
    });
    var bar = $('#blog-filter-bar');
    if (bar) {
      var label = cat ? '文章分类「' + cat + '」' : (m ? '归档月份「' + m + '」' : '标签「' + tag + '」');
      bar.innerHTML = '正在筛选：' + G.esc(label) + '（共 ' + n + ' 篇） <a href="./">清除筛选 ×</a>';
      bar.classList.remove('hide');
    }
  };
  handlers['blog-about'] = function () { };
  handlers['blog-p1'] = function () { note('宋遥博客（一）：现场实测 18.6㎡，备案图纸只有 2.4㎡ 管井；机打单写 403，房卡 C404。'); };
  handlers['blog-p2'] = function () { note('宋遥博客（二）：404 占了四层西端疏散平台；袋形走道实测 31.6 米，规范上限 22 米，超 9.6 米；旧房型别名 403B；新风回风口与吊顶连通。'); };
  handlers['blog-p3'] = function () { note('宋遥博客（三）：2014-10-03 门牌被摘、门口摆布草架、灭火器箱顶住防火门；她把备份放进了 _drafts。'); };
  handlers['blog-drafts'] = function () { note('博客 _drafts 备份说明：实测草图在 sketch_404；被撕成四片收在 OA“残页拼合台”的是住宿登记副卡；OA 登录账号=姓名全拼（小写），密码=入职年后两位+工号四位；分机录音按 10 分钟分卷。'); };
  handlers['blog-sketch'] = function () { note('宋遥手绘草图（完整保存）：404 在 403 与 405 之间、四层西走廊最尽头；门朝东；403 到东侧安全出口 31.6 米。'); };
  handlers['blog-private'] = function () {
    function unlock() {
      var pwd = $('#priv-pwd').value; if (!pwd) { G.setMsg('#priv-msg', '请输入口令。', false); return; }
      G.decrypt(window.__ENC.priv, pwd).then(function (html) {
        $('#priv-body').innerHTML = html; G.show('#priv-body', true); G.show('#priv-gate', false);
        if (!S.flags.privRead) { flag('privRead'); note('私密草稿：给县消防大队的五条举报要点——未登记房间、占用疏散平台、无窗单出口、回风连通、以 403 静音房名义售卖。'); }
      }).catch(function () { G.setMsg('#priv-msg', '口令错误。', false); });
    }
    on('#priv-btn', 'click', unlock);
    var inp = $('#priv-pwd'); if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock(); });
  };
  handlers['arch-2013'] = function () { note('2013 快照：官网写“四十间山景客房，间间有窗”；404 无窗静音大床房 ¥168，四层共 10 间。'); };
  handlers['arch-20141004'] = function () { note('2014-10-04 06:10 草稿（当天 06:29 被撤下）：死者宋遥，四层住客，房号 404，房卡 C404，9 月 29 日入住。'); };
  handlers['arch-20141005'] = function () {
    note('2014-10-05 正式公告改口：称只有 39 间、从来没有 404 房，把火情说成“一层配电箱轻微冒烟”。');
    var btn = $('#snap-diff-btn'), msg = $('#snap-diff-msg');
    if (!btn) return;
    if (S.flags.snapDiffDone && msg) {
      G.setMsg(msg, '此前已记录过一次核对结果。', true);
    }
    on(btn, 'click', function () {
      var selected = [];
      var boxes = document.querySelectorAll('.snap-diff-cb');
      for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) selected.push(boxes[i].value);
      var need = ['place', 'death', 'room404'];
      var ok = selected.length === need.length;
      if (ok) for (var j = 0; j < need.length; j++) if (selected.indexOf(need[j]) < 0) ok = false;
      if (ok) {
        if (!S.flags.snapDiffDone) {
          flag('snapDiffDone');
          note('快照比对：2014-10-04 草稿与 2014-10-05 公告在起火位置、人员伤亡、404 房是否存在三处字段不一致（补充核对）。');
        }
        G.setMsg(msg, '核对结果已记录。', true);
      } else {
        G.setMsg(msg, '核对结果已记录。请回到两期快照原文继续比对。', false);
      }
    });
  };
  handlers['arch-2026'] = function () { };
  handlers['archive-index'] = function () { };
  handlers['mail-inbox'] = function () {
    var ho = $('#mail-handover-item');
    if (ho) G.show(ho, handoverUnlocked());
    var item = $('#mail-reply-item'); if (!item) return;
    if (!mailReplyUnlocked()) { G.show(item, false); return; }
    G.show(item, true);
    if (S.flags.mailReplyDone) {
      var sub = $('#mail-reply-subject'), dt = $('#mail-reply-date');
      if (sub) sub.textContent = '已处理：第 12 封退信的回执';
      if (dt) dt.textContent = '已归档';
      item.setAttribute('href', G.ROOT + 'mail/reply-result/?choice=' + (S.flags.mailReplyChoice || ''));
    } else {
      item.setAttribute('href', G.ROOT + 'mail/reply/');
    }
  };
  handlers['mail-reply'] = function () {
    var lock = $('#reply-lock'), main = $('#reply-main'), done = $('#reply-done');
    if (!mailReplyUnlocked()) { G.show(lock, true); G.show(main, false); G.show(done, false); return; }
    G.show(lock, false);
    if (S.flags.mailReplyDone) {
      G.show(main, false); G.show(done, true);
      var dl = $('#reply-done-link'); if (dl) dl.setAttribute('href', G.ROOT + 'mail/reply-result/?choice=' + (S.flags.mailReplyChoice || ''));
    } else {
      G.show(main, true); G.show(done, false);
    }
  };
  handlers['mail-reply-result'] = function () {
    var title = $('#rr-title'), meta = $('#rr-meta'), content = $('#rr-content');
    var choice = 0;
    try { choice = parseInt(new URLSearchParams(location.search).get('choice') || '0', 10); } catch (e) { }
    if (!mailReplyUnlocked()) {
      if (title) title.textContent = '退信处置回执';
      if (meta) meta.textContent = '尚未生成';
      if (content) content.innerHTML = '<p>这封待处理工单尚未生成。请先读完秦松柏老师的退信、拆开宋遥的家书，并在 OA 调阅《“10·4”事故说明》第 9–11 页。</p><p><a href="' + G.ROOT + 'mail/inbox/">← 返回收件箱</a></p>';
      return;
    }
    if ([1, 2, 3].indexOf(choice) < 0) choice = 0;
    if (S.flags.mailReplyDone && [1, 2, 3].indexOf(Number(S.flags.mailReplyChoice)) >= 0) {
      choice = Number(S.flags.mailReplyChoice);
    } else if (choice) {
      flag('mailReplyDone'); flag('mailReplyChoice', choice);
      var labels = { 1: '寄出归档说明与公开记录链接', 2: '只寄回复印件，不附说明', 3: '不寄出，随卷宗封存' };
      note('第 12 封退信处置（回信选项 ' + choice + '）：' + labels[choice] + '。');
    }
    if (!choice) {
      if (title) title.textContent = '未找到处置记录';
      if (meta) meta.textContent = '';
      if (content) content.innerHTML = '<p>没有对应的处置选项。请返回 <a href="' + G.ROOT + 'mail/reply/">回信页</a> 重新选择。</p>';
      return;
    }
    var nm = S.name || '档案员';
    if (title) title.textContent = '众服平台 · 退信处置回执';
    if (choice === 1) {
      if (meta) meta.textContent = '工单状态：已寄出 · 寄件人：' + nm + ' · 2026-10-05 00:40';
      if (content) content.innerHTML = '<p>回信与公开档案链接已寄往秦松柏老师提供的通讯地址。邮件内容包含：404 号房从 2013 年售卖、2014 年火灾到 2026 年重新归档的完整说明，以及宋遥手绘窗与住宿登记副卡的复印件。</p><p class="small muted">平台只负责投递，不代写回信正文。后续进展将以纸质信件形式另行归档。</p><p><a href="' + G.ROOT + 'mail/inbox/">← 返回收件箱</a> · <a href="' + G.ROOT + 'endings/found/">查看归档记录 →</a></p>';
    } else if (choice === 2) {
      if (meta) meta.textContent = '工单状态：已寄出（仅材料） · 寄件人：' + nm + ' · 2026-10-05 00:40';
      if (content) content.innerHTML = '<p>两只复印件已寄往秦松柏老师的通讯地址：一张画着一扇朝南窗的测绘草图，一张写着 404 的住宿登记副卡。随附寄件人署名：' + G.esc(nm) + '。</p><p class="small muted">没有附说明文字。平台记录：收件方已签收。</p><p><a href="' + G.ROOT + 'mail/inbox/">← 返回收件箱</a> · <a href="' + G.ROOT + 'endings/found/">查看归档记录 →</a></p>';
    } else {
      if (meta) meta.textContent = '工单状态：不寄出 · 处理人：' + nm + ' · 2026-10-05 00:40';
      if (content) content.innerHTML = '<p>回信草稿与第 12 封退信一并封存进 LW-2026-0404 卷宗，不对外寄出。</p><p class="small muted">平台记录：工单以“随卷宗封存”结案。</p><p><a href="' + G.ROOT + 'mail/inbox/">← 返回收件箱</a> · <a href="' + G.ROOT + 'endings/found/">查看归档记录 →</a></p>';
    }
  };
  handlers['mail-zheng'] = function () { flag('mailZhengRead'); note('郑雨桐委托的三个“不要”：不要查 403B、不要下载旧记录、不要点“更换登记人”。确认入口在办公后台清理终端。'); };
  handlers['mail-handover'] = function () {
    if (!S.flags.handoverRead) {
      flag('handoverRead');
      note('郑雨桐交接说明：这份清理工单本身就是一张入住登记表。2015 年起郑家每年 10 月 4 日发一张 ¥800 夜班清理单，让新档案员在 10 月 5 日 00:00 年度结转前把名字写进 404 房态，替郑家顶一年；点击“更换登记人”会成为永久长包住客。');
    }
  };
  handlers['mail-qin'] = function () { flag('mailQinRead'); note('秦松柏老师连续 12 年给宋遥的停用邮箱写信；今年退休前最后一封：“你住的那间房，到底叫什么名字？”'); };
  handlers['mail-song'] = function () {
    function open() {
      G.show('#song-lock', false); G.show('#song-body', true); G.show('#song-show', false);
      if (!S.flags.songRead) { flag('songRead'); note('宋遥 2014-10-03 23:45 的家书草稿：明天下午坐火车回家；在墙上画了一扇朝南的窗；留一碗红薯干。'); }
    }
    if (S.flags.reportRestored) { G.show('#song-lock', false); G.show('#song-show', true); }
    if (S.flags.songRead) open();
    on('#song-btn', 'click', open);
  };

  
  handlers['news-article'] = function () {
    $$('.n-fs-btn').forEach(function (b) {
      on(b, 'click', function () {
        $$('.n-fs-btn').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        var c = $('.n-content');
        if (c) c.style.fontSize = b.getAttribute('data-fs') + 'px';
      });
    });
  };

  handlers['search-index'] = function () {
    
    
    
    
    
    var IDX = [
      
      { t: '归栖旅馆官方网站 - 首页', u: 'hotel/', d: '临雾县云栖山南麓老牌旅馆官网缓存，二十三年来接待四方宾客。品牌沿革、客房与员工通道入口。', k: '归栖旅馆 旅馆 酒店 官网 宾馆 品牌沿革 2003 2008 联系方式', cat: 'page', w: 90, gu: 'www.guiqi-hotel.cn/index.html', date: '2026-10-04', src: '归栖旅馆官网' },
      { t: '客房介绍与房价 - 归栖旅馆', u: 'hotel/rooms/', d: '本店现有山景与内景客房共 39 间，四层走廊分布及在线选房。平面图上一处斜线留白格外扎眼。', k: '客房 房型 房价 39间 404 平面图 布草架 归栖旅馆', cat: 'page', w: 78, gu: 'www.guiqi-hotel.cn/rooms.html', date: '2026-10-04', src: '归栖旅馆官网' },
      { t: '住客点评 - 归栖旅馆', u: 'hotel/reviews/', d: '住客对旅馆山景、隔音和前台服务的评价摘录。有人深夜留言提醒“别住 403”。', k: '住客 点评 评价 403 旅馆 酒店', cat: 'page', w: 70, gu: 'www.guiqi-hotel.cn/reviews.html', date: '2026-10-04', src: '归栖旅馆官网' },
      { t: '品牌沿革 - 归栖旅馆', u: 'hotel/history/', d: '2003 年 9 月 16 日开业、2015 年消防复查合格、2017 年翻新等大事记；2014 年条目只有一行“无重大事项”。', k: '品牌 历史 沿革 开业 2003 2008 2014 2015 复查 消防复查 恢复营业 无重大事项', cat: 'page', w: 66, gu: 'www.guiqi-hotel.cn/history.html', date: '2026-10-04', src: '归栖旅馆官网' },
      { t: '2013年第三季度员工消防安全培训签到表', u: 'hotel/notice-2014q3/', d: '归栖旅馆员工消防安全培训签到扫描件（文件名 2014Q3）：前厅部、客房部、工程部工号与签名栏。', k: '签到表 签到 消防 培训 工号 前厅部 林国栋 0414 2014 培训签到', cat: 'news', w: 34, gu: 'www.guiqi-hotel.cn/notice/2014q3.html', date: '2014-07-12', src: '旅馆旧站缓存公告' },
      { t: '2013年「团队风采」：前厅部团队介绍', u: 'hotel/team-2013/', d: '旧官网团队风采缓存页：前厅部夜班领班林国栋，工号 0414，2008 年入职。', k: '林国栋 团队 前厅部 领班 0414 2008 入职 员工', cat: 'page', w: 38, gu: 'www.guiqi-hotel.cn/team/2013-td.html', date: '2013-11-20', src: '旅馆旧站缓存' },
      { t: '客房与房价（2013年6月1日快照）- 网页时光机', u: 'archive/snap-20130601/', d: '时光机保存的 2013 年官网快照：本店共有四十间山景客房，间间有窗；404 无窗静音大床房 ¥168。', k: '2013 快照 时光机 四十间 40间 404 168 房价 有窗 无窗 房型', cat: 'page', w: 76, gu: 'web.linwu-memory.cn/web/20130601/guiqi-hotel.cn/rooms.html', date: '2013-06-01', src: '临雾网页时光机' },
      { t: '关于四层西走廊火情的初步情况说明（06:10 草稿快照）', u: 'archive/snap-20141004/', d: '2014-10-04 06:10 被撤下的草稿：当日凌晨 3 时 38 分许四层西走廊吊顶发生火情，1 名住客宋遥死亡，房号 404。', k: '2014-10-04 06:10 火情 草稿 宋遥 404 死者 火灾 情况说明 一层 配电', cat: 'news', w: 88, gu: 'web.linwu-memory.cn/web/20141004/guiqi-hotel.cn/news/draft.html', date: '2014-10-04', src: '临雾网页时光机' },
      { t: '关于网络不实信息的说明 - 归栖旅馆（2014-10-05 正式公告）', u: 'archive/snap-20141005/', d: '正式辟谣公告：一层配电箱轻微冒烟，未造成人员伤亡；本店现有客房 39 间，从未设 404 号客房。', k: '2014-10-05 辟谣 公告 不实信息 39间 从未设404 一层配电 冒烟 通报', cat: 'news', w: 85, gu: 'web.linwu-memory.cn/web/20141005/guiqi-hotel.cn/news/20141005.html', date: '2014-10-05', src: '临雾网页时光机' },
      { t: '临雾网页时光机首页', u: 'archive/', d: '已保存的归栖旅馆官网历史快照目录：2013-06-01、2014-10-04 06:10、2014-10-05、2015-03-18、2026-10-04，共 5 个快照。', k: '时光机 网页归档 快照 存档 历史缓存 归档 5个快照', cat: 'page', w: 50, gu: 'web.linwu-memory.cn/', date: '2026-10-04', src: '临雾网页时光机' },
      { t: '关于四层西侧整改完成并通过消防复查的公告（2015-03-18 快照）- 归栖旅馆', u: 'archive/snap-20150318/', d: '旅馆公告：称原 404 号隔间已全部拆除并恢复西侧疏散平台，2015-03-16 消防复查同意通过，3 月 18 日恢复营业（39 间）。', k: '2015 复查 消防 整改 验收 恢复营业 404 隔间 拆除 疏散平台 灰门 刷漆 39间 公告', cat: 'news', w: 60, gu: 'web.linwu-memory.cn/web/20150318/guiqi-hotel.cn/news/reopen.html', date: '2015-03-18', src: '临雾网页时光机' },
      { t: '宋遥 · 测绘笔记（博客首页）', u: 'blog/', d: '建筑测绘师宋遥的个人博客，收录归栖旅馆四层实测偏差系列笔记与未公开草稿索引。', k: '宋遥 测绘 博客 笔记 四层 偏差 防火 归栖旅馆', cat: 'page', w: 82, gu: 'blog.linwu.cn/sy_survey/', date: '2014-10-03', src: '临雾博客' },
      { t: '归栖旅馆四层实测偏差（一）：图纸上只有一面墙', u: 'blog/p/4f-survey-01/', d: '现场实测 18.6 平方米，备案图纸只有 2.4 平方米管井；机打单据写 403 静音房，房卡却印着 C404。', k: '宋遥 测绘 18.6 2.4 403 404 C404 图纸 管井 面积', cat: 'page', w: 72, gu: 'blog.linwu.cn/sy_survey/post/20140930.htm', date: '2014-09-30', src: '宋遥 · 测绘笔记' },
      { t: '归栖旅馆四层实测偏差（二）：那间不在图上的房', u: 'blog/p/4f-survey-02/', d: '袋形走道疏散门到安全出口实测 31.6 米，规范上限 22 米；新风回风连通未联动；交接本上的编号 403B。', k: '宋遥 测绘 疏散 31.6 22 9.6 403B 回风 新风 规范 消防', cat: 'page', w: 74, gu: 'blog.linwu.cn/sy_survey/post/20141001.htm', date: '2014-10-01', src: '宋遥 · 测绘笔记' },
      { t: '如果规范只写在纸上 - 宋遥 · 测绘笔记', u: 'blog/p/4f-survey-03/', d: '2014-10-03：门牌被黑漆抹平，布草架和灭火器箱挡住了防火门。先画门，再画墙。', k: '宋遥 门牌 布草架 灭火器箱 灭火器 闭门器 防火门 先画门再画墙 2014-10-03', cat: 'page', w: 70, gu: 'blog.linwu.cn/sy_survey/post/20141003.htm', date: '2014-10-03', src: '宋遥 · 测绘笔记' },
      { t: '员工服务支持系统 OA 登录 - 归栖旅馆', u: 'oa/login/', d: '归栖旅馆内部 PMS / OA 办公系统登录页（只读镜像）。员工请使用个人账号登录。', k: 'OA 登录 员工 系统 账号 密码 内网 林国栋 linguodong 房态 PMS', cat: 'page', w: 36, gu: 'oa.guiqi-hotel.cn/login.asp', date: '2014-09-01', src: '归栖旅馆 OA 镜像' },
      
      { t: '归栖旅馆 403 是不是烧死过人？有知道内情的吗 - 临雾生活网', u: 'bbs/thread-1042/', d: '2016 年雾都茶馆热帖：有人回忆 2014 年十月旅馆火灾，也有人说根本没有 404，注销账号 SY_04 回帖。', k: '403 烧死人 火灾 404 论坛 讨论 SY_04 同学 布草架 归栖旅馆 2014', cat: 'page', w: 80, gu: 'bbs.linwu.cn/read.php?tid=1042', date: '2016-11-02', src: '临雾生活网 · 雾都茶馆' },
      { t: '2013 年在归栖订过“404 无窗房”的举手，说说到底有没有窗 - 临雾生活网', u: 'bbs/thread-1088/', d: '网友回忆 2013 年入住无窗房体验，前厅老员工回帖证实曾挂过“404”门牌、后来改叫内景静音房。', k: '404 无窗房 窗户 2013 前厅小推车 工号 入职 密码 归栖旅馆', cat: 'page', w: 62, gu: 'bbs.linwu.cn/read.php?tid=1088', date: '2021-04-18', src: '临雾生活网' },
      { t: '【更正】2014 年归栖那晚，03:47 那个 119 是我打的 - 临雾生活网', u: 'bbs/thread-1047/', d: '一位自称后厨 0903 的老厨师发帖更正当年报警记录。', k: '119 报警 03:47 03:47:10 后厨 0903 老陈 陈福生 更正 厨师 电话 火灾 归栖', cat: 'page', w: 68, gu: 'bbs.linwu.cn/read.php?tid=1047', date: '2026-11-21', src: '临雾生活网' },
      { t: '2014 年国庆我住过归栖 403：退房时，前台多看了我的房卡一眼 - 临雾生活网', u: 'bbs/thread-1096/', d: '一位 2014 年国庆住 403 的房客回忆：9 月 30 日入住、10 月 3 日 22:10 退房；隔壁几晚一直有人，敲墙会被回敲；退房时前台说“你是 403，不是 404”。', k: '403 房客 404 隔壁 回敲墙 前台 房卡 C404 2014 国庆 退房 22:10 北窗旧客 薄墙', cat: 'page', w: 64, gu: 'bbs.linwu.cn/read.php?tid=1096', date: '2026-11-25', src: '临雾生活网 · 雾都茶馆' },
      
      { t: '临雾县首届柑橘采摘节开幕 周末迎来采摘高峰 - 临雾新闻网', u: 'news/citrus-festival/', d: '金秋十月，橘香满园。南岭乡果园基地里黄澄澄的蜜橘挂满枝头，市民游客提篮采摘，土特产展销台前排起了队。', k: '柑橘 采摘节 橘子 旅游 周末 水果 丰收 临雾 采摘 农家乐', cat: 'news', w: 24, gu: 'www.linwunews.local/2013/1019/citrus.htm', date: '2013-10-19', src: '临雾新闻网' },
      { t: '临雾县文化馆开展广场舞公益培训 丰富群众业余生活 - 临雾新闻网', u: 'news/square-dance/', d: '每到傍晚，文化广场便响起欢快的乐曲声。文化馆老师手把手教居民跳健身舞，动作分成基础组和进阶组。', k: '广场舞 舞蹈 培训 广场舞培训 文化 社区 活动 健身 娱乐 临雾 傍晚', cat: 'news', w: 24, gu: 'www.linwunews.local/2014/0521/dance.htm', date: '2014-05-21', src: '临雾新闻网' },
      { t: '寻味临雾：干豆角焖面、山菌汤与街角的手工葱油饼 - 临雾新闻网', u: 'news/local-food/', d: '临雾美食地图：干豆角焖面吸饱肉汁、山菌汤讲究一个“鲜”字，街角铁板上的手工葱油饼外酥里软。', k: '美食 小吃 临雾美食 焖面 干豆角 山菌汤 葱油饼 早餐 吃什么 本地菜', cat: 'news', w: 24, gu: 'www.linwunews.local/2014/0718/food.htm', date: '2014-07-18', src: '临雾新闻网 · 旅游美食' },
      { t: '临雾县举办住宿业从业人员服务技能培训 - 临雾新闻网', u: 'news/hotel-training/', d: '县旅游主管部门举办住宿业从业人员服务技能培训班，课程涵盖前台接待礼仪、中式铺床实操与游客沟通技巧。', k: '培训 住宿业培训 宾馆酒店培训 酒店培训 旅馆 从业人员 礼仪 服务 客房 行业动态', cat: 'news', w: 26, gu: 'www.linwunews.local/2014/0722/train.htm', date: '2014-07-22', src: '临雾新闻网 · 行业动态' },
      { t: '临雾县开展消防安全宣传进社区活动 居民现场学用灭火器 - 临雾新闻网', u: 'news/fire-community/', d: '消防志愿者服务队走进朝阳社区，教居民“提、拔、握、压”操作干粉灭火器，提醒保持楼道畅通、电动车不进楼道。', k: '消防 安全 灭火器 社区 防火 演练 宣传 用电 楼道 常识', cat: 'news', w: 24, gu: 'www.linwunews.local/2014/0612/fire.htm', date: '2014-06-12', src: '临雾新闻网' },
      { t: '云栖山景区开展秋季防火安全巡查 护林员守住青山 - 临雾新闻网', u: 'news/autumn-patrol/', d: '深秋风干物燥，云栖山护林员沿登山步道清理枯枝落叶，向登山游客发放防火提示卡，提醒烟头不落地。', k: '防火 巡查 森林防火 云栖山 景区 护林员 秋季 云栖山红叶 安全', cat: 'news', w: 22, gu: 'www.linwunews.local/2013/1025/patrol.htm', date: '2013-10-25', src: '临雾新闻网' },
      { t: '临雾县开展宾馆酒店卫生专项检查 守护旅客安心入住 - 临雾新闻网', u: 'news/hygiene-check/', d: '卫生监督部门检查辖区宾馆酒店布草换洗与杯具消毒情况，要求床单被套一客一换、卫生许可证亮证经营。', k: '宾馆 酒店 卫生 检查 布草 床单 消毒 住宿 旅店 客房', cat: 'news', w: 24, gu: 'www.linwunews.local/2013/1114/hygiene.htm', date: '2013-11-14', src: '临雾新闻网' },
      { t: '临雾县云栖山获评省级生态旅游示范区 - 临雾新闻网', u: 'news/yunqi-park/', d: '云栖山凭借森林植被与峡谷溪流景观获评省级生态旅游示范区，山间农家乐和土特产也跟着红火起来。', k: '云栖山 旅游 景区 生态旅游 爬山 登山 景点 临雾 风景', cat: 'news', w: 22, gu: 'www.linwunews.local/2013/0615/park.htm', date: '2013-06-15', src: '临雾新闻网' },
      { t: '云栖山盘山公路路灯全线亮灯 村民夜间出行更安心 - 临雾新闻网', u: 'news/mountain-lights/', d: '盘山公路照明改造工程完工，入夜后一盏盏暖黄色路灯沿山路亮起，村民夜间下山再也不用带手电筒。', k: '路灯 公路 民生 夜路 云栖山 照明 修路 出行 乡村', cat: 'news', w: 20, gu: 'www.linwunews.local/2014/0816/light.htm', date: '2014-08-16', src: '临雾新闻网' },
      { t: '县图书馆暑期新增藏书两千余册 延长开放时间受好评 - 临雾新闻网', u: 'news/library-books/', d: '暑假期间县图书馆新上架文学、历史和科普类图书两千余册，周末闭馆时间延长一小时，方便学生自习。', k: '图书馆 阅读 书籍 藏书 文化 暑假 自习 免费 借阅', cat: 'news', w: 20, gu: 'www.linwunews.local/2013/0713/lib.htm', date: '2013-07-13', src: '临雾新闻网' },
      { t: '返乡青年创办土蜂蜜合作社 带动乡亲们增收致富 - 临雾新闻网', u: 'news/honey-coop/', d: '云栖山北麓青梅村青年返乡养蜂，创办合作社统一蜂种与技术标准，把山里土蜂蜜销往省城。', k: '蜂蜜 土蜂蜜 合作社 创业 乡村 农民 增收 养殖 特产', cat: 'news', w: 20, gu: 'www.linwunews.local/2014/0624/honey.htm', date: '2014-06-24', src: '临雾新闻网' },
      
      { t: '求推荐县城好吃的早餐店，最好是有锅气的那种 - 临雾生活网', u: 'bbs/thread-0906/', d: '周末请外地朋友吃早饭，求推荐现做现卖的老店。楼下推荐了东街豆腐脑、北关干豆角焖面和老街葱油饼。', k: '早餐 早餐店 豆腐脑 油条 焖面 葱油饼 吃饭 小吃 县城 美食', cat: 'page', w: 22, gu: 'bbs.linwu.cn/read.php?tid=0906', date: '2013-09-06', src: '临雾生活网 · 邻里生活' },
      { t: '云栖山红叶这周红了没有？周末想带孩子去爬山 - 临雾生活网', u: 'bbs/thread-1012/', d: '秋天想带娃去云栖山看红叶，街坊建议在溪谷步道走走、套件薄外套，十月中旬颜色最漂亮。', k: '云栖山 红叶 爬山 周末 旅游 孩子 亲子 登山 秋天 风景', cat: 'page', w: 22, gu: 'bbs.linwu.cn/read.php?tid=1012', date: '2013-10-12', src: '临雾生活网 · 邻里生活' },
      { t: '闲置一台老式缝纫机，送给有需要的街坊 - 临雾生活网', u: 'bbs/thread-1035/', d: '家里腾出老式脚踏缝纫机免费自取，帖子下面有年轻裁缝学手借走，邻居还主动借了板车帮忙搬下楼。', k: '缝纫机 闲置 二手 赠送 邻居 街坊 生活 便民 老城', cat: 'page', w: 18, gu: 'bbs.linwu.cn/read.php?tid=1035', date: '2015-11-03', src: '临雾生活网 · 邻里生活' },
      { t: '秦松柏：小宋，老师今年退休了 - 临雾邮箱归档', u: 'mail/view-qin/', d: '一封连续十二年投递失败被退回的信件归档副本，收信地址 sy_survey@linwu.mail。', k: '秦松柏 老师 信 邮件 退信 第12封 十二年 退休 宋遥 邮箱 回信 红薯干', cat: 'page', w: 40, gu: 'mail.linwu.local/archive/qin-songbai.eml', date: '2026-10-04', src: '临雾邮箱镜像' },
      { t: '（定时邮件草稿）妈，我明天回家 - 宋遥 · 临雾邮箱归档', u: 'mail/view-song/', d: '发件人宋遥，原定 2014-10-04 08:00 发出的家书草稿；正文需在归档恢复后由权限校验打开。', k: '宋遥 家书 妈妈 红薯干 定时邮件 草稿 08:00 回家 窗', cat: 'page', w: 34, gu: 'mail.linwu.local/archive/sy_survey-draft.eml', date: '2014-10-03', src: '临雾邮箱镜像' },
      
      { t: '社区消防安全知识常识 - 应急管理部', u: '', ext: 'https://www.mem.gov.cn/kp/shaq/201904/t20190401_366005.shtml', d: '【外部科普收录】火灾发生时的正确逃生方法：保持冷静、低姿前行、湿毛巾捂口鼻、不乘坐电梯、不贪恋财物。', k: '消防常识 消防 火灾 逃生 安全 科普 应急 自救 外部收录', cat: 'news', w: 6, gu: 'https://www.mem.gov.cn/kp/shaq/201904/t20190401_366005.shtml', date: '2019-04-01', src: '应急管理部官网', external: true },
      { t: '在山东武城，他们迈着幸福的舞步 - 国家体育总局', u: '', ext: 'http://www.sport.gov.cn/n20001280/n20001265/n20067706/c30109003/content.html', d: '【外部民生收录】千人广场舞与社区公益教学背后的邻里互助故事，舞步踏响寻常日子的热气腾腾。', k: '广场舞 舞蹈 体育 健身 社区 幸福 生活 邻里 活动 外部收录', cat: 'news', w: 6, gu: 'http://www.sport.gov.cn/n20001280/n20001265/n20067706/c30109003/content.html', date: '', src: '国家体育总局官网 · 外部实时网页', external: true }
    ];

    var q = $('#search-q');
    var out = $('#search-results');
    var tab = 'web';
    try { if (new URLSearchParams(location.search).get('t') === 'news') tab = 'news'; } catch (e) { }

    function setTabs() {
      $$('.sch-tab').forEach(function (a) {
        a.classList.toggle('on', a.getAttribute('data-t') === tab);
      });
    }

    function escReg(s) { return s.replace(/[.*+?^$( )|[\]\\]/g, '\\$&'); }
    function hl(text, term) {
      var esc = G.esc(text);
      var toks = [term.trim()].concat(term.trim().toLowerCase().split(/\s+/)).filter(function (x) { return x && x.length; });
      toks.sort(function (a, b) { return b.length - a.length; });
      var uniq = [];
      toks.forEach(function (t) { if (uniq.map(function (u) { return u.toLowerCase(); }).indexOf(t.toLowerCase()) < 0) uniq.push(t); });
      uniq = uniq.filter(function (t) { return t.length >= 1 && t.length <= 30; }).map(function (t) { return G.esc(t).replace(/[.*+?^$( )|[\]\\]/g, '\\$&'); });
      if (!uniq.length) return esc;
      try { return esc.replace(new RegExp('(' + uniq.join('|') + ')', 'gi'), '<em class="hl">$1</em>'); } catch (e) { return esc; }
    }

    function bigramOk(hay, tk) {
      if (tk.length < 4) return false;
      var total = 0, hit = 0;
      for (var i = 0; i < tk.length - 1; i++) { total++; if (hay.indexOf(tk.slice(i, i + 2)) >= 0) hit++; }
      return total > 0 && hit / total >= 0.7;
    }

    function findMatches(term) {
      var low = term.toLowerCase();
      var toks = term.toLowerCase().split(/\s+/).filter(function (x) { return x.length; });
      if (!toks.length) toks = [low];
      function scoreOf(it) {
        var s = it.w || 10;
        if (it.t.toLowerCase().indexOf(low) >= 0) s += 90;
        if (it.d.toLowerCase().indexOf(low) >= 0) s += 20;
        if (it.u && it.u.toLowerCase().indexOf(low) >= 0) s += 15;
        return s;
      }
      function hayOf(it) { return (it.t + ' ' + it.d + ' ' + it.k + ' ' + it.u).toLowerCase(); }
      var andHits = IDX.filter(function (it) {
        var hay = hayOf(it);
        return toks.every(function (tk) { return hay.indexOf(tk) >= 0; });
      });
      var mode = '';
      var list = andHits;
      if (!list.length) {
        list = IDX.filter(function (it) {
          if (it.external) return false;
          var hay = hayOf(it);
          return toks.some(function (tk) { return hay.indexOf(tk) >= 0; });
        });
        if (list.length) mode = 'or';
      }
      if (!list.length && toks.length === 1 && toks[0].length >= 4) {
        list = IDX.filter(function (it) {
          if (it.external) return false;
          return bigramOk(hayOf(it), toks[0]);
        });
        if (list.length) mode = 'bigram';
      }
      list.sort(function (a, b) { return scoreOf(b) - scoreOf(a); });
      return { all: list, mode: mode };
    }

    function itemHtml(it, term) {
      var url = it.external ? it.ext : (G.ROOT + it.u);
      var attrs = it.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<div class="sr' + (it.external ? ' sr-ext' : '') + '">' +
        '<a class="t" href="' + G.esc(url) + '"' + attrs + '>' + (it.cat === 'news' ? '<span class="sr-tag-news">新闻</span>' : '') + hl(it.t, term) + '</a>' +
        '<div class="d">' + hl(it.d, term) + '</div>' +
        '<div class="u">' + G.esc(it.gu) + (it.external ? ' <span class="sr-ext-pill">外部实时网页 ↗</span>' : '') + '</div>' +
        '<div class="sn">' + (it.date ? G.esc(it.date) + ' · ' : '') + G.esc(it.src) + (it.external ? '' : ' · 镜像快照已收录') + '</div>' +
        '</div>';
    }

    function relatedTerms(term) {
      var t = term.toLowerCase();
      var pool = ['云栖山红叶', '柑橘采摘节', '广场舞培训', '临雾美食', '早餐店'];
      if (/旅馆|酒店|宾馆|归栖/.test(t)) pool = ['云栖山红叶', '柑橘采摘节', '住宿业培训', '宾馆卫生检查', '临雾美食'];
      if (/消防|火灾|火情|安全|培训/.test(t)) pool = ['住宿业培训', '社区消防宣传', '云栖山防火巡查', '消防常识', '宾馆卫生检查'];
      if (/宋遥|测绘|博客/.test(t)) pool = ['宋遥', '403B', '归栖旅馆', '柑橘采摘节', '广场舞培训'];
      return pool;
    }

    function render(term) {
      term = (term || '').trim();
      setTabs();
      renderHistory();
      if (!term) { renderHome(); return; }
      var res = findMatches(term);
      var all = res.all;
      var list = tab === 'news' ? all.filter(function (it) { return it.cat === 'news'; }) : all;
      var h = '';

      if (!list.length) {
        if (tab === 'news' && all.length) {
          h += '<div class="sr-nores-tab">「新闻」频道没有找到与「' + G.esc(term) + '」相关的旧闻，但在「网页」频道找到了 ' + all.length + ' 条相关页面。<a href="?q=' + encodeURIComponent(term) + '&amp;t=web" class="sr-switch-web" id="sr-to-web">切换到「网页」频道查看 →</a></div>';
        } else {
          h += '<div class="sr-empty"><p>抱歉，<b>没有找到</b>与「' + G.esc(term) + '」相关的本地镜像网页。</p>' +
            '<p class="small muted">请检查输入的关键词是否有错别字，或减少一个词后再试。</p>' +
            '<div class="sr-try"><div style="margin-bottom:8px">大家都在搜：</div>' +
            '<a href="?q=云栖山红叶" class="sq">云栖山红叶</a><a href="?q=柑橘" class="sq">柑橘</a><a href="?q=广场舞" class="sq">广场舞</a><a href="?q=美食" class="sq">美食</a><a href="?q=消防" class="sq">消防</a>' +
            '<div class="small muted" style="margin-top:12px">也可以按目录慢慢逛：<a href="' + G.ROOT + 'hotel/">归栖旅馆官网</a> · <a href="' + G.ROOT + 'bbs/">临雾生活网</a> · <a href="' + G.ROOT + 'archive/">网页时光机</a> · <a href="' + G.ROOT + 'desk/">档案员工作台</a></div></div></div>';
        }
      } else {
        var hash = 0;
        for (var i = 0; i < term.length; i++) hash = (hash * 31 + term.charCodeAt(i)) >>> 0;
        var approx = 14000 + (hash % 86000);
        var sec = (0.017 + (hash % 49) / 1000).toFixed(3);
        var extN = list.filter(function (it) { return it.external; }).length;
        var inN = list.length - extN;
        var extraNote = res.mode ? (res.mode === 'bigram' ? ' · 已为您智能匹配相近词' : ' · 已放宽部分关键词限制') : '';
        h += '<div class="sr-stat">找到相关网页约 ' + approx.toLocaleString('en-US') + ' 个，用时 ' + sec + ' 秒 <span class="sr-honest">（本地镜像收录 ' + inN + ' 条' + (extN ? '、外部收录网页 ' + extN + ' 条' : '') + '，均可直接点开' + extraNote + '）</span></div>';
        h += list.map(function (it) { return itemHtml(it, term); }).join('');
        var rels = relatedTerms(term);
        h += '<div class="sr-rel"><b>相关搜索：</b><div class="sr-rel-grid">' + rels.map(function (r) { return '<a class="sq" href="?q=' + encodeURIComponent(r) + '">' + r + '</a>'; }).join('') + '</div></div>';
      }
      out.innerHTML = h;
    }

    function renderHome() {
      var homeItems = IDX.filter(function (it) {
        return ['news/citrus-festival/', 'news/square-dance/', 'news/local-food/', 'news/hotel-training/', 'news/fire-community/'].indexOf(it.u) >= 0;
      });
      out.innerHTML = '<div class="sr-home-hd"><span>本地旧闻与生活资讯 · 随便看看</span><a href="?t=news" class="sr-go-news">进入「新闻」频道 →</a></div>' +
        homeItems.map(function (it) { return itemHtml(it, ''); }).join('') +
        '<div class="sr-home-foot small muted">以上为本地旧闻示例。可输入关键词查询本地网页与旧闻。</div>';
    }

    function renderHistory() {
      var box = $('#search-history'); if (!box) return;
      var hist = (S.searchHistory || []).slice(0, 8);
      if (!hist.length) { box.innerHTML = ''; box.classList.add('hide'); return; }
      box.classList.remove('hide');
      box.innerHTML = '<span class="sh-label">最近检索：</span>' +
        hist.map(function (t) { return '<a class="sh-chip" href="?q=' + encodeURIComponent(t) + '">' + G.esc(t) + '</a>'; }).join('') +
        '<button type="button" class="sh-clear" id="sh-clear">清空记录</button>';
      on('#sh-clear', 'click', function () { G.clearSearchHistory(); renderHistory(); });
    }

    function doSearch(term) {
      term = (term || '').trim();
      q.value = term;
      if (term && !S.flags.tutSearch) { flag('tutSearch'); G.toast('✓ 新手测试第 4 步已记录：完成一次站内搜索。'); }
      if (term) G.addSearchHistory(term);
      render(term);
    }
    
    var curQ = '';
    try { curQ = new URLSearchParams(location.search).get('q') || ''; } catch (e) { }
    if (curQ) doSearch(curQ);
    else { setTabs(); renderHistory(); renderHome(); }
  };
  
  handlers['oa-login'] = function () {
    var next = '';
    try { next = G.safeNext(new URLSearchParams(location.search).get('next')); } catch (e) { }
    if (S.flags.oaLogin) { location.replace(next || G.ROOT + 'oa/'); return; }
    function goLogin() {
      var u = ($('#oa-user').value || '').trim().toLowerCase(), p = ($('#oa-pass').value || '').trim();
      if (!u || !p) { G.setMsg('#oa-msg', '请输入账号和密码。', false); return; }
      G.checkPwd(p, 'oa').then(function (ok) {
        if (ok && u === 'linguodong') { flag('oaLogin'); note('已登录归栖旅馆 OA：林国栋（前台 0414）。'); location.replace(next || G.ROOT + 'oa/'); }
        else G.setMsg('#oa-msg', '账号或密码错误。', false);
      }).catch(function () { G.setMsg('#oa-msg', '登录失败，请重试。', false); });
    }
    on('#oa-btn', 'click', goLogin);
    var p = $('#oa-pass'); if (p) p.addEventListener('keydown', function (e) { if (e.key === 'Enter') goLogin(); });
  };

  
  function oaPage(fn) { return function () { if (!G.requireOa()) return; fn(); }; }

  handlers['oa-index'] = oaPage(function () {
    var entry = $('#oa-review-entry'); if (entry) G.show(entry, reviewReady());
  });

  handlers['oa-pms'] = oaPage(function () {
    function update() {
      var nm = S.name || '（未署名）';
      var gn = $('#pms-ghost-name'); if (gn) gn.textContent = nm;
      if (S.flags.reportRestored || S.flags.nameIn404) {
        if (!S.flags.nameIn404) { flag('nameIn404'); }
        G.show('#pms-404-panel', true);
        var gap = $('#pms-gap'); if (gap) { gap.className = 'pms-room ghost'; gap.innerHTML = '<b>404</b>已入住'; gap.title = '404 · 长包'; }
        var extra = $('#pms-extra-note'); if (extra) extra.textContent = '系统台账另挂 1 间未登记房型（404，见下方）。';
      }
    }
    on('#pms-checkout', 'click', function () { G.setMsg('#pms-msg', '系统提示：404 房不在可退房列表内。房态由账本自动维护，无法人工退房。', false); });
    on('#pms-swap', 'click', function () {
      var nm = S.name || '档案员';
      G.confirmBox({
        title: '更换 404 房登记人',
        text: '确认将 404 房登记人由【' + nm + '】变更为【宋遥】？',
        okText: '确认更换', cancelText: '取消'
      }).then(function (ok) {
        if (!ok) return;
        flag('swapped'); location.replace(G.ROOT + 'endings/checkin/');
      });
    });
    update();
  });

  handlers['oa-pms-admin'] = oaPage(function () {
    if (!S.flags.saw403B) {
      flag('saw403B');
      note('PMS 别名：403B（物理门号 404），住客宋遥，房卡 C404，2014-09-29 入住；打印房号被列宽截断成 403；2014-10-04 22:16 合并入 403，10-05 02:40 隐藏。');
    }
  });

  handlers['oa-pms-history'] = oaPage(function () {
    $$('[data-gj-name]').forEach(function (el) { el.textContent = S.name || '你'; });
    if (!S.flags.pmsHistorySeen) {
      flag('pmsHistorySeen');
      note('404 房历史关联人（2015–2025）：何文彬、赵晓岚、孙明远、李慧敏、顾承安、吴佳宁、蒋一鸣、沈秋白、唐雨欣、罗志远、许知微，共 11 位前夜班档案员，每年一位；2026 年第 12 位是当前操作者。2019 顾承安、2025 许知微记录为“已合并”。');
    }
  });

  handlers['oa-cleanup-final'] = oaPage(function () {
    $$('[data-gj-name]').forEach(function (el) { el.textContent = S.name || '你'; });
  });

  handlers['oa-cleanup-final-result'] = oaPage(function () {
    var box = $('#cf-result');
    if (!box) return;
    var q = {};
    try { var usp = new URLSearchParams(location.search); ['orders', 'names', 'note'].forEach(function (k) { q[k] = usp.get(k) === '1'; }); } catch (e) { }
    if (!S.flags.sharePublished) {
      box.innerHTML = '<h2>复核结果 · 未生成归档记录</h2><p>平台复核：共享档案尚未发布，当前送审未进入归档流程。</p><p class="small"><a class="btn ghost" href="../cleanup/">去清理终端</a> <a class="btn ghost" href="../cleanup-final/">返回送审页</a></p>';
      return;
    }
    if (!(S.flags.workordersSeen && S.flags.pmsHistorySeen && S.flags.handoverRead)) {
      box.innerHTML = '<h2>复核结果 · 材料未调阅完整</h2><p>平台复核：本次送审材料不完整，未生成归档记录。请先核对往期工单、历史关联人与交接说明。</p><p class="small"><a class="btn ghost" href="../../desk/workorders/">往期 12 张工单</a> <a class="btn ghost" href="../pms-history/">历史关联人</a> <a class="btn ghost" href="../../mail/view-handover/">交接说明</a> <a class="btn ghost" href="../cleanup-final/">返回送审页</a></p>';
      return;
    }
    if (!(q.orders && q.names && q.note)) {
      box.innerHTML = '<h2>复核结果 · 公开范围不完整</h2><p>平台复核：送审未通过，未生成归档记录。请完整选择 12 张历年工单、11 位前登记人名单与交接说明三项材料。</p><p class="small"><a class="btn ghost" href="../cleanup-final/">返回送审页重新勾选</a></p>';
      return;
    }
    if (!S.flags.allOrdersSubmitted) {
      flag('allOrdersSubmitted');
      note('补充送审通过：12 张工单、11 位前登记人名单与郑雨桐交接说明一并公开；平台暂停年度结转，为 404 办理历史房号销户。');
    }
    box.innerHTML = '<h2 style="color:#1f5d38">复核通过 · 准予销户</h2>' +
      '<p>平台已收件：历年工单 12 份、历史关联人 11 人、交接说明 1 份。全部材料已写入《404 号房档案与实测图补全记录》公开卷宗。</p>' +
      '<p style="font-family:Consolas,monospace;background:#f2f4f7;padding:10px 12px;font-size:13px;border-radius:4px">[平台回执] 年度结转已暂停；404 房号状态：历史房号 · 已销户；年度核验工单模板 H-2015-04 已停用。</p>' +
      '<p><a class="btn" href="../../endings/checkout/">查看归档记录 · 全部退房 →</a> <a class="btn ghost" href="../../share/record/">回共享档案</a></p>';
  });

  handlers['oa-maintenance'] = oaPage(function () { });

  handlers['oa-maintenance-v1'] = oaPage(function () {
    if (!S.flags.gotWx) {
      flag('gotWx'); G.addEvidence('e1');
      note('WX-20141003-07 v1：LK-400 门禁联动、四层新风消防停机两项测试未通过；郑世昌批示“节后换，先顶住”。');
    }
  });

  handlers['oa-handover'] = oaPage(function () {
    note('交接本：403B 打印显示 403（列宽截断）；备份 ZIP 沿用开业批文日期；CAM-403 慢 7 分钟、CAM-405 准；CH04 报停用仍在通道管理；消控调阅与巡检检验卡有关；分机录音磁带按 10 分钟分卷。');
  });

  handlers['oa-patrol'] = oaPage(function () {
    if (!S.flags.movedBox) note('巡检留档：四层西防火门被灭火器箱顶住，门上有闭门器检验卡。点进详情可查看检验卡特写。');
  });

  handlers['oa-patrol-plate'] = oaPage(function () {
    if (!S.flags.movedBox) {
      flag('movedBox'); flag('gotCctvCode');
      note('四层西防火门闭门器检验卡：记下了“联动维保临时测试码（四位）”与“闭门器弹簧失效，暂用灭火器箱顶门”。该测试码与消控 NVR 临时调阅有关。');
    }
  });

  handlers['oa-access'] = oaPage(function () {
    if (S.flags.gotAccess) {
      var rp = $('#zip-reopen'); if (rp) {
        var cachedA = '';
        try { cachedA = sessionStorage.getItem('gq_access_html') || localStorage.getItem('gq_access_html') || ''; } catch (e) { }
        rp.innerHTML = cachedA
          ? '已解压过，可直接 <a href="' + G.ROOT + 'oa/access-csv/">打开 access_20141003.csv</a>；也可以重新输入口令。'
          : '已解压过；本机缓存已清理，可点击 <a href="' + G.ROOT + 'oa/access-csv/">打开 access_20141003.csv</a> 后重新输入口令查看，或在此重新解包。';
      }
    }
    function unlock() {
      var pwd = $('#zip-pwd').value;
      if (!pwd) { G.setMsg('#zip-msg', '请输入口令。', false); return; }
      G.checkPwd(pwd, 'zip').then(function (ok) {
        if (!ok) { G.setMsg('#zip-msg', '解包失败，口令错误。', false); return null; }
        return G.decrypt(window.__ENC.accessHtml, pwd).then(function (html) {
          try { sessionStorage.setItem('gq_access_html', html); localStorage.setItem('gq_access_html', html); } catch (e) { }
          G.setMsg('#zip-msg', '解压成功：access_20141003.csv（7 条记录 + 运维注释）。正在打开表格…', true);
          if (!S.flags.gotAccess) {
            flag('gotAccess'); G.addEvidence('e2');
            note('门禁原始日志：C404 于 23:41:07 进物理门 404；03:41:20 内侧把手开门 6120ms；03:53:10 再开 4000ms；03:53:14 关上。门内侧可正常开启，不是断电锁死。');
          }
          location.href = G.ROOT + 'oa/access-csv/';
        });
      }).catch(function () { G.setMsg('#zip-msg', '解包失败，请重试。', false); });
    }
    on('#zip-btn', 'click', unlock);
    var i = $('#zip-pwd'); if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock(); });
  });

  handlers['oa-access-csv'] = oaPage(function () {
    var box = $('#zip-result'); if (!box) return;
    var cached = '';
    try { cached = sessionStorage.getItem('gq_access_html') || localStorage.getItem('gq_access_html') || ''; } catch (e) { }
    if (cached) { box.innerHTML = cached; return; }
    box.innerHTML = '<p class="small muted">当前设备尚未解包（或缓存已清除）。可直接在此输入口令重新解包：</p>' +
      '<label class="small">压缩包口令：<input class="field" id="zip-pwd2" placeholder="请输入口令" inputmode="numeric" autocomplete="off" maxlength="12"></label> ' +
      '<button type="button" class="btn" id="zip-btn2">解包并查看</button><div class="msg" id="zip-msg2"></div>' +
      '<p class="small" style="margin-top:10px"><a href="' + G.ROOT + 'oa/access/">← 返回门禁导出包</a></p>';
    function unlock2() {
      var pwd = $('#zip-pwd2') ? $('#zip-pwd2').value : '';
      if (!pwd) { G.setMsg('#zip-msg2', '请输入口令。', false); return; }
      G.checkPwd(pwd, 'zip').then(function (ok) {
        if (!ok) { G.setMsg('#zip-msg2', '解包失败，口令错误。', false); return null; }
        return G.decrypt(window.__ENC.accessHtml, pwd).then(function (html) {
          try { sessionStorage.setItem('gq_access_html', html); localStorage.setItem('gq_access_html', html); } catch (e) { }
          box.innerHTML = '<div class="msg ok">解压成功：access_20141003.csv（7 条记录 + 运维注释）。</div>' + html;
        });
      }).catch(function () { G.setMsg('#zip-msg2', '解包失败，请重试。', false); });
    }
    if (window.__ENC && window.__ENC.accessHtml) {
      on('#zip-btn2', 'click', unlock2);
      var inp = $('#zip-pwd2'); if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock2(); });
    }
  });

handlers['oa-cctv'] = oaPage(function () {
    if (!document.querySelector('#cctv-gate')) return;
    if (S.flags.cctvUnlocked) { location.replace(G.ROOT + 'oa/cctv-time-3/'); return; }
    function tryCode() {
      var v = $('#cctv-code').value;
      G.checkPwd(v, 'cctv').then(function (ok) {
        if (ok) {
          flag('cctvUnlocked');
          note('消控 NVR 调阅口令校验通过（巡检检验卡上的四位测试码），进入监控回放。');
          location.href = G.ROOT + 'oa/cctv-time-3/';
        }
        else G.setMsg('#cctv-msg', '调阅口令错误。', false);
      });
    }
    on('#cctv-btn', 'click', tryCode);
    var ci = $('#cctv-code'); if (ci) ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryCode(); });
  });

  function cctvGuard() {
    if (!G.requireOa()) return false;
    if (!S.flags.cctvUnlocked) { location.replace(G.ROOT + 'oa/cctv/'); return false; }
    return true;
  }

  handlers['oa-cctv-time'] = function () {
    if (!cctvGuard()) return;
    if (S.flags.calibrated) { location.replace(G.ROOT + 'oa/cctv-blind/'); return; }
    on('#sync-btn', 'click', function () {
      var v = parseInt(($('#sync-input').value || '').replace(/[^0-9]/g, ''), 10);
      if (v === 7) {
        flag('calibrated');
        G.setMsg('#sync-msg', '补偿 +7 分钟已应用：CAM-403 已与标准时间对齐。正在刷新机位覆盖图…', true);
        note('CAM-403 时钟慢 7 分钟（标准 03:47:05 时它显示 03:40:05）；补偿 +7 后对齐，露出四层西走廊尽头约 3 米的盲区。');
        location.href = G.ROOT + 'oa/cctv-blind/';
      } else {
        G.setMsg('#sync-msg', '补偿值不对。', false);
      }
    });
    var si = $('#sync-input');
    if (si) si.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#sync-btn').click(); });
  };

  handlers['oa-cctv-blind'] = function () {
    if (!cctvGuard()) return;
    if (!S.flags.calibrated) { location.replace(G.ROOT + 'oa/cctv-time-3/'); }
  };

  handlers['oa-cctv-gap-note'] = function () {
    if (!cctvGuard()) return;
    if (!S.flags.calibrated) { location.replace(G.ROOT + 'oa/cctv-time-3/'); return; }
    if (!S.flags.got1004) {
      flag('got1004');
      note('盲区（门缝特写）：门缝下纸角手写四位数字，“看图，别读屏”；门框侧沿淡铅笔痕 404。该数字与 CH04 恢复调阅有关。');
    }
  };

  handlers['oa-cctv-channels'] = function () {
    if (!cctvGuard()) return;
    G.show('#ch04-active-row', !!S.flags.ch04Unlocked);
  };

  handlers['oa-cctv-channels-all'] = function () {
    if (!cctvGuard()) return;
    if (S.flags.ch04Unlocked) {
      G.show('#ch04-restore', false);
      G.show('#ch04-done', true);
      var st = $('#ch04-video'); if (st) st.innerHTML = '<b>仍有增量录像 · <a href="' + G.ROOT + 'oa/cctv-ch04/">已恢复调阅 · 查看关键帧 →</a></b>';
      return;
    }
    function tryCh04() {
      var v = $('#ch04-input').value;
      G.checkPwd(v, 'ch04').then(function (ok) {
        if (ok) {
          flag('ch04Unlocked');
          note('输入门缝纸角上的四位手写数字，CH04（走廊尽头·门内视角）通道已恢复。');
          G.setMsg('#ch04-msg', '恢复成功：CH04 通道已恢复调阅。', true);
          location.href = G.ROOT + 'oa/cctv-ch04/';
        } else G.setMsg('#ch04-msg', '口令错误。', false);
      });
    }
    on('#ch04-btn', 'click', tryCh04);
    var ci = $('#ch04-input'); if (ci) ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryCh04(); });
  };

  handlers['oa-cctv-ch04'] = function () {
    if (!cctvGuard()) return;
    if (!S.flags.ch04Unlocked) { location.replace(G.ROOT + 'oa/cctv-channels-all/'); return; }
    on('#ch04-save', 'click', function () {
      if (!S.flags.sawCh04) {
        flag('sawCh04'); G.addEvidence('e3');
        note('CH04 关键帧（03:48:12 / 03:52:40 / 03:53:10 / 04:04:19）：消防员被林国栋指向 403；03:53:10 门缝亮了一瞬；04:04:19 后门后再无动静。');
      }
      G.setMsg('#ch04-msg', '关键帧组已归档为证据 ③。', true);
    });
  };

handlers['oa-pabx'] = oaPage(function () {
    if (!S.flags.gotPabx) note('话务详单：选择分机号查询；若查到 404 的主叫记录，可据主叫时间去磁带柜找对应 10 分钟分卷。');
  });

  handlers['oa-pabx-results'] = oaPage(function () {
    var P = window.__PABX || [];
    var out = $('#pabx-out'); if (!out) return;
    var v = '';
    try { v = (new URLSearchParams(location.search).get('ext') || '').trim(); } catch (e) { }
    if (!v) { out.innerHTML = '<p class="small muted">未选择分机号。请返回 <a href="' + G.ROOT + 'oa/pabx/">按分机筛选</a>。</p>'; return; }
    var rows;
    if (v === '404') rows = P.filter(function (r) { return r[1] === '404'; });
    else if (v === '0') rows = P.filter(function (r) { return r[1] === '前台' || r[2] === '0'; });
    else rows = P.filter(function (r) { return r[1] === v; });
    if (!rows.length) { out.innerHTML = '<p class="small muted">分机 ' + G.esc(v) + ' 在该时段没有通话记录。</p>'; G.show('#pabx-take-box', false); return; }
    var html = '<p class="small">筛选：分机 <b>' + G.esc(v) + '</b></p><table class="oa-table"><tr><th>时间</th><th>主叫分机</th><th>被叫</th><th>通话时长</th><th>接听/转接</th><th>备注</th></tr>';
    rows.forEach(function (r) {
      html += '<tr class="' + (r[1] === '404' ? 'hl' : '') + '"><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td><td>' + r[2] + '</td><td><b>' + r[3] + '</b></td><td>' + r[4] + '</td><td>' + r[5] + '</td></tr>';
    });
    html += '</table>';
    if (v === '404') html += '<p class="small" style="margin-top:8px">📌 唯一记录：<b>2014-10-04 03:43:40，主叫分机 404 → 被叫 0（前台），通话时长 01:24（84 秒），0414 接听</b>。按交接本第 7 条：去磁带柜找这段主叫时间所属的 10 分钟分卷。</p>';
    out.innerHTML = html;
    G.show('#pabx-take-box', v === '404');
    on('#pabx-take', 'click', function () {
      if (!S.flags.gotPabx) {
        flag('gotPabx'); G.addEvidence('e4');
        note('话务详单：2014-10-04 03:43:40 分机 404 → 前台 0，通话 01:24（84 秒），0414 接听。对应磁带 TAPE-B（0340–0350）。');
      }
      this.disabled = true; this.textContent = '已收录为证据 ④';
      if (!$('#pabx-take-next')) {
        var p = document.createElement('p'); p.id = 'pabx-take-next'; p.className = 'small';
        p.innerHTML = '→ 去 <a href="' + G.ROOT + 'oa/tapes/">前台磁带录音柜</a> 找 03:43:40 所属时段。';
        $('#pabx-take-box').appendChild(p);
      }
    });
    if (S.flags.gotPabx) { var b = $('#pabx-take'); if (b) { b.disabled = true; b.textContent = '已收录为证据 ④'; } }
  });

  handlers['oa-tapes'] = oaPage(function () {
    if (!S.flags.heardCall) note('磁带柜：8 盘磁带按时段分卷（0300–0310 …）。先查话务详单确认主叫时间，再选对应磁带。');
  });

  handlers['oa-tapes-play'] = function () {
    if (!G.requireOa()) return;
    var player = $('#tape-player'); if (!player) return;
    var t = '';
    try { t = (new URLSearchParams(location.search).get('tape') || '').trim().toUpperCase(); } catch (e) { }
    function renderB() {
      var T = window.__TAPE_B, subsHtml = '';
      T.sub.forEach(function (s, i) {
        var isSy = /宋遥/.test(s.speaker || '');
        subsHtml += '<p data-i="' + i + '" class="' + (isSy ? 'sy' : '') + '"><span class="who">' + G.esc(s.speaker || '·') + '</span>' + G.esc(s.text) + '</p>';
      });
      player.innerHTML = '<div class="player"><b style="color:#f3c977">TAPE-B · 0340–0350 · 分机 404 → 前台 0 · 时长 01:24</b>' +
        '<audio id="tape-audio" controls preload="auto" src="' + assetUrl(T.audio) + '"></audio>' +
        '<div class="subs" id="tape-subs">' + subsHtml + '</div>' +
        '<div class="oa-toolbar" style="margin-top:8px"><button type="button" class="btn ghost" id="tape-done">我已听完（显示逐字稿并归档为证据）</button></div></div>';
      var au = $('#tape-audio'), ps = $$('#tape-subs p'), box = $('#tape-subs');
      function finish() {
        if (!S.flags.heardCall) {
          flag('heardCall'); flag('gotTape'); G.addEvidence('e5');
          note('TAPE-B 录音（01:24）：宋遥报出“是 404，不是 403……门口那个布草架，挪开就是 404”；林国栋答应去挪；最后 11 秒只有忙音和一句“我想回家”。');
        }
        G.setMsg('#tape-msg', '已归档为证据 ⑤。', true);
      }
      au.addEventListener('timeupdate', function () {
        var tcur = au.currentTime, cur = -1;
        for (var i = 0; i < T.sub.length; i++) { if (tcur >= T.sub[i].t) cur = i; else break; }
        ps.forEach(function (p, i) { p.classList.toggle('on', i === cur); });
        if (cur >= 0 && ps[cur] && box) { if (ps[cur].offsetTop > box.scrollTop + box.clientHeight - 60) box.scrollTop = ps[cur].offsetTop - 60; }
      });
      au.addEventListener('ended', finish);
      on('#tape-done', 'click', finish);
    }
    if (!t) {
      player.innerHTML = '<div class="player"><p class="small">未指定磁带。请返回 <a href="' + G.ROOT + 'oa/tapes/">卷柜 A</a> 选择一盘磁带。</p></div>';
      return;
    }
    if (t !== 'B') {
      var info = {
        A: 'TAPE-A（0300–0310）：只有总机交接的拨测音——“喂，喂，四楼西头”——然后是一段沙沙声。',
        C: 'TAPE-C（0350–0400）：几通询问烟味的客房电话，没有你要找的那一通。',
        D: 'TAPE-D（0400–0410）：接线员在喊“四楼西边别走电梯”，背景很乱。',
        E: 'TAPE-E（0310–0320）：空带（未使用）。',
        F: 'TAPE-F（0320–0330）：餐饮部订早餐的录音。',
        G: 'TAPE-G（0410–0420）：消防车到了以后的通话，已经晚了。',
        H: 'TAPE-H（0920–0930）：2014-09-30 供货商询价，放错柜子了。'
      }[t] || '空带。';
      player.innerHTML = '<div class="player"><b style="color:#f3c977">TAPE-' + G.esc(t) + '</b><p class="small" style="color:#b8ab93">' + info + '</p><p class="small" style="color:#7f7666">卷标不对。</p></div>';
      return;
    }
    if (!window.__TAPE_B) {
      player.innerHTML = '<div class="player"><p class="small">⏳ 读取 TAPE-B 磁道…</p></div>';
      var sc = document.createElement('script');
      sc.src = G.ROOT + 'assets/data/tape_b.js';
      sc.onload = renderB;
      sc.onerror = function () { player.innerHTML = '<div class="player"><p class="small">磁带读取失败，请刷新重试。</p></div>'; };
      document.body.appendChild(sc);
    } else renderB();
  };

  var CHAT_CONFESS = '— 林国栋已作证：2014-10-04 03:43:40，他听见宋遥在电话里说“是 404”，但没有纠正消防员。 —';
  var CHAT_LAW_WIN = '……四十四条。“现场工作人员应当立即组织、引导在场人员疏散。”……这一条从我 2008 年进酒店那天起就没变过，不是没人教过我。那晚广播放着“请留在房内”，我一句话都没纠正。你要的那封信，我 2017 年写好了没敢寄——就在 OA 人事草稿箱里。';
  var CHAT_CARDS = [
    {
      id: 1, q: '“我不知道什么 404。打印表上她住的就是 403。你们凭什么说她住 404？”',
      ok: ['e2', 'e6'], need: null,
      win: '（对方沉默了很久）“……好吧。她住的就是 404。打印表把它印成 403 了，房卡也是 C404。”',
      winBy: {
        e2: '（对方沉默了很久）“……门禁读卡器日志……好吧。她住的就是 404。打印表把它印成 403 了，房卡也是 C404。”',
        e6: '（对方沉默了很久）“……那张登记副卡……好吧。她住的就是 404。打印表把它印成 403 了，房卡也是 C404。”'
      },
      lose: '这跟我说的有什么关系？拿能对上的东西来。'
    },
    {
      id: 2, q: '“就算她打来过电话，谁知道她说的哪间房？单子上只有分机号。”',
      ok: ['e4'], need: null,
      win: '（对方输入了很久）“03:43:40，分机 404，01:24……单子只能证明她打了电话，证明不了她说了什么。”',
      lose: '这跟我问的不是一回事。'
    },
    {
      id: 3, q: '“……就算我听见了又怎样？我那时候只是个前台。”',
      ok: ['e5'], need: 'heardCall',
      needMsg: '（对方没有回应。）',
      win: '（很久之后）“……我听见了。她说‘是 404，不是 403，把门口那个布草架挪开就是 404’。我回头看了一眼郑世昌。他冲我摇了下头。消防员已经走出去了。……我欠她一句话，欠了十二年。”',
      lose: '这跟我问的不是一回事。'
    }
  ];
  function chatPushLog(who, text, card) {
    if (!Array.isArray(S.chatLog)) S.chatLog = [];
    S.chatLog.push({ who: who, text: text, card: card || '' });
    G.save();
  }
  function chatHasLogCard(card) {
    for (var i = 0; i < (S.chatLog || []).length; i++) if (S.chatLog[i] && S.chatLog[i].card === card) return true;
    return false;
  }
  function chatEnsureLog() {
    if (!Array.isArray(S.chatLog)) S.chatLog = [];
    var migrated = false;
    CHAT_CARDS.forEach(function (c) {
      if (S.flags['chat' + c.id] && !chatHasLogCard(c.id)) {
        S.chatLog.push({ who: 'me', text: c.q.replace(/^“|”$/g, ''), card: c.id });
        S.chatLog.push({ who: 'them', text: c.win, card: c.id });
        migrated = true;
      }
    });
    if (S.flags.lgdConfess && !S.chatLog.some(function (m) { return m && m.who === 'sys' && m.card === 'confess'; })) {
      S.chatLog.push({ who: 'sys', text: CHAT_CONFESS, card: 'confess' }); migrated = true;
    }
    if (S.flags.law44Done && !chatHasLogCard('law44')) { S.chatLog.push({ who: 'them', text: CHAT_LAW_WIN, card: 'law44' }); migrated = true; }
    if (migrated) G.save();
  }

  handlers['oa-chat'] = oaPage(function () {
    var box = $('#chatbox'), wrap = $('#chat-cards');
    function me(text) {
      var d = document.createElement('div'); d.className = 'chat-msg me';
      d.innerHTML = '<span class="t">档案员 · 今天</span>' + G.esc(text); box.appendChild(d); box.scrollTop = box.scrollHeight;
    }
    function them(text) {
      var d = document.createElement('div'); d.className = 'chat-msg them';
      d.innerHTML = '<span class="t">林国栋（前台 0414）· 已读</span>' + G.esc(text); box.appendChild(d); box.scrollTop = box.scrollHeight;
    }
    function sys(text) {
      var d = document.createElement('div'); d.className = 'chat-msg sys'; d.textContent = text; box.appendChild(d); box.scrollTop = box.scrollHeight;
    }
    chatEnsureLog();
    S.chatLog.forEach(function (m) {
      if (!m || !m.text) return;
      if (m.who === 'me') me(m.text); else if (m.who === 'them') them(m.text); else sys(m.text);
    });
    CHAT_CARDS.forEach(function (c) {
      var div = document.createElement('div'); div.className = 'review'; div.id = 'chcard-' + c.id;
      var opts = '<option value="">— 选择一件你手里的证据 —</option>' + G.EVIDENCE.filter(function (e) { return G.hasEvidence(e.id); }).map(function (e) { return '<option value="' + e.id + '">' + G.esc(e.name) + '</option>'; }).join('');
      div.innerHTML = '<div class="who"><span><b>质询 ' + c.id + '</b></span><span class="small muted">向林国栋出示证据</span></div>' +
        '<div class="body">' + c.q + '</div>' +
        '<form class="oa-toolbar" action="' + G.ROOT + 'oa/chat-ask/" method="get">' +
        '<input type="hidden" name="n" value="' + c.id + '">' +
        '<select class="field" id="ch-sel-' + c.id + '" name="e">' + opts + '</select>' +
        '<button type="submit" class="btn" id="ch-btn-' + c.id + '">出示证据</button></form>' +
        '<div class="msg" id="ch-msg-' + c.id + '"></div>';
      wrap.appendChild(div);
      if (S.flags['chat' + c.id]) {
        $('#ch-sel-' + c.id).disabled = true; $('#ch-btn-' + c.id).disabled = true;
        G.setMsg('#ch-msg-' + c.id, '已质询完毕。', true);
      }
    });
  });

  handlers['oa-chat-ask'] = oaPage(function () {
    var res = $('#chat-ask-result'); if (!res) return;
    var sp = new URLSearchParams(location.search);
    var n = (sp.get('n') || '').trim();
    function bubble(who, text, cls) {
      var label = who === 'me' ? '档案员 · 今天' : (who === 'them' ? '林国栋（前台 0414）· 已读' : '');
      if (who === 'sys') return '<div class="chat-msg sys">' + G.esc(text) + '</div>';
      return '<div class="chat-msg ' + who + '"><span class="t">' + label + '</span>' + G.esc(text) + '</div>';
    }
    chatEnsureLog();
    if (n === '4') {
      var raw = (sp.get('law') || '').trim();
      if (!raw) { res.innerHTML = '<div class="msg err">请输入条款号。</div>'; return; }
      var v = G.normalizeArticle(raw);
      G.checkPwd(v, 'law44').then(function (ok) {
        if (!ok) { res.innerHTML = '<div class="msg err">条款号不对。</div>'; return; }
        var first = !S.flags.law44Done;
        if (first) {
          flag('law44Done');
          chatPushLog('them', CHAT_LAW_WIN, 'law44');
          note('法条质询（第 44 条）突破林国栋心理防线：现行《消防法》第 44 条规定现场工作人员应立即组织、引导疏散；林国栋交出 2017 年未寄出的离职信草稿（已展开在本页下方）。');
        }
        res.innerHTML = '<div class="chatbox">' + bubble('me', '（向他出示《消防法》相关条款：第 ' + v + ' 条）') + bubble('them', CHAT_LAW_WIN) + '</div>' +
          '<div class="msg ok">' + (first ? '✓ 条款已出示。他盯着那句话看了很久。' : '已完成法条质询，可再次输入条款号查看附件。') + '</div>';
        G.decrypt(window.__ENC.law44Letter, v).then(function (html) {
          $('#law44-letter').innerHTML = html; G.show('#law44-letter-box', true);
        }).catch(function () { });
      }).catch(function () { res.innerHTML = '<div class="msg err">无法打开附件，请重试。</div>'; });
      return;
    }
    var c = null;
    for (var i = 0; i < CHAT_CARDS.length; i++) if (String(CHAT_CARDS[i].id) === n) c = CHAT_CARDS[i];
    if (!c) { res.innerHTML = '<div class="msg err">未指定质询。</div>'; return; }
    var qtext = c.q.replace(/^“|”$/g, '');
    var e = (sp.get('e') || '').trim();
    if (!e) { res.innerHTML = '<div class="msg err">先选一件证据。</div>'; return; }
    if (c.ok.indexOf(e) < 0 || (c.need && !S.flags[c.need])) {
      res.innerHTML = '<div class="chatbox">' + bubble('me', qtext) + bubble('them', c.need && c.ok.indexOf(e) >= 0 ? c.needMsg : c.lose) + '</div><div class="msg err">证据不对。</div>';
      return;
    }
    var already = !!S.flags['chat' + c.id];
    var winText = (c.winBy && c.winBy[e]) ? c.winBy[e] : c.win;
    if (!already) {
      flag('chat' + c.id);
      chatPushLog('me', qtext, c.id); chatPushLog('them', winText, c.id);
    }
    var extra = '';
    if (S.flags.chat1 && S.flags.chat2 && S.flags.chat3 && !S.flags.lgdConfess) {
      flag('lgdConfess');
      chatPushLog('sys', CHAT_CONFESS, 'confess');
      note('林国栋承认：2014-10-04 凌晨他听见宋遥在电话里说“是 404，把布草架挪开就是 404”，因郑世昌摇头而没有纠正消防员。他同意在公开档案上签名作证。');
    }
    if (S.flags.lgdConfess) extra = bubble('sys', CHAT_CONFESS);
    res.innerHTML = '<div class="chatbox">' + bubble('me', qtext) + bubble('them', winText) + extra + '</div>' +
      '<div class="msg ok">' + (already ? '此条已质询完毕。' : '✅ 他承认了。') + '</div>';
  });


  handlers['oa-review'] = oaPage(function () {
    timelineDoneSync();
    if (!reviewReady()) { G.show('#rv-lock', true); G.show('#rv-main', false); return; }
    G.show('#rv-lock', false); G.show('#rv-main', true);
    var tlN = reviewTimelineCount(), tlDone = !!S.flags.reviewTimelineDone, evDone = !!S.flags.reviewEvidenceDone;
    var tlStatus = $('#rv-tl-status'), tlLink = $('#rv-tl-link');
    if (tlStatus) {
      tlStatus.textContent = tlDone ? '时间线：3 / 3 段（已完成）' : '时间线：' + tlN + ' / 3 段';
      tlStatus.className = tlDone ? 'rv-done' : 'rv-todo';
    }
    if (tlLink) {
      tlLink.setAttribute('href', firstUnfinishedTimeline());
      tlLink.textContent = tlDone ? '查看完整时间线（12 节点） →' : (tlN ? '继续第 ' + (tlN + 1) + ' 段 →' : '开始时间线重建 →');
    }
    var evStatus = $('#rv-ev-status'), evLink = $('#rv-ev-link');
    if (evStatus) {
      if (!tlDone) { evStatus.textContent = '证据配对：需先完成时间线重建'; evStatus.className = 'rv-todo'; }
      else if (evDone) { evStatus.textContent = '证据配对：已完成（5 / 5 条结论）'; evStatus.className = 'rv-done'; }
      else { evStatus.textContent = '证据配对：未完成'; evStatus.className = 'rv-todo'; }
    }
    if (evLink) { evLink.setAttribute('href', G.ROOT + 'oa/evidence-map/'); evLink.textContent = evDone ? '查看 / 重新核对证据配对 →' : '开始证据—结论配对 →'; }
    var wrap = $('#rv-report-wrap'); if (wrap) G.show(wrap, !!(tlDone && evDone));
    var rvLink = $('#rv-report-link'); if (rvLink) rvLink.textContent = '查看《“10·4”事故复盘报告》 →';
    var prog = $('#rv-prog');
    if (prog) {
      prog.innerHTML = '时间线 <b>' + tlN + ' / 3</b> 段 · 证据—结论配对 <b>' + (evDone ? '1 / 1' : '0 / 1') + '</b> · 复盘总进度 <b>' + ((tlDone ? 1 : 0) + (evDone ? 1 : 0)) + ' / 2</b>' +
        (tlDone && evDone ? '（全部完成，复盘报告已生成；可重新打开核对或打印）' : '（两项均完成后自动生成复盘报告）');
    }
  });

  ['oa-review-timeline', 'oa-review-timeline-2', 'oa-review-timeline-3'].forEach(function (id) {
    handlers[id] = oaPage(function () { if (!reviewReady()) location.replace(G.ROOT + 'oa/review/'); });
  });

  handlers['oa-review-check'] = oaPage(function () {
    var box = $('#rv-check-body'); if (!box) return;
    if (!reviewReady()) {
      box.innerHTML = '<div class="msg err">当前没有可核对的复盘记录。</div><p><a class="btn ghost" href="' + G.ROOT + 'oa/review/">← 返回复盘台</a></p>';
      return;
    }
    var sp = new URLSearchParams(location.search);
    var part = parseInt(sp.get('part') || '0', 10);
    if (!(part >= 1 && part <= 3)) {
      box.innerHTML = '<div class="msg err">当前没有可核对的复盘记录。</div><p><a class="btn ghost" href="' + G.ROOT + 'oa/review/">← 返回复盘台</a></p>';
      return;
    }
    var vals = [sp.get('s1') || '', sp.get('s2') || '', sp.get('s3') || '', sp.get('s4') || ''];
    var correct = ['p' + part + 'a', 'p' + part + 'b', 'p' + part + 'c', 'p' + part + 'd'];
    var uniq = vals.filter(function (v, i) { return v && vals.indexOf(v) === i; });
    var ok = uniq.length === 4 && vals.every(function (v, i) { return v === correct[i]; });
    if (!ok) {
      box.innerHTML = '<div class="msg err">顺序未通过：这一段的时间点还对不上。请回到本段重新排列后再提交。</div>' +
        '<p><a class="btn" href="' + G.ROOT + 'oa/review-timeline' + (part === 1 ? '' : '-' + part) + '/">← 返回第 ' + part + ' 段重排</a> <a class="btn ghost" href="' + G.ROOT + 'oa/review/">返回复盘台</a></p>';
      return;
    }
    var fresh = !S.flags['reviewT' + part];
    flag('reviewT' + part);
    timelineDoneSync();
    var tlN = reviewTimelineCount(), allDone = !!S.flags.reviewTimelineDone;
    if (fresh && !allDone) note('事故复盘：时间线第 ' + part + ' 段（4 个节点）顺序核对通过。');
    if (fresh && allDone) note('事故复盘：时间线第 ' + part + ' 段（4 个节点）顺序核对通过；三段全部完成，12 个时间点已重建。');
    box.innerHTML = '<div class="msg ok">✓ 第 ' + part + ' 段顺序通过。当前已完成 ' + tlN + ' / 3 段。</div>' +
      '<p class="small">' + (allDone ? '三段已全部核对通过，可以查看完整时间线并继续证据—结论配对。' : '其余段落可继续按顺序核对；提交结果只返回是否通过。') + '</p>' +
      '<p><a class="btn" href="' + firstUnfinishedTimeline() + '">' + (allDone ? '查看完整时间线（12 节点） →' : '继续下一段 →') + '</a> <a class="btn ghost" href="' + G.ROOT + 'oa/review/">返回复盘台</a></p>';
  });

  handlers['oa-review-timeline-result'] = oaPage(function () {
    timelineDoneSync();
    var ok = reviewReady() && !!S.flags.reviewTimelineDone;
    G.show('#rv-tl-lock', !ok); G.show('#rv-tl-body', ok);
  });

  handlers['oa-review-evidence-map'] = oaPage(function () {
    var ok = reviewReady() && !!S.flags.reviewTimelineDone;
    G.show('#ev-map-lock', !ok); G.show('#ev-map-main', ok);
  });

  handlers['oa-review-evidence-map-result'] = oaPage(function () {
    var box = $('#ev-map-result-body'); if (!box) return;
    if (!reviewReady() || !S.flags.reviewTimelineDone) {
      box.innerHTML = '<div class="msg err">当前没有可核对的复盘记录。</div><p><a class="btn ghost" href="' + G.ROOT + 'oa/review/">← 返回复盘台</a></p>';
      return;
    }
    var sp = new URLSearchParams(location.search);
    var expected = { c1: ['1-2'], c2: ['5-9'], c3: ['5-6'], c4: ['6-8', '3-8'], c5: ['3-4'] };
    function pairOk(k) {
      var a = parseInt(sp.get(k + 'a') || '0', 10), b = parseInt(sp.get(k + 'b') || '0', 10);
      if (!(a >= 1 && a <= 9 && b >= 1 && b <= 9 && a !== b)) return false;
      return expected[k].indexOf(Math.min(a, b) + '-' + Math.max(a, b)) >= 0;
    }
    var ok = ['c1', 'c2', 'c3', 'c4', 'c5'].every(pairOk);
    var already = !!S.flags.reviewEvidenceDone;
    if (!ok && !already) {
      box.innerHTML = '<div class="msg err">配对未通过：有结论还没有配齐材料，或所选材料与结论对不上。</div>' +
        '<p><a class="btn" href="' + G.ROOT + 'oa/evidence-map/">← 返回重新配对</a> <a class="btn ghost" href="' + G.ROOT + 'oa/review/">返回复盘台</a></p>';
      return;
    }
    if (!already) {
      flag('reviewEvidenceDone');
      note('事故复盘：五条结论与支撑材料配对全部通过；《“10·4”事故复盘报告》已生成，随 LW-2026-0404 卷宗归档。');
    }
    box.innerHTML = '<div class="msg ok">✓ 五条结论与材料配对全部通过：5 / 5。</div>' +
      '<p class="small">《“10·4”事故复盘报告》已生成，并附入归档记录与共享档案发布页。</p>' +
      '<p><a class="btn" href="' + G.ROOT + 'oa/review-report/">查看《“10·4”事故复盘报告》 →</a> <a class="btn ghost" href="' + G.ROOT + 'oa/review/">返回复盘台</a></p>';
  });

  handlers['oa-review-report'] = oaPage(function () {
    var ok = reviewReady() && !!S.flags.reviewTimelineDone && !!S.flags.reviewEvidenceDone;
    G.show('#rv-report-lock', !ok); G.show('#rv-report-body', ok);
    if (ok) {
      fillNames();
      on('#rv-print-btn', 'click', function () { window.print(); });
    }
  });

  handlers['oa-recheck-2015'] = oaPage(function () {
    if (!S.flags.recheckRead) {
      flag('recheckRead');
      note('2015 消防复查验收表：旅馆报告称原 404 隔间已全部拆除、恢复疏散平台；复查组仅查阅报告/照片与走廊外观，验收表写明“落锁、未开门查验、同意通过”。维修班赵德柱 2015-03-17 批注：隔墙没拆，只搬走床板、给灰门刷漆并落锁。');
    }
  });

handlers['oa-records'] = oaPage(function () {
    var reopen = $('#rp-reopen');
    if (S.flags.reportRestored && reopen) reopen.innerHTML = '已调阅过，可直接 <a href="' + G.ROOT + 'oa/records-annex/">打开第 9–11 页电子底稿</a>；也可以重新输入口令。';
    function unlock() {
      var pwd = $('#rp-pwd').value;
      if (!pwd) { G.setMsg('#rp-msg', '请输入口令。', false); return; }
      G.checkPwd(pwd, 'override').then(function (ok) {
        if (!ok) { G.setMsg('#rp-msg', '口令错误。', false); return null; }
        return G.decrypt(window.__ENC.rp, G.normalizeOverride(pwd)).then(function (html) {
          try { sessionStorage.setItem('gq_rp_html', html); } catch (e) { }
          var fresh = !S.flags.reportRestored;
          flag('reportRestored'); flag('nameIn404');
          if (fresh) note('第 9–11 页解封：死者宋遥是 404 房住客；03:52:40 消防员被林国栋指往 403；旅馆在隐患整改、房态管理、应急广播、现场引导四个环节负主要责任。同时，404 房房态卡上出现了你的档案员署名（已入住·长包）——去「房态管理」查看。');
          G.setMsg('#rp-msg', '口令校验通过，正在打开第 9–11 页电子底稿…', true);
          location.href = G.ROOT + 'oa/records-annex/';
        });
      }).catch(function () { G.setMsg('#rp-msg', '无法打开文件，请重试。', false); });
    }
    on('#rp-btn', 'click', unlock);
    var i = $('#rp-pwd'); if (i) i.addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock(); });
  });

  handlers['oa-records-annex'] = oaPage(function () {
    var box = $('#rp-pages'); if (!box) return;
    var cached = '';
    try { cached = sessionStorage.getItem('gq_rp_html') || ''; } catch (e) { }
    if (!cached) {
      box.innerHTML = '<p class="small muted">当前标签页尚未调阅（或缓存已过期）。可直接在此输入覆盖口令重新调阅第 9–11 页：</p>' +
        '<label class="small">覆盖口令：<input class="field" id="rp-pwd2" placeholder="请输入覆盖口令" autocomplete="off" maxlength="24"></label> ' +
        '<button type="button" class="btn" id="rp-btn2">调阅缺页</button><div class="msg" id="rp-msg2"></div>' +
        '<p class="small" style="margin-top:10px"><a href="' + G.ROOT + 'oa/records/">← 返回事故说明归档</a></p>';
      function unlock2() {
        var pwd = $('#rp-pwd2') ? $('#rp-pwd2').value : '';
        if (!pwd) { G.setMsg('#rp-msg2', '请输入口令。', false); return; }
        G.checkPwd(pwd, 'override').then(function (ok) {
          if (!ok) { G.setMsg('#rp-msg2', '口令错误。', false); return null; }
          return G.decrypt(window.__ENC.rp, G.normalizeOverride(pwd)).then(function (html) {
            try { sessionStorage.setItem('gq_rp_html', html); } catch (e) { }
            box.innerHTML = html;
            var gn2 = $('#rp-ghost-name'); if (gn2) gn2.textContent = S.name || '档案员';
          });
        }).catch(function () { G.setMsg('#rp-msg2', '无法打开文件，请重试。', false); });
      }
      if (window.__ENC && window.__ENC.rp) {
        on('#rp-btn2', 'click', unlock2);
        var inp2 = $('#rp-pwd2'); if (inp2) inp2.addEventListener('keydown', function (e) { if (e.key === 'Enter') unlock2(); });
      }
      return;
    }
    box.innerHTML = cached;
    var gn = $('#rp-ghost-name'); if (gn) gn.textContent = S.name || '档案员';
  });

  handlers['oa-restore'] = oaPage(function () {
    if (S.flags.ledgerDone) { location.replace(G.ROOT + 'oa/restore-result/'); return; }
    var PZ = window.__PZ; if (!PZ) return;
    if (!S.ledger || !S.ledger.length) S.ledger = [null, null, null, null];
    var sel = null, slots = $$('.puz-slot'), tray = $('#puz-tray');
    function render() {
      slots.forEach(function (sl, i) {
        var v = S.ledger[i];
        sl.innerHTML = (v === null || v === undefined) ? ['左上', '右上', '左下', '右下'][i] : '<img src="' + assetUrl(PZ.pieces[v]) + '" alt="住宿登记副卡残片">';
      });
      tray.innerHTML = '';
      [1, 3, 0, 2].forEach(function (p) {
        if (S.ledger.indexOf(p) >= 0) return;
        var d = document.createElement('div'); d.className = 'pz' + (sel === p ? ' sel' : ''); d.innerHTML = '<img src="' + assetUrl(PZ.pieces[p]) + '" alt="残片">';
        d.addEventListener('click', function () { sel = p; render(); });
        tray.appendChild(d);
      });
      var complete = S.ledger[0] === 0 && S.ledger[1] === 1 && S.ledger[2] === 2 && S.ledger[3] === 3;
      if (complete) {
        G.setMsg('#puz-msg', '拼合正确！正在打开拼合结果…', true);
        flag('ledgerDone'); G.addEvidence('e6');
        note('住宿登记副卡：房号 404 / 系统别名 403B / 住客宋遥 / 2014-09-29 / 房卡 C404 / 经办林国栋。背面蓝字：“先画门，再画墙。名字要写对。门在哪边，家就在哪边。”');
        location.href = G.ROOT + 'oa/restore-result/';
      } else G.setMsg('#puz-msg', '', true);
    }
    slots.forEach(function (sl, i) {
      sl.addEventListener('click', function () {
        if (sel !== null) {
          for (var k = 0; k < 4; k++) if (S.ledger[k] === sel) S.ledger[k] = null;
          S.ledger[i] = sel; sel = null; G.save(); render();
        } else if (S.ledger[i] !== null && S.ledger[i] !== undefined) {
          S.ledger[i] = null; G.save(); render();
        }
      });
    });
    render();
  });

  handlers['oa-restore-result'] = oaPage(function () {
    if (!S.flags.ledgerDone) { location.replace(G.ROOT + 'oa/restore/'); }
  });

  function cleanupNext() {
    if (!S.flags.cleanupStopped) return 'cleanup';
    if (!S.flags.evidenceLocked) return 'cleanup-step2';
    if (!S.flags.doorPlaced) return 'cleanup-step3';
    if (!S.flags.routeDrawn) return 'cleanup-step4';
    return 'cleanup-step5';
  }
  function cleanupGo(name) { location.replace(G.ROOT + 'oa/' + name + '/'); }
  function cleanupReq() {
    var have = G.EVIDENCE.filter(function (e) { return G.hasEvidence(e.id); }).length;
    var missing = G.EVIDENCE.filter(function (e) { return !G.hasEvidence(e.id); }).map(function (e) { return e.name.slice(0, 1); }).join(' ');
    var items = [
      ['中止自动清理 CLEANUP_404', !!S.flags.cleanupStopped],
      ['6 件原始件全部归档并锁定为只读（' + have + '/6' + (have < 6 ? '，缺 ' + missing : '') + '）', have === 6 && !!S.flags.evidenceLocked],
      ['404 门牌归位 + 房卡 C404 + 覆盖口令', !!S.flags.doorPlaced],
      ['在疏散图上画通到东侧安全出口的线', !!S.flags.routeDrawn]
    ];
    var list = $('#cu-req-list');
    if (list) list.innerHTML = items.map(function (it, i) { return '<li>' + (it[1] ? '✅ ' : '⬜ ') + (i + 1) + '. ' + it[0] + '</li>'; }).join('');
    [1, 2, 3, 4].forEach(function (n) { var card = $('#cu-st' + n); if (card) card.classList.toggle('done', !!items[n - 1][1]); });
    var st5 = $('#st5-btn'); if (st5) st5.disabled = !items.every(function (it) { return it[1]; });
  }
  function cleanupConsole() {
    var pct = 62, bar = $('#cu-bar'), pctEl = $('#cu-pct'), log = $('#cu-log'), statusEl = $('#cu-status');
    if (!bar) return { logln: function () { } };
    function logln(t) { log.textContent += '\n' + t; log.scrollTop = log.scrollHeight; }
    if (S.flags.cleanupStopped) {
      if (statusEl) statusEl.textContent = '已中止（CLEANUP_404 STOPPED）';
      bar.style.width = '0%'; if (pctEl) pctEl.textContent = '0%';
      return { logln: logln };
    }
    var timer = setInterval(function () {
      if (S.flags.cleanupStopped) { clearInterval(timer); return; }
      if (pct < 97) { pct += 1; bar.style.width = pct + '%'; if (pctEl) pctEl.textContent = pct + '%'; }
    }, 1500);
    return { logln: logln };
  }

  handlers['oa-cleanup'] = oaPage(function () {
    var nx = cleanupNext();
    if (nx !== 'cleanup') { cleanupGo(nx); return; }
    var cu = cleanupConsole(); cleanupReq();
    on('#st1-btn', 'click', function () {
      if (S.flags.cleanupStopped) { cleanupGo(cleanupNext()); return; }
      flag('cleanupStopped');
      cu.logln('[23:05:40] >>> 收到中断指令：CLEANUP_404 STOPPED');
      cu.logln('[23:05:40] 自动执行已取消。待归档数据保持在只读缓存中。');
      G.setMsg('#st1-msg', '已中止自动清理。正在进入第 2 步…', true);
      cleanupGo('cleanup-step2');
    });
  });

  handlers['oa-cleanup-step2'] = oaPage(function () {
    var nx = cleanupNext();
    if (nx !== 'cleanup-step2') { cleanupGo(nx); return; }
    cleanupConsole();
    var d = $('#st2-desc'); if (d) d.textContent = '已归档 0 / 6。';
    cleanupReq();
    on('#st2-btn', 'click', function () {
      var have = G.EVIDENCE.filter(function (e) { return G.hasEvidence(e.id); }).length;
      if (have < 6) {
        G.setMsg('#st2-msg', '证据还不齐，缺：' + G.EVIDENCE.filter(function (e) { return !G.hasEvidence(e.id); }).map(function (e) { return e.name; }).join('；'), false);
        return;
      }
      flag('evidenceLocked');
      cleanupGo('cleanup-step3');
    });
  });

  handlers['oa-cleanup-step3'] = oaPage(function () {
    var nx = cleanupNext();
    if (nx !== 'cleanup-step3') { cleanupGo(nx); return; }
    var cu = cleanupConsole(); cleanupReq();
    var chosen = null;
    $$('#st3-choices .map-choice').forEach(function (b) {
      b.addEventListener('click', function () {
        chosen = b.dataset.k;
        $$('#st3-choices .map-choice').forEach(function (x) { x.classList.toggle('sel', x === b); });
      });
    });
    function submit() {
      if (chosen !== 'a') { G.setMsg('#st3-msg', '所填信息有误。', false); return; }
      var card = $('#st3-card').value, pass = $('#st3-pass').value;
      Promise.all([G.checkPwd(card, 'card'), G.checkPwd(pass, 'override')]).then(function (r) {
        if (r[0] && r[1]) {
          flag('doorPlaced');
          cu.logln('[23:06:40] 404 门牌已挂回四层西走廊尽头（403 与 405 之间）；房卡 C404 注销并归还宋遥；覆盖口令校验通过。');
          G.setMsg('#st3-msg', '归位成功：404 门牌已挂回四层西走廊尽头；房卡 C404 已归还宋遥；覆盖口令通过。正在进入第 4 步…', true);
          cleanupGo('cleanup-step4');
        } else G.setMsg('#st3-msg', '所填信息有误。', false);
      });
    }
    on('#st3-btn', 'click', submit);
    ['#st3-card', '#st3-pass'].forEach(function (sel) {
      var el = $(sel); if (!el) return;
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    });
  });

  handlers['oa-cleanup-step4'] = oaPage(function () {
    var nx = cleanupNext();
    if (nx !== 'cleanup-step4') { cleanupGo(nx); return; }
    var cu = cleanupConsole(); cleanupReq();
    var canvas = $('#evac-canvas'), ctx = canvas.getContext('2d');
    
    
    var ROOMS_N = ['405', '406', '407', '408', '409', '410'];
    var ROOMS_S = ['403', '402', '401'];
    var EXIT = { x: 606, y: 190, w: 82, h: 82 };
    function cell(label, x, y, w, h, sub, opt) {
      opt = opt || {};
      ctx.fillStyle = opt.fill || '#ffffff';
      ctx.strokeStyle = opt.stroke || '#9fb0c4';
      ctx.lineWidth = opt.lw || 2;
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = opt.color || '#22364e'; ctx.textAlign = 'center';
      ctx.font = opt.cn ? 'bold 14px "Microsoft YaHei"' : 'bold 16px Consolas, monospace';
      ctx.fillText(label, x + w / 2, y + h / 2 + (sub ? 2 : 5));
      if (sub) { ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#7b8a9b'; ctx.fillText(sub, x + w / 2, y + h / 2 + 22); }
    }
    function drawMap() {
      var W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#eef2f6'; ctx.fillRect(92, 124, 598, 60);
      ctx.strokeStyle = '#9fb0c4'; ctx.lineWidth = 2; ctx.strokeRect(92, 124, 598, 60);
      ROOMS_N.forEach(function (n, i) { cell(n, 104 + i * 97, 36, 93, 80, '客房'); });
      ROOMS_S.forEach(function (n, i) { cell(n, 104 + i * 97, 192, 93, 78, '客房'); });
      cell('电梯厅', 395, 192, 93, 78, '', { fill: '#f0f2f6', color: '#55677c', cn: true });
      ctx.fillStyle = '#dfeaff'; ctx.strokeStyle = '#2f5fc4'; ctx.lineWidth = 3;
      ctx.fillRect(28, 76, 64, 96); ctx.strokeRect(28, 76, 64, 96);
      ctx.fillStyle = '#22364e'; ctx.font = 'bold 16px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText('404', 60, 116);
      ctx.font = '11px "Microsoft YaHei"'; ctx.fillStyle = '#2f5fc4'; ctx.fillText('无窗', 60, 136);
      ctx.fillStyle = '#2f5fc4'; ctx.fillRect(90, 136, 5, 32);
      ctx.fillStyle = '#9aa6b4'; ctx.fillRect(28, 28, 64, 40);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px "Microsoft YaHei"'; ctx.textAlign = 'center';
      ctx.fillText('西侧楼梯间', 60, 45);
      ctx.font = '10px "Microsoft YaHei"'; ctx.fillText('（烟气封堵）', 60, 59);
      ctx.fillStyle = '#2f5fc4'; ctx.font = 'bold 12px "Microsoft YaHei"'; ctx.textAlign = 'center';
      ctx.fillText('404 房门', 60, 214);
      ctx.font = '11px "Microsoft YaHei"';
      ctx.fillText('从蓝圈起笔 ↑', 60, 232);
      ctx.save();
      ctx.beginPath(); ctx.arc(95, 152, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(47,95,196,.20)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2f5fc4'; ctx.stroke();
      ctx.beginPath(); ctx.arc(95, 152, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#2f5fc4'; ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(200,60,40,.85)'; ctx.beginPath(); ctx.moveTo(108, 124); ctx.lineTo(150, 124); ctx.lineTo(129, 142); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a12a1a'; ctx.font = '11px "Microsoft YaHei"'; ctx.textAlign = 'left';
      ctx.fillText('起火吊顶（404 门口）', 156, 139);
      ctx.fillStyle = '#1f7a45'; ctx.fillRect(EXIT.x, EXIT.y, EXIT.w, EXIT.h);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Microsoft YaHei"'; ctx.textAlign = 'center';
      ctx.fillText('东侧楼梯', EXIT.x + EXIT.w / 2, EXIT.y + 28); ctx.fillText('安全出口', EXIT.x + EXIT.w / 2, EXIT.y + 48);
      ctx.font = '10px "Microsoft YaHei"'; ctx.fillText('EXIT ↓', EXIT.x + EXIT.w / 2, EXIT.y + 66);
      ctx.fillStyle = '#8a97a8'; ctx.font = '12px "Microsoft YaHei"'; ctx.textAlign = 'left';
      ctx.fillText('四层平面（2014-10-04 03:41 现状）· 上北下南：北侧 405—410，南侧 403—401 / 电梯厅；西端 404 房门朝东', 26, 291);
    }
    function drawRoute(pts, dashed) {
      if (!pts || !pts.length) return;
      ctx.save();
      ctx.strokeStyle = dashed ? 'rgba(36,71,184,.45)' : '#2447b8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (dashed && ctx.setLineDash) ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke(); ctx.restore();
    }
    function ptFromEvent(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
    }
    var START_PT = { x: 95, y: 152 };
    var AUTO_PTS = [{ x: 95, y: 152 }, { x: 630, y: 152 }, { x: 647, y: 152 }, { x: 647, y: 236 }];
    function inStart(p) { return p.x >= 40 && p.x <= 155 && p.y >= 98 && p.y <= 205; }
    function inExit(p) { return p.x >= EXIT.x - 28 && p.x <= EXIT.x + EXIT.w + 28 && p.y >= EXIT.y - 36 && p.y <= EXIT.y + EXIT.h + 24; }
    function previewArmed() { drawMap(); drawRoute(AUTO_PTS, true); }
    var drawing = false, curPts = [], downPt = null, startArmed = false;
    canvas.addEventListener('pointerdown', function (e) {
      if (S.flags.routeDrawn) return;
      e.preventDefault();
      var p = ptFromEvent(e);
      if (startArmed) {
        startArmed = false;
        if (inExit(p)) { completeRoute(AUTO_PTS.slice()); return; }
      }
      drawing = true; downPt = p;
      curPts = [inStart(p) ? START_PT : p];
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) { } }
      drawMap(); drawRoute(curPts);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = ptFromEvent(e), last = curPts[curPts.length - 1];
      if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) < 2) return;
      curPts.push(p); drawMap(); drawRoute(curPts);
    });
    function completeRoute(pts) {
      var clean = pts.filter(function (p, i) { return i % 3 === 0 || i === pts.length - 1; }).map(function (p) { return { x: Math.round(p.x), y: Math.round(p.y) }; });
      clean[0] = { x: START_PT.x, y: START_PT.y };
      flag('routeDrawn');
      S.route = clean;
      G.save();
      G.setMsg('#evac-msg', '✅ 疏散线画通了：404 房门 → 沿四层走廊向东 → 东侧楼梯间安全出口。正在进入第 5 步…', true);
      cu.logln('[23:06:55] 疏散图已更新：404 房号恢复，疏散路线 404 → 东侧安全出口（0 阻碍）。');
      drawMap(); drawRoute(clean); cleanupReq();
      setTimeout(function () { cleanupGo('cleanup-step5'); }, 700);
    }
    function endDraw(e) {
      if (!drawing) return;
      drawing = false;
      if (e && e.type !== 'pointercancel' && e.clientX != null) curPts.push(ptFromEvent(e));
      var isCancel = !e || e.type === 'pointercancel';
      var moved = downPt ? (Math.abs((e.clientX != null ? (e.clientX - canvas.getBoundingClientRect().left) * canvas.width / canvas.getBoundingClientRect().width : downPt.x) - downPt.x) + Math.abs((e.clientY != null ? (e.clientY - canvas.getBoundingClientRect().top) * canvas.height / canvas.getBoundingClientRect().height : downPt.y) - downPt.y)) : 99;
      var isTap = !isCancel && moved < 10;
      if (isTap) {
        drawMap();
        if (inStart(downPt)) {
          startArmed = true; previewArmed();
          G.setMsg('#evac-msg', '已选中 404 房门起笔点（虚线预览）：现在再点一下右下角绿色「安全出口」框即可自动连线；也可以直接按住拖过去。', true);
        } else {
          G.setMsg('#evac-msg', '请点蓝色起笔圆点（或 404 房门附近）开始画线，也可以从那里按住一路拖到右下角绿色安全出口。', false);
        }
        return;
      }
      var s = curPts[0], t = curPts[curPts.length - 1];
      var startOk = s.x >= 40 && s.x <= 155 && s.y >= 98 && s.y <= 205;
      var endOk = t.x >= EXIT.x - 28 && t.x <= EXIT.x + EXIT.w + 28 && t.y >= EXIT.y - 36 && t.y <= EXIT.y + EXIT.h + 24;
      if (curPts.length < 3 || !startOk) {
        G.setMsg('#evac-msg', '起点再靠左一点：从 404 门边的蓝色「起笔点」圆环附近按住（或先点圆点再点安全出口自动连线）。', false);
        drawMap(); return;
      }
      if (!endOk) {
        G.setMsg('#evac-msg', '终点再往里一点：把线画进右下角绿色「东侧楼梯 · 安全出口」的框里再松手。', false);
        drawMap(); return;
      }
      completeRoute(curPts);
    }
    canvas.addEventListener('pointerup', endDraw);
    canvas.addEventListener('pointercancel', endDraw);
    on('#evac-clear', 'click', function () {
      if (S.flags.routeDrawn) { G.toast('疏散线已归档，不能再擦掉了。'); return; }
      curPts = []; startArmed = false; drawMap(); G.setMsg('#evac-msg', '', true);
    });
    drawMap();
  });

  handlers['oa-cleanup-step5'] = oaPage(function () {
    var nx = cleanupNext();
    if (nx !== 'cleanup-step5') { cleanupGo(nx); return; }
    var cu = cleanupConsole(); cleanupReq();
    if (S.flags.sharePublished) G.show('#st5-orders-link', true);
    on('#st5-btn', 'click', function () {
      if (!(S.flags.cleanupStopped && S.flags.evidenceLocked && S.flags.doorPlaced && S.flags.routeDrawn)) return;
      flag('sharePublished');
      cu.logln('[23:07:00] 公开表格《404 号房档案与实测图补全记录》已发布 → /share/record/');
      location.replace(G.ROOT + 'share/record/');
    });
    on('#bad-btn', 'click', function () {
      G.confirmBox({
        title: '确认无异常并结算尾款',
        text: '确认“无异常”并结算尾款 ¥800？此操作不可撤销。',
        okText: '确认结算', cancelText: '取消', danger: true
      }).then(function (ok) {
        if (!ok) return;
        S.ending = 'notfound'; G.save();
        location.replace(G.ROOT + 'endings/notfound/');
      });
    });
  });

  
  handlers['share-record'] = function () {
    if (!S.flags.sharePublished) { G.show('#sh-locked', true); G.show('#sh-live', false); return; }
    G.show('#sh-locked', false); G.show('#sh-live', true);
    var rvDone = !!(S.flags.reviewTimelineDone && S.flags.reviewEvidenceDone);
    $$('.sh-review-row').forEach(function (tr) { G.show(tr, rvDone); });
    $$('.sh-orders-row').forEach(function (tr) { G.show(tr, !!S.flags.allOrdersSubmitted); });
    var el = $('#sh-online'), n = 1, target = 2847;
    var t = setInterval(function () {
      n = Math.min(target, n + Math.max(1, Math.round(n * 0.4)) + Math.floor(Math.random() * 60));
      el.textContent = n.toLocaleString();
      if (n >= target) {
        el.textContent = '2,847';
        $('#sh-banner').textContent = '📡 2,847 人正在查看 · 412 人正在编辑 · 表格已公开，任何人可打开';
        clearInterval(t);
      }
    }, 360);
  };

  handlers['ending-found'] = function () {
    if (!S.flags.sharePublished) { G.show('#end-main', false); G.show('#end-lock', true); return; }
    if (!S.flags.checkoutDone) { S.ending = 'found'; flag('endingFound'); G.save(); }
    fillNames();
    if (S.flags.chenThreadDone && $('#end-chen-echo')) {
      $('#end-chen-echo').innerHTML = '<p class="q" style="font-size:13px;color:#c9b48c;border-left:2px solid #b08d57;padding-left:10px">（归档附录里还多了一页手写证词：2026 年 11 月 21 日，一位署名「后厨 0903」的老厨师更正——那晚 03:47:10 打进 119 的电话是他打的，他当时喊的是「四楼西头有人」。）</p>';
    }
    var rc = parseInt(S.flags.mailReplyChoice || 0, 10);
    var std = $('#end-qin-standard'), alt2 = $('#end-qin-alt2'), alt3 = $('#end-qin-alt3'), rep = $('#end-qin-reply');
    if (rc === 2) { G.show(std, false); G.show(alt2, true); G.show(alt3, false); }
    else if (rc === 3) { G.show(std, false); G.show(alt2, false); G.show(alt3, true); }
    else {
      G.show(std, true); G.show(alt2, false); G.show(alt3, false);
      if (rc === 1) {
        G.show(rep, true);
        var sal = $('#end-qin-salute'); if (sal) sal.textContent = S.name || '档案员';
      } else { G.show(rep, false); }
    }
    G.show('#end-recheck-echo', !!S.flags.recheckRead);
    G.show('#end-review-appendix', !!(S.flags.reviewTimelineDone && S.flags.reviewEvidenceDone));
    G.show('#end-checkout-echo', !!S.flags.allOrdersSubmitted);
    G.show('#end-next-year', !S.flags.allOrdersSubmitted);
    G.show('#end-to-final', !S.flags.allOrdersSubmitted);
  };
  handlers['ending-checkout'] = function () {
    if (!S.flags.allOrdersSubmitted) { G.show('#end-main', false); G.show('#end-lock', true); return; }
    S.ending = 'checkout'; flag('checkoutDone'); G.save();
    fillNames();
  };
  handlers['ending-notfound'] = function () {
    S.ending = 'notfound'; G.save();
    var nm = S.name || '档案员';
    ['#bad-name', '#bad-name2'].forEach(function (s) { var e = $(s); if (e) e.textContent = nm; });
    var rc = parseInt(S.flags.mailReplyChoice || 0, 10);
    var be = $('#bad-reply-echo');
    if (be) {
      if (rc === 1) { be.textContent = '（你寄出的那封回信也在同一天被原路退回。退信理由：收件地址已停用。）'; be.classList.remove('hide'); }
      else if (rc === 2) { be.textContent = '（只寄出去的两张复印件同样被退回。退信理由：查无此房。）'; be.classList.remove('hide'); }
      else be.classList.add('hide');
    }
  };
  handlers['ending-checkin'] = function () {
    if (!S.flags.nameIn404 && !S.flags.swapped) { G.show('#end-main', false); G.show('#end-lock', true); return; }
    S.ending = 'checkin'; flag('endingCheckin'); G.save();
    var nm = S.name || '档案员';
    var e = $('#ck-name'); if (e) e.textContent = nm;
    try {
      var prev = localStorage.getItem('guiqi404_prev_guest');
      if (prev) { var pe = $('#ck-echo'); pe.textContent = '房态系统里，上一位 404 长包住客的登记记录还留着：「' + prev + '」。有些东西删不干净。'; pe.classList.remove('hide'); }
      localStorage.setItem('guiqi404_prev_guest', nm);
    } catch (err) { }
    var rc = parseInt(S.flags.mailReplyChoice || 0, 10);
    var ce = $('#ck-reply-echo');
    if (ce) {
      if (rc === 1) { ce.textContent = '（你寄出归档说明时留下的寄件人署名，此刻原样出现在 404 房态卡的“登记人”一栏。）'; ce.classList.remove('hide'); }
      else if (rc === 2) { ce.textContent = '（那封只附了复印件的信没有落款，信末却多出了你的名字。）'; ce.classList.remove('hide'); }
      else if (rc === 3) { ce.textContent = '（那封没有寄出的回信，最终仍以你的名字收在了秦老师的遗物里。）'; ce.classList.remove('hide'); }
      else ce.classList.add('hide');
    }
  };

  ready(function () {
    var fn = handlers[page];
    if (fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } }
  });
})();