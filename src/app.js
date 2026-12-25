import {SHARP_NAMES,FLAT_NAMES,FLAT_KEYS,MAJOR_STEPS,CHORD_TYPES,mod,getNoteName,buildMajorScale,buildChord,buildDiatonicChords,STANDARD_TUNING,fretToMidi,getGuitarVoicing,getStandardChordVoicing,getChordVoicingOptions,BEGINNER_CHORD_GROUPS,getMinorBluesPositions,getBluesVoicings} from './theory.js';
import {GuitarAudio} from './audio.js';
import {Fretboard} from './fretboard.js';
import {renderPhrasing} from './phrasing.js?v=20261225';
import {renderCourse} from './fretboard-course.js';
import {renderNoGuitarLab} from './no-guitar-lab.js';
import {renderSongLab} from './song-lab.js?v=20261225b';
import {renderTunerMetronome} from './tuner-metronome.js?v=20261224c';
const $=id=>document.getElementById(id), audio=new GuitarAudio();
const flat=pc=>FLAT_KEYS.has(FLAT_NAMES[pc]);
const state={activeTab:0,chord:null,chordOptions:[],chordVoicingIdx:0,progression:[],free:[0,3,4,5],edit:0,voicingRoot:5,voicingIndex:0,playing:null,epoch:0};
const boards={};
let phrasing,course,noGuitar,songLab,tunerMetro;
async function ready(){const epoch=state.epoch;try{await audio.init();$('message').textContent='';return epoch===state.epoch;}catch(error){$('message').textContent=error.message;return false;}}
for(const id of ['scale','chord','progression','blues','voicing']) boards[id]=new Fretboard($(id+'-board'),async midi=>{if(await ready())audio.playNote(midi);});
function stop(){state.epoch++;audio.stop();phrasing?.stop();course?.stop();noGuitar?.stop();songLab?.stop();tunerMetro?.stop();state.playing=null;$('play-progression').textContent='▶ 开始循环';$('play-practice').textContent='▶ 开始练习';$('progression-status').textContent='READY TO PLAY';document.querySelectorAll('.active').forEach(el=>el.classList.remove('active'));}
$('stop-all').onclick=stop;
function applyTheme(theme){
  const light=theme==='light';document.documentElement.dataset.theme=light?'light':'dark';
  $('theme-toggle').textContent=light?'☾ 深色 Pro':'☀ 浅色 Apple';
  $('theme-toggle').setAttribute('aria-pressed',String(light));
  $('theme-toggle').title=light?'切换至深色 Pro':'切换至浅色 Apple';
  document.querySelector('meta[name="theme-color"]').setAttribute('content',light?'#F5F5F7':'#0B0B0E');
}
applyTheme(document.documentElement.dataset.theme);
$('theme-toggle').onclick=()=>{
  const theme=document.documentElement.dataset.theme==='light'?'dark':'light';applyTheme(theme);
  try{localStorage.setItem('guitar-theory-theme',theme);}catch{/* Theme still works when storage is unavailable. */}
};

$('tone').onchange=()=>{audio.tone=$('tone').value;};$('volume').oninput=()=>audio.setVolume(Number($('volume').value));
document.querySelectorAll('.key-select').forEach(select=>{FLAT_NAMES.forEach((name,i)=>select.add(new Option(name.includes('b')?`${name} / ${SHARP_NAMES[i]}`:name,i)));select.value=select.dataset.default;});
const tabs=[...document.querySelectorAll('nav button')];
function selectTab(index){stop();state.activeTab=index;tabs.forEach((button,i)=>{button.setAttribute('role','tab');button.setAttribute('aria-selected',String(i===index));button.setAttribute('aria-controls',`panel-${i}`);button.tabIndex=i===index?0:-1;$(`panel-${i}`).hidden=i!==index;});}
document.querySelector('nav').setAttribute('role','tablist');document.querySelector('nav').setAttribute('aria-label','乐理模块');
tabs.forEach((button,i)=>{button.onclick=()=>selectTab(i);button.onkeydown=e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();selectTab(next);tabs[next].focus();}};});
function allDots(pcs,labels,rootPc){const dots=[];STANDARD_TUNING.forEach((open,stringIndex)=>{for(let fret=0;fret<=15;fret++){const pc=mod(open+fret),index=pcs.indexOf(pc);if(index>=0)dots.push({stringIndex,fret,label:labels[index],role:pc===rootPc?'root':'scale'});}});return dots;}
function renderScale(){const root=Number($('scale-key').value),scale=buildMajorScale(root,flat(root));$('chromatic').replaceChildren();for(let i=0;i<12;i++){const pc=mod(root+i),degree=scale.find(n=>n.pc===pc),button=document.createElement('button');button.className=(degree?'in-scale ':'')+(i===0?'is-root':'');button.innerHTML=`<strong>${getNoteName(pc,flat(root))}</strong><small>${degree?`${degree.degree} 级`:'半音'} · ${pc}</small>`;button.onclick=async()=>{if(await ready()){const midi=(root>=7?48:60)+root+i;audio.playNote(midi);boards.scale.flash(midi);}};$('chromatic').append(button);}
  renderCircle(root,scale);
  $('major-formula').innerHTML=scale.map((n,i)=>`<span>${n.name}<b class="${MAJOR_STEPS[i]===1?'half':''}">+${MAJOR_STEPS[i]}</b></span>`).join('')+`<span>${scale[0].name} ↑</span>`;
  $('scale-title').textContent=`${scale[0].name} 大调 · ${scale.map(n=>n.name).join(' – ')}`;
  boards.scale.render({dots:allDots(scale.map(n=>n.pc),scale.map(n=>$('scale-label').value==='name'?n.name:n.degree),root),interactiveEmpty:true});
}
function renderCircle(root,scale){
  const point=pc=>{const angle=mod(pc-root)*Math.PI/6-Math.PI/2;return {x:120+93*Math.cos(angle),y:120+93*Math.sin(angle)};};
  $('chromatic-circle').innerHTML=`<svg viewBox="0 0 240 240" role="group" aria-label="十二音环，顺时针每格一个半音"><circle cx="120" cy="120" r="93" class="circle-track"/>${scale.map((n,i)=>{const a=point(n.pc),b=point(scale[(i+1)%7].pc);return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="circle-jump ${MAJOR_STEPS[i]===1?'half':''}"/>`;}).join('')}<text x="120" y="116" class="circle-caption">12 TONES</text><text x="120" y="134" class="circle-subtitle">顺时针 +1 / % 12</text>${Array.from({length:12},(_,i)=>{const pc=mod(root+i),p=point(pc),active=scale.some(n=>n.pc===pc);return `<g role="button" tabindex="0" data-pc="${pc}" aria-label="试听 ${getNoteName(pc,flat(root))}" class="circle-note ${active?'in-scale':''} ${i===0?'is-root':''}"><circle cx="${p.x}" cy="${p.y}" r="15"/><text x="${p.x}" y="${p.y+4}">${getNoteName(pc,flat(root))}</text></g>`;}).join('')}</svg>`;
  $('chromatic-circle').querySelectorAll('[data-pc]').forEach(node=>{const play=async()=>{if(await ready()){const midi=60+Number(node.dataset.pc);audio.playNote(midi);boards.scale.flash(midi);}};node.onclick=play;node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play();}};});
}
function flashChord(board,midis,mode='strum',startTime=audio.context.currentTime){
  const spacing=mode==='arpeggio'?.16:.022;
  midis.forEach((m,i)=>{
    if(i===0&&startTime<=audio.context.currentTime+.005)board.flash(m);
    else audio.at(startTime+i*spacing,()=>board.flash(m));
  });
}
async function melody(midis,board,spacing=.28){if(!await ready())return;stop();const start=audio.context.currentTime+.04;midis.forEach((m,i)=>{audio.playNote(m,{time:start+i*spacing,duration:1});audio.at(start+i*spacing,()=>board.flash(m));});}
$('scale-key').onchange=()=>{stop();renderScale();};$('scale-label').onchange=renderScale;
$('play-scale').onclick=()=>{const root=Number($('scale-key').value);melody([...buildMajorScale(root,flat(root)).map(n=>48+root+n.offset),60+root],boards.scale);};
Object.values(CHORD_TYPES).forEach(type=>$('chord-type').add(new Option(type.label,type.id)));
function voicingDots(voicing,rootPc,preferFlat=true,chord=null){
  return voicing.frets.flatMap((f,stringIndex)=>{
    if(f===null)return [];
    const midi=fretToMidi(stringIndex,f),pc=mod(midi);
    const label=chord?.noteNames[chord.pcs.indexOf(pc)]??getNoteName(midi,preferFlat);
    return [{stringIndex,fret:f,label,role:pc===rootPc?'root':'chord'}];
  });
}
function showChord(chord,board=boards.chord,customFrets){const voicing=customFrets?{frets:customFrets,midis:customFrets.flatMap((f,s)=>f===null?[]:[fretToMidi(s,f)])}:getStandardChordVoicing(chord);board.render({dots:voicingDots(voicing,chord.pcs[0],flat(chord.pcs[0]),chord),frets:voicing.frets});return voicing;}
function updateVoicingButton(){
  const btn=$('cycle-voicing'), options=state.chordOptions;
  if(!btn)return;
  if(options.length<=1){btn.disabled=true;btn.textContent='标准把位';return;}
  btn.disabled=false;
  const cur=options[state.chordVoicingIdx]||options[0];
  btn.textContent=`换把位 · ${cur.label} (${state.chordVoicingIdx+1}/${options.length})`;
}
function renderChord(customFrets,keepIndex=false){const root=Number($('chord-root').value),chord=state.chord=buildChord(root,$('chord-type').value,flat(root));
  state.chordOptions=getChordVoicingOptions(chord);
  if(!keepIndex)state.chordVoicingIdx=0;
  const comparisons={major:'原点：根音 + 大三度 + 纯五度。',minor:'相对大三和弦：3 降半音成为 b3，明亮变温柔。',dom7:'相对大三和弦：加入 b7。注意：它比大七度低半音。',maj7:'相对大三和弦：加入 7，与根音差半音，制造梦幻的张力。',add9:'相对大三和弦：加入高八度的 2（9），保留三度的明亮。',min7:'相对大三和弦：3 降为 b3，再加入 b7。',dim:'相对大三和弦：3、5 各降半音，声音更紧张。'};
  const major=buildChord(root,'major',flat(root));
  $('chord-info').innerHTML=`<span class="eyebrow">CHORD ANATOMY</span><div class="big-chord">${chord.symbol}</div><h3>${chord.type.label}</h3><p class="formula">级数 ${chord.degrees.join(' – ')}<br>半音 [${chord.intervals.join(', ')}]<br>音符 ${chord.noteNames.join(' · ')}</p><span class="mood">${chord.type.mood}</span><div class="comparison">${comparisons[chord.type.id]}<br><br>${major.symbol}：${major.noteNames.join(' · ')}<br>当前：${chord.noteNames.map((name,i)=>major.pcs.includes(chord.pcs[i])?name:`<mark>${name}</mark>`).join(' · ')}</div>`;
  const activeFrets=customFrets??state.chordOptions[state.chordVoicingIdx]?.frets;
  state.chordVoicing=showChord(chord,boards.chord,activeFrets);
  updateVoicingButton();
  const voicing=state.chordVoicing,bass=Math.min(...voicing.midis),bassIndex=chord.pcs.indexOf(mod(bass));
  const order=voicing.frets.flatMap((f,s)=>{
    if(f===null)return [];
    const i=chord.pcs.indexOf(mod(fretToMidi(s,f)));
    return [`${6-s}弦 ${chord.noteNames[i]} (${chord.degrees[i]})`];
  });
  $('chord-voicing-order').textContent=`从粗弦到细弦（${mod(bass)===root?'最低音是根音 1':`转位按法（最低音是 ${chord.noteNames[bassIndex]}，根音在高音弦）`}）：${order.join(' · ')}`;
  $('beginner-chords').querySelectorAll('button').forEach(button=>{
    const selected=Number(button.dataset.root)===root&&button.dataset.type===chord.type.id;
    button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
}
$('cycle-voicing').onclick=()=>{
  if(state.chordOptions.length<=1)return;
  stop();
  state.chordVoicingIdx=(state.chordVoicingIdx+1)%state.chordOptions.length;
  renderChord(null,true);
  return playCurrent('strum');
};
for(const group of BEGINNER_CHORD_GROUPS){
  const row=document.createElement('div'),label=document.createElement('span');
  row.className='beginner-chord-group';row.setAttribute('role','group');row.setAttribute('aria-label',group.label);
  label.textContent=group.label;row.append(label);
  for(const [root,type,name] of group.chords){
    const button=document.createElement('button');button.textContent=name;
    button.dataset.root=root;button.dataset.type=type;button.setAttribute('aria-pressed','false');
    button.onclick=()=>{stop();$('chord-root').value=String(root);$('chord-type').value=type;renderChord();return playCurrent('strum');};
    row.append(button);
  }
  $('beginner-chords').append(row);
}
for(const id of ['chord-root','chord-type'])$(id).onchange=()=>{stop();renderChord();};
async function playCurrent(mode){if(await ready()){stop();audio.playChord(state.chordVoicing.midis,{mode});const start=audio.context.currentTime;state.chordVoicing.midis.forEach((m,i)=>audio.at(start+i*(mode==='arpeggio'?.16:.022),()=>boards.chord.flash(m)));}}
$('strum-chord').onclick=()=>playCurrent('strum');$('arp-chord').onclick=()=>playCurrent('arpeggio');$('notes-chord').onclick=()=>{
  const rendered=[...state.chordVoicing.midis].sort((a,b)=>a-b),rootMidi=rendered.find(m=>mod(m)===state.chord.pcs[0]);
  const midis=state.chord.pcs.map(pc=>rendered.find(m=>mod(m)===pc&&m>=rootMidi)??rendered.find(m=>mod(m)===pc));
  return melody(midis,boards.chord,.5);
};
for(const [id,type,frets] of [['demo-c','major',[null,3,2,0,1,0]],['demo-cmaj7','maj7',[null,3,2,0,0,0]]])$(id).onclick=async()=>{stop();$('chord-root').value='0';$('chord-type').value=type;renderChord(frets);document.querySelectorAll('.experiment button').forEach(b=>b.classList.toggle('selected',b.id===id));await playCurrent('strum');};
function quickKeys(container,keys,select,callback){keys.forEach(pc=>{const b=document.createElement('button');b.textContent=FLAT_NAMES[pc];b.onclick=()=>{stop();$(select).value=String(pc);callback();};$(container).append(b);});}
quickKeys('quick-keys',[0,7,5,2],'progression-key',renderProgression);
function getProgression(){const root=Number($('progression-key').value),diatonic=buildDiatonicChords(root,flat(root)),preset=$('preset').value;
  if(preset==='blues')return [0,0,0,0,3,3,0,0,4,3,0,4].map(i=>({...buildChord(diatonic[i].rootPc,'dom7',flat(root)),degree:i+1}));
  if(preset==='math')return [[3,'maj7'],[4,'add9'],[5,'min7'],[3,'maj7']].map(([i,t])=>({...buildChord(diatonic[i].rootPc,t,flat(root)),degree:i+1}));
  return (preset==='free'?state.free:[3,4,2,5]).map(i=>({...($('seventh').checked?diatonic[i].seventh:diatonic[i].triad),degree:i+1}));
}
function renderProgression(){const root=Number($('progression-key').value),diatonic=buildDiatonicChords(root,flat(root));$('diatonic').replaceChildren();diatonic.forEach((c,i)=>{const b=document.createElement('button');b.innerHTML=`<span class="degree-number">${c.degree}</span><strong>${c.symbol}</strong><small>${{major:'大三和弦',minor:'小三和弦',dim:'减三和弦'}[c.quality]}</small><span class="proof">${c.gaps.join(' + ')}</span><small>${c.role}</small>`;b.onclick=async()=>{stop();if($('preset').value==='free'){state.free[state.edit]=i;state.edit=(state.edit+1)%4;renderProgression();}const v=showChord(c.triad,boards.progression);if(await ready()){audio.playChord(v.midis);flashChord(boards.progression,v.midis);}};$('diatonic').append(b);});
  state.progression=getProgression();$('sequence').replaceChildren();state.progression.forEach((c,i)=>{const b=document.createElement('button');b.innerHTML=`<small>${i+1}${$('preset').value==='blues'?' 小节':''} · ${c.degree} 级</small><strong>${c.symbol}</strong>`;b.classList.toggle('selected',$('preset').value==='free'&&i===state.edit);b.onclick=async()=>{stop();state.edit=i;if($('preset').value==='free')renderProgression();const v=showChord(c,boards.progression);if(await ready()){audio.playChord(v.midis);flashChord(boards.progression,v.midis);}};$('sequence').append(b);});
  $('builder-hint').textContent=$('preset').value==='free'?`点下面第几格，再点上方级数替换；当前编辑第 ${state.edit+1} 格，选完自动前进。`:'每格 4 拍；点格子可以单独试听。布鲁斯 12 格 = 12 小节。';
  $('seventh').disabled=['blues','math'].includes($('preset').value);showChord(state.progression[0],boards.progression);
}
for(const id of ['progression-key','preset','seventh','pattern'])$(id).onchange=()=>{stop();if(id==='preset')$('pattern').value=$('preset').value==='math'?'arpeggio':$('preset').value==='blues'?'swing':'strum';renderProgression();};
$('prog-bpm').oninput=()=>{$('prog-bpm-value').textContent=$('prog-bpm').value+' BPM';};
$('play-progression').onclick=async()=>{
  if(state.playing==='progression'){stop();return;}if(!await ready())return;stop();state.playing='progression';$('play-progression').textContent='■ 停止循环';
  const chords=state.progression.map(chord=>({chord,voicing:getStandardChordVoicing(chord)}));
  audio.loop(()=>Number($('prog-bpm').value),(beat,time)=>{const index=Math.floor(beat/4)%chords.length,within=beat%4,{chord,voicing}=chords[index],length=60/Number($('prog-bpm').value),pattern=$('pattern').value;
    const midi=voicing.midis[within%voicing.midis.length], bassMidi=36+chord.pcs[0];
    if(pattern==='arpeggio'){
      if(within===0)audio.playBassNote(bassMidi,{time,duration:length*2.5,velocity:.28});
      audio.playNote(midi,{time,tone:$('preset').value==='math'?'clean':audio.tone});
    }else if(pattern==='swing'){
      audio.playBassNote(within===2?bassMidi+7:bassMidi,{time,duration:length*.85,velocity:.32});
      audio.playHat(within===1||within===3,time);
      audio.playHat(false,time+length*2/3);
      audio.playChord(voicing.midis,{time,duration:length*.9});
      audio.playNote(voicing.midis[0],{time:time+length*2/3,duration:length*.4});
    }else if(within===0||within===2){
      audio.playBassNote(bassMidi,{time,duration:length*1.6,velocity:.28});
      audio.playChord(voicing.midis,{time,duration:length*1.8});
    }
    audio.at(time,()=>{
      if(within===0){showChord(chord,boards.progression);[...$('sequence').children].forEach((b,i)=>b.classList.toggle('active',i===index));}
      $('progression-status').textContent=`${chord.symbol} · ${within+1} / 4`;
      // Render the current chord before flashing its notes, especially on beat 1.
      if(pattern==='arpeggio')boards.progression.flash(midi);
      else if(pattern==='swing'){
        flashChord(boards.progression,voicing.midis,'strum',time);
        audio.at(time+length*2/3,()=>boards.progression.flash(voicing.midis[0]));
      }else if(within===0||within===2)flashChord(boards.progression,voicing.midis,'strum',time);
    });
  });
};
function renderBlues(){const root=Number($('blues-key').value),selection=$('shape').value,shapes=getMinorBluesPositions(root,selection==='all'?'all':Number(selection));const dots=(Array.isArray(shapes)?shapes.flatMap(s=>s.dots):shapes.dots);const unique=[...new Map(dots.map(d=>[`${d.stringIndex}:${d.fret}`,d])).values()];boards.blues.render({dots:unique.map(d=>({...d,label:$('blues-label').value==='name'?getNoteName(d.midi,flat(root)):d.degree}))});}
quickKeys('blues-quick',[5,9,7,4],'blues-key',renderBlues);
for(const id of ['blues-key','shape','blues-label'])$(id).onchange=renderBlues;
$('play-blues-scale').onclick=()=>{const midis=[...new Set(boards.blues.dots.map(d=>d.midi))].sort((a,b)=>a-b);melody(midis,boards.blues,.22);};
function showVoicing(voicing,root,index){boards.voicing.render({dots:voicingDots(voicing,root,true),frets:voicing.frets});[...$('voicings').children].forEach((b,i)=>b.classList.toggle('selected',i===index));}
function renderVoicings(){const voicings=getBluesVoicings(state.voicingRoot);$('voicings').replaceChildren();voicings.forEach((v,i)=>{const b=document.createElement('button');b.innerHTML=`<strong>${v.id.toString().padStart(2,'0')} / ${v.name}</strong><code>${v.frets.map(f=>f===null?'x':f).join('-')}</code><small>${v.tag} · ${v.noteNames.join(' · ')}</small><small>${v.desc}</small>`;b.onclick=async()=>{state.voicingIndex=i;showVoicing(v,state.voicingRoot,i);if(await ready()){audio.playChord(v.midis);flashChord(boards.voicing,v.midis);}};$('voicings').append(b);});showVoicing(voicings[state.voicingIndex],state.voicingRoot,state.voicingIndex);$('voicing-roots').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.root)===state.voicingRoot)));}
$('voicing-roots').querySelectorAll('button').forEach(b=>b.onclick=()=>{stop();state.voicingRoot=Number(b.dataset.root);renderVoicings();});
$('practice-mode').onchange=stop;$('blues-bpm').oninput=()=>{$('blues-bpm-value').textContent=$('blues-bpm').value+' BPM';};
$('play-practice').onclick=async()=>{
  if(state.playing==='practice'){stop();return;}if(!await ready())return;stop();state.playing='practice';$('play-practice').textContent='■ 停止练习';const mode=$('practice-mode').value;
  audio.loop(()=>Number($('blues-bpm').value),(beat,time)=>{const bar=Math.floor(beat/4)%12,within=beat%4,len=60/Number($('blues-bpm').value);
    const root=mode==='backing'?[5,5,5,5,10,10,5,5,0,10,5,0][bar]:state.voicingRoot,index=mode==='backing'?0:Math.floor(beat/2)%(mode==='focus'?2:6),v=getBluesVoicings(root)[index];
    if(mode==='backing'){
      const bassMidi=36+root;
      audio.playBassNote(within===2?bassMidi+7:bassMidi,{time,duration:len*.85,velocity:.32});
      audio.playHat(within===1||within===3,time);
      audio.playHat(false,time+len*2/3);
    }else audio.playClick(within===0,time);
    if(mode==='backing'?(within===0||within===2):beat%2===0)audio.playChord(v.midis,{time,duration:len*1.8});
    audio.at(time,()=>{if(mode==='backing'&&state.voicingRoot!==root){state.voicingRoot=root;renderVoicings();}showVoicing(v,root,index);if(mode==='backing'?(within===0||within===2):beat%2===0)flashChord(boards.voicing,v.midis,'strum',time);[...$('voicings').children].forEach((b,i)=>b.classList.toggle('active',i===index));[...$('beat-counter').children].forEach((b,i)=>b.classList.toggle('active',i===within));$('practice-status').textContent=mode==='backing'?`12 小节 · 第 ${bar+1} 小节 · ${v.symbol} · 在上方点音符 Solo！`:`第 ${within+1} 拍 · 按法 ${index+1} · ${beat%2===0?'换和弦':'保持 / 下一拍切换'}`;});
  });
};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const tag=e.target?.tagName;
  if(['INPUT','SELECT','TEXTAREA'].includes(tag))return;
  if(state.activeTab===4&&!e.repeat&&phrasing?.handleJamKey(e.key,e.shiftKey)){e.preventDefault();return;}
  if(state.activeTab===6&&!e.repeat&&e.key.toLowerCase()==='k'){e.preventDefault();noGuitar?.onTapKey();return;}
  if(e.code!=='Space')return;
  if(tag==='BUTTON'||e.target?.getAttribute?.('role')==='button')return;
  e.preventDefault();
  if(state.activeTab===0)$('play-scale').click();
  else if(state.activeTab===1)playCurrent('strum');
  else if(state.activeTab===2)$('play-progression').click();
  else if(state.activeTab===3)$('play-practice').click();
  else if(state.activeTab===4)phrasing.toggleBacking();
  else if(state.activeTab===6)noGuitar?.onSpace();
  else if(state.activeTab===7)songLab?.toggleBacking();
  else if(state.activeTab===8)tunerMetro?.toggleMetro();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
phrasing=renderPhrasing($('phrasing-lab'),{audio,ready,stop,onBack:()=>{
  $('blues-key').value=String(phrasing.getKey());$('shape').value=String(phrasing.getBoxIndex());renderBlues();selectTab(3);tabs[3].focus();
}});
$('jump-phrasing').onclick=()=>{
  const shape=$('shape').value, bluesKey=Number($('blues-key').value);
  phrasing.selectKey(bluesKey);
  if(shape!=='all')phrasing.selectBox(Number(shape));
  selectTab(4);tabs[4].focus();
};
course=renderCourse($('course-lab'),{audio,ready,stop,onJumpBlues:()=>{selectTab(3);tabs[3].focus();},onJumpPhrasing:()=>{selectTab(4);tabs[4].focus();}});
noGuitar=renderNoGuitarLab($('no-guitar-lab'),{audio,ready,stop});
songLab=renderSongLab($('song-lab'),{audio,ready,stop});
tunerMetro=renderTunerMetronome($('tuner-metronome-lab'),{audio,ready,stop});
$('jump-course').onclick=()=>{selectTab(5);tabs[5].focus();};
renderScale();renderChord();renderProgression();renderBlues();renderVoicings();selectTab(0);
