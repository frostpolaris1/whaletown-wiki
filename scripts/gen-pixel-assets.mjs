import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = path.join(ROOT, 'public', 'pixel');
fs.mkdirSync(OUT, { recursive: true });

/* ---------- tiny PNG encoder ---------- */
const crcTable = (() => { const t = new Uint32Array(256); for (let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c = c&1 ? 0xedb88320 ^ (c>>>1) : c>>>1; t[n]=c>>>0; } return t; })();
function crc32(buf){ let c=0xffffffff; for (const b of buf) c = crcTable[(c^b)&0xff] ^ (c>>>8); return (c^0xffffffff)>>>0; }
function chunk(type, data){ const len=Buffer.alloc(4); len.writeUInt32BE(data.length); const t=Buffer.from(type); const crc=Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t,data]))); return Buffer.concat([len,t,data,crc]); }
function writePng(file, w, h, rgba){
  const raw = Buffer.alloc((w*4+1)*h);
  for (let y=0;y<h;y++){ raw[y*(w*4+1)]=0; rgba.copy(raw, y*(w*4+1)+1, y*w*4, (y+1)*w*4); }
  const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(w,0); ihdr.writeUInt32BE(h,4); ihdr[8]=8; ihdr[9]=6; ihdr[10]=0; ihdr[11]=0; ihdr[12]=0;
  const png = Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw,{level:9})), chunk('IEND', Buffer.alloc(0))]);
  fs.writeFileSync(file, png);
}
function hex(c){ if(c.length===4) c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]; if(c.length===9){ const n=parseInt(c.slice(1),16); return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255]; } const n=parseInt(c.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255,255]; }
function canvas(w,h,fill='#00000000'){ const b=Buffer.alloc(w*h*4); const [r,g,bl,a]=hex(fill); for(let i=0;i<w*h;i++){ b[i*4]=r;b[i*4+1]=g;b[i*4+2]=bl;b[i*4+3]=a; } return { w,h,data:b }; }
function px(c,x,y,color){ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=c.w||y>=c.h) return; const [r,g,b,a]=typeof color==='string'?hex(color):color; const i=(y*c.w+x)*4; c.data[i]=r;c.data[i+1]=g;c.data[i+2]=b;c.data[i+3]=a; }
function rect(c,x,y,w,h,color){ for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++) px(c,x+xx,y+yy,color); }
function blob(c,color,cx,cy,rx,ry){ for(let y=-ry;y<=ry;y++){ const t=1-(y*y)/((ry+.4)*(ry+.4)); if(t<=0) continue; const hw=Math.max(1,Math.round(rx*Math.sqrt(t))); rect(c,cx-hw,cy+y,hw*2,1,color); } }
function outline(c,color='#3b2a1e'){ const out=canvas(c.w,c.h); const a=(x,y)=> (x<0||y<0||x>=c.w||y>=c.h)?0:c.data[(y*c.w+x)*4+3]; for(let y=0;y<c.h;y++) for(let x=0;x<c.w;x++){ const i=(y*c.w+x)*4; if(c.data[i+3]>40){ out.data[i]=c.data[i]; out.data[i+1]=c.data[i+1]; out.data[i+2]=c.data[i+2]; out.data[i+3]=255; } else if(a(x-1,y)>40||a(x+1,y)>40||a(x,y-1)>40||a(x,y+1)>40){ const col=hex(color); out.data[i]=col[0];out.data[i+1]=col[1];out.data[i+2]=col[2];out.data[i+3]=255; } } return out; }
function ascii(rows, pal){ const w=Math.max(...rows.map(r=>r.length)), h=rows.length; const c=canvas(w,h); rows.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const col=pal[row[x]]; if(col) px(c,x,y,col); } }); return c; }
function blit(dst, src, x, y){ for(let yy=0;yy<src.h;yy++) for(let xx=0;xx<src.w;xx++){ const i=(yy*src.w+xx)*4; if(src.data[i+3]>0) px(dst, x+xx, y+yy, '#'+src.data[i].toString(16).padStart(2,'0')+src.data[i+1].toString(16).padStart(2,'0')+src.data[i+2].toString(16).padStart(2,'0')); } }
function scaleNearest(c, k){ const out=canvas(c.w*k,c.h*k); for(let y=0;y<c.h;y++) for(let x=0;x<c.w;x++){ const i=(y*c.w+x)*4; const col=[c.data[i],c.data[i+1],c.data[i+2],c.data[i+3]]; for(let yy=0;yy<k;yy++) for(let xx=0;xx<k;xx++){ const j=((y*k+yy)*out.w+(x*k+xx))*4; out.data[j]=col[0];out.data[j+1]=col[1];out.data[j+2]=col[2];out.data[j+3]=col[3]; } } return out; }
function hash(x,y,s=0){ let h=(x*374761393+y*668265263+s*1442695041)>>>0; h=((h^(h>>>13))*1274126177)>>>0; return ((h^(h>>>16))>>>0)/4294967295; }
function rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }

/* ---------- pixel frames (same ring algorithm as official UI) ---------- */
function frameCanvas(rings, fill, rivet=null){
  const n=rings.length, size=n*2+2; const c=canvas(size,size,fill);
  rings.forEach((r,i)=>{ const [tl,br]=Array.isArray(r)?r:[r,r]; const s=size-i*2;
    rect(c,i,i,s,s,br); rect(c,i,i,s-1,s-1,tl); rect(c,i+1,i+1,s-2,s-2,fill);
    if(tl!==br){ rect(c,i+s-1,i,1,1,br); rect(c,i,i+s-1,1,1,tl); }
  });
  if(rivet){ for(const [x,y] of [[2,2],[size-3,2],[2,size-3],[size-3,size-3]]) px(c,x,y,rivet); }
  return c;
}
const ink='#3b2a1e';
const frames = {
  wood: frameCanvas([ink,['#e2ab6c','#8a4f25'],'#b97a41','#b97a41',['#8a4f25','#e2ab6c'],ink,['#d9c08c','#fff6dc']], '#f6e7c1', '#f4c53c'),
  paper: frameCanvas([ink,['#fff8e2','#d9c08c'],'#f6e7c1','#f6e7c1'], '#f6e7c1'),
  slot: frameCanvas([ink,['#b89658','#fff3cf'],'#e9d3a1'], '#e9d3a1'),
  dark: frameCanvas(['#1b120b',['#7a5a3c','#3b2a1e'],'#4a3323'], '#4a3323'),
  btn: frameCanvas([ink,['#f0c080','#8a4f25'],'#c98a4b','#c98a4b'], '#c98a4b'),
  btnOn: frameCanvas([ink,['#b8862e','#fff0b8'],'#f0c24e','#f0c24e'], '#f0c24e'),
};
function dataUrl(c){ const tmp='/tmp/_frame_tmp.png'; writePng(tmp,c.w,c.h,c.data); return 'data:image/png;base64,'+fs.readFileSync(tmp).toString('base64'); }
const frameLines = [':root {'];
for (const [k,v] of Object.entries(frames)) frameLines.push('  --f-' + k + ': url("' + dataUrl(v) + '");');
frameLines.push('}', '');
fs.writeFileSync(path.join(ROOT,'src','styles','pixel-frames.css'), frameLines.join('\n'));

/* ---------- pixel icons ---------- */
const PAL = {
  k:'#3b2a1e', w:'#fffaf0', r:'#d94a43', R:'#a8322f', g:'#f4c53c', G:'#c8922a', L:'#ffe88c', n:'#32923f', N:'#226b34',
  b:'#4d7bb5', B:'#375d8f', o:'#f29a2e', t:'#b97a41', T:'#96592c', c:'#f3e2ba', C:'#bfa474', s:'#aab2c0', S:'#e6ebf2',
  p:'#f08fa8', y:'#ffe07a', u:'#8fd0e6', U:'#58aed0', d:'#6c6a74', v:'#9b5cc0', e:'#ffffff', m:'#8a5a3a', f:'#ffe9c2'
};
const ICONS = {
  fruit: ['......kk....','.....kNk....','..kkknkkk...','.krrrkrrrk..','krwrrrrrrRk.','krwrrrrrrRk.','krrrrrrrrRk.','krrrrrrrRRk.','.krrrrrRRk..','..kRRRRRk...','...kkkkk....'],
  coin: ['...kkkkkk...','..kgggggGk..','.kgLLggggGk.','kgLggkkggGGk','kgLgkggkgGGk','kgggkggggGGk','kgggkggkgGGk','kggggkkggGGk','.kgggggGGGk.','..kGGGGGGk..','...kkkkkk...'],
  ticket: ['............','.kkkkkkkkkk.','kccccckcccck','kcbbbcwcbbck','.kcccckcccck','.kcbbbwcbbck','kccccckcccck','kcbbccwcbcck','kccccckcccck','.kkkkkkkkkk.','............'],
  backpack: ['....kkkk....','...kT..Tk...','..kkkkkkkk..','.ktttttttTk.','.ktkkkkkktk.','.ktcccccCtk.','kktckkkcCtkk','ktktcccCCtkT','ktkttttttTkT','.kTTTTTTTTk.','..kkkkkkkk..'],
  heart: ['............','..kk...kk...','.krrk.krrk..','krwrrkrrrRk.','krwrrrrrrRk.','krrrrrrrrRk.','.krrrrrrRk..','..krrrrRk...','...krrRk....','....kRk.....','.....k......'],
  megaphone: ['............','........kk..','......kkok.k','....kkoook..','kkkkooooook.','kwwooooooookk','kwwooooooook','kkkkooooook.','.kTkkkoook..','.kTk..kkok.k','.kkk....kk..'],
  hammer: ['............','..kkkkkkk...','.kSSSSSSsk..','.kSsssssssk.','.kkkktkkksk.','....ktk.kk..','....ktk.....','....ktk.....','....ktk.....','....kTk.....','....kkk.....'],
  crate: ['............','kkkkkkkkkkkk','ktttttttttTk','ktkTTTTTTktk','ktTkttttkTtk','ktTtkttktTtk','ktTttkkttTtk','ktTtkttktTtk','ktTkttttkTtk','ktkTTTTTTktk','kkkkkkkkkkkk'],
  parcel: ['............','.kkkkkkkkkk.','kcccckrkcccCk','kcccckrkcccCk','kkkkkkrkkkkk','krrrrrrrrrrk','kkkkkkrkkkkk','kcccckrkcccCk','kcccckrkcccCk','kCCCCkRkCCCCk','.kkkkkkkkkk.'],
  road: ['............','.....kk.....','....kook....','....kook....','...kwwwwk...','...koooook..','..koooooook.','..kwwwwwwwk.','.kooooooooook','kkkkkkkkkkkkk','kTTTTTTTTTTTk'],
  bell: ['.....kk.....','....kggk....','...kgLggk...','..kgLgggGk..','..kgLgggGk..','..kgLgggGk..','.kgLgggggGk.','kgggggggggGk','kkkkkkkkkkkk','....kGGk....','.....kk.....'],
  trophy: ['.kkkkkkkkkk.','kkgLggggGGkk','k.kgLgggGk.k','kkkgLgggGkkk','..kgLgggGk..','...kgggGk...','....kgGk....','....kgGk....','...kkggkk...','..kTTTTTTk..','..kkkkkkkk..'],
  paper: ['............','kkkkkkkkkkk.','kwwwwwwwwwkk','kwkkkkkkkwkck','kwwwwwwwwwkck','kwkkkwkkkwkck','kwkkkwwwwwkck','kwkkkwkkkwkck','kwwwwwwwwwkck','kkkkkkkkkkkck','.kkkkkkkkkkk.'],
  scroll: ['............','.kkkkkkkkk..','kcckccccccCk','kCCkcccccccCk','.kkkckkkkcCk','...kcccccck.','...kckkkcck.','...kcccccck.','.kkkckkcccckk','kccckccccCkCk','.kkkkkkkkkkk.'],
  person: ['....kkkk....','...kTTTTk...','..kTccccTk..','..kckcckck..','..kccccck...','...kkcckk...','..kbbbbbbk..','.kbbbbbbbbk.','.kbbbbbbbbk.','.kcbbbbbbck.','..kkkkkkkk..'],
  map: ['............','kkkk..kkkk..','knnnkkccckkk','knnnnkccccbk','knnNnkccrcbk','knnnnkcccbbk','knNnnkcccbbk','knnnnkcccbbk','knnnkkccckbk','kkkk..kkkkkk','............'],
  whale: ['............','.......k.k..','........k...','...kkkkk...k','..kbbbbbkkkbk','.kbwkbbbbbbBk','kbbbbbbbbbBk.','kSSSbbbbbBk..','.kSSSSSSkk...','..kkkkkk.....','............'],
  sprout: ['............','..kkk..kkk..','.knnnkknnNk.','.knnnnnnnNk.','..knnnNNNk..','...kkkNkk...','.....kNk....','.....kNk....','..kkkkTkkkk.','.kTtTtttTtTk','..kkkkkkkkk.'],
  sun: ['.....g......','.g...g...g..','..g.....g...','....kkkk....','...kLLggk...','gg.kLgggk.gg','...kggggk...','...kgggGk...','....kkkk....','..g.....g...','.g...g...g..'],
  moon: ['............','....kkkk....','...kSSSk....','..kSSSk.....','.kSSSk......','.kSSsk......','.kSSsk....k.','.kSsssk..kk.','..kssskkksk.','...kssssssk.','....kkkkkk..'],
  pot: ['...w..w.....','....w..w....','..kkkkkkkk..','.kssssssssk.','kkSSSSSSSSkk','kskkkkkkkksk','.kssSSssssk.','.kssssssssk.','..kssssssk..','...koorrk...','..kkkkkkkk..'],
  chart: ['............','.k........k.','.k...k..r.k.','.k..knk.rk..','.k.k.nkrrk..','.k.k.nkrrk..','.k.k.nk.rk..','.krr..k..k..','.krr........','.kkkkkkkkkk.','............'],
  book: ['............','.kkkkk.kkkk.','kcwwkckccCk.','kcwcckcccCk.','kccwckccCCk.','kccwckccCCk.','kccwckccCCk.','kccwckccCCk.','kccwckccCCk.','kcccCkccCCk.','.kkkk.kkkk..'],
  compass: ['...kkkkkk...','..kgggggGk..','.kgGwwwwwGk.','kggwkkkwwGGk','kgwkrrrkwGGk','kgwkrRrkwGGk','kgwkkrrkwGGk','kggwwkkwGGGk','.kgGwwwwGGk.','..kGGGGGGk..','...kkkkkk...'],
  robot: ['...kkkkkk...','..kSSSSSSk..','.kSkkSSkkSk.','.kSSrrrrSSk.','.kSSSSSSSSk.','.kkkkkkkkkk.','kSSkbbbbkSSk','kSSkbbbbkSSk','.kkkbBBbkkk.','..kSkkkkSk..','..kk....kk..'],
  warning: ['.....kk.....','....kggk....','...kgLggk...','...kgkkGk...','..kgLkkGGk..','..kgLkkGGk..','.kgLLkkGGGk.','.kgLLkkGGGk.','kggLLkkGGGGk','kgGGGGGGGGGk','kkkkkkkkkkkk'],
  search: ['............','..kkkkk.....','.kcccccK....','kcckkkcck...','kcwkkkcck...','kcckkkcck...','kcccccccck..','.kccccckkkk.','..kkkkk...kk','............','............'],
  clock: ['....kkkk....','..kkcccckk..','.kcccccccck.','kcccwkkcccck','kcccwkccccCk','kcccwkccccCk','kcccwwkkcccCk','kccccccwcccCk','.kccccwcCCk.','..kkcccckk..','....kkkk....'],
  shield: ['............','.kkkkkkkkkk.','kbbbbbbbbBBk','kbwbbbbbbBBk','kbwbbkbbbBBk','kbwbbkbbbBBk','kbbbbkbbbBBk','.kbbbbbbBBk.','..kbbbbbBk..','...kbbBBk...','....kkkk....'],
  leaf: ['............','......kkkk..','....kknnnnk.','...knnnnnNk.','..knnNnnNk..','..knNnnNk...','.knnNnNk....','.knnNkk.....','knnNk.......','knkk........','kk..........'],
  fromage: ['............','...kkkkkk...','..kgggggGk..','.kgLggggGGk.','kgLggkkggGGk','kgggggkkGGGk','kgggkkggGGGk','kgggggggGGGk','.kGGGGGGGGk.','..kkkkkkkk..','............'],
  fish: ['............','.....kk.....','...kkbbkk...','..kbbbbbbk..','.kbwkbbbbbk.','kbbwkbbbbbbk','.kbbbbbbbbbk','..kbbbbbbk..','...kkbbkk...','.....kk.....','............'],
  rubber: ['............','....kkkk....','..kknnnnkk..','.knnnnnnnnk.','knnnNnnnnnnk','knnNnNnnnnnk','knnnNnnnnnnk','.knnnnnnnnk.','..kkkTkkkk..','....kTk.....','....kkk.....'],
  ore: ['............','...kkkkkk...','..kSSSSSSk..','.kSsssssssk.','kSssgGsssssk','kssgLgsssssk','ksssssgGsssk','kssssggssssk','.kssssssssk.','..kkkkkkkk..','............'],
  wood: ['............','...kkkkkkk..','..kttttttTk.','.ktTttttttTk','ktttkkkkttTk','ktTtkttkttTk','kttTkttkTtTk','ktTtkttktTtk','kttTkttkTtTk','.kTTkTTTTTk.','..kkkkkkkk..'],
  salt: ['............','.....kk.....','....kwwk....','...kwwwwk...','..kwwkwwwk..','..kwkwwwwk..','.kwwwwkwwwk.','.kwkwwwwwwk.','kwwwwwwkwawk','kwwwwwwwwwwk','kkkkkkkkkkkk'],
  seed: ['............','.....kk.....','....knnk....','...knNnnk...','...knnnnk...','...kknnkk...','....kkkk....','...kTttTk...','....kTk.....','.....k......','............'],
  house: ['.....kk.....','....krrk....','...krrrrk...','..krrrrrrk..','.kkkkkkkkkk.','kcwkkkkkkck.','kcwkcwwkckck','kcwkcwwkckck','kcwkcccckcck','kkkkkkkkkkkk','............'],
  star: ['.....kk.....','....kggk....','....kggk....','kkkkkggkkkkk','kggggggggGGk','.kggggggGGk.','..kggggGGk..','..kggkkGGk..','.kggk..kGGk.','.kkk....kkk.','............'],
  swap: ['............','..kkkkkkkk..','.kgggggggGk.','.kkkkkkkkkk.','...kkkk..k..','..krrrrk.kk.','.krrrrrrkk..','.kkkkkkkk...','............','............','............'],
};
for (const [name, rows] of Object.entries(ICONS)) {
  const c = ascii(rows, PAL);
  writePng(path.join(OUT, name+'.png'), c.w, c.h, c.data);
}
{
  const c = canvas(32,32,'#2b72b8'); rect(c,0,0,32,3,'#3f6f9f'); rect(c,0,29,32,3,'#1b4f86');
  const w = ascii(ICONS.whale, PAL);const s = scaleNearest(w,2); blit(c,s,5,4);
  for(const [x,y] of [[1,1],[30,1],[1,30],[30,30]]) rect(c,x,y,1,1,'#f4c53c');
  writePng(path.join(OUT,'logo.png'), 32,32,c.data);
}

/* ---------- crop sprites ---------- */
const CROPS = {
  WHEAT:['grain','#e8c24a','#c2922a'], POTATO:['bush','#5aa83a','#c9a06a'], TOMATO:['bush','#4f9a3c','#e2463a'],
  SUGARCANE:['tall','#8ac85a','#5a9a3a'], CORN:['tall','#f4d04a','#b8872a'], CARROT:['bush','#5aa83a','#f08a2a'],
  DAISY:['flower','#ffffff','#f4c53c'], WOOD:['tree','#3a9a48','#7c4b24'], HERB:['bush','#3f8a5a','#9ae0b0'],
  BAMBOO:['tall','#a8d86a','#6aa83a'], STRAWBERRY:['bush','#58b04a','#e8345a'], APPLE:['tree','#4aa848','#e0403a'],
  SUNFLOWER:['bigflower','#f8c830','#7a4a22'], TEA_LEAF:['bush','#58a848','#c8e07a'], LAVENDER:['flower','#a070e0','#e0c8f8'],
  RUBBER_TREE:['tree','#2f8a48','#f0e2be'], PUMPKIN:['gourd','#f08a2a','#c05f18'], COFFEE_BEAN:['bush','#3f7a3a','#a8482a'],
  ROSE:['flower','#e8405a','#ffb0c0'], TULIP:['flower','#f08fa8','#f4c53c'], ORCHID:['flower','#c084f0','#fff0a8'],
  WHALE_BLOSSOM:['bigflower','#6cc8f0','#2c4a7c']
};
function drawCrop(code){
  const [kind,c1,c2] = CROPS[code] || ['bush','#58b04a','#f4c53c'];
  const c = canvas(24,22); const stem='#3f8a3a', leaf='#58b04a', leafL='#8ad862'; const R=(x,y,w,h,col)=>rect(c,x,y,w,h,col);
  if(kind==='grain'){ for(const x of [4,7,10,13,16,19]){ R(x,10,1,8,c2); R(x-1,5,3,5,c1); R(x,5,1,2,'#fff0a8'); } }
  else if(kind==='tall'){ for(const x of [4,8,12,16,20]){ R(x,3,2,15,c2); R(x,3,1,15,c1); for(let y=6;y<16;y+=4) R(x,y,2,1,'#3f7a2a'); R(x-2,3,2,1,c1); R(x+2,2,2,1,c1); R(x-2,8,2,1,c1); } }
  else if(kind==='flower'){ for(const x of [5,11,17]){ R(x,11,1,7,stem); R(x+1,14,2,1,leaf); R(x-1,7,3,3,c1); R(x,6,1,5,c1); R(x-2,8,5,1,c1); R(x,8,1,1,c2); } }
  else if(kind==='bigflower'){ for(const x of [7,15]){ R(x,8,1,10,stem); R(x+1,12,3,2,leaf); R(x-3,14,3,2,leaf); blob(c,c1,x+1,6,4,4); blob(c,c2,x+1,6,2,2); } }
  else if(kind==='gourd'){ R(3,12,15,3,leaf); R(5,11,4,1,leafL); for(const x of [7,14]){ blob(c,c2,x,15,4,3); blob(c,c1,x,14,3,3); R(x-2,13,1,2,'#ffd08a'); R(x,11,1,1,stem); } }
  else if(kind==='tree'){ R(10,11,3,8,'#7c4b24'); R(12,11,1,8,'#5a3418'); blob(c,'#226b34',11,9,8,5); blob(c,c1,11,7,6,5); blob(c,leafL,9,5,3,2); for(const [x,y] of [[7,8],[13,6],[11,10],[15,9]]){ R(x,y,2,2,c2); R(x,y,1,1,'#fff4d6'); } }
  else { for(const x of [4,9,14,19]){ blob(c,'#3f7a3a',x,15,4,4); blob(c,c1,x,14,3,3); R(x-1,11,2,1,leafL); } for(const [x,y] of [[4,12],[8,15],[11,11],[15,13],[13,16],[6,16],[18,15]]){ R(x,y,2,2,c2); R(x,y,1,1,'rgba(255,255,255,0.6)'); } }
  return outline(c);
}
for (const code of Object.keys(CROPS)) { const c=drawCrop(code); writePng(path.join(OUT,'crop-'+code+'.png'), c.w,c.h,c.data); }
const DISHES = ['CORN_CAKE','FIELD_BREAD','ROASTED_POTATO','FRUIT_JAM_PIE','HEARTY_STEW','HERB_TEA','LAVENDER_BREW','SPICED_PALATE_TEA','VOYAGER_BENTO','WHALE_BELLY_SOUP','WHALE_COFFEE','ABYSSAL_WHALE_BANQUET','ARTISAN_ELIXIR_FEAST','PUMPKIN_FEAST','WHALE_BLOSSOM_ELIXIR'];
for (const code of DISHES) {
  const c = canvas(24,22);
  const isDrink = /TEA|COFFEE|BREW/.test(code); const isPie = /PIE|CAKE/.test(code); const isBread = /BREAD|BENTO/.test(code); const isStew = /STEW|SOUP|FEAST|BANQUET|ELIXIR/.test(code);
  if(isDrink){ rect(c,5,9,14,10,'#f3e2ba'); rect(c,5,9,14,2,'#bfa474'); rect(c,7,11,10,5,'#8a5a3a'); rect(c,19,11,3,5,'#f3e2ba'); rect(c,6,19,12,2,'#bfa474'); for(const x of [9,13]) rect(c,x,4,1,4,'#fffaf0'); }
  else if(isPie){ blob(c,'#bfa474',12,14,9,5); blob(c,'#e8c24a',12,13,7,4); blob(c,'#d94a43',12,12,4,2); rect(c,4,16,16,2,'#8a5a3a'); }
  else if(isBread){ blob(c,'#c98a4b',12,14,8,5); blob(c,'#e8b06a',12,13,6,3); rect(c,5,17,14,2,'#8a5a3a'); for(const x of [8,11,14]) rect(c,x,11,1,3,'#fff0b8'); }
  else { blob(c,'#bfa474',12,15,9,5); blob(c,'#f3e2ba',12,13,7,3); blob(c, isStew?'#c8473a':'#58b04a',12,12,5,2); blob(c,'#f4c53c',10,11,2,1); rect(c,6,19,12,1,'#8a5a3a'); }
  for(const x of [8,12,16]) rect(c,x,3,1,1,'#fffaf0');
  const o=outline(c); writePng(path.join(OUT,'dish-'+code+'.png'), o.w,o.h,o.data);
}

/* ---------- sea tile ---------- */
{
  const c=canvas(48,48,'#2b72b8'); 
  for(let y=0;y<48;y++) for(let x=0;x<48;x++){ const h=hash(x,y,3); if(h>0.965) px(c,x,y,'#3f97d6'); else if(h<0.025) px(c,x,y,'#2f7fc4'); }
  for(const [x,y] of [[4,8],[5,8],[6,8],[28,20],[29,20],[30,20],[31,20],[10,38],[11,38],[38,40],[39,40],[40,40]]) px(c,x,y,'#74bdea');
  writePng(path.join(OUT,'sea-tile.png'),48,48,c.data);
}

/* ---------- world map hero illustration ---------- */
{
  const W=320,H=320; const c=canvas(W,H,'#2b72b8');
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const h=hash(x,y,9); if(h>0.985) px(c,x,y,'#3f97d6'); else if(h<0.012) px(c,x,y,'#2f7fc4'); }
  for(let i=0;i<26;i++){ const x=Math.floor(hash(i,2,1)*W), y=Math.floor(hash(i,3,1)*(H-14)); rect(c,x,y,4,1,'#74bdea'); }
  const ix=18,iy=20,iw=284,ih=274;
  rect(c,ix,iy,iw,ih,'#8f7550'); rect(c,ix+2,iy+2,iw-4,ih-4,'#e8d29d'); rect(c,ix+6,iy+6,iw-12,ih-12,'#6fae4e');
  const bs=36, gap=4, ox=ix+10, oy=iy+10;
  const specialties=[['ORE','0,0'],['ORE','1,1'],['ORE','2,2'],['WOOD','4,2'],['WOOD','5,1'],['WOOD','6,0'],['WOOD','6,4'],['SALT','2,4'],['SALT','1,5'],['SALT','0,6'],['SALT','4,6'],['FRUIT','3,2'],['FRUIT','3,5'],['FRUIT','3,0'],['FRUIT','2,6']];
  const spMap = new Map(specialties.map(([sp,id]) => [id, sp]));
  for(let i=0;i<7;i++){
    const rx=ox+i*(bs+gap)-gap/2, ry=oy+i*(bs+gap)-gap/2;
    rect(c,rx,oy-4,gap,ih-20,'#c2a878'); rect(c,ox-4,ry,iw-20,gap,'#c2a878');
    for(let y=oy;y<oy+ih-20;y+=4) px(c,rx+1,y,'#8f7550');
    for(let x=ox;x<ox+iw-20;x+=4) px(c,x,ry+1,'#8f7550');
  }
  for(let by=0;by<7;by++) for(let bx=0;bx<7;bx++){
    const x=ox+bx*(bs+gap), y=oy+by*(bs+gap); const sp=spMap.get(bx+','+by); const center=(bx===3&&by===3);
    let base = sp==='ORE'?'#a9a3a0': sp==='WOOD'?'#4f934a': sp==='SALT'?'#cfe1e6': sp==='FRUIT'?'#79ad4d': center?'#d8c690':'#6aa64b';
    rect(c,x,y,bs,bs,hash(bx,by,5)>0.5?'#5f9e48':'#63a34b');
    if(!center && sp) rect(c,x+2,y+2,bs-4,bs-4,base);
    const r=rng(bx*31+by*17+7);
    if(sp==='WOOD' || (!sp && !center)){ for(let i=0;i<4;i++){ const tx=x+3+Math.floor(r()*(bs-10)), ty=y+4+Math.floor(r()*(bs-12)); rect(c,tx,ty+4,2,3,'#6e3f1e'); blob(c,r()>0.5?'#2a7a4a':'#226b34',tx+1,ty+2,3,3); px(c,tx,ty-1,'#58bb52'); } }
    if(sp==='ORE'){ for(let i=0;i<2;i++){ const tx=x+4+Math.floor(r()*(bs-16)), ty=y+8+Math.floor(r()*(bs-16)); blob(c,'#6c6a74',tx+5,ty+5,5,4); blob(c,'#b7b5ba',tx+4,ty+4,4,3); rect(c,tx+3,ty+3,2,2,'#f0a23c'); px(c,tx+4,ty+4,'#ffd27a'); rect(c,tx+6,ty+6,2,2,'#ffd27a'); } }
    if(sp==='SALT'){ for(let i=0;i<2;i++){ const tx=x+5+Math.floor(r()*(bs-16)), ty=y+10+Math.floor(r()*(bs-18)); rect(c,tx+2,ty+4,6,3,'#a9bac6'); rect(c,tx+3,ty+2,4,4,'#f6f8f6'); rect(c,tx+4,ty,2,3,'#ffffff'); } }
    if(sp==='FRUIT'){ for(let i=0;i<2;i++){ const tx=x+6+Math.floor(r()*(bs-18)), ty=y+8+Math.floor(r()*(bs-16)); rect(c,tx+3,ty+6,2,4,'#7c4b24'); blob(c,'#2f7a3a',tx+4,ty+4,4,4); rect(c,tx+2,ty+3,2,2,'#d94a43'); rect(c,tx+5,ty+5,2,2,'#f29a2e'); } }
    if(center){
      rect(c,x+3,y+3,bs-6,bs-6,'#d9c9a2');
      for(let yy=y+6;yy<y+bs-4;yy+=6) for(let xx=x+6;xx<x+bs-4;xx+=6) px(c,xx,yy,'#b09c74');
      rect(c,x+7,y+5,9,8,'#c8553f'); rect(c,x+8,y+4,7,2,'#e27a5f'); rect(c,x+8,y+9,7,4,'#f3e2ba'); rect(c,x+10,y+10,2,3,'#8a5a3a');
      rect(c,x+20,y+18,10,10,'#4d7bb5'); rect(c,x+21,y+17,8,2,'#77a2d6'); rect(c,x+22,y+22,3,3,'#ffe07a'); rect(c,x+26,y+22,3,3,'#ffe07a');
      rect(c,x+13,y+20,5,5,'#f3e2ba'); rect(c,x+14,y+21,3,3,'#8fd0e6');
    }
    rect(c,x,y,bs,1,'#4a7f3a'); rect(c,x,y+bs-1,bs,1,'#3e6f31');
  }
  const whale = ascii(ICONS.whale,PAL); blit(c, scaleNearest(whale,2), 2, 232);
  rect(c,262,4,26,12,'#8a5a3a'); rect(c,266,0,4,10,'#f3e2ba'); rect(c,272,1,16,7,'#fffaf0'); rect(c,270,7,20,2,'#c8922a');
  rect(c,4,4,20,10,'#8a5a3a'); rect(c,8,1,3,8,'#f3e2ba');
  writePng(path.join(OUT,'world-map.png'), W,H,c.data);
}
console.log('generated pixel assets:', fs.readdirSync(OUT).length, 'files');
