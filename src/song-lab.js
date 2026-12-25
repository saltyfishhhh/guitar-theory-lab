import { buildChord, getStandardChordVoicing, mod } from './theory.js';

const TUNING = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}

export const ITTE_SECTIONS = {
  verse: {
    id: 'verse',
    name: '前奏 / 主歌 · 4-5-3-6 王道',
    desc: '全曲最核心骨架：F → G → Em → Am，每和弦 1 小节（4 拍），八分音符稳定下拨推进。',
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
    desc: 'Em 与 Am 之间夹半小节 G#dim 往上顶进 Am，是《言って。》副歌最抓人的酸涩推进。',
    chords: [
      { rootPc: 5, type: 'maj7', preferFlat: true, degree: '4maj7', bars: 1 },
      { rootPc: 7, type: 'major', preferFlat: false, degree: '5', bars: 1 },
      { rootPc: 4, type: 'min7', preferFlat: false, degree: '3m7', bars: 0.5 },
      { rootPc: 8, type: 'dim', preferFlat: false, degree: '#5dim', bars: 0.5 },
      { rootPc: 9, type: 'min7', preferFlat: false, degree: '6m7', bars: 1 },
      { rootPc: 5, type: 'major', preferFlat: true, degree: '4', bars: 1 },
      { rootPc: 7, type: 'major', preferFlat: false, degree: '5', bars: 1 },
      { rootPc: 0, type: 'major', preferFlat: false, degree: '1', bars: 1 }
    ]
  },
  modChorus: {
    id: 'modChorus',
    name: '结尾转调副歌 · 整体 +1 品',
    desc: '最后一遍副歌整体升半音到 Db 大调（Gb → Ab → Fm → Bbm），电吉他把整套手型往右平移 1 品即可。',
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

export const ITTE_RIFFS = [
  {
    id: 'intro-a',
    title: '① 前奏招牌主音 A（原版 2弦15品全音推放）',
    badge: '12–15 品 · 与你练的原版同步',
    fmin: 12, fmax: 15, viewMin: 12, viewMax: 16,
    stepsHtml: '完全按原版指法：<b>2弦15 → 13 → 15</b> → <b>2弦15b17r15 全音推放</b> → 2弦13 → 3弦14 → 2弦13 → <b>3弦12-12-14</b> 落稳！（点下方音符条可逐个试听核对指板）',
    dots: [
      { s: 2, f: 15, label: '15↗', role: 'blue' },
      { s: 2, f: 13, label: '13' },
      { s: 3, f: 14, label: '14', role: 'root', halo: true },
      { s: 3, f: 12, label: '12' }
    ],
    tab: '2弦(B): -- 15 - 13 - 15 - 15b17r15 - 13 ---- 13 -----------\n3弦(G): -------------------------------- 14 --- 12 - 12 - 14~',
    seq: [
      [2, 15, 0], [2, 13, 1], [2, 15, 2],
      [2, 15, 3, { bend: 2, bendRelease: true, duration: 2.2, tag: '推放' }],
      [2, 13, 5.5], [3, 14, 6.5], [2, 13, 7.5],
      [3, 12, 9], [3, 12, 10], [3, 14, 11, { duration: 2.4 }]
    ],
    loopSteps: 13.5
  },
  {
    id: 'intro-b',
    title: '② 前奏高潮上扬 B（2弦15/17 滑音换把上 1弦17品）',
    badge: '12–17 品 · 滑音换把',
    fmin: 12, fmax: 17, viewMin: 12, viewMax: 17,
    stepsHtml: '<b>2弦15/17 整手滑音换把</b>（滑全程按实别松劲！）→ 切上 <b>1弦15 → 17 → 15</b> → 顺着 <b>2弦17 → 15 → 13 → 15 → 13</b> 回落 <b class="r">3弦14品(A)</b>。',
    dots: [
      { s: 2, f: 15, label: '15/' },
      { s: 2, f: 17, label: '17', role: 'blue' },
      { s: 1, f: 15, label: '15' },
      { s: 1, f: 17, label: '17', role: 'root', halo: true },
      { s: 2, f: 13, label: '13' },
      { s: 3, f: 14, label: '14', role: 'root', halo: true }
    ],
    tab: '1弦(E): ---------- 15 - 17 - 15 ---------------------\n2弦(B): -- 15/17 --------------- 17 - 15 - 13 - 15 - 13\n3弦(G): ------------------------------------------------ 14~',
    seq: [
      [2, 15, 0, { slideToFret: 17, duration: 1.5, tag: '滑17' }],
      [1, 15, 1.5], [1, 17, 2.5], [1, 15, 3.5],
      [2, 17, 4.5], [2, 15, 5.5], [2, 13, 6.5], [2, 15, 7.5],
      [2, 13, 8.5], [3, 14, 10, { duration: 2.4 }]
    ],
    loopSteps: 12.5
  },
  {
    id: 'intro-end',
    title: '③ 前奏半音下行收尾（E → D# → D → C）',
    badge: '10–14 品 · 结尾控力',
    fmin: 10, fmax: 14, viewMin: 10, viewMax: 15,
    stepsHtml: '3弦12 → 14 → 12 过渡后，切 4 弦走 <b>14(E) → 13(D#) → 12(D) → 10(C)</b> 半音下行收尾；右手收两成力道，让粗弦音量与前面高音均匀衔接。',
    dots: [
      { s: 3, f: 12, label: '12' },
      { s: 3, f: 14, label: '14' },
      { s: 4, f: 14, label: '14' },
      { s: 4, f: 13, label: '13', role: 'blue' },
      { s: 4, f: 12, label: '12' },
      { s: 4, f: 10, label: '10', role: 'root', halo: true }
    ],
    tab: '3弦(G): -- 12 - 14 - 12 ----------------------\n4弦(D): ---------------- 14 - 13 - 12 - 10~ --',
    seq: [
      [3, 12, 0], [3, 14, 1], [3, 12, 2],
      [4, 14, 3], [4, 13, 4], [4, 12, 5], [4, 10, 6, { duration: 3.0 }]
    ],
    loopSteps: 9.5
  },
  {
    id: 'chorus-lead',
    title: '④ 副歌高频推进 Riff（支持 +1 品转调）',
    badge: '副歌伴唱 · 交替拨弦',
    fmin: 12, fmax: 15, viewMin: 12, viewMax: 16,
    stepsHtml: '围着 <b>2弦13/15</b> 和 <b>3弦12</b> 做八分音符高频交替推进，点上方「+1 品转调」可直接练结尾升调版。',
    dots: [
      { s: 2, f: 13, label: '13', role: 'root', halo: true },
      { s: 2, f: 15, label: '15' },
      { s: 3, f: 12, label: '12' },
      { s: 1, f: 12, label: '12', role: 'blue' }
    ],
    tab: '1弦(E): ----------------------------- 12 -------\n2弦(B): -- 13 - 15 - 13 ---- 13 - 15 ---- 15 - 13\n3弦(G): ---------------- 12 --------------------',
    seq: [
      [2, 13, 0], [2, 15, 1], [2, 13, 2], [3, 12, 3],
      [2, 13, 4], [2, 15, 5], [1, 12, 6], [2, 15, 7],
      [2, 13, 8, { duration: 2.0 }]
    ],
    loopSteps: 10
  }
];

export const ITTE_SOLO_PHRASES = [
  {
    id: 'solo-1',
    title: 'Solo ① · 起手推弦切入（12–15 品）',
    badge: 'Solo 入门句 · 2弦推弦',
    fmin: 12, fmax: 15, viewMin: 12, viewMax: 16,
    stepsHtml: '从 <b class="r">3弦14</b> ↔ 3弦12 预热，紧接着 <b>2弦13 → 2弦15b17 全音推弦</b>（三指合力 + 右手护住 3 弦别呲！），回落 2弦13 → 3弦14-12 → 4弦14-12。',
    dots: [
      { s: 3, f: 14, label: '14', role: 'root', halo: true },
      { s: 3, f: 12, label: '12' },
      { s: 2, f: 13, label: '13' },
      { s: 2, f: 15, label: '15↗', role: 'blue' },
      { s: 4, f: 14, label: '14' },
      { s: 4, f: 12, label: '12' }
    ],
    tab: '2弦(B): ---------- 13 - 15b17 - 13 - 15 ---------------\n3弦(G): - 14-12-14 ---------------------- 14-12-14 ----\n4弦(D): ------------------------------------------- 14-12',
    seq: [
      [3, 14, 0], [3, 12, 1], [3, 14, 2],
      [2, 13, 3], [2, 15, 4, { bend: 2, duration: 2.2, tag: '全推' }],
      [2, 13, 6], [2, 15, 7], [3, 14, 8], [3, 12, 9],
      [3, 14, 10], [4, 14, 11], [4, 12, 12, { duration: 2.0 }]
    ],
    loopSteps: 14
  },
  {
    id: 'solo-2',
    title: 'Solo ② · 中把位跑句衔接（9–14 品）',
    badge: '换把过渡 · 滑回高把位',
    fmin: 9, fmax: 14, viewMin: 9, viewMax: 14,
    stepsHtml: '退到 10–13 品把位跑 <b>2弦10-12-13-12-10</b> 接 3弦12-10-12，再用 <b>3弦9/12 滑上 14品</b> 顺滑切回高把位，为下一句机枪段做准备！',
    dots: [
      { s: 2, f: 10, label: '10', role: 'root', halo: true },
      { s: 2, f: 12, label: '12' },
      { s: 2, f: 13, label: '13', role: 'blue' },
      { s: 3, f: 12, label: '12' },
      { s: 3, f: 10, label: '10' },
      { s: 3, f: 9, label: '9/' },
      { s: 3, f: 14, label: '14', role: 'root', halo: true }
    ],
    tab: '2弦(B): - 10-12-13-12-10 ------------------------------\n3弦(G): ----------------- 12-10-12 -- 9/12 - 14 - 12-14',
    seq: [
      [2, 10, 0], [2, 12, 1], [2, 13, 2], [2, 12, 3], [2, 10, 4],
      [3, 12, 5], [3, 10, 6], [3, 12, 7],
      [3, 9, 8.5, { slideToFret: 12, duration: 1.2, tag: '滑12' }], [3, 14, 10], [3, 12, 11], [3, 14, 12, { duration: 2.0 }]
    ],
    loopSteps: 14
  },
  {
    id: 'solo-3',
    title: 'Solo ③ · 招牌「12-15-12-15」高速机枪循环（核心难点！）',
    badge: '最难最燃 · 建议 90 BPM 循环磨',
    fmin: 12, fmax: 15, viewMin: 12, viewMax: 16,
    stepsHtml: '核心就 4 个音不断重复：<b>1弦12 → 1弦15 勾回 1弦12 → 2弦15</b>（食指死钉 1弦12，小指击勾 1弦15，无名指按 2弦15）。点「🔁 循环磨」从 <b>90 BPM</b> 练匀再每次 +5！',
    dots: [
      { s: 1, f: 12, label: '12', role: 'root', halo: true },
      { s: 1, f: 15, label: '15', role: 'blue' },
      { s: 2, f: 15, label: '15' }
    ],
    tab: '1弦(E): - 12h15p12 --- 12h15p12 --- 12h15p12 --- 12h15p12 -\n2弦(B): ----------- 15 ---------- 15 ---------- 15 ---------- 15',
    seq: [
      [1, 12, 0], [1, 15, 0.5], [1, 12, 1], [2, 15, 1.5],
      [1, 12, 2], [1, 15, 2.5], [1, 12, 3], [2, 15, 3.5],
      [1, 12, 4], [1, 15, 4.5], [1, 12, 5], [2, 15, 5.5],
      [1, 12, 6], [1, 15, 6.5], [1, 12, 7], [2, 15, 7.5]
    ],
    loopSteps: 8
  },
  {
    id: 'solo-4',
    title: 'Solo ④ · 双全音推弦 + 17 品高潮收尾（12–17 品）',
    badge: '巅峰收尾 · 双推 + 揉弦',
    fmin: 12, fmax: 17, viewMin: 12, viewMax: 17,
    stepsHtml: '<b>2弦15b17</b> 连续两次干脆的全音推弦，切上 <b>1弦15 → 17 → 15</b> 顶到最高音，再顺着 2弦15-13-15-13 稳落 <b class="r">3弦14品(A)</b> 揉弦收尾！',
    dots: [
      { s: 2, f: 15, label: '15↗', role: 'blue' },
      { s: 1, f: 15, label: '15' },
      { s: 1, f: 17, label: '17', role: 'root', halo: true },
      { s: 2, f: 13, label: '13' },
      { s: 3, f: 14, label: '14', role: 'root', halo: true }
    ],
    tab: '1弦(E): ------------- 15 - 17 - 15 ------------------\n2弦(B): - 15b17 - 15b17 ------------ 15 - 13 - 15 - 13\n3弦(G): ----------------------------------------------- 14~',
    seq: [
      [2, 15, 0, { bend: 2, duration: 1.8, tag: '全推' }],
      [2, 15, 2, { bend: 2, duration: 1.8, tag: '全推' }],
      [1, 15, 4], [1, 17, 5], [1, 15, 6],
      [2, 15, 7], [2, 13, 8], [2, 15, 9], [2, 13, 10],
      [3, 14, 11, { duration: 3.0 }]
    ],
    loopSteps: 14
  }
];

function shiftTabLine(tab, shift) {
  if (!shift) return tab;
  return tab.split('\n').map(line => {
    const colon = line.indexOf(':');
    const prefix = colon >= 0 ? line.slice(0, colon + 1) : '';
    const body = colon >= 0 ? line.slice(colon + 1) : line;
    return prefix + body.replace(/(?<=\s|[-/\\hpbr])(\d+)(?=\s|[-/\\hpbr~]|$)/g, n => String(Number(n) + shift));
  }).join('\n');
}

export function transposeRiff(riff, shift = 0) {
  if (!shift) return riff;
  return {
    ...riff,
    fmin: riff.fmin + shift,
    fmax: riff.fmax + shift,
    viewMin: riff.viewMin + shift,
    viewMax: riff.viewMax + shift,
    dots: riff.dots.map(d => ({ ...d, f: d.f + shift, label: d.label.replace(/\d+/, n => String(Number(n) + shift)) })),
    tab: shiftTabLine(riff.tab, shift),
    seq: riff.seq.map(([s, f, b, opts]) => opts
      ? [s, f + shift, b, opts.slideToFret !== undefined ? { ...opts, slideToFret: opts.slideToFret + shift, tag: `滑${opts.slideToFret + shift}` } : { ...opts }]
      : [s, f + shift, b])
  };
}

function formatNotePill(s, f, opts) {
  if (opts?.slideToFret !== undefined) return `${s}弦${f}/${opts.slideToFret}`;
  if (opts?.bend && opts?.bendRelease) return `${s}弦${f}↗↘`;
  if (opts?.bend) return `${s}弦${f}↗`;
  return `${s}弦${f}`;
}

export function renderSongLab(container, { audio, ready, stop }) {
  let sectionId = 'verse';
  let bpm = 120;
  let modulate = false;
  let backingStop = null;
  let backingActive = false;
  let loopingId = null;
  const timers = new Set();

  const $ = sel => container.querySelector(sel);

  function clearRiffTimers() {
    loopingId = null;
    timers.forEach(clearTimeout);
    timers.clear();
    container.querySelectorAll('.song-play-btn').forEach(b => { b.textContent = b.dataset.label; b.classList.remove('selected'); });
    container.querySelectorAll('.flash, .note-pill.active').forEach(n => n.classList.remove('flash', 'active'));
    container.querySelectorAll('.note-now').forEach(n => { n.textContent = '点击下方任意音符或「▶ 试听」，指板与音符条 1 对 1 同步点亮'; });
  }

  function stopBacking() {
    if (backingStop) { backingStop(); backingStop = null; }
    backingActive = false;
    const btn = $('#song-backing-btn');
    if (btn) btn.textContent = '▶ 伴奏循环';
    const status = $('#song-backing-status');
    if (status) status.textContent = `READY · ${ITTE_SECTIONS[sectionId].name}`;
    container.querySelectorAll('#song-beats span, #song-chords button').forEach(el => el.classList.remove('active'));
  }

  function stopAll() {
    clearRiffTimers();
    stopBacking();
  }

  function flash(svg, s, f) {
    svg.querySelectorAll(`[data-string="${s}"][data-fret="${f}"]`).forEach(node => {
      node.classList.remove('flash'); void node.getBoundingClientRect(); node.classList.add('flash');
    });
  }

  function makeBoard(target, riff) {
    const numFrets = riff.viewMax - riff.viewMin + 1;
    const W = 500, H = 190;
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': `${riff.title} 指板` });
    const leftX = 56, neckW = 426, topY = 16, neckH = 142, nutX = 62;
    const fretW = (leftX + neckW - nutX - 8) / numFrets;
    const xOfFret = f => nutX + (f - riff.viewMin + 0.5) * fretW;
    const yOfStr = s => 30 + (s - 1) * 23;

    svg.append(el('rect', { x: leftX, y: topY, width: neckW, height: neckH, rx: 8, fill: 'var(--surface-2)', stroke: 'var(--neck-stroke)', 'stroke-width': 1.4 }));
    for (let i = 0; i < numFrets; i++) {
      const f = riff.viewMin + i;
      const fx = nutX + (i + 1) * fretW;
      svg.append(el('line', { x1: fx, x2: fx, y1: topY + 3, y2: topY + neckH - 3, stroke: 'var(--fret-wire)', 'stroke-width': 1.5 }));
      svg.append(el('text', { x: xOfFret(f), y: H - 8, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': '12', 'font-weight': '600' }, `${f}品`));
      if ([9, 12, 15, 17].includes(f)) {
        if (f === 12) {
          svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2 - 22, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.32' }));
          svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2 + 22, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.32' }));
        } else {
          svg.append(el('circle', { cx: xOfFret(f), cy: topY + neckH / 2, r: 4.5, fill: 'var(--inlay-color)', opacity: '0.32' }));
        }
      }
    }

    const activeStrings = new Set(riff.dots.map(d => d.s));
    const strNames = ['1(E)', '2(B)', '3(G)', '4(D)', '5(A)', '6(E)'];
    for (let s = 1; s <= 6; s++) {
      const dim = !activeStrings.has(s);
      svg.append(el('line', { x1: leftX + 2, x2: leftX + neckW - 2, y1: yOfStr(s), y2: yOfStr(s), stroke: 'var(--string-color)', 'stroke-width': (1 + (s - 1) * 0.34).toFixed(2), opacity: dim ? '0.25' : '0.85' }));
      svg.append(el('text', { x: 48, y: yOfStr(s) + 4, 'text-anchor': 'end', fill: 'var(--muted)', opacity: dim ? '0.45' : '1', 'font-size': '11', 'font-weight': dim ? '500' : '700' }, strNames[s - 1]));
    }

    for (const d of riff.dots) {
      const cx = xOfFret(d.f), cy = yOfStr(d.s);
      const fill = d.role === 'root' ? 'var(--root)' : d.role === 'blue' ? 'var(--blue)' : 'var(--dot-color)';
      const g = el('g', { class: 'clickable-dot', tabindex: '0', role: 'button', 'aria-label': `${d.s}弦${d.f}品`, 'data-string': d.s, 'data-fret': d.f });
      if (d.halo) g.append(el('circle', { cx, cy, r: 15, fill: 'none', stroke: 'var(--root)', 'stroke-width': 2, 'stroke-dasharray': '3 2', opacity: '0.75' }));
      g.append(el('circle', { class: 'main-dot', cx, cy, r: 11.5, fill, stroke: '#FFFFFF', 'stroke-width': 1.6 }));
      g.append(el('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', fill: d.role === 'blue' ? 'var(--blue-dot-text)' : '#FFFFFF', 'font-size': d.label.length > 2 ? '9' : '10.5', 'font-weight': '750', 'pointer-events': 'none' }, d.label));
      const play = async () => { if (await ready()) { audio.playNote(TUNING[d.s] + d.f, { duration: 1.1 }); flash(svg, d.s, d.f); } };
      g.addEventListener('click', play);
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
      svg.append(g);
    }
    target.append(svg);
    return svg;
  }

  function highlightStep(board, timelineEl, nowEl, seq, i) {
    const [s, f, , opts] = seq[i];
    flash(board, s, f);
    if (opts?.slideToFret !== undefined) flash(board, s, opts.slideToFret);
    if (timelineEl) {
      timelineEl.querySelectorAll('.note-pill').forEach((p, idx) => p.classList.toggle('active', idx === i));
    }
    if (nowEl) {
      const desc = opts?.slideToFret !== undefined ? `${s}弦 ${f}品 滑到 ${opts.slideToFret}品`
        : opts?.bend && opts?.bendRelease ? `${s}弦 ${f}品 全音推放`
        : opts?.bend ? `${s}弦 ${f}品 全音推弦 (+2品音高)`
        : `${s}弦 ${f}品`;
      nowEl.textContent = `▶ 第 ${i + 1} / ${seq.length} 音：${desc}`;
    }
  }

  function schedulePhraseOnce(riff, board, timelineEl, nowEl, speedFactor) {
    const eighthSec = (60 / bpm) / 2 / speedFactor;
    const base = audio.context.currentTime + 0.04;
    riff.seq.forEach(([s, f, step, opts], i) => {
      const next = riff.seq[i + 1];
      const dur = opts?.duration
        ? opts.duration * eighthSec
        : (i === riff.seq.length - 1 ? Math.max(0.75, eighthSec * 2.4) : Math.max(0.14, (next[2] - step) * eighthSec * 1.15));
      const t = base + step * eighthSec;
      audio.playNote(TUNING[s] + f, {
        time: t,
        duration: dur,
        velocity: 0.78,
        bendSemitones: opts?.bend || 0,
        bendRelease: Boolean(opts?.bendRelease),
        slideToMidi: opts?.slideToFret !== undefined ? TUNING[s] + opts.slideToFret : null,
        slideDuration: opts?.slideToFret !== undefined ? eighthSec * 0.7 : 0.12
      });
      const tid = setTimeout(() => {
        timers.delete(tid);
        highlightStep(board, timelineEl, nowEl, riff.seq, i);
      }, Math.max(0, (t - audio.context.currentTime) * 1000));
      timers.add(tid);
    });
    const totalSteps = riff.loopSteps || (riff.seq.at(-1)[2] + 2.5);
    return Math.max(300, totalSteps * eighthSec * 1000);
  }

  async function playRiff(riff, board, timelineEl, nowEl, button, speedFactor = 1, loop = false) {
    if (loop && loopingId === button.id) { clearRiffTimers(); return; }
    if (!await ready()) return;
    clearRiffTimers();
    button.textContent = loop ? '■ 停止循环' : '● 试听中';
    button.classList.add('selected');
    if (loop) {
      loopingId = button.id;
      const run = () => {
        if (loopingId !== button.id) return;
        const ms = schedulePhraseOnce(riff, board, timelineEl, nowEl, speedFactor);
        const tid = setTimeout(() => { timers.delete(tid); run(); }, ms);
        timers.add(tid);
      };
      run();
    } else {
      const ms = schedulePhraseOnce(riff, board, timelineEl, nowEl, speedFactor);
      const endTid = setTimeout(() => { timers.delete(endTid); clearRiffTimers(); }, ms + 120);
      timers.add(endTid);
    }
  }

  async function toggleBacking() {
    if (backingActive) { stopBacking(); return; }
    if (!await ready()) return;
    stop();
    backingActive = true;
    $('#song-backing-btn').textContent = '■ 停止伴奏';
    const items = getItteSectionChords(sectionId);
    const slots = [];
    items.forEach((item, idx) => {
      const count = Math.round(item.bars * 2);
      for (let i = 0; i < count; i++) slots.push({ item, idx, isStart: i === 0 });
    });
    backingStop = audio.loop(() => bpm, (beat, time) => {
      const slotIdx = Math.floor(beat / 2) % slots.length;
      const withinSlot = beat % 2;
      const withinBar = beat % 4;
      const { item, idx, isStart } = slots[slotIdx];
      const len = 60 / bpm;
      const bassMidi = 36 + mod(item.chord.pcs[0]);
      audio.playBassNote(bassMidi, { time, duration: len * 0.45, velocity: 0.30 });
      audio.playBassNote(bassMidi, { time: time + len * 0.5, duration: len * 0.42, velocity: 0.24 });
      audio.playHat(withinBar === 0 || withinBar === 2, time);
      audio.playHat(false, time + len * 0.5);
      if (withinSlot === 0) {
        audio.playChord(item.voicing.midis, { time, duration: len * 1.85, velocity: isStart ? 0.62 : 0.45 });
      }
      audio.at(time, () => {
        if (!backingActive) return;
        container.querySelectorAll('#song-beats span').forEach((s, i) => s.classList.toggle('active', i === withinBar));
        container.querySelectorAll('#song-chords button').forEach((b, i) => b.classList.toggle('active', i === idx));
        $('#song-backing-status').textContent = `当前和弦：${item.chord.symbol} (${item.degree}) · ${bpm} BPM`;
      });
    });
  }

  function renderCard(r, prefix, idx, allowLoop = false) {
    const pills = r.seq.map(([s, f, , opts], i) => {
      const cls = opts?.bend ? 'note-pill is-bend' : opts?.slideToFret !== undefined ? 'note-pill is-slide' : 'note-pill';
      return `<button type="button" class="${cls}" data-step-idx="${i}"><small>${i + 1}</small><span>${formatNotePill(s, f, opts)}</span></button>`;
    }).join('');
    return `
      <div class="lick-box">
        <div class="lick-header">
          <div class="lick-title">${r.title}</div>
          <div class="lick-actions">
            <span class="lick-badge">${r.badge}</span>
            <button class="play-btn song-play-btn" id="${prefix}-slow-${idx}" data-label="0.7× 慢听">0.7× 慢听</button>
            <button class="play-btn song-play-btn" id="${prefix}-play-${idx}" data-label="▶ 试听">▶ 试听</button>
            ${allowLoop ? `<button class="play-btn song-play-btn" id="${prefix}-loop-${idx}" data-label="🔁 循环磨">🔁 循环磨</button>` : ''}
          </div>
        </div>
        <div class="steps-line">${r.stepsHtml}</div>
        <div class="note-now" id="${prefix}-now-${idx}">点击下方任意音符或「▶ 试听」，指板与音符条 1 对 1 同步点亮</div>
        <div class="svg-wrap" id="${prefix}-board-${idx}"></div>
        <div class="note-timeline" id="${prefix}-timeline-${idx}">${pills}</div>
        <div class="tab-box" role="region" aria-label="吉他 TAB" tabindex="0">${r.tab}</div>
      </div>`;
  }

  function bindCard(r, prefix, idx) {
    const board = makeBoard($(`#${prefix}-board-${idx}`), r);
    const timelineEl = $(`#${prefix}-timeline-${idx}`);
    const nowEl = $(`#${prefix}-now-${idx}`);
    timelineEl.querySelectorAll('.note-pill').forEach((pill, i) => {
      pill.onclick = async () => {
        if (!await ready()) return;
        const [s, f, , opts] = r.seq[i];
        audio.playNote(TUNING[s] + f, {
          duration: 1.0,
          velocity: 0.8,
          bendSemitones: opts?.bend || 0,
          bendRelease: Boolean(opts?.bendRelease),
          slideToMidi: opts?.slideToFret !== undefined ? TUNING[s] + opts.slideToFret : null,
          slideDuration: 0.16
        });
        highlightStep(board, timelineEl, nowEl, r.seq, i);
      };
    });
    $(`#${prefix}-play-${idx}`).onclick = () => playRiff(r, board, timelineEl, nowEl, $(`#${prefix}-play-${idx}`), 1, false);
    $(`#${prefix}-slow-${idx}`).onclick = () => playRiff(r, board, timelineEl, nowEl, $(`#${prefix}-slow-${idx}`), 0.7, false);
    $(`#${prefix}-loop-${idx}`).onclick = () => playRiff(r, board, timelineEl, nowEl, $(`#${prefix}-loop-${idx}`), 1, true);
  }

  function render() {
    const items = getItteSectionChords(sectionId);
    const shift = modulate ? 1 : 0;
    const riffs = ITTE_RIFFS.map(r => transposeRiff(r, shift));
    container.innerHTML = `
      <div class="section-heading">
        <div>
          <span class="eyebrow">08 / SONG PRACTICE · YORUSHIKA</span>
          <h2>ヨルシカ · 《言って。》实战练习台</h2>
          <p>原调 C 大调（A 小调）· 原速 180 BPM · 每段均配有「逐音同步条」，点任意音符或试听时与指板 1 对 1 高亮对齐。</p>
        </div>
        <span class="pill">Key: ${modulate ? 'Db (+1 升调)' : 'C / Am'} · 目标 180 BPM</span>
      </div>
      <div class="panel phrasing-toolbar">
        <div class="controls wrap">
          <label>伴奏段落
            <div id="song-sections" class="button-row" role="group">
              ${Object.values(ITTE_SECTIONS).map(s => `<button data-sec="${s.id}" aria-pressed="${s.id === sectionId}">${s.name}</button>`).join('')}
            </div>
          </label>
          <label>快捷速度
            <div id="song-bpm-presets" class="button-row" role="group">
              ${[[90, '90 Solo拆句'], [120, '120 稳手感'], [150, '150 冲刺'], [180, '180 原速']].map(([v, l]) => `<button data-bpm="${v}" aria-pressed="${bpm === v}">${l}</button>`).join('')}
            </div>
          </label>
        </div>
        <div class="phrasing-backing">
          <button id="song-backing-btn" class="primary">${backingActive ? '■ 停止伴奏' : '▶ 伴奏循环'}</button>
          <label>速度 <output id="song-bpm-val">${bpm} BPM</output><input id="song-bpm" type="range" min="80" max="180" value="${bpm}"></label>
          <div id="song-beats" class="beats"><span>1</span><span>2</span><span>3</span><span>4</span></div>
          <span id="song-backing-status" class="status">READY · ${ITTE_SECTIONS[sectionId].name}</span>
        </div>
      </div>
      <div class="panel">
        <div class="card-tag">🔥 吉他 Solo 分段攻克 · 4 句原版拆解（逐音同步指板 + 单句「🔁 循环磨」）</div>
        <h3>先拉到 90 BPM 逐音点亮看清每个把位，再用「🔁 循环磨」把第 ③ 句机枪循环磨匀</h3>
        <div class="licks-grid">
          ${ITTE_SOLO_PHRASES.map((s, idx) => renderCard(s, 'solo', idx, true)).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-title">
          <h3>和弦骨架速查（点击单听每个和弦）</h3>
          <button id="song-mod-toggle" type="button" aria-pressed="${modulate}">${modulate ? '✓ 已开启结尾 +1 品转调' : '预览结尾 +1 品转调'}</button>
        </div>
        <p class="desc">${ITTE_SECTIONS[sectionId].desc}</p>
        <div id="song-chords" class="sequence">
          ${items.map((item, idx) => `<button data-chord-idx="${idx}"><small>${item.degree} · ${item.bars === 0.5 ? '半小节' : '1 小节'}</small><strong>${item.chord.symbol}</strong></button>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="card-tag">前奏原版 & 副歌主音精练 · 10–17 品（已对齐 2弦15品推放 + 15/17 滑音换把 + 半音收尾）</div>
        <h3>跟着上方「前奏 / 主歌」伴奏循环合弹，点击逐音条可单步核对每一个品格</h3>
        <div class="licks-grid">
          ${riffs.map((r, idx) => renderCard(r, 'song', idx, true)).join('')}
        </div>
      </div>
      <div class="tip">
        完整原谱参考：
        <a href="https://ja.chordwiki.org/wiki/%E8%A8%80%E3%81%A3%E3%81%A6%E3%80%82" target="_blank" rel="noopener">ChordWiki 完整和弦谱（含转调标注）</a> ·
        <a href="https://www.ufret.jp/song.php?data=44046" target="_blank" rel="noopener">U-FRET 自动滚动和弦谱</a> ·
        <a href="https://tabs.ultimate-guitar.com/tab/5538441" target="_blank" rel="noopener">Ultimate Guitar 前奏主音 TAB</a> ·
        <a href="https://www.youtube.com/watch?v=18KRbibOxFI" target="_blank" rel="noopener">YouTube 主音分段 TAB 带练（Solo 在 4:12）</a>
      </div>`;

    container.querySelectorAll('#song-sections button').forEach(btn => {
      btn.onclick = () => {
        stopBacking();
        sectionId = btn.dataset.sec;
        modulate = sectionId === 'modChorus';
        render();
      };
    });
    container.querySelectorAll('#song-bpm-presets button').forEach(btn => {
      btn.onclick = () => {
        bpm = Number(btn.dataset.bpm);
        $('#song-bpm').value = String(bpm);
        $('#song-bpm-val').textContent = `${bpm} BPM`;
        container.querySelectorAll('#song-bpm-presets button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm)));
      };
    });
    $('#song-bpm').oninput = e => {
      bpm = Number(e.target.value);
      $('#song-bpm-val').textContent = `${bpm} BPM`;
      container.querySelectorAll('#song-bpm-presets button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.bpm) === bpm)));
    };
    $('#song-backing-btn').onclick = toggleBacking;
    $('#song-mod-toggle').onclick = () => {
      stopBacking();
      modulate = !modulate;
      sectionId = modulate ? 'modChorus' : (sectionId === 'modChorus' ? 'chorus' : sectionId);
      render();
    };
    container.querySelectorAll('#song-chords button').forEach(btn => {
      btn.onclick = async () => {
        const item = items[Number(btn.dataset.chordIdx)];
        if (item && await ready()) audio.playChord(item.voicing.midis, { mode: 'strum', duration: 1.6 });
      };
    });

    ITTE_SOLO_PHRASES.forEach((s, idx) => bindCard(s, 'solo', idx));
    riffs.forEach((r, idx) => bindCard(r, 'song', idx));
  }

  render();
  return {
    toggleBacking,
    stop: stopAll
  };
}
