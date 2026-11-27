import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, useReducedMotion } from 'motion/react';
import type { Content, Photo, SceneId } from './types';
import { asset } from './types';
import { SceneDirector, useDirector } from './SceneDirector';
import { usePaperSound } from './usePaperSound';
import Envelope from './components/Envelope';
import Album from './components/Album';
import Wishes from './components/Wishes';
import { Finale, Gallery, Intro, Memories, Portrait } from './components/Scenes';
import Lightbox from './components/Lightbox';
import AudioControl, { useMusic } from './components/AudioControl';
import { GentleContext, Icon } from './components/Shared';
const labels:Record<SceneId,string>={envelope:'Письмо',intro:'Самая родная',memories:'Мгновения',portrait:'Нежность сквозь годы',gallery:'Быть рядом',wishes:'Тёплые слова',album:'Семейный альбом',finale:'С днём рождения'};
function Experience({content}:{content:Content}){
 const director=useDirector(),reduced=useReducedMotion();const [simple,setSimple]=useState(content.effects.lightweight||(navigator.hardwareConcurrency||8)<=4);const gentle=!!reduced||simple;
 const [lightbox,setLightbox]=useState<number|null>(null);const [lightboxOrigin,setLightboxOrigin]=useState('');const music=useMusic(content.music),sound=usePaperSound(content.sounds);const main=useRef<HTMLElement>(null);
 const journey=director.phase==='journey';const order=content.sceneOrder.filter(s=>s!=='envelope'&&content.scenes[s]);
 const closeLightbox=useCallback(()=>setLightbox(null),[]);const showPhoto=(p:Photo,origin:string)=>{if(!director.busy){setLightboxOrigin(origin);setLightbox(content.photos.findIndex(v=>v.id===p.id))}};
 useEffect(()=>{document.title=content.siteTitle},[content.siteTitle]);
 useEffect(()=>{if(!journey||!main.current)return;const observer=new IntersectionObserver(entries=>{for(const e of entries){e.target.classList.toggle('in-view',e.isIntersecting);if(e.isIntersecting)director.setActive(e.target.id as SceneId)}},{rootMargin:'-20% 0px -35% 0px',threshold:0});main.current.querySelectorAll('section[id]').forEach(el=>observer.observe(el));return()=>observer.disconnect()},[journey,director.setActive]);
 useEffect(()=>{if(journey){window.scrollTo({top:0,behavior:'instant'});main.current?.focus({preventScroll:true})}},[journey]);
 const replay=()=>{setLightbox(null);director.reset();window.scrollTo({top:0,behavior:'instant'})};
 const props=(s:SceneId)=>({content,photos:content.photos.filter(p=>p.scenes.includes(s)),onPhoto:(p:Photo)=>showPhoto(p,s==='album'?`archive-photo-${p.id}`:`heirloom-photo-${p.id}`)});
 const render=(s:SceneId)=>{switch(s){case'intro':return <Intro {...props(s)}/>;case'memories':return <Memories {...props(s)}/>;case'portrait':return <Portrait {...props(s)}/>;case'gallery':return <Gallery {...props(s)}/>;case'wishes':return <Wishes content={content} onSound={sound.play}/>;case'album':return <Album {...props(s)} onSound={sound.play}/>;case'finale':return <Finale content={content} onReplay={replay} onDuck={music.duck}/>;default:return null}};
 return <MotionConfig reducedMotion="user"><GentleContext.Provider value={gentle}><LayoutGroup id="cinematic-heirloom"><div className={`experience ${journey?'experience-journey':'experience-opening'} ${gentle?'lightweight':''}`} data-phase={director.phase} data-active={director.active} data-sequence-busy={director.busy}>
  <a className="skip-link" href={journey?`#${order[0]||'finale'}`:'#envelope'}>К подарку</a>
  <header className="site-header"><button className="brand" onClick={()=>{if(journey)window.scrollTo({top:0,behavior:gentle?'instant':'smooth'})}} aria-label="В начало истории">Для тебя<span>с любовью</span></button><details className="experience-settings"><summary>Настройки</summary><div className="settings-paper"><button className="motion-control" aria-pressed={simple} onClick={()=>setSimple(!simple)}>{simple?'Включить анимации':'Уменьшить анимации'}</button><button aria-pressed={sound.enabled} onClick={sound.toggle}>{sound.enabled?'Выключить звуки бумаги':'Включить звуки бумаги'}</button><AudioControl music={music}/><button onClick={replay}>Открыть подарок заново</button></div></details></header>
  <AnimatePresence key={director.revision} initial={false}>{!journey&&<Envelope key={`opening-${director.revision}`} content={content} onGesture={music.fromEnvelope} onSound={sound.play}/>}</AnimatePresence>
  {journey&&<main ref={main} tabIndex={-1} className="journey-main">{order.map(s=><div key={s} className="scene-container">{render(s)}</div>)}</main>}
  {journey&&<><div className="chapter-indicator" aria-hidden="true"><span/>{labels[director.active]}</div><footer><Icon name="heart" size={16}/>{content.footer&&<p>{content.footer}</p>}{content.demo&&<small>Демонстрационное наполнение</small>}</footer></>}
  {director.error&&<div className="sequence-error" role="alert"><p>{director.error}</p><button onClick={replay}>Открыть заново</button></div>}
  <AnimatePresence>{lightbox!==null&&<Lightbox key="photo-viewer" photos={content.photos} start={lightbox} origin={lightboxOrigin} onClose={closeLightbox}/>}</AnimatePresence>
 </div></LayoutGroup></GentleContext.Provider></MotionConfig>;
}
export default function App(){
 const [content,setContent]=useState<Content|null>(null),[error,setError]=useState('');
 useEffect(()=>{const controller=new AbortController();fetch(asset('content.json'),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('Файл content.json недоступен');return r.json()}).then(c=>{if(!c.sceneOrder||!c.photos||!c.envelope)throw Error('Неверная конфигурация. Запустите npm run validate.');setContent(c)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>controller.abort()},[]);
 if(error)return <div className="loading-screen"><h1>Не удалось открыть подарок</h1><p>{error}</p><button className="primary-button" onClick={()=>window.location.reload()}>Попробовать снова</button></div>;
 if(!content)return <div className="loading-screen" role="status"><span className="loading-mark"/><p>Бережно открываем подарок…</p></div>;
 return <SceneDirector initialPhase={content.scenes.envelope?'sealed':'journey'}><Experience content={content}/></SceneDirector>;
}
