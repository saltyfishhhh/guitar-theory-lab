import test from 'node:test';
import assert from 'node:assert/strict';
import { ITTE_SECTIONS, ITTE_RIFFS, ITTE_SOLO_PHRASES, getItteSectionChords, transposeRiff } from '../src/song-lab.js';

test('getItteSectionChords builds playable chords for verse, chorus, and modulated chorus', () => {
  for (const id of Object.keys(ITTE_SECTIONS)) {
    const items = getItteSectionChords(id);
    assert.ok(items.length >= 4);
    items.forEach(item => {
      assert.ok(item.voicing.midis.length >= 3);
      assert.ok(item.chord.symbol.length > 0);
    });
  }
  const chorusSymbols = getItteSectionChords('chorus').map(i => i.chord.symbol);
  assert.ok(chorusSymbols.includes('G#dim'));
  const modSymbols = getItteSectionChords('modChorus').map(i => i.chord.symbol);
  assert.deepEqual(modSymbols, ['Gb', 'Ab', 'Fm', 'Bbm']);
});

test('transposeRiff shifts frets, TAB, and sequence by +1 cleanly for final chorus modulation', () => {
  for (const riff of ITTE_RIFFS) {
    const shifted = transposeRiff(riff, 1);
    assert.equal(shifted.fmin, riff.fmin + 1);
    assert.equal(shifted.fmax, riff.fmax + 1);
    assert.equal(shifted.seq.length, riff.seq.length);
    shifted.seq.forEach((step, idx) => {
      assert.equal(step[0], riff.seq[idx][0]);
      assert.equal(step[1], riff.seq[idx][1] + 1);
    });
  }
});

test('ITTE_SOLO_PHRASES defines all 4 solo phrases with valid frets, loops, and bends', () => {
  assert.equal(ITTE_SOLO_PHRASES.length, 4);
  for (const phrase of ITTE_SOLO_PHRASES) {
    assert.ok(phrase.seq.length >= 8);
    assert.ok(phrase.loopSteps >= 8);
    assert.ok(phrase.dots.length >= 3);
    phrase.seq.forEach(([s, f]) => {
      assert.ok(s >= 1 && s <= 6);
      assert.ok(f >= phrase.viewMin && f <= phrase.viewMax);
    });
  }
  assert.ok(ITTE_SOLO_PHRASES[0].seq.some(([, , , opts]) => opts?.bend === 2));
  assert.ok(ITTE_SOLO_PHRASES[3].seq.some(([, , , opts]) => opts?.bend === 2));
});
