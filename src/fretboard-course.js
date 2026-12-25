import {STANDARD_TUNING, fretToMidi, mod, getNoteName} from './theory.js';

export const NATURAL_NOTES = [0,2,4,5,7,9,11].map(pc=>({pc,name:getNoteName(pc)}));
const LANDMARKS = [0,3,5,7,12];
const spot = (stringIndex,fret) => {
  const midi=fretToMidi(stringIndex,fret), pc=mod(midi);
  return {stringIndex,fret,midi,pc,name:getNoteName(pc,true)};
};
function stringSpots(stringIndex,maxFret) {
  return Array.from({length:maxFret+1},(_,fret)=>spot(stringIndex,fret));
}
export function getStringNaturalNotes(stringIndex,maxFret=12) {
  return stringSpots(stringIndex,maxFret).filter(d=>NATURAL_NOTES.some(n=>n.pc===d.pc))
    .map(d=>({...d,isLandmark:LANDMARKS.includes(d.fret)}));
}
export function getOctavePairs(pc,maxFret=12) {
  const dots=STANDARD_TUNING.flatMap((_,s)=>stringSpots(s,maxFret).filter(d=>d.pc===pc));
  const arrows=[];
  for(const from of dots) {
    const offset=from.stringIndex<2?2:3;
    const to=dots.find(d=>d.stringIndex===from.stringIndex+2&&d.fret===from.fret+offset);
    if(from.stringIndex<=3&&to)arrows.push({from,to,offset,shape:offset===2?'A':'B'});
  }
  return {dots,arrows};
}
export function getTreasureTargets(pc,maxFret=12) {
  return STANDARD_TUNING.flatMap((_,s)=>{
    const matches=stringSpots(s,maxFret).filter(d=>d.pc===pc);
    return matches.length?[{...matches[0],validFrets:matches.map(d=>d.fret)}]:[];
  });
}
export function generateDrillQuestion(scope,prevQuestion,weights=null) {
  if(!['strings65','allNatural','bluesRoots'].includes(scope))throw new RangeError('Unknown drill scope');
  const pcs=scope==='bluesRoots'?[5,10,0]:NATURAL_NOTES.map(n=>n.pc);
  const choices=STANDARD_TUNING.slice(0,scope==='strings65'?2:6).flatMap((_,stringIndex)=>pcs
    .filter(pc=>!prevQuestion||prevQuestion.stringIndex!==stringIndex||prevQuestion.pc!==pc)
    .map(pc=>({stringIndex,pc,name:getNoteName(pc,true),validFrets:stringSpots(stringIndex,12).filter(d=>d.pc===pc).map(d=>d.fret)})));
  if(!weights)return choices[Math.floor(Math.random()*choices.length)];
  const scores=choices.map(c=>1+Math.min(4,Number(weights[`${c.stringIndex}:${c.pc}`])||0)*1.5);
  let roll=Math.random()*scores.reduce((a,b)=>a+b,0);
  for(let i=0;i<choices.length;i++){roll-=scores[i];if(roll<=0)return choices[i];}
  return choices[choices.length-1];
}

const NS='http://www.w3.org/2000/svg';
function svgNode(tag,attrs={},text) {
  const node=document.createElementNS(NS,tag);
  Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,value));
  if(text!==undefined)node.textContent=text;
  return node;
}
let boardId=0;
function renderCourseBoard(container,{dots=[],arrows=[],focus=[0,1,2,3,4,5],blind=false,onClick}) {
  const uid=`course-board-${++boardId}`, x=f=>f===0?54:88+(f-.5)*72, y=s=>45+(5-s)*34;
  const svg=svgNode('svg',{viewBox:'0 0 980 270',role:'group','aria-label':'0 至 12 品指板，最上方为 1 弦'});
  const defs=svgNode('defs'), gradient=svgNode('linearGradient',{id:uid,x2:0,y2:'100%'});
  gradient.append(svgNode('stop',{offset:0,'stop-color':'var(--neck-top)'}),svgNode('stop',{offset:1,'stop-color':'var(--neck-bot)'}));
  defs.append(gradient);
  for(const [shape,color] of [['A','var(--accent)'],['B','var(--root)']]) {
    const marker=svgNode('marker',{id:`${uid}-${shape}`,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
    marker.append(svgNode('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:color}));defs.append(marker);
  }
  svg.append(defs,svgNode('rect',{x:37,y:25,width:925,height:211,rx:8,class:'neck',fill:`url(#${uid})`}));
  for(let f=0;f<=12;f++) {
    svg.append(svgNode('line',{x1:88+f*72,x2:88+f*72,y1:27,y2:233,class:f===0?'course-nut':'course-wire'}));
    if([0,3,5,7,9,12].includes(f))svg.append(svgNode('text',{x:x(f),y:258,'text-anchor':'middle',class:'fret-number'},f));
    if([3,5,7,9,12].includes(f))for(const cy of f===12?[96,164]:[130])svg.append(svgNode('circle',{cx:x(f),cy,r:5,class:'inlay'}));
  }
  for(let s=0;s<6;s++) {
    svg.append(svgNode('line',{x1:38,x2:959,y1:y(s),y2:y(s),class:`course-string ${focus.includes(s)?'':'course-dim'}`,'stroke-width':1+(5-s)*.35}));
    svg.append(svgNode('text',{x:15,y:y(s)+4,class:'string-name'},6-s));
  }
  for(const {from,to,offset,shape} of arrows) {
    const ax=x(from.fret), ay=y(from.stringIndex), bx=x(to.fret), by=y(to.stringIndex);
    const color=shape==='A'?'var(--accent)':'var(--root)';
    svg.append(svgNode('path',{d:`M ${ax+14} ${ay-8} Q ${ax+15} ${by-18} ${bx-15} ${by}`,fill:'none',stroke:color,'stroke-width':2,'marker-end':`url(#${uid}-${shape})`,class:'course-arrow'}));
    const tx=(ax+bx)/2,ty=(ay+by)/2-14;
    svg.append(svgNode('rect',{x:tx-23,y:ty-13,width:46,height:22,rx:11,fill:'var(--surface)'}),svgNode('text',{x:tx,y:ty+2,fill:color,'text-anchor':'middle',class:'course-arrow-label'},`+${offset}品`));
  }
  for(let s=0;s<6;s++)for(let f=0;f<=12;f++) {
    const d=dots.find(d=>d.stringIndex===s&&d.fret===f);
    const node=svgNode('g',{class:`course-spot ${d?'course-lit':''} ${d?.hint?'course-outline':''} ${focus.includes(s)?'':'course-dim'}`,role:'button',tabindex:0,'aria-label':`${6-s} 弦 ${f} 品${d&&!blind&&!d.hint?' '+d.name:''}`,'data-spot':`${s}:${f}`});
    node.append(svgNode('circle',{cx:x(f),cy:y(s),r:14}),svgNode('text',{x:x(f),y:y(s)+4,'text-anchor':'middle'},d&&!blind&&!d.hint?d.name:''));
    const click=()=>onClick(spot(s,f));
    node.onclick=click;node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click();}};
    svg.append(node);
  }
  container.replaceChildren(svg);
  const find=d=>svg.querySelector(`[data-spot="${d.stringIndex}:${d.fret}"]`);
  return {
    flash(d,wrong=false){const node=find(d);if(!node)return;const cls=wrong?'wrong-flash':'flash';node.classList.remove(cls);void node.getBoundingClientRect();node.classList.add(cls);},
    reveal(d){const node=find(d);if(node)node.querySelector('text').textContent=d.name;},
    hide(d){const node=find(d);if(node)node.querySelector('text').textContent='';}
  };
}

const MISS_STORAGE_KEY='guitar-theory-drill-misses';
function loadMisses(){try{return JSON.parse(localStorage.getItem(MISS_STORAGE_KEY)||'{}')||{};}catch{return {};}}
function saveMisses(misses){try{localStorage.setItem(MISS_STORAGE_KEY,JSON.stringify(misses));}catch{/* Ignore storage errors. */}}

export function renderCourse(container,{audio,ready,stop,onJumpBlues,onJumpPhrasing}) {
  const lessons=['01 锚定 6&5 弦','02 八度形状推导','03 单音寻宝游戏','04 实战反射闯关'];
  let lesson=0,filter='six',hidden=false,pc=5,found=new Map(),hint=null,board,epoch=0;
  let scope='strings65',question=null,running=false,locked=false,score=0,attempts=0,streak=0,questionStartedAt=0,totalTimeMs=0;
  let misses=loadMisses();
  const timers=new Set();
  const $=selector=>container.querySelector(selector);
  function later(callback,ms){const id=setTimeout(()=>{timers.delete(id);callback();},ms);timers.add(id);}
  function resetPlayback(){epoch++;timers.forEach(clearTimeout);timers.clear();running=false;locked=false;if(lesson===3)updateHud();}
  async function unlock(){const token=epoch;return await ready()&&token===epoch;}
  async function sequence(dots,spacing=.3) {
    stop();if(!await unlock())return;
    const start=audio.context.currentTime+.04, token=epoch;
    dots.forEach((d,i)=>{const time=start+i*spacing;audio.playNote(d.midi,{time,duration:.85});audio.at(time,()=>{if(token===epoch)board.flash(d);});});
  }
  function pills(items,value,attr) {
    return `<div class="course-pills">${items.map(([v,label])=>`<button ${attr}="${v}" aria-pressed="${String(v)===String(value)}">${label}</button>`).join('')}</div>`;
  }
  const notes=[5,0,7,9,2,4,11].map(n=>[n,getNoteName(n)]);
  function message(text){$('.course-hint').textContent=text;}
  function directional(d,target) {
    const fret=target.validFrets.reduce((a,b)=>Math.abs(b-d.fret)<Math.abs(a-d.fret)?b:a);
    const delta=fret-d.fret;
    return `你点的是 ${d.name}，这根弦上的 ${target.name} 在${delta>0?'右':'左'}边 ${Math.abs(delta)} 品${Math.abs(delta)===1?'（半音紧挨着）':''}`;
  }
  function drawBoard() {
    let dots=[],arrows=[],focus=[0,1,2,3,4,5];
    if(lesson===0){focus=filter==='six'?[0]:filter==='five'?[1]:[0,1,5];dots=focus.flatMap(s=>getStringNaturalNotes(s));}
    if(lesson===1)({dots,arrows}=getOctavePairs(pc));
    if(lesson===2)dots=[...found.values(),...(hint?[{...hint,hint:true}]:[])];
    if(lesson===3){focus=question&&running?[question.stringIndex]:scope==='strings65'?[0,1]:focus;}
    board=renderCourseBoard($('.course-board'),{dots,arrows,focus,blind:lesson===0&&hidden,onClick:clickSpot});
  }
  function weakSpotSummary() {
    const top=Object.entries(misses).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
    if(!top.length)return '';
    return top.map(([key])=>{const [s,p]=key.split(':').map(Number);return `${6-s}弦 ${getNoteName(p,true)}`;}).join(' · ');
  }
  function updateHud() {
    if(!$('.course-prompt'))return;
    $('.course-prompt').textContent=running?`请在 ${6-question.stringIndex} 弦 找到 ${question.name}`:score===10?'本轮完成！再来一轮，练成反射。':'准备好了？每轮 10 题，答对再前进。';
    $('.course-streak').textContent=streak;
    $('.course-accuracy').textContent=`${attempts?Math.round(score/attempts*100):0}%`;
    $('.course-round').textContent=`${score} / 10`;
    $('.course-avg-time').textContent=score?`${(totalTimeMs/score/1000).toFixed(1)}s`:'--';
    const weakEl=$('.course-weak');
    if(weakEl){
      const summary=weakSpotSummary();
      weakEl.innerHTML=summary?`<span>薄弱点加权中：<b>${summary}</b></span><button type="button" data-clear-misses>清空记录</button>`:'<span class="small">答错的位置会自动加权多练，助你消灭盲区</span>';
    }
  }
  function updateTreasure() {
    $('.course-count').textContent=`已找到 ${found.size} / 6 根弦`;
    $('.course-progress').value=found.size;
  }
  async function clickSpot(d) {
    if(lesson===3&&(!running||locked))return;
    if(!await unlock())return;
    audio.playNote(d.midi);
    if(lesson===0) {
      board.flash(d);
      if(hidden&&getStringNaturalNotes(d.stringIndex).some(n=>n.fret===d.fret)) {
        const currentBoard=board;currentBoard.reveal(d);later(()=>currentBoard.hide(d),1200);
      }
      return;
    }
    if(lesson===1){board.flash(d);return;}
    if(lesson===2) {
      const target=getTreasureTargets(pc).find(t=>t.stringIndex===d.stringIndex);
      if(target.validFrets.includes(d.fret)) {
        const isNew=!found.has(d.stringIndex);found.set(d.stringIndex,d);hint=null;drawBoard();board.flash(d);updateTreasure();
        message(found.size===6?'六根弦全部找到！每天换一个音，再来 2 分钟。':`${6-d.stringIndex} 弦找到 ${d.name}！接着找下一根弦。`);
        if(isNew&&found.size===6)sequence([...found.values()].sort((a,b)=>a.midi-b.midi),.18);
      }else {board.flash(d,true);message(directional(d,target));}
      return;
    }
    if(d.stringIndex!==question.stringIndex){board.flash(d,true);message(`这题请找 ${6-question.stringIndex} 弦；你点的是 ${6-d.stringIndex} 弦 ${d.name}。`);return;}
    // Recheck after audio initialization: two rapid taps must not score one question twice.
    if(!running||locked)return;
    attempts++;
    const qKey=`${question.stringIndex}:${question.pc}`;
    if(question.validFrets.includes(d.fret)) {
      locked=true;score++;streak++;
      const elapsed=Math.max(50,performance.now()-questionStartedAt);
      totalTimeMs+=elapsed;
      if(misses[qKey]){misses[qKey]=Math.max(0,misses[qKey]-.5);if(!misses[qKey])delete misses[qKey];saveMisses(misses);}
      board.reveal(d);board.flash(d);message(`找对了！（${(elapsed/1000).toFixed(1)} 秒）`);updateHud();
      later(()=>{locked=false;if(score===10){running=false;question=null;updateHud();drawBoard();message(`10 题完成！平均反应 ${(totalTimeMs/10/1000).toFixed(1)} 秒，去布鲁斯里试试这些根音。`);}else{question=generateDrillQuestion(scope,question,misses);questionStartedAt=performance.now();drawBoard();updateHud();message('下一题，先找弦，再找音。');}},450);
    }else {
      streak=0;misses[qKey]=(misses[qKey]||0)+1;saveMisses(misses);
      board.flash(d,true);message(directional(d,question));updateHud();
    }
  }
  function renderLesson() {
    $('.course-stepper').innerHTML=pills(lessons.map((label,i)=>[i,label]),lesson,'data-lesson');
    const content=$('.course-content');
    if(lesson===0)content.innerHTML=`<h3>01 锚定 6&5 弦（白送 1 弦）</h3><p>先认 3、5、7、9、12 品的记点路标；E–F、B–C 紧挨着。背会 6 弦，就白送同音名的 1 弦。</p>${pills([['six','只看 6 弦'],['five','只看 5 弦'],['compare','6 + 5 + 1 弦对照']],filter,'data-filter')}<div class="course-board"></div><div class="button-row"><button class="primary" data-play="natural">▶ 顺着听一遍</button><label><input type="checkbox" class="course-hide" ${hidden?'checked':''}>隐藏音名自测</label></div><p class="small">隐藏后点亮着的音点，可短暂查看音名并试听。左右是品位，上下是琴弦。</p>`;
    if(lesson===1)content.innerHTML=`<h3>02 两大八度手型（白嫖 4、3、2 弦）</h3><div class="course-rules"><article><span class="course-badge">手型 A · +2 品</span><h3>跨 1 弦，右移 2 品</h3><p>6 弦 → 4 弦、5 弦 → 3 弦。</p><p>6弦1品 F → 4弦3品 F</p></article><article><span class="course-badge course-coral">手型 B · +3 品</span><h3>跨 1 弦，右移 3 品</h3><p>4 弦 → 2 弦、3 弦 → 1 弦。2 弦比等距调弦低半音，多挪 1 品。</p><p>4弦3品 F → 2弦6品 F，正是把位 1→2 的红点！</p></article></div>${pills(notes.map(([n,label])=>[n,n===5?'F（布鲁斯根音）':label]),pc,'data-note')}<div class="course-board"></div><button class="primary" data-play="octave">▶ 听八度链条</button><p class="small">按 6→1 弦试听全部同名音；同一根弦先低品再高品，箭头两端相差一个八度。</p>`;
    if(lesson===2)content.innerHTML=`<h3>03 单音寻宝（每天 2 分钟打通全指板）</h3><p>每根弦找一个 ${getNoteName(pc)}。空弦和 12 品同音名，任意一个都算对。</p>${pills(notes,pc,'data-note')}<div class="button-row"><button data-random>🎲 随机换一个音</button><button data-hint>💡 八度提示</button><button data-reset>重置本音</button></div><div class="course-treasure"><strong class="course-count"></strong><progress class="course-progress" max="6" value="0" aria-label="已找到的琴弦数"></progress></div><div class="course-board"></div>`;
    if(lesson===3)content.innerHTML=`<h3>04 综合反射闯关</h3>${pills([['strings65','入门 · 6 弦 & 5 弦'],['allNatural','进阶 · 全 6 弦自然音'],['bluesRoots','布鲁斯实战 · F / Bb / C 根音']],scope,'data-scope')}<div class="course-hud"><strong class="course-prompt" aria-live="polite"></strong><div><span>连对 Streak <b class="course-streak">0</b></span><span>正确率 <b class="course-accuracy">0%</b></span><span>平均反应 <b class="course-avg-time">--</b></span><span>本轮进度 <b class="course-round">0 / 10</b></span></div><div class="button-row"><button class="primary" data-start>${question||attempts?'重新闯关':'开始'}</button><div class="course-weak"></div></div></div><div class="course-board"></div>`;
    content.insertAdjacentHTML('beforeend','<p class="course-hint" role="status" aria-live="polite">点琴弦上的位置，边听边记。</p>');
    drawBoard();if(lesson===2)updateTreasure();if(lesson===3)updateHud();
  }
  function selectLesson(index) {if(Number.isInteger(index)&&index>=0&&index<4){stop();lesson=index;renderLesson();}}
  container.innerHTML=`<header class="course-banner"><span class="eyebrow">FRETBOARD MASTERY · 4 节交互课</span><h2>把指板记进手里。</h2><p>先认路标，再用八度串起来，最后把找音练成反射。</p></header><div class="course-stepper" aria-label="选择课程"></div><div class="course-content"></div><div class="course-footer button-row"><button data-jump="blues">去 04 布鲁斯作业实战 →</button><button data-jump="phrasing">去 05 布鲁斯造乐句 →</button></div>`;
  container.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button)return;
    const data=button.dataset;
    if(data.lesson!==undefined){selectLesson(Number(data.lesson));return;}
    if(data.jump){(data.jump==='blues'?onJumpBlues:onJumpPhrasing)();return;}
    if(data.play){
      const dots=data.play==='natural'?(filter==='six'?[0]:filter==='five'?[1]:[0,1,5]).flatMap(s=>getStringNaturalNotes(s)).sort((a,b)=>a.fret-b.fret||a.stringIndex-b.stringIndex):getOctavePairs(pc).dots;
      sequence(dots);return;
    }
    if('clearMisses' in data){misses={};saveMisses(misses);updateHud();message('已清空薄弱点记录。');return;}
    stop();
    if(data.filter!==undefined)filter=data.filter;
    if(data.note!==undefined||'random' in data){pc=data.note!==undefined?Number(data.note):notes.filter(([n])=>n!==pc)[Math.floor(Math.random()*6)][0];found.clear();hint=null;}
    if('reset' in data){found.clear();hint=null;}
    if(data.scope){scope=data.scope;question=null;score=attempts=streak=totalTimeMs=0;}
    if('start' in data){score=attempts=streak=totalTimeMs=0;question=generateDrillQuestion(scope,question,misses);questionStartedAt=performance.now();running=true;}
    if('hint' in data){
      const next=getTreasureTargets(pc).find(d=>!found.has(d.stringIndex));
      if(next){const pair=getOctavePairs(pc).arrows.find(a=>a.to.stringIndex===next.stringIndex);hint=pair?.to||next;}
    }
    renderLesson();
    if('hint' in data)message(hint?`${6-hint.stringIndex} 弦的虚线圈是提示；跨弦时记得 +2 / +3 品。`:'六根弦已经全部找到！');
  });
  container.addEventListener('change',e=>{if(e.target.matches('.course-hide')){stop();hidden=e.target.checked;drawBoard();}});
  renderLesson();
  return {selectLesson,stop:resetPlayback};
}
