import { useContext, useState } from 'react';
import type { Content, Wish } from '../types';
import { useDirector } from '../SceneDirector';
import { GentleContext, Icon, Reveal, SectionTitle } from './Shared';
function WishCard({card,inscription,onSound}:{card:Wish;inscription?:string;onSound:(kind:'seal'|'paper'|'page')=>void}){
 const[open,setOpen]=useState(false),director=useDirector(),gentle=useContext(GentleContext);
 const toggle=()=>{void director.run(`wish-${card.id}`,async s=>{onSound('paper');setOpen(v=>!v);await s.wait(gentle?10:850)})};
 return <article className={`wish-item wish-${card.type} ${open?'wish-open':''}`}>
  <button className="wish-trigger" disabled={director.busy} aria-expanded={open} aria-controls={`message-${card.id}`} onClick={toggle}>
   <span className="wish-object" aria-hidden="true"><span className="wish-base"/><span className="wish-inside"><Icon name="heart" size={30}/></span><span className="wish-flower"><i/><i/><i/><i/><i/><i/></span><span className="wish-panel"/><span className="wish-lid"/><span className="wish-ribbon"/><span className="wish-seal"><Icon name={card.type==='gold'?'leaf':'heart'} size={24}/></span>{inscription&&<span className="wish-scribble">{inscription}</span>}</span>
   <span className="wish-title">{card.title}</span>{card.teaser&&<span className="wish-teaser">{card.teaser}</span>}<span className="wish-action">{open?'Сложить обратно':'Открыть пожелание'} <span aria-hidden="true">{open?'−':'+'}</span></span>
  </button>
  <div className="wish-message paper-surface" id={`message-${card.id}`} hidden={!open}><p>{card.message}</p>{card.signature&&<span className="letter-signature">{card.signature}</span>}</div>
 </article>;
}
export default function Wishes({content,onSound}:{content:Content;onSound:(kind:'seal'|'paper'|'page')=>void}){return <section id="wishes" className="wishes-scene scene-pad"><SectionTitle {...content.wishes}/><div className="wishes-grid">{content.cards.map((card,i)=><Reveal key={card.id} delay={i%3*.08} variant={i%2?'unfold':'focus'}><WishCard card={card} inscription={content.wishes.inscription} onSound={onSound}/></Reveal>)}</div></section>}
