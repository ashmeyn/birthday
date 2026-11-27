import { useCallback, useEffect, useRef, useState } from 'react';
import type { Content } from './types';
export function usePaperSound(settings:Content['sounds']){
 const [enabled,setEnabled]=useState(settings?.enabled??false);const context=useRef<AudioContext|null>(null);
 useEffect(()=>()=>{void context.current?.close()},[]);
 const toggle=()=>setEnabled(v=>!v);
 const play=useCallback((kind:'seal'|'paper'|'page')=>{
  if(!enabled||!window.AudioContext)return;
  try{const ctx=context.current??new AudioContext();context.current=ctx;if(ctx.state==='suspended')void ctx.resume();const duration=kind==='seal'?.14:kind==='paper'?.6:.35;const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
   const source=ctx.createBufferSource();source.buffer=buffer;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=kind==='seal'?1100:kind==='paper'?1900:1400;filter.Q.value=.6;const gain=ctx.createGain();const now=ctx.currentTime;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(settings?.volume??.14,now+.018);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};source.start();source.stop(now+duration);
  }catch{/* Sound is optional; a blocked audio context must never block a scene. */}
 },[enabled,settings?.volume]);return{enabled,toggle,play};
}
