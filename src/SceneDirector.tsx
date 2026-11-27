import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { SceneId } from './types';
export type ExperiencePhase='sealed'|'opening'|'letter'|'album'|'journey';
type Playback={then:(onResolve:()=>void,onReject?:()=>void)=>Promise<void>;stop:()=>void};
interface Sequence { play:(animation:Playback)=>Promise<void>; wait:(ms:number)=>Promise<void>; check:()=>void }
interface Director {revision:number;phase:ExperiencePhase;setPhase:(p:ExperiencePhase)=>void;busy:boolean;error:string;run:(name:string,task:(s:Sequence)=>Promise<void>)=>Promise<boolean>;reset:()=>void;active:SceneId;setActive:(s:SceneId)=>void}
const Context=createContext<Director|null>(null);
export function SceneDirector({children,initialPhase}:{children:ReactNode;initialPhase:ExperiencePhase}){
 const [phase,setPhase]=useState<ExperiencePhase>(initialPhase),[busy,setBusy]=useState(false),[error,setError]=useState(''),[active,setActive]=useState<SceneId>('envelope');
 const[revision,setRevision]=useState(0);
 const current=useRef<AbortController|null>(null);const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;current.current?.abort()}},[]);
 const run=useCallback(async(_name:string,task:(s:Sequence)=>Promise<void>)=>{
  if(current.current)return false;
  const controller=new AbortController();current.current=controller;setBusy(true);setError('');const signal=controller.signal;
  const check=()=>{if(signal.aborted)throw new DOMException('Sequence cancelled','AbortError')};
  const sequence:Sequence={check,play:async(animation)=>{check();await new Promise<void>((resolve,reject)=>{const abort=()=>{animation.stop();reject(new DOMException('Sequence cancelled','AbortError'))};signal.addEventListener('abort',abort,{once:true});animation.then(()=>{signal.removeEventListener('abort',abort);if(signal.aborted)abort();else resolve()},()=>reject(new Error('Animation failed')))});check()},wait:async(ms)=>{check();await new Promise<void>((resolve,reject)=>{const abort=()=>{clearTimeout(timer);reject(new DOMException('Sequence cancelled','AbortError'))};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);signal.addEventListener('abort',abort,{once:true})});check()}};
  try{await task(sequence);return true}catch(e){if(!signal.aborted&&mounted.current)setError('Движение прервалось. Можно открыть подарок заново.');return false}finally{if(current.current===controller){current.current=null;if(mounted.current)setBusy(false)}}
 },[]);
 const reset=useCallback(()=>{current.current?.abort();current.current=null;setBusy(false);setError('');setRevision(v=>v+1);setPhase(initialPhase);setActive('envelope')},[initialPhase]);
 return <Context.Provider value={{revision,phase,setPhase,busy,error,run,reset,active,setActive}}>{children}</Context.Provider>;
}
export function useDirector(){const c=useContext(Context);if(!c)throw Error('SceneDirector is missing');return c}
