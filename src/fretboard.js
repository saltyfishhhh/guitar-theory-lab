import {fretToMidi} from './theory.js';
const NS='http://www.w3.org/2000/svg';
function svgNode(tag,attributes={},text){const node=document.createElementNS(NS,tag);for(const [key,value] of Object.entries(attributes))node.setAttribute(key,value);if(text!==undefined)node.textContent=text;return node;}
export class Fretboard {
  constructor(container,onPlay){this.container=container;this.onPlay=onPlay;this.dots=[];}
  render({dots=[],frets=null,interactiveEmpty=false,label='吉他指板'}={}){
    this.dots=dots;this.container.replaceChildren();const svg=svgNode('svg',{viewBox:'0 0 1140 278',role:'group','aria-label':label,class:'fretboard'});this.svg=svg;this.container.append(svg);
    const prefix=this.container.id,defs=svgNode('defs');
    const maple=svgNode('linearGradient',{id:`${prefix}-maple`,x1:'0%',y1:'0%',x2:'0%',y2:'100%'});
    for(const [offset,color] of [['0%','var(--neck-top)'],['100%','var(--neck-bot)']])maple.append(svgNode('stop',{offset,'stop-color':color}));
    const nickel=svgNode('linearGradient',{id:`${prefix}-nickel`,x1:'0%',y1:'0%',x2:'100%',y2:'0%'});
    for(const [offset,color] of [['0%','var(--fret-wire)'],['45%','var(--wire-highlight)'],['100%','var(--fret-wire)']])nickel.append(svgNode('stop',{offset,'stop-color':color}));
    defs.append(maple,nickel);svg.append(defs);
    svg.append(svgNode('rect',{x:38,y:25,width:1080,height:200,rx:8,class:'neck',style:`fill:url(#${prefix}-maple)`}));
    for(const row of [58,97,148,193])svg.append(svgNode('path',{d:`M 40 ${row} C 260 ${row-9}, 490 ${row+10}, 700 ${row} S 965 ${row-6}, 1115 ${row+2}`,class:'wood-grain'}));
    const x=f=>f===0?52:83+(f-.5)*68, y=s=>48+(5-s)*31;
    for(let f=0;f<=15;f++){
      const lineX=83+f*68;
      svg.append(svgNode('rect',{x:lineX-(f===0?3:1.2),y:30,width:f===0?6:2.4,height:191,rx:f===0?1.2:.6,class:f===0?'nut':'fret-line',...(f===0?{}:{style:`fill:url(#${prefix}-nickel)`})}));
      if([0,3,5,7,9,12,15].includes(f))svg.append(svgNode('text',{x:x(f),y:255,class:'fret-number','text-anchor':'middle'},String(f)));
      if([3,5,7,9,12,15].includes(f)) for(const cy of f===12?[94,156]:[125])svg.append(svgNode('circle',{cx:x(f),cy,r:5,class:'inlay'}));
    }
    for(let s=0;s<6;s++){
      const steel=svgNode('linearGradient',{id:`${prefix}-steel-${s}`,gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:y(s)-1.5,y2:y(s)+1.5});
      for(const [offset,color] of [['0%','var(--string-color)'],['25%','var(--wire-highlight)'],['30%','var(--string-color)'],['100%','var(--string-color)']])steel.append(svgNode('stop',{offset,'stop-color':color}));
      defs.append(steel);
      svg.append(svgNode('line',{x1:40,x2:1110,y1:y(s),y2:y(s),class:'string','stroke-width':1+(5-s)*.38,style:`stroke:url(#${prefix}-steel-${s})`}));
      svg.append(svgNode('text',{x:16,y:y(s)+4,class:'string-name'},String(6-s)));
      if(frets) svg.append(svgNode('text',{x:33,y:y(s)+5,class:`open-muted${frets[s]===null?' muted':''}`,'text-anchor':'middle'},frets[s]===null?'×':frets[s]===0?'○':''));
      for(let f=0;f<=15;f++){
        const dot=dots.find(d=>d.stringIndex===s&&d.fret===f);
        if(!dot&&!interactiveEmpty)continue;
        const midi=fretToMidi(s,f),g=svgNode('g',{class:`fret-spot ${dot?'dot '+(dot.role||'scale'):'empty'}`,tabindex:'0',role:'button','aria-label':`${6-s} 弦 ${f} 品${dot?' '+dot.label:''}`,'data-midi':midi});
        g.append(svgNode('circle',{cx:x(f),cy:y(s),r:dot?12:13}));
        if(dot)g.append(svgNode('text',{x:x(f),y:y(s)+4,'text-anchor':'middle'},dot.label??dot.degree??''));
        const play=()=>{this.onPlay(midi,{stringIndex:s,fret:f});this.flash(midi);};
        g.addEventListener('click',play);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play();}});svg.append(g);
      }
    }
  }
  flash(midi){this.svg?.querySelectorAll(`[data-midi="${midi}"]`).forEach(el=>{el.classList.remove('flash');void el.getBoundingClientRect();el.classList.add('flash');});}
}
