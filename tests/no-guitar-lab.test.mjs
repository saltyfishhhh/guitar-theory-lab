import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EAR_CHORD_TYPES,
  EAR_CHORD_LEVELS,
  generateChordEarQuestion,
  generateBluesIntervalQuestion,
  generateProgressionEarQuestion,
  evaluateTapOffset,
  generateReverseFlashcard,
  generateChordSpellQuestion
} from '../src/no-guitar-lab.js';
import { fretToMidi, mod, MINOR_BLUES_INTERVALS, MINOR_BLUES_DEGREES } from '../src/theory.js';

test('generateChordEarQuestion produces playable chord and avoids immediate type repeat', () => {
  let prev = null;
  for (let i = 0; i < 40; i++) {
    const q = generateChordEarQuestion(prev);
    assert.ok(EAR_CHORD_TYPES.includes(q.typeId));
    assert.notEqual(q.typeId, prev);
    assert.ok(q.voicing.midis.length >= 4);
    prev = q.typeId;
  }
});

test('generateChordEarQuestion supports difficulty levels and fixedRoot', () => {
  for (let i = 0; i < 20; i++) {
    const q = generateChordEarQuestion(null, { level: 'beginner', fixedRoot: true, rootPc: 0 });
    assert.equal(q.rootPc, 0);
    assert.deepEqual(q.options.map(o => o.id), EAR_CHORD_LEVELS.beginner.types);
    assert.ok(EAR_CHORD_LEVELS.beginner.types.includes(q.typeId));
  }
  const mid = generateChordEarQuestion('major', { level: 'intermediate', fixedRoot: true, rootPc: 5 });
  assert.equal(mid.rootPc, 5);
  assert.notEqual(mid.typeId, 'major');
  assert.deepEqual(mid.options.map(o => o.id), EAR_CHORD_LEVELS.intermediate.types);
});

test('generateBluesIntervalQuestion returns valid blues degree above root', () => {
  let prev = null;
  for (let i = 0; i < 30; i++) {
    const q = generateBluesIntervalQuestion(5, prev);
    assert.notEqual(q.degree, prev);
    assert.ok(MINOR_BLUES_DEGREES.includes(q.degree));
    assert.equal(q.targetMidi - q.rootMidi, q.interval);
    assert.ok(MINOR_BLUES_INTERVALS.includes(q.interval));
    prev = q.degree;
  }
});

test('generateProgressionEarQuestion builds 4 playable chords', () => {
  let prev = null;
  for (let i = 0; i < 20; i++) {
    const q = generateProgressionEarQuestion(prev);
    assert.notEqual(q.id, prev);
    assert.equal(q.chords.length, 4);
    for (const c of q.chords) assert.ok(c.voicing.midis.length >= 4);
    prev = q.id;
  }
});

test('evaluateTapOffset rates perfect, good, off and miss accurately', () => {
  const beats = [1.0, 1.75, 2.5];
  assert.equal(evaluateTapOffset(1.015, beats, 0.75).rating, 'perfect');
  assert.equal(evaluateTapOffset(1.70, beats, 0.75).rating, 'good');
  assert.equal(evaluateTapOffset(2.62, beats, 0.75).rating, 'off');
  assert.equal(evaluateTapOffset(1.37, beats, 0.75).rating, 'miss');
});

test('generateReverseFlashcard works for both natural notes and blues degrees', () => {
  for (let i = 0; i < 40; i++) {
    const nat = generateReverseFlashcard('natural', 5);
    assert.equal(nat.midi, fretToMidi(nat.stringIndex, nat.fret));
    assert.ok(nat.options.includes(nat.answer));
    const bl = generateReverseFlashcard('bluesDegree', 9);
    assert.equal(bl.midi, fretToMidi(bl.stringIndex, bl.fret));
    assert.ok(MINOR_BLUES_DEGREES.includes(bl.answer));
    assert.equal(MINOR_BLUES_DEGREES[MINOR_BLUES_INTERVALS.indexOf(mod(bl.midi - 9))], bl.answer);
  }
});

test('generateChordSpellQuestion returns valid chord and unique pitch classes', () => {
  let prev = null;
  for (let i = 0; i < 30; i++) {
    const q = generateChordSpellQuestion(prev);
    assert.notEqual(q.chord.symbol, prev);
    assert.ok(q.chord.pcs.length >= 3 && q.chord.pcs.length <= 4);
    prev = q.chord.symbol;
  }
});
