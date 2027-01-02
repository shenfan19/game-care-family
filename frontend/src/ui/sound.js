/* 音效和音乐：全部用浏览器自带的 Web Audio 现场合成，没有音频文件，不增加体积。
   音效：点按、有人开口要求、完成打勾、发生了事情。音乐：自己写的一首慢三拍，夜里更低更慢，谱子在 music.yaml。
   第一次操作后解锁。音乐、音效、交谈提示声音量各自保存，均可单独静音。 */
(function (CY) {
  const G = CY.game, ini = CY.ini;
  const S = CY.sound = CY.sound || {};
  let ctx = null, master = null, musicBus = null, sfxBus = null, voiceBus = null, timer = null, nextT = 0, bar = 0;
  const vol = k => { if (ini.bool(G.cfg, 'audio', 'mute') || ini.get(G.cfg, 'audio', k + '_on') === 'false') return 0; const v = parseFloat(ini.get(G.cfg, 'audio', k + '_volume')); return isNaN(v) ? 0.5 : Math.max(0, Math.min(1, v / 100)); };
  S.musicVol = () => vol('music'); S.sfxVol = () => vol('sfx'); S.voiceVol = () => vol('voice');

  const ensure = () => {
    if (ctx) return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
    musicBus = ctx.createGain(); sfxBus = ctx.createGain(); voiceBus = ctx.createGain();
    musicBus.connect(master); sfxBus.connect(master); voiceBus.connect(master);
    sfxBus.gain.value = S.sfxVol(); voiceBus.gain.value = S.voiceVol();
    return ctx;
  };
  const tone = (freq, at, dur, type, gain, bus, attack) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), a = attack || 0.012;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + dur + 0.05);
  };

  /* 音效：[频率, 开始秒, 时长秒, 波形, 音量] */
  const SFX = {
    footstep: [[120, 0, 0.085, 'triangle', 0.075]],
    dialogue: [[236, 0, 0.13, 'triangle', 0.08], [356, 0.05, 0.13, 'sine', 0.045]],
    tap: [[760, 0, 0.06, 'sine', 0.07]],
    ask: [[660, 0, 0.12, 'sine', 0.14], [880, 0.09, 0.18, 'sine', 0.11]],
    done: [[784, 0, 0.18, 'triangle', 0.2], [1047, 0.11, 0.34, 'triangle', 0.2]],
    heart: [[64, 0, 0.11, 'sine', 0.3], [50, 0.13, 0.12, 'sine', 0.2]],
    event: [[523, 0, 0.26, 'sine', 0.13], [659, 0.13, 0.32, 'sine', 0.11]],
  };
  const lastAt = {};
  S.sfx = name => {
    const voice = name === 'dialogue';
    if (document.hidden || !(voice ? S.voiceVol() : S.sfxVol()) || !SFX[name] || !ensure() || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - (lastAt[name] || -1) < 0.15) return;
    lastAt[name] = now;
    for (const [f, d, dur, type, g] of SFX[name]) tone(f, now + d, dur, type, g, voice ? voiceBus : sfxBus);
  };
  const gait = new WeakMap(), played = new Map();
  const footfallDistance = 1.2, repeatSeconds = 4;   /* const-ok 音效节奏参数 */
  S.walk = p => {
    if (!p) return;
    const step = Math.floor(p.gait / footfallDistance), before = gait.get(p);
    gait.set(p, step);
    if (!p.gone && before !== undefined && step > before) S.sfx('footstep');
  };
  S.dialogue = id => {
    const at = performance.now() / 1000;
    if (at - (played.get(id) ?? -Infinity) < repeatSeconds) return;
    played.set(id, at);
    S.sfx('dialogue');
  };

  /* 音乐：写好的一首曲子，谱子和弹法在 config/templates/music.yaml。白天和夜里两种弹法，夜里跟故事里的钟走 */
  let score = null, hall = null;
  const DOC = 'templates/music.yaml', NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };   /* const-ok 音名到半音 */
  const pitch = n => { const [, l, b, o] = /^([A-G])(b?)(\d)$/.exec(n); return 440 * 2 ** ((NAMES[l] - (b ? 1 : 0) + 12 * (+o + 1) - 69) / 12); };   /* const-ok 十二平均律，A4 是 440 赫兹 */
  S.score = () => {
    const src = (G.T() || {})[DOC]; if (src === undefined) return null; if (score && score.src === src) return score;
    const D = jsyaml.load(src), chords = Object.fromEntries(Object.entries(D.chords).map(([k, v]) => [k, v.map(pitch)]));
    const bars = D.order.flatMap(p => D.parts[p].map(([c, line]) => ({ chord: chords[c] || null, tune: line.split(' ').map(n => (n === '.' ? 0 : pitch(n))), hand: D.hands[p] || D.hands.a })));
    return (score = { src, D, bars });
  };
  /* 一个音：几个泛音叠起来，高的先散，像毡子裹着的小钢琴 */
  const note = (out, f, at, level, ring, Q) => { for (const [n, g] of Q.overtones) { const o = ctx.createOscillator(), a = ctx.createGain(), end = at + ring / Math.sqrt(n); o.frequency.value = f * n; a.gain.setValueAtTime(0, at); a.gain.linearRampToValueAtTime(level * g, at + Q.attack); a.gain.exponentialRampToValueAtTime(0.00001, end); o.connect(a); a.connect(out); o.start(at); o.stop(end); } };
  /* 屋子的回声：一段越来越轻的噪声 */
  const room = Q => { const mix = ctx.createGain(), felt = ctx.createBiquadFilter(), echo = ctx.createConvolver(), wet = ctx.createGain(), n = Math.floor(ctx.sampleRate * Q.room.seconds), buf = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } echo.buffer = buf; felt.type = 'lowpass'; felt.frequency.value = Q.soft; wet.gain.value = Q.room.wet; mix.connect(felt); felt.connect(musicBus); felt.connect(echo); echo.connect(wet); wet.connect(musicBus); return mix; };
  const isNight = () => { const n = CY.ui && CY.ui.levelRoom ? CY.ui.levelRoom.night() : null; return n === null ? CY.level.free() && G.isNight() : n; };
  const scheduleBar = at => {
    const M = S.score(); if (!M) return 1; const { D, bars } = M, Q = D.sound, way = isNight() ? D.night : D.day, b = bars[bar++ % bars.length], up = 2 ** (way.shift / 12), sway = () => Math.random() * Q.sway; hall = hall || room(Q);
    b.tune.forEach((f, i) => { if (f && !(way.thin && i % 2)) note(hall, f * up, at + i * way.beat + sway(), Q.tune * way.level * (i ? Q.accent : 1), Q.ring.tune, Q); });
    b.hand.forEach((k, i) => { if (k !== null && b.chord) note(hall, b.chord[k] * up, at + i * way.beat + sway(), Q.hand * way.level * (i ? Q.accent : 1), Q.ring.hand, Q); });
    return b.tune.length * way.beat;
  };
  const pump = () => {
    if (!ctx || ctx.state !== 'running') return;
    while (nextT < ctx.currentTime + 1.5) nextT += scheduleBar(Math.max(nextT, ctx.currentTime + 0.05));
  };
  const startMusic = () => { if (timer || !ensure()) return; nextT = ctx.currentTime + 0.3; timer = setInterval(pump, 500); pump(); };
  const stopMusic = () => { if (timer) { clearInterval(timer); timer = null; } };

  /* 按设置开关音乐、调音量 */
  S.apply = () => {
    if (!ctx) return;
    const mv = S.musicVol(), sv = S.sfxVol(), t = ctx.currentTime;
    sfxBus.gain.setTargetAtTime(sv, t, 0.05);
    voiceBus.gain.setTargetAtTime(S.voiceVol(), t, 0.05);
    musicBus.gain.setTargetAtTime(mv * ((S.score() || { D: { bus: 0 } }).D.bus), t, 0.4);
    if (mv > 0) startMusic(); else stopMusic();
  };
  const wake = () => {
    if (!ensure()) return;
    const go = () => { S.apply(); };
    if (ctx.state === 'suspended') ctx.resume().then(go).catch(() => {}); else go();
  };

  /* 第一次点按之后才开始；之后每次点按按钮有一声轻响 */
  document.addEventListener('pointerdown', e => {
    wake();
    if (e.target.closest && e.target.closest('button, .tile, .chip, .sw')) S.sfx('tap');
  }, true);
  document.addEventListener('keydown', wake, true);
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (S.musicVol() || S.sfxVol() || S.voiceVol()) ctx.resume(); });

  /* 头上弹出的事件各有各的声音 */
  (G.popHooks = G.popHooks || []).push(e => S.sfx(e.kind === 'done' ? 'done' : e.kind === 'ask' ? 'ask' : 'event'));
})(globalThis.CY = globalThis.CY || {});
