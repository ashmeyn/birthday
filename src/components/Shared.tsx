import { motion, useReducedMotion } from 'motion/react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { asset } from '../types';
import type { Photo } from '../types';
import { useDirector } from '../SceneDirector';
export const GentleContext=createContext(false);
export function Icon({name,size=22}:{name:'heart'|'sound'|'mute'|'close'|'left'|'right'|'leaf'|'play'|'pause';size?:number}){
 const paths={heart:'M12 20s-9-5.5-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5.5-9 11-9 11Z',sound:'M4 9h4l5-4v14l-5-4H4Z M17 8a7 7 0 0 1 0 8 M20 5a11 11 0 0 1 0 14',mute:'M4 9h4l5-4v14l-5-4H4Z M17 9l5 6m0-6-5 6',close:'M6 6l12 12M6 18 18 6',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',leaf:'M5 20C3 8 10 2 21 3c0 11-5 17-14 14M4 21 16 8',play:'m8 5 11 7-11 7Z',pause:'M8 5v14M16 5v14'};
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export function Flourish(){return <span className="flourish" aria-hidden="true"><i/><span>✧</span><i/></span>}
export function Reveal({children,className='',delay=0,variant='rise'}:{children:ReactNode;className?:string;delay?:number;variant?:'rise'|'focus'|'unfold'|'left'|'right'}){
 const reduced=useReducedMotion(),gentle=useContext(GentleContext);const from={rise:{opacity:0,y:24},focus:{opacity:0,scale:1.035},unfold:{opacity:0,rotateX:12,y:35},left:{opacity:0,x:-22,rotate:-3},right:{opacity:0,x:22,rotate:3}}[variant];
 return <motion.div data-reveal className={className} initial={reduced||gentle?false:from} whileInView={{opacity:1,x:0,y:0,scale:1,rotate:0,rotateX:0}} viewport={{once:true,amount:.08}} transition={{duration:1,delay,ease:[.18,.7,.25,1]}}>{children}</motion.div>;
}
export function SectionTitle({eyebrow,title,accent,subtitle}:{eyebrow:string;title:string;accent?:string;subtitle?:string}){return <Reveal className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}{accent&&<><br/><em>{accent}</em></>}</h2>{subtitle&&<p className="section-subtitle">{subtitle}</p>}</Reveal>}
export function PhotoImage({photo,eager=false}:{photo:Photo;eager?:boolean}){
 const[failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[photo.src]);
 if(failed)return <div className="photo-error"><Icon name="leaf" size={35}/><span>Не удалось загрузить фотографию</span></div>;
 return <img src={asset(photo.src)} alt={photo.alt} loading={eager?'eager':'lazy'} decoding="async" style={{objectFit:photo.fit||'contain',objectPosition:photo.position||'center'}} onError={()=>setFailed(true)}/>;
}
export function PhotoPrint({photo,onClick,className='',style,shared=false}:{photo:Photo;onClick:()=>void;className?:string;style?:CSSProperties;shared?:boolean|string}){
 const director=useDirector();
 return <button disabled={director.busy} className={`photo-print frame-${photo.frame||'classic'} ${className}`} onClick={onClick} style={style} aria-label={`Рассмотреть: ${photo.caption||photo.alt}`}><motion.span className="photo-image" layoutId={typeof shared==='string'?shared:shared?`heirloom-photo-${photo.id}`:undefined} transition={{layout:{duration:.7,ease:[.2,.7,.25,1]}}}><PhotoImage photo={photo}/></motion.span>{photo.caption&&<span className="photo-caption">{photo.caption}</span>}</button>;
}
export function useModal(dialog:React.RefObject<HTMLDialogElement|null>,close:()=>void){
 useEffect(()=>{const el=dialog.current;if(!el)return;const previous=document.activeElement as HTMLElement|null,before=document.body.style.overflow;document.body.style.overflow='hidden';el.showModal();const cancel=(e:Event)=>{e.preventDefault();close()};el.addEventListener('cancel',cancel);return()=>{el.removeEventListener('cancel',cancel);el.close();document.body.style.overflow=before;previous?.focus({preventScroll:true})}},[dialog,close]);
}
