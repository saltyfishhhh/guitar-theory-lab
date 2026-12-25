import { getNoteName, getBluesVoicings, mod } from './theory.js';

const TUNING = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const F_PC = 5;
const BLUES_MAP = { 0: "1", 3: "b3", 5: "4", 6: "b5", 7: "5", 10: "b7" };
export const PHRASING_KEYS = [
  { pc: 5, name: 'F' },
  { pc: 7, name: 'G' },
  { pc: 9, name: 'A' },
  { pc: 4, name: 'E' }
];

export function computeBoxDots(fmin, fmax, rootPc = F_PC) {
  const dots = [];
  for (let s = 1; s <= 6; s++) {
    for (let f = fmin; f <= fmax; f++) {
      const midi = TUNING[s] + f;
      const iv = ((midi - rootPc) % 12 + 12) % 12;
      if (BLUES_MAP[iv]) {
        const label = BLUES_MAP[iv];
        dots.push({ s, f, midi, label, role: label === "1" ? "root" : label === "b5" ? "blue" : "scale" });
      }
    }
  }
  return dots;
}

export const BOXES = [
  {
    id: 1,
    title: "把位 1 · 经典万金油大本营",
    subtitle: "最容易上手的核心把位，6 弦 1 品 / 4 弦 3 品 / 1 弦 1 品三个红点稳稳兜底",
    fmin: 1, fmax: 4, viewMin: 1, viewMax: 5,
    islandStrings: [3, 4],
    islandTitle: "先只用 3 弦 & 4 弦的「5 格黄金小岛」造句",
    islandDesc: "忘掉其他 4 根弦！盯住蓝框里这 5 个点配伴奏玩 2 分钟，专心玩<b>停顿、重复、滑音</b>，手再也不会迷路。",
    anchorDot: [4, 3],
    anchorTitle: "不从 6 弦起手！直接「空降 4 弦 3 品红点」",
    anchorDesc: "练琴时直接空降到中间的 <b>4 弦 3 品红点</b>，往高音（3 弦）或低音（4/5 弦）走 2~3 个邻居音再回家。",
    anchorArrows: [
      { from: [4, 3], to: [3, 3], dx: 20, dy: 0, lx: 18, ly: 3, label: "往高音" },
      { from: [4, 3], to: [3, 1], dx: -6, dy: -12, dashed: true },
      { from: [4, 3], to: [4, 1], dx: 0, dy: 18, lx: 0, ly: 8, label: "往低音" },
      { from: [4, 3], to: [5, 3], dx: 18, dy: 2, dashed: true }
    ],
    lickA: {
      title: "成语 A · 蓝调滑音招牌收尾",
      badge: "最经典 · 3弦 → 4弦",
      stepsHtml: '① 3弦3品(4) → <b>滑</b> <b class="b">② 3弦4品(b5)</b> → <b>滑回</b> ③ 3弦3品(4) → <b>勾</b> ④ 3弦1品(b3) → 稳落 <b class="r">⑤ 4弦3品(红点1)</b>',
      dots: [
        { s: 3, f: 3, label: "4", step: "1" },
        { s: 3, f: 4, label: "b5", role: "blue", step: "2" },
        { s: 3, f: 1, label: "b3", step: "4" },
        { s: 4, f: 3, label: "1", role: "root", halo: true, step: "5" }
      ],
      arrows: [
        { from: [3, 3], to: [3, 4], dy: -22, ly: -5, label: "滑/滑回", color: "#0284C7" },
        { from: [3, 3], to: [3, 1], dy: -22, ly: -5, label: "勾(P)", color: "#1D56B8" },
        { from: [3, 1], to: [4, 3], dy: 20, ly: 10, label: "落回家", color: "#D94136" }
      ],
      tab: "3弦(G): -- 3 / 4 \\ 3 p 1 ---------\n4弦(D): ---------------------- 3 --  ← 稳稳停在红点 1 (F)",
      seq: [[3,3,0],[3,4,0.18],[3,3,0.36],[3,1,0.56],[4,3,0.82]]
    },
    lickB: {
      title: "成语 B · 经典问答起手句",
      badge: "超好上手 · 击弦 + 微推",
      stepsHtml: '① 4弦1品(b7) → <b>击弦</b> <b class="r">② 4弦3品(红点1)</b> → ③ 3弦1品(b3 <b>轻轻微推↗</b>) → 落回 <b class="r">④ 4弦3品(红点1)</b>',
      dots: [
        { s: 4, f: 1, label: "b7", step: "1" },
        { s: 4, f: 3, label: "1", role: "root", halo: true, step: "2·4" },
        { s: 3, f: 1, label: "b3↗", step: "3" }
      ],
      arrows: [
        { from: [4, 1], to: [4, 3], dy: 22, ly: 12, label: "击(H)", color: "#1D56B8" },
        { from: [4, 3], to: [3, 1], dy: -22, ly: -6, label: "微推↗", color: "#1D56B8" },
        { from: [3, 1], to: [4, 3], dy: 8, ly: 1, label: "回家", color: "#D94136", dashed: true }
      ],
      tab: "3弦(G): ------------ 1↗ ----------  ← 轻轻往上推 1/4 音\n4弦(D): -- 1 h 3 ---------- 3 ----  ← 击弦进红点，再回红点",
      seq: [[4,1,0],[4,3,0.22],[3,1,0.52],[4,3,0.88]]
    }
  },
  {
    id: 2,
    title: "把位 2 · B.B. King 高音甜区",
    subtitle: "布鲁斯大师最爱的黄金唱腔区！2 弦 6 品红点往 1 弦一摸，甜美又骚气",
    fmin: 2, fmax: 7, viewMin: 2, viewMax: 7,
    islandStrings: [2, 3],
    islandTitle: "只用 2 弦 & 3 弦的「5 格甜味小岛」",
    islandDesc: "就在 3~6 品！3 弦连续三个半音 <b>3-4-5 品</b> 刚好连着滑过蓝点 b5，紧接着击弦进 <b>2 弦 6 品红点</b>，贼顺手！",
    anchorDot: [2, 6],
    anchorTitle: "直接空降「2 弦 6 品红点」辐射高音区",
    anchorDesc: "把位 2 的灵魂落脚点就是 <b>2 弦 6 品红点</b>：往上摸 1 弦 4/6 品微推，往下滑回 3 弦 5/4/3 品，张力拉满。",
    anchorArrows: [
      { from: [2, 6], to: [1, 6], dx: 18, dy: 0, lx: 18, ly: 3, label: "往1弦" },
      { from: [2, 6], to: [1, 4], dx: -6, dy: -10, dashed: true },
      { from: [2, 6], to: [2, 4], dx: 0, dy: 16, lx: 0, ly: 8, label: "退b7" },
      { from: [2, 6], to: [3, 5], dx: 14, dy: 10, dashed: true }
    ],
    lickA: {
      title: "成语 A · 三连半音滑进红点",
      badge: "B.B. King 招牌 · 3弦 → 2弦",
      stepsHtml: '① 3弦3品(4) → <b>滑过</b> <b class="b">② 3弦4品(b5)</b> → 到 ③ 3弦5品(5) → ④ 2弦4品(b7) <b>击弦进</b> <b class="r">⑤ 2弦6品(红点1)</b>',
      dots: [
        { s: 3, f: 3, label: "4", step: "1" },
        { s: 3, f: 4, label: "b5", role: "blue", step: "2" },
        { s: 3, f: 5, label: "5", step: "3" },
        { s: 2, f: 4, label: "b7", step: "4" },
        { s: 2, f: 6, label: "1", role: "root", halo: true, step: "5" }
      ],
      arrows: [
        { from: [3, 3], to: [3, 5], dy: 22, ly: 10, label: "滑过b5", color: "#0284C7" },
        { from: [3, 5], to: [2, 4], dy: -10, dashed: true, color: "#1D56B8" },
        { from: [2, 4], to: [2, 6], dy: -22, ly: -5, label: "击弦回家", color: "#D94136" }
      ],
      tab: "2弦(B): --------------- 4 h 6 ----  ← 稳稳击进红点 1 (F)\n3弦(G): -- 3 / 4 / 5 -------------  ← 丝滑掠过蓝点 b5",
      seq: [[3,3,0],[3,4,0.16],[3,5,0.32],[2,4,0.56],[2,6,0.78]]
    },
    lickB: {
      title: "成语 B · 1 弦微推甜美收尾",
      badge: "高音唱腔 · 1弦 → 2弦",
      stepsHtml: '① 1弦4品(b3 <b>轻轻微推↗</b>) → <b class="r">② 2弦6品(红点1)</b> → ③ 2弦4品(b7) → 再回 <b class="r">④ 2弦6品(红点1)</b>',
      dots: [
        { s: 1, f: 4, label: "b3↗", step: "1" },
        { s: 2, f: 6, label: "1", role: "root", halo: true, step: "2·4" },
        { s: 2, f: 4, label: "b7", step: "3" }
      ],
      arrows: [
        { from: [1, 4], to: [2, 6], dy: -16, ly: -6, label: "微推落回", color: "#1D56B8" },
        { from: [2, 6], to: [2, 4], dy: 20, ly: 10, label: "往返回家", color: "#D94136", dashed: true }
      ],
      tab: "1弦(E): -- 4↗ --------------------  ← 1弦微推带哭腔\n2弦(B): ------- 6 -- 4 h 6 -------  ← 落回红点 1 颤音",
      seq: [[1,4,0],[2,6,0.3],[2,4,0.62],[2,6,0.84]]
    }
  },
  {
    id: 3,
    title: "把位 3 · 承上启下中把位桥",
    subtitle: "连接低把位和高把位的关键桥梁，4–5 弦的厚实中低音特别适合弹硬朗布鲁斯 Riff",
    fmin: 4, fmax: 9, viewMin: 4, viewMax: 9,
    islandStrings: [4, 5],
    islandTitle: "只用 4 弦 & 5 弦的「厚实 5 格小岛」",
    islandDesc: "你仔细看蓝框里这 5 个点，跟把位 1 的 3/4 弦小岛<b>形状完全一模一样</b>！只是搬到了更浑厚有劲儿的 4/5 弦！",
    anchorDot: [5, 8],
    anchorTitle: "空降「5 弦 8 品红点」或「2 弦 6 品红点」",
    anchorDesc: "把位 3 有两个红点：低音锚在 <b>5 弦 8 品</b>，高音锚在 <b>2 弦 6 品</b>。先从 5 弦 8 品往 4 弦 6/8/9 品发力最带感。",
    anchorArrows: [
      { from: [5, 8], to: [4, 8], dx: 18, dy: 0, lx: 18, ly: 3, label: "往4弦" },
      { from: [5, 8], to: [4, 6], dx: -6, dy: -12, dashed: true },
      { from: [5, 8], to: [5, 6], dx: 0, dy: 18, lx: 0, ly: 8, label: "退b7" }
    ],
    lickA: {
      title: "成语 A · 中低音蓝调滑音翻滚",
      badge: "把位1平移复用 · 4弦 → 5弦",
      stepsHtml: '① 4弦8品(4) → <b>滑</b> <b class="b">② 4弦9品(b5)</b> → <b>滑回</b> ③ 4弦8品(4) → <b>勾</b> ④ 4弦6品(b3) → 稳落 <b class="r">⑤ 5弦8品(红点1)</b>',
      dots: [
        { s: 4, f: 8, label: "4", step: "1" },
        { s: 4, f: 9, label: "b5", role: "blue", step: "2" },
        { s: 4, f: 6, label: "b3", step: "4" },
        { s: 5, f: 8, label: "1", role: "root", halo: true, step: "5" }
      ],
      arrows: [
        { from: [4, 8], to: [4, 9], dy: -22, ly: -5, label: "滑/滑回", color: "#0284C7" },
        { from: [4, 8], to: [4, 6], dy: -22, ly: -5, label: "勾(P)", color: "#1D56B8" },
        { from: [4, 6], to: [5, 8], dy: 20, ly: 10, label: "落回家", color: "#D94136" }
      ],
      tab: "4弦(D): -- 8 / 9 \\ 8 p 6 ---------\n5弦(A): ---------------------- 8 --  ← 浑厚落进红点 1 (F)",
      seq: [[4,8,0],[4,9,0.18],[4,8,0.36],[4,6,0.56],[5,8,0.82]]
    },
    lickB: {
      title: "成语 B · 跨弦上扬接入高音区",
      badge: "连去把位2/4 · 3弦 → 2弦",
      stepsHtml: '① 3弦5品(5) → <b>滑</b> ② 3弦8品(b7) → <b class="r">③ 2弦6品(红点1)</b> → ④ 2弦9品(b3 <b>微推↗</b>) → 回 <b class="r">⑤ 2弦6品(红点1)</b>',
      dots: [
        { s: 3, f: 5, label: "5", step: "1" },
        { s: 3, f: 8, label: "b7", step: "2" },
        { s: 2, f: 6, label: "1", role: "root", halo: true, step: "3·5" },
        { s: 2, f: 9, label: "b3↗", step: "4" }
      ],
      arrows: [
        { from: [3, 5], to: [3, 8], dy: 20, ly: 10, label: "大跨滑", color: "#1D56B8" },
        { from: [3, 8], to: [2, 6], dy: -6, dashed: true, color: "#1D56B8" },
        { from: [2, 6], to: [2, 9], dy: -22, ly: -5, label: "微推再回", color: "#D94136" }
      ],
      tab: "2弦(B): ----------- 6 -- 9↗ -- 6 --  ← 6品红点兜住\n3弦(G): -- 5 / 8 ------------------  ← 滑音过渡超顺滑",
      seq: [[3,5,0],[3,8,0.22],[2,6,0.48],[2,9,0.74],[2,6,1.02]]
    }
  },
  {
    id: 4,
    title: "把位 4 · John Mayer / 摇滚推弦狂飙区",
    subtitle: "中高频音色最饱满的把位！3 弦 10 品红点 + 2 弦 11/12 品，吉他手最爱飙情绪的地方",
    fmin: 7, fmax: 12, viewMin: 7, viewMax: 12,
    islandStrings: [2, 3],
    islandTitle: "只用 2 弦 & 3 弦的「5 格狂飙小岛」",
    islandDesc: "注意看 2 弦比 3 弦多偏移 1 品，所以 <b>3弦8/10品</b> 对着 <b>2弦9/11/12品</b>，食指管 8/9、无名指管 10/11，手感贼爽！",
    anchorDot: [3, 10],
    anchorTitle: "直接空降「3 弦 10 品红点」",
    anchorDesc: "把 <b>3 弦 10 品红点</b> 当成把位 4 的圆心：往 2 弦 9/11/12 品拉出高音哭腔，往 4 弦 8/9/10 品压出低沉节奏。",
    anchorArrows: [
      { from: [3, 10], to: [2, 11], dx: 18, dy: 0, lx: 18, ly: 3, label: "往2弦" },
      { from: [3, 10], to: [2, 9], dx: -8, dy: -12, dashed: true },
      { from: [3, 10], to: [3, 8], dx: 0, dy: 18, lx: 0, ly: 8, label: "退b7" },
      { from: [3, 10], to: [4, 10], dx: 18, dy: 2, dashed: true }
    ],
    lickA: {
      title: "成语 A · 2 弦高亢蓝调滑音",
      badge: "情绪高潮 · 2弦 → 3弦",
      stepsHtml: '① 2弦11品(4) → <b>滑</b> <b class="b">② 2弦12品(b5)</b> → <b>滑回</b> ③ 2弦11品(4) → <b>勾</b> ④ 2弦9品(b3) → 稳落 <b class="r">⑤ 3弦10品(红点1)</b>',
      dots: [
        { s: 2, f: 11, label: "4", step: "1" },
        { s: 2, f: 12, label: "b5", role: "blue", step: "2" },
        { s: 2, f: 9, label: "b3", step: "4" },
        { s: 3, f: 10, label: "1", role: "root", halo: true, step: "5" }
      ],
      arrows: [
        { from: [2, 11], to: [2, 12], dy: -22, ly: -5, label: "滑/滑回", color: "#0284C7" },
        { from: [2, 11], to: [2, 9], dy: -22, ly: -5, label: "勾(P)", color: "#1D56B8" },
        { from: [2, 9], to: [3, 10], dy: 20, ly: 10, label: "落回家", color: "#D94136" }
      ],
      tab: "2弦(B): -- 11 / 12 \\ 11 p 9 --------\n3弦(G): ---------------------- 10 -- ← 落回 3弦10品红点 1",
      seq: [[2,11,0],[2,12,0.18],[2,11,0.36],[2,9,0.56],[3,10,0.82]]
    },
    lickB: {
      title: "成语 B · 3 弦招牌击弦问答",
      badge: "一秒有味 · 3弦 ↔ 2弦",
      stepsHtml: '① 3弦8品(b7) → <b>击弦</b> <b class="r">② 3弦10品(红点1)</b> → ③ 2弦9品(b3 <b>轻轻微推↗</b>) → 落回 <b class="r">④ 3弦10品(红点1)</b>',
      dots: [
        { s: 3, f: 8, label: "b7", step: "1" },
        { s: 3, f: 10, label: "1", role: "root", halo: true, step: "2·4" },
        { s: 2, f: 9, label: "b3↗", step: "3" }
      ],
      arrows: [
        { from: [3, 8], to: [3, 10], dy: 22, ly: 12, label: "击(H)", color: "#1D56B8" },
        { from: [3, 10], to: [2, 9], dy: -20, ly: -6, label: "微推↗", color: "#1D56B8" },
        { from: [2, 9], to: [3, 10], dy: 10, ly: 2, label: "回家", color: "#D94136", dashed: true }
      ],
      tab: "2弦(B): ------------ 9↗ -----------  ← 轻轻微推带情绪\n3弦(G): -- 8 h 10 -------- 10 -----  ← 击弦进红点，再回红点",
      seq: [[3,8,0],[3,10,0.22],[2,9,0.52],[3,10,0.88]]
    }
  },
  {
    id: 5,
    title: "把位 5 · 高八度回归爆发区",
    subtitle: "13 品就是高八度的 1 品！从这里直接无缝接回「高八度把位 1」，整根琴颈彻底打通！",
    fmin: 9, fmax: 13, viewMin: 9, viewMax: 14,
    islandStrings: [1, 2],
    islandTitle: "只用 1 弦 & 2 弦的「高音 5 格小岛」",
    islandDesc: "2 弦 <b>11-12-13 品</b> 连续三格滑过蓝点 b5，接着 <b>1 弦 11 品击弦进 13 品最高红点</b>，收尾气场直接拉爆！",
    anchorDot: [1, 13],
    anchorTitle: "高音空降「1 弦 13 品」或中音「3 弦 10 品」",
    anchorDesc: "把位 5 左侧的 <b>3 弦 10 品</b>接把位 4，右侧的 <b>1 弦 13 品 / 6 弦 13 品</b>直接连着高八度把位 1，循环闭环啦！",
    anchorArrows: [
      { from: [1, 13], to: [1, 11], dx: 0, dy: -16, lx: 0, ly: -4, label: "退b7" },
      { from: [1, 13], to: [2, 13], dx: 20, dy: 0, lx: 18, ly: 3, label: "往2弦" },
      { from: [2, 11], to: [3, 10], dx: -12, dy: 6, lx: -10, ly: 8, label: "落3弦红点", dashed: true }
    ],
    lickA: {
      title: "成语 A · 巅峰高音滑进 13 品红点",
      badge: "Solo 高潮终结技 · 2弦 → 1弦",
      stepsHtml: '① 2弦11品(4) → <b>滑过</b> <b class="b">② 2弦12品(b5)</b> → ③ 2弦13品(5) → ④ 1弦11品(b7) <b>击弦进</b> <b class="r">⑤ 1弦13品(红点1)</b>',
      dots: [
        { s: 2, f: 11, label: "4", step: "1" },
        { s: 2, f: 12, label: "b5", role: "blue", step: "2" },
        { s: 2, f: 13, label: "5", step: "3" },
        { s: 1, f: 11, label: "b7", step: "4" },
        { s: 1, f: 13, label: "1", role: "root", halo: true, step: "5" }
      ],
      arrows: [
        { from: [2, 11], to: [2, 13], dy: 22, ly: 10, label: "滑过b5", color: "#0284C7" },
        { from: [2, 13], to: [1, 11], dy: -6, dashed: true, color: "#1D56B8" },
        { from: [1, 11], to: [1, 13], dy: -22, ly: -4, label: "击弦定音", color: "#D94136" }
      ],
      tab: "1弦(E): ------------------ 11 h 13 -- ← 飙到高八度红点 1！\n2弦(B): -- 11 / 12 / 13 ------------- ← 三连滑过蓝点 b5",
      seq: [[2,11,0],[2,12,0.16],[2,13,0.32],[1,11,0.56],[1,13,0.80]]
    },
    lickB: {
      title: "成语 B · 高音下行优雅落地",
      badge: "收尾下楼梯 · 1弦 → 3弦",
      stepsHtml: '① 1弦11品(b7) → ② 2弦13品(5) → <b>勾/滑</b> ③ 2弦11品(4) → 稳落 <b class="r">④ 3弦10品(红点1)</b>',
      dots: [
        { s: 1, f: 11, label: "b7", step: "1" },
        { s: 2, f: 13, label: "5", step: "2" },
        { s: 2, f: 11, label: "4", step: "3" },
        { s: 3, f: 10, label: "1", role: "root", halo: true, step: "4" }
      ],
      arrows: [
        { from: [1, 11], to: [2, 13], dy: -10, lx: 8, ly: -6, label: "下行", color: "#1D56B8" },
        { from: [2, 13], to: [2, 11], dy: 20, ly: 10, label: "勾(P)", color: "#1D56B8" },
        { from: [2, 11], to: [3, 10], dy: 16, ly: 8, label: "落回家", color: "#D94136" }
      ],
      tab: "1弦(E): -- 11 ----------------------\n2弦(B): ------- 13 p 11 ------------\n3弦(G): ----------------- 10 ------- ← 优雅落回红点 1 (F)",
      seq: [[1,11,0],[2,13,0.24],[2,11,0.48],[3,10,0.74]]
    }
  }
];

export const TEACHER_LICKS = [
  {
    id: 'teacher-1',
    title: '老师示范 1 · b5 蓝调音迂回下行句',
    badge: '把位 4 · 蓝调音迂回',
    fmin: 8, fmax: 13, viewMin: 8, viewMax: 13,
    stepsHtml: '2弦11品(4) → <b class="b">12品(b5)</b> → 13品(5) → <b class="b">12品</b> → 11品 → <b class="b">12品</b> → 11品 绕蓝调音迂回 → 2弦9品(b3) → <b class="r">3弦10品(红点1)</b> → 3弦8品(b7) → 4弦10品(5) → 3弦8品 <b>滑进</b> <b class="r">3弦10品(红点1)</b>',
    dots: [
      { s: 2, f: 11, label: '4' },
      { s: 2, f: 12, label: 'b5', role: 'blue' },
      { s: 2, f: 13, label: '5' },
      { s: 2, f: 9, label: 'b3' },
      { s: 3, f: 10, label: '1', role: 'root', halo: true },
      { s: 3, f: 8, label: 'b7' },
      { s: 4, f: 10, label: '5' }
    ],
    arrows: [
      { from: [2, 11], to: [2, 13], dy: -22, ly: -5, label: '绕b5迂回', color: '#0284C7' },
      { from: [3, 8], to: [3, 10], dy: 22, ly: 12, label: '滑回红点', color: '#D94136' }
    ],
    tab: '2弦(B): -- 11 - 12 - 13 - 12 - 11 - 12 - 11 - 9 ------------\n3弦(G): ----------------------------------------- 10 - 8 --- 8/10~\n4弦(D): ------------------------------------------------ 10 -------  ← 滑回红点 1 (F)',
    seq: [
      [2, 11, 0.00], [2, 12, 0.42], [2, 13, 0.84], [2, 12, 1.26],
      [2, 11, 1.68], [2, 12, 2.10], [2, 11, 2.52], [2, 9, 2.94],
      [3, 10, 3.36], [3, 8, 3.78], [4, 10, 4.20],
      [3, 8, 4.62, { slideToFret: 10, slideDuration: 0.16, duration: 1.4 }]
    ]
  },
  {
    id: 'teacher-2',
    title: '老师示范 2 · 滑进红点 + 2 弦全音推放',
    badge: '把位 4 · 招牌推弦句',
    fmin: 8, fmax: 12, viewMin: 8, viewMax: 13,
    stepsHtml: '3弦9品 <b>装饰滑进</b> <b class="r">3弦10品(红点1)</b> → 2弦9品(b3) → 2弦11品(4) → <b>2弦11品全音推弦(11b13)</b> 再拨放弦回 11品 → 2弦9品(b3) → 稳落 <b class="r">3弦10品(红点1)</b>',
    dots: [
      { s: 3, f: 9, label: '9/' },
      { s: 3, f: 10, label: '1', role: 'root', halo: true },
      { s: 2, f: 9, label: 'b3' },
      { s: 2, f: 11, label: '4↗', role: 'blue' }
    ],
    arrows: [
      { from: [3, 9], to: [3, 10], dy: 22, ly: 12, label: '滑进红点', color: '#D94136' },
      { from: [2, 9], to: [2, 11], dy: -22, ly: -5, label: '全音推放', color: '#0284C7' }
    ],
    tab: '2弦(B): -------- 9 -- 11 -- 11b13 - (13)r11 -- 9 -------\n3弦(G): -- 9/10 ---------------------------------- 10~ --  ← 滑进红点，推放后回红点 1 (F)',
    seq: [
      [3, 9, 0.00, { slideToFret: 10, slideDuration: 0.12, duration: 0.44 }],
      [2, 9, 0.46],
      [2, 11, 0.88],
      [2, 11, 1.32, { bend: 2, duration: 0.56 }],
      [2, 11, 1.88, { bendStart: 2, bend: 0, bendRelease: true, duration: 0.46 }],
      [2, 9, 2.36],
      [3, 10, 2.78, { duration: 1.4 }]
    ]
  },
  {
    id: 'teacher-3',
    title: '老师示范 3 · 滑进红点 + 13 品下楼梯大环线',
    badge: '把位 4 · 8–13 品长句',
    fmin: 8, fmax: 13, viewMin: 8, viewMax: 13,
    stepsHtml: '3弦9/10品(<b class="r">红点1</b>) → 2弦9品(b3) → 11品(4) → 冲上 <b>2弦13品(5)</b> → 顺着 13品 → <b class="b">12品(b5)</b> → 11品(4) → 9品(b3) 半音下楼梯 → <b class="r">3弦10品(1)</b> → 3弦8品(b7) → 4弦10品(5) → 3弦8品 → 稳落 <b class="r">3弦10品(红点1)</b>',
    dots: [
      { s: 3, f: 9, label: '9/' },
      { s: 3, f: 10, label: '1', role: 'root', halo: true },
      { s: 2, f: 9, label: 'b3' },
      { s: 2, f: 11, label: '4' },
      { s: 2, f: 13, label: '5' },
      { s: 2, f: 12, label: 'b5', role: 'blue' },
      { s: 3, f: 8, label: 'b7' },
      { s: 4, f: 10, label: '5' }
    ],
    arrows: [
      { from: [3, 9], to: [3, 10], dy: 20, ly: 10, label: '滑进', color: '#D94136' },
      { from: [2, 13], to: [2, 11], dy: -22, ly: -5, label: '半音下楼', color: '#0284C7' }
    ],
    tab: '2弦(B): -------- 9 - 11 - 13 - 12 - 11 - 9 -------------------\n3弦(G): -- 9/10 ---------------------------- 10 - 8 ---- 8 - 10~\n4弦(D): -------------------------------------------- 10 ---------  ← 绕 4 弦 10 品再回红点 1 (F)',
    seq: [
      [3, 9, 0.00, { slideToFret: 10, slideDuration: 0.12, duration: 0.44 }],
      [2, 9, 0.46], [2, 11, 0.88], [2, 13, 1.30], [2, 12, 1.72],
      [2, 11, 2.14], [2, 9, 2.56], [3, 10, 2.98], [3, 8, 3.40],
      [4, 10, 3.82], [3, 8, 4.24], [3, 10, 4.66, { duration: 1.4 }]
    ]
  },
  {
    id: 'teacher-4',
    title: '老师示范 4 · 问答双句（推弦保音跨 1 弦高潮）',
    badge: '把位 4 · Oblique Bend 进阶',
    fmin: 8, fmax: 12, viewMin: 8, viewMax: 13,
    stepsHtml: '<b>问句</b>：3弦9/10品(<b class="r">1</b>) → 2弦9品 → 11品 → <b>11品半音推放(b5)</b> → 9品 → <b class="r">3弦10品(1)</b><br><b>答句</b>：3弦9/10品(<b class="r">1</b>) → 2弦9品 → <b>2弦11品全音推住不放</b> → 趁保音小指拨 <b>1弦11品(b7)</b> → 回拨 2弦放弦回11品 → 9品 → 稳落 <b class="r">3弦10品(1)</b>',
    dots: [
      { s: 3, f: 9, label: '9/' },
      { s: 3, f: 10, label: '1', role: 'root', halo: true },
      { s: 2, f: 9, label: 'b3' },
      { s: 2, f: 11, label: '4↗', role: 'blue' },
      { s: 1, f: 11, label: 'b7', role: 'blue' }
    ],
    arrows: [
      { from: [3, 9], to: [3, 10], dy: 22, ly: 12, label: '滑进红点', color: '#D94136' },
      { from: [2, 11], to: [1, 11], dx: 24, dy: 0, lx: 22, ly: 3, label: '推住抓1弦', color: '#0284C7' }
    ],
    tab: '问句 | 2弦(B): ------ 9 - 11 - 11b12r11 - 9 ------\n     | 3弦(G): - 9/10 ----------------------- 10~\n答句 | 1弦(E): -------------------- 11 ---------------  ← 2弦推住时小指抓 1弦11品！\n     | 2弦(B): ------ 9 - 11b13 ------ (13)r11 - 9 ---\n     | 3弦(G): - 9/10 ---------------------------- 10~',
    seq: [
      [3, 9, 0.00, { slideToFret: 10, slideDuration: 0.12, duration: 0.42 }],
      [2, 9, 0.44], [2, 11, 0.86],
      [2, 11, 1.28, { bend: 1, bendRelease: true, duration: 0.72 }],
      [2, 9, 2.04], [3, 10, 2.46, { duration: 0.95 }],
      [3, 9, 3.60, { slideToFret: 10, slideDuration: 0.12, duration: 0.42 }],
      [2, 9, 4.04],
      [2, 11, 4.46, { bend: 2, duration: 0.95 }],
      [1, 11, 5.10, { duration: 0.55 }],
      [2, 11, 5.66, { bendStart: 2, bend: 0, bendRelease: true, duration: 0.56 }],
      [2, 9, 6.26], [3, 10, 6.68, { duration: 1.45 }]
    ]
  }
];

const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}


function shiftFretText(text, shift, rootName) {
  if (shift === 0) return text;
  let out = text
    .replace(/(\d+)-(\d+)-(\d+)(\s*)品/g, (_, a, b, c, sp) => `${+a + shift}-${+b + shift}-${+c + shift}${sp}品`)
    .replace(/(\d+)~(\d+)(\s*)品/g, (_, a, b, sp) => `${+a + shift}~${+b + shift}${sp}品`)
    .replace(/(\d+)\/(\d+)\/(\d+)(\s*)品/g, (_, a, b, c, sp) => `${+a + shift}/${+b + shift}/${+c + shift}${sp}品`)
    .replace(/(\d+)\/(\d+)(\s*)品/g, (_, a, b, sp) => `${+a + shift}/${+b + shift}${sp}品`)
    .replace(/(\d+)(\s*)品/g, (_, n, sp) => `${+n + shift}${sp}品`)
    .replace(/\(F\)/g, `(${rootName})`);
  return out;
}

function shiftTab(tab, shift, rootName) {
  if (shift === 0) return tab;
  return tab.split('\n').map(line => {
    const [code, comment] = line.split('←');
    const colonIdx = code.indexOf(':');
    const prefix = colonIdx >= 0 ? code.slice(0, colonIdx + 1) : '';
    const body = colonIdx >= 0 ? code.slice(colonIdx + 1) : code;
    const shiftedBody = body.replace(/(?<=\s|[-/\\hpbr(])(\d+)(?=\s|[-/\\hpbr↗~)]|$)/g, n => String(Number(n) + shift));
    const shiftedCode = prefix + shiftedBody;
    return comment === undefined ? shiftedCode : `${shiftedCode}←${shiftFretText(comment, shift, rootName)}`;
  }).join('\n');
}

function computeKeyShift(fmin, fmax, rootPc) {
  let shift = rootPc === 4 ? -1 : ((rootPc - F_PC) % 12 + 12) % 12;
  if (fmax + shift > 15 && fmin + shift - 12 >= 0) shift -= 12;
  return shift;
}

function shiftLickEntry(lick, shift, rootName) {
  const shiftPoint = ([s, f]) => [s, f + shift];
  return {
    ...lick,
    fmin: lick.fmin !== undefined ? lick.fmin + shift : undefined,
    fmax: lick.fmax !== undefined ? lick.fmax + shift : undefined,
    viewMin: lick.viewMin !== undefined ? Math.max(0, lick.viewMin + shift) : undefined,
    viewMax: lick.viewMax !== undefined ? lick.viewMax + shift : undefined,
    title: shiftFretText(lick.title, shift, rootName),
    stepsHtml: shiftFretText(lick.stepsHtml, shift, rootName),
    dots: lick.dots.map(d => ({ ...d, f: d.f + shift })),
    arrows: lick.arrows.map(a => ({ ...a, from: shiftPoint(a.from), to: shiftPoint(a.to) })),
    tab: shiftTab(lick.tab, shift, rootName),
    seq: lick.seq.map(([s, f, t, opts]) => opts
      ? [s, f + shift, t, opts.slideToFret !== undefined ? { ...opts, slideToFret: opts.slideToFret + shift } : { ...opts }]
      : [s, f + shift, t])
  };
}

export function transposeTeacherLicks(rootPc = F_PC) {
  const shift = computeKeyShift(8, 13, rootPc);
  const rootName = getNoteName(rootPc, rootPc === 5 || rootPc === 10);
  return TEACHER_LICKS.map(lick => ({ ...shiftLickEntry(lick, shift, rootName), rootPc, rootName, shift }));
}

export function transposeBox(box, rootPc = F_PC) {
  const shift = computeKeyShift(box.fmin, box.fmax, rootPc);
  const rootName = getNoteName(rootPc, rootPc === 5 || rootPc === 10);
  const shiftPoint = ([s, f]) => [s, f + shift];
  const shiftArrows = arrows => arrows.map(a => ({ ...a, from: shiftPoint(a.from), to: shiftPoint(a.to) }));
  return {
    ...box,
    rootPc,
    rootName,
    shift,
    fmin: box.fmin + shift,
    fmax: box.fmax + shift,
    viewMin: Math.max(0, box.viewMin + shift),
    viewMax: box.viewMax + shift,
    subtitle: shiftFretText(box.subtitle, shift, rootName),
    islandDesc: shiftFretText(box.islandDesc, shift, rootName),
    anchorDot: shiftPoint(box.anchorDot),
    anchorTitle: shiftFretText(box.anchorTitle, shift, rootName),
    anchorDesc: shiftFretText(box.anchorDesc, shift, rootName),
    anchorArrows: shiftArrows(box.anchorArrows),
    lickA: shiftLickEntry(box.lickA, shift, rootName),
    lickB: shiftLickEntry(box.lickB, shift, rootName)
  };
}

export function renderPhrasing(container, {audio, ready, stop, onBack}, initialIndex = 0) {
  let boxIndex = initialIndex, rootPc = F_PC, speed = 1, backingStop = null, backingActive = false;
  let jamMap = new Map(), islandBoard = null, bendMode = false;
  const lickTimers = new Set();
  const rootLabel = () => getNoteName(rootPc, rootPc === 5 || rootPc === 10);
  container.innerHTML = `<div class="section-heading"><div><span class="eyebrow">05 / FROM SHAPES TO STORIES</span><h2>别再爬音阶。开始说布鲁斯。</h2><p>五个把位，十句开场白。从黄金小岛出发，在红点落地。</p></div><button id="phrasing-back">← 返回 04 音阶练习</button></div><div class="panel phrasing-toolbar"><div class="controls wrap"><label>调性<div id="phrasing-keys" class="button-row" role="group" aria-label="选择布鲁斯调性">${PHRASING_KEYS.map(k => `<button data-key="${k.pc}" aria-pressed="${k.pc === rootPc}">${k.name} 小调</button>`).join('')}</div></label><label>试听速度<div id="phrasing-speed" class="button-row" role="group" aria-label="试听速度"><button data-speed="0.7" aria-pressed="false">0.7× 慢速扒句</button><button data-speed="1" aria-pressed="true">1.0× 原速</button></div></label></div><div class="phrasing-backing"><button id="phrasing-backing-btn" class="primary">▶ 12 小节伴奏</button><label>伴奏速度 <output id="phrasing-bpm-value">75 BPM</output><input id="phrasing-bpm" type="range" min="55" max="120" value="75"></label><div id="phrasing-beats" class="beats" aria-label="伴奏节拍"><span>1</span><span>2</span><span>3</span><span>4</span></div><span id="phrasing-backing-status" class="status">READY · 可边放伴奏边试听乐句</span></div></div><div id="phrasing-boxes" class="box-tabs" role="group" aria-label="乐句把位"></div><div id="phrasing-legend" class="legend phrasing-legend"></div><div id="phrasing-content"></div><div class="tip">符号速查： / 往右滑音 · \\ 往左滑回 · h 击弦 · p 勾弦 · ↗ 轻推弦。已支持真实滑音与 1/4 音微推试听，开启上方 12 小节伴奏即可边听边练！</div>`;

  const arrowColor = color => color === '#D94136' ? 'var(--root)' : color === '#0284C7' ? 'var(--blue)' : 'var(--accent)';
  function flash(svg, s, f) {
    svg.querySelectorAll(`[data-string="${s}"][data-fret="${f}"]`).forEach(node => {
      node.classList.remove('flash');void node.getBoundingClientRect();node.classList.add('flash');
    });
  }
  async function pluck(s, f) {
    if (await ready()) audio.playNote(TUNING[s] + f, { duration: 1.3 });
  }
  function clearLickPlayback() {
    lickTimers.forEach(clearTimeout);
    lickTimers.clear();
    container.querySelectorAll('.play-btn').forEach(button => { button.textContent = '▶ 试听'; button.classList.remove('selected'); });
    container.querySelectorAll('.flash').forEach(node => node.classList.remove('flash'));
  }
  function stopBacking() {
    if (backingStop) { backingStop(); backingStop = null; }
    backingActive = false;
    const btn = container.querySelector('#phrasing-backing-btn');
    if (btn) btn.textContent = '▶ 12 小节伴奏';
    const status = container.querySelector('#phrasing-backing-status');
    if (status) status.textContent = `READY · ${rootLabel()} 调 12 小节伴奏`;
    container.querySelectorAll('#phrasing-beats span').forEach(el => el.classList.remove('active'));
  }
  function resetPlayback() {
    clearLickPlayback();
    stopBacking();
  }
  async function toggleBacking() {
    if (backingActive) { stopBacking(); return; }
    if (!await ready()) return;
    stop();
    backingActive = true;
    container.querySelector('#phrasing-backing-btn').textContent = '■ 停止伴奏';
    const keyI = rootPc, keyIV = mod(rootPc + 5), keyV = mod(rootPc + 7);
    const progression = [keyI, keyI, keyI, keyI, keyIV, keyIV, keyI, keyI, keyV, keyIV, keyI, keyV];
    const bpmInput = container.querySelector('#phrasing-bpm');
    backingStop = audio.loop(() => Number(bpmInput.value), (beat, time) => {
      const bar = Math.floor(beat / 4) % 12, within = beat % 4;
      const chordRoot = progression[bar];
      const voicing = getBluesVoicings(chordRoot)[0];
      const len = 60 / Number(bpmInput.value);
      const bassMidi = 36 + mod(chordRoot - 0);
      audio.playBassNote(within === 2 ? bassMidi + 7 : bassMidi, { time, duration: len * .85 });
      audio.playHat(within === 1 || within === 3, time);
      audio.playHat(false, time + len * 2 / 3);
      if (within === 0 || within === 2) audio.playChord(voicing.midis, { time, duration: len * 1.6, velocity: .55 });
      audio.at(time, () => {
        if (!backingActive) return;
        container.querySelectorAll('#phrasing-beats span').forEach((el, i) => el.classList.toggle('active', i === within));
        container.querySelector('#phrasing-backing-status').textContent = `第 ${bar + 1} / 12 小节 · ${voicing.symbol} · 点下方指板或乐句即兴`;
      });
    });
  }
  function highlightTeacherStep(board, timelineEl, nowEl, seq, i) {
    const [s, f, , opts] = seq[i];
    flash(board, s, f);
    if (opts?.slideToFret !== undefined) flash(board, s, opts.slideToFret);
    if (timelineEl) timelineEl.querySelectorAll('.note-pill').forEach((p, idx) => p.classList.toggle('active', idx === i));
    if (nowEl) {
      const desc = opts?.slideToFret !== undefined ? `${s}弦 ${f}品 滑到 ${opts.slideToFret}品`
        : opts?.bendStart && opts?.bendRelease ? `${s}弦 ${f}品 推弦顶放回`
        : opts?.bend && opts?.bendRelease ? `${s}弦 ${f}品 ${opts.bend === 1 ? '半音' : '全音'}推放`
        : opts?.bend ? `${s}弦 ${f}品 全音推弦 (+2品)`
        : `${s}弦 ${f}品`;
      nowEl.textContent = `▶ 第 ${i + 1} / ${seq.length} 音：${desc}`;
    }
  }
  async function playSequence(seq, board, button, lick, timelineEl = null, nowEl = null) {
    if (!await ready()) return;
    clearLickPlayback();
    button.textContent = '● 正在试听';
    button.classList.add('selected');
    const base = audio.context.currentTime + .04;
    const scale = 1 / speed;
    const bendDots = new Set(lick.dots.filter(d => d.label.includes('↗')).map(d => `${d.s}:${d.f}`));
    const hasSlide = lick.tab.includes('/') || lick.tab.includes('\\');
    seq.forEach(([s, f, offset, opts], i) => {
      const midi = TUNING[s] + f;
      const next = seq[i + 1];
      const dur = opts?.duration ? opts.duration * scale : (i === seq.length - 1 ? 1.45 : Math.max(.26, (next[2] - offset) * scale * 1.15));
      const explicitSlide = opts?.slideToFret !== undefined;
      const isSlide = explicitSlide || (!opts && hasSlide && next && next[0] === s && Math.abs(next[1] - f) >= 1 && Math.abs(next[1] - f) <= 3);
      const slideToMidi = explicitSlide ? TUNING[s] + opts.slideToFret : (isSlide ? TUNING[next[0]] + next[1] : null);
      const slideDuration = explicitSlide ? (opts.slideDuration || .14) * scale : (isSlide ? (next[2] - offset) * scale * .85 : .12);
      const bendSemitones = opts?.bend !== undefined ? opts.bend : (!opts && bendDots.has(`${s}:${f}`) ? .35 : 0);
      const bendStart = opts?.bendStart || 0;
      const bendRelease = Boolean(opts?.bendRelease);
      const noteTime = base + offset * scale;
      audio.playNote(midi, {
        time: noteTime,
        duration: dur,
        velocity: .78,
        slideToMidi,
        slideDuration,
        bendSemitones,
        bendStart,
        bendRelease
      });
      const t = setTimeout(() => { lickTimers.delete(t); highlightTeacherStep(board, timelineEl, nowEl, seq, i); }, Math.max(0, (noteTime - audio.context.currentTime) * 1000));
      lickTimers.add(t);
    });
    const last = seq.at(-1);
    const lastDur = (last[3]?.duration || 1.45) * scale;
    const endMs = Math.max(0, (base + last[2] * scale + lastDur - audio.context.currentTime) * 1000);
    const endTimer = setTimeout(() => { lickTimers.delete(endTimer); clearLickPlayback(); }, endMs);
    lickTimers.add(endTimer);
  }
  function makeMiniBoard(target, opts) {
    const { viewMin, viewMax, dots = [], highlightStrings = null, highlightFrets = null, arrows = [], dimOthers = false, uid } = opts;
    const numFrets = viewMax - viewMin + 1;
    const W = 500, H = 200;
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": `${rootLabel()} 小调布鲁斯乐句指板` });
    const defs = el("defs");
    const grad = el("linearGradient", { id: `maple-${uid}`, x1: "0%", y1: "0%", x2: "0%", y2: "100%" });
    grad.append(el("stop", { offset: "0%", "stop-color": "var(--neck-top)" }));
    grad.append(el("stop", { offset: "100%", "stop-color": "var(--neck-bot)" }));
    defs.append(grad);

    for (const [role, color] of [['accent', 'var(--accent)'], ['root', 'var(--root)'], ['blue', 'var(--blue)']]) {
      const marker = el('marker', { id: `arr-${uid}-${role}`, viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '6', markerHeight: '6', orient: 'auto-start-reverse' });
      marker.append(el('path', { d: 'M 0 1.5 L 9 5 L 0 8.5 z', fill: color })); defs.append(marker);
    }
    svg.append(defs);

    const leftX = 56, neckW = 426, topY = 18, neckH = 148;
    const nutX = viewMin <= 1 ? 74 : 62;
    const usableW = (leftX + neckW) - nutX - 8;
    const fretW = usableW / numFrets;
    const xOfFret = f => nutX + (f - viewMin + 0.5) * fretW;
    const yOfStr = s => 32 + (s - 1) * 24;

    svg.append(el("rect", { x: leftX, y: topY, width: neckW, height: neckH, rx: 8, fill: `url(#maple-${uid})`, stroke: "var(--neck-stroke)", "stroke-width": 1.4 }));

    if (highlightStrings) {
      const minS = Math.min(...highlightStrings), maxS = Math.max(...highlightStrings);
      const hy = yOfStr(minS) - 14;
      const hh = (maxS - minS) * 24 + 28;
      const hfMin = highlightFrets ? highlightFrets[0] : viewMin;
      const hfMax = highlightFrets ? highlightFrets[1] : viewMax;
      const hx = nutX + (hfMin - viewMin) * fretW + 4;
      const hw = (hfMax - hfMin + 1) * fretW - 8;
      svg.append(el("rect", {
        x: hx, y: hy, width: hw, height: hh, rx: 10,
        fill: "var(--accent-soft)", stroke: "var(--accent)", "stroke-width": 1.8, "stroke-dasharray": "5 3"
      }));
    }

    if (viewMin === 1) {
      svg.append(el("line", { x1: nutX, x2: nutX, y1: topY + 2, y2: topY + neckH - 2, stroke: "var(--nut-color)", "stroke-width": 5 }));
      svg.append(el("line", { x1: nutX + 2.5, x2: nutX + 2.5, y1: topY + 2, y2: topY + neckH - 2, stroke: "var(--fret-wire)", "stroke-width": 1 }));
    } else {
      svg.append(el("line", { x1: nutX, x2: nutX, y1: topY + 3, y2: topY + neckH - 3, stroke: "var(--fret-wire)", "stroke-width": 1.6 }));
    }

    for (let i = 0; i < numFrets; i++) {
      const f = viewMin + i;
      const fx = nutX + (i + 1) * fretW;
      svg.append(el("line", { x1: fx, x2: fx, y1: topY + 3, y2: topY + neckH - 3, stroke: f === 0 ? "var(--nut-color)" : "var(--fret-wire)", "stroke-width": f === 0 ? 4 : 1.6 }));
      svg.append(el("text", { x: xOfFret(f), y: H - 8, "text-anchor": "middle", fill: "var(--muted)", "font-size": "12", "font-weight": "600" }, f === 0 ? '空弦' : `${f}品`));
      if ([3, 5, 7, 9, 15].includes(f)) {
        svg.append(el("circle", { cx: xOfFret(f), cy: topY + neckH / 2, r: 5.2, fill: "var(--inlay-color)", opacity: "0.32" }));
      } else if (f === 12) {
        svg.append(el("circle", { cx: xOfFret(f), cy: topY + neckH / 2 - 24, r: 5.2, fill: "var(--inlay-color)", opacity: "0.32" }));
        svg.append(el("circle", { cx: xOfFret(f), cy: topY + neckH / 2 + 24, r: 5.2, fill: "var(--inlay-color)", opacity: "0.32" }));
      }
    }

    const strNames = ["1(E)", "2(B)", "3(G)", "4(D)", "5(A)", "6(E)"];
    for (let s = 1; s <= 6; s++) {
      const isDim = dimOthers && highlightStrings && !highlightStrings.includes(s);
      svg.append(el("line", {
        x1: leftX + 2, x2: leftX + neckW - 2, y1: yOfStr(s), y2: yOfStr(s),
        stroke: "var(--string-color)", "stroke-width": (1.0 + (s - 1) * 0.36).toFixed(2), opacity: isDim ? "0.28" : "0.82"
      }));
      svg.append(el("text", {
        x: 48, y: yOfStr(s) + 4, "text-anchor": "end",
        fill: "var(--muted)", opacity: isDim ? "0.5" : "1", "font-size": "11", "font-weight": isDim ? "500" : "700"
      }, strNames[s - 1]));
    }

    for (const a of arrows) {
      const x1 = xOfFret(a.from[1]), y1 = yOfStr(a.from[0]);
      const x2 = xOfFret(a.to[1]), y2 = yOfStr(a.to[0]);
      const mx = (x1 + x2) / 2 + (a.dx || 0);
      const my = (y1 + y2) / 2 + (a.dy || 0);
      svg.append(el("path", {
        d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,
        fill: "none", stroke: arrowColor(a.color), "stroke-width": "2.2",
        "stroke-dasharray": a.dashed ? "4 3" : "none",
        "marker-end": `url(#arr-${uid}-${a.color === '#D94136' ? 'root' : a.color === '#0284C7' ? 'blue' : 'accent'})`
      }));
      if (a.label) {
        const lx = mx + (a.lx || 0), ly = my + (a.ly !== undefined ? a.ly : -6);
        const tw = a.label.length * 10 + 10;
        svg.append(el("rect", { x: lx - tw / 2, y: ly - 10.5, width: tw, height: 14, rx: 4, fill: "var(--surface)", stroke: "var(--line-strong)", "stroke-width": 0.7 }));
        svg.append(el("text", { x: lx, y: ly, "text-anchor": "middle", fill: arrowColor(a.color), "font-size": "10", "font-weight": "750" }, a.label));
      }
    }

    for (const d of dots) {
      const cx = xOfFret(d.f), cy = yOfStr(d.s);
      const fill = d.role === "root" ? "var(--root)" : d.role === "blue" ? "var(--blue)" : "var(--dot-color)";
      const op = d.dim ? "0.22" : "1";
      const g = el("g", { class: "clickable-dot", tabindex: "0", role: "button", "aria-label": `${d.s} 弦 ${d.f} 品 ${d.label}`, "data-string": d.s, "data-fret": d.f });
      if (d.halo) {
        g.append(el("circle", { cx, cy, r: 15.5, fill: "none", stroke: "var(--root)", "stroke-width": 2, "stroke-dasharray": "3 2", opacity: "0.75" }));
      }
      g.append(el("circle", { class: "main-dot", cx, cy, r: d.r || 11.2, fill, stroke: "#FFFFFF", "stroke-width": 1.6, opacity: op }));
      g.append(el("text", {
        x: cx, y: cy + 4, "text-anchor": "middle", fill: d.role === "blue" ? "var(--blue-dot-text)" : "#FFFFFF",
        "font-size": d.label.length > 2 ? "9" : "10.8", "font-weight": "750", opacity: op, "pointer-events": "none"
      }, d.label));
      if (d.step) {
        g.append(el("circle", { cx: cx + 11.5, cy: cy - 10, r: 7.5, fill: "var(--accent)", stroke: "#FFFFFF", "stroke-width": 1.2 }));
        g.append(el("text", { x: cx + 11.5, y: cy - 6.8, "text-anchor": "middle", fill: "#FFFFFF", "font-size": "8.8", "font-weight": "800", "pointer-events": "none" }, d.step));
      }
      const play = () => { pluck(d.s, d.f); flash(svg, d.s, d.f); };
      g.addEventListener("click", play);
      g.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); play(); } });
      svg.append(g);
    }

    target.append(svg);
    return svg;
  }

  function formatTeacherPill(s, f, opts) {
    if (opts?.slideToFret !== undefined) return `${s}弦${f}/${opts.slideToFret}`;
    if (opts?.bendStart && opts?.bendRelease) return `${s}弦${f}↘放`;
    if (opts?.bend && opts?.bendRelease) return `${s}弦${f}${opts.bend === 1 ? '半推放' : '推放'}`;
    if (opts?.bend) return `${s}弦${f}↗推`;
    return `${s}弦${f}`;
  }
  function renderTeacherView() {
    boxIndex = 'teacher';
    const transposed = BOXES.map(box => transposeBox(box, rootPc));
    const licks = transposeTeacherLicks(rootPc);
    const fmin = licks[0].fmin, fmax = licks[0].fmax, rn = licks[0].rootName;
    container.querySelector('#phrasing-boxes').innerHTML = transposed.map((tb, i) => `<button data-box="${i}" aria-pressed="false">把位 ${tb.id}<span>${tb.fmin}–${tb.fmax} 品</span></button>`).join('')
      + `<button data-box="teacher" class="selected" aria-pressed="true">老师作业<span>4 条 · ${fmin}–${fmax} 品</span></button>`;
    container.querySelectorAll('#phrasing-boxes button').forEach((button, i) => button.onclick = () => { clearLickPlayback(); if (button.dataset.box === 'teacher') renderTeacherView(); else renderBox(i); });
    container.querySelector('#phrasing-legend').innerHTML = `<span class="root-key">● 红点 1 · ${rn} 大本营</span><span class="blue-key">● 蓝点 b5 / 推弦重点</span><span>点击下方逐音条或「▶ 试听」，与指板 1 对 1 同步点亮</span>`;
    jamMap = new Map(); islandBoard = null;
    const root = container.querySelector('#phrasing-content');
    root.innerHTML = `
      <div class="box-banner">
        <div>
          <h2>老师示范作业 · 把位 4 四条布鲁斯进阶乐句</h2>
          <p>全部围绕 3 弦 ${10 + licks[0].shift} 品红点 1 展开，每条配有「逐音同步条」，点单个音或试听都能直接对照指板位置。</p>
        </div>
        <span class="box-pill">${rn} 小调 · ${fmin}–${fmax} 品</span>
      </div>
      <div class="panel">
        <div class="card-tag">老师课上示范 · 4 条原版扒谱（逐音同步指板 + 0.7× 慢速 + 伴奏合练）</div>
        <h3>先点下方逐音条一步步核对弦品，再开 0.7× 慢速试听、最后开 12 小节伴奏合弹</h3>
        <div class="licks-grid">
          ${licks.map((lick, idx) => `
            <div class="lick-box">
              <div class="lick-header">
                <div class="lick-title">${lick.title}</div>
                <div class="lick-actions">
                  <span class="lick-badge">${lick.badge}</span>
                  <button class="play-btn" id="teacher-play-${idx}">▶ 试听</button>
                </div>
              </div>
              <div class="steps-line">${lick.stepsHtml}</div>
              <div class="note-now" id="teacher-now-${idx}">点击下方任意音符或「▶ 试听」，指板与音符条 1 对 1 同步点亮</div>
              <div class="svg-wrap" id="teacher-board-${idx}"></div>
              <div class="note-timeline" id="teacher-timeline-${idx}">${lick.seq.map(([s, f, , opts], i) => `<button type="button" class="note-pill${opts?.bend || opts?.bendStart ? ' is-bend' : opts?.slideToFret !== undefined ? ' is-slide' : ''}" data-step-idx="${i}"><small>${i + 1}</small><span>${formatTeacherPill(s, f, opts)}</span></button>`).join('')}</div>
              <div class="tab-box" role="region" aria-label="吉他 TAB" tabindex="0">${lick.tab}</div>
            </div>`).join('')}
        </div>
      </div>`;
    licks.forEach((lick, idx) => {
      const board = makeMiniBoard(container.querySelector(`#teacher-board-${idx}`), {
        uid: `teacher-${idx}-k${rootPc}`,
        viewMin: lick.viewMin, viewMax: lick.viewMax,
        highlightStrings: [...new Set(lick.dots.map(d => d.s))],
        highlightFrets: [lick.fmin, lick.fmax],
        dimOthers: true,
        dots: lick.dots,
        arrows: lick.arrows
      });
      const timelineEl = container.querySelector(`#teacher-timeline-${idx}`);
      const nowEl = container.querySelector(`#teacher-now-${idx}`);
      timelineEl.querySelectorAll('.note-pill').forEach((pill, i) => {
        pill.onclick = async () => {
          if (!await ready()) return;
          const [s, f, , opts] = lick.seq[i];
          audio.playNote(TUNING[s] + f, {
            duration: 1.0,
            velocity: .8,
            bendSemitones: opts?.bend || 0,
            bendStart: opts?.bendStart || 0,
            bendRelease: Boolean(opts?.bendRelease),
            slideToMidi: opts?.slideToFret !== undefined ? TUNING[s] + opts.slideToFret : null,
            slideDuration: .16
          });
          highlightTeacherStep(board, timelineEl, nowEl, lick.seq, i);
        };
      });
      container.querySelector(`#teacher-play-${idx}`).onclick = () => playSequence(lick.seq, board, container.querySelector(`#teacher-play-${idx}`), lick, timelineEl, nowEl);
    });
  }

  function renderBox(index) {
    if (index === 'teacher') { renderTeacherView(); return; }
    boxIndex = index;
    const transposed = BOXES.map(box => transposeBox(box, rootPc));
    const b = transposed[index];
    const tLicks = transposeTeacherLicks(rootPc);
    const allDots = computeBoxDots(b.fmin, b.fmax, rootPc);
    container.querySelector('#phrasing-boxes').innerHTML = transposed.map((tb, i) => `<button data-box="${i}" class="${i === index ? 'selected' : ''}" aria-pressed="${i === index}">把位 ${tb.id}<span>${tb.fmin}–${tb.fmax} 品</span></button>`).join('')
      + `<button data-box="teacher" aria-pressed="false">老师作业<span>4 条 · ${tLicks[0].fmin}–${tLicks[0].fmax} 品</span></button>`;
    container.querySelectorAll('#phrasing-boxes button').forEach((button, i) => button.onclick = () => { clearLickPlayback(); if (button.dataset.box === 'teacher') renderTeacherView(); else renderBox(i); });
    container.querySelector('#phrasing-legend').innerHTML = `<span class="root-key">● 红点 1 · ${b.rootName} 大本营</span><span class="blue-key">● 蓝点 b5 · 滑过调味</span><span>${b.rootName} 小调布鲁斯 · 共用顶部音色与音量</span>`;
    const root = container.querySelector("#phrasing-content");
    root.innerHTML = `
      <div class="box-banner">
        <div>
          <h2>${b.title}</h2>
          <p>${b.subtitle}</p>
        </div>
        <span class="box-pill">${b.rootName} 小调布鲁斯 · ${b.fmin}–${b.fmax} 品</span>
      </div>
      <div class="grid-top">
        <div class="panel">
          <div class="card-tag">第 1 招 · 5 格黄金小岛</div>
          <h3>${b.islandTitle}</h3>
          <p class="desc">${b.islandDesc}</p>
          <div class="svg-wrap" id="phrasing-board-island"></div>
          <div class="jam-strip">
            <div class="jam-strip-head">
              <span class="small">⌨️ 无实物键盘即兴：按 <b>A S D F G H</b> 弹黄金小岛（按住 Shift 微推 ↗）</span>
              <button type="button" id="phrasing-bend-toggle" aria-pressed="${bendMode}">微推 ↗</button>
            </div>
            <div id="phrasing-jam-keys" class="jam-keys"></div>
          </div>
        </div>
        <div class="panel">
          <div class="card-tag">第 2 招 · 空降红点 1</div>
          <h3>${b.anchorTitle}</h3>
          <p class="desc">${b.anchorDesc}</p>
          <div class="svg-wrap" id="phrasing-board-anchor"></div>
        </div>
      </div>
      <div class="panel">
        <div class="card-tag">第 3 招 · 把位 ${b.id} 招牌布鲁斯“成语 (Lick)”（点按钮可直接试听！）</div>
        <h3>先抄熟这 2 句，再拆开改节奏就是你的即兴 Solo</h3>
        <div class="licks-grid">
          <div class="lick-box">
            <div class="lick-header">
              <div class="lick-title">${b.lickA.title}</div>
              <div class="lick-actions">
                <span class="lick-badge">${b.lickA.badge}</span>
                <button class="play-btn" id="phrasing-play-a">▶ 试听</button>
              </div>
            </div>
            <div class="steps-line">${b.lickA.stepsHtml}</div>
            <div class="svg-wrap" id="phrasing-board-lick-a"></div>
            <div class="tab-box" role="region" aria-label="吉他 TAB" tabindex="0">${b.lickA.tab}</div>
          </div>
          <div class="lick-box">
            <div class="lick-header">
              <div class="lick-title">${b.lickB.title}</div>
              <div class="lick-actions">
                <span class="lick-badge">${b.lickB.badge}</span>
                <button class="play-btn" id="phrasing-play-b">▶ 试听</button>
              </div>
            </div>
            <div class="steps-line">${b.lickB.stepsHtml}</div>
            <div class="svg-wrap" id="phrasing-board-lick-b"></div>
            <div class="tab-box" role="region" aria-label="吉他 TAB" tabindex="0">${b.lickB.tab}</div>
          </div>
        </div>
      </div>
    `;

    islandBoard = makeMiniBoard(container.querySelector("#phrasing-board-island"), {
      uid: `b${b.id}-k${rootPc}-island`,
      viewMin: b.viewMin, viewMax: b.viewMax,
      highlightStrings: b.islandStrings,
      highlightFrets: [b.fmin, b.fmax],
      dimOthers: true,
      dots: allDots.map(d => ({ ...d, dim: !b.islandStrings.includes(d.s), halo: d.s === b.anchorDot[0] && d.f === b.anchorDot[1] }))
    });

    const keyLabels = ['A', 'S', 'D', 'F', 'G', 'H', 'J'];
    const islandDots = allDots.filter(d => b.islandStrings.includes(d.s)).sort((a, c) => a.midi - c.midi).slice(0, keyLabels.length);
    jamMap = new Map();
    const jamWrap = container.querySelector('#phrasing-jam-keys');
    islandDots.forEach((dot, i) => {
      const k = keyLabels[i];
      jamMap.set(k.toLowerCase(), dot);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.jamKey = k.toLowerCase();
      btn.className = dot.role === 'root' ? 'jam-key is-root' : dot.role === 'blue' ? 'jam-key is-blue' : 'jam-key';
      btn.innerHTML = `<kbd>${k}</kbd><strong>${dot.label}</strong><small>${dot.s}弦${dot.f}品</small>`;
      btn.onclick = () => triggerJamDot(dot, k.toLowerCase(), bendMode);
      jamWrap.append(btn);
    });
    const bendBtn = container.querySelector('#phrasing-bend-toggle');
    bendBtn.onclick = () => { bendMode = !bendMode; bendBtn.setAttribute('aria-pressed', String(bendMode)); };

    makeMiniBoard(container.querySelector("#phrasing-board-anchor"), {
      uid: `b${b.id}-k${rootPc}-anchor`,
      viewMin: b.viewMin, viewMax: b.viewMax,
      dots: allDots.map(d => ({ ...d, halo: d.role === "root" })),
      arrows: b.anchorArrows
    });

    const boardA = makeMiniBoard(container.querySelector("#phrasing-board-lick-a"), {
      uid: `b${b.id}-k${rootPc}-la`,
      viewMin: b.viewMin, viewMax: b.viewMax,
      highlightStrings: [...new Set(b.lickA.dots.map(d => d.s))],
      highlightFrets: [b.fmin, b.fmax],
      dimOthers: true,
      dots: b.lickA.dots,
      arrows: b.lickA.arrows
    });

    const boardB = makeMiniBoard(container.querySelector("#phrasing-board-lick-b"), {
      uid: `b${b.id}-k${rootPc}-lb`,
      viewMin: b.viewMin, viewMax: b.viewMax,
      highlightStrings: [...new Set(b.lickB.dots.map(d => d.s))],
      highlightFrets: [b.fmin, b.fmax],
      dimOthers: true,
      dots: b.lickB.dots,
      arrows: b.lickB.arrows
    });

    container.querySelector("#phrasing-play-a").onclick = () => playSequence(b.lickA.seq, boardA, container.querySelector("#phrasing-play-a"), b.lickA);
    container.querySelector("#phrasing-play-b").onclick = () => playSequence(b.lickB.seq, boardB, container.querySelector("#phrasing-play-b"), b.lickB);
  }

  async function triggerJamDot(dot, keyLower, useBend = false) {
    if (!await ready()) return;
    audio.playNote(dot.midi, { duration: 1.25, velocity: .8, bendSemitones: useBend ? .35 : 0 });
    if (islandBoard) flash(islandBoard, dot.s, dot.f);
    const keyEl = container.querySelector(`[data-jam-key="${keyLower}"]`);
    if (keyEl) { keyEl.classList.remove('active'); void keyEl.offsetWidth; keyEl.classList.add('active'); setTimeout(() => keyEl.classList.remove('active'), 180); }
  }

  container.querySelectorAll('#phrasing-keys button').forEach(btn => btn.onclick = () => {
    const nextPc = Number(btn.dataset.key);
    if (nextPc === rootPc) return;
    stop();
    rootPc = nextPc;
    container.querySelectorAll('#phrasing-keys button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.key) === rootPc)));
    renderBox(boxIndex);
  });
  container.querySelectorAll('#phrasing-speed button').forEach(btn => btn.onclick = () => {
    speed = Number(btn.dataset.speed);
    container.querySelectorAll('#phrasing-speed button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === speed)));
  });
  container.querySelector('#phrasing-bpm').oninput = e => {
    container.querySelector('#phrasing-bpm-value').textContent = `${e.target.value} BPM`;
  };
  container.querySelector('#phrasing-backing-btn').onclick = toggleBacking;
  container.querySelector('#phrasing-back').onclick = onBack;
  renderBox(initialIndex);
  return {
    selectBox(index) { if (Number.isInteger(index) && index >= 0 && index < BOXES.length) { clearLickPlayback(); renderBox(index); } },
    selectKey(pc) {
      if (PHRASING_KEYS.some(k => k.pc === pc)) {
        rootPc = pc;
        container.querySelectorAll('#phrasing-keys button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.key) === rootPc)));
        renderBox(boxIndex);
      }
    },
    handleJamKey(key, shiftKey = false) {
      const k = key.toLowerCase();
      const dot = jamMap.get(k);
      if (!dot) return false;
      triggerJamDot(dot, k, shiftKey || bendMode);
      return true;
    },
    getBoxIndex: () => boxIndex,
    getKey: () => rootPc,
    toggleBacking,
    stop: resetPlayback
  };
}
