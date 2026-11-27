import { readFile, writeFile } from 'node:fs/promises';
const config=JSON.parse(await readFile('public/content.json','utf8'));
const palettes=[['#dfd8cb','#7c806d'],['#ddd1c9','#977c72'],['#e6d8bf','#a18b61'],['#d9d6c9','#798170']];
for(const [i,p] of config.photos.entries()){
 const [bg,ink]=palettes[i%palettes.length];const portrait=i===0;const w=portrait?800:1000,h=portrait?1050:780;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><rect x="22" y="22" width="${w-44}" height="${h-44}" fill="none" stroke="${ink}" opacity=".2"/><g transform="translate(${w/2} ${h*.37})" stroke="${ink}" fill="none" stroke-width="2" opacity=".65"><path d="M-10 115C15 44-20-25 12-119M-3 80C-68 70-85 32-85 32-35 25-5 50-3 80M3 45C67 27 84-9 84-9 36-16 7 14 3 45M-1 7C-48-5-65-41-65-41-23-44-2-25-1 7M3-29C47-48 57-78 57-78 24-78 3-61 3-29M5-63C-24-73-34-97-34-97-5-96 5-82 5-63"/><ellipse cx="13" cy="-120" rx="16" ry="24"/><path d="M-9 114C-45 122-55 138-55 138M-9 114C22 128 36 132 36 132"/></g><text x="50%" y="${h*.7}" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="${portrait?34:32}">Место для воспоминания</text><text x="50%" y="${h*.7+45}" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="19">Здесь будет ваша фотография</text></svg>`;
 await writeFile(`public/${p.src}`,svg);
}
console.log('Нейтральные заполнители готовы. Люди и семейные фотографии не генерировались.');
