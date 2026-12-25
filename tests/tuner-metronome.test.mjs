import test from 'node:test';
import assert from 'node:assert/strict';
import { freqToNoteInfo, evaluateBend, detectPitchYIN, GUITAR_STRINGS } from '../src/tuner-metronome.js';

test('freqToNoteInfo resolves standard guitar string frequencies accurately', () => {
  for (const s of GUITAR_STRINGS) {
    const info = freqToNoteInfo(s.freq);
    assert.equal(info.midi, s.midi);
    assert.ok(Math.abs(info.cents) <= 1);
    assert.equal(info.closestString.num, s.num);
  }
});

test('evaluateBend classifies base, low, hit, and high bend pitches accurately', () => {
  assert.equal(evaluateBend(74, 74.05, 2.0).status, 'base');
  assert.equal(evaluateBend(74, 75.2, 2.0).status, 'low');
  assert.equal(evaluateBend(74, 76.02, 2.0).status, 'hit');
  assert.equal(evaluateBend(74, 76.5, 2.0).status, 'high');
});

test('detectPitchYIN accurately detects synthetic sine waves across guitar range', () => {
  const sr = 44100;
  for (const targetFreq of [110, 196, 329.63, 659.25]) {
    const buf = new Float32Array(4096);
    for (let i = 0; i < buf.length; i++) buf[i] = 0.5 * Math.sin(2 * Math.PI * targetFreq * i / sr);
    const detected = detectPitchYIN(buf, sr);
    assert.ok(detected !== null);
    assert.ok(Math.abs(detected - targetFreq) / targetFreq < 0.005, `expected ~${targetFreq}, got ${detected}`);
  }
});
