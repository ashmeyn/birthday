import { useContext, useEffect, useRef, useState } from 'react';
import { useAnimate } from 'motion/react';
import type { Content, Photo } from '../types';
import { useDirector } from '../SceneDirector';
import { GentleContext, Icon, PhotoPrint, Reveal, SectionTitle } from './Shared';
export default function Album({content,photos,onPhoto,onSound}:{content:Content;photos:Photo[];onPhoto:(p:Photo)=>void;onSound:(kind:'seal'|'paper'|'page')=>void}){
 const[opened,setOpened]=useState(false),[page,setPage]=useState(0),[small,setSmall]=useState(()=>window.matchMedia('(max-width:620px)').matches),[turn,setTurn]=useState(0);const touch=useRef<[number,number]|null>(null),gentle=useContext(GentleContext),director=useDirector();const[scope,animate]=useAnimate<HTMLDivElement>();
 useEffect(()=>{const media=window.matchMedia('(max-width:620px)');const change=()=>{setSmall(media.matches);setPage(0)};media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[]);
 const perPage=small?1:2,count=Math.max(1,Math.ceil(photos.length/perPage));
 const flip=(direction:number)=>{const next=page+direction;if(!opened||next<0||next>=count)return;void director.run('album-page',async s=>{onSound('page');if(gentle){setPage(next);return}setTurn(direction);await s.wait(20);await s.play(animate('.turning-page',{rotateY:direction>0?-85:85},{duration:.28,ease:'easeIn'}));s.check();setPage(Math.min(next,Math.max(0,Math.ceil(photos.length/(window.matchMedia('(max-width:620px)').matches?1:2))-1)));await s.play(animate('.turning-page',{rotateY:direction>0?-180:180},{duration:.38,ease:'easeOut'}));s.check();setTurn(0)})};
 const open=()=>{void director.run('archive-cover',async s=>{setOpened(true);onSound('page');await s.play(animate('.album-cover',{rotateY:-164,opacity:0},{duration:gentle?.02:1.15,ease:[.2,.7,.25,1]}))})};
 const visible=photos.slice(page*perPage,(page+1)*perPage);
 return <section id="album" className="album-scene scene-pad"><SectionTitle {...content.album}/><Reveal className="album-wrap" variant="unfold"><div ref={scope}>
  <div className={`album ${opened?'album-open':''} ${small?'single-page':''}`} tabIndex={opened?0:-1} aria-label="Семейный фотоальбом" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();flip(1)}if(e.key==='ArrowLeft'){e.preventDefault();flip(-1)}}} onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{if(!touch.current||!opened)return;const dx=e.changedTouches[0].clientX-touch.current[0],dy=e.changedTouches[0].clientY-touch.current[1];if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy))flip(dx<0?1:-1);touch.current=null}}>
   <div className="album-pages" inert={!opened}><div className="album-spine"/>{visible.length?visible.map((p,i)=><div className="album-page" key={p.id}><PhotoPrint photo={p} onClick={()=>onPhoto(p)} shared={`archive-photo-${p.id}`}/>{p.albumText&&<p className="album-note">{p.albumText}</p>}<span className="page-number">{page*perPage+i+1}</span></div>):<p className="empty-album">{content.album.emptyText}</p>}{!small&&visible.length===1&&<div className="album-page album-end"><Icon name="heart" size={36}/>{content.album.continuation&&<p>{content.album.continuation}</p>}</div>}</div>
   {turn!==0&&<div className={`turning-page ${turn<0?'reverse':''}`} aria-hidden="true"><div className="turning-lines"/></div>}
   <button className="album-cover" onClick={open} disabled={opened||director.busy} aria-hidden={opened} aria-label="Раскрыть семейный альбом" tabIndex={opened?-1:0}><span className="cover-inscription"><Icon name="leaf" size={32}/><span>{content.album.coverTitle}</span>{content.album.coverSubtitle&&<small>{content.album.coverSubtitle}</small>}<i/><small>Коснись, чтобы раскрыть</small></span></button>
   {opened&&<button className="page-corner" disabled={page>=count-1||director.busy} onClick={()=>flip(1)} aria-label="Перелистнуть страницу"/>}
  </div>
  {opened&&<div className="album-controls"><button className="round-button" onClick={()=>flip(-1)} disabled={page===0||director.busy} aria-label="Предыдущая страница"><Icon name="left"/></button><span aria-live="polite">{small?'Страница':'Разворот'} {page+1} из {count}</span><button className="round-button" onClick={()=>flip(1)} disabled={page===count-1||director.busy} aria-label="Следующая страница"><Icon name="right"/></button></div>}
 </div></Reveal></section>;
}
