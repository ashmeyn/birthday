import { useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import type { Content } from '../types';
import { useDirector } from '../SceneDirector';
import { GentleContext, Icon, PhotoImage } from './Shared';
interface Props{content:Content;onGesture:()=>void;onSound:(kind:'seal'|'paper'|'page')=>void}
export default function Envelope({content,onGesture,onSound}:Props){
 const c=content.envelope;const director=useDirector();const gentle=useContext(GentleContext);const [scope,animate]=useAnimate<HTMLDivElement>();const heading=useRef<HTMLHeadingElement>(null);
 const [openingStep,setOpeningStep]=useState('sealed');
 const phase=director.phase;const firstPhoto=content.photos.find(p=>p.scenes.includes('intro'));const duration=(v:number)=>gentle?.015:v;
 useEffect(()=>{if(phase==='letter')heading.current?.focus({preventScroll:true})},[phase]);
 const open=()=>{if(phase!=='sealed')return;onGesture();onSound('seal');void director.run('open-envelope',async s=>{
  director.setPhase('opening');
  setOpeningStep('unsealing');
  const envelopeHeight=scope.current?.querySelector<HTMLElement>('.envelope-object')?.offsetHeight??270;
  const lift=envelopeHeight*.62,drop=envelopeHeight*.44;
  await s.play(animate('.envelope-object',{y:[0,4,0],rotateX:0,rotateZ:0},{duration:duration(.25)}));
  await s.play(animate('.seal-half-left',{x:-19,y:15,rotate:-24,opacity:0},{duration:duration(.45)}));
  await s.play(animate('.seal-half-right',{x:21,y:20,rotate:30,opacity:0},{duration:duration(.2)}));
  await s.play(animate('.opening-caption,.opening-bottom',{opacity:0,y:-12},{duration:duration(.18)}));
  setOpeningStep('flap');
  await s.play(animate('.envelope-flap',{rotateX:90},{duration:duration(.32),ease:'easeIn'}));
  await s.play(animate('.envelope-flap-hinge',{zIndex:1},{duration:.001}));
  await s.play(animate('.envelope-flap',{rotateX:176},{duration:duration(.38),ease:'easeOut'}));
  // Let the viewer see the folded sheet resting inside the open pocket first.
  setOpeningStep('seated');
  await s.wait(gentle?10:450);
  onSound('paper');
  setOpeningStep('extracting');
  await Promise.all([
   s.play(animate('.extracted-sheet',{y:-envelopeHeight*.08},{duration:duration(.25),ease:'easeOut'})),
   s.play(animate('.open-prompt',{opacity:0},{duration:duration(.15)})),
  ]);
  // Paper and shell separate in opposite directions; the front pocket masks the overlap.
  await Promise.all([
   s.play(animate('.extracted-sheet',{y:-lift},{duration:duration(1.05),ease:[.35,.05,.25,1]})),
   s.play(animate('.envelope-shell',{y:drop},{duration:duration(1.05),ease:[.35,.05,.25,1]})),
   s.play(animate('.envelope-shadow',{y:drop*.8,scale:.85,opacity:.3},{duration:duration(1.05)})),
  ]);
  setOpeningStep('free');
  await s.play(animate('.extracted-sheet',{rotateZ:-1.5,scale:1.015,boxShadow:'0 16px 35px rgba(0,0,0,.24)'},{duration:duration(.25)}));
  s.check();director.setPhase('letter');await s.wait(gentle?10:1450);
 });};
 const openAlbum=()=>{if(phase!=='letter')return;onSound('paper');void director.run('enter-album',async s=>{
  director.setPhase('album');window.scrollTo({top:0,behavior:'instant'});
  await s.wait(gentle?30:1150);
  onSound('page');
  await s.play(animate('.portal-cover',{rotateY:-158},{duration:duration(1.35),ease:[.25,.65,.25,1]}));
  await s.play(animate('.portal-camera',{rotateX:0,rotateZ:0,scale:1.05},{duration:duration(.5)}));
  s.check();director.setPhase('journey');await s.wait(gentle?10:950);
 });};
 return <section id="envelope" className={`opening-scene opening-${phase}`} data-opening-step={openingStep} aria-label="Письмо для бабушки"><div className="opening-light" aria-hidden="true"/>
  <div ref={scope} className="opening-stage">
   <AnimatePresence initial={false} mode="popLayout">
   {(phase==='sealed'||phase==='opening')&&<motion.div key="sealed" className="sealed-scene" exit={{opacity:0,filter:gentle?'none':'blur(5px)',transition:{duration:duration(.65)}}}>
    <div className="opening-caption"><span className="eyebrow">{c.eyebrow}</span><h1>{c.title}<br/><em>{c.accent}</em></h1></div>
    <div className="envelope-chamber"><div className="envelope-shadow"/><motion.div className="envelope-object" initial={false} style={{rotateX:5,rotateZ:-3}}>
     <div className="envelope-rear envelope-shell"><div className="envelope-back"/></div>
     <div className="envelope-sheet-path" aria-hidden="true">
      <motion.article className="extracted-sheet paper-surface" layoutId="heirloom-letter" transition={{layout:{duration:duration(.9),ease:[.2,.7,.2,1]}}}><span className="sheet-crease"/></motion.article>
     </div>
     <div className="envelope-front envelope-shell"><div className="envelope-side envelope-side-left"/><div className="envelope-side envelope-side-right"/><div className="envelope-pocket"/><div className="envelope-address"><span>{c.inscription}</span>{c.note&&<small>{c.note}</small>}</div></div>
     <div className="envelope-flap-hinge envelope-shell"><div className="envelope-flap"/></div>
     <button className="wax-seal envelope-shell" onClick={open} disabled={phase!=='sealed'||director.busy} aria-label="Открыть письмо"><span className="seal-half seal-half-left"/><span className="seal-half seal-half-right"/><Icon name="heart" size={22}/></button>
    </motion.div></div>
    <button className="open-prompt" onClick={open} disabled={phase!=='sealed'||director.busy}>{phase==='opening'?'Бережно открываем…':'Коснись печати. Это для тебя.'}</button><div className="opening-bottom">ПИСЬМО ОТ ВНУКА · ДЛЯ ЛЮБИМОЙ БАБУЛИ</div>
   </motion.div>}
   {phase==='letter'&&<motion.div key="letter" className="personal-stage" exit={{opacity:0,scale:.92,rotateX:5,transition:{duration:duration(.5)}}}>
    <motion.article className="personal-letter paper-surface" layoutId="heirloom-letter" transition={{layout:{duration:duration(.95),ease:[.2,.7,.25,1]}}}>
     <motion.div className="personal-letter-content" initial={gentle?false:{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:duration(.9),duration:duration(.5)}}>
      <span className="letter-dateline">{c.inscription}</span><div className="letter-rule"/><h2 ref={heading} tabIndex={-1}>{c.letterTitle}</h2><p>{c.letterText}</p><p className="letter-signature">{content.finale.signature}</p>
      <motion.button layoutId="heirloom-album" className="album-invitation" onClick={openAlbum} disabled={director.busy} transition={{layout:{duration:duration(.9)}}}><span className="mini-book-spine"/><Icon name="leaf" size={23}/><span>{c.continueLabel}</span><small>{content.album.coverSubtitle}</small></motion.button>
     </motion.div>
    </motion.article><span className="personal-footnote">ЕЩЁ НЕСКОЛЬКО СЛОВ И ФОТОГРАФИЙ — ВНУТРИ</span>
   </motion.div>}
   {phase==='album'&&<motion.div key="album" className="album-portal" exit={{opacity:0,transition:{duration:duration(.55)}}}>
    <span className="portal-eyebrow eyebrow">{content.album.eyebrow}</span><div className="portal-camera"><motion.div layoutId="heirloom-album" className="portal-book" transition={{layout:{duration:duration(.85),ease:[.2,.7,.25,1]}}}>
     <div className="portal-page-block"/><div className="portal-page">{firstPhoto&&<motion.div className="portal-photograph" layoutId={`heirloom-photo-${firstPhoto.id}`}><PhotoImage photo={firstPhoto} eager/></motion.div>}</div>
     <div className="portal-cover"><span className="portal-spine"/><span className="cover-inscription"><Icon name="leaf" size={32}/><span>{content.album.coverTitle}</span><small>{content.album.coverSubtitle}</small><i/></span></div>
    </motion.div></div><p className="portal-caption">Бабуль, посмотри, что я собрал.</p>
   </motion.div>}
   </AnimatePresence>
  </div>
 </section>;
}
