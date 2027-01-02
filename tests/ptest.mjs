import { chromium } from 'playwright';
let bad=0,n=0; const ok=(c,m)=>{n++; if(!c)bad++; if(!c||process.env.V) console.log((c?'PASS ':'FAIL ')+m)};
const B='http://127.0.0.1:4188/'; const mods=['sales','inventory','purchasing','finance','crm','hr','manufacturing','projects'];
const b=await chromium.launch({executablePath:process.env.PW_CHROME||undefined,});
const seen=new Set(); const linkOk={};
for (const [name,opt] of [['desktop',{viewport:{width:1366,height:820}}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}],['reduced motion',{viewport:{width:1280,height:800},reducedMotion:'reduce'}]]) {
  if(process.argv[2]&&process.argv[2]!==name&&process.argv[2]!=='links') continue; if(process.argv[2]==='links') break; const c=await b.newContext(opt); const t=m=>`[${name}] ${m}`;
  for (const f of [...mods.map(x=>x+'.html'),'operations.html']) {
    const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text())); p.on('response',r=>r.status()>399&&errs.push(r.status()+' '+r.url()));
    await p.goto(B+f); await p.waitForTimeout(300);
    ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),t(`${f} no sideways scroll`));
    if (f!=='operations.html') {
      const data=await p.evaluate(()=>JSON.parse(document.querySelector('[data-lc-data]').textContent));
      const read=()=>p.evaluate(()=>({doc:document.querySelector('[data-lc-doc]').textContent,st:document.querySelector('[data-lc-status]').textContent,t:document.querySelector('[data-lc-title]').textContent,m:[...document.querySelectorAll('[data-lc-metrics] dd')].map(d=>d.textContent),f:[...document.querySelectorAll('[data-lc-fields] dd')].map(d=>d.textContent),pr:[...document.querySelectorAll('.rail [aria-pressed=true]')].map(x=>+x.dataset.step),play:document.querySelector('[data-lc-play]').textContent}));
      let good=0; for(let i=0;i<data.steps.length;i++){ await p.locator(`.rail [data-step="${i}"]`).click(); await p.waitForTimeout(300); const r=await read(), s=data.steps[i];
        if(r.doc===s.doc&&r.st===s.status&&r.t===s.t&&JSON.stringify(r.m)===JSON.stringify(s.m)&&JSON.stringify(r.f)===JSON.stringify(s.fields.map(x=>x[1]))&&r.pr.join()===String(i)) good++; else console.log('MISMATCH',f,i,JSON.stringify(r)); }
      ok(good===data.steps.length,t(`${f} all ${data.steps.length} steps show the right document, status, fields and figures`));
      let r=await read(); ok(r.play==='Play again',t(`${f} last step offers Play again`));
      await p.click('[data-lc-play]'); r=await read(); ok(r.pr.join()==='0'&&r.play==='Pause',t(`${f} Play again restarts at step 1`));
      if (f==='sales.html'||name!=='desktop') { await p.waitForFunction(()=>document.querySelector('.rail [aria-pressed=true]').dataset.step==='1',null,{timeout:7000}).catch(()=>{}); ok((await read()).pr.join()==='1',t(`${f} play advances by itself`)); }
      await p.click('[data-lc-play]'); const at=(await read()).pr.join(); ok((await read()).play==='Play lifecycle',t(`${f} pause`)); await p.waitForTimeout(5000); ok((await read()).pr.join()===at,t(`${f} stays paused`));
      if (f==='sales.html'&&name==='desktop') { await p.click('[data-lc-play]'); await p.waitForFunction(()=>document.querySelector('[data-lc-play]').textContent==='Play again',null,{timeout:40000}).catch(()=>{}); r=await read(); ok(r.pr.join()==='5'&&r.play==='Play again',t('sales play runs to the last step and stops')); }
      // fresh load: hero button scrolls and plays
      const q=await c.newPage(); await q.goto(B+f); await q.click('[data-lc-start]'); await q.waitForTimeout(1200); const s2=await q.evaluate(()=>[document.querySelector('[data-lc-play]').textContent,Math.round(document.querySelector('[data-lc]').getBoundingClientRect().top-document.querySelector('.bar').offsetHeight)]);
      ok(s2[0]==='Pause'&&s2[1]>=0&&s2[1]<40,t(`${f} hero "Play the lifecycle" brings the player just under the header and plays ${s2}`)); await q.close();
      if (name==='desktop'&&f==='crm.html'){ const q2=await c.newPage(); await q2.goto(B+f); await q2.waitForTimeout(500); ok(await q2.textContent('[data-lc-play]')==='Play lifecycle',t('does not auto-play before it is seen')); await q2.evaluate(()=>document.querySelector('[data-lc]').scrollIntoView({block:'center'})); await q2.waitForTimeout(800); ok(await q2.textContent('[data-lc-play]')==='Pause',t('auto-plays once when scrolled into view')); await q2.evaluate(()=>scrollTo(0,document.body.scrollHeight)); await q2.waitForTimeout(500); ok(await q2.textContent('[data-lc-play]')!=='Pause',t('stops when scrolled away')); await q2.close(); }
    } else {
      await p.locator('#tab-2').click(); ok(await p.isVisible('#panel-2')&&!(await p.isVisible('#panel-0')),t('overview team tabs')); await p.keyboard.press('End'); ok(await p.isVisible('#panel-3'),t('tab keys'));
      await p.click('[data-demo]'); ok(await p.isVisible('dialog'),t('walkthrough opens')); await p.click('[data-close]'); ok(!(await p.isVisible('dialog')),t('walkthrough closes'));
      ok(await p.locator('.why-grid li').count()===9&&await p.locator('.related.mods li').count()===8,t('9 unique features and 8 modules listed'));
    }
    if (name==='phone'&&f==='sales.html'){ await p.click('.menu'); ok(await p.isVisible('#nav'),t('menu opens')); await p.keyboard.press('Escape'); ok(!(await p.isVisible('#nav')),t('Escape closes menu')); }
    for (const l of await p.$$eval('a[href]',a=>a.map(x=>x.href))) { const u=l.split('#')[0]; if(!u.startsWith(B)||linkOk[u]!==undefined) continue; linkOk[u]=(await c.request.get(u)).ok(); }
    for (const l of await p.$$eval('a[href*="#"]',a=>a.map(x=>x.href).filter(h=>h.startsWith(location.origin)))) seen.add(l);
    ok(!errs.length,t(`${f} no page errors ${errs}`)); await p.close();
  }
  await c.close();
}
if(!process.argv[2]||process.argv[2]==='links'){ if(process.argv[2]==='links'){ const c0=await b.newContext(); for(const f of [...mods.map(x=>x+'.html'),'operations.html','tally-connector.html','ecosystem-3d.html?flat']){ const p0=await c0.newPage(); await p0.goto(B+f); for (const l of await p0.$$eval('a[href]',a=>a.map(x=>x.href))) { const u=l.split('#')[0]; if(u.startsWith(B)&&linkOk[u]===undefined) linkOk[u]=(await c0.request.get(u)).ok(); if(l.startsWith(B)&&l.includes('#')) seen.add(l);} await p0.close(); } }
// every #anchor link lands on an element that exists
const c=await b.newContext(); const p=await c.newPage(); let missing=[];
for (const l of seen){ await p.goto(l); const id=new URL(l).hash.slice(1); if(!(await p.$('#'+id))) missing.push(l); }
ok(!missing.length,`all ${seen.size} in-page anchors exist ${missing}`);
const dead=Object.entries(linkOk).filter(([,v])=>!v).map(([k])=>k); ok(!dead.length,`all ${Object.keys(linkOk).length} site pages linked resolve ${dead}`);
// home page additions
await p.goto(B+'ecosystem-3d.html?flat'); ok(await p.locator('#why .why-grid li').count()===9&&await p.locator('.modlinks a').count()===8,'home: unique features and module links added');
ok(await p.locator('#nav a').count()===7,'home: nav keeps all links and adds All modules');
}
console.log(`${n-bad}/${n} passed`); await b.close();
