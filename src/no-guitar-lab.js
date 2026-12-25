import {
  SHARP_NAMES, FLAT_NAMES, FLAT_KEYS, CHORD_TYPES, STANDARD_TUNING,
  MINOR_BLUES_INTERVALS, MINOR_BLUES_DEGREES,
  mod, getNoteName, buildChord, buildDiatonicChords, getStandardChordVoicing, fretToMidi
} from './theory.js';

export const EAR_CHORD_TYPES = ['major', 'minor', 'dom7', 'maj7', 'add9', 'min7'];
export const EAR_CHORD_LEVELS = {
  beginner: { label: '入门 · 2选1', desc: '只练大三 vs 小三，先听稳明暗反差', types: ['major', 'minor'] },
  intermediate: { label: '进阶 · 3选1', desc: '加入属七和弦，辨认蓝调微醺张力', types: ['major', 'minor', 'dom7'] },
  all: { label: '完整 · 6选1', desc: '全部 6 种和弦色彩（含 maj7 / add9 / min7）', types: EAR_CHORD_TYPES }
};
export const PROGRESSION_QUIZ_PRESETS = [
  { id: 'royal', name: '4-5-3-6 日摇王道', desc: 'ヨルシカ / J-Rock 招牌推进感', build: (root, flat) => { const d = buildDiatonicChords(root, flat); return [3, 4, 2, 5].map(i => d[i].triad); } },
  { id: 'pop1564', name: '1-5-6-4 经典流行', desc: '明亮开阔，最常见的副歌循环', build: (root, flat) => { const d = buildDiatonicChords(root, flat); return [0, 4, 5, 3].map(i => d[i].triad); } },
  { id: 'math', name: '4maj7-5add9-6m7 数摇悬浮', desc: 'toe 清音悬浮色彩', build: (root, flat) => { const d = buildDiatonicChords(root, flat); return [[3, 'maj7'], [4, 'add9'], [5, 'min7'], [3, 'maj7']].map(([i, t]) => buildChord(d[i].rootPc, t, flat)); } },
  { id: 'blues4', name: 'I7-IV7-I7-V7 布鲁斯', desc: '属七和弦微醺蓝调推进', build: (root, flat) => { const d = buildDiatonicChords(root, flat); return [0, 3, 0, 4].map(i => buildChord(d[i].rootPc, 'dom7', flat)); } }
];

const pick = (arr, excludeFn = null) => {
  const pool = excludeFn ? arr.filter(x => !excludeFn(x)) : arr;
  const list = pool.length ? pool : arr;
  return list[Math.floor(Math.random() * list.length)];
};

export function generateChordEarQuestion(prevTypeId = null, { level = 'all', fixedRoot = false, rootPc: forcedRoot = 0 } = {}) {
  const cfg = EAR_CHORD_LEVELS[level] || EAR_CHORD_LEVELS.all;
  const types = cfg.types;
  const typeId = types.length > 2 ? pick(types, id => id === prevTypeId) : pick(types);
  const rootPc = fixedRoot ? mod(forcedRoot) : pick([0, 2, 4, 5, 7, 9]);
  const preferFlat = FLAT_KEYS.has(FLAT_NAMES[rootPc]);
  const chord = buildChord(rootPc, typeId, preferFlat);
  const voicing = getStandardChordVoicing(chord);
  return { rootPc, preferFlat, typeId, level, fixedRoot, chord, voicing, options: types.map(id => ({ id, label: CHORD_TYPES[id].label, mood: CHORD_TYPES[id].mood })) };
}

export function generateBluesIntervalQuestion(rootPc = 5, prevDegree = null) {
  const idx = pick([1, 2, 3, 4, 5], i => MINOR_BLUES_DEGREES[i] === prevDegree);
  const interval = MINOR_BLUES_INTERVALS[idx];
  const degree = MINOR_BLUES_DEGREES[idx];
  const rootMidi = 48 + mod(rootPc);
  const targetMidi = rootMidi + interval;
  return { rootPc, rootMidi, targetMidi, interval, degree, options: MINOR_BLUES_DEGREES.slice(1) };
}

export function generateProgressionEarQuestion(prevId = null) {
  const preset = pick(PROGRESSION_QUIZ_PRESETS, p => p.id === prevId);
  const rootPc = pick([0, 2, 5, 7]);
  const preferFlat = FLAT_KEYS.has(FLAT_NAMES[rootPc]);
  const chords = preset.build(rootPc, preferFlat).map(chord => ({ chord, voicing: getStandardChordVoicing(chord) }));
  return { id: preset.id, preset, rootPc, rootName: getNoteName(rootPc, preferFlat), chords, options: PROGRESSION_QUIZ_PRESETS };
}

export function evaluateTapOffset(tapSec, beatTimesSec, beatLenSec) {
  if (!beatTimesSec.length) return { diffMs: 0, rating: 'ready', label: '请先开始节拍' };
  let best = Infinity;
  for (const t of beatTimesSec) {
    const diff = tapSec - t;
    if (Math.abs(diff) < Math.abs(best)) best = diff;
  }
  const diffMs = Math.round(best * 1000);
  const abs = Math.abs(diffMs);
  const maxWindow = Math.round(beatLenSec * 450);
  if (abs <= 30) return { diffMs, rating: 'perfect', label: `完美命中 (${diffMs >= 0 ? '+' : ''}${diffMs}ms)` };
  if (abs <= 75) return { diffMs, rating: 'good', label: `${diffMs < 0 ? '略微抢拍' : '略微拖拍'} (${diffMs >= 0 ? '+' : ''}${diffMs}ms)` };
  if (abs <= maxWindow) return { diffMs, rating: 'off', label: `${diffMs < 0 ? '明显抢拍' : '明显拖拍'} (${diffMs >= 0 ? '+' : ''}${diffMs}ms)` };
  return { diffMs, rating: 'miss', label: `偏离拍点 (${diffMs >= 0 ? '+' : ''}${diffMs}ms)` };
}

export function generateReverseFlashcard(mode = 'natural', rootPc = 5, prevKey = null) {
  if (mode === 'bluesDegree') {
    const candidates = [];
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const midi = fretToMidi(s, f);
        const iv = mod(midi - rootPc);
        const degIdx = MINOR_BLUES_INTERVALS.indexOf(iv);
        if (degIdx >= 0) {
          const key = `${s}:${f}`;
          candidates.push({ key, stringIndex: s, fret: f, midi, answer: MINOR_BLUES_DEGREES[degIdx], options: [...MINOR_BLUES_DEGREES] });
        }
      }
    }
    return pick(candidates, c => c.key === prevKey);
  }
  const naturals = new Set([0, 2, 4, 5, 7, 9, 11]);
  const candidates = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      const midi = fretToMidi(s, f);
      const pc = mod(midi);
      if (naturals.has(pc)) {
        const key = `${s}:${f}`;
        candidates.push({ key, stringIndex: s, fret: f, midi, pc, answer: getNoteName(pc), options: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] });
      }
    }
  }
  return pick(candidates, c => c.key === prevKey);
}

export function generateChordSpellQuestion(prevSymbol = null) {
  const roots = [0, 2, 4, 5, 7, 9, 10];
  const types = ['major', 'minor', 'dom7', 'maj7', 'min7', 'add9'];
  const candidates = [];
  for (const r of roots) {
    const preferFlat = FLAT_KEYS.has(FLAT_NAMES[r]);
    for (const t of types) {
      const chord = buildChord(r, t, preferFlat);
      candidates.push({ rootPc: r, typeId: t, preferFlat, chord });
    }
  }
  return pick(candidates, c => c.chord.symbol === prevSymbol);
}

const NS = 'http://www.w3.org/2000/svg';
function svgNode(tag, attrs = {}, text) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderFlashBoard(container, target, revealed = false) {
  const x = f => f === 0 ? 54 : 88 + (f - .5) * 72, y = s => 45 + (5 - s) * 34;
  const svg = svgNode('svg', { viewBox: '0 0 980 270', role: 'img', 'aria-label': `${6 - target.stringIndex} 弦 ${target.fret} 品闪卡指板` });
  svg.append(svgNode('rect', { x: 37, y: 25, width: 925, height: 211, rx: 8, class: 'neck', fill: 'var(--neck-top)' }));
  for (let f = 0; f <= 12; f++) {
    svg.append(svgNode('line', { x1: 88 + f * 72, x2: 88 + f * 72, y1: 27, y2: 233, class: f === 0 ? 'course-nut' : 'course-wire' }));
    if ([0, 3, 5, 7, 9, 12].includes(f)) svg.append(svgNode('text', { x: x(f), y: 258, 'text-anchor': 'middle', class: 'fret-number' }, f));
    if ([3, 5, 7, 9, 12].includes(f)) for (const cy of f === 12 ? [96, 164] : [130]) svg.append(svgNode('circle', { cx: x(f), cy, r: 5, class: 'inlay' }));
  }
  for (let s = 0; s < 6; s++) {
    svg.append(svgNode('line', { x1: 38, x2: 959, y1: y(s), y2: y(s), class: `course-string ${s === target.stringIndex ? '' : 'course-dim'}`, 'stroke-width': 1 + (5 - s) * .35 }));
    svg.append(svgNode('text', { x: 15, y: y(s) + 4, class: 'string-name' }, 6 - s));
  }
  const cx = x(target.fret), cy = y(target.stringIndex);
  svg.append(svgNode('circle', { cx, cy, r: 21, fill: 'none', stroke: 'var(--root)', 'stroke-width': 2.2, 'stroke-dasharray': '4 3', opacity: .85 }));
  svg.append(svgNode('circle', { cx, cy, r: 15, fill: 'var(--root)', stroke: '#FFFFFF', 'stroke-width': 2 }));
  svg.append(svgNode('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': '13', 'font-weight': '800' }, revealed ? target.answer : '?'));
  container.replaceChildren(svg);
}

export function renderNoGuitarLab(container, { audio, ready, stop }) {
  const modules = ['01 练耳盲听', '02 节奏与拍感', '03 指板反向闪卡', '04 和弦速拼'];
  let activeModule = 0;
  // Ear state
  let earMode = 'chord', earLevel = 'beginner', earFixedRoot = true, earQ = null, earStreak = 0, earScore = 0, earAttempts = 0, earSolved = false;
  // Rhythm state
  let rhythmMode = 'tap', rhythmBpm = 80, rhythmStop = null, rhythmRunning = false, beatTimes = [], tapDiffs = [], gapSilentBars = 1;
  // Reverse flashcard state
  let flashMode = 'natural', flashKey = 5, flashQ = null, flashStarted = 0, flashScore = 0, flashAttempts = 0, flashStreak = 0, flashTotalMs = 0, flashLocked = false;
  // Chord spell state
  let spellQ = null, spellPicked = new Set(), spellStreak = 0, spellScore = 0, spellDone = false;
  const timers = new Set();

  const $ = sel => container.querySelector(sel);
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  function stopRhythm() {
    if (rhythmStop) { rhythmStop(); rhythmStop = null; }
    rhythmRunning = false;
    const btn = $('#ng-rhythm-toggle');
    if (btn) btn.textContent = '▶ 开始节拍';
    container.querySelectorAll('#ng-rhythm-beats span').forEach(el => el.classList.remove('active'));
  }

  function stopAll() {
    timers.forEach(clearTimeout);
    timers.clear();
    stopRhythm();
  }

  async function playEarQuestion(arpeggio = false) {
    if (!earQ || !await ready()) return;
    if (earMode === 'chord') {
      audio.playChord(earQ.voicing.midis, { mode: arpeggio ? 'arpeggio' : 'strum', duration: 2.0 });
    } else if (earMode === 'interval') {
      const t = audio.context.currentTime + .04;
      audio.playNote(earQ.rootMidi, { time: t, duration: .9 });
      audio.playNote(earQ.targetMidi, { time: t + .65, duration: 1.3 });
    } else {
      const t = audio.context.currentTime + .04;
      earQ.chords.forEach(({ voicing }, i) => {
        audio.playChord(voicing.midis, { time: t + i * 1.05, duration: 1.0 });
        audio.playBassNote(36 + mod(voicing.midis[0]), { time: t + i * 1.05, duration: .95, velocity: .26 });
      });
    }
  }

  async function playEarReference(typeId) {
    if (!await ready()) return;
    const refChord = buildChord(0, typeId, false);
    const refVoicing = getStandardChordVoicing(refChord);
    audio.playChord(refVoicing.midis, { mode: 'strum', duration: 1.8 });
  }

  async function playEarContrast(wrongTypeId) {
    if (!earQ || !await ready()) return;
    const wrongChord = buildChord(earQ.rootPc, wrongTypeId, earQ.preferFlat);
    const wrongVoicing = getStandardChordVoicing(wrongChord);
    const t = audio.context.currentTime + .04;
    audio.playChord(wrongVoicing.midis, { mode: 'strum', time: t, duration: 1.05 });
    audio.playChord(earQ.voicing.midis, { mode: 'strum', time: t + 1.2, duration: 1.7 });
  }

  async function playBluesScaleRef() {
    if (!await ready()) return;
    const rootMidi = 53;
    const t = audio.context.currentTime + .04;
    [...MINOR_BLUES_INTERVALS, 12].forEach((iv, i) => {
      audio.playNote(rootMidi + iv, { time: t + i * 0.28, duration: 0.4 });
    });
  }

  function nextEarQuestion(autoPlay = false) {
    earSolved = false;
    if (earMode === 'chord') earQ = generateChordEarQuestion(earQ?.typeId, { level: earLevel, fixedRoot: earFixedRoot, rootPc: 0 });
    else if (earMode === 'interval') earQ = generateBluesIntervalQuestion(5, earQ?.degree);
    else earQ = generateProgressionEarQuestion(earQ?.id);
    renderModuleBody();
    if (autoPlay) playEarQuestion();
  }

  async function toggleRhythm() {
    if (rhythmRunning) { stopRhythm(); return; }
    if (!await ready()) return;
    stop();
    rhythmRunning = true;
    beatTimes = [];
    tapDiffs = [];
    $('#ng-rhythm-toggle').textContent = '■ 停止节拍';
    const cycleBars = 2 + gapSilentBars;
    rhythmStop = audio.loop(() => rhythmBpm, (beat, time) => {
      const bar = Math.floor(beat / 4), within = beat % 4, len = 60 / rhythmBpm;
      const inGap = rhythmMode === 'gap' && (bar % cycleBars) >= 2;
      beatTimes.push(time);
      if (beatTimes.length > 16) beatTimes.shift();
      if (!inGap) {
        audio.playClick(within === 0, time);
        if (rhythmMode === 'tap') {
          audio.playHat(within === 1 || within === 3, time);
          audio.playHat(false, time + len * 2 / 3);
          const root = [5, 5, 5, 5, 10, 10, 5, 5, 0, 10, 5, 0][bar % 12];
          audio.playBassNote(36 + root + (within === 2 ? 7 : 0), { time, duration: len * .8, velocity: .28 });
        }
      }
      audio.at(time, () => {
        if (!rhythmRunning) return;
        container.querySelectorAll('#ng-rhythm-beats span').forEach((el, i) => el.classList.toggle('active', i === within));
        const phase = $('#ng-rhythm-phase');
        if (phase) {
          phase.textContent = rhythmMode === 'gap'
            ? (inGap ? `🔇 内心默数小节 · 稳住拍子！(${within + 1}/4)` : `🔊 有声参考小节 ${(bar % cycleBars) + 1} / 2 · (${within + 1}/4)`)
            : `🎸 Shuffle 律动进行中 · 第 ${(bar % 12) + 1} 小节 · 敲击下方鼓垫或按 K 键`;
        }
      });
    });
  }

  async function handleTap() {
    if (!rhythmRunning || !audio.context) {
      const fb = $('#ng-tap-feedback');
      if (fb) fb.textContent = '先点「▶ 开始节拍」，再跟着律动敲击！';
      return;
    }
    const now = audio.context.currentTime;
    audio.playNote(60, { duration: .14, velocity: .45 });
    const res = evaluateTapOffset(now, beatTimes, 60 / rhythmBpm);
    if (res.rating !== 'miss') tapDiffs.push(Math.abs(res.diffMs));
    if (tapDiffs.length > 20) tapDiffs.shift();
    const avg = tapDiffs.length ? Math.round(tapDiffs.reduce((a, b) => a + b, 0) / tapDiffs.length) : 0;
    const fb = $('#ng-tap-feedback');
    if (fb) {
      fb.textContent = `${res.label}${avg ? ` · 近 ${tapDiffs.length} 次平均偏差 ±${avg}ms` : ''}`;
      fb.dataset.rating = res.rating;
    }
    const pad = $('#ng-tap-pad');
    if (pad) { pad.classList.remove('tapped'); void pad.offsetWidth; pad.classList.add('tapped'); }
  }

  async function nextFlashcard(playSound = true) {
    flashLocked = false;
    flashQ = generateReverseFlashcard(flashMode, flashKey, flashQ?.key);
    flashStarted = performance.now();
    renderModuleBody();
    if (playSound && await ready()) audio.playNote(flashQ.midi, { duration: 1.1 });
  }

  function nextSpellQuestion() {
    spellDone = false;
    spellPicked = new Set();
    spellQ = generateChordSpellQuestion(spellQ?.chord.symbol);
    renderModuleBody();
  }

  function renderModuleBody() {
    container.querySelectorAll('#ng-stepper button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === activeModule)));
    const body = $('#ng-body');

    if (activeModule === 0) {
      if (!earQ) earQ = generateChordEarQuestion(null, { level: earLevel, fixedRoot: earFixedRoot, rootPc: 0 });
      const titleMap = { chord: '听出和弦情绪色彩', interval: '听出 F 小调布鲁斯音程级数', progression: '听出 4 小节经典级数走向' };
      const optsHtml = earMode === 'chord'
        ? earQ.options.map(o => `<div class="ng-opt-card"><button class="ng-opt-main" data-ear-ans="${o.id}"><strong>${o.label}</strong><small>${o.mood}</small></button><button class="ng-opt-ref" data-ear-ref="${o.id}" title="以 C 根音试听参考音色">🔊 参考</button></div>`).join('')
        : earMode === 'interval'
          ? earQ.options.map(deg => `<button data-ear-ans="${deg}"><strong>${deg}</strong><small>相对主音 1</small></button>`).join('')
          : earQ.options.map(p => `<button data-ear-ans="${p.id}"><strong>${p.name}</strong><small>${p.desc}</small></button>`).join('');
      const chordSettings = earMode === 'chord'
        ? `<div class="course-pills" style="margin-top:0;">${Object.entries(EAR_CHORD_LEVELS).map(([k, v]) => `<button data-ear-level="${k}" aria-pressed="${earLevel === k}">${v.label}</button>`).join('')}<button id="ng-ear-fixed-root" aria-pressed="${earFixedRoot}">${earFixedRoot ? '🔒 固定根音 (C)' : '🎲 随机根音'}</button></div>`
        : '';
      const initHint = earMode === 'chord'
        ? `${EAR_CHORD_LEVELS[earLevel].desc}。不确定可以先点选项右侧「🔊 参考」热热耳，再点「▶ 播放题目」。`
        : earMode === 'interval'
          ? '先点「🎹 听布鲁斯音阶参考」找准调感，再点「▶ 播放题目」听两个音的跨度。'
          : '先点「▶ 播放题目」，听 4 个和弦的整体情绪走向再选答案。';
      body.innerHTML = `
        <div class="panel">
          <div class="panel-title"><h3>01 练耳盲听 · ${titleMap[earMode]}</h3><div class="course-pills"><button data-ear-mode="chord" aria-pressed="${earMode === 'chord'}">和弦色彩</button><button data-ear-mode="interval" aria-pressed="${earMode === 'interval'}">布鲁斯音程</button><button data-ear-mode="progression" aria-pressed="${earMode === 'progression'}">级数走向</button></div></div>
          ${chordSettings}
          <div class="course-hud">
            <div class="button-row">
              <button id="ng-ear-play" class="primary">▶ 播放题目</button>
              ${earMode === 'chord' ? '<button id="ng-ear-arp">分解听清每个音</button>' : ''}
              ${earMode === 'interval' ? '<button id="ng-ear-scale-ref">🎹 听布鲁斯音阶参考</button>' : ''}
              <button id="ng-ear-next">下一题 →</button>
            </div>
            <div><span>连对 Streak <b>${earStreak}</b></span><span>正确率 <b>${earAttempts ? Math.round(earScore / earAttempts * 100) : 0}%</b></span><span>已答对 <b>${earScore}</b></span></div>
          </div>
          <div class="ng-options">${optsHtml}</div>
          <p id="ng-ear-feedback" class="course-hint" role="status" aria-live="polite">${initHint}</p>
        </div>`;
    } else if (activeModule === 1) {
      body.innerHTML = `
        <div class="panel">
          <div class="panel-title"><h3>02 无实物节奏与拍感训练</h3><div class="course-pills"><button data-rhythm-mode="tap" aria-pressed="${rhythmMode === 'tap'}">敲拍评测（Shuffle）</button><button data-rhythm-mode="gap" aria-pressed="${rhythmMode === 'gap'}">消失的节拍器（Gap Click）</button></div></div>
          <div class="controls wrap">
            <button id="ng-rhythm-toggle" class="primary">${rhythmRunning ? '■ 停止节拍' : '▶ 开始节拍'}</button>
            <label>速度 <output id="ng-rhythm-bpm-val">${rhythmBpm} BPM</output><input id="ng-rhythm-bpm" type="range" min="55" max="120" value="${rhythmBpm}"></label>
            ${rhythmMode === 'gap' ? `<label>静音小节<select id="ng-gap-bars"><option value="1" ${gapSilentBars === 1 ? 'selected' : ''}>响 2 小节 / 静 1 小节</option><option value="2" ${gapSilentBars === 2 ? 'selected' : ''}>响 2 小节 / 静 2 小节</option></select></label>` : ''}
            <div id="ng-rhythm-beats" class="beats"><span>1</span><span>2</span><span>3</span><span>4</span></div>
          </div>
          <p id="ng-rhythm-phase" class="status" style="margin:14px 0;">READY · 点「▶ 开始节拍」启动</p>
          <button id="ng-tap-pad" class="ng-tap-pad" type="button">🥁 跟着拍子敲这里（或按键盘 K 键）</button>
          <p id="ng-tap-feedback" class="course-hint" role="status" aria-live="polite">${rhythmMode === 'gap' ? '静音小节里继续按拍子敲，检验你的内心节拍有没有飘！' : '每拍点一次鼓垫，尽量把误差控制在 ±30ms 以内。'}</p>
        </div>`;
    } else if (activeModule === 2) {
      if (!flashQ) { flashQ = generateReverseFlashcard(flashMode, flashKey); flashStarted = performance.now(); }
      const keyName = getNoteName(flashKey, flashKey === 5);
      body.innerHTML = `
        <div class="panel">
          <div class="panel-title"><h3>03 指板反向闪卡（单手刷指板）</h3><div class="course-pills"><button data-flash-mode="natural" aria-pressed="${flashMode === 'natural'}">认自然音名</button><button data-flash-mode="bluesDegree" aria-pressed="${flashMode === 'bluesDegree'}">认 ${keyName} 小调布鲁斯级数</button></div></div>
          ${flashMode === 'bluesDegree' ? `<div class="course-pills">${[[5,'F 小调'],[7,'G 小调'],[9,'A 小调'],[4,'E 小调']].map(([k, lbl]) => `<button data-flash-key="${k}" aria-pressed="${flashKey === k}">${lbl}</button>`).join('')}</div>` : ''}
          <div class="course-hud">
            <strong class="course-prompt">亮起的是 ${6 - flashQ.stringIndex} 弦 ${flashQ.fret} 品，它是哪个${flashMode === 'natural' ? '音名' : '级数'}？</strong>
            <div><span>连对 Streak <b>${flashStreak}</b></span><span>正确率 <b>${flashAttempts ? Math.round(flashScore / flashAttempts * 100) : 0}%</b></span><span>平均反应 <b>${flashScore ? (flashTotalMs / flashScore / 1000).toFixed(1) + 's' : '--'}</b></span></div>
          </div>
          <div id="ng-flash-board" class="course-board"></div>
          <div class="ng-flash-choices">${flashQ.options.map(opt => `<button data-flash-ans="${opt}">${opt}</button>`).join('')}</div>
          <p id="ng-flash-feedback" class="course-hint" role="status" aria-live="polite">看红点位置，直接点下方答案（支持边听音高边判断）。</p>
        </div>`;
      renderFlashBoard($('#ng-flash-board'), flashQ, false);
    } else {
      if (!spellQ) spellQ = generateChordSpellQuestion();
      const targetPcs = new Set(spellQ.chord.pcs);
      const names = spellQ.preferFlat ? FLAT_NAMES : SHARP_NAMES;
      body.innerHTML = `
        <div class="panel">
          <div class="panel-title"><h3>04 和弦速拼（把乐理练成条件反射）</h3><button id="ng-spell-next">换一个和弦 →</button></div>
          <div class="course-hud">
            <strong class="course-prompt">请拼出 <span class="r">${spellQ.chord.symbol}</span>（${spellQ.chord.type.label}）的 ${spellQ.chord.pcs.length} 个组成音</strong>
            <div><span>公式 <b>${spellQ.chord.degrees.join(' – ')}</b></span><span>已拼出 <b>${spellPicked.size} / ${spellQ.chord.pcs.length}</b></span><span>连对 <b>${spellStreak}</b></span><span>完成数 <b>${spellScore}</b></span></div>
          </div>
          <div class="chromatic" style="margin:20px 0;">${names.map((n, pc) => {
            const picked = spellPicked.has(pc);
            const isRoot = picked && pc === spellQ.rootPc;
            return `<button data-spell-pc="${pc}" class="${picked ? 'in-scale ' : ''}${isRoot ? 'is-root' : ''}"><strong>${n}</strong><small>${picked ? (spellQ.chord.degrees[spellQ.chord.pcs.indexOf(pc)] + ' 音') : '点击选择'}</small></button>`;
          }).join('')}</div>
          <p id="ng-spell-feedback" class="course-hint" role="status" aria-live="polite">${spellDone ? `漂亮！${spellQ.chord.symbol} = ${spellQ.chord.noteNames.join(' · ')}` : `提示：先找根音 ${spellQ.chord.rootName}，再按公式 ${spellQ.chord.degrees.join('–')} 拼出其余音。`}</p>
        </div>`;
    }
  }

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <span class="eyebrow">07 / NO-GUITAR PRACTICE LAB</span>
        <h2>手里没琴，照样变强。</h2>
        <p>通勤、午休、睡前随时刷 3 分钟：练耳、稳拍感、背指板、拼和弦。</p>
      </div>
    </div>
    <div id="ng-stepper" class="course-stepper"><div class="course-pills">${modules.map((m, i) => `<button data-ng-mod="${i}" aria-pressed="${i === 0}">${m}</button>`).join('')}</div></div>
    <div id="ng-body"></div>`;

  container.addEventListener('click', async e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const d = btn.dataset;
    if (d.ngMod !== undefined) { stopAll(); activeModule = Number(d.ngMod); renderModuleBody(); return; }
    if (d.earMode) { earMode = d.earMode; earQ = null; earSolved = false; nextEarQuestion(false); return; }
    if (d.earLevel) { earLevel = d.earLevel; earQ = null; earSolved = false; nextEarQuestion(false); return; }
    if (btn.id === 'ng-ear-fixed-root') { earFixedRoot = !earFixedRoot; earQ = null; earSolved = false; nextEarQuestion(false); return; }
    if (d.earRef) { playEarReference(d.earRef); return; }
    if (btn.id === 'ng-ear-scale-ref') { playBluesScaleRef(); return; }
    if (btn.id === 'ng-ear-play') { playEarQuestion(false); return; }
    if (btn.id === 'ng-ear-arp') { playEarQuestion(true); return; }
    if (btn.id === 'ng-ear-next') { nextEarQuestion(true); return; }
    if (d.earAns !== undefined) {
      if (earSolved) return;
      earAttempts++;
      const expected = earMode === 'chord' ? earQ.typeId : earMode === 'interval' ? earQ.degree : earQ.id;
      const fb = $('#ng-ear-feedback');
      if (d.earAns === expected) {
        earSolved = true; earScore++; earStreak++;
        btn.classList.add('selected');
        if (earMode === 'chord') fb.textContent = `答对了！这是 ${earQ.chord.symbol}（${earQ.chord.noteNames.join(' · ')}）—— ${earQ.chord.type.mood}`;
        else if (earMode === 'interval') fb.textContent = `答对了！这是布鲁斯 ${earQ.degree} 级音（距根音 ${earQ.interval} 个半音）。`;
        else fb.textContent = `答对了！${earQ.rootName} 调的 ${earQ.preset.name}（${earQ.chords.map(c => c.chord.symbol).join(' → ')}）。`;
        later(() => nextEarQuestion(true), 1200);
      } else {
        earStreak = 0;
        if (earMode === 'chord') {
          const pickedLabel = CHORD_TYPES[d.earAns]?.label || d.earAns;
          fb.textContent = `对比听一下：第 1 声是你选的「${pickedLabel}」，第 2 声是「实际题目」，听出明暗或张力差别了吗？再选一次！`;
          playEarContrast(d.earAns);
        } else if (earMode === 'interval') {
          const pickedIdx = MINOR_BLUES_DEGREES.indexOf(d.earAns);
          const targetIdx = MINOR_BLUES_DEGREES.indexOf(earQ.degree);
          const dir = targetIdx > pickedIdx ? '更高' : '更低';
          fb.textContent = `目标音比你选的 ${d.earAns} ${dir}一点，再听一遍！`;
          playEarQuestion(false);
        } else {
          fb.textContent = '差一点！再听一遍整体走向，或者直接再试一次。';
          playEarQuestion(false);
        }
      }
      return;
    }
    if (d.rhythmMode) { stopRhythm(); rhythmMode = d.rhythmMode; renderModuleBody(); return; }
    if (btn.id === 'ng-rhythm-toggle') { toggleRhythm(); return; }
    if (btn.id === 'ng-tap-pad') { handleTap(); return; }
    if (d.flashMode) { flashMode = d.flashMode; flashQ = null; flashScore = flashAttempts = flashStreak = flashTotalMs = 0; nextFlashcard(true); return; }
    if (d.flashKey !== undefined) { flashKey = Number(d.flashKey); flashQ = null; nextFlashcard(true); return; }
    if (d.flashAns !== undefined) {
      if (flashLocked) return;
      flashAttempts++;
      const fb = $('#ng-flash-feedback');
      if (d.flashAns === flashQ.answer) {
        flashLocked = true; flashScore++; flashStreak++;
        const elapsed = Math.max(50, performance.now() - flashStarted);
        flashTotalMs += elapsed;
        renderFlashBoard($('#ng-flash-board'), flashQ, true);
        fb.textContent = `秒答！${6 - flashQ.stringIndex} 弦 ${flashQ.fret} 品就是 ${flashQ.answer}（${(elapsed / 1000).toFixed(1)} 秒）`;
        later(() => nextFlashcard(true), 650);
      } else {
        flashStreak = 0;
        fb.textContent = `不是 ${d.flashAns}，再想想 ${6 - flashQ.stringIndex} 弦空弦往右数 ${flashQ.fret} 品！`;
      }
      return;
    }
    if (btn.id === 'ng-spell-next') { nextSpellQuestion(); return; }
    if (d.spellPc !== undefined) {
      if (spellDone) return;
      const pc = Number(d.spellPc);
      if (await ready()) audio.playNote(60 + pc, { duration: .8 });
      if (spellQ.chord.pcs.includes(pc)) {
        spellPicked.add(pc);
        if (spellPicked.size === spellQ.chord.pcs.length) {
          spellDone = true; spellScore++; spellStreak++;
          const voicing = getStandardChordVoicing(spellQ.chord);
          if (await ready()) audio.playChord(voicing.midis, { duration: 1.8 });
          renderModuleBody();
          later(() => nextSpellQuestion(), 1400);
        } else {
          renderModuleBody();
        }
      } else {
        spellStreak = 0;
        const fb = $('#ng-spell-feedback');
        if (fb) fb.textContent = `${(spellQ.preferFlat ? FLAT_NAMES : SHARP_NAMES)[pc]} 不在 ${spellQ.chord.symbol} 里，对照公式 ${spellQ.chord.degrees.join('–')} 再试试！`;
      }
    }
  });

  container.addEventListener('input', e => {
    if (e.target.id === 'ng-rhythm-bpm') {
      rhythmBpm = Number(e.target.value);
      const out = $('#ng-rhythm-bpm-val');
      if (out) out.textContent = `${rhythmBpm} BPM`;
    }
  });

  container.addEventListener('change', e => {
    if (e.target.id === 'ng-gap-bars') {
      gapSilentBars = Number(e.target.value);
      if (rhythmRunning) { stopRhythm(); toggleRhythm(); }
    }
  });

  renderModuleBody();
  return {
    stop: stopAll,
    onSpace: () => {
      if (activeModule === 0) playEarQuestion(false);
      else if (activeModule === 1) toggleRhythm();
    },
    onTapKey: () => {
      if (activeModule === 1) handleTap();
    }
  };
}
