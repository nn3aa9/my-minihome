/* ===== 小窝云端服务（腾讯云 CloudBase） =====
   留言板数据存云端，全站共享；SDK 未就绪时自动降级为本地存储 */
window.CyCloud = (function () {
  var ENV = 'minihome-d2g0q4ftc7c48c138';   // ← 你的云开发环境 ID
  var COLL = 'guestbook';                   // 数据库集合名（需在控制台手动创建）
  var app = null, db = null, ready = false;
  var readyCbs = [];

  function onReady(cb) { if (ready) cb(); else readyCbs.push(cb); }

  function init() {
    try {
      if (!window.cloudbase) throw new Error('CloudBase SDK 未加载');
      app = window.cloudbase.init({ env: ENV });
      var auth = app.auth({ persistence: 'local' });
      var state = auth.getLoginState();
      var p = state ? Promise.resolve(state) : auth.signInAnonymously();
      p.then(function (s) {
        if (!s) throw new Error('匿名登录失败');
        db = app.database();
        ready = true;
        readyCbs.forEach(function (cb) { try { cb(); } catch (e) {} });
      }).catch(function (e) {
        console.warn('[CyCloud] 初始化失败，留言将存本地：', e.message || e);
      });
    } catch (e) {
      console.warn('[CyCloud] 初始化异常，留言将存本地：', e.message || e);
    }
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
      return { _id: res.id, n: g.n, t: g.t, x: g.x, owner: false, createdAt: data.createdAt };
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
      return { _id: res.id, n: data.n, x: data.x, owner: true, createdAt: data.createdAt };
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
    fetchGuests: fetchGuests,
    addGuest: addGuest,
    addOwnerReply: addOwnerReply,
    removeGuest: removeGuest
  };
})();
