import test from 'node:test';
import assert from 'node:assert/strict';
import { ITTE_SCORE, ITTE_SECTIONS, ITTE_RIFFS, ITTE_SOLO_PHRASES, getItteSectionChords, transposeRiff, formatBarTab } from '../src/song-lab.js';

test('ITTE_SCORE contains complete 179-bar Guitar Pro data for lead, rhythm, and bass', () => {
  assert.equal(ITTE_SCORE.totalBars, 179);
  assert.equal(ITTE_SCORE.lead.length, 179);
  assert.equal(ITTE_SCORE.rhythm.length, 179);
  assert.equal(ITTE_SCORE.bass.length, 179);
  assert.ok(ITTE_SCORE.sections.some(s => s.id === 'solo' && s.start === 96));
  // Bar 2 intro starts on 2nd string 15th fret
  assert.deepEqual(ITTE_SCORE.lead[1][0][2][0], [2, 15]);
  // Bar 105 solo starts with 16th-note 1:15 -> 1:12 -> 2:15 -> 1:12
  assert.deepEqual(ITTE_SCORE.lead[104][0][2][0], [1, 15]);
  assert.deepEqual(ITTE_SCORE.lead[104][1][2][0], [1, 12]);
  assert.deepEqual(ITTE_SCORE.lead[104][2][2][0], [2, 15]);
  // formatBarTab renders 6 string lines cleanly
  const tab = formatBarTab(ITTE_SCORE.lead[1]);
  assert.equal(tab.split('\n').length, 6);
  assert.ok(tab.includes('15b'));
});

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

test('transposeRiff and ITTE_SOLO_PHRASES remain valid', () => {
  assert.equal(ITTE_SOLO_PHRASES.length, 4);
  const shifted = transposeRiff(ITTE_RIFFS[0], 1);
  assert.equal(shifted.fmin, ITTE_RIFFS[0].fmin + 1);
});
