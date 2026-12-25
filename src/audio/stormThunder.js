import { getMasterGain, isAudioMuted } from './audioEngine.js';

// Only use an already unlocked game context. No automatic audio in the gallery.
let noise;
export function playThunder(side) {
  const master=getMasterGain();
  const ctx=master?.context;
  if(!ctx || ctx.state!=='running' || isAudioMuted()) return;
  if(!noise) {
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.7),ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
  const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
  const now=ctx.currentTime+.13;
  src.buffer=noise;
  filter.type='lowpass';
  filter.frequency.setValueAtTime(1150,now);
  filter.frequency.exponentialRampToValueAtTime(115,now+.55);
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.48,now+.025);
  gain.gain.exponentialRampToValueAtTime(.002,now+1.65);
  src.connect(filter).connect(gain);
  if(ctx.createStereoPanner) {
    const pan=ctx.createStereoPanner();
    pan.pan.value=side*.63;
    gain.connect(pan).connect(master);
  } else gain.connect(master);
  src.start(now);
}
