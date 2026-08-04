/* ===== 小窝交互逻辑 ===== */
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const store = {
    get: function (k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- HTML 安全转义（防 XSS） ----------
     先还原旧数据的半转义实体，再全量转义，杜绝双重编码绕过：
     输入 <img> / &lt;img&gt; / &amp;lt;img 最终都安全显示为文本 */
  function unEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }
  function esc(s) {
    return unEsc(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 装修设置 ---------- */
  const settings = store.get('cyw_settings', { mood: '今天也要加油鸭 ✿', bgm: 0, bg: 'pink' });

  function applySettings() {
    document.body.dataset.bg = settings.bg;
    $('moodText').textContent = '今日心情：' + settings.mood;
    if (settings.bgm >= 0) CyBGM.setTrack(settings.bgm);
    updateBgmUI();
  }

  /* ---------- 路由 ---------- */
  function go(page) {
    document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
    $('page-' + page).classList.add('active');
    document.querySelectorAll('.navbtn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.page === page);
    });
    if (location.hash !== '#' + page) history.replaceState(null, '', '#' + page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('[data-page]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); go(el.dataset.page); });
  });

  /* ---------- 访客统计 + 脚印 ---------- */
  const visits = store.get('cyw_visits', 0) + 1;
  store.set('cyw_visits', visits);
  const visitTotal = 1519 + visits;
  const lcd = String(visitTotal).padStart(6, '0');
  $('visitCount').textContent = lcd;
  $('visitCount2').textContent = lcd;

  const FP = [
    [320, 402, -8], [336, 388, 6], [318, 372, -6], [336, 358, 8],
    [322, 344, -4], [340, 332, 8], [326, 320, -6], [300, 330, 4],
    [282, 318, -8], [268, 306, 6], [254, 296, -4], [240, 286, 8]
  ];
  (function drawFootprints() {
    const g = $('footprintsG');
    const n = Math.min(visits, FP.length);
    let s = '';
    for (let i = 0; i < n; i++) {
      const p = FP[i];
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="5" ry="2.6" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>';
      s += '<ellipse cx="' + (p[0] + 4) + '" cy="' + (p[1] - 4) + '" rx="2.4" ry="1.6" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')"/>';
    }
    g.innerHTML = s;
  })();

  /* ---------- 最近访客 ---------- */
  const vlist = store.get('cyw_vlist', [
    { n: '罐头黄昏', t: '07-29 22:10' },
    { n: '椰椰冰', t: '07-30 09:31' },
    { n: '雾里看花', t: '07-30 15:47' }
  ]);
  (function addVisitor() {
    const now = new Date();
    const pad = function (x) { return String(x).padStart(2, '0'); };
    const t = pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    const pool = CY.visitorNames.filter(function (n) { return !vlist.some(function (v) { return v.n === n; }); });
    const name = pool.length ? pool[Math.floor(Math.random() * pool.length)] : CY.visitorNames[Math.floor(Math.random() * CY.visitorNames.length)];
    vlist.unshift({ n: name, t: t });
    while (vlist.length > 8) vlist.pop();
    store.set('cyw_vlist', vlist);
    $('visitorList').innerHTML = vlist.slice(0, 6).map(function (v) {
      return '<li><span class="vn">👣 ' + esc(v.n) + '</span><span class="vt">' + esc(v.t) + '</span></li>';
    }).join('');
  })();

  /* ---------- 头像 ---------- */
  $('avatarArt').innerHTML = CY.art.cat;
  $('avatarArt2').innerHTML = CY.art.cat;

  /* ---------- 日记（内置 + 后台新增） ---------- */
  const customDiary = store.get('cyw_diary_custom', []);
  function allDiary() { return customDiary.concat(CY.diary); }

  function diaryCard(d) {
    const html = d.html.replace('__HOUSE__', CY.art.house);
    let body = '<div class="dc-body">' + html + '</div>';
    let veil = '';
    if (d.private) {
      veil = '<div class="lock-veil"><span class="lock-ico">🔒</span><span class="lock-txt">私密日记 · 只有小窝主人能看 ♡</span></div>';
    }
    return '<article class="diary-card' + (d.private ? ' locked' : '') + '">' +
      '<div class="dc-head"><span class="dc-title">' + esc(d.title) + '</span>' +
      '<span class="dc-mood">' + esc(d.mood) + '</span>' +
      '<span class="dc-date">' + esc(d.date) + '</span></div>' +
      body + veil +
      '<div class="dc-tags">' + esc(d.tags) + '</div></article>';
  }

  function renderDiary() {
    const list = allDiary();
    $('diaryList').innerHTML = list.map(diaryCard).join('');
    document.querySelectorAll('.lock-veil').forEach(function (v) {
      v.addEventListener('click', function () { alert('这篇日记被月光锁起来了，只有主人能看 ♡'); });
    });
    $('statDiary').textContent = list.length;
    // 首页最新日志（公开的前2篇）
    const pub = list.filter(function (d) { return !d.private; });
    $('homeDiary').innerHTML = pub.slice(0, 2).map(function (d) {
      const text = d.html.replace(/<[^>]+>/g, '');
      return '<div class="home-entry"><div class="he-title">' + esc(d.mood.split(' ')[0]) + ' ' + esc(d.title) + '</div>' +
        '<div class="he-meta">' + esc(d.date) + ' · ' + esc(d.mood) + '</div>' +
        '<div class="he-text">' + esc(text) + '</div></div>';
    }).join('');
  }
  renderDiary();

  /* ---------- 相册（内置 + 后台上传） ---------- */
  const customAlbum = store.get('cyw_album_custom', []);
  function albumItems(catIdx) {
    return CY.albums[catIdx].items.concat(customAlbum.filter(function (it) { return it.cat === catIdx; }));
  }
  function totalAlbumCount() {
    return CY.albums.reduce(function (s, a) { return s + a.items.length; }, 0) + customAlbum.length;
  }
  $('statAlbum').textContent = totalAlbumCount();

  function artHtml(item, cls) {
    if (item.k) return '<div class="' + cls + '">' + CY.art[item.k] + '</div>';
    return '<div class="' + cls + '"><div class="emoji-art" style="background:' + item.g + '">' + item.e + '</div></div>';
  }

  let curTab = 0;
  function renderTabs() {
    $('albumTabs').innerHTML = CY.albums.map(function (a, i) {
      return '<button class="navbtn' + (i === curTab ? ' active' : '') + '" data-tab="' + i + '">' + esc(a.cat) + ' (' + albumItems(i).length + ')</button>';
    }).join('');
    $('albumTabs').querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { curTab = +b.dataset.tab; renderTabs(); renderAlbum(); });
    });
  }
  function renderAlbum() {
    const items = albumItems(curTab);
    $('albumGrid').innerHTML = items.map(function (it) {
      return '<div class="photo-card" data-cap="' + esc(it.t) + '">' + artHtml(it, 'photo-art') +
        '<div class="photo-cap">' + esc(it.t) + '</div></div>';
    }).join('');
    bindLightbox($('albumGrid'));
  }
  renderTabs(); renderAlbum();

  /* ---------- 涂鸦 ---------- */
  $('doodleGrid').innerHTML = CY.doodles.map(function (it) {
    return '<div class="doodle-card" data-cap="' + esc(it.t) + '">' + artHtml(it, 'doodle-art') +
      '<div class="doodle-cap">✎ ' + esc(it.t) + '</div></div>';
  }).join('');
  bindLightbox($('doodleGrid'));

  /* ---------- 灯箱 ---------- */
  function bindLightbox(container) {
    container.querySelectorAll('[data-cap]').forEach(function (card) {
      card.addEventListener('click', function () {
        const cap = card.dataset.cap;
        const src = card.querySelector('svg');
        if (src) {
          $('lbInner').innerHTML = src.outerHTML;
        } else {
          const em = card.querySelector('.emoji-art');
          $('lbInner').innerHTML = '<div class="lb-emoji" style="background:' + em.style.background + '">' + em.textContent + '</div>';
        }
        $('lbCap').textContent = '♡ ' + cap + ' ♡';
        $('lightbox').classList.add('on');
      });
    });
  }
  $('lbClose').addEventListener('click', function () { $('lightbox').classList.remove('on'); });
  $('lightbox').addEventListener('click', function (e) { if (e.target === $('lightbox')) $('lightbox').classList.remove('on'); });

  /* ---------- 留言板（云优先，SDK 失败自动降级本地） ---------- */
  const guests = store.get('cyw_guest', null) || (function () { store.set('cyw_guest', CY.guestSeed); return CY.guestSeed.slice(); })();
  let cloudMode = false;
  // 云端未就绪时留下的言先进待同步队列，云端就绪后自动补推（弱网/手机不丢留言）
  let pendingSync = [];
  function flushPending() {
    if (!window.CyCloud || !pendingSync.length) return;
    const batch = pendingSync.slice();
    pendingSync = [];
    Promise.all(batch.map(function (p) {
      const doIt = p.type === 'reply'
        ? window.CyCloud.addOwnerReply(p.quote, p.replyTxt, p.createdAt)
        : window.CyCloud.addGuest({ n: p.n, t: p.t, x: p.x });
      return doIt.then(function (rec) {
        const i = guests.indexOf(p.entry);
        if (i >= 0) { guests[i]._id = rec._id; store.set('cyw_guest', guests); }
      }).catch(function () { pendingSync.push(p); }); // 仍失败则保留，下次再试
    }));
  }

  // 云端就绪后：拉取云端留言（空则播种种子留言）
  if (window.CyCloud) {
    window.CyCloud.onReady(function () {
      window.CyCloud.fetchGuests().then(function (list) {
        if (!list.length) {
          if (!store.get('cyw_cloud_seeded', false)) {
            store.set('cyw_cloud_seeded', true);
            return Promise.all(CY.guestSeed.map(function (g) { return window.CyCloud.addGuest(g).catch(function () {}); }))
              .then(function () { return window.CyCloud.fetchGuests(); });
          }
          return [];
        }
        return list;
      }).then(function (list) {
        if (!list) return;
        guests.length = 0;
        list.forEach(function (g) { guests.push(g); });
        cloudMode = true;
        renderGuests();
        flushPending();
      }).catch(function () {});
    });
  }

  const AV_COLORS = ['#ffd9e8', '#e3dcff', '#d6f0e0', '#fff0c9', '#dcefff', '#ffe3d6'];
  function renderGuests() {
    $('statGuest').textContent = guests.length;
    if (!guests.length) { $('guestList').innerHTML = '<div class="guest-empty">还没有留言，来抢沙发 ♡</div>'; $('homeGuest').innerHTML = '<div class="guest-empty">虚位以待～</div>'; return; }
    $('guestList').innerHTML = guests.map(function (g, i) {
      const c = AV_COLORS[i % AV_COLORS.length];
      const emo = esc(g.n) === '匿名' ? '👻' : '✿';
      let reply = '';
      if (g.r) reply = '<div class="g-reply"><b>星眠 回复：</b>' + esc(g.r) + '</div>';
      return '<div class="guest-item"><div class="g-avatar" style="background:' + c + '">' + emo + '</div>' +
        '<div class="g-main"><div class="g-head"><span class="g-name">' + esc(g.n) + '</span><span class="g-time">' + esc(g.t) + '</span></div>' +
        '<div class="g-text' + (g.owner ? ' owner-reply' : '') + '">' + esc(g.x) + '</div>' + reply + '</div></div>';
    }).join('');
    $('homeGuest').innerHTML = guests.slice(0, 3).map(function (g) {
      return '<div class="home-entry"><div class="he-title" style="font-size:12px">' + (esc(g.n) === '匿名' ? '👻' : '✿') + ' ' + esc(g.n) + '</div>' +
        '<div class="he-meta">' + esc(g.t) + '</div><div class="he-text">' + esc(g.x) + '</div></div>';
    }).join('');
  }
  renderGuests();

  const EMOJIS = ['♥', '✿', '☆', '♪', '🌸', '🍓', '🐱', '⭐', '🌙', '🍰'];
  $('emojiRow').innerHTML = EMOJIS.map(function (e) { return '<button type="button">' + e + '</button>'; }).join('');
  $('emojiRow').querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      const ta = $('gbText');
      ta.value += b.textContent;
      ta.focus();
    });
  });

  // 防刷：同一浏览器 30 秒内只能留一条言
  let lastGuestAt = 0;
  $('gbSubmit').addEventListener('click', function () {
    const name = $('gbName').value.trim() || '匿名';
    const text = $('gbText').value.trim();
    if (!text) { alert('写点什么再踩嘛 ♡'); return; }
    const nowMs = Date.now();
    if (nowMs - lastGuestAt < 30000) { alert('不要刷屏哦，歇 30 秒再写嘛 ♡'); return; }
    lastGuestAt = nowMs;
    const now = new Date();
    const pad = function (x) { return String(x).padStart(2, '0'); };
    const t = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    guests.unshift({ n: name, t: t, x: text });
    while (guests.length > 50) guests.pop();
    store.set('cyw_guest', guests);
    $('gbText').value = '';
    renderGuests();
    // 云端同步：总是尝试上云；云端未就绪/失败则进待同步队列，就绪后自动补推
    if (window.CyCloud) {
      const entry = guests[0];
      window.CyCloud.addGuest({ n: entry.n, t: entry.t, x: entry.x }).then(function (g) {
        const i = guests.indexOf(entry);
        if (i >= 0) { guests[i]._id = g._id; store.set('cyw_guest', guests); }
      }).catch(function () {
        pendingSync.push({ type: 'add', entry: entry, n: entry.n, t: entry.t, x: entry.x });
      });
    }
    spawnSpark(window.innerWidth / 2, window.innerHeight / 2, '💌');
  });

  /* ---------- 日历 ---------- */
  (function calendar() {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    let html = '<table class="cal"><caption>' + y + ' 年 ' + (m + 1) + ' 月</caption><tr><th>日</th><th>一</th><th>二</th><th>三</th><th>四</th><th>五</th><th>六</th></tr><tr>';
    for (let i = 0; i < first; i++) html += '<td></td>';
    let col = first;
    for (let d = 1; d <= days; d++) {
      html += '<td' + (d === today ? ' class="today"' : '') + '>' + d + '</td>';
      col++;
      if (col % 7 === 0 && d < days) html += '</tr><tr>';
    }
    html += '</tr></table>';
    $('calendarBox').innerHTML = html;
    const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    $('todayChip').textContent = '📅 ' + (m + 1) + '月' + today + '日 ' + week[now.getDay()];
  })();

  /* ---------- 今日运势（按日期稳定） ---------- */
  (function fortune() {
    const now = new Date();
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    const pool = [
      { s: '★★★★★', t: '超级幸运日！适合把想做的事都做一遍', tag: '오늘 최고 ♡' },
      { s: '★★★★☆', t: '好运在线，记得对重要的人说句温柔的话', tag: '행운 가득' },
      { s: '★★★☆☆', t: '平平淡淡也是礼物，吃个草莓蛋糕犒劳自己', tag: '맛있는 하루' },
      { s: '★★★★☆', t: '灵感爆棚日，涂鸦本和相机都带在身边', tag: '창의력 up!' },
      { s: '★★☆☆☆', t: '慢一点也没关系，今天适合窝在房间里听BGM', tag: '쉬어가기' },
      { s: '★★★★★', t: '会遇到很可爱的事！说不定就有新脚印来你家', tag: '기대해요 ♡' }
    ];
    const f = pool[seed % pool.length];
    $('fortuneBox').innerHTML = '<div class="fortune"><div class="fortune-score">' + f.s + '</div>' +
      '<div class="fortune-txt">' + f.t + '</div>' +
      '<span class="fortune-tag">' + f.tag + '</span></div>';
  })();

  /* ---------- 悬浮挂件 ---------- */
  (function floaters() {
    const layer = $('floatLayer');
    const chars = ['✦', '♥', '♪', '✿', '☆', '❀'];
    const colors = ['#ff9ebb', '#c9a7eb', '#ffd166', '#8ecae6', '#ffb3c7'];
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('span');
      s.className = 'fw';
      s.textContent = chars[i % chars.length];
      s.style.left = (Math.random() * 96) + '%';
      s.style.fontSize = (10 + Math.random() * 12) + 'px';
      s.style.color = colors[i % colors.length];
      s.style.animationDuration = (9 + Math.random() * 10) + 's';
      s.style.animationDelay = (-Math.random() * 12) + 's';
      layer.appendChild(s);
    }
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.className = 'tw';
      s.textContent = '✦';
      s.style.left = (Math.random() * 96) + '%';
      s.style.top = (Math.random() * 90) + '%';
      s.style.fontSize = (8 + Math.random() * 8) + 'px';
      s.style.color = colors[(i + 2) % colors.length];
      s.style.animationDuration = (1.2 + Math.random() * 2) + 's';
      s.style.animationDelay = (-Math.random() * 2) + 's';
      layer.appendChild(s);
    }
  })();

  /* ---------- 点击小爱心 ---------- */
  function spawnSpark(x, y, ch) {
    const chars = ch ? [ch] : ['♥', '✦', '✿', '♪'];
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = chars[Math.floor(Math.random() * chars.length)];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.color = ['#ff6b9d', '#c9a7eb', '#ffd166'][Math.floor(Math.random() * 3)];
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 1000);
  }

  /* ---------- BGM ---------- */
  function updateBgmUI() {
    $('bgmName').textContent = CyBGM.trackName();
    $('bgmPlayBtn').textContent = CyBGM.isPlaying() ? '⏸ 暂停' : '▶ 播放';
    $('eqBars').classList.toggle('on', CyBGM.isPlaying());
  }
  $('bgmPlayBtn').addEventListener('click', function () {
    if (CyBGM.isPlaying()) CyBGM.stop(); else CyBGM.play();
    updateBgmUI();
    hideToast();
  });
  $('bgmNextBtn').addEventListener('click', function () {
    CyBGM.next();
    if (settings.bgm < 0) settings.bgm = CyBGM.trackIndex();
    updateBgmUI();
  });
  $('bgmTopBtn').addEventListener('click', function () {
    if (CyBGM.isPlaying()) CyBGM.stop(); else CyBGM.play();
    updateBgmUI();
    hideToast();
  });

  function hideToast() { $('bgmToast').style.display = 'none'; }

  // 自动播放（被浏览器拦截时，首次点击页面兜底）
  let audioUnlocked = false;
  function tryAutoplay() {
    if (audioUnlocked || settings.bgm < 0) return;
    if (CyBGM.play()) {
      updateBgmUI();
      hideToast();
      audioUnlocked = true;
    }
  }
  if (settings.bgm >= 0) {
    const ok = CyBGM.play();
    if (ok) { updateBgmUI(); }
    // 若被拦截，ctx 处于 suspended，点击任意处恢复
    document.addEventListener('pointerdown', function unlock() {
      tryAutoplay();
    });
    setTimeout(function () {
      if (!audioUnlocked && !CyBGM.isPlaying() && settings.bgm >= 0) {
        $('bgmToast').style.display = 'block';
      }
    }, 800);
  }

  // 点击页面任意处：小爱心 + 解锁音频
  document.addEventListener('pointerdown', function (e) {
    spawnSpark(e.clientX, e.clientY);
  });

  /* ---------- 装修面板 ---------- */
  $('setMood').value = settings.mood;
  $('setBgm').value = String(settings.bgm);
  $('setBg').value = settings.bg;
  $('setSave').addEventListener('click', function () {
    settings.mood = $('setMood').value.trim() || '今天也要加油鸭 ✿';
    settings.bgm = parseInt($('setBgm').value, 10);
    settings.bg = $('setBg').value;
    store.set('cyw_settings', settings);
    applySettings();
    if (settings.bgm >= 0) { CyBGM.play(); }
    updateBgmUI();
    alert('装修完成！小窝焕然一新 ♡');
  });

  /* ---------- 初始路由 ---------- */
  applySettings();
  const hash = location.hash.replace('#', '');
  if (['home', 'diary', 'album', 'doodle', 'guest', 'about', 'admin'].indexOf(hash) >= 0) go(hash);

  /* ================= 主人后台 ================= */
  const ADMIN_KEY = 'cyw_admin_pw';
  let authed = sessionStorage.getItem('cyw_admin_ok') === '1';

  function showAdmin() {
    $('adminGate').style.display = authed ? 'none' : 'block';
    $('adminPanel').style.display = authed ? 'block' : 'none';
    if (authed) renderAdmin();
  }

  $('gateBtn').addEventListener('click', function () {
    const pw = store.get(ADMIN_KEY, '1234');
    if ($('gatePw').value === pw) {
      authed = true;
      sessionStorage.setItem('cyw_admin_ok', '1');
      $('gatePw').value = '';
      showAdmin();
    } else {
      alert('暗号不对哦，再想想 ♡');
    }
  });
  $('gatePw').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('gateBtn').click(); });

  $('logoutBtn').addEventListener('click', function () {
    sessionStorage.removeItem('cyw_admin_ok');
    authed = false;
    go('home');
    showAdmin();
  });

  $('pwBtn').addEventListener('click', function () {
    const v = $('newPw').value.trim();
    if (v.length < 4) { alert('暗号至少 4 位哦'); return; }
    store.set(ADMIN_KEY, v);
    $('newPw').value = '';
    alert('暗号已更新，下次进门用新暗号 ♡');
  });

  /* ----- 日志管理 ----- */
  let editingIdx = -1;
  function pad2(x) { return String(x).padStart(2, '0'); }
  (function initDiaryForm() {
    const n = new Date();
    $('dDate').value = n.getFullYear() + '-' + pad2(n.getMonth() + 1) + '-' + pad2(n.getDate());
  })();

  function renderDiaryAdmin() {
    if (!customDiary.length) {
      $('dAdminList').innerHTML = '<div class="guest-empty">还没有后台发布的日志，写一篇吧 ♡</div>';
      return;
    }
    $('dAdminList').innerHTML = customDiary.map(function (d, i) {
      return '<div class="admin-row"><span class="ar-title">' + (d.private ? '🔒 ' : '') + esc(d.title) + '</span>' +
        '<span class="ar-meta">' + esc(d.date) + '</span>' +
        '<button class="rbtn" data-edit="' + i + '">编辑</button>' +
        '<button class="rbtn" data-del="' + i + '">删除</button></div>';
    }).join('');
    $('dAdminList').querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        const d = customDiary[+b.dataset.edit];
        editingIdx = +b.dataset.edit;
        $('dTitle').value = d.title; $('dMood').value = d.mood; $('dDate').value = d.date;
        $('dTags').value = d.tags; $('dPrivate').checked = !!d.private;
        $('dHtml').value = d.raw || d.html.replace(/<\/p><p>/g, '\n').replace(/<\/?p>/g, '');
        $('dSubmit').textContent = '✿ 保存修改';
        $('dCancel').style.display = 'inline-block';
      });
    });
    $('dAdminList').querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm('确定删掉这篇日志吗？')) return;
        customDiary.splice(+b.dataset.del, 1);
        store.set('cyw_diary_custom', customDiary);
        renderDiary(); renderDiaryAdmin();
      });
    });
  }

  $('dCancel').addEventListener('click', function () {
    editingIdx = -1;
    $('dSubmit').textContent = '✿ 发布日志';
    $('dCancel').style.display = 'none';
  });

  $('dSubmit').addEventListener('click', function () {
    const title = $('dTitle').value.trim();
    const raw = $('dHtml').value.trim();
    if (!title || !raw) { alert('标题和正文都要写哦 ♡'); return; }
    const html = raw.indexOf('<') >= 0 ? raw : raw.split(/\n+/).map(function (l) { return '<p>' + l.replace(/</g, '&lt;') + '</p>'; }).join('');
    const entry = {
      title: title,
      mood: $('dMood').value.trim() || '✿ 日常',
      date: $('dDate').value.trim(),
      tags: $('dTags').value.trim() || '#小窝日常',
      html: html, raw: raw,
      private: $('dPrivate').checked
    };
    if (editingIdx >= 0) customDiary[editingIdx] = entry; else customDiary.unshift(entry);
    store.set('cyw_diary_custom', customDiary);
    editingIdx = -1;
    $('dSubmit').textContent = '✿ 发布日志';
    $('dCancel').style.display = 'none';
    $('dTitle').value = ''; $('dHtml').value = ''; $('dTags').value = ''; $('dPrivate').checked = false;
    renderDiary(); renderDiaryAdmin();
    spawnSpark(window.innerWidth / 2, window.innerHeight / 2, '📖');
  });

  /* ----- 相册管理 ----- */
  $('aArt').innerHTML = Object.keys(CY.art).map(function (k) { return '<option value="' + k + '">' + k + '</option>'; }).join('');
  $('aCat').innerHTML = CY.albums.map(function (a, i) { return '<option value="' + i + '">' + a.cat + '</option>'; }).join('');

  function renderAlbumAdmin() {
    if (!customAlbum.length) {
      $('aAdminList').innerHTML = '<div class="guest-empty">还没有上传的作品 ♡</div>';
      return;
    }
    $('aAdminList').innerHTML = customAlbum.map(function (it, i) {
      return '<div class="admin-row"><span class="ar-title">' + (it.k ? '🧩 ' : (esc(it.e) + ' ')) + esc(it.t) + '</span>' +
        '<span class="ar-meta">' + CY.albums[it.cat].cat + '</span>' +
        '<button class="rbtn" data-adel="' + i + '">删除</button></div>';
    }).join('');
    $('aAdminList').querySelectorAll('[data-adel]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm('确定从相册移除吗？')) return;
        customAlbum.splice(+b.dataset.adel, 1);
        store.set('cyw_album_custom', customAlbum);
        $('statAlbum').textContent = totalAlbumCount();
        renderTabs(); renderAlbum(); renderAlbumAdmin();
      });
    });
  }

  $('aSubmit').addEventListener('click', function () {
    const t = $('aTitle').value.trim();
    if (!t) { alert('给作品起个名字吧 ♡'); return; }
    let item = { t: t, cat: parseInt($('aCat').value, 10) };
    if ($('aType').value === 'px') {
      item.k = $('aArt').value;
    } else {
      const e = $('aEmoji').value.trim();
      if (!e) { alert('表情卡片需要一个表情哦'); return; }
      item.e = e; item.g = $('aGrad').value;
    }
    customAlbum.unshift(item);
    store.set('cyw_album_custom', customAlbum);
    $('aTitle').value = ''; $('aEmoji').value = '';
    $('statAlbum').textContent = totalAlbumCount();
    renderTabs(); renderAlbum(); renderAlbumAdmin();
    spawnSpark(window.innerWidth / 2, window.innerHeight / 2, '🖼️');
  });

  /* ----- 留言管理 ----- */
  function renderGuestAdmin() {
    if (!guests.length) { $('gAdminList').innerHTML = '<div class="guest-empty">还没有留言 ♡</div>'; return; }
    $('gAdminList').innerHTML = guests.map(function (g, i) {
      return '<div class="g-admin-item"><div class="g-head"><span class="g-name">' + esc(g.n) + '</span><span class="g-time">' + esc(g.t) + '</span></div>' +
        '<div class="g-text">' + esc(g.x) + '</div>' +
        '<div class="g-admin-reply"><input type="text" maxlength="100" placeholder="回复这条留言……" data-ri="' + i + '">' +
        '<button class="rbtn primary" data-rsave="' + i + '">回复</button>' +
        (g.owner ? '<button class="rbtn" data-gdel="' + i + '">删除</button>' : '') + '</div></div>';
    }).join('');
    $('gAdminList').querySelectorAll('[data-rsave]').forEach(function (b) {
      b.addEventListener('click', function () {
        const i = +b.dataset.rsave;
        const v = $('gAdminList').querySelector('[data-ri="' + i + '"]').value.trim();
        if (!v) { alert('写点回复内容哦 ♡'); return; }
        const g = guests[i];
        const now = new Date();
        const pad = function (x) { return String(x).padStart(2, '0'); };
        const t = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
        const replyTxt = v;
        const entry = { n: '✦ 星眠', t: t, x: '「' + g.x + '」\n— ✦星眠：' + replyTxt, owner: true, createdAt: (g.createdAt || Date.now()) + 1 };
        guests.unshift(entry);
        while (guests.length > 50) guests.pop();
        store.set('cyw_guest', guests);
        // 云端同步（READONLY 权限：追加一条带引用的新留言）；失败进待同步队列
        if (window.CyCloud) {
          window.CyCloud.addOwnerReply(g.x, replyTxt, g.createdAt).then(function (rec) {
            const idx = guests.indexOf(entry);
            if (idx >= 0) { guests[idx]._id = rec._id; store.set('cyw_guest', guests); }
          }).catch(function () {
            pendingSync.push({ type: 'reply', entry: entry, quote: g.x, replyTxt: replyTxt, createdAt: g.createdAt });
          });
        }
        renderGuests(); renderGuestAdmin();
        spawnSpark(window.innerWidth / 2, window.innerHeight / 2, '💬');
      });
    });
    $('gAdminList').querySelectorAll('[data-gdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm('确定删除这条留言吗？')) return;
        const g = guests[+b.dataset.gdel];
        guests.splice(+b.dataset.gdel, 1);
        store.set('cyw_guest', guests);
        if (window.CyCloud && cloudMode && g && g._id) {
          window.CyCloud.removeGuest(g._id).catch(function () {});
        }
        renderGuests(); renderGuestAdmin();
      });
    });
  }

  function renderAdmin() {
    renderDiaryAdmin();
    renderAlbumAdmin();
    renderGuestAdmin();
  }
  showAdmin();
})();
