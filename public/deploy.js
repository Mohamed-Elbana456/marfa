// MARFA deploy screen.
(function () {
  'use strict';

  var state = { projects: [], system: null, currentId: null, es: null, esDeployId: null, pollTimer: null, lang: 'ar', pending: null };

  var I18N = {
    ar: {
      back: 'رجوع للوحة', newTitle: 'اربط ريبو GitHub وانشر',
      newSub: 'الريبو العام بيتحمّل، بيتبني، وبيطلع على لينك شغّال. من غير كارت، ومن غير أي إعداد.',
      repoLabel: 'ريبو GitHub', branchLabel: 'البرانش', nameLabel: 'اسم المشروع', deployBtn: 'انشر',
      projects: 'المشاريع', noProjects: 'مفيش مشاريع لسه.', redeploy: 'انشر تاني',
      tabOverview: 'نظرة عامة', tabLogs: 'السجل', tabDeploys: 'النشرات', tabEnv: 'المتغيّرات', tabSettings: 'الإعدادات',
      limitNote: 'الخادم المجاني 512 ميجا وقرص مؤقت: بيشغّل تطبيقين في نفس الوقت، وأي تطبيق مفيش عليه طلبات ١٠ دقايق بينام وبيرجع أول ما حد يفتحه. أي حاجة بتتكتب على القرص بتضيع مع أول نشر جديد. المواقع الستاتيك مش متأثرة بالحد ده.',
      logIdle: 'مفيش سجل مفتوح.', jumpEnd: 'آخر السجل',
      thCommit: 'الكوميت', thStatus: 'الحالة', thWhen: 'الوقت',
      envNote: 'المتغيّرات دي بتتحط في بيئة البناء والتشغيل. بعد ما تضيف واحد، اضغط «انشر تاني» عشان التطبيق يقراه.',
      add: 'أضف', save: 'احفظ', deleteProject: 'امسح المشروع', serverTitle: 'الخادم',
      confirmYes: 'أكيد، نفّذ', confirmNo: 'إلغاء', needKey: 'اكتب اسم المتغيّر الأول.',
      startCmd: 'أمر التشغيل', buildCmd: 'أمر البناء', outDir: 'مجلد المخرجات',
      live: 'شغّال', failed: 'فشل', building: 'بيتبني', cloning: 'بيتحمّل', starting: 'بيبدأ', queued: 'في الطابور',
      stopped: 'واقف', crashed: 'وقع', superseded: 'اتبدّل', restarting: 'بيرجع', asleep: 'نايم',
      open: 'افتح', logs: 'السجل', rollback: 'رجّع النسخة دي', rollbackConfirm: 'أرجّع النشر لـ',
      copy: 'انسخ', copied: 'اتنسخ',
      now: 'دلوقتي', minuteAgo: 'قبل دقيقة', minsAgo: 'قبل {n} دقايق', hourAgo: 'قبل ساعة', hoursAgo: 'قبل {n} ساعات', dayAgo: 'قبل يوم', daysAgo: 'قبل {n} أيام',
      serverLimit: 'الحد', running: 'شغّالين', memFree: 'ذاكرة متاحة', diskFree: 'مساحة فاضية', uptime: 'شغّال من',
      storeWhere: 'مكان التخزين', storeRemote: 'Supabase', storeDisk: 'قرص الخادم', storePending: 'لسه',
      repo: 'الريبو', kind: 'النوع', port: 'البورت', commit: 'الكوميت', lastDeploy: 'آخر نشر',
      staticSite: 'ستاتيك', nodeApp: 'تطبيق Node',
      creating: 'بيجهّز المشروع…', needRepo: 'اكتب لينك ريبو GitHub الأول.',
      deleted: 'المشروع اتمسح.', saved: 'اتحفظ.', envAdded: 'اتضاف. اضغط «انشر تاني» عشان يشتغل.',
      buildFailed: 'النشر فشل', watching: 'بيتابع السجل…', finished: 'خلص', noLogs: 'افتح نشر من تاب النشرات عشان تشوف السجله.',
      deleteConfirm: 'تمسح المشروع ده وكل نشراته؟',
      notRunning: 'التطبيق مش شغّال دلوقتي. اضغط «انشر تاني».'
    },
    en: {
      back: 'Dashboard', newTitle: 'Connect a GitHub repo and deploy',
      newSub: 'The public repo is downloaded, built, and served on a working link. No card, no setup.',
      repoLabel: 'GitHub repo', branchLabel: 'Branch', nameLabel: 'Project name', deployBtn: 'Deploy',
      projects: 'Projects', noProjects: 'No projects yet.', redeploy: 'Redeploy',
      tabOverview: 'Overview', tabLogs: 'Log', tabDeploys: 'Deploys', tabEnv: 'Environment', tabSettings: 'Settings',
      limitNote: 'The free instance is 512MB with an ephemeral disk: two apps run at once, and an app with no requests for 10 minutes goes to sleep and starts again on the next visit. Anything written to disk is lost on the next deploy. Static sites are not affected by that limit.',
      logIdle: 'No log open.', jumpEnd: 'Jump to end',
      thCommit: 'Commit', thStatus: 'Status', thWhen: 'When',
      envNote: 'These go into the build and run environment. After adding one, press Redeploy so the app reads it.',
      add: 'Add', save: 'Save', deleteProject: 'Delete project', serverTitle: 'Server',
      confirmYes: 'Yes, do it', confirmNo: 'Cancel', needKey: 'Type the variable name first.',
      startCmd: 'Start command', buildCmd: 'Build command', outDir: 'Output dir',
      live: 'live', failed: 'failed', building: 'building', cloning: 'downloading', starting: 'starting', queued: 'queued',
      stopped: 'stopped', crashed: 'crashed', superseded: 'superseded', restarting: 'restarting', asleep: 'asleep',
      open: 'Open', logs: 'Log', rollback: 'Roll back to this', rollbackConfirm: 'Roll back to',
      copy: 'Copy', copied: 'Copied',
      now: 'just now', minuteAgo: 'a minute ago', minsAgo: '{n} min ago', hourAgo: 'an hour ago', hoursAgo: '{n} hours ago', dayAgo: 'a day ago', daysAgo: '{n} days ago',
      serverLimit: 'Limit', running: 'running', memFree: 'memory free', diskFree: 'disk free', uptime: 'up for',
      storeWhere: 'Storage', storeRemote: 'Supabase', storeDisk: 'instance disk', storePending: 'not yet',
      repo: 'Repo', kind: 'Kind', port: 'Port', commit: 'Commit', lastDeploy: 'Last deploy',
      staticSite: 'static', nodeApp: 'Node app',
      creating: 'Setting the project up…', needRepo: 'Paste a GitHub repo link first.',
      deleted: 'Project deleted.', saved: 'Saved.', envAdded: 'Added. Press Redeploy so it takes effect.',
      buildFailed: 'Deploy failed', watching: 'following the log…', finished: 'finished', noLogs: 'Open a deploy from the Deploys tab to see its log.',
      deleteConfirm: 'Delete this project and all its deploys?',
      notRunning: 'The app is not running right now. Press Redeploy.'
    }
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.ar;
    return dict[key] || I18N.en[key] || key;
  }

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  // The dashboard keeps its state in marfa.state.v1; read and write the same
  // key here so switching language on one page holds on the other.
  function readLang() {
    try {
      var raw = JSON.parse(localStorage.getItem('marfa.state.v1') || '{}');
      if (raw && (raw.lang === 'en' || raw.lang === 'ar')) return raw.lang;
    } catch (e) { /* fall through */ }
    try { return localStorage.getItem('marfa_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
  }

  function writeLang(lang) {
    try {
      var raw = JSON.parse(localStorage.getItem('marfa.state.v1') || '{}') || {};
      raw.lang = lang;
      localStorage.setItem('marfa.state.v1', JSON.stringify(raw));
      localStorage.setItem('marfa_lang', lang);
    } catch (e) { /* private mode */ }
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i += 1) nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    var btns = document.querySelectorAll('.lang-sw button');
    for (var j = 0; j < btns.length; j += 1) btns[j].classList.toggle('on', btns[j].getAttribute('data-lang') === state.lang);
    writeLang(state.lang);
    render();
  }

  function api(path, opts) {
    return fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts || {})).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok) throw new Error(body.error || ('HTTP ' + res.status));
        return body;
      });
    });
  }

  function ago(iso) {
    if (!iso) return '';
    var diff = (Date.now() - Date.parse(iso)) / 1000;
    if (diff < 45) return t('now');
    if (diff < 90) return t('minuteAgo');
    if (diff < 3600) return t('minsAgo').replace('{n}', Math.round(diff / 60));
    if (diff < 5400) return t('hourAgo');
    if (diff < 86400) return t('hoursAgo').replace('{n}', Math.round(diff / 3600));
    if (diff < 129600) return t('dayAgo');
    return t('daysAgo').replace('{n}', Math.round(diff / 86400));
  }

  function statusClass(s) {
    if (s === 'live') return 'live';
    if (s === 'failed' || s === 'crashed') return 'failed';
    if (s === 'stopped' || s === 'superseded' || s === 'asleep') return 'stopped';
    return 'building';
  }

  function current() {
    for (var i = 0; i < state.projects.length; i += 1) if (state.projects[i].id === state.currentId) return state.projects[i];
    return null;
  }

  function activeDeploy(p) {
    if (!p) return null;
    for (var i = 0; i < p.deploys.length; i += 1) if (p.deploys[i].id === p.activeDeployId) return p.deploys[i];
    return p.deploys[0] || null;
  }

  function render() {
    renderList();
    renderDetail();
    renderSys();
  }

  function renderList() {
    var box = el('plist');
    el('pcount').textContent = state.projects.length ? String(state.projects.length) : '';
    if (!state.projects.length) { box.innerHTML = '<p class="note" style="padding:8px">' + esc(t('noProjects')) + '</p>'; return; }
    box.innerHTML = state.projects.map(function (p) {
      var d = activeDeploy(p);
      var cls = d ? statusClass(d.status) : 'stopped';
      return '<button class="pitem' + (p.id === state.currentId ? ' on' : '') + '" data-pid="' + esc(p.id) + '">' +
        '<span class="dot ' + cls + '"></span><span class="nm">' + esc(p.name) + '</span></button>';
    }).join('');
  }

  function renderDetail() {
    var p = current();
    el('detail').classList.toggle('hidden', !p);
    if (!p) return;
    var d = activeDeploy(p);
    el('pName').textContent = p.name;
    var pill = el('pStatus');
    pill.textContent = d ? t(d.status) || d.status : '—';
    pill.className = 'pill ' + (d ? statusClass(d.status) : '');
    var url = p.url ? location.origin + p.url : '';
    var link = el('pUrl');
    link.textContent = url;
    link.href = url;
    el('pCommit').textContent = d && d.commit ? d.commit.slice(0, 7) + ' · ' + (d.message || '') : '';

    // overview
    var kv = [
      [t('repo'), p.repo.replace('https://github.com/', '')],
      [t('kind'), d && d.kind ? (d.kind === 'static' ? t('staticSite') : t('nodeApp')) : '—'],
      [t('port'), d && d.port ? String(d.port) : '—'],
      [t('lastDeploy'), d ? ago(d.startedAt) : '—']
    ];
    el('ovKv').innerHTML = kv.map(function (row) {
      return '<div><div class="k">' + esc(row[0]) + '</div><div class="v">' + esc(row[1]) + '</div></div>';
    }).join('');
    var msg = el('ovMsg');
    if (d && d.status === 'failed' && d.error) msg.innerHTML = '<div class="err">' + esc(t('buildFailed')) + ': ' + esc(d.error) + '</div>';
    else if (d && d.status === 'crashed') msg.innerHTML = '<div class="warn">' + esc(t('notRunning')) + '</div>';
    else if (!d) msg.innerHTML = '';
    else msg.innerHTML = '';

    renderDeploys(p);
    renderEnv(p);
    el('sBranch').value = p.branch || '';
    el('sStart').value = p.startCmd || '';
    el('sBuild').value = p.buildCmd || '';
    el('sOut').value = p.outDir || '';
  }

  // Destructive actions swap the button for a confirm/cancel pair instead of
  // calling window.confirm, which some browsers dismiss silently. The confirm
  // is a different element, so the click that opened it cannot also fire it.
  function pendingIs(kind, id) {
    return Boolean(state.pending && state.pending.kind === kind && state.pending.id === id);
  }

  function clearPending() {
    if (!state.pending) return;
    state.pending = null;
    var p = current();
    if (p) { renderDeploys(p); renderEnv(p); }
  }

  function renderDeploys(p) {
    var rows = p.deploys.map(function (d) {
      var actions = '<a class="btn ghost sm" href="/d/' + esc(d.id) + '/" target="_blank" rel="noopener">' + esc(t('open')) + '</a> ' +
        '<button class="btn ghost sm" data-log="' + esc(d.id) + '">' + esc(t('logs')) + '</button>';
      if (d.id !== p.activeDeployId && d.commit) {
        actions += pendingIs('rollback', d.id)
          ? ' <button class="btn sm" data-confirm-rollback="' + esc(d.id) + '">' + esc(t('confirmYes')) + '</button>' +
            ' <button class="btn ghost sm" data-cancel="1">' + esc(t('confirmNo')) + '</button>'
          : ' <button class="btn ghost sm" data-rollback="' + esc(d.id) + '">' + esc(t('rollback')) + '</button>';
      }
      return '<tr><td><span class="commit">' + esc((d.commit || '').slice(0, 7)) + '</span><div class="msg">' + esc(d.message || d.reason || '') + '</div></td>' +
        '<td><span class="pill ' + statusClass(d.status) + '">' + esc(t(d.status) || d.status) + '</span></td>' +
        '<td><span class="when">' + esc(ago(d.startedAt)) + '</span></td>' +
        '<td style="text-align:end;white-space:nowrap">' + actions + '</td></tr>';
    }).join('');
    el('deployRows').innerHTML = rows || '<tr><td colspan="4" class="note">' + esc(t('noProjects')) + '</td></tr>';
  }

  function renderEnv(p) {
    var keys = Object.keys(p.env || {});
    el('envList').innerHTML = keys.length ? keys.map(function (k) {
      var action = pendingIs('env', k)
        ? '<button class="btn sm" data-confirm-delenv="' + esc(k) + '">' + esc(t('confirmYes')) + '</button>' +
          '<button class="btn ghost sm" data-cancel="1">' + esc(t('confirmNo')) + '</button>'
        : '<button class="btn ghost sm" data-delenv="' + esc(k) + '">✕</button>';
      return '<div class="envrow"><span class="k">' + esc(k) + '</span><span class="v">' + esc(p.env[k]) + '</span>' +
        '<span style="display:flex;gap:6px">' + action + '</span></div>';
    }).join('') : '<p class="note">—</p>';
  }

  function renderSys() {
    var s = state.system;
    if (!s) return;
    var gb = function (n) { return (n / (1024 * 1024 * 1024)).toFixed(1) + ' GB'; };
    var mb = function (n) { return Math.round(n / (1024 * 1024)) + ' MB'; };
    var store = s.store && s.store.remote ? t('storeRemote') : t('storeDisk');
    var mem = s.memory && s.memory.limit
      ? mb(s.memory.available) + ' / ' + mb(s.memory.limit)
      : mb(s.memory ? s.memory.available : 0);
    var kv = [
      [t('running'), s.runningApps + ' / ' + s.maxApps],
      [t('memFree'), mem],
      [t('diskFree'), s.disk ? gb(s.disk.free) : '—'],
      [t('uptime'), Math.round(s.uptimeSeconds / 60) + ' min'],
      [t('storeWhere'), store],
      ['node', s.node]
    ];
    el('sysKv').innerHTML = kv.map(function (row) {
      return '<div><div class="k">' + esc(row[0]) + '</div><div class="v">' + esc(row[1]) + '</div></div>';
    }).join('');
  }

  // ---------- log stream ----------

  function openLog(deployId, follow) {
    if (state.es) { state.es.close(); state.es = null; }
    state.esDeployId = deployId;
    var box = el('logBox');
    box.innerHTML = '';
    el('logState').textContent = follow ? t('watching') : '';
    var es = new EventSource('/api/deploys/' + deployId + '/logs');
    state.es = es;
    es.onmessage = function (ev) {
      var entry;
      try { entry = JSON.parse(ev.data); } catch (e) { return; }
      appendLine(entry);
    };
    es.onerror = function () { /* EventSource retries by itself */ };
    if (follow) {
      followDeploy(deployId);
    } else {
      api('/api/deploys/' + deployId).then(function (body) {
        var st = body.deploy && body.deploy.status;
        el('logState').textContent = (t(st) || st || '') + ' · ' + ago(body.deploy && body.deploy.startedAt);
      }).catch(function () { /* leave the chip quiet */ });
    }
  }

  function appendLine(entry) {
    var box = el('logBox');
    var atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 40;
    var div = document.createElement('div');
    div.className = 'l-' + (entry.kind || 'out');
    div.textContent = entry.line;
    box.appendChild(div);
    if (atBottom) box.scrollTop = box.scrollHeight;
  }

  function followDeploy(deployId) {
    clearInterval(state.pollTimer);
    state.pollTimer = setInterval(function () {
      api('/api/deploys/' + deployId).then(function (body) {
        var st = body.deploy && body.deploy.status;
        if (['queued', 'cloning', 'building', 'starting', 'restarting'].indexOf(st) === -1) {
          clearInterval(state.pollTimer);
          el('logState').textContent = t('finished') + ' · ' + (t(st) || st);
          load();
        }
      }).catch(function () { /* keep polling */ });
    }, 1200);
  }

  // ---------- data ----------

  function load() {
    return api('/api/platform').then(function (body) {
      state.projects = body.projects || [];
      state.system = body.system || null;
      if (!state.currentId) {
        var saved = recall().project;
        var exists = saved && state.projects.some(function (p) { return p.id === saved; });
        if (exists) state.currentId = saved;
        else if (state.projects.length) state.currentId = state.projects[0].id;
      }
      render();
    }).catch(function (err) {
      if (String(err.message).indexOf('401') >= 0 || String(err.message).indexOf('signed in') >= 0) location.href = '/';
    });
  }

  function remember() {
    try {
      localStorage.setItem('marfa.deploy.v1', JSON.stringify({ project: state.currentId, pane: state.pane || 'overview' }));
    } catch (e) { /* private mode */ }
  }

  function recall() {
    try { return JSON.parse(localStorage.getItem('marfa.deploy.v1') || '{}') || {}; } catch (e) { return {}; }
  }

  function selectProject(id) {
    state.currentId = id;
    remember();
    render();
  }

  function startDeploy(projectId) {
    return api('/api/projects/' + projectId + '/deploy', { method: 'POST', body: '{}' }).then(function (body) {
      switchPane('logs');
      openLog(body.deployId, true);
      load();
    });
  }

  // ---------- events ----------

  document.addEventListener('click', function (ev) {
    var target = ev.target.closest ? ev.target.closest('[data-pid],[data-pane],[data-log],[data-rollback],[data-confirm-rollback],[data-cancel],[data-delenv],[data-confirm-delenv],.lang-sw button') : null;
    if (!target) return;
    if (target.matches('.lang-sw button')) { state.lang = target.getAttribute('data-lang'); applyLang(); return; }
    if (target.hasAttribute('data-pid')) { selectProject(target.getAttribute('data-pid')); return; }
    if (target.hasAttribute('data-pane')) { switchPane(target.getAttribute('data-pane')); return; }
    if (target.hasAttribute('data-log')) { switchPane('logs'); openLog(target.getAttribute('data-log'), false); return; }
    if (target.hasAttribute('data-rollback')) {
      state.pending = { kind: 'rollback', id: target.getAttribute('data-rollback') };
      var p = current();
      if (p) renderDeploys(p);
      return;
    }
    if (target.hasAttribute('data-confirm-rollback')) {
      var id = target.getAttribute('data-confirm-rollback');
      var proj = current();
      if (!proj) return;
      state.pending = null;
      target.disabled = true;
      api('/api/projects/' + proj.id + '/rollback', { method: 'POST', body: JSON.stringify({ deployId: id }) })
        .then(function (body) { switchPane('logs'); openLog(body.deployId, true); load(); })
        .catch(function (err) { el('ovMsg').innerHTML = '<div class="err">' + esc(err.message) + '</div>'; target.disabled = false; });
      return;
    }
    if (target.hasAttribute('data-cancel')) { clearPending(); return; }
    if (target.hasAttribute('data-delenv')) {
      state.pending = { kind: 'env', id: target.getAttribute('data-delenv') };
      var proj = current();
      if (proj) renderEnv(proj);
      return;
    }
    if (target.hasAttribute('data-confirm-delenv')) {
      var key = target.getAttribute('data-confirm-delenv');
      var owner = current();
      if (!owner) return;
      state.pending = null;
      api('/api/projects/' + owner.id + '/env', { method: 'DELETE', body: JSON.stringify({ key: key }) })
        .then(load)
        .catch(function (err) { el('envMsg').innerHTML = '<div class="err">' + esc(err.message) + '</div>'; });
    }
  });

  function switchPane(name) {
    state.pane = name;
    remember();
    var tabs = document.querySelectorAll('.tabs button');
    for (var i = 0; i < tabs.length; i += 1) tabs[i].classList.toggle('on', tabs[i].getAttribute('data-pane') === name);
    var panes = document.querySelectorAll('.pane');
    for (var j = 0; j < panes.length; j += 1) panes[j].classList.toggle('on', panes[j].id === 'pane-' + name);
  }

  el('createBtn').addEventListener('click', function () {
    var repo = el('repo').value.trim();
    var msg = el('createMsg');
    if (!repo) { msg.innerHTML = '<div class="err">' + esc(t('needRepo')) + '</div>'; return; }
    var btn = el('createBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spin"></span>' + esc(t('creating'));
    msg.innerHTML = '';
    api('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ repo: repo, branch: el('branch').value.trim() || 'main', name: el('name').value.trim() })
    }).then(function (body) {
      state.currentId = body.project.id;
      el('repo').value = ''; el('name').value = '';
      switchPane('logs');
      openLog(body.deployId, true);
      return load();
    }).catch(function (err) {
      msg.innerHTML = '<div class="err">' + esc(err.message) + '</div>';
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t('deployBtn');
    });
  });

  el('redeployBtn').addEventListener('click', function () {
    var p = current();
    if (!p) return;
    el('redeployBtn').disabled = true;
    startDeploy(p.id).catch(function (err) {
      el('ovMsg').innerHTML = '<div class="err">' + esc(err.message) + '</div>';
    }).then(function () { el('redeployBtn').disabled = false; });
  });

  el('envAdd').addEventListener('click', function () {
    var p = current();
    if (!p) return;
    var key = el('envKey').value.trim();
    if (!key) {
      el('envMsg').innerHTML = '<div class="err">' + esc(t('needKey')) + '</div>';
      el('envKey').focus();
      return;
    }
    api('/api/projects/' + p.id + '/env', { method: 'POST', body: JSON.stringify({ key: key, value: el('envVal').value }) })
      .then(function () {
        el('envKey').value = ''; el('envVal').value = '';
        el('envMsg').innerHTML = '<div class="ok">' + esc(t('envAdded')) + '</div>';
        return load();
      }).catch(function (err) { el('envMsg').innerHTML = '<div class="err">' + esc(err.message) + '</div>'; });
  });

  el('saveSettings').addEventListener('click', function () {
    var p = current();
    if (!p) return;
    api('/api/projects/' + p.id + '/settings', {
      method: 'POST',
      body: JSON.stringify({ branch: el('sBranch').value.trim(), startCmd: el('sStart').value.trim(), buildCmd: el('sBuild').value.trim(), outDir: el('sOut').value.trim() })
    }).then(function () { el('setMsg').innerHTML = '<div class="ok">' + esc(t('saved')) + '</div>'; return load(); })
      .catch(function (err) { el('setMsg').innerHTML = '<div class="err">' + esc(err.message) + '</div>'; });
  });

  el('deleteBtn').addEventListener('click', function () {
    var p = current();
    if (!p) return;
    if (!confirm(t('deleteConfirm'))) return;
    api('/api/projects/' + p.id, { method: 'DELETE' }).then(function () {
      state.currentId = null;
      el('setMsg').innerHTML = '<div class="ok">' + esc(t('deleted')) + '</div>';
      return load();
    });
  });

  el('scrollBtn').addEventListener('click', function () {
    var box = el('logBox');
    box.scrollTop = box.scrollHeight;
  });

  // follow the newest deploy automatically when the page opens
  state.lang = readLang();
  applyLang();
  load().then(function () {
    var p = current();
    var d = p && p.deploys[0];
    if (d && ['queued', 'cloning', 'building', 'starting', 'restarting'].indexOf(d.status) >= 0) {
      switchPane('logs');
      openLog(d.id, true);
    }
  });
})();
