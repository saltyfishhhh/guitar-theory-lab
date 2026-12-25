import test from 'node:test';
import assert from 'node:assert/strict';
import {NATURAL_NOTES,getStringNaturalNotes,getOctavePairs,getTreasureTargets,generateDrillQuestion} from '../src/fretboard-course.js';
import {mod,fretToMidi} from '../src/theory.js';

test('natural notes and exact 6th / 5th string maps',()=>{
  assert.deepEqual(NATURAL_NOTES,[{pc:0,name:'C'},{pc:2,name:'D'},{pc:4,name:'E'},{pc:5,name:'F'},{pc:7,name:'G'},{pc:9,name:'A'},{pc:11,name:'B'}]);
  for(const [s,expected] of [[0,['E0','F1','G3','A5','B7','C8','D10','E12']],[1,['A0','B2','C3','D5','E7','F8','G10','A12']]]) {
    const notes=getStringNaturalNotes(s);
    assert.deepEqual(notes.map(d=>d.name+d.fret),expected);
    for(const d of notes){assert.equal(d.midi,fretToMidi(s,d.fret));assert.equal(d.pc,mod(d.midi));assert.equal(d.isLandmark,[0,3,5,7,12].includes(d.fret));}
  }
  assert.deepEqual(getStringNaturalNotes(0,3).map(d=>d.fret),[0,1,3]);
});
test('F arrows include 6弦1品 → 4弦3品 and 4弦3品 → 2弦6品',()=>{
  const {arrows}=getOctavePairs(5);
  for(const [s,f,t,g,offset] of [[0,1,2,3,2],[2,3,4,6,3]])assert.ok(arrows.some(a=>a.from.stringIndex===s&&a.from.fret===f&&a.to.stringIndex===t&&a.to.fret===g&&a.offset===offset));
});
for(const {pc,name} of NATURAL_NOTES) {
  test(`${name}: complete octave dots and only exact octave arrows within bounds`,()=>{
    for(const max of [5,12]) {
      const {dots,arrows}=getOctavePairs(pc,max);
      const expected=[];
      for(let s=0;s<6;s++)for(let f=0;f<=max;f++)if(mod(fretToMidi(s,f))===pc)expected.push(`${s}:${f}`);
      assert.deepEqual(dots.map(d=>`${d.stringIndex}:${d.fret}`),expected);
      const expectedArrows=dots.filter(d=>d.stringIndex<=3&&d.fret+(d.stringIndex<2?2:3)<=max);
      assert.equal(arrows.length,expectedArrows.length);
      for(const {from,to,offset} of arrows) {
        assert.equal(mod(from.midi),pc);assert.equal(mod(to.midi),pc);
        assert.equal(to.midi-from.midi,12);assert.equal(to.stringIndex-from.stringIndex,2);
        assert.equal(to.fret-from.fret,from.stringIndex<2?2:3);assert.equal(offset,to.fret-from.fret);
        assert.ok(from.fret>=0&&to.fret<=max);
      }
    }
  });
  test(`${name}: six canonical treasure strings, open / 12 equivalence`,()=>{
    const targets=getTreasureTargets(pc);
    assert.deepEqual(targets.map(d=>d.stringIndex),[0,1,2,3,4,5]);
    for(const d of targets){assert.ok(d.fret>=0&&d.fret<12);assert.equal(mod(d.midi),pc);assert.deepEqual(d.validFrets,d.fret===0?[0,12]:[d.fret]);for(const f of d.validFrets)assert.equal(mod(fretToMidi(d.stringIndex,f)),pc);}
    for(const d of getTreasureTargets(pc,11))assert.ok(d.validFrets.every(f=>f<=11));
  });
}
for(const scope of ['strings65','allNatural','bluesRoots'])test(`${scope}: valid questions, complete fret answers and no immediate repeats`,()=>{
  let previous;
  for(let i=0;i<500;i++) {
    const q=generateDrillQuestion(scope,previous);
    assert.ok(q.stringIndex>=0&&q.stringIndex<=(scope==='strings65'?1:5));
    assert.ok((scope==='bluesRoots'?[5,10,0]:NATURAL_NOTES.map(n=>n.pc)).includes(q.pc));
    if(q.pc===10)assert.equal(q.name,'Bb');
    assert.ok(!previous||q.stringIndex!==previous.stringIndex||q.pc!==previous.pc);
    const expected=Array.from({length:13},(_,f)=>f).filter(f=>mod(fretToMidi(q.stringIndex,f))===q.pc);
    assert.ok(q.validFrets.length);assert.deepEqual(q.validFrets,expected);
    previous=q;
  }
});
test('weighted generateDrillQuestion biases selection toward missed spots without repeating',()=>{
  const weights={'0:5':4};
  let hits=0, prev;
  for(let i=0;i<400;i++){
    const q=generateDrillQuestion('strings65',prev,weights);
    assert.ok(!prev||prev.stringIndex!==q.stringIndex||prev.pc!==q.pc);
    if(q.stringIndex===0&&q.pc===5)hits++;
    prev=q;
  }
  assert.ok(hits>55,`expected weighted spot to appear more often than uniform (~28/400), got ${hits}`);
});
