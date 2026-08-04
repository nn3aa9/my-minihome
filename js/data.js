/* ===== 小窝数据层：在这里更新日志 / 相册 / 涂鸦 ===== */
(function () {
  // 16x16 像素画 → SVG
  function px(rows, palette, bg) {
    const h = rows.length, w = rows[0].length;
    let s = '';
    if (bg) s += '<rect width="' + w + '" height="' + h + '" fill="' + bg + '"/>';
    rows.forEach(function (r, y) {
      for (let x = 0; x < r.length; x++) {
        const c = r[x];
        if (c === '.') continue;
        const col = palette[c];
        if (!col) continue;
        s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + col + '"/>';
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + s + '</svg>';
  }

  const art = {};

  art.house = px([
    "................",
    "................",
    "................",
    ".......rr.......",
    "......rrrr......",
    ".....rrrrrr.....",
    "....rrrrrrrr....",
    "...rrrrrrrrrr...",
    "...hhhhhhhhhh...",
    "...hwwhhhhhwwh..",
    "...hhhhhhhhhh...",
    "...hhhhhddhhh...",
    "...hhhhhddhhh...",
    "...hhhhhddhhh...",
    "gggggggggggggggg",
    "gggggggggggggggg"
  ], { r: '#ff8fab', h: '#fff3d6', w: '#9ed8ff', d: '#c98d5e', g: '#95d5b2' }, '#d8f3ff');

  art.cat = px([
    "................",
    "................",
    "..c..........c..",
    "..cc........cc..",
    "..cccccccccccc..",
    ".cccccccccccccc.",
    ".ceccccccccec...",
    ".cccccccccccccc.",
    ".ccccccnncccccc.",
    ".cccccccccccccc.",
    "..cccccccccccc..",
    "..ccrrrrrrrrcc..",
    "..cccccccccccc..",
    "................",
    "................",
    "................"
  ], { c: '#f6bd8f', e: '#5b4a42', n: '#ff8fab', r: '#ff6b9d' }, '#ffeedd');

  art.sunset = px([
    "ssssssssssssssss",
    "ssssssssssssssss",
    "sssssoooosssssss",
    "sssooooooossssss",
    "sssooooooossssss",
    "ssssooooosssssss",
    "SSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSS",
    "wwwwwwwwwwwwwwww",
    "wwwwrwwwwrwwwwww",
    "wwwwwwwwwwwwwwww",
    "wrwwwwwwwwrwwwww",
    "wwwwwwwwwwwwwwww",
    "wwwwwwrwwwwwwwrw",
    "WWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWW"
  ], { s: '#ffb3c7', S: '#ff8fab', o: '#ffe066', w: '#7fb5d9', W: '#5d94c9', r: '#ffd9a0' });

  art.star = px([
    "nnnnnnnnnnnnnnnn",
    "nnnnnynnnnnnynnn",
    "nnynnnnnnnnnnnnn",
    "nnnnnnnnynnnnnnn",
    "nnnnnynnnnnnnynn",
    "nnnnnnnnnnnnynnn",
    "nynnnnynnnnnnnnn",
    "nnnnnnnnnnnnynnn",
    "nnnnnnnnnnnnnnnn",
    "nnmmmnnnnnnnnnnn",
    "nmmmmmnnnnnnnnnn",
    "nnmmmmnnnnnynnnn",
    "nnnmmnnnynnnnnnn",
    "hhhhhhhhhhhhhhhh",
    "hhhhhhhhhhhhhhhh",
    "hhhhhhhhhhhhhhhh"
  ], { n: '#3b3b6d', y: '#ffe066', m: '#fff3b0', h: '#264653' });

  art.cake = px([
    "................",
    "................",
    ".......f........",
    ".......c........",
    ".......c........",
    "....ssssssss....",
    "...ssssssssss...",
    "...sswsssswss...",
    "...ssssssssss...",
    "..bbbbbbbbbbbb..",
    "..bwbwbwbwbwbw..",
    "..bbbbbbbbbbbb..",
    "..bbbbbbbbbbbb..",
    ".pppppppppppppp.",
    "................",
    "................"
  ], { f: '#ffb703', c: '#9db4ff', s: '#ff9ebb', w: '#ffffff', b: '#ffe8c9', p: '#bfe3ff' }, '#fff6f0');

  art.flower = px([
    "................",
    "................",
    "......ppp.......",
    ".....ppppp......",
    ".....ppypp......",
    ".....ppppp......",
    "......ppp.......",
    ".......g........",
    "....g..g........",
    ".....ggg........",
    ".......g........",
    ".......g........",
    "................",
    "................",
    "g..g..g..g..g...",
    "................"
  ], { p: '#ff9ebb', y: '#ffe066', g: '#7fbf7f' }, '#fffdf2');

  art.rainbow = px([
    "................",
    "................",
    "................",
    "................",
    "...rrrrrrrrrr...",
    "..oooooooooooo..",
    "..yyyyyyyyyyyy..",
    "..gggggggggggg..",
    "................",
    "................",
    "....cccccc......",
    "..cccccccccc....",
    ".cccccccccccc...",
    "..cccccccccc....",
    "................",
    "................"
  ], { r: '#ff8fab', o: '#ffb703', y: '#ffe066', g: '#8ecae6', c: '#ffffff' }, '#cfe8ff');

  art.tv = px([
    "................",
    "................",
    "...a........a...",
    "....a......a....",
    "..tttttttttttt..",
    "..tsssssssssst..",
    "..tsssssssssst..",
    "..tshhsssshhst..",
    "..tsssssssssst..",
    "..tsshhhhhhsst..",
    "..tsssssssssst..",
    "..tttttttttttt..",
    "....a......a....",
    "....aa....aa....",
    "................",
    "................"
  ], { t: '#c9ada7', s: '#bfe3ff', h: '#5b4a42', a: '#8d6e63' }, '#f3ecff');

  // ===== 相册 =====
  const albums = [
    {
      cat: '生活',
      items: [
        { t: '我的小窝', k: 'house' },
        { t: '草莓蛋糕', k: 'cake' },
        { t: '深夜拉面', e: '🍜', g: 'linear-gradient(135deg,#fff1d6,#ffd9a0)' },
        { t: '珍珠奶茶', e: '🧋', g: 'linear-gradient(135deg,#f6e3d0,#e3bfa0)' }
      ]
    },
    {
      cat: '作品',
      items: [
        { t: '复古电视', k: 'tv' },
        { t: '像素游戏demo', e: '🎮', g: 'linear-gradient(135deg,#dfe9ff,#b8c8f0)' },
        { t: '胶片相机', e: '📷', g: 'linear-gradient(135deg,#f0e8e0,#cbb8a8)' }
      ]
    },
    {
      cat: '氛围感',
      items: [
        { t: '晚霞海边', k: 'sunset' },
        { t: '星星夜晚', k: 'star' },
        { t: '月亮值班', e: '🌙', g: 'linear-gradient(135deg,#3b3b6d,#6b6b9d)' },
        { t: '云朵收藏', e: '☁️', g: 'linear-gradient(135deg,#dff2ff,#a8d4f0)' }
      ]
    },
    {
      cat: '手绘',
      items: [
        { t: '小花花', k: 'flower' },
        { t: '云朵彩虹', k: 'rainbow' }
      ]
    }
  ];

  // ===== 涂鸦 =====
  const doodles = [
    { t: '打哈欠的小猫咪', k: 'cat' },
    { t: '兔兔速写', e: '🐰', g: 'linear-gradient(135deg,#fff0f5,#ffd9e8)' },
    { t: '草莓涂鸦', e: '🍓', g: 'linear-gradient(135deg,#ffe3e3,#ffb3c1)' },
    { t: '友好小幽灵', e: '👻', g: 'linear-gradient(135deg,#f3ecff,#d9ccf5)' },
    { t: '散步小鸭子', e: '🦆', g: 'linear-gradient(135deg,#fff8d6,#ffe89e)' }
  ];

  // ===== 日记 =====
  const diary = [
    {
      date: '2026-07-30', mood: '🌙 平静', title: '把小窝重新刷成了草莓牛奶色',
      tags: '#小窝装修 #深夜碎碎念',
      html: '<p>半夜睡不着，爬起来给网站换底色。试了一圈，还是草莓牛奶粉最温柔。</p><p>顺便给房间画了一只睡觉的猫。它什么都不用做，光是在那里，小窝就完整了。</p><p>晚安，明天见。</p>'
    },
    {
      date: '2026-07-27', mood: '☀️ 元气', title: '像素房间终于完工啦',
      tags: '#像素画 #小窝建设',
      html: '<p>画了整整一个周末的斜二测像素小屋！床、书桌、书架、绿植、收音机，一样不少。</p><p>最喜欢的是窗户，画了一轮小月亮在里面，晚上看特别治愈。</p><div class="dc-art">' + '__HOUSE__' + '</div><p>以后谁来小窝做客，地板上就会留下脚印，想想就觉得很浪漫。</p>'
    },
    {
      date: '2026-07-21', mood: '🌧️ 下雨天', title: '雨声和芯片音乐很配',
      tags: '#BGM #8bit',
      html: '<p>下了一整天的雨。窝在椅子上用 WebAudio 写小窝的背景音乐，方波和三角波叠在一起，像八音盒。</p><p>写了两首：《星星午睡曲》和《像素晚安》。都是慢慢的、不会打扰人的曲子。</p>'
    },
    {
      date: '2026-07-15', mood: '🍰 开心', title: '今天的晚霞是橘子汽水味',
      tags: '#随手拍 #晚霞',
      html: '<p>下班路上看到超级好看的晚霞，粉橙色的一大片，赶紧拍下来收进相册。</p><p>回来之后又凭记忆画了一张像素版的，照片会褪色，像素不会。</p>'
    },
    {
      date: '2026-07-08', mood: '📦 日常', title: '为什么我要做一个"什么都没有"的网站',
      tags: '#碎碎念 #建站初衷',
      html: '<p>没有注册、没有关注、没有点赞、没有算法。</p><p>这个网站唯一的KPI是：我自己开心。</p><p>2000年代的个人主页都是这样的——一个纯粹属于你自己的角落，装修成什么样都行，写什么都有人认真看。</p><p>我想把那种感觉找回来。</p>'
    },
    {
      date: '2026-07-01', mood: '🔒 私密', title: '只写给自己的话', private: true,
      tags: '#私密日记',
      html: '<p>这篇日记被小窝的月光锁起来了。</p><p>里面装着一些只对自己说的、软乎乎的秘密。</p>'
    }
  ];

  // ===== 留言种子 =====
  const guestSeed = [
    { n: '云朵收藏家', t: '2026-07-28 21:14', x: '小窝好治愈！BGM也好听，今晚就住下了 ♥', r: '欢迎常来坐坐～给你留了小饼干 🍪' },
    { n: '星星邮差', t: '2026-07-29 08:02', x: '路过打卡！像素房间也太可爱了，地板上的猫可爱+1' },
    { n: '匿名', t: '2026-07-30 00:47', x: '深夜emo的时候逛到这里，突然就被治愈了，谢谢你 🌙' },
    { n: '橘子汽水', t: '2026-07-30 19:33', x: '脚印+1，相册里的晚霞好美，拿走了当壁纸啦' }
  ];

  // ===== 访客名池 =====
  const visitorNames = ['迷路的小熊', '云朵收藏家', '星星邮差', '橘子汽水', '晚风电台', '奶油泡芙', '月亮维修工', '椰椰冰', '雾里看花', '像素旅人', '芝士奶盖', '罐头黄昏', '银河拾荒者', '薄荷夏'];

  window.CY = {
    px: px,
    art: art,
    albums: albums,
    doodles: doodles,
    diary: diary,
    guestSeed: guestSeed,
    visitorNames: visitorNames
  };
})();
