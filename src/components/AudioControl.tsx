import { useCallback, useEffect, useRef, useState } from 'react';
import type { Content } from '../types';
import { asset } from '../types';
import { Icon } from './Shared';
export function useMusic(config:Content['music']){
 const ref=useRef<HTMLAudioElement|null>(null);const fade=useRef(0);const pauseTimer=useRef<ReturnType<typeof setTimeout>|null>(null);const context=useRef<AudioContext|null>(null);const gain=useRef<GainNode|null>(null);const preference=useRef(false);const [playing,setPlaying]=useState(false);const [error,setError]=useState('');const ducked=useRef(false);
 const enabled=config.enabled&&!!config.src;
 const ramp=useCallback((target:number,after?:()=>void)=>{
  cancelAnimationFrame(fade.current);if(pauseTimer.current)clearTimeout(pauseTimer.current);const audio=ref.current;if(!audio)return;
  if(gain.current&&context.current){const param=gain.current.gain;param.cancelScheduledValues(context.current.currentTime);param.setValueAtTime(param.value,context.current.currentTime);param.linearRampToValueAtTime(target,context.current.currentTime+.9);if(after)pauseTimer.current=setTimeout(after,930);return}
  const start=audio.volume,time=performance.now();const tick=(now:number)=>{const p=Math.min(1,(now-time)/900);audio.volume=start+(target-start)*p;if(p<1)fade.current=requestAnimationFrame(tick);else after?.()};fade.current=requestAnimationFrame(tick);
 },[]);
 useEffect(()=>{if(!enabled)return;const audio=new Audio(asset(config.src));audio.loop=config.loop;audio.preload='none';audio.volume=0;ref.current=audio;try{preference.current=localStorage.getItem('birthday-music')==='on'}catch{/* storage can be disabled */}const fail=()=>{setError('Музыка недоступна. Можно продолжить без неё.');setPlaying(false)};audio.addEventListener('error',fail);return ()=>{cancelAnimationFrame(fade.current);if(pauseTimer.current)clearTimeout(pauseTimer.current);audio.pause();audio.removeEventListener('error',fail);ref.current=null;void context.current?.close();context.current=null;gain.current=null}},[config.src,config.loop,enabled]);
 const start=useCallback(async()=>{
  if(!enabled||!ref.current)return;
  try{
   // Create/resume the audio graph inside this click. GainNode also works where iOS ignores element.volume.
   if(!context.current&&window.AudioContext){const ctx=new AudioContext();const volume=ctx.createGain();volume.gain.value=0;ctx.createMediaElementSource(ref.current).connect(volume);volume.connect(ctx.destination);context.current=ctx;gain.current=volume;ref.current.volume=1}
   if(context.current?.state==='suspended')void context.current.resume();
   await ref.current.play();setPlaying(true);setError('');ramp(ducked.current?.05:config.volume);
  }catch{setError('Браузер не запустил музыку. Нажми «Включить музыку» ещё раз.');setPlaying(false)}
 },[enabled,config.volume,ramp]);
 const toggle=()=>{const audio=ref.current;if(!audio)return;const next=!playing;preference.current=next;try{localStorage.setItem('birthday-music',next?'on':'off')}catch{/* no persistence */}if(next)void start();else{setPlaying(false);ramp(0,()=>audio.pause())}};
 const fromEnvelope=()=>{if(preference.current)void start()};
 const duck=useCallback((value:boolean)=>{ducked.current=value;if(ref.current&&!ref.current.paused)ramp(value?.05:config.volume)},[ramp,config.volume]);
 return {enabled,playing,error,toggle,fromEnvelope,duck};
}
export default function AudioControl({music}:{music:ReturnType<typeof useMusic>}){
 if(!music.enabled)return null;
 return <div className="audio-control"><button className="sound-button" aria-pressed={music.playing} onClick={music.toggle}><Icon name={music.playing?'sound':'mute'} size={18}/><span>{music.playing?'Выключить музыку':'Включить музыку'}</span></button>{music.error&&<p className="audio-error" role="status">{music.error}</p>}</div>
}
