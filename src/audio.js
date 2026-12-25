export class GuitarAudio {
  constructor(){this.context=null;this.tone='clean';this.volume=.65;this.sources=new Set();this.timers=new Set();this.loops=new Set();}
  async init(){
    if(!this.context){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context) throw new Error('此浏览器不支持 Web Audio，请换用现代浏览器。');
      const c=this.context=new Context();
      this.master=c.createGain();this.master.gain.value=this.volume*.65;
      const limiter=c.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=12;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.15;
      this.master.connect(limiter);limiter.connect(c.destination);
      const reverb=c.createConvolver(), impulse=c.createBuffer(2,c.sampleRate*.7,c.sampleRate);
      for(let channel=0;channel<2;channel++) {const data=impulse.getChannelData(channel);for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3)*.22;}
      reverb.buffer=impulse;const wet=c.createGain();wet.gain.value=.18;reverb.connect(wet);wet.connect(this.master);this.reverb=reverb;
    }
    if(this.context.state==='suspended') await this.context.resume();
  }
  setVolume(value){this.volume=value;if(this.master&&!this.muted)this.master.gain.setTargetAtTime(value*.65,this.context.currentTime,.02);}
  track(source,nodes=[]){this.sources.add(source);source.onended=()=>{this.sources.delete(source);source.disconnect();nodes.forEach(n=>n.disconnect());};}
  unmute(){if(this.muted){this.master.gain.setValueAtTime(this.volume*.65,this.context.currentTime);this.muted=false;}}
  playNote(midi,{time=this.context?.currentTime||0,duration=1.5,tone=this.tone,velocity=.7,slideToMidi=null,slideDuration=.12,bendSemitones=0,bendStart=0,bendRelease=false}={}){
    const c=this.context;if(!c)return;
    time=Math.max(time,c.currentTime);
    const frequency=440*2**((midi-69)/12), length=Math.ceil(c.sampleRate*duration),period=Math.max(2,Math.round(c.sampleRate/frequency));
    const buffer=c.createBuffer(1,length,c.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<Math.min(period,length);i++)data[i]=(Math.random()*2-1)*.65;
    // Karplus–Strong: each round trip smooths the string's noisy initial displacement.
    for(let i=period;i<length;i++)data[i]=.498*(data[i-period]+(data[i-period-1]||0));
    this.unmute();
    const source=c.createBufferSource();source.buffer=buffer;
    // Compensate the averaging filter's half-sample delay for accurate semitones.
    const baseRate=frequency*(period+.5)/c.sampleRate;
    const startRate=bendStart?baseRate*2**(bendStart/12):baseRate;
    source.playbackRate.setValueAtTime(startRate,time);
    if(typeof slideToMidi==='number'&&slideToMidi!==midi){
      const targetRate=baseRate*2**((slideToMidi-midi)/12);
      source.playbackRate.exponentialRampToValueAtTime(targetRate,time+Math.min(slideDuration,duration*.8));
    }else if(bendStart&&bendRelease){
      const hold=Math.min(.08,duration*.18), releaseEnd=Math.min(.32,duration*.65);
      source.playbackRate.setValueAtTime(startRate,time+hold);
      source.playbackRate.exponentialRampToValueAtTime(baseRate,time+releaseEnd);
    }else if(bendSemitones){
      const peakRate=baseRate*2**(bendSemitones/12);
      const attack=Math.min(.04,duration*.15), peak=Math.min(.22,duration*.45);
      source.playbackRate.setValueAtTime(baseRate,time+attack);
      source.playbackRate.exponentialRampToValueAtTime(peakRate,time+peak);
      if(bendRelease){
        const holdEnd=Math.min(peak+.14,duration*.65), relEnd=Math.min(holdEnd+.2,duration*.9);
        source.playbackRate.setValueAtTime(peakRate,time+holdEnd);
        source.playbackRate.exponentialRampToValueAtTime(baseRate,time+relEnd);
      }
    }
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=tone==='blues'?3100:6500;
    const gain=c.createGain();gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(velocity*.42,time+.003);gain.gain.exponentialRampToValueAtTime(.001,time+duration);
    const nodes=[filter,gain];source.connect(filter);
    if(tone==='blues'){
      const drive=c.createWaveShaper(),curve=new Float32Array(1024);
      for(let i=0;i<curve.length;i++){const x=i*2/(curve.length-1)-1;curve[i]=Math.tanh(x*2)/Math.tanh(2);}
      drive.curve=curve;drive.oversample='2x';const cabinet=c.createBiquadFilter();cabinet.type='peaking';cabinet.frequency.value=900;cabinet.Q.value=.7;cabinet.gain.value=3;
      filter.connect(drive);drive.connect(cabinet);cabinet.connect(gain);nodes.push(drive,cabinet);
    }else filter.connect(gain);
    gain.connect(this.master);gain.connect(this.reverb);this.track(source,nodes);source.start(time);source.stop(time+duration+.02);
  }
  playChord(midis,{strumMs=22,mode='strum',tone=this.tone,duration=2,time=this.context?.currentTime||0}={}){
    midis.forEach((midi,i)=>this.playNote(midi,{time:time+i*(mode==='arpeggio'?.16:strumMs/1000),tone,duration,velocity:.65}));
  }
  playBassNote(midi,{time=this.context?.currentTime||0,duration=.45,velocity=.34}={}){
    const c=this.context;if(!c)return;
    time=Math.max(time,c.currentTime);this.unmute();
    const osc=c.createOscillator(), filter=c.createBiquadFilter(), gain=c.createGain();
    osc.type='triangle';osc.frequency.setValueAtTime(440*2**((midi-69)/12),time);
    filter.type='lowpass';filter.frequency.setValueAtTime(420,time);
    gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(velocity,time+.012);gain.gain.exponentialRampToValueAtTime(.001,time+duration);
    osc.connect(filter);filter.connect(gain);gain.connect(this.master);
    this.track(osc,[filter,gain]);osc.start(time);osc.stop(time+duration+.02);
  }
  playHat(accent=false,time=this.context?.currentTime||0){
    const c=this.context;if(!c)return;
    time=Math.max(time,c.currentTime);this.unmute();
    const length=Math.ceil(c.sampleRate*.045), buffer=c.createBuffer(1,length,c.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length);
    const source=c.createBufferSource();source.buffer=buffer;
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=accent?6200:7800;
    const gain=c.createGain();gain.gain.setValueAtTime(accent?.075:.042,time);gain.gain.exponentialRampToValueAtTime(.001,time+.04);
    source.connect(hp);hp.connect(gain);gain.connect(this.master);
    this.track(source,[hp,gain]);source.start(time);source.stop(time+.045);
  }
  playClick(accent=false,time=this.context?.currentTime||0){
    const c=this.context;if(!c)return;this.unmute();const source=c.createOscillator(),gain=c.createGain();source.type='triangle';source.frequency.value=accent?1200:820;
    gain.gain.setValueAtTime(.11,time);gain.gain.exponentialRampToValueAtTime(.001,time+.045);source.connect(gain);gain.connect(this.master);this.track(source,[gain]);source.start(time);source.stop(time+.05);
  }
  at(time,callback){const timer=setTimeout(()=>{this.timers.delete(timer);callback();},Math.max(0,(time-this.context.currentTime)*1000));this.timers.add(timer);}
  loop(bpm,onBeat){
    let beat=0,next=this.context.currentTime+.06;
    const tick=()=>{while(next<this.context.currentTime+.12){onBeat(beat++,next);next+=60/(typeof bpm==='function'?bpm():bpm);}};
    tick();const timer=setInterval(tick,25);this.loops.add(timer);return ()=>{clearInterval(timer);this.loops.delete(timer);};
  }
  stop(){if(this.context){this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setValueAtTime(0,this.context.currentTime);this.muted=true;const impulse=this.reverb.buffer;this.reverb.buffer=null;this.reverb.buffer=impulse;}this.loops.forEach(clearInterval);this.loops.clear();this.timers.forEach(clearTimeout);this.timers.clear();for(const source of this.sources){try{source.stop();}catch{/* Already ended. */}}this.sources.clear();}
}
