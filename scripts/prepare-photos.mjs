import sharp from 'sharp';
import { readdir, mkdir, access } from 'node:fs/promises';
import { resolve, parse, join } from 'node:path';
const [inputArg,outputArg]=process.argv.slice(2);
if(!inputArg||!outputArg){console.error('Использование: npm run prepare:photos -- ./originals ./public/photos/family');process.exit(1)}
const input=resolve(inputArg),output=resolve(outputArg);if(input===output){console.error('Папки оригиналов и результата должны различаться');process.exit(1)}await mkdir(output,{recursive:true});
for(const f of await readdir(input)){if(!/\.(jpe?g|png|heic|tiff?|webp)$/i.test(f))continue;const dest=join(output,`${parse(f).name}.webp`);try{await access(dest);console.warn(`Пропущен существующий файл: ${dest}`);continue}catch{/* new output */}await sharp(join(input,f)).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:86}).toFile(dest);console.log(dest)}
console.log('Оригиналы сохранены. EXIF не переносится; кадрирование и ретушь не применяются.');
