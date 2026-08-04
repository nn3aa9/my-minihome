/* ===== 小窝 BGM：WebAudio 芯片音乐盒（原创循环曲） ===== */
window.CyBGM = (function () {
  let ctx = null, master = null, timer = null;
  let step = 0, nextTime = 0, playing = false, trackIdx = 0;

  // midi -> 频率
  function f(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  const tracks = [
    {
      name: '星星午睡曲', bpm: 96, wave: 'triangle',
      // 32 个八分音符（0 = 休止）
      lead: [72, 76, 79, 76, 74, 77, 81, 77,
             79, 76, 74, 72, 74, 76, 77, 74,
             69, 72, 76, 79, 77, 76, 74, 72,
             71, 74, 79, 77, 76, 74, 72, 0],
      bass: [48, 0, 48, 0, 55, 0, 55, 0,
             53, 0, 53, 0, 50, 0, 50, 0,
             45, 0, 45, 0, 52, 0, 52, 0,
             55, 0, 55, 0, 48, 0, 48, 0]
    },
    {
      name: '像素晚安', bpm: 76, wave: 'sine',
      lead: [69, 72, 76, 72, 74, 77, 76, 74,
             72, 69, 67, 64, 67, 69, 72, 0,
             65, 69, 72, 74, 76, 74, 72, 69,
             67, 71, 74, 71, 69, 0, 64, 0],
      bass: [45, 0, 45, 0, 41, 0, 41, 0,
             48, 0, 48, 0, 43, 0, 43, 0,
             41, 0, 41, 0, 45, 0, 45, 0,
             43, 0, 43, 0, 45, 0, 45, 0]
    }
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.14;
      master.connect(ctx.destination);
    }
    return true;
  }

  function note(freq, t, dur, wave, vol) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.92);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur);
  }

  function scheduleStep(s, t) {
    const tr = tracks[trackIdx];
    const stepDur = 60 / tr.bpm / 2;
    const i = s % 32;
    const L = tr.lead[i], B = tr.bass[i];
    if (L) {
      note(f(L), t, stepDur, tr.wave, 0.5);
      note(f(L) * 1.004, t, stepDur, tr.wave, 0.18); // 轻微失谐，八音盒感
    }
    if (B) note(f(B), t, stepDur * 1.8, 'square', 0.12);
  }

  function loop() {
    const tr = tracks[trackIdx];
    const stepDur = 60 / tr.bpm / 2;
    while (nextTime < ctx.currentTime + 0.25) {
      scheduleStep(step, nextTime);
      step++;
      nextTime += stepDur;
    }
  }

  function play() {
    if (!ensureCtx()) return false;
    if (ctx.state === 'suspended') { ctx.resume(); }
    if (playing) return true;
    playing = true;
    step = 0;
    nextTime = ctx.currentTime + 0.06;
    timer = setInterval(loop, 90);
    return true;
  }

  function stop() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
  }

  function setTrack(i) {
    if (i < 0) { stop(); trackIdx = 0; return; }
    trackIdx = i % tracks.length;
    if (playing) { stop(); play(); }
  }

  return {
    play: play,
    stop: stop,
    setTrack: setTrack,
    next: function () { setTrack(trackIdx + 1); },
    isPlaying: function () { return playing; },
    trackName: function () { return tracks[trackIdx].name; },
    trackIndex: function () { return trackIdx; },
    trackCount: tracks.length
  };
})();
