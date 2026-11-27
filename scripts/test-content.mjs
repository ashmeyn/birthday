import { mkdtemp, cp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const directory=await mkdtemp(join(tmpdir(),'birthday-content-'));const script=resolve('scripts/validate-content.mjs');const original=JSON.parse(await readFile('public/content.json','utf8'));
try{
 await cp(resolve('public'),join(directory,'public'),{recursive:true});
 const cases=[['missing file',c=>{c.photos[0].src='photos/does-not-exist.webp'},'Отсутствует файл'],['duplicate photo',c=>{c.photos.push(c.photos[0])},'Повторный id'],['scene order',c=>{c.sceneOrder.reverse()},'должно быть первой'],['invalid card',c=>{c.cards[0].type='unknown'},'неизвестный тип'],['outside public',c=>{c.photos[0].src='../private.jpg'},'локальный относительный путь'],['surprise reference',c=>{c.finale.surprisePhotoId='missing'},'фотография не найдена']];
 for(const [name,change,message] of cases){const c=structuredClone(original);change(c);await writeFile(join(directory,'public/content.json'),JSON.stringify(c));const result=spawnSync(process.execPath,[script],{cwd:directory,encoding:'utf8'});assert.equal(result.status,1,name);assert.ok(result.stderr.includes(message),`${name}: ${result.stderr}`);console.log(`✓ ${name}`)}
 console.log('6 проверок валидатора пройдены.');
}finally{await rm(directory,{recursive:true,force:true})}
