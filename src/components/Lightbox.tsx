import { motion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import type { Photo } from '../types';
import { Icon, PhotoImage, useModal } from './Shared';
export default function Lightbox({photos,start,origin,onClose}:{photos:Photo[];start:number;origin?:string;onClose:()=>void}){
 const [index,setIndex]=useState(start); const dialog=useRef<HTMLDialogElement>(null); const touch=useRef<[number,number]|null>(null); const close=useCallback(onClose,[onClose]); useModal(dialog,close);
 const move=(step:number)=>setIndex(v=>(v+step+photos.length)%photos.length); const photo=photos[index];
 return <dialog ref={dialog} className="lightbox" aria-label="Просмотр семейных фотографий" onClick={e=>{if(e.target===dialog.current)close()}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}}}>
  <button className="lightbox-close" onClick={close} autoFocus><Icon name="close"/> Закрыть</button>
  <motion.div layoutRoot className="lightbox-stage" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current[0];const dy=e.changedTouches[0].clientY-touch.current[1];if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);touch.current=null}}>
   <motion.div className="lightbox-photo" layoutId={origin} transition={{layout:{duration:.65,ease:[.2,.7,.25,1]}}}><PhotoImage key={photo.id} photo={photo} eager/></motion.div>
  </motion.div>
  <div className="lightbox-bottom"><button className="round-button" onClick={()=>move(-1)} disabled={photos.length<2} aria-label="Предыдущая фотография"><Icon name="left"/></button><div aria-live="polite">{photo.caption&&<p>{photo.caption}</p>}<span>{index+1} / {photos.length}</span></div><button className="round-button" onClick={()=>move(1)} disabled={photos.length<2} aria-label="Следующая фотография"><Icon name="right"/></button></div>
 </dialog>
}
