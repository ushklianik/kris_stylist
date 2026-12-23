// Весь ролик: node movie.mjs voice|silent → out/kris-stories-*.mp4
// CHROME=путь к chrome-headless-shell; ONLY=2:1.5,3:2 — кадры сцена:секунда для проверки
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pw from '/opt/homebrew/lib/node_modules/@playwright/cli/node_modules/playwright-core/index.js';
import { P, L, E, f, rr, seed, mane, front, crown } from './characters/draw.mjs';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const FPS=30, MODE=process.argv[2]??'voice';
const HC=['#33201b','#4a2e27','#231311'],HL='#8a6152', G=x=>`<g filter="url(#p)">${x}</g>`;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=x=>1-(1-x)**3, io=x=>x*x*(3-2*x), back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;


// ---------- озвучка: файл, сдвиг внутри сцены, длина сцены ----------
const SC=[
 {v:1,V:.95,d:5.3,cap:[[0,1.8,['Привет, я Крис,','стилист']],[1.82,99,['Собрала всё о своей','работе в одном месте']]]},
 {v:2,V:.45,d:6.7,cap:[[0,1.1,['Нажмите на ссылку,']],[1.12,2.4,['откроется Telegram,']],[2.44,4.1,['а там кнопка','«Открыть»']],[4.2,99,['Устанавливать','ничего не нужно']]]},
 {v:3,V:.45,d:5.7,cap:[[0,1.85,['В разделе «Обо мне»','мой путь:']],[1.88,3.02,['съёмки, показы']],[3.05,99,['и больше пятисот','клиентов']]]},
 {v:4,V:.45,d:6.9,cap:[[0,3.0,['Разбор гардероба,','капсула и шопинг']],[3.1,99,['Онлайн или вживую,','в Минске и Гомеле']]]},
 {v:5,V:.45,d:5.9,cap:[[0,2.35,['До конца года','новогодняя рулетка!']],[2.42,99,['Крутите и узнайте,','в чём встречать праздник']]]},
 {v:6,V:.45,d:7.4,cap:[[0,1.45,['Не Ваш образ?']],[1.55,3.05,['Крутите ещё!']],[3.12,5.05,['А под ним Вас','ждёт подарок']],[5.1,99,['Сотрите фольгу']]]},
 {v:7,V:.6,d:5.2,cap:[[0,1.0,['Ссылка вот здесь']],[1.04,99,['Заходите, буду','рада Вас видеть!']]]},
];
let acc=0;for(const c of SC){c.t0=acc;acc+=c.d;
 const pcm=execFileSync('ffmpeg',['-v','error','-i',`audio/v${c.v}.mp3`,'-f','s16le','-ac','1','-ar','16000','-'],{maxBuffer:1e8});
 const a=new Int16Array(pcm.buffer.slice(pcm.byteOffset,pcm.byteOffset+(pcm.length&~1)));
 const rms=t=>{const i=Math.round((t-c.V)*16000);let s=0;for(let k=Math.max(0,i-420);k<Math.min(a.length,i+420);k++)s+=a[k]**2;return Math.sqrt(s/840)};
 let pk=0;for(let t=0;t<c.d;t+=.02)pk=Math.max(pk,rms(t));c.talk=t=>MODE==='voice'?clamp(rms(t)/pk*1.5)**.8:0}
const TOTAL=acc;
seed(41);
const hairBack=G(mane(270,180,200,500,1.8,HC,HL,10));
const hairFront=G(front(270,220,100,410,1.8,HC,HL,10))+G(crown(270,176,276,110,366,1.8,HC,HL,10));
const torso=G(P('M234 470H308V600L326 650L272 720L218 650L234 600Z','#cf9478'))
 +G(P('M128 660C168 616 222 600 240 592L272 700L304 592C322 600 376 616 414 660C428 720 410 800 392 860C396 960 410 1040 420 1100H122C132 1040 146 960 150 860C132 800 114 720 128 660Z','#8c1a30'))
 +G(P('M240 586L182 656L216 686L200 706L272 850L272 700Z','#b52c48'))+G(P('M304 586L362 656L328 686L344 706L272 850L272 700Z','#9c2039'));
const armL=G(P('M150 640C112 652 96 700 88 760L80 900H142L152 780C160 740 172 700 176 670Z','#a0213a'));
const fingers=`<g filter="url(#q)">`+L('M-30 -6V30M-9 -10V36M12 -10V34M32 -4V27','#ecbb9d',19)+'</g>';
const face=G(P('M172 380C166 280 210 246 270 246C332 246 374 282 368 380C362 468 322 530 270 532C218 530 178 468 172 380Z','#ecbb9d'))
 +P('M270 246C332 246 374 282 368 380C362 468 322 530 270 532C300 480 318 440 300 400C290 350 300 300 270 246Z','#dda283','opacity=".7"')
 +E(206,446,22,13,'#e27f78','opacity=".5"')+E(334,446,22,13,'#d86d68','opacity=".5"')+E(212,462,2.6,2.6,'#8a5546')+E(336,426,2.6,2.6,'#8a5546')
 +L('M264 396C260 420 250 436 254 442Q264 450 276 443','#b97558',4);
const hand=P('M-24 6C-30 -22 -22 -44 0 -46C24 -46 32 -22 24 8Z','#ecbb9d')+L('M-17 -34L-29 -76M-5 -42L-9 -92M9 -42L14 -88M20 -32L34 -68M22 -8L44 -26','#ecbb9d',15);
const flake=(r)=>{let d='';for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a);d+=`M0 0L${f(c*r)} ${f(s*r)}M${f(c*r*.6-s*r*.25)} ${f(s*r*.6+c*r*.25)}L${f(c*r*.45)} ${f(s*r*.45)}L${f(c*r*.6+s*r*.25)} ${f(s*r*.6-c*r*.25)}`}return L(d,'#fffaf4',5)};
seed(77);const snow=Array.from({length:20},(_,i)=>({x:rr(40,1040),y:rr(0,1920),r:rr(16,34),v:rr(50,120),w:rr(.6,1.4),p:rr(0,6)}));


function mouth(m){const b=f(507+11*m),i=f(491+13*m);
  return P(`M232 478Q254 462 270 470Q286 462 310 476Q${f(296-3*m)} ${b} 268 ${b}Q${f(244+3*m)} ${b} 232 478Z`,'#b8434f')
   +P(`M243 480Q270 486 300 478Q290 ${i} 269 ${i}Q251 ${i} 243 480Z`,'#5a1220')+P(`M243 480Q270 486 300 478Q290 ${f(489+2*m)} 269 ${f(490+4*m)}Q251 ${f(489+2*m)} 243 480Z`,'#fff4ee')}

const T=(x,y,s,z,c,fam='Manrope',a='middle',ex='')=>`<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" font-family="${fam}" ${fam==='Manrope'?'font-weight="800"':''} font-size="${z}" fill="${c}" ${ex}>${s}</text>`;
const at=(x,y,s,r,b)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${Math.max(.001,s).toFixed(3)}) rotate(${f(r)})">${b}</g>`;
const R=(x,y,w,h,r,c,ex='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" ${ex}/>`;
const pop=(t,a,d=.38)=>t<a?0:back(seg(t,a,a+d));
const BUR='#6b1426',IV='#f8f1e8',INK='#2a0a12',GOLD='#e0b98a';

function eyes(t,gx,gy,br){
  const u=(t+1.7)%2.9,e=clamp(Math.abs(u-1.4)/.09,.04,1);let o='';
  for(const [i,x] of[222,318].entries())
    o+=`<g transform="translate(0 ${f(396*(1-e))}) scale(1 ${e.toFixed(3)})">`+P(`M${x-27} 394Q${x} 360 ${x+27} 392Q${x} 412 ${x-27} 394Z`,'#fdf6f0')+`<g clip-path="url(#e${i})">`+E(f(x+gx),f(388+gy),17,18,'#5f8093')+E(f(x+gx),f(390+gy),13.5,14.5,'#8fb0c0')+E(f(x+gx),f(388+gy),7.5,8.5,'#160908')+E(f(x+gx+6),f(381+gy),4.6,4.6,'#fff')+E(f(x+gx-5),f(395+gy),2.2,2.2,'#fff')+'</g></g>'
    +L(`M${x-28} 394Q${x} ${f(359+52*(1-e))} ${x+28} 391l8 -8`,'#160908',6.5)
    +`<g transform="translate(0 ${f(br)})">`+P(`M${x-30} ${x<270?357:351}Q${x} 334 ${x+30} ${x<270?349:357}Q${x} 346 ${x-30} ${x<270?357:351}Z`,'#24110f')+'</g>';
  return o}
const HAT=`<g transform="translate(140 62) scale(1.8)" filter="url(#p)">`+P('M22.0 98.0 C15.0 94.0 24.3 72.7 30.0 62.0 C35.7 51.3 45.7 40.7 56.0 34.0 C66.3 27.3 80.7 23.7 92.0 22.0 C103.3 20.3 115.0 20.3 124.0 24.0 C133.0 27.7 141.3 35.7 146.0 44.0 C150.7 52.3 151.3 65.0 152.0 74.0 C152.7 83.0 151.3 95.0 150.0 98.0 C148.7 101.0 146.0 97.3 144.0 92.0 C142.0 86.7 141.0 72.7 138.0 66.0 C135.0 59.3 129.3 51.3 126.0 52.0 C122.7 52.7 119.0 63.7 118.0 70.0 C117.0 76.3 119.3 85.3 120.0 90.0 C120.7 94.7 130.0 98.7 122.0 98.0 C114.0 97.3 88.7 86.0 72.0 86.0 C55.3 86.0 29.0 102.0 22.0 98.0 Z','#e5262f')+P('M126.0 52.0 C127.0 54.3 135.0 59.3 138.0 66.0 C141.0 72.7 142.0 86.7 144.0 92.0 C146.0 97.3 149.7 100.3 150.0 98.0 C150.3 95.7 147.7 84.3 146.0 78.0 C144.3 71.7 142.3 64.3 140.0 60.0 C137.7 55.7 134.3 53.3 132.0 52.0 C129.7 50.7 125.0 49.7 126.0 52.0 Z','#b8142a')+P('M10.2 92.8 C11.6 91.6 13.0 89.9 14.7 89.2 C16.4 88.6 18.5 89.0 20.4 88.9 C22.3 88.8 24.3 89.3 26.0 88.7 C27.7 88.2 29.1 86.7 30.7 85.7 C32.2 84.7 33.7 83.2 35.4 82.8 C37.2 82.4 39.1 83.0 41.0 83.2 C42.8 83.4 44.7 84.1 46.4 83.8 C48.1 83.5 49.7 82.2 51.3 81.4 C53.0 80.7 54.6 79.4 56.3 79.2 C58.0 79.0 59.9 79.9 61.6 80.4 C63.4 80.8 65.2 81.7 66.9 81.7 C68.6 81.6 70.3 80.5 72.0 80.0 C73.7 79.5 75.5 78.4 77.2 78.5 C79.0 78.5 80.7 79.7 82.4 80.4 C84.0 81.0 85.6 82.2 87.4 82.4 C89.1 82.6 90.9 81.7 92.7 81.4 C94.5 81.1 96.4 80.4 98.1 80.7 C99.9 80.9 101.4 82.3 103.0 83.2 C104.6 84.1 106.1 85.5 107.8 85.9 C109.5 86.3 111.5 85.7 113.3 85.7 C115.2 85.7 117.2 85.1 118.9 85.7 C120.6 86.2 122.1 87.8 123.6 88.9 C125.1 90.0 126.4 91.6 128.1 92.2 C129.9 92.9 132.2 92.1 133.8 92.8 C135.5 93.4 136.9 94.6 137.9 95.9 C138.9 97.2 139.7 99.0 139.9 100.7 C140.1 102.3 139.9 104.3 139.2 105.8 C138.6 107.4 137.4 108.9 136.1 109.9 C134.8 110.9 133.0 111.7 131.3 111.9 C129.7 112.1 127.7 111.8 126.2 111.2 C124.6 110.7 123.5 109.1 122.0 108.5 C120.4 108.0 118.7 108.0 117.1 107.8 C115.5 107.6 113.8 107.7 112.3 107.2 C110.7 106.7 109.4 105.7 108.0 105.0 C106.6 104.2 105.2 103.2 103.7 102.9 C102.2 102.5 100.5 102.8 99.0 102.8 C97.4 102.8 95.8 103.1 94.3 102.9 C92.8 102.6 91.4 101.8 90.0 101.2 C88.5 100.7 87.1 99.9 85.6 99.7 C84.1 99.6 82.5 100.1 81.0 100.3 C79.5 100.5 78.0 101.1 76.5 101.0 C75.0 101.0 73.5 100.3 72.0 100.0 C70.5 99.7 69.0 99.1 67.5 99.1 C66.0 99.2 64.5 99.9 63.0 100.3 C61.5 100.7 60.1 101.5 58.6 101.7 C57.1 101.8 55.6 101.3 54.0 101.2 C52.5 101.1 50.9 100.7 49.4 101.0 C47.9 101.3 46.5 102.2 45.0 102.8 C43.6 103.4 42.2 104.4 40.7 104.7 C39.2 105.1 37.6 104.9 36.0 105.0 C34.4 105.1 32.7 104.9 31.2 105.4 C29.7 105.9 28.3 107.0 26.9 107.8 C25.5 108.6 24.2 109.8 22.7 110.3 C21.2 110.9 19.5 111.0 17.8 111.2 C16.2 111.5 14.3 112.1 12.7 111.9 C11.0 111.7 9.2 110.9 7.9 109.9 C6.6 108.9 5.4 107.4 4.8 105.8 C4.1 104.3 3.9 102.3 4.1 100.7 C4.3 99.0 5.1 97.2 6.1 95.9 C7.1 94.6 8.7 93.9 10.2 92.8 Z','#fff')+'<circle cx="150" cy="104" r="10" fill="#fff"/></g>';
// Крис: x — центр, ty — сдвиг, s — масштаб; arm: угол предплечья или null
function kris({t,x=540,ty,s,m=0,gx=0,gy=0,br=0,tilt=0,arm=null,armL:al=true,hat=false}){
  const sw=Math.sin(t*2.1),bob=Math.sin(t*2.6)*3;
  const A=arm===null?'':`<g transform="translate(384 672)">`+G(P('M-30 -26C-4 -46 26 -34 40 -14L124 58C140 90 110 130 72 122L-34 40C-46 14 -46 -8 -30 -26Z','#8c1a30'))+`<g transform="translate(88 84) rotate(${f(arm)})"><g transform="translate(0 -192)">${G(hand)}</g>`+G(P('M-38 0C-38 48 38 48 38 0L32 -158H-32Z','#a0213a'))+G(P('M-41 -184H41V-150H-41Z','#4d0c1a'))+L('M-18 -20V-120','#d2687a',7,'opacity=".6"')+'</g></g>';
  return `<g transform="translate(${f(x-270*s)} ${f(ty+bob)}) scale(${s})">`+(al?armL:'')
   +`<g transform="translate(0 20) rotate(${f(sw*1.1)} 270 300) translate(270 300) scale(1.1) translate(-270 -300)">${hairBack}</g>`+torso
   +`<g transform="translate(0 26) rotate(${f(tilt+sw*.8)} 270 545) translate(270 545) scale(1.13) translate(-270 -545)">${face}${eyes(t,gx,gy,br)}${mouth(m)}${hairFront}${hat?HAT:''}</g>${A}</g>`}
const fing=(x,y,s=1.1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${fingers}</g>`;

function snowL(t,c=1){return snow.slice(0,20*c).map(s=>`<g transform="translate(${f(s.x+Math.sin(t*s.w+s.p)*22)} ${f((s.y+s.v*t)%2000-40)}) rotate(${f(t*20*s.w+s.p*50)})">${flake(s.r)}</g>`).join('')}
const PAL=[['#f1e9df','#c9d3dc','#dcc7b7','#c79f97'],['#f3e4dd','#e3b9b4','#d3dbe0','#a9bac6'],['#ece6da','#e2c9a8','#d9c0b2','#b98a86'],['#eee6e4','#c5d2cc','#dcc7b7','#c79f97'],['#4a0d1b','#6b1426','#5a1220','#3a0914'],['#5a1220','#7c1a2e','#4a0d1b','#3a0914'],['#f1e9df','#e3b9b4','#dcc7b7','#c79f97']];
function bg(k,t,g,cy=640,r=470){const p=PAL[k],s=Math.sin(g*2.1);
  return R(0,0,1080,1920,0,p[0])+G(`<circle cx="540" cy="${cy}" r="${f(r+Math.sin(g*1.3)*8)}" fill="${p[1]}"/>`)+snowL(g)}
function hills(k,g){const p=PAL[k],s=Math.sin(g*2.1);
  return G(P(`M0 1370C220 ${f(1290+s*10)} 420 1430 700 1350C860 1310 1000 1340 1080 1310V1920H0Z`,p[2]))+G(P(`M0 1650C260 ${f(1560-s*10)} 560 1720 1080 1580V1920H0Z`,p[3]))}
function caption(c,t){const dk=c.v===5||c.v===6;for(const [a,b,ls] of c.cap){const A=a+c.V-.05,B=b>50?99:b+c.V;if(t>=A&&t<B){
    const n=Math.max(...ls.map(l=>l.length)),z=Math.min(70,Math.floor(820/(n*.585))),h=ls.length*z*.62+36;
    return at(540,1505,back(seg(t,A,A+.3)),a>1.5&&a<4?1:-1.2,G(P(`M-440 ${-h}L434 ${-h-6}L444 ${h}L-432 ${h+8}Z`,dk?IV:BUR)+P(`M-440 ${-h}L434 ${-h-6}L433 ${-h+4}L-440 ${-h+10}Z`,dk?'#fff':'#8c2a3e'))+ls.map((l,i)=>T(0,(i-(ls.length-1)/2)*z*1.22+z*.35,l,z,dk?BUR:IV)).join(''))}}return ''}

// ---------- реквизит ----------
const phoneBox=(y,inner,h=1240)=>G(R(210,y,660,h,78,INK))+`<g clip-path="url(#ph)">${R(234,y+24,612,h-48,56,IV)}${inner}</g>`;
const tapHand=(x,y,p)=>at(x,y,1-.09*p,-18,`<g filter="url(#p)">`+P('M-20 8C-20 -14 20 -14 20 8L22 120C60 112 92 124 98 150C110 200 96 260 60 300H-40C-70 262 -92 210 -100 180C-104 156 -74 150 -58 168L-22 200Z','#ecbb9d')+P('M-46 296H66L74 380H-54Z','#a0213a')+'</g>'+L('M-10 14Q0 2 10 14','#f8ded0',5)+L('M24 132V176M52 134V178','#cf9478',4));
const ring2=(x,y,k)=>k>0&&k<1?`<circle cx="${x}" cy="${y}" r="${f(20+k*90)}" fill="none" stroke="${BUR}" stroke-width="${f(12*(1-k))}" opacity="${f(1-k)}"/>`:'';
const mini=`<clipPath id="mc"><circle r="100"/></clipPath><circle r="104" fill="${BUR}"/><g clip-path="url(#mc)"><circle r="100" fill="#c9d3dc"/><g transform="translate(-108 -152) scale(.4)">${hairBack}${torso}${face}${eyes(0,0,0,0)}${mouth(0)}${hairFront}</g></g>`;
const LEG='#e2ae91';
// образы для рулетки, рисуются в поле 360×440 с центром в 0,0
const legs=(c='#2a0a12',y=90)=>L(`M-26 ${y}V176M26 ${y}V176`,LEG,20)+P('M-46 188C-46 168 -14 168 -14 188ZM14 188C14 168 46 168 46 188Z',c);
const headM=(h='#4a2e27',y=-150)=>P(`M-40 ${y+4}C-44 ${y-54} 44 ${y-54} 40 ${y+4}L52 ${y+62}H-52Z`,h)+E(0,y,26,31,'#ecbb9d')+R(-9,y+26,18,26,0,'#cf9478')+L(`M-9 ${y+13}Q0 ${y+20} 9 ${y+13}`,'#b8434f',5)+L(`M-15 ${y-2}q5 5 10 0M5 ${y-2}q5 5 10 0`,'#24110f',3);
seed(5);const tri=(w,y0,y1,cs)=>{let o='';for(let i=0;i<46;i++){const y=rr(y0+8,y1-10),k=(y-y0)/(y1-y0),x=rr(-1,1)*(w*(.35+.55*k)-10);o+=P(`M${f(x)} ${f(y-11)}l11 11l-11 11l-11 -11z`,cs[i%cs.length])}return o};
const LOOK=[
 {n:['Главная ёлка','страны'],c:'#d8e2d8',b:legs('#b8434f')+E(0,-96,26,30,'#ecbb9d')+L('M-9 -84Q0 -75 9 -84','#b8434f',5)+L('M-15 -98q5 5 10 0M5 -98q5 5 10 0','#24110f',3)+G(P('M0 -196L52 -112H28C24 -140 -24 -140 -28 -112H-52Z','#2f6b4c'))+G(P('M-46 -62H46L84 14H-84Z','#3b7d5a'))+G(P('M-74 0H74L118 104H-118Z','#2f6b4c'))+P('M0 -232l10 22 24 2-18 16 6 24-22-13-22 13 6-24-18-16 24-2z',GOLD)+[[-40,-20],[24,-34],[52,0],[-10,8],[-80,84],[-34,56],[20,74],[76,64],[48,36]].map(([x,y],i)=>E(x,y,10,10,['#b8434f',GOLD,'#c9d3dc'][i%3])).join('')},
 {n:['Курочка','в фольге'],c:'#d3dbe4',b:legs('#8b98a5')+headM('#33201b')+G(P('M-44 -96C-20 -110 20 -110 44 -96L34 -20L96 110H-96L-34 -20Z','#aebbc6'))+tri(96,-90,108,['#e8eef2','#8d9ba8','#cfd9e0'])+G(E(-62,-78,34,26,'#cfd9e0')+E(62,-78,34,26,'#cfd9e0'))},
 {n:['Леденец'],c:'#f3dcd6',b:legs('#fff')+headM('#8a5a34')+G(P('M-52 -98H52L70 100H-70Z','#fbf3ee'))+[0,1,2,3,4].map(i=>P(`M${-55-i*3.4} ${-78+i*38}H${55+i*3.4}V${-60+i*38}H${-55-i*3.4}Z`,'#c5304a')).join('')},
 {n:['Подарок'],c:'#eadfd3',b:legs()+headM('#24110f')+G(R(-86,-92,172,190,8,'#b8434f'))+R(-14,-92,28,190,0,GOLD)+R(-86,-14,172,26,0,GOLD)+G(P('M0 -92C-50 -140 -76 -96 0 -88C76 -96 50 -140 0 -92Z',GOLD))},
 {n:['Бутылочка','красного'],c:'#e6d3d3',b:legs('#4d0c1a',96)+headM('#33201b')+G(P('M-44 -98H44L120 130C60 104 -60 104 -120 130Z','#7c1a35'))+G(P('M-34 -92H34L30 104H-30Z','#5a1028'))+L('M-26 -88Q0 -66 26 -88',GOLD,6)},
];
const lookCard=(i,name=false)=>G(R(-180,-250,360,500,26,IV))+R(-162,-232,324,name?368:464,16,LOOK[i].c)+`<g transform="translate(0 ${name?-38:0}) scale(${name?.83:1.02})">${LOOK[i].b}</g>`+(name?LOOK[i].n.map((l,j,a)=>T(0,(a.length>1?176:200)+j*42,l,36,BUR,'Prata')).join(''):'');
function disco(x,y,r,t){let o=L(`M${x} -60V${y-r}`,'#cfd9e0',5)+E(x,y,r,r,'#7d8a98');const N=9;
  for(let a=0;a<N;a++){const p0=-Math.PI/2+a*Math.PI/N,p1=p0+Math.PI/N*.9;const off=(t*.7)%(Math.PI/8);
   for(let b=-9;b<9;b++){const l0=b*Math.PI/8+off,l1=l0+Math.PI/8*.88;const c0=clamp(l0,-Math.PI/2,Math.PI/2),c1=clamp(l1,-Math.PI/2,Math.PI/2);if(c1-c0<.03)continue;
    const q=(p,l)=>f(x+r*Math.cos(p)*Math.sin(l))+' '+f(y+r*Math.sin(p));const id=Math.floor((l0-off)/(Math.PI/8)+.5)-Math.floor(t*.7/(Math.PI/8));
    const h=Math.abs(Math.sin(id*12.9+a*78.2)*43758)%1,lt=.5+.5*Math.cos((c0+c1)/2+.5)*Math.cos(p0+.5);const v=Math.round(110+110*lt*(.55+.45*h));
    o+=P(`M${q(p0,c0)}L${q(p0,c1)}L${q(p1,c1)}L${q(p1,c0)}Z`,`rgb(${v},${v+8},${Math.min(255,v+18)})`)}}
  for(const [a,b,k] of[[-.4,-.45,0],[.35,-.15,2],[-.1,.4,4]]){const z=Math.max(0,Math.sin(t*3+k))*r*.24;o+=P(`M${x+a*r} ${f(y+b*r-z)}l${f(z*.18)} ${f(z*.82)} ${f(z*.82)} ${f(z*.18)} ${f(-z*.82)} ${f(z*.18)} ${f(-z*.18)} ${f(z*.82)} ${f(-z*.18)} ${f(-z*.82)} ${f(-z*.82)} ${f(-z*.18)} ${f(z*.82)} ${f(-z*.18)}Z`,'#fff')}
  return o}
seed(99);const spots=Array.from({length:26},()=>[rr(0,1080),rr(60,1350),rr(8,20),rr(0,6)]);
const lights=t=>spots.map(([x,y,r,p])=>E(f((x+t*46)%1140-30),f(y),f(r),f(r*.75),'#f6dfe0',`opacity="${f(.14+.16*Math.sin(t*2+p))}"`)).join('');
seed(3);const conf=Array.from({length:70},()=>({a:rr(-2.9,-.25),v:rr(500,1350),c:['#f8f1e8',GOLD,'#c9d3dc','#e27f8f'][Math.floor(rr(0,4))],w:rr(14,28),r:rr(0,360)}));
const confetti=(x,y,t)=>t<=0?'':conf.map(c=>{const X=x+Math.cos(c.a)*c.v*t*.75,Y=y+Math.sin(c.a)*c.v*t+720*t*t;return `<g transform="translate(${f(X)} ${f(Y)}) rotate(${f(c.r+t*400)})">${R(-c.w/2,-c.w/4,c.w,c.w/2,2,c.c)}</g>`}).join('');
// вещи (поле ~180×180)
const CL={
 jacket:G(P('M-34 -72L-78 -44L-88 60H-56L-52 -8V78H52V-8L56 60H88L78 -44L34 -72L0 -10Z','#6b1426'))+P('M-34 -72L0 -10L-10 40L-46 -30ZM34 -72L0 -10L10 40L46 -30Z','#8c2a3e')+E(0,50,5,5,GOLD),
 pants:G(P('M-42 -80H42L56 84H12L0 -20L-12 84H-56Z','#33424e'))+R(-42,-80,84,16,2,'#22303a'),
 dress:G(P('M-30 -84L-22 -50L-34 -10L-74 84H74L34 -10L22 -50L30 -84L12 -58H-12Z','#c58f86'))+R(-35,-16,70,12,3,'#8c4a44'),
 bag:L('M-34 -14C-34 -84 34 -84 34 -14','#7a4a2c',9)+G(P('M-66 -18H66L76 74H-76Z','#a86a42'))+R(-14,4,28,20,5,GOLD),
 shoe:G(P('M-80 34C-40 30 -10 -10 14 -44C30 -58 58 -50 60 -30L64 60H52L46 10C20 40 0 56 -30 58H-78C-88 54 -88 40 -80 34Z','#b8434f')),
 shirt:G(P('M-30 -70L-80 -38L-64 4L-46 -6V76H46V-6L64 4L80 -38L30 -70L0 -50Z','#fbf6ef'))+L('M0 -48V74','#d9cdbf',4),
};

// ---------- сцены ----------
const S={
1(t,g,m){const ph=(1-back(seg(t,0,.5)))*1300,rise=(1-back(seg(t,.5,1.15)))*1000,s=Math.sin(t*2.1);
  const up=io(seg(t,1,1.35)),wv=up*Math.sin((t-1.1)*11)*16*(1-.75*io(seg(t,2.5,3)));
  const tilt=-4*io(seg(t,1,1.4))+7*io(seg(t,2.75,3.25))-3*io(seg(t,4.2,4.7));
  const page=G(`<path clip-path="url(#sc)" d="M252 1130C400 ${f(1096+s*4)} 640 1164 828 1122V1816H252Z" fill="${IV}"/>`)+T(548,1262,'КРИС',62,BUR,'Prata','middle','letter-spacing="16"')+T(540,1322,'стилист',32,'#6e5a5e','Prata')+R(300,1664,480,50,25,BUR)+R(300,1738,480,50,25,'#eadfd3');
  return bg(0,t,g,640,470*back(seg(t,.05,.6)))+hills(0,g)+`<g transform="translate(0 ${f(ph)})">`+G(R(228,800,624,1040,76,INK))+R(252,824,576,992,56,'#ead2c9')
   +`<g clip-path="url(#c)">${kris({t,ty:22+rise,s:1.3,m,gx:-6+6*io(seg(t,.9,1.2)),br:-4*io(seg(t,1,1.2))*(1-io(seg(t,1.7,2))),tilt,arm:wv+14-(1-up)*26})}</g>`+page+(t>.95?`<g clip-path="url(#pg)">${fing(318,1128+(1-back(seg(t,.95,1.2)))*70,1.3)}</g>`:'')+'</g>'},
2(t,g,m,V){const a=io(seg(t,V+1.1,V+1.5)),b=io(seg(t,V+3.75,V+4.15)),W=640;
  const p1=seg(t,V+.7,V+1.25),p2=seg(t,V+3.3,V+3.85),press=(x)=>Math.sin(clamp(x*2)*Math.PI);
  const story=R(234,674,612,1200,0,'#e3b9b4')+at(540,830,1,0,`<g transform="scale(.95)">${mini}</g>`)+T(540,990,'Крис, стилист',40,BUR,'Prata')+at(540,1110,1-.07*press(p1)+.03*Math.sin(t*6),0,G(R(-235,-46,470,92,28,'#fff'))+L('M-172 8l-12 12a18 18 0 0 1 -26 -26l14 -14M-186 -8l12 -12a18 18 0 0 1 26 26l-14 14M-190 12l24 -24','#3b82c4',7,'transform="translate(4 0)"')+T(36,14,'Открыть ссылку',38,'#3b82c4'));
  const tg=R(234,674,612,1200,0,'#d5e2ea')+R(234,674,612,132,0,'#4a93c9')+at(312,740,.42,0,mini)+T(372,734,'KRIS STYLIST',36,'#fff','Manrope','start')+T(372,776,'бот',27,'#d9ebf7','Manrope','start')+G(R(270,850,440,150,26,'#fff'))+R(300,884,350,20,10,'#cfdbe3')+R(300,922,300,20,10,'#cfdbe3')+R(300,960,200,20,10,'#cfdbe3')
   +at(540,1150,1-.08*press(p2)+.045*Math.max(0,Math.sin((t-V-2)*7)),0,G(R(-230,-58,460,116,34,'#2f7fbd'))+T(0,18,'Открыть',50,'#fff'));
  const app=R(234,674,612,1200,0,IV)+T(290,760,'КРИС',38,BUR,'Prata','start','letter-spacing="9"')+at(540,890,.82,0,mini)+T(540,1036,'Найти свой стиль',46,BUR,'Prata')+['Рулетка образа','Обо мне','Мои услуги'].map((l,i)=>{const y=1120+i*84,k=ease(seg(t,V+4.1+i*.13,V+4.5+i*.13));return `<g opacity="${f(k)}" transform="translate(${f((1-k)*60)} 0)">`+L(`M286 ${y-50}H794`,'#d8cec2',2)+T(286,y+10,l,37,INK,'Prata','start')+L(`M764 ${y-12}l12 12l-12 12M740 ${y}h34`,INK,4)+'</g>'}).join('');
  const hx=(p)=>1180-io(seg(t,p-.55,p))*600;let H='';
  if(t<V+1.45)H=tapHand(560+io(seg(t,V+1.15,V+1.45))*620+(1-io(seg(t,V+.1,V+.7)))*560,1130,press(p1));
  else if(t>V+2.5&&t<V+4.1)H=tapHand(560+io(seg(t,V+3.75,V+4.1))*620+(1-io(seg(t,V+2.5,V+3.2)))*560,1175,press(p2));
  return bg(1,t,g,600)+hills(1,g)+kris({t:g,ty:128+(1-back(seg(t,.1,.6)))*420,s:.85,m,gy:5*(1-b),gx:3*Math.sin(t),tilt:3*Math.sin(t*1.3),br:-4*b})
   +phoneBox(650,`<g transform="translate(${f(-a*W)} 0)">${story}</g><g transform="translate(${f((1-a)*W)} 0)">${tg}</g><g transform="translate(0 ${f((1-b)*1250)})">${b>0?app:''}</g>`)+fing(300,652)+fing(782,652)+ring2(540,1110,p1)+ring2(540,1150,p2)+H},
3(t,g,m,V){const card=(x,y,k,r,b,l)=>at(x,y,k,r,G(R(-170,-190,340,380,22,IV))+R(-150,-170,300,262,14,'#e3b9b4')+`<g transform="translate(0 -40)">${b}</g>`+T(0,152,l,44,BUR,'Prata'));
  const out=io(seg(t,V+2.95,V+3.2)),fl=Math.max(0,1-Math.abs(t-V-2.3)/.14);
  const cam=G(R(-100,-54,200,136,22,INK))+R(-44,-82,88,40,10,INK)+E(0,14,52,52,'#c9d3dc')+E(0,14,36,36,'#4f6d80')+E(-12,2,10,10,'#fff')+R(62,-38,24,16,4,GOLD)+(fl?E(0,-10,f(fl*170),f(fl*150),'#fff',`opacity="${f(fl*.85)}"`):'');
  const walk=P('M-70 120L-22 -110H22L70 120Z','#f8f1e8')+E(-112,-60,16,16,'#fff6da')+E(112,-60,16,16,'#fff6da')+P('M-112 -60L-10 110H-60ZM112 -60L10 110H60Z','#fff6da','opacity=".5"')+`<g transform="translate(0 ${f(10+Math.sin(t*9)*4)}) scale(.56)">${LOOK[4].b}</g>`;
  const n=Math.round(500*ease(seg(t,V+3.05,V+4.1)));
  const big=at(540,480,pop(t,V+3.0,.45),-2,G(`<circle r="205" fill="${BUR}"/>`)+`<circle r="184" fill="none" stroke="${GOLD}" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round" transform="rotate(${f(t*20)})"/>`+T(0,30,n+(n>=500?'+':''),122,IV,'Prata')+T(0,92,'клиентов',42,'#e3c9cd','Prata'));
  const line=ease(seg(t,V+.2,V+1.6));
  return bg(2,t,g,760,500)+at(540,330,pop(t,V+.1)*(1-out),0,G(P('M-190 -52L186 -56L194 50L-184 54Z',BUR))+T(0,18,'Обо мне',56,IV,'Prata'))
   +(out<1?`<g opacity="${f(1-out)}">`+L(`M140 600H${f(140+800*line)}`,BUR,8,'stroke-dasharray="2 22"')+card(290,600,pop(t,V+1.85),-5,cam,'съёмки')+card(790,600,pop(t,V+2.5),5,walk,'показы')+'</g>':'')
   +kris({t:g,ty:606,s:.94,m,gx:t<V+1.8?0:t<V+2.5?-7:t<V+3?7:0,gy:t<V+1.8?0:-6,tilt:t<V+1.8?0:-5*io(seg(t,V+1.8,V+2.1))+10*io(seg(t,V+2.4,V+2.7))-5*io(seg(t,V+3,V+3.3)),arm:t<V+3?4+Math.sin(t*3)*5:-4+Math.sin(t*8)*9,br:-5*io(seg(t,V+3,V+3.3))})+big+confetti(540,480,t-V-4.1)+hills(2,g)},
4(t,g,m,V){const op=back(seg(t,V+.15,V+.6)),slots=[['jacket',190,370],['shirt',400,370],['pants',190,590],['dress',400,590],['bag',190,790],['shoe',400,790]].slice(0,4).concat([['bag',610,370],['shoe',610,590]]);
  const wx=800,wy=870;const inside=['#8c2a3e','#33424e','#c58f86','#fbf6ef','#a86a42'];
  const ward=G(R(wx-200,wy-270,400,640,14,'#7a4a3c'))+R(wx-180,wy-250,360,600,8,'#4a2a22')+R(wx-180,wy-190,360,10,0,GOLD)
   +inside.map((c,i)=>{const k=1-.0*i;return `<g transform="rotate(${f(Math.sin(t*3+i)*3)} ${wx-130+i*64} ${wy-186})">`+L(`M${wx-130+i*64} ${wy-188}v26`,GOLD,4)+P(`M${wx-130+i*64} ${wy-164}l28 22v${200-i%2*40}h-56v${-200+i%2*40}z`,c)+'</g>'}).join('')+R(wx-180,wy+130,360,12,0,'#7a4a3c')+R(wx-150,wy+180,130,150,8,'#c79f97')+R(wx+10,wy+210,140,120,8,'#dcc7b7')
   +[-1,1].map(d=>{const w=180*(1-.72*op);return G(P(d<0?`M${wx-200} ${wy-270}L${f(wx-200+w-90*op)} ${f(wy-270-34*op)}V${f(wy+370+34*op)}L${wx-200} ${wy+370}Z`:`M${wx+200} ${wy-270}L${f(wx+200-w+90*op)} ${f(wy-270-34*op)}V${f(wy+370+34*op)}L${wx+200} ${wy+370}Z`,'#94604e'))}).join('');
  const items=slots.map(([n,x,y],i)=>{const a=V+.45+i*.2,k=ease(seg(t,a,a+.55));if(k<=0)return '';const X=wx+(x-wx)*k,Y=(wy-60)+(y-wy+60)*k-Math.sin(k*Math.PI)*170;return at(X,Y,.35+.65*k+(k>=1?Math.sin(t*3+i)*.015:0),(1-k)*260+(k>=1?Math.sin(t*2+i)*2:0),CL[n])}).join('');
  const board=at(400,480,pop(t,V+.3),0,G(R(-325,-225,650,450,26,IV)));
  const o1=pop(t,V+3.12),o2=pop(t,V+4.25);
  const tag=(x,y,k,r,l,ic,c)=>at(x,y,k,r,G(R(-215,-62,430,124,30,c))+`<g transform="translate(-150 0)">${ic}</g>`+T(-94,17,l,46,IV,'Prata','start'));
  return bg(3,t,g,700,500)+hills(3,g)+ward+board+items+kris({t:g,x:300,ty:738,s:.78,m,gx:6*Math.sin(clamp((t-V)*.8)*3),gy:t<V+2.2?-5:0,tilt:t<V+2.8?4:-3,arm:6+Math.sin(t*4)*6})+G(P(`M0 1400C220 1340 420 1440 700 1385C860 1350 1000 1370 1080 1350V1920H0Z`,PAL[3][2]))+G(P(`M0 1650C260 1560 560 1720 1080 1580V1920H0Z`,PAL[3][3]))
   +tag(800,1020,o1,-3,'Онлайн',R(-32,-24,64,44,6,IV)+R(-26,-18,52,32,3,'#4f6d80')+R(-42,22,84,9,4,IV),'#4f6d80')+tag(800,1190,o2,2,'Вживую',P('M0 38C-40 -6 -34 -42 0 -42S40 -6 0 38Z',IV)+E(0,-12,12,12,BUR),BUR)},
5(t,g,m,V){const a=back(seg(t,V+2.1,V+2.6)),sp=seg(t,V+2.3,V+4.7),pos=ease(sp)*15,ty=650-a*282;
  const blur=(1-sp)*(sp>0?1:0);let cards='';
  if(a>0)for(let j=-3;j<=4;j++){const i=Math.floor(pos)+j,x=540+(i-pos)*400,d=Math.abs(x-540)/400,id=((15-i)%5+5)%5;if(d<2.4)cards+=[[d,at(x,1130+(1-a)*900,1-.13*Math.min(1,d),(x-540)*.006,lookCard(id))]].map(z=>z[1]).join('')}
  const btn=at(540,1000,pop(t,V+.9)*(1-io(seg(t,V+2.0,V+2.2))),0,'');
  return bg(4,t,g,640,480)+lights(g)+disco(540,330,150,g)+kris({t:g,ty,s:.88,m,hat:true,gy:a>.5?6:0,gx:a>.5?5*Math.sin(t*9)*(1-sp):0,tilt:4*Math.sin(t*2.6),arm:a>.3?null:8+Math.sin(t*10)*14,br:-4})
   +cards+(a>.5?fing(430,884+(1-a)*900,1.1)+fing(650,884+(1-a)*900,1.1):'')+(a>.2?P('M540 1392l-26 34h52z',GOLD,`opacity="${f(a)}"`):'')+hills(4,g)},
6(t,g,m,V){const sw=seg(t,V+1.65,V+2.5),gift=back(seg(t,V+3.0,V+3.5)),k=Math.abs(Math.cos(ease(sw)*Math.PI*3)),id=ease(sw)>.5?1:0;
  const nod=t<V+1.4?Math.sin((t-V)*9)*6:3*Math.sin(t*2);
  const card=`<g transform="translate(540 ${f(1105+gift*30)}) scale(${f(1.02*Math.max(.04,k))} 1.02)">${lookCard(id,true)}</g>`;
  const sc=seg(t,V+4.9,V+6.0),done=t-(V+5.95);
  const zz='M-330 -110L330 -80L-330 -20L330 20L-330 70L330 110';
  const box=(z)=>G(R(-84,-44,168,128,8,'#b8434f'))+R(-16,-44,32,128,0,GOLD)+`<g transform="translate(0 ${f(-z*46)}) rotate(${f(-z*14)} 90 -50)">`+G(R(-98,-82,196,46,8,'#9c2039'))+R(-16,-82,32,46,0,GOLD)+P('M0 -82C-56 -138 -92 -84 0 -78C92 -84 56 -138 0 -82Z',GOLD)+'</g>';
  const u=clamp(sc)*(330*2+0);const pts=[[-300,-100],[300,-72],[-300,-20],[300,20],[-300,68],[300,105]];const q=sc*5,qi=Math.min(4,Math.floor(q)),qf=q-qi;
  const hx=pts[qi][0]+(pts[qi+1][0]-pts[qi][0])*qf,hy=pts[qi][1]+(pts[qi+1][1]-pts[qi][1])*qf;
  const sheet=gift<=0?'':at(540,1080+(1-gift)*1100,1,0,G(R(-400,-250,800,560,44,IV))+T(0,-172,'Подарок от Крис',50,BUR,'Prata')+R(-345,-125,690,250,26,'#ead2c9')+`<g transform="translate(0 6) scale(1.05)">${box(io(clamp(done*3)))}</g>`
    +(done<.3?`<g opacity="${f(1-clamp(done/.3))}"><mask id="sm"><rect x="-400" y="-200" width="800" height="400" fill="#fff"/>${sc>0?`<path d="${zz}" fill="none" stroke="#000" stroke-width="74" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="${f(sc*100)} 200"/>`:''}</mask><g mask="url(#sm)" clip-path="url(#fo)">${R(-345,-125,690,250,26,'#b7c2cc')}${[...Array(9)].map((_,i)=>P(`M${-345+i*80} 125l70 -250h26l-70 250z`,'#d5dde4','opacity=".7"')).join('')}${T(0,16,'Сотрите, чтобы открыть',42,'#5b6874','Prata')}</g></g>`:'')
    +(t>V+4.3&&done<.15?`<g transform="translate(${f(hx+(1-io(seg(t,V+4.3,V+4.85)))*500)} ${f(hy)}) scale(.86)">${tapHand(0,0,0)}</g>`:''));
  return bg(5,t,g,600,480)+lights(g)+kris({t:g,ty:368-gift*30,s:.88,m,hat:true,gy:5,gx:done>0?0:2,tilt:nod,br:done>0?-7:-2})+card+(gift<.4?fing(430,858,1.1)+fing(650,858,1.1):'')+sheet+confetti(540,1060,done)+hills(5,g)},
7(t,g,m,V){const b=Math.abs(Math.sin(t*4))*16,k=back(seg(t,.05,.5));
  const arr=(x,r)=>`<g transform="translate(${x} 1222) rotate(${r}) translate(0 ${f(-b)})">`+G(P('M-13 -46H13V4H36L0 48L-36 4H-13Z',BUR))+'</g>';
  return bg(6,t,g,640)+hills(6,g)+kris({t:g,ty:90+(1-k)*700,s:1.08,m,gy:t>V&&t<V+1.2?6:0,tilt:4*Math.sin(t*1.8),arm:10+Math.sin(t*9)*13,br:-4})
   +`<g transform="translate(0 ${f((1-k)*700)})">`+G(R(110,985,860,370,46,IV))+T(540,1066,'@kris_stylist_bot',50,BUR)+R(270,1130,540,170,40,'#f1e4da')+arr(200,-90)+arr(880,90)+fing(230,984,1.25)+'</g>'},
};
function frame(k,t){const c=SC[k-1],g=c.t0+t;let o=S[k](t,g,c.talk(t),c.V)+caption(c,t);
  // бумажная шторка между сценами
  const D=.26,cv=PAL[(k)%7][1],pv=PAL[(k-1)%7][1];
  const sheet=(y,c)=>`<g transform="translate(0 ${f(y)})">`+G(P('M-60 -70C200 -150 420 10 700 -70C880 -120 1000 -60 1140 -90V2010C880 2080 700 1930 420 2020C240 2070 60 1960 -60 2000Z',c))+'</g>';
  if(k<7&&t>c.d-D)o+=sheet((1-io(seg(t,c.d-D,c.d)))*2080,k%2?BUR:'#c9d3dc');
  if(k>1&&t<D)o+=sheet(-io(seg(t,0,D))*2180,(k-1)%2?BUR:'#c9d3dc');
  return o}
const font=readFileSync('../node_modules/@fontsource/manrope/files/manrope-cyrillic-800-normal.woff2').toString('base64');
const prata=readFileSync('../node_modules/@fontsource/prata/files/prata-cyrillic-400-normal.woff2').toString('base64');

const lat=readFileSync('../node_modules/@fontsource/manrope/files/manrope-latin-800-normal.woff2').toString('base64');
const plat=readFileSync('../node_modules/@fontsource/prata/files/prata-latin-400-normal.woff2').toString('base64');
const html=`<style>@font-face{font-family:Manrope;font-weight:800;src:url(data:font/woff2;base64,${font})}@font-face{font-family:Prata;src:url(data:font/woff2;base64,${prata})}@font-face{font-family:Manrope;font-weight:800;src:url(data:font/woff2;base64,${lat});unicode-range:U+0000-00FF,U+2000-206F}@font-face{font-family:Prata;src:url(data:font/woff2;base64,${plat});unicode-range:U+0000-00FF,U+2000-206F}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs><filter id="p" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="5" dy="8" stdDeviation="6" flood-color="#2a0a12" flood-opacity=".38"/></filter><clipPath id="c"><path d="M0 -400H1080V1125H828V1760a56 56 0 0 1-56 56H308a56 56 0 0 1-56-56V1125H0Z"/></clipPath><filter id="q" x="-100%" y="-100%" width="300%" height="300%"><feDropShadow dx="3" dy="5" stdDeviation="4" flood-color="#2a0a12" flood-opacity=".35"/></filter><clipPath id="fo"><rect x="-345" y="-125" width="690" height="250" rx="26"/></clipPath><clipPath id="ph"><rect x="234" y="674" width="612" height="1192" rx="56"/></clipPath><clipPath id="sc"><rect x="252" y="824" width="576" height="992" rx="56"/></clipPath><clipPath id="pg"><rect y="1000" width="1080" height="190"/></clipPath><clipPath id="e0"><path d="M195 394Q222 360 249 392Q222 412 195 394Z"/></clipPath><clipPath id="e1"><path d="M291 394Q318 360 345 392Q318 412 291 394Z"/></clipPath></defs><g id="s"></g></svg>`;

const b=await pw.chromium.launch({executablePath:process.env.CHROME});
const only=process.env.ONLY?.split(',').map(x=>x.split(':').map(Number));
const scenes=process.env.SCENES?.split(',').map(Number)??SC.map(c=>c.v);
const list=only??SC.filter(c=>scenes.includes(c.v)).flatMap(c=>Array.from({length:Math.round(c.d*FPS)},(_,i)=>[c.v,i/FPS]));
const dir=only?'out/.test':`${process.env.CACHE??'out/.frames'}/${MODE}`;mkdirSync(dir,{recursive:true});if(!only)for(const x of readdirSync(dir))if(scenes.includes(+x[0]))rmSync(`${dir}/${x}`);let n=0;
await Promise.all(Array.from({length:4},async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.setContent(html);await p.evaluate(()=>Promise.all(['800 60px Manrope','60px Prata'].flatMap(x=>['Привет','Telegram 500+'].map(s=>document.fonts.load(x,s)))));
  while(n<list.length){const i=n++;await p.evaluate(h=>{document.getElementById('s').innerHTML=h},frame(...list[i]));await p.screenshot({path:only?`${dir}/${String(i).padStart(4,'0')}.jpg`:`${dir}/${list[i][0]}_${String(Math.round(list[i][1]*FPS)).padStart(4,'0')}.jpg`,type:'jpeg',quality:94})}}));
await b.close();
if(!only){
  const voice=MODE==='voice',inp=voice?SC.flatMap(c=>['-i',`audio/v${c.v}.mp3`]):[];
  const fl=voice?SC.map((c,i)=>`[${i+2}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${Math.round((c.t0+c.V)*1000)}:all=1[a${i}]`).join(';')+`;${SC.map((_,i)=>`[a${i}]`).join('')}amix=inputs=7:normalize=0,volume=7dB,apad[v];[1:a]volume=-18.5dB[mu];[v][mu]amix=inputs=2:normalize=0,alimiter=limit=.84:level=false[o]`:'[1:a]volume=-6dB[o]';
  execFileSync('ffmpeg',['-v','error','-y','-framerate',String(FPS),'-pattern_type','glob','-i',`${dir}/*.jpg`,'-i','audio/music.wav',...inp,'-filter_complex',fl,'-map','0:v','-map','[o]','-t',String(TOTAL),'-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',`out/kris-stories-${MODE}.mp4`]);}
