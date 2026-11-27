export type SceneId = 'envelope' | 'intro' | 'memories' | 'portrait' | 'album' | 'wishes' | 'gallery' | 'finale';
export interface Photo { id:string; src:string; alt:string; caption?:string; albumText?:string; scenes:SceneId[]; frame?:'classic'|'polaroid'|'tape'; fit?:'contain'|'cover'; position?:string; }
export interface Wish { id:string; type:'fold'|'envelope'|'popup'|'box'|'gold'|'letter'; title:string; teaser?:string; message:string; signature?:string; }
export interface Content {
 grandmotherName:string; siteTitle:string; footer?:string;
 envelope:{eyebrow:string;title:string;accent:string;subtitle?:string;inscription:string;note?:string;letterTitle:string;letterText:string;continueLabel:string};
 intro:{eyebrow:string;title:string;accent:string;paragraphs:string[];signature?:string;photoNote?:string};
 memories:{eyebrow:string;title:string;accent:string;hint?:string;note?:string};
 portrait:{eyebrow:string;quote:string;caption?:string};
 album:{eyebrow:string;title:string;subtitle?:string;coverTitle:string;coverSubtitle?:string;emptyText:string;continuation?:string};
 wishes:{eyebrow:string;title:string;accent:string;subtitle?:string;inscription?:string}; cards:Wish[];
 gallery:{eyebrow:string;title:string;accent:string;phrase?:string};
 finale:{eyebrow:string;title:string;accent:string;paragraphs:string[];signature?:string;surpriseLabel:string;surpriseTitle:string;surpriseText:string;surprisePhotoId?:string|null};
 photos:Photo[]; sceneOrder:SceneId[]; scenes:Record<SceneId,boolean>;
 effects:{petals:boolean;parallax:boolean;lightweight:boolean};
 sounds?:{enabled:boolean;volume:number};
 music:{enabled:boolean;src:string;loop:boolean;volume:number}; voice:{src:string}; demo:boolean;
}
export const asset = (path:string) => `${import.meta.env.BASE_URL}${path.replace(/^\//,'')}`;
