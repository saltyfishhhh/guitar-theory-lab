import test from 'node:test';
import assert from 'node:assert/strict';
import {SHARP_NAMES,FLAT_KEYS,MAJOR_STEPS,mod,getNoteName,buildMajorScale,buildChord,buildDiatonicChords,STANDARD_TUNING,fretToMidi,getMinorBluesPositions,MINOR_BLUES_INTERVALS,MINOR_BLUES_DEGREES,getBluesVoicings,getGuitarVoicing,getStandardChordVoicing,getChordVoicingOptions,BEGINNER_CHORD_GROUPS,CHORD_TYPES} from '../src/theory.js';

test('pitch-class normalization and octave closure',()=>{
  assert.equal(getNoteName(-1),'B');assert.equal(getNoteName(25),'C#');assert.equal(getNoteName(13,true),'Db');
  assert.equal(MAJOR_STEPS.reduce((a,b)=>a+b),12);assert.equal(FLAT_KEYS.has('F'),true);
});
for(const [root,preferFlat,names] of [[0,false,['C','D','E','F','G','A','B']],[2,false,['D','E','F#','G','A','B','C#']],[7,false,['G','A','B','C','D','E','F#']],[5,true,['F','G','A','Bb','C','D','E']],[10,true,['Bb','C','D','Eb','F','G','A']],[6,true,['Gb','Ab','Bb','Cb','Db','Eb','F']]]) test(`${names[0]} major spelling and steps`,()=>{
  const scale=buildMajorScale(root,preferFlat);assert.deepEqual(scale.map(n=>n.name),names);assert.equal(new Set(scale.map(n=>n.name[0])).size,7);
  assert.deepEqual(scale.map((n,i)=>mod(scale[(i+1)%7].pc-n.pc)),MAJOR_STEPS);
  assert.deepEqual(scale.map(n=>n.degree),[1,2,3,4,5,6,7]);
});
for(const [id,intervals] of [['major',[0,4,7]],['minor',[0,3,7]],['dom7',[0,4,7,10]],['maj7',[0,4,7,11]],['add9',[0,4,7,14]],['min7',[0,3,7,10]],['dim',[0,3,6]]])test(`${id} chord formula and MIDI`,()=>{
  const c=buildChord(7,id);assert.deepEqual(c.intervals,intervals);assert.deepEqual(c.pcs,intervals.map(n=>mod(7+n)));assert.deepEqual(c.midis,intervals.map(n=>55+n));assert.equal(c.degrees.length,c.midis.length);
});
test('A/B note changes and enharmonic chord spelling',()=>{
  assert.deepEqual(buildChord(7,'major').noteNames,['G','B','D']);assert.deepEqual(buildChord(7,'minor').noteNames,['G','Bb','D']);
  assert.deepEqual(buildChord(7,'dom7').noteNames,['G','B','D','F']);assert.deepEqual(buildChord(0,'maj7').noteNames,['C','E','G','B']);
  assert.deepEqual(buildChord(1,'major',true).noteNames,['Db','F','Ab']);assert.deepEqual(buildChord(6,'maj7').noteNames,['F#','A#','C#','E#']);
  assert.throws(()=>buildChord(0,'bad'),RangeError);
});
for(const root of [0,7,5])test(`${SHARP_NAMES[root]} diatonic triads and sevenths are stacked from the scale`,()=>{
  const flat=root===5,scale=buildMajorScale(root,flat),chords=buildDiatonicChords(root,flat);
  chords.forEach((c,i)=>{
    const quality=[0,3,4].includes(i)?'major':i===6?'dim':'minor';assert.equal(c.quality,quality);
    assert.deepEqual(c.gaps,quality==='major'?[4,3]:quality==='minor'?[3,4]:[3,3]);
    assert.deepEqual(c.triad.pcs,[0,2,4].map(n=>scale[(i+n)%7].pc));assert.deepEqual(c.seventh.pcs,[0,2,4,6].map(n=>scale[(i+n)%7].pc));
    assert.deepEqual(c.seventh.midis.map(mod),c.seventh.pcs);assert.equal(c.seventh.degrees.length,4);assert.deepEqual(c.seventh.type.intervals,c.seventh.intervals);assert.ok(c.role.length);
  });
});
test('Royal Road and seventh filter',()=>{
  const g=buildDiatonicChords(7);assert.deepEqual([3,4,2,5].map(i=>g[i].symbol),['C','D','Bm','Em']);
  const c=buildDiatonicChords(0);assert.deepEqual([3,4,2,5].map(i=>c[i].seventh.symbol),['Fmaj7','G7','Em7','Am7']);assert.equal(c[6].seventh.symbol,'Bm7b5');
});
test('guitar tuning, index orientation, and validation',()=>{
  assert.deepEqual(STANDARD_TUNING,[40,45,50,55,59,64]);assert.equal(fretToMidi(0,1),41);assert.equal(fretToMidi(5,1),65);assert.throws(()=>fretToMidi(6,0));assert.throws(()=>fretToMidi(0,16));
});
for(let root=0;root<12;root++)test(`${SHARP_NAMES[root]} five blues boxes: every dot valid, all degrees present, frets visible`,()=>{
  const shapes=getMinorBluesPositions(root,'all');assert.equal(shapes.length,5);
  shapes.forEach((shape,i)=>{
    assert.equal(getMinorBluesPositions(root,i).index,i);
    assert.deepEqual([...new Set(shape.dots.map(d=>d.degree))].sort(),[...MINOR_BLUES_DEGREES].sort());
    assert.equal(new Set(shape.dots.map(d=>`${d.stringIndex}:${d.fret}`)).size,shape.dots.length);
    shape.dots.forEach(d=>{assert.ok(d.fret>=0&&d.fret<=15);assert.equal(d.midi,fretToMidi(d.stringIndex,d.fret));assert.ok(MINOR_BLUES_INTERVALS.includes(mod(d.midi-root)));assert.equal(d.degree,MINOR_BLUES_DEGREES[MINOR_BLUES_INTERVALS.indexOf(mod(d.midi-root))]);});
  });
});
test('F classic Box 1 exact string/fret pattern and five windows',()=>{
  const shapes=getMinorBluesPositions(5);assert.deepEqual(Array.from({length:6},(_,s)=>shapes[0].dots.filter(d=>d.stringIndex===s).map(d=>d.fret)),[[1,4],[1,2,3],[1,3],[1,3,4],[1,4],[1,4]]);
  assert.deepEqual(shapes.map(s=>[Math.min(...s.dots.map(d=>d.fret)),Math.max(...s.dots.map(d=>d.fret))]),[[1,4],[2,7],[4,9],[7,12],[9,13]]);
});
const base=[[1,null,1,2,1,null],[1,null,1,2,3,null],[5,null,3,5,4,null],[null,null,1,2,1,1],[null,null,1,2,3,3],[null,null,3,5,4,5]];
for(const [root,shift,name] of [[5,0,'F'],[10,5,'Bb'],[0,7,'C']])test(`${name} teacher voicings: exact frets, pitches, extensions, slash bass`,()=>{
  const voices=getBluesVoicings(root);assert.equal(voices.length,6);
  voices.forEach((v,i)=>{
    assert.deepEqual(v.frets,base[i].map(f=>f===null?null:f+shift));assert.deepEqual(v.midis,v.frets.flatMap((f,s)=>f===null?[]:[STANDARD_TUNING[s]+f]));assert.ok(v.frets.every(f=>f===null||(f>=0&&f<=15)));
    const actual=v.midis.map(m=>mod(m-root));assert.deepEqual(actual,[[0,10,4,7],[0,10,4,9],[4,0,7,10],[10,4,7,0],[10,4,9,2],[0,7,10,4]][i]);
    assert.equal(v.symbol,name+([1,4].includes(i)?'13':'7'));
  });
  assert.ok(voices[2].name.includes('/'));
});
test('F7 exact note set and F13 D/G color notes',()=>{
  const v=getBluesVoicings(5);assert.deepEqual([...v[0].noteNames].sort(),['F','A','C','Eb'].sort());assert.ok(v[1].noteNames.includes('D'));assert.ok(v[4].noteNames.includes('D'));assert.ok(v[4].noteNames.includes('G'));
});
test('all guitar chord voicings preserve tones in playable mid register',()=>{
  for(let root=0;root<12;root++)for(const id of Object.keys(CHORD_TYPES)){
    const chord=buildChord(root,id),v=getGuitarVoicing(chord);assert.equal(v.midis.length,4);
    assert.deepEqual(v.midis.map(mod).filter((p,i,a)=>a.indexOf(p)===i).sort((a,b)=>a-b),[...new Set(chord.pcs)].sort((a,b)=>a-b));
    assert.ok(v.midis.every(m=>m>=45&&m<=76));assert.deepEqual(v.midis,v.frets.flatMap((f,s)=>f===null?[]:[STANDARD_TUNING[s]+f]));
    const f=v.frets.filter(n=>n!==null);assert.ok(Math.max(...f)-Math.min(...f)<=5);
  }
});

const standardGrips = [
  [0,'major',[null,3,2,0,1,0]], [7,'major',[3,2,0,0,0,3]],
  [2,'major',[null,null,0,2,3,2]], [9,'major',[null,0,2,2,2,0]],
  [4,'major',[0,2,2,1,0,0]], [5,'major',[1,3,3,2,1,1]],
  [4,'minor',[0,2,2,0,0,0]], [9,'minor',[null,0,2,2,1,0]],
  [2,'minor',[null,null,0,2,3,1]], [5,'minor',[1,3,3,1,1,1]],
  [11,'minor',[null,2,4,4,3,2]],
  [4,'dom7',[0,2,0,1,0,0]], [9,'dom7',[null,0,2,0,2,0]],
  [2,'dom7',[null,null,0,2,1,2]], [7,'dom7',[3,2,0,0,0,1]],
  [0,'dom7',[null,3,2,3,1,3]], [5,'dom7',[1,null,1,2,1,null]],
  [11,'dom7',[null,2,1,2,0,2]],
  [0,'maj7',[null,3,2,0,0,0]], [5,'maj7',[null,null,3,2,1,0]],
  [7,'maj7',[3,2,0,0,0,2]], [2,'maj7',[null,null,0,2,2,2]],
  [9,'maj7',[null,0,2,1,2,0]],
  [4,'min7',[0,2,0,0,0,0]], [9,'min7',[null,0,2,0,1,0]],
  [2,'min7',[null,null,0,2,1,1]],
  [0,'add9',[null,3,2,0,3,0]], [7,'add9',[3,2,0,2,0,3]]
];
for(const [root,id,frets] of standardGrips)test(`${SHARP_NAMES[root]} ${id}: exact standard grip, root bass and all tones`,()=>{
  const chord=buildChord(root,id),v=getStandardChordVoicing(chord);
  assert.deepEqual(v.frets,frets);
  assert.equal(mod(v.midis[0]),root);assert.equal(v.midis[0],Math.min(...v.midis));
  assert.deepEqual([...new Set(v.midis.map(mod))].sort((a,b)=>a-b),[...chord.pcs].sort((a,b)=>a-b));
  assert.deepEqual(v.midis,frets.flatMap((f,s)=>f===null?[]:[fretToMidi(s,f)]));
});
test('standard F7 has low F and strictly higher Eb, A, C matching Blues Box 1',()=>{
  const v=getStandardChordVoicing(buildChord(5,'dom7'));
  assert.equal(v.frets[0],1);assert.deepEqual(v.midis,[41,51,57,60]);
  assert.deepEqual(v.frets,getBluesVoicings(5)[0].frets);
  assert.ok(v.midis.slice(1).every(m=>m>v.midis[0]));
});
test('all 84 standard voicings are playable root-bass grips with every tone',()=>{
  for(let root=0;root<12;root++)for(const id of Object.keys(CHORD_TYPES)){
    const chord=buildChord(root,id),v=getStandardChordVoicing(chord),fretted=v.frets.filter(f=>f>0);
    assert.equal(v.frets.length,6);assert.ok(v.midis.length>=4&&v.midis.length<=6);
    assert.ok(v.frets.every(f=>f===null||(Number.isInteger(f)&&f>=0&&f<=12)));
    assert.ok(Math.max(...fretted)-Math.min(...fretted)<=4);
    assert.deepEqual(v.midis,v.frets.flatMap((f,s)=>f===null?[]:[fretToMidi(s,f)]));
    assert.equal(v.midis[0],Math.min(...v.midis));assert.equal(mod(v.midis[0]),root);
    assert.ok(chord.pcs.every(pc=>v.midis.some(m=>mod(m)===pc)));
    assert.ok(v.midis.every(m=>chord.pcs.includes(mod(m))));
  }
});
test('beginner quick picks have the requested order and standard grips',()=>{
  assert.deepEqual(BEGINNER_CHORD_GROUPS.map(g=>g.label),['基础大三','温柔小三','布鲁斯属七','日摇 / 数摇']);
  assert.deepEqual(BEGINNER_CHORD_GROUPS.map(g=>g.chords.map(c=>c[2])),[
    ['C','G','D','A','E','F'],['Em','Am','Dm'],['E7','A7','D7','G7','C7','F7'],['Cmaj7','Fmaj7','Cadd9','Am7']
  ]);
  for(const group of BEGINNER_CHORD_GROUPS)for(const [root,id] of group.chords)
    assert.ok(standardGrips.some(([r,t])=>r===root&&t===id));
});
test('getChordVoicingOptions returns distinct playable voicings starting with standard grip',()=>{
  for(const [root,id] of [[0,'major'],[9,'minor'],[5,'dom7'],[0,'maj7'],[7,'add9']]){
    const chord=buildChord(root,id), options=getChordVoicingOptions(chord);
    assert.ok(options.length>=2&&options.length<=4);
    assert.deepEqual(options[0].frets,getStandardChordVoicing(chord).frets);
    const keys=new Set(options.map(o=>o.frets.join(',')));
    assert.equal(keys.size,options.length);
    for(const opt of options){
      assert.ok(chord.pcs.every(pc=>opt.midis.some(m=>mod(m)===pc)));
      assert.ok(opt.midis.every(m=>chord.pcs.includes(mod(m))));
    }
  }
});
