import { SHARP_NAMES, mod } from './theory.js';

export const GUITAR_STRINGS = [
  { num: 6, label: '6弦 E2', midi: 40, freq: 82.4069 },
  { num: 5, label: '5弦 A2', midi: 45, freq: 110.0 },
  { num: 4, label: '4弦 D3', midi: 50, freq: 146.8324 },
  { num: 3, label: '3弦 G3', midi: 55, freq: 195.9977 },
  { num: 2, label: '2弦 B3', midi: 59, freq: 246.9417 },
  { num: 1, label: '1弦 E4', midi: 64, freq: 329.6276 }
];

export const BEND_TARGETS = [
  { id: 'quarter', label: '1/4 微推 (蓝调)', semitones: 0.35 },
  { id: 'half', label: '半音 (+1 品)', semitones: 1.0 },
  { id: 'whole', label: '全音 (+2 品)', semitones: 2.0 },
  { id: 'minor3', label: '小三度 (+3 品)', semitones: 3.0 }
];

export function freqToNoteInfo(freq, a4 = 440) {
  if (!Number.isFinite(freq) || freq <= 0) return null;
  const midiFloat = 69 + 12 * Math.log2(freq / a4);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const name = SHARP_NAMES[mod(midi)];
  const octave = Math.floor(midi / 12) - 1;
  let closestString = GUITAR_STRINGS[0];
  let minDiff = Infinity;
  for (const s of GUITAR_STRINGS) {
    const diff = Math.abs(midiFloat - s.midi);
    if (diff < minDiff) { minDiff = diff; closestString = s; }
  }
  return { freq, midi, midiFloat, cents, name, octave, fullName: `${name}${octave}`, closestString };
}

export function evaluateBend(baseMidiFloat, currentMidiFloat, targetSemitones = 2.0) {
  if (!Number.isFinite(baseMidiFloat) || !Number.isFinite(currentMidiFloat)) return null;
  const delta = currentMidiFloat - baseMidiFloat;
  const diff = delta - targetSemitones;
  const diffCents = Math.round(diff * 100);
  let status = 'idle';
  let text = '拨响起始音并开始推弦';
  if (delta < 0.12) {
    status = 'base';
    text = '基准音稳住，准备往上推';
  } else if (Math.abs(diffCents) <= 15) {
    status = 'hit';
    text = `✅ 推到位了！（误差 ${diffCents >= 0 ? '+' : ''}${diffCents} 音分）`;
  } else if (diffCents < -15) {
    status = 'low';
    text = `↗ 还差 ${Math.abs(diffCents)} 音分，再往上推一点`;
  } else {
    status = 'high';
    text = `↘ 推过头 +${diffCents} 音分，稍微松一点`;
  }
  return { delta, diffCents, status, text };
}

export function detectPitchYIN(buffer, sampleRate, { fmin = 70, fmax = 1250, threshold = 0.16 } = {}) {
  const n = buffer.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.008) return null;

  const half = Math.floor(n / 2);
  const tauMin = Math.max(2, Math.floor(sampleRate / fmax));
  const tauMax = Math.min(half - 1, Math.floor(sampleRate / fmin));
  const diff = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < half; i++) {
      const d = buffer[i] - buffer[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  let runningSum = 0;
  let bestTau = -1;
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  for (let tau = 1; tau <= tauMax; tau++) {
    runningSum += diff[tau];
    cmnd[tau] = runningSum ? (diff[tau] * tau) / runningSum : 1;
  }

  for (let tau = tauMin; tau < tauMax; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 < tauMax && cmnd[tau + 1] < cmnd[tau]) tau++;
      bestTau = tau;
      break;
    }
  }
  if (bestTau === -1) {
    let minVal = 1;
    for (let tau = tauMin; tau < tauMax; tau++) {
      if (cmnd[tau] < minVal) { minVal = cmnd[tau]; bestTau = tau; }
    }
    if (minVal > 0.28) return null;
  }

  let refinedTau = bestTau;
  if (bestTau > 1 && bestTau < tauMax) {
    const s0 = cmnd[bestTau - 1], s1 = cmnd[bestTau], s2 = cmnd[bestTau + 1];
    const denom = 2 * s1 - s2 - s0;
    if (denom !== 0) refinedTau = bestTau + (s2 - s0) / (2 * denom);
  }
  return sampleRate / refinedTau;
}

export function renderTunerMetronome(container, { audio, ready }) {
  let micStream = null, analyser = null, micSource = null, rafId = null, tunerRunning = false;
  let bendMode = false, bendTarget = 2.0, baseMidiFloat = null, peakDelta = 0, lastMidiFloat = null;
  let smoothedFreq = null;
  const history = [];

  let metroBpm = 120, metroSig = 4, metroSub = 'quarter', metroRunning = false, metroStop = null;
  let rampEnabled = false, rampBars = 4, rampStep = 5, rampMax = 180, tapTimes = [];

  const $ = sel => container.querySelector(sel);

  function stopTuner() {
    tunerRunning = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (micSource) { try { micSource.disconnect(); } catch {} micSource = null; }
    if (analyser) { try { analyser.disconnect(); } catch {} analyser = null; }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    smoothedFreq = null;
    const btn = $('#tm-mic-btn');
    if (btn) btn.textContent = '🎙 开启麦克风调音 / 推弦监测';
  }

  function stopMetro() {
    if (metroStop) { metroStop(); metroStop = null; }
    metroRunning = false;
    const btn = $('#tm-metro-btn');
    if (btn) btn.textContent = '▶ 开始节拍器';
    container.querySelectorAll('#tm-metro-beats span').forEach(s => s.classList.remove('active'));
  }

  function stopAll() {
    stopTuner();
    stopMetro();
  }

  function drawBendCanvas() {
    const canvas = $('#tm-bend-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const maxSemis = Math.max(3.2, bendTarget + 1.0);
    const yOf = s => h - 18 - (Math.max(-0.5, Math.min(maxSemis, s)) + 0.5) / (maxSemis + 0.5) * (h - 32);

    ctx.font = '11px ui-monospace, monospace';
    ctx.fillStyle = 'rgba(148,163,184,0.8)';
    for (let s = 0; s <= Math.floor(maxSemis); s++) {
      const y = yOf(s);
      ctx.strokeStyle = s === 0 ? 'rgba(148,163,184,0.45)' : 'rgba(148,163,184,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(42, y); ctx.lineTo(w - 8, y); ctx.stroke();
      ctx.fillText(s === 0 ? '0起音' : `+${s}半音`, 4, y + 4);
    }

    const ty = yOf(bendTarget);
    const bandTop = yOf(bendTarget + 0.15), bandBot = yOf(bendTarget - 0.15);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
    ctx.fillRect(42, bandTop, w - 50, bandBot - bandTop);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(42, ty); ctx.lineTo(w - 8, ty); ctx.stroke();
    ctx.setLineDash([]);

    if (history.length > 1) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      let started = false;
      history.forEach((pt, idx) => {
        const x = 42 + (idx / Math.max(1, history.length - 1)) * (w - 52);
        if (pt === null) { started = false; return; }
        const y = yOf(pt);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }

  async function toggleMic() {
    if (tunerRunning) { stopTuner(); return; }
    if (!await ready()) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      $('#tm-tuner-status').textContent = '当前浏览器不支持麦克风权限，请使用 Chrome / Edge / Safari 通过本地服务打开。';
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      micSource = audio.context.createMediaStreamSource(micStream);
      analyser = audio.context.createAnalyser();
      analyser.fftSize = 4096;
      micSource.connect(analyser);
      tunerRunning = true;
      $('#tm-mic-btn').textContent = '■ 关闭麦克风';
      $('#tm-tuner-status').textContent = bendMode
        ? '已开启监测：先拨响你要推的起始音，点「🎯 锁定当前起音」，再开始推弦！'
        : '已开启监测：拨响任意一根弦即可看到实时音高与偏高/偏低提示。';

      const buf = new Float32Array(analyser.fftSize);
      const tick = () => {
        if (!tunerRunning) return;
        analyser.getFloatTimeDomainData(buf);
        const rawFreq = detectPitchYIN(buf, audio.context.sampleRate);
        if (rawFreq) {
          smoothedFreq = smoothedFreq && Math.abs(Math.log2(rawFreq / smoothedFreq)) < 0.25
            ? smoothedFreq * 0.65 + rawFreq * 0.35
            : rawFreq;
          const info = freqToNoteInfo(smoothedFreq);
          if (info) {
            lastMidiFloat = info.midiFloat;
            updateTunerUI(info);
          }
        } else if (bendMode) {
          history.push(null);
          if (history.length > 140) history.shift();
          drawBendCanvas();
        }
        rafId = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      $('#tm-tuner-status').textContent = `麦克风开启失败：${err.message || '请允许浏览器使用麦克风'}`;
    }
  }

  function updateTunerUI(info) {
    const noteEl = $('#tm-note'), freqEl = $('#tm-freq'), centsEl = $('#tm-cents'), needleEl = $('#tm-needle');
    if (noteEl) noteEl.textContent = info.fullName;
    if (freqEl) freqEl.textContent = `${info.freq.toFixed(1)} Hz`;
    if (centsEl) {
      const inTune = Math.abs(info.cents) <= 5;
      centsEl.textContent = inTune ? '✓ 准了 (0¢)' : `${info.cents > 0 ? '+' : ''}${info.cents} 音分 (${info.cents > 0 ? '偏高 ↘' : '偏低 ↗'})`;
      centsEl.className = inTune ? 'tm-cents ok' : 'tm-cents';
    }
    if (needleEl) {
      const clamped = Math.max(-50, Math.min(50, info.cents));
      needleEl.style.left = `${50 + clamped}%`;
      needleEl.classList.toggle('ok', Math.abs(info.cents) <= 5);
    }
    container.querySelectorAll('#tm-strings button').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.midi) === info.closestString.midi && Math.abs(info.midiFloat - info.closestString.midi) < 1.5);
    });

    if (bendMode) {
      if (baseMidiFloat === null) {
        baseMidiFloat = info.midiFloat;
        const baseInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat - 69) / 12));
        const targetInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat + bendTarget - 69) / 12));
        const baseEl = $('#tm-bend-base');
        if (baseEl && baseInfo) baseEl.textContent = `${baseInfo.fullName} → 目标 ${targetInfo?.fullName || ''}`;
      }
      const ev = evaluateBend(baseMidiFloat, info.midiFloat, bendTarget);
      if (ev) {
        if (ev.delta > peakDelta && ev.delta < 5) peakDelta = ev.delta;
        const deltaEl = $('#tm-bend-delta'), peakEl = $('#tm-bend-peak'), msgEl = $('#tm-bend-msg'), fillEl = $('#tm-bend-fill');
        if (deltaEl) deltaEl.textContent = `${ev.delta >= 0 ? '+' : ''}${ev.delta.toFixed(2)} 半音`;
        if (peakEl) peakEl.textContent = `本次最高：+${peakDelta.toFixed(2)} 半音`;
        if (msgEl) { msgEl.textContent = ev.text; msgEl.dataset.status = ev.status; }
        if (fillEl) {
          const pct = Math.max(0, Math.min(100, (ev.delta / (bendTarget * 1.25)) * 100));
          fillEl.style.width = `${pct}%`;
          fillEl.dataset.status = ev.status;
        }
        history.push(ev.delta);
        if (history.length > 140) history.shift();
        drawBendCanvas();
      }
    }
  }

  async function toggleMetro() {
    if (metroRunning) { stopMetro(); return; }
    if (!await ready()) return;
    stopMetro();
    metroRunning = true;
    $('#tm-metro-btn').textContent = '■ 停止节拍器';
    metroStop = audio.loop(() => metroBpm, (beat, time) => {
      const within = beat % metroSig;
      const barIndex = Math.floor(beat / metroSig);
      if (rampEnabled && beat > 0 && within === 0 && barIndex % rampBars === 0 && metroBpm < rampMax) {
        metroBpm = Math.min(rampMax, metroBpm + rampStep);
        audio.at(time, () => {
          const slider = $('#tm-metro-bpm'), out = $('#tm-metro-val');
          if (slider) slider.value = String(metroBpm);
          if (out) out.textContent = `${metroBpm} BPM`;
        });
      }
      const len = 60 / metroBpm;
      audio.playClick(within === 0, time);
      if (metroSub === 'eighth') {
        audio.playHat(false, time + len * 0.5);
      } else if (metroSub === 'triplet') {
        audio.playHat(false, time + len / 3);
        audio.playHat(false, time + (len * 2) / 3);
      } else if (metroSub === 'shuffle') {
        audio.playHat(false, time + (len * 2) / 3);
      } else if (metroSub === 'sixteenth') {
        audio.playHat(false, time + len * 0.25);
        audio.playHat(true, time + len * 0.5);
        audio.playHat(false, time + len * 0.75);
      }
      audio.at(time, () => {
        if (!metroRunning) return;
        container.querySelectorAll('#tm-metro-beats span').forEach((s, i) => s.classList.toggle('active', i === within));
        const st = $('#tm-metro-status');
        if (st) st.textContent = `第 ${barIndex + 1} 小节 · 第 ${within + 1}/${metroSig} 拍${rampEnabled ? ` · 自动提速至 ${rampMax} BPM` : ''}`;
      });
    });
  }

  function render() {
    container.innerHTML = `
      <div class="section-heading">
        <div>
          <span class="eyebrow">09 / TUNER · BEND MONITOR · METRONOME</span>
          <h2>实时调音表 · 推弦音准仪 · 提速节拍器</h2>
          <p>打开麦克风就能调音，切到「推弦监测」还能实时看自己推到了几个半音、有没有推到位。</p>
        </div>
        <span class="pill">标准音 A4 = 440 Hz · 麦克风本地实时分析</span>
      </div>

      <div class="tm-grid">
        <div class="panel">
          <div class="panel-title">
            <h3>🎙 调音表 & 推弦音准仪</h3>
            <div class="course-pills">
              <button data-tm-mode="tuner" aria-pressed="${!bendMode}">标准调音</button>
              <button data-tm-mode="bend" aria-pressed="${bendMode}">🎯 推弦音准监测</button>
            </div>
          </div>

          <div class="button-row" style="margin-bottom:14px;">
            <button id="tm-mic-btn" class="primary">${tunerRunning ? '■ 关闭麦克风' : '🎙 开启麦克风调音 / 推弦监测'}</button>
            ${bendMode ? '<button id="tm-lock-base">🎯 锁定当前起音</button><button id="tm-reset-peak">重置最高点</button>' : ''}
          </div>

          <div class="tm-readout">
            <div class="tm-note-big" id="tm-note">--</div>
            <div class="tm-meta">
              <span id="tm-freq">0.0 Hz</span>
              <span id="tm-cents" class="tm-cents">等待拨弦…</span>
            </div>
          </div>

          <div class="tm-meter">
            <div class="tm-meter-scale"><span>-50¢ 偏低</span><span>0¢ 准</span><span>+50¢ 偏高</span></div>
            <div class="tm-meter-track">
              <div class="tm-meter-center"></div>
              <div class="tm-meter-needle" id="tm-needle" style="left:50%"></div>
            </div>
          </div>

          ${bendMode ? `
            <div class="tm-bend-box">
              <div class="controls wrap" style="margin-bottom:10px;">
                <label>目标推弦幅度
                  <div id="tm-bend-targets" class="button-row">
                    ${BEND_TARGETS.map(t => `<button data-target="${t.semitones}" aria-pressed="${bendTarget === t.semitones}">${t.label}</button>`).join('')}
                  </div>
                </label>
              </div>
              <div class="tm-bend-stats">
                <span>起音 → 目标：<b id="tm-bend-base">未锁定（拨响起音自动锁定）</b></span>
                <span>当前推起：<b id="tm-bend-delta">+0.00 半音</b></span>
                <span id="tm-bend-peak">本次最高：+0.00 半音</span>
              </div>
              <div class="tm-bend-bar"><div class="tm-bend-fill" id="tm-bend-fill" style="width:0%"></div><div class="tm-bend-target-mark" style="left:80%" title="目标线"></div></div>
              <p class="tm-bend-msg" id="tm-bend-msg">先拨响你要推的那一品（比如 2 弦 15 品），系统会自动锁定起音，再往上推看绿色目标带！</p>
              <canvas id="tm-bend-canvas" width="520" height="145" class="tm-canvas"></canvas>
            </div>
          ` : `
            <div class="small" style="margin:12px 0 8px;">6 根空弦参考音（点击按钮可试听标准音高，拨琴时自动亮起最接近的弦）：</div>
            <div id="tm-strings" class="tm-strings">
              ${GUITAR_STRINGS.map(s => `<button data-midi="${s.midi}"><strong>${s.label}</strong><small>${s.freq.toFixed(1)} Hz</small></button>`).join('')}
            </div>
          `}
          <p id="tm-tuner-status" class="course-hint">提示：电吉他不开音箱直接离电脑麦近一点也能测，开 Clean 清音箱效果最准。</p>
        </div>

        <div class="panel">
          <div class="panel-title">
            <h3>🥁 独立节拍器 & 自动提速器</h3>
            <button id="tm-tap-btn" type="button">👆 Tap 测速</button>
          </div>

          <div class="tm-bpm-hero">
            <output id="tm-metro-val">${metroBpm} BPM</output>
            <div class="button-row">
              <button data-bpm-delta="-5">-5</button>
              <button data-bpm-delta="-1">-1</button>
              <button data-bpm-delta="1">+1</button>
              <button data-bpm-delta="5">+5</button>
            </div>
          </div>

          <input id="tm-metro-bpm" type="range" min="40" max="240" value="${metroBpm}" style="width:100%;margin:10px 0 16px;">

          <div class="controls wrap" style="margin-bottom:14px;">
            <label>拍号
              <div id="tm-sig-group" class="button-row">
                ${[[2, '2/4'], [3, '3/4'], [4, '4/4'], [6, '6/8']].map(([v, l]) => `<button data-sig="${v}" aria-pressed="${metroSig === v}">${l}</button>`).join('')}
              </div>
            </label>
            <label>细分律动
              <div id="tm-sub-group" class="button-row">
                ${[['quarter', '四分'], ['eighth', '八分'], ['triplet', '三连音'], ['shuffle', '摇摆'], ['sixteenth', '十六分']].map(([k, l]) => `<button data-sub="${k}" aria-pressed="${metroSub === k}">${l}</button>`).join('')}
              </div>
            </label>
          </div>

          <div class="tm-ramp-box">
            <label class="check"><input id="tm-ramp-toggle" type="checkbox" ${rampEnabled ? 'checked' : ''}> 开启自动阶梯提速（专为《言って。》/《又三郎》提速设计）</label>
            <div class="controls wrap" style="margin-top:8px;">
              <label>每 <select id="tm-ramp-bars">${[2, 4, 8].map(n => `<option value="${n}" ${rampBars === n ? 'selected' : ''}>${n} 小节</option>`).join('')}</select></label>
              <label>自动加 <select id="tm-ramp-step">${[2, 5, 10].map(n => `<option value="${n}" ${rampStep === n ? 'selected' : ''}>+${n} BPM</option>`).join('')}</select></label>
              <label>直到 <select id="tm-ramp-max">${[140, 160, 180, 200, 220].map(n => `<option value="${n}" ${rampMax === n ? 'selected' : ''}>${n} BPM</option>`).join('')}</select></label>
            </div>
          </div>

          <div class="phrasing-backing" style="margin-top:14px;">
            <button id="tm-metro-btn" class="primary">${metroRunning ? '■ 停止节拍器' : '▶ 开始节拍器'}</button>
            <div id="tm-metro-beats" class="beats">${Array.from({ length: metroSig }, (_, i) => `<span>${i + 1}</span>`).join('')}</div>
          </div>
          <p id="tm-metro-status" class="course-hint">按空格键（Space）可随时启动 / 停止节拍器。</p>
        </div>
      </div>`;

    container.querySelectorAll('[data-tm-mode]').forEach(btn => {
      btn.onclick = () => {
        bendMode = btn.dataset.tmMode === 'bend';
        baseMidiFloat = null; peakDelta = 0; history.length = 0;
        render();
        if (bendMode) drawBendCanvas();
      };
    });
    $('#tm-mic-btn').onclick = toggleMic;
    if (bendMode) {
      $('#tm-lock-base').onclick = () => {
        if (lastMidiFloat !== null) {
          baseMidiFloat = lastMidiFloat;
          peakDelta = 0; history.length = 0;
          const baseInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat - 69) / 12));
          const targetInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat + bendTarget - 69) / 12));
          $('#tm-bend-base').textContent = `${baseInfo?.fullName || '--'} → 目标 ${targetInfo?.fullName || '--'}`;
          $('#tm-bend-peak').textContent = '本次最高：+0.00 半音';
          drawBendCanvas();
        } else {
          baseMidiFloat = null;
          $('#tm-bend-base').textContent = '等待拨响起音…';
        }
      };
      $('#tm-reset-peak').onclick = () => {
        peakDelta = 0; history.length = 0;
        $('#tm-bend-peak').textContent = '本次最高：+0.00 半音';
        drawBendCanvas();
      };
      container.querySelectorAll('#tm-bend-targets button').forEach(btn => {
        btn.onclick = () => {
          bendTarget = Number(btn.dataset.target);
          peakDelta = 0;
          container.querySelectorAll('#tm-bend-targets button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.target) === bendTarget)));
          if (baseMidiFloat !== null) {
            const baseInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat - 69) / 12));
            const targetInfo = freqToNoteInfo(440 * 2 ** ((baseMidiFloat + bendTarget - 69) / 12));
            $('#tm-bend-base').textContent = `${baseInfo?.fullName || '--'} → 目标 ${targetInfo?.fullName || '--'}`;
          }
          drawBendCanvas();
        };
      });
      drawBendCanvas();
    } else {
      container.querySelectorAll('#tm-strings button').forEach(btn => {
        btn.onclick = async () => {
          if (await ready()) audio.playNote(Number(btn.dataset.midi), { duration: 2.2, tone: 'clean' });
        };
      });
    }

    const setBpm = val => {
      metroBpm = Math.max(40, Math.min(240, Math.round(val)));
      $('#tm-metro-bpm').value = String(metroBpm);
      $('#tm-metro-val').textContent = `${metroBpm} BPM`;
    };
    $('#tm-metro-bpm').oninput = e => setBpm(Number(e.target.value));
    container.querySelectorAll('[data-bpm-delta]').forEach(btn => {
      btn.onclick = () => setBpm(metroBpm + Number(btn.dataset.bpmDelta));
    });
    $('#tm-tap-btn').onclick = () => {
      const now = performance.now();
      tapTimes = tapTimes.filter(t => now - t < 2500);
      tapTimes.push(now);
      if (tapTimes.length >= 2) {
        const intervals = [];
        for (let i = 1; i < tapTimes.length; i++) intervals.push(tapTimes[i] - tapTimes[i - 1]);
        const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        setBpm(60000 / avg);
      }
    };
    container.querySelectorAll('#tm-sig-group button').forEach(btn => {
      btn.onclick = () => {
        metroSig = Number(btn.dataset.sig);
        const wasRunning = metroRunning;
        stopMetro();
        render();
        if (wasRunning) toggleMetro();
      };
    });
    container.querySelectorAll('#tm-sub-group button').forEach(btn => {
      btn.onclick = () => {
        metroSub = btn.dataset.sub;
        container.querySelectorAll('#tm-sub-group button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sub === metroSub)));
      };
    });
    $('#tm-ramp-toggle').onchange = e => { rampEnabled = e.target.checked; };
    $('#tm-ramp-bars').onchange = e => { rampBars = Number(e.target.value); };
    $('#tm-ramp-step').onchange = e => { rampStep = Number(e.target.value); };
    $('#tm-ramp-max').onchange = e => { rampMax = Number(e.target.value); };
    $('#tm-metro-btn').onclick = toggleMetro;
  }

  render();
  return {
    toggleMetro,
    stop: stopAll
  };
}
