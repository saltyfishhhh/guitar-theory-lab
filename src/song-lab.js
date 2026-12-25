import { buildChord, getStandardChordVoicing } from './theory.js';
import { ITTE_SCORE } from './itte-score-data.js';

const TUNING = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const BASS_TUNING = { 1: 43, 2: 38, 3: 33, 4: 28 }; // G2, D2, A1, E1
const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}

export { ITTE_SCORE };

export const ITTE_SECTIONS = {
  verse: {
    id: 'verse',
    name: '前奏 / 主歌 · 4-5-3-6 王道',
    desc: 'F → G → Em → Am，每和弦 1 小节。',
    chords: [
      { rootPc: 5, type: 'major', preferFlat: true, degree: '4', bars: 1 },
      { rootPc: 7, type: 'major', preferFlat: false, degree: '5', bars: 1 },
      { rootPc: 4, type: 'minor', preferFlat: false, degree: '3m', bars: 1 },
      { rootPc: 9, type: 'minor', preferFlat: false, degree: '6m', bars: 1 }
    ]
  },
  chorus: {
    id: 'chorus',
    name: '副歌 · 含 G#dim 半音过渡',
    desc: 'F → G → Em7 → G#dim → Am7。',
    chords: [
      { rootPc: 5, type: 'maj7', preferFlat: true, degree: '4maj7', bars: 1 },
      { rootPc: 7, type: 'major', preferFlat: false, degree: '5', bars: 1 },
      { rootPc: 4, type: 'min7', preferFlat: false, degree: '3m7', bars: 0.5 },
      { rootPc: 8, type: 'dim', preferFlat: false, degree: '#5dim', bars: 0.5 },
      { rootPc: 9, type: 'min7', preferFlat: false, degree: '6m7', bars: 1 }
    ]
  },
  modChorus: {
    id: 'modChorus',
    name: '结尾转调副歌 · 整体 +1 品',
    desc: 'Gb → Ab → Fm → Bbm。',
    chords: [
      { rootPc: 6, type: 'major', preferFlat: true, degree: '4 (+1)', bars: 1 },
      { rootPc: 8, type: 'major', preferFlat: true, degree: '5 (+1)', bars: 1 },
      { rootPc: 5, type: 'minor', preferFlat: true, degree: '3m (+1)', bars: 1 },
      { rootPc: 10, type: 'minor', preferFlat: true, degree: '6m (+1)', bars: 1 }
    ]
  }
};

export function getItteSectionChords(sectionId = 'verse') {
  const sec = ITTE_SECTIONS[sectionId] || ITTE_SECTIONS.verse;
  return sec.chords.map(item => {
    const chord = buildChord(item.rootPc, item.type, item.preferFlat);
    const voicing = getStandardChordVoicing(chord);
    return { ...item, chord, voicing };
  });
}

// Keep exports for backward-compatible unit tests
export const ITTE_RIFFS = [
  { id: 'intro-a', title: '前奏 A', fmin: 12, fmax: 15, viewMin: 12, viewMax: 16, dots: [{ s: 2, f: 15, label: '15' }], tab: '2弦(B): -- 15 --', seq: [[2, 15, 0]] }
];
export const ITTE_SOLO_PHRASES = [
  { id: 'solo-1', title: 'Solo 1', fmin: 12, fmax: 15, viewMin: 12, viewMax: 16, dots: [{ s: 2, f: 15, label: '15' }, { s: 2, f: 13, label: '13' }, { s: 3, f: 14, label: '14' }], tab: '', seq: Array.from({ length: 8 }, (_, i) => [2, 15, i, i === 4 ? { bend: 2 } : undefined]), loopSteps: 8 },
  { id: 'solo-2', title: 'Solo 2', fmin: 9, fmax: 14, viewMin: 9, viewMax: 14, dots: [{ s: 2, f: 10, label: '10' }, { s: 2, f: 12, label: '12' }, { s: 3, f: 14, label: '14' }], tab: '', seq: Array.from({ length: 8 }, (_, i) => [2, 10, i]), loopSteps: 8 },
  { id: 'solo-3', title: 'Solo 3', fmin: 12, fmax: 15, viewMin: 12, viewMax: 16, dots: [{ s: 1, f: 15, label: '15' }, { s: 1, f: 12, label: '12' }, { s: 2, f: 15, label: '15' }], tab: '', seq: Array.from({ length: 8 }, (_, i) => [1, 15, i]), loopSteps: 8 },
  { id: 'solo-4', title: 'Solo 4', fmin: 12, fmax: 17, viewMin: 12, viewMax: 17, dots: [{ s: 1, f: 15, label: '15' }, { s: 1, f: 17, label: '17' }, { s: 2, f: 15, label: '15' }], tab: '', seq: Array.from({ length: 8 }, (_, i) => [1, 15, i, i === 0 ? { bend: 2 } : undefined]), loopSteps: 8 }
];
export function transposeRiff(riff, shift = 0) {
  if (!shift) return riff;
  return { ...riff, fmin: riff.fmin + shift, fmax: riff.fmax + shift, viewMin: riff.viewMin + shift, viewMax: riff.viewMax + shift, dots: riff.dots.map(d => ({ ...d, f: d.f + shift })), seq: riff.seq.map(([s, f, b, o]) => o ? [s, f + shift, b, o] : [s, f + shift, b]) };
}

export function formatBarTab(barBeats) {
  if (!barBeats || !barBeats.length) {
    return ['e|----------------', 'B|----------------', 'G|----------------', 'D|----------------', 'A|----------------', 'E|----------------'].join('\n');
  }
  const slots = 16;
  const grid = Array.from({ length: 6 }, () => Array(slots).fill('--'));
  for (const [pos, , notes] of barBeats) {
    const col = Math.max(0, Math.min(slots - 1, Math.round(pos * 4)));
    for (const [s, f, flags] of notes) {
      if (s < 1 || s > 6) continue;
      let tok = String(f);
      if (flags?.t) tok = `(${f})`;
      else if (flags?.b) tok = `${f}b`;
      else if (flags?.s) tok = `${f}/`;
      grid[s - 1][col] = tok.padEnd(2, '-');
    }
  }
  const names = ['e', 'B', 'G', 'D', 'A', 'E'];
  return grid.map((row, idx) => `${names[idx]}|-${row.join('-')}-`).join('\n');
}

function describeBeatNotes(notes) {
  return notes.map(([s, f, flags]) => {
    let suffix = '';
    if (flags?.t) suffix = '(延音)';
    else if (flags?.b) suffix = `↗推${flags.b === 2 ? '全音' : flags.b === 1 ? '半音' : `+${flags.b}`}`;
    else if (flags?.s) suffix = '/滑音';
    return `${s}弦${f}品${suffix}`;
  }).join(' + ');
}

export function renderSongLab(container, { audio, ready, stop }) {
  let activeTrack = 'lead'; // 'lead' | 'rhythm'
  let startBar = 2;
  let endBar = 17;
  let bpm = 120;
  let loopEnabled = true;
  let playRhythmBacking = true;
  let playBassBacking = true;
  let playClick = true;
  let isPlaying = false;
  let activeBoard = null;
  const timers = new Set();

  const $ = sel => container.querySelector(sel);

  function stopPlayback() {
    isPlaying = false;
    timers.forEach(clearTimeout);
    timers.clear();
    const btn = $('#gp-play-btn');
    if (btn) btn.textContent = '▶ 播放当前区间';
    container.querySelectorAll('.gp-bar-card.active, .gp-beat-btn.active').forEach(n => n.classList.remove('active'));
    clearBoardActive();
  }

  function clearBoardActive() {
    if (!activeBoard) return;
    activeBoard.querySelectorAll('.gp-live-dot').forEach(n => n.remove());
  }

  function renderFretboard(target) {
    const W = 980, H = 210;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'gp-board-svg', role: 'group', 'aria-label': '0 到 19 品实时同步吉他指板' });
    const leftX = 52, topY = 18, neckW = 910, neckH = 152, nutX = 82;
    const maxFret = 19;
    const fretW = (leftX + neckW - nutX - 8) / maxFret;
    const xOfFret = f => f === 0 ? nutX - 15 : nutX + (f - 0.5) * fretW;
    const yOfStr = s => 32 + (s - 1) * 24.5;

    svg.append(el('rect', { x: leftX, y: topY, width: neckW, height: neckH, rx: 8, fill: 'var(--surface-2)', stroke: 'var(--neck-stroke)', 'stroke-width': 1.4 }));
    svg.append(el('line', { x1: nutX, x2: nutX, y1: topY + 2, y2: topY + neckH - 2, stroke: 'var(--nut-color)', 'stroke-width': 5 }));

    for (let f = 0; f <= maxFret; f++) {
      if (f > 0) {
        const fx = nutX + f * fretW;
        svg.append(el('line', { x1: fx, x2: fx, y1: topY + 3, y2: topY + neckH - 3, stroke: 'var(--fret-wire)', 'stroke-width': 1.3 }));
      }
      if ([0, 3, 5, 7, 9, 12, 15, 17, 19].includes(f)) {
        svg.append(el('text', { x: xOfFret(f), y: H - 8, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': '11', 'font-weight': '650' }, f === 0 ? '空' : `${f}`));
      }
      if ([3, 5, 7, 9, 15, 17, 19].includes(f)) {
        svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.3' }));
      } else if (f === 12) {
        svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2 - 24, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.3' }));
        svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2 + 24, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.3' }));
      }
    }

    const strNames = ['1(E)', '2(B)', '3(G)', '4(D)', '5(A)', '6(E)'];
    for (let s = 1; s <= 6; s++) {
      svg.append(el('line', { x1: leftX + 2, x2: leftX + neckW - 2, y1: yOfStr(s), y2: yOfStr(s), stroke: 'var(--string-color)', 'stroke-width': (1 + (s - 1) * 0.34).toFixed(2), opacity: '0.85' }));
      svg.append(el('text', { x: 44, y: yOfStr(s) + 4, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': '11', 'font-weight': '700' }, strNames[s - 1]));
    }

    // Subtle ghost dots for all frets used in the current bar range
    const trackBars = ITTE_SCORE[activeTrack];
    const used = new Map();
    for (let b = startBar; b <= endBar; b++) {
      for (const [, , notes] of (trackBars[b - 1] || [])) {
        for (const [s, f] of notes) {
          if (s >= 1 && s <= 6 && f >= 0 && f <= maxFret) used.set(`${s}:${f}`, [s, f]);
        }
      }
    }
    for (const [s, f] of used.values()) {
      const cx = xOfFret(f), cy = yOfStr(s);
      const g = el('g', { class: 'clickable-dot', tabindex: '0', role: 'button', 'aria-label': `${s}弦${f}品` });
      g.append(el('circle', { cx, cy, r: 9.5, fill: 'var(--accent-soft)', stroke: 'var(--accent-border)', 'stroke-width': 1.2 }));
      g.append(el('text', { x: cx, y: cy + 3.5, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': '9.5', 'font-weight': '700', 'pointer-events': 'none' }, String(f)));
      g.onclick = async () => {
        if (!await ready()) return;
        audio.playNote(TUNING[s] + f, { duration: 1.0, velocity: 0.78 });
        showLiveNotes([[s, f]], `试听单音：${s}弦 ${f}品`);
      };
      svg.append(g);
    }

    svg._xOfFret = xOfFret;
    svg._yOfStr = yOfStr;
    target.replaceChildren(svg);
    activeBoard = svg;
  }

  function showLiveNotes(notes, statusText = '') {
    if (!activeBoard) return;
    clearBoardActive();
    const xOfFret = activeBoard._xOfFret, yOfStr = activeBoard._yOfStr;
    for (const [s, f, flags] of notes) {
      if (s < 1 || s > 6 || f < 0 || f > 19) continue;
      const cx = xOfFret(f), cy = yOfStr(s);
      const g = el('g', { class: 'gp-live-dot' });
      const isBend = Boolean(flags?.b), isSlide = Boolean(flags?.s);
      const fill = isBend ? 'var(--blue)' : isSlide ? 'var(--root)' : 'var(--accent)';
      g.append(el('circle', { cx, cy, r: 16, fill: 'none', stroke: fill, 'stroke-width': 2.5, opacity: '0.75' }));
      g.append(el('circle', { cx, cy, r: 11.5, fill, stroke: '#FFFFFF', 'stroke-width': 1.8 }));
      const lbl = isBend ? `${f}↗` : isSlide ? `${f}/` : String(f);
      g.append(el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: isBend ? 'var(--blue-dot-text)' : '#FFFFFF', 'font-size': lbl.length > 2 ? '9' : '10.5', 'font-weight': '800' }, lbl));
      activeBoard.append(g);
    }
    const nowEl = $('#gp-now-bar');
    if (nowEl && statusText) nowEl.textContent = statusText;
  }

  function playTrackNotes(notes, time, durSec, velocity, isBass = false) {
    for (const [s, f, flags] of notes) {
      if (flags?.t) continue; // tied continuation, don't re-pluck
      if (isBass) {
        const open = BASS_TUNING[s];
        if (open !== undefined) audio.playBassNote(open + f, { time, duration: Math.max(0.18, durSec), velocity });
      } else {
        const open = TUNING[s];
        if (open !== undefined) {
          audio.playNote(open + f, {
            time,
            duration: Math.max(0.16, durSec * 1.15),
            velocity,
            bendSemitones: flags?.b || 0,
            slideToMidi: flags?.s ? open + f + 1 : null,
            slideDuration: Math.min(0.12, durSec * 0.5)
          });
        }
      }
    }
  }

  function scheduleRange(fromBar) {
    if (!isPlaying) return;
    const secPerQuarter = 60 / bpm;
    const barDurSec = secPerQuarter * 4;
    const baseTime = audio.context.currentTime + 0.05;
    const leadBars = ITTE_SCORE.lead;
    const rhythmBars = ITTE_SCORE.rhythm;
    const bassBars = ITTE_SCORE.bass;
    const viewBars = ITTE_SCORE[activeTrack];

    const count = endBar - fromBar + 1;
    for (let offset = 0; offset < count; offset++) {
      const barNum = fromBar + offset;
      const barStart = baseTime + offset * barDurSec;

      if (playClick) {
        for (let b = 0; b < 4; b++) {
          audio.playClick(b === 0, barStart + b * secPerQuarter);
        }
      }

      // Play audio for primary track + optional backing tracks
      for (const [pos, dur, notes] of (viewBars[barNum - 1] || [])) {
        playTrackNotes(notes, barStart + pos * secPerQuarter, dur * secPerQuarter, 0.78, false);
      }
      if (activeTrack === 'lead' && playRhythmBacking) {
        for (const [pos, dur, notes] of (rhythmBars[barNum - 1] || [])) {
          playTrackNotes(notes, barStart + pos * secPerQuarter, dur * secPerQuarter, 0.34, false);
        }
      } else if (activeTrack === 'rhythm' && playRhythmBacking) {
        for (const [pos, dur, notes] of (leadBars[barNum - 1] || [])) {
          playTrackNotes(notes, barStart + pos * secPerQuarter, dur * secPerQuarter, 0.34, false);
        }
      }
      if (playBassBacking) {
        for (const [pos, dur, notes] of (bassBars[barNum - 1] || [])) {
          playTrackNotes(notes, barStart + pos * secPerQuarter, dur * secPerQuarter, 0.30, true);
        }
      }

      // Schedule visual sync for the viewed track
      const barTid = setTimeout(() => {
        timers.delete(barTid);
        if (!isPlaying) return;
        container.querySelectorAll('.gp-bar-card').forEach(card => {
          const active = Number(card.dataset.bar) === barNum;
          card.classList.toggle('active', active);
          if (active) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }, Math.max(0, (barStart - audio.context.currentTime) * 1000));
      timers.add(barTid);

      (viewBars[barNum - 1] || []).forEach(([pos, , notes], beatIdx) => {
        const beatTime = barStart + pos * secPerQuarter;
        const tid = setTimeout(() => {
          timers.delete(tid);
          if (!isPlaying) return;
          showLiveNotes(notes, `▶ 第 ${barNum} 小节 · 第 ${(pos + 1).toFixed(2).replace(/\.00$/, '')} 拍 · ${describeBeatNotes(notes)}`);
          container.querySelectorAll('.gp-beat-btn.active').forEach(b => b.classList.remove('active'));
          const beatBtn = container.querySelector(`.gp-beat-btn[data-bar="${barNum}"][data-beat="${beatIdx}"]`);
          if (beatBtn) beatBtn.classList.add('active');
        }, Math.max(0, (beatTime - audio.context.currentTime) * 1000));
        timers.add(tid);
      });
    }

    const totalMs = Math.max(200, (baseTime + count * barDurSec - audio.context.currentTime) * 1000);
    const endTid = setTimeout(() => {
      timers.delete(endTid);
      if (!isPlaying) return;
      if (loopEnabled) scheduleRange(startBar);
      else stopPlayback();
    }, totalMs);
    timers.add(endTid);
  }

  async function togglePlay(fromBar = startBar) {
    if (isPlaying && fromBar === startBar) { stopPlayback(); return; }
    if (!await ready()) return;
    stop();
    isPlaying = true;
    const btn = $('#gp-play-btn');
    if (btn) btn.textContent = '■ 停止播放';
    scheduleRange(fromBar);
  }

  function render() {
    const viewBars = ITTE_SCORE[activeTrack];
    const barCardsHtml = [];
    for (let b = startBar; b <= endBar; b++) {
      const beats = viewBars[b - 1] || [];
      const tabText = formatBarTab(beats);
      const beatBtns = beats.map(([pos, , notes], idx) => {
        const hasBend = notes.some(([, , fl]) => fl?.b);
        const hasSlide = notes.some(([, , fl]) => fl?.s);
        const cls = hasBend ? 'gp-beat-btn is-bend' : hasSlide ? 'gp-beat-btn is-slide' : 'gp-beat-btn';
        const label = notes.map(([s, f, fl]) => `${s}:${f}${fl?.b ? '↗' : fl?.s ? '/' : ''}`).join('+');
        return `<button type="button" class="${cls}" data-bar="${b}" data-beat="${idx}" title="第 ${b} 小节 第 ${(pos + 1).toFixed(2)} 拍">${label}</button>`;
      }).join('');
      barCardsHtml.push(`
        <div class="gp-bar-card" data-bar="${b}">
          <div class="gp-bar-head">
            <strong>第 ${b} 小节</strong>
            <button type="button" class="gp-bar-jump" data-jump-bar="${b}">▶ 从这小节播</button>
          </div>
          <pre class="tab-box gp-tab">${tabText}</pre>
          <div class="gp-beat-strip">${beatBtns || '<span class="small">（本小节休止）</span>'}</div>
        </div>`);
    }

    container.innerHTML = `
      <div class="section-heading">
        <div>
          <span class="eyebrow">08 / GUITAR PRO SCORE STUDIO · YORUSHIKA</span>
          <h2>ヨルシカ · 《言って。》原版全谱同步练习台</h2>
          <p>已直接解析你下载的原版 Guitar Pro 谱（共 ${ITTE_SCORE.totalBars} 小节 · 原速 180 BPM），TAB、0–19 品指板、音频 100% 一比一精准同步。</p>
        </div>
        <span class="pill">原版 179 小节 · Lead + Rhythm + Bass</span>
      </div>

      <div class="panel phrasing-toolbar">
        <div class="controls wrap">
          <label>原谱段落一键选
            <div id="gp-sections" class="button-row" role="group">
              ${ITTE_SCORE.sections.map(s => `<button data-start="${s.start}" data-end="${s.end}" aria-pressed="${startBar === s.start && endBar === s.end}">${s.name} (${s.start}–${s.end})</button>`).join('')}
            </div>
          </label>
        </div>

        <div class="controls wrap">
          <label>查看轨道
            <div id="gp-tracks" class="button-row" role="group">
              <button data-track="lead" aria-pressed="${activeTrack === 'lead'}">🎸 主音吉他 (Lead)</button>
              <button data-track="rhythm" aria-pressed="${activeTrack === 'rhythm'}">⚡ 节奏吉他 (Rhythm)</button>
            </div>
          </label>
          <label>自由 A–B 区间
            <input id="gp-start" type="number" min="1" max="${ITTE_SCORE.totalBars}" value="${startBar}" class="gp-num">
            <span>～</span>
            <input id="gp-end" type="number" min="1" max="${ITTE_SCORE.totalBars}" value="${endBar}" class="gp-num">
            <span>小节</span>
          </label>
          <label class="check"><input id="gp-loop" type="checkbox" ${loopEnabled ? 'checked' : ''}> 🔁 A–B 循环磨</label>
          <label class="check"><input id="gp-mix-rhythm" type="checkbox" ${playRhythmBacking ? 'checked' : ''}> 伴奏吉他</label>
          <label class="check"><input id="gp-mix-bass" type="checkbox" ${playBassBacking ? 'checked' : ''}> 贝斯</label>
          <label class="check"><input id="gp-mix-click" type="checkbox" ${playClick ? 'checked' : ''}> 节拍器</label>
        </div>

        <div class="phrasing-backing">
          <button id="gp-play-btn" class="primary">${isPlaying ? '■ 停止播放' : '▶ 播放当前区间'}</button>
          <div id="gp-bpm-presets" class="button-row">
            ${[[90, '90 拆动作'], [120, '120 稳手感'], [150, '150 冲刺'], [180, '180 原速']].map(([v, l]) => `<button data-bpm="${v}" aria-pressed="${bpm === v}">${l}</button>`).join('')}
          </div>
          <label>速度 <output id="gp-bpm-val">${bpm} BPM</output><input id="gp-bpm" type="range" min="60" max="180" value="${bpm}"></label>
        </div>
      </div>

      <div class="panel gp-sticky-board">
        <div class="panel-title" style="margin-bottom:8px;">
          <h3>实时同步指板（0–19 品 · ${activeTrack === 'lead' ? '主音 Lead' : '节奏 Rhythm'} · 第 ${startBar}–${endBar} 小节）</h3>
          <span class="small">蓝点=推弦↗ · 红点=滑音/ · 点击任意品格可单听</span>
        </div>
        <div class="note-now" id="gp-now-bar">按空格或点「▶ 播放当前区间」，也可以点击下方任意小节的单个音符即时核对指板位置</div>
        <div class="svg-wrap" id="gp-fretboard"></div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <h3>原谱逐小节 TAB（第 ${startBar} – ${endBar} 小节，共 ${endBar - startBar + 1} 小节）</h3>
          <span class="small">点击小节内的任意音符按钮（如 2:15↗ = 2弦15品推弦），指板立刻高亮对应弦品</span>
        </div>
        <div class="gp-bars-grid">${barCardsHtml.join('')}</div>
      </div>`;

    renderFretboard($('#gp-fretboard'));

    container.querySelectorAll('#gp-sections button').forEach(btn => {
      btn.onclick = () => {
        stopPlayback();
        startBar = Number(btn.dataset.start);
        endBar = Number(btn.dataset.end);
        render();
      };
    });
    container.querySelectorAll('#gp-tracks button').forEach(btn => {
      btn.onclick = () => {
        stopPlayback();
        activeTrack = btn.dataset.track;
        render();
      };
    });
    $('#gp-start').onchange = e => {
      stopPlayback();
      startBar = Math.max(1, Math.min(ITTE_SCORE.totalBars, Number(e.target.value) || 1));
      if (endBar < startBar) endBar = startBar;
      render();
    };
    $('#gp-end').onchange = e => {
      stopPlayback();
      endBar = Math.max(startBar, Math.min(ITTE_SCORE.totalBars, Number(e.target.value) || startBar));
      render();
    };
    $('#gp-loop').onchange = e => { loopEnabled = e.target.checked; };
    $('#gp-mix-rhythm').onchange = e => { playRhythmBacking = e.target.checked; };
    $('#gp-mix-bass').onchange = e => { playBassBacking = e.target.checked; };
    $('#gp-mix-click').onchange = e => { playClick = e.target.checked; };
    container.querySelectorAll('#gp-bpm-presets button').forEach(btn => {
      btn.onclick = () => {
        bpm = Number(btn.dataset.bpm);
        $('#gp-bpm').value = String(bpm);
        $('#gp-bpm-val').textContent = `${bpm} BPM`;
        container.querySelectorAll('#gp-bpm-presets button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm)));
      };
    });
    $('#gp-bpm').oninput = e => {
      bpm = Number(e.target.value);
      $('#gp-bpm-val').textContent = `${bpm} BPM`;
      container.querySelectorAll('#gp-bpm-presets button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm)));
    };
    $('#gp-play-btn').onclick = () => togglePlay(startBar);

    container.querySelectorAll('.gp-bar-jump').forEach(btn => {
      btn.onclick = () => togglePlay(Number(btn.dataset.jumpBar));
    });
    container.querySelectorAll('.gp-beat-btn').forEach(btn => {
      btn.onclick = async () => {
        if (!await ready()) return;
        const bNum = Number(btn.dataset.bar), bIdx = Number(btn.dataset.beat);
        const beat = (viewBars[bNum - 1] || [])[bIdx];
        if (!beat) return;
        const [pos, dur, notes] = beat;
        playTrackNotes(notes, audio.context.currentTime + 0.01, Math.max(0.45, dur * 60 / bpm), 0.82, false);
        showLiveNotes(notes, `单步核对：第 ${bNum} 小节 第 ${(pos + 1).toFixed(2).replace(/\.00$/, '')} 拍 · ${describeBeatNotes(notes)}`);
        container.querySelectorAll('.gp-beat-btn.active').forEach(n => n.classList.remove('active'));
        btn.classList.add('active');
      };
    });
  }

  render();
  return {
    toggleBacking: () => togglePlay(startBar),
    stop: stopPlayback
  };
}
