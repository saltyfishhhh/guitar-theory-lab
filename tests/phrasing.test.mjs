import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {BOXES,PHRASING_KEYS,computeBoxDots,transposeBox} from '../src/phrasing.js';
import {fretToMidi,mod,MINOR_BLUES_INTERVALS} from '../src/theory.js';

const reference=readFileSync(new URL('../blues-phrasing-guide.html',import.meta.url),'utf8');
const source=reference.slice(reference.indexOf('const TUNING'),reference.indexOf('const NS ='));
const original=JSON.parse(JSON.stringify(vm.runInNewContext(source+'; ({BOXES,dots:BOXES.map(b=>computeBoxDots(b.fmin,b.fmax))})')));

test('all five boxes preserve the complete reference data, arrows, TAB and timings',()=>{
  assert.equal(BOXES.length,5);
  assert.deepEqual(BOXES,original.BOXES);
});
for(const [index,box] of BOXES.entries())test(`box ${box.id}: exact scale dots, root anchors and both playable lick sequences`,()=>{
  const dots=computeBoxDots(box.fmin,box.fmax);
  assert.deepEqual(dots,original.dots[index]);
  for(const dot of dots)assert.ok(MINOR_BLUES_INTERVALS.includes(mod(fretToMidi(6-dot.s,dot.f)-5)));
  assert.equal(mod(fretToMidi(6-box.anchorDot[0],box.anchorDot[1])-5),0);
  for(const lick of [box.lickA,box.lickB]){
    let last=-1;
    for(const [s,f,time] of lick.seq){
      assert.ok(time>last);last=time;
      assert.ok(MINOR_BLUES_INTERVALS.includes(mod(fretToMidi(6-s,f)-5)));
      assert.ok(lick.dots.some(dot=>dot.s===s&&dot.f===f));
      assert.ok(f>=box.viewMin&&f<=box.viewMax);
    }
    const [s,f]=lick.seq.at(-1);
    assert.equal(mod(fretToMidi(6-s,f)-5),0);
    assert.ok(lick.tab.includes('弦'));
  }
});
for(const {pc,name} of PHRASING_KEYS)test(`transposeBox for ${name} minor preserves valid blues degrees and fret bounds`,()=>{
  for(const box of BOXES){
    const tb=transposeBox(box,pc);
    const dots=computeBoxDots(tb.fmin,tb.fmax,pc);
    assert.ok(dots.length>0);
    assert.ok(tb.fmin>=0&&tb.fmax<=16);
    assert.equal(mod(64-(6-tb.anchorDot[0])>=0?({1:64,2:59,3:55,4:50,5:45,6:40}[tb.anchorDot[0]]+tb.anchorDot[1]-pc):0),0);
    for(const lick of [tb.lickA,tb.lickB]){
      const [s,f]=lick.seq.at(-1);
      assert.equal(mod(({1:64,2:59,3:55,4:50,5:45,6:40}[s]+f)-pc),0);
      for(const [ls,lf] of lick.seq)assert.ok(lf>=tb.viewMin&&lf<=tb.viewMax);
    }
  }
});
