/* ===== 小窝云端服务（腾讯云 CloudBase） =====
   留言板数据存云端，全站共享；SDK 未就绪/域名未授权时自动降级为本地存储

   ★ 额度保护（重要）：
   - ENV 为占位符时，云端完全关闭（模板默认安全）
   - OWNER_HOSTS 是"域名白名单"：只有列表里的域名才允许连接云端，
     别人把代码部署到任何其他域名，云端自动关闭，不会占用本环境的免费额度。
   - 二次开发者想启用云端：把 ENV 换成自己的环境 ID，
     并把 OWNER_HOSTS 改成自己的域名，或改为空数组 []（表示不限制域名）。 */
window.CyCloud = (function () {
  var ENV = 'minihome-d2g0q4ftc7c48c138';   // ← 你的云开发环境 ID（模板占位符：your-env-id-here）
  var COLL = 'guestbook';                   // 数据库集合名（需在控制台手动创建）
  var OWNER_HOSTS = ['nn3aa9.github.io'];   // ← 允许连接云端的主机白名单（空数组 [] = 任何域名都允许）
  // 客户端 Publishable Key（Web 端前端凭证，设计上公开可写在前端代码里）
  var API_KEY = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjlkMWRjMzFlLWI0ZDAtNDQ4Yi1hNzZmLWIwY2M2M2Q4MTQ5OCJ9.eyJpc3MiOiJodHRwczovL21pbmlob21lLWQyZzBxNGZ0YzdjNDhjMTM4LmFwLXNoYW5naGFpLnRjYi1hcGkudGVuY2VudGNsb3VkYXBpLmNvbSIsInN1YiI6ImFub24iLCJhdWQiOiJtaW5paG9tZS1kMmcwcTRmdGM3YzQ4YzEzOCIsImV4cCI6NDA4OTUyMDM4MSwiaWF0IjoxNzg1ODM3MTgxLCJub25jZSI6IkFkS2E2ZzJRUnNhV3B3aWFSN0JDcEEiLCJhdF9oYXNoIjoiQWRLYTZnMlFSc2FXcHdpYVI3QkNwQSIsIm5hbWUiOiJBbm9ueW1vdXMiLCJzY29wZSI6ImFub255bW91cyIsInByb2plY3RfaWQiOiJtaW5paG9tZS1kMmcwcTRmdGM3YzQ4YzEzOCIsIm1ldGEiOnsicGxhdGZvcm0iOiJQdWJsaXNoYWJsZUtleSJ9LCJ1c2VyX3R5cGUiOiIiLCJjbGllbnRfdHlwZSI6ImNsaWVudF91c2VyIiwiaXNfc3lzdGVtX2FkbWluIjpmYWxzZX0.DWHi3WCgS6IiU7c6Z35C-1fsD0Gyni0BoIsg-vbpRqcJcbTyB57R0ns8HyUFrCk9piXr2lXmOhvomwkgW9IdAcgzUG1fNm381SfPCkMQn_DuT-5-Pmqdy3pLgE1fLdd-nn1VxT3affUPQp9JDcq9ubtmT5SLGhEqVGMH3yI__8o_yvkJY0IrrlmYcllmBErbOiEUBjW596EeAJfwG5BbnZV2QMT0OZycmbZ1zUeqcKMKESEmJLzIM-ji572ggIU_AU0skI7KDIfVTGMmf3BhD9HTFQO8tWFJJKBUQUg1g9_5LCBwDvSk2ND9unqQP42zY1MeWHFoWmbCCG2FB3woIw';

  var app = null, db = null, ready = false;
  var readyCbs = [];
  var disabled = false;
  var started = false;

  function onReady(cb) { if (ready) cb(); else readyCbs.push(cb); }

  // 检查是否允许启用云端（双保险）
  function cloudAllowed() {
    // 1) 占位符检测：环境 ID 还是默认占位符 → 关闭云端
    if (!ENV || ENV.indexOf('your-env-id') >= 0 || ENV === 'YOUR_ENV_ID') {
      console.info('[CyCloud] 未配置环境 ID（占位符），云端留言板关闭，使用本地存储。');
      return false;
    }
    // 2) 域名白名单：列表为空 = 不限；非空 = 仅匹配的域名可用
    if (OWNER_HOSTS && OWNER_HOSTS.length) {
      var h = (location && location.hostname || '').toLowerCase();
      var ok = OWNER_HOSTS.some(function (x) {
        x = String(x || '').toLowerCase().replace(/^https?:\/\//, '');
        return h === x || h.endsWith('.' + x);
      });
      if (!ok) {
        console.info('[CyCloud] 当前域名 "' + h + '" 不在白名单，云端留言板关闭，使用本地存储。');
        return false;
      }
    }
    return true;
  }

  function start() {
    if (started) return;
    started = true;
    try {
      if (!cloudAllowed()) { disabled = true; return; }
      if (!window.cloudbase) throw new Error('CloudBase SDK 未加载');
      app = window.cloudbase.init({ env: ENV, accessKey: API_KEY || undefined });
      // 配置了 Publishable Key 时直接用密钥模式（无需匿名登录）
      if (API_KEY) {
        db = app.database();
        ready = true;
        readyCbs.forEach(function (cb) { try { cb(); } catch (e) {} });
        return;
      }
      // 未配置密钥（模板二次开发者场景）：回退匿名登录
      var auth = app.auth();
      var state = auth.getLoginState();
      var p = state ? Promise.resolve(state) : auth.signInAnonymously();
      p.then(function (s) {
        if (!s) throw new Error('signInAnonymously 解析为空（SDK 已加载但未返回登录态）');
        db = app.database();
        ready = true;
        readyCbs.forEach(function (cb) { try { cb(); } catch (e) {} });
      }).catch(function (e) {
        console.warn('[CyCloud] 初始化失败，留言将存本地：', (e && (e.message || e.code || e.errMsg || JSON.stringify(e))) || '未知错误', e);
      });
    } catch (e) {
      console.warn('[CyCloud] 初始化异常，留言将存本地：', (e && (e.message || e.code || e.errMsg || JSON.stringify(e))) || '未知错误', e);
    }
  }

  function init() {
    // SDK 通过 <script type="module"> 异步加载，加载完成后派发 cloudbase-sdk-ready 事件
    if (window.cloudbase) { start(); return; }
    window.addEventListener('cloudbase-sdk-ready', start);
    setTimeout(function () {
      if (!started) {
        console.warn('[CyCloud] SDK 加载超时（8s），使用本地存储。');
        start();
      }
    }, 8000);
  }

  function fetchGuests() {
    if (!ready) return Promise.reject(new Error('not ready'));
    return db.collection(COLL).orderBy('createdAt', 'desc').limit(50).get().then(function (res) {
      return (res.data || []).map(function (d) {
        return { _id: d._id, n: d.n, t: d.t, x: d.x, r: d.r || undefined, owner: !!d.owner, createdAt: d.createdAt };
      });
    });
  }

  function addGuest(g) {
    if (!ready) return Promise.reject(new Error('not ready'));
    var data = { n: g.n, t: g.t, x: g.x, owner: false, createdAt: Date.now() };
    return db.collection(COLL).add({ data: data }).then(function (res) {
      return { _id: res.id || res._id, n: g.n, t: g.t, x: g.x, owner: false, createdAt: data.createdAt };
    });
  }

  // READONLY 权限下无法 update 他人记录：主人回复 = 追加一条带引用的新留言
  // createdAt 取「原留言时间 + 1ms」，保证倒序时紧跟在原留言上方
  function addOwnerReply(quote, reply, originalCreatedAt) {
    if (!ready) return Promise.reject(new Error('not ready'));
    var data = {
      n: '✦ 星眠',
      x: '「' + quote + '」\n— ✦星眠：' + reply,
      owner: true,
      createdAt: (originalCreatedAt || Date.now()) + 1
    };
    return db.collection(COLL).add({ data: data }).then(function (res) {
      return { _id: res.id || res._id, n: data.n, x: data.x, owner: true, createdAt: data.createdAt };
    });
  }

  function removeGuest(id) {
    if (!ready) return Promise.reject(new Error('not ready'));
    return db.collection(COLL).doc(id).remove();
  }

  init();

  return {
    ENV: ENV,
    onReady: onReady,
    isReady: function () { return ready; },
    isDisabled: function () { return disabled; },
    fetchGuests: fetchGuests,
    addGuest: addGuest,
    addOwnerReply: addOwnerReply,
    removeGuest: removeGuest
  };
})();