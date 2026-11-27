// Rebuild only the current local selection; keep text and scene assignments in content.json.
// The source map lives in the ignored design/photo-review folder. Originals are read-only inputs.
import sharp from 'sharp';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
const content=JSON.parse(await readFile('public/content.json','utf8'));
const selection=JSON.parse(await readFile('design/photo-review/selection.json','utf8'));
for(const photo of content.photos){
 const entry=selection.find(item=>item.id===photo.id);
 if(!entry)throw Error(`Не указан оригинал: ${photo.id}`);
 const output=`public/${photo.src}`;await mkdir(dirname(output),{recursive:true});
 await sharp(entry.source).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toFile(output);
 console.log(output);
}
console.log('Копии обновлены. Оригиналы, тексты и распределение сцен не изменялись.');
