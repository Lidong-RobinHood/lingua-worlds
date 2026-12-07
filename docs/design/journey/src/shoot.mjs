import { createRequire } from 'node:module';
const require=createRequire('/home/user/lingua-worlds/package.json');
let pw; try{pw=require('@playwright/test')}catch{pw=require('playwright')}
const dir='/home/user/lingua-worlds/docs/design/journey/';
const b=await pw.chromium.launch();
const errs=[];
async function shot(file,hash,name,{dark=false,w=390,h=844,full=false,pre}={}){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:w<500,hasTouch:w<500,colorScheme:dark?'dark':'light',reducedMotion:'reduce'});
  const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(name+': '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(name+': '+m.text())});
  await p.goto('file://'+dir+file+(hash?'#'+hash:'')); await p.waitForTimeout(250);
  if(pre) await pre(p);
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth); if(ov>1) errs.push(name+': horizontal overflow '+ov);
  await p.screenshot({path:dir+'shots/'+name+'.png',fullPage:full}); await ctx.close();
}
const only=process.argv[2];
for(const v of ['a','b','c']){
  if(only&&only!==v&&only!=='all') continue;
  const f=`variant-${v}.html`;
  await shot(f,'',`variant-${v}-journal`);
  await shot(f,'screen=trip',`variant-${v}-trip`);
  await shot(f,'screen=place&step=1&sub=pick:0',`variant-${v}-place`);
  await shot(f,'screen=stamp',`variant-${v}-stamp`);
  await shot(f,'screen=journal',`variant-${v}-journal-dark`,{dark:true});
}
if(!only||only==='all'||only==='p'){
  const f='prototype.html';
  await shot(f,'','01-journal-home',{full:true});
  await shot(f,'screen=trip','02-trip-japan',{full:true});
  await shot(f,'screen=trip&lang=fr','03-trip-france',{full:true});
  await shot(f,'screen=trip&lang=es','04-trip-spain',{full:true});
  await shot(f,'screen=place&step=0','05-place-arrive',{full:true});
  await shot(f,'screen=place&step=1&sub=pick:0,checked','06-place-listen',{full:true});
  await shot(f,'screen=place&step=2&sub=rec:done','07-place-speak',{full:true});
  await shot(f,'screen=place&step=3','08-place-read',{full:true,pre:async p=>{await p.fill('#ans','6時');await p.click('[data-act=checkread]')}});
  await shot(f,'screen=place&step=5','09-place-write',{full:true,pre:async p=>{await p.click('[data-act^=fill]');await p.click('[data-act=checkwrite]')}});
  await shot(f,'screen=stamp','10-stamp-journal-entry',{full:true});
  await shot(f,'screen=library','11-library-bookshop',{full:true});
  await shot(f,'screen=journal&done=1','12-journal-after',{full:true});
  await shot(f,'screen=place&step=1&lang=fr&sub=pick:0','13-place-france',{full:true});
  await shot(f,'screen=place&step=3&lang=es','14-place-spain',{full:true});
  await shot(f,'','15-journal-home-dark',{dark:true,full:true});
  await shot(f,'screen=place&step=4','16-place-culture-dark',{dark:true,full:true});
  await shot('variant-b.html','sheet=1','variant-b-passport-open');
  await shot('variant-c.html','screen=place&step=2&lang=fr','variant-c-place-france-dark',{dark:true});
  await shot('index.html','','00-index-three-variants',{w:1320,h:900,full:true});
}
await b.close(); console.log(errs.length?errs.join('\n'):'no errors');
