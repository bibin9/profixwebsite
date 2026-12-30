import { chromium } from 'playwright';
const base=(process.argv[2]&&process.argv[2]!=='-')?process.argv[2]:'http://127.0.0.1:4188/ecosystem-3d.html'; let bad=0,n=0;
const ok=(c,m)=>{n++; if(!c)bad++; console.log((c?'PASS ':'FAIL ')+m)};
const b=await chromium.launch({executablePath:process.env.PW_CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const exp=[[300,0,0,0],[300,0,0,0],[300,8,0,0],[300,8,0,0],[292,0,0,0],[292,0,4800,0],[292,0,0,4800],[292,0,0,4800]];
const ledger=p=>p.$$eval('.ledger dd',d=>d.map(x=>+x.textContent.replace(/\D/g,'')));
const cur=p=>p.$eval('.rail [aria-pressed=true]',e=>+e.dataset.go);
const only=process.argv[3]; for (const [name,opt,q] of [['desktop',{viewport:{width:1280,height:760}},''],['phone',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},''],['reduced motion',{viewport:{width:1280,height:760},reducedMotion:'reduce'},''],['no 3D',{viewport:{width:1280,height:760}},'?flat']]) { if(only&&only!==name) continue;
  const c=await b.newContext(opt),p=await c.newPage(),errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text())); p.on('response',r=>r.status()>399&&errs.push(r.status()+r.url()));
  await p.goto(base+q); await p.waitForTimeout(1500); const t=m=>`[${name}] ${m}`; const flat=q!=='';
  ok(await p.evaluate(f=>document.documentElement.classList.contains(f?'flat':'ready'),flat),t(flat?'flat fallback shown':'3D city loads'));
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),t('no sideways scroll'));
  for(let i=0;i<8;i++){ await p.locator(`.rail [data-go="${i}"]`).click(); await p.waitForFunction(i=>document.querySelector('.rail [aria-pressed=true]').dataset.go==i,i,{timeout:9000}).catch(()=>{}); await p.waitForTimeout(250); const l=await ledger(p); ok(await cur(p)===i&&JSON.stringify(l)===JSON.stringify(exp[i]),t(`step ${i+1} figures ${l}`)); }
  ok(await p.textContent('[data-play]')==='Play again',t('last step offers Play again'));
  // play from hero
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await p.waitForTimeout(400); await p.click('[data-play-from-start]'); await p.waitForFunction(()=>document.querySelector('#step-1').getBoundingClientRect().top<200&&document.querySelector('.rail [aria-pressed=true]').dataset.go==='0',null,{timeout:6000}).catch(()=>{}); ok(await p.textContent('[data-play]')==='Pause'&&await cur(p)===0,t('hero button plays from step 1'));
  await p.waitForFunction(()=>document.querySelector('.rail [aria-pressed=true]').dataset.go==='2',null,{timeout:25000}).catch(()=>{}); ok(await cur(p)===2,t('play advances by itself'));
  await p.click('[data-play]'); ok(await p.textContent('[data-play]')==='Play lifecycle',t('pause works')); const at=await cur(p); await p.waitForTimeout(5200); ok(await cur(p)===at,t('stays paused'));
  if(name==='desktop'){ await p.click('[data-play]'); await p.waitForFunction(()=>document.querySelector('[data-play]').textContent==='Play again',null,{timeout:60000}).catch(()=>{}); ok(await cur(p)===7&&await p.textContent('[data-play]')==='Play again',t('play runs to step 8 and stops')); await p.click('[data-play]'); await p.waitForTimeout(3500); ok(await cur(p)===0,t('play again restarts')); await p.mouse.move(700,300); await p.mouse.wheel(0,60); await p.waitForFunction(()=>document.querySelector('[data-play]').textContent!=='Pause',null,{timeout:2500}).catch(()=>{}); ok(await p.textContent('[data-play]')!=='Pause',t('manual scroll stops playback')); }
  if(name==='phone'){ const sw=await p.evaluate(async()=>{ const s0=document.getElementById('step-1').getBoundingClientRect().top+scrollY, e0=document.getElementById('explore').getBoundingClientRect().top+scrollY+200; let w=0; for(let y=s0;y<e0;y+=20){ scrollTo({top:y,behavior:'instant'}); const k=document.getElementById('console').getBoundingClientRect(); for(const c of document.querySelectorAll('.step-card')){const r=c.getBoundingClientRect(); const v=Math.min(r.bottom,k.bottom)-Math.max(r.top,k.top); if(v>0&&r.top<=80&&r.bottom>0) w=Math.max(w,v);} } return Math.round(w); }); ok(sw===0,t(`pinned step card never under the figures bar while scrolling (${sw}px)`)); }
  // explore
  await p.evaluate(()=>{const e=document.getElementById('explore');scrollTo({top:e.getBoundingClientRect().top+scrollY+Math.max(0,(e.offsetHeight-innerHeight)/2),behavior:'instant'})}); await p.waitForTimeout(3500);
  const want={command:'operations',warehouse:'inventory',retail:'sales',procurement:'purchasing',finance:'finance',crm:'sales',branches:'inventory',owner:'operations'};
  let g=0; for(const k in want){ await p.selectOption('#dept',k); if(await p.getAttribute('#dept-link','href')===want[k]+'.html') g++; } ok(g===8,t('all 8 departments select with the right module link'));
  if(!flat){ if(name==='phone'){ ok(!(await p.evaluate(()=>document.querySelector('.more').open)),t('extra explore controls start folded on phones')); await p.click('.more>summary'); ok(await p.isVisible('#tod'),t('More controls opens')); } else ok(await p.evaluate(()=>document.querySelector('.more').open)&&!(await p.isVisible('.more>summary')),t('explore controls always shown on larger screens'));
    ok(await p.isVisible('[data-reset]'),t('Reset appears after a change')); await p.click('[data-reset]'); ok(!(await p.isVisible('[data-reset]'))&&await p.inputValue('#dept')==='command',t('Reset restores and hides')); await p.click('[data-turn="1"]'); ok(await p.isVisible('[data-reset]'),t('Rotate works')); await p.click('[data-reset]'); await p.waitForTimeout(3000);
    await p.locator('#tod').fill('200'); ok(await p.getAttribute('#tod','aria-valuetext')==='Midday',t('time of day slider'));
    if(name!=='phone'){ // label and building clicks: frames are advanced by the test so the camera settles even on a machine without a GPU
      const m=await c.newPage(); await m.goto(base.replace('.html','.html?manual')); await m.addStyleTag({content:'html{scroll-behavior:auto!important}'});
      const settle=async()=>{ await m.evaluate(()=>{__px.settle();__px.draw(0);__px.draw(0);}); };
      await m.evaluate(()=>{const e=document.getElementById('explore');scrollTo(0,e.getBoundingClientRect().top+scrollY+Math.max(0,(e.offsetHeight-innerHeight)/2))}); await m.waitForTimeout(200); await settle();
      ok(await m.evaluate(()=>document.querySelector('.pins').classList.contains('on')),t('building labels show at the explore stop'));
      await m.locator('.pin[data-dept=crm]').click(); ok(await m.inputValue('#dept')==='crm',t('building label selects'));
      await m.click('[data-reset]'); await settle();
      const bx=await m.locator('.pin[data-dept=retail]').boundingBox(); await m.mouse.click(bx.x+bx.width/2,bx.y+75); ok(await m.inputValue('#dept')==='retail',t('clicking a building selects it'));
      await m.click('[data-reset]'); await settle(); await m.mouse.move(800,600); await m.mouse.down(); await m.mouse.move(950,620,{steps:5}); await m.mouse.up();
      ok(await m.isVisible('[data-reset]')&&await m.inputValue('#dept')==='command',t('drag rotates without selecting')); await m.close(); } }
  else ok(!(await p.isVisible('#tod'))&&await p.isVisible('.deck .no3d'),t('3D-only controls hidden, message shown'));
  // tabs
  await p.locator('.tabs').scrollIntoViewIfNeeded(); for(let i=0;i<5;i++){ await p.click('#pt-'+i); } ok(await p.isVisible('#pp-4')&&!(await p.isVisible('#pp-0')),t('product tabs')); await p.keyboard.press('Home'); ok(await p.isVisible('#pp-0'),t('tab keyboard')); await p.click('#pt-3'); await p.click('#pp-3 [data-go]'); await p.waitForFunction(()=>document.querySelector('.rail [aria-pressed=true]').dataset.go==='5'&&Math.abs(document.querySelector('#step-6').getBoundingClientRect().top)<5,null,{timeout:12000}).catch(()=>{}); ok(await cur(p)===5,t('"See this step" jumps to Invoice'));
  if(name==='phone'){ await p.click('.menu'); ok(await p.isVisible('#nav'),t('menu opens')); await p.keyboard.press('Escape'); ok(!(await p.isVisible('#nav')),t('Escape closes menu')); }
  const links=await p.$$eval('a[href]',a=>[...new Set(a.map(x=>x.href).filter(h=>h.startsWith('http')))]); ok(await p.$$eval('a[href^="tel:"],a[href^="mailto:"]',a=>a.length)===3,t('contact links: two phone numbers and the email')); let dead=[]; for(const l of links){const r=await c.request.get(l); if(!r.ok())dead.push(l)} ok(!dead.length,t(`${links.length} links resolve ${dead}`)); ok(!errs.length,t('no page errors '+errs.join('|')));
  await c.close();
}
console.log(`${n-bad}/${n} passed`); await b.close();
