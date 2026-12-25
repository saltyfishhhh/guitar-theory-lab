export const SHARP_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const FLAT_NAMES = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
export const FLAT_KEYS = new Set(['F','Bb','Eb','Ab','Db','Gb']);
export const mod = n => ((n % 12) + 12) % 12;
export const getNoteName = (pc, preferFlat = false) => (preferFlat ? FLAT_NAMES : SHARP_NAMES)[mod(pc)];
export const MAJOR_STEPS = [2,2,1,2,2,2,1];
export const MAJOR_OFFSETS = [0,2,4,5,7,9,11];
export function buildMajorScale(rootPc, preferFlat = false) {
  const letters = 'CDEFGAB', natural = [0,2,4,5,7,9,11];
  const start = letters.indexOf(getNoteName(rootPc,preferFlat)[0]);
  return MAJOR_OFFSETS.map((offset,i) => {
    const pc = mod(rootPc+offset), letter = (start+i)%7;
    let accidental = mod(pc-natural[letter]);
    if (accidental > 6) accidental -= 12;
    return {degree:i+1, pc, name:letters[letter]+(accidental<0?'b'.repeat(-accidental):'#'.repeat(accidental)), offset, stepFromPrev:i ? MAJOR_STEPS[i-1] : 1};
  });
}
export const CHORD_TYPES = Object.fromEntries([
  ['major','','大三和弦 (Major)',['1','3','5'],[0,4,7],'阳光、稳定、开朗'],
  ['minor','m','小三和弦 (Minor)',['1','b3','5'],[0,3,7],'忧郁、温柔、克制'],
  ['dom7','7','属七和弦 (Dom7)',['1','3','5','b7'],[0,4,7,10],'微醺、骚气、布鲁斯灵魂'],
  ['maj7','maj7','大七和弦 (Maj7)',['1','3','5','7'],[0,4,7,11],'清澈、梦幻、日摇/数摇必备'],
  ['add9','add9','加九和弦 (add9)',['1','3','5','9'],[0,4,7,14],'空灵、闪烁、toe 清音招牌'],
  ['min7','m7','小七和弦 (m7)',['1','b3','5','b7'],[0,3,7,10],'松弛、温柔忧伤、日摇/Lo-Fi'],
  ['dim','dim','减三和弦 (dim)',['1','b3','b5'],[0,3,6],'紧张、不稳定（7级顺阶）']
].map(([id,suffix,label,degrees,intervals,mood]) => [id,{id,suffix,label,degrees,intervals,mood}]));
export function buildChord(rootPc,typeId,preferFlat=false,baseOctave=3) {
  const type = CHORD_TYPES[typeId];
  if (!type) throw new RangeError(`Unknown chord: ${typeId}`);
  const rootName=getNoteName(rootPc,preferFlat), pcs=type.intervals.map(n=>mod(rootPc+n));
  const scale=buildMajorScale(rootPc,preferFlat);
  const noteNames=type.degrees.map(degree=>{
    const index=(Number(degree.replace('b',''))-1)%7;
    const original=scale[index];
    if (!degree.startsWith('b')) return original.name;
    const letter=original.name[0], natural=SHARP_NAMES.indexOf(letter), delta=mod(original.pc-1-natural);
    return letter+(delta>6?'b'.repeat(12-delta):'#'.repeat(delta));
  });
  return {symbol:rootName+type.suffix,rootName,type,pcs,noteNames,midis:type.intervals.map(n=>12*(baseOctave+1)+mod(rootPc)+n),intervals:[...type.intervals],degrees:[...type.degrees]};
}
export const STANDARD_TUNING = [40,45,50,55,59,64]; // Index 0 = string 6 (low E); index 5 = string 1.
export function fretToMidi(stringIndex,fret) {
  if (!Number.isInteger(stringIndex)||stringIndex<0||stringIndex>5||!Number.isInteger(fret)||fret<0||fret>15) throw new RangeError('Invalid string or fret');
  return STANDARD_TUNING[stringIndex]+fret;
}
export const EMOTIONAL_ROLES=['回家 / 句号','蓄势铺垫','温柔过渡','推开窗 / 悬浮','悬念拉满','遗憾副家','极度紧张'];
export function buildDiatonicChords(rootPc,preferFlat=false) {
  const scale=buildMajorScale(rootPc,preferFlat);
  return scale.map((root,i)=>{
    const triadPcs=[0,2,4].map(n=>scale[(i+n)%7].pc), seventhPcs=[...triadPcs,scale[(i+6)%7].pc];
    const gaps=[mod(triadPcs[1]-triadPcs[0]),mod(triadPcs[2]-triadPcs[1])];
    const quality=gaps[0]===4?'major':gaps[1]===4?'minor':'dim';
    const triad=buildChord(root.pc,quality,preferFlat);
    const intervals=seventhPcs.map(pc=>mod(pc-root.pc));
    const suffix=quality==='dim'?'m7b5':intervals[3]===11?'maj7':quality==='minor'?'m7':'7';
    const type=quality==='dim'?{id:'halfDim7',suffix:'m7b5',degrees:['1','b3','b5','b7'],intervals}:CHORD_TYPES[suffix==='maj7'?'maj7':suffix==='m7'?'min7':'dom7'];
    const seventh={...triad,type,degrees:[...type.degrees],symbol:root.name+suffix,pcs:seventhPcs,intervals,midis:intervals.map(n=>48+root.pc+n),noteNames:[0,2,4,6].map(n=>scale[(i+n)%7].name)};
    triad.symbol=root.name+CHORD_TYPES[quality].suffix;
    triad.noteNames=[0,2,4].map(n=>scale[(i+n)%7].name);
    return {degree:i+1,rootPc:root.pc,symbol:triad.symbol,quality,gaps,role:EMOTIONAL_ROLES[i],triad,seventh};
  });
}
export function getGuitarVoicing(chord) {
  // Preserve every chord tone; search four upper strings for a compact playable grip.
  let best=null;
  function search(frets,midis,index) {
    if(index===6){
      if(!chord.pcs.every(pc=>midis.some(m=>mod(m)===pc))) return;
      const used=frets.filter(f=>f!==null), span=Math.max(...used)-Math.min(...used);
      const score=span*12+Math.max(...used);
      if(span<=5&&(!best||score<best.score)) best={frets,midis,score};
      return;
    }
    for(let f=0;f<=12;f++) {
      const m=STANDARD_TUNING[index]+f;
      if(m>=45&&m<=76&&chord.pcs.includes(mod(m))) search([...frets,f],[...midis,m],index+1);
    }
  }
  search([null,null],[],2);
  return best||{frets:[null,null,null,null,null,null],midis:chord.midis};
}
export const BEGINNER_CHORD_GROUPS = [
  {label:'基础大三',chords:[[0,'major','C'],[7,'major','G'],[2,'major','D'],[9,'major','A'],[4,'major','E'],[5,'major','F']]},
  {label:'温柔小三',chords:[[4,'minor','Em'],[9,'minor','Am'],[2,'minor','Dm']]},
  {label:'布鲁斯属七',chords:[[4,'dom7','E7'],[9,'dom7','A7'],[2,'dom7','D7'],[7,'dom7','G7'],[0,'dom7','C7'],[5,'dom7','F7']]},
  {label:'日摇 / 数摇',chords:[[0,'maj7','Cmaj7'],[5,'maj7','Fmaj7'],[0,'add9','Cadd9'],[9,'min7','Am7']]}
];
const STANDARD_CHORD_FRETS = {
  '0:major':[null,3,2,0,1,0], '7:major':[3,2,0,0,0,3],
  '2:major':[null,null,0,2,3,2], '9:major':[null,0,2,2,2,0],
  '4:major':[0,2,2,1,0,0], '5:major':[1,3,3,2,1,1],
  '4:minor':[0,2,2,0,0,0], '9:minor':[null,0,2,2,1,0],
  '2:minor':[null,null,0,2,3,1], '5:minor':[1,3,3,1,1,1],
  '11:minor':[null,2,4,4,3,2],
  '4:dom7':[0,2,0,1,0,0], '9:dom7':[null,0,2,0,2,0],
  '2:dom7':[null,null,0,2,1,2], '7:dom7':[3,2,0,0,0,1],
  '0:dom7':[null,3,2,3,1,3], '5:dom7':[1,null,1,2,1,null],
  '11:dom7':[null,2,1,2,0,2],
  '0:maj7':[null,3,2,0,0,0], '5:maj7':[null,null,3,2,1,0],
  '7:maj7':[3,2,0,0,0,2], '2:maj7':[null,null,0,2,2,2],
  '9:maj7':[null,0,2,1,2,0],
  '4:min7':[0,2,0,0,0,0], '9:min7':[null,0,2,0,1,0],
  '2:min7':[null,null,0,2,1,1],
  '0:add9':[null,3,2,0,3,0], '7:add9':[3,2,0,2,0,3]
};
export function getStandardChordVoicing(chord) {
  const standard=STANDARD_CHORD_FRETS[`${chord.pcs[0]}:${chord.type.id}`];
  if(standard){
    const frets=[...standard],midis=frets.flatMap((f,s)=>f===null?[]:[fretToMidi(s,f)]);
    if(mod(midis[0])===chord.pcs[0]&&midis[0]===Math.min(...midis)&&
      chord.pcs.every(pc=>midis.some(m=>mod(m)===pc))&&midis.every(m=>chord.pcs.includes(mod(m)))) return {frets,midis};
  }
  let best=null;
  function search(frets,midis,index,low=13,high=0) {
    if(midis.length+6-index<4)return;
    if(index===6){
      if(!chord.pcs.every(pc=>midis.some(m=>mod(m)===pc)))return;
      // A root bass always wins; then favor low positions and compact grips.
      const score=(mod(midis[0])===chord.pcs[0]?0:10000)+high*10+Math.max(0,high-low)*5+6-midis.length;
      if(!best||score<best.score)best={frets,midis,score};
      return;
    }
    search([...frets,null],midis,index+1,low,high);
    for(let f=0;f<=12;f++){
      const m=fretToMidi(index,f),nextLow=f?Math.min(low,f):low,nextHigh=Math.max(high,f);
      if(nextHigh-nextLow>4||!chord.pcs.includes(mod(m))||(midis.length&&m<=midis[midis.length-1]))continue;
      search([...frets,f],[...midis,m],index+1,nextLow,nextHigh);
    }
  }
  search([],[],0);
  return best||getGuitarVoicing(chord);
}
export const MINOR_BLUES_INTERVALS=[0,3,5,6,7,10];
export const MINOR_BLUES_DEGREES=['1','b3','4','b5','5','b7'];
export function getMinorBluesPositions(rootPc,shapeIndexOrAll='all') {
  const r=mod(rootPc-4), windows=[[0,3],[1,6],[3,8],[6,11],[8,12]];
  const shapes=windows.map(([a,b],i)=>{
    const dots=[];
    for(let stringIndex=0;stringIndex<6;stringIndex++) for(let raw=r+a;raw<=r+b;raw++) {
      const fret=raw>15?raw-12:raw;
      const midi=fretToMidi(stringIndex,fret), interval=mod(midi-rootPc), degree=MINOR_BLUES_DEGREES[MINOR_BLUES_INTERVALS.indexOf(interval)];
      if(degree) dots.push({stringIndex,fret,midi,degree,role:degree==='1'?'root':degree==='b5'?'blue':'scale',shape:i});
    }
    return {index:i,name:`把位 ${i+1}`,dots};
  });
  if(shapeIndexOrAll==='all') return shapes;
  if(!shapes[shapeIndexOrAll]) throw new RangeError('Invalid shape');
  return shapes[shapeIndexOrAll];
}
const BLUES_BASE=[
  ['标准低音','1-b7-3-5',[1,null,1,2,1,null],'最稳的 4 弦布鲁斯底盘（跳过浑浊 5 弦）'],
  ['丝滑加色','1-b7-3-13',[1,null,1,2,3,null],'只把 2 弦往右挪 2 品（C→D），瞬间变老爵士味'],
  ['中音转位','3-1-5-b7',[5,null,3,5,4,null],'还是属七四个音，三音做低音往上爬'],
  ['高音清脆','b7-3-5-1',[null,null,1,2,1,1],'把低音搬到 1 弦高八度，声音清亮'],
  ['高音色彩','b7-3-13-9',[null,null,1,2,3,3],'无根音爵士布鲁斯色彩：叠 9 音与 13 音'],
  ['高把位爬升','1-5-b7-3',[null,null,3,5,4,5],'最高音拉到 1 弦的三音，线条上扬']
];
export function getBluesVoicings(rootPc=5) {
  const offset=mod(rootPc-5), shift=offset>10?offset-12:offset, rootName=getNoteName(rootPc,true);
  return BLUES_BASE.map(([name,tag,base,desc],i)=>{
    const frets=base.map(f=>f===null?null:f+shift),midis=frets.flatMap((f,s)=>f===null?[]:[fretToMidi(s,f)]);
    const symbol=rootName+([1,4].includes(i)?'13':'7');
    return {id:i+1,name:`${symbol}${i===2?'/'+getNoteName(rootPc+4,true):''} ${name}`,symbol,tag,frets,midis,noteNames:midis.map(m=>getNoteName(m,true)),desc};
  });
}
export function getChordVoicingOptions(chord,limit=4) {
  const seen=new Set(), results=[];
  const add=(voicing,label)=>{
    const key=voicing.frets.map(f=>f===null?'x':f).join('-');
    if(seen.has(key)||!voicing.midis.length)return;
    seen.add(key);
    const fretted=voicing.frets.filter(f=>f!==null&&f>0);
    const minF=fretted.length?Math.min(...fretted):0;
    results.push({frets:[...voicing.frets],midis:[...voicing.midis],minFret:minF,label});
  };
  add(getStandardChordVoicing(chord),'标准把位');
  const windows=[[1,5],[3,8],[5,10],[7,12]];
  for(const [wMin,wMax] of windows) {
    let best=null;
    function search(frets,midis,index,low=15,high=0) {
      if(midis.length+6-index<4)return;
      if(index===6){
        if(!chord.pcs.every(pc=>midis.some(m=>mod(m)===pc)))return;
        if(mod(midis[0])!==chord.pcs[0])return;
        const fretted=frets.filter(f=>f!==null&&f>0);
        if(!fretted.length||Math.min(...fretted)<wMin)return;
        const span=Math.max(...fretted)-Math.min(...fretted);
        if(span>4)return;
        const score=span*10+Math.min(...fretted)*2+(6-midis.length)*4;
        if(!best||score<best.score)best={frets,midis,score};
        return;
      }
      search([...frets,null],midis,index+1,low,high);
      for(let f=wMin;f<=wMax;f++){
        const m=fretToMidi(index,f),nextLow=Math.min(low,f),nextHigh=Math.max(high,f);
        if(nextHigh-nextLow>4||!chord.pcs.includes(mod(m))||(midis.length&&m<=midis[midis.length-1]))continue;
        search([...frets,f],[...midis,m],index+1,nextLow,nextHigh);
      }
    }
    search([],[],0);
    if(best){
      const minF=Math.min(...best.frets.filter(f=>f!==null&&f>0));
      if(!results.some(r=>Math.abs(r.minFret-minF)<=1))add(best,`${minF} 品把位`);
    }
    if(results.length>=limit)break;
  }
  if(results.length<limit){
    const upper=getGuitarVoicing(chord);
    if(upper.midis.length)add(upper,'高音 4 弦');
  }
  return results.slice(0,limit);
}
