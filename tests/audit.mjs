import { chromium } from 'playwright';
const B='http://127.0.0.1:4188/'; const pages=['ecosystem-3d.html?flat','ecosystem-3d.html','operations.html','sales.html','inventory.html','purchasing.html','finance.html','crm.html','hr.html','manufacturing.html','projects.html','tally-connector.html'];
const sizes=[['small phone',360,740],['phone',390,844],['large phone',430,932],['landscape',844,390],['tablet',768,1024]];
const b=await chromium.launch({executablePath:process.env.PW_CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const want=process.argv[2];
for (const [sn,w,h] of sizes) { if(want&&want!==sn) continue; const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<800||sn==='landscape',hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  for (const pg of pages) { if(sn!=='phone'&&pg==='ecosystem-3d.html') continue; const p=await c.newPage(); await p.goto(B+pg); await p.waitForTimeout(600);
    const r=await p.evaluate(()=>{ const W=innerWidth, out={overflow:document.documentElement.scrollWidth-W, wide:[], small:[], tiny:[]};
      for (const e of document.querySelectorAll('body *')) { const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden') continue; const b=e.getBoundingClientRect(); if(!b.width) continue;
        if (b.right>W+1 && !e.closest('.stage3d,.pins,#world,.sr,.skip')) out.wide.push(e.tagName+'.'+e.className+' '+Math.round(b.right));
        if (e.matches('a,button,select,input,[role=tab]') && !e.closest('.skip,.sr,footer p') && (b.height<44||b.width<44) && !(e.matches('a')&&getComputedStyle(e).display==='inline'&&e.closest('p'))) out.small.push((e.textContent.trim().slice(0,22)||e.tagName)+' '+Math.round(b.width)+'x'+Math.round(b.height));
        if (e.childNodes.length && [...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()) && parseFloat(cs.fontSize)<12 && !e.closest('.stage3d,.screen')) out.tiny.push(e.tagName+' '+cs.fontSize+' '+e.textContent.trim().slice(0,20)); }
      out.wide=[...new Set(out.wide)].slice(0,6); out.small=[...new Set(out.small)].slice(0,12); out.tiny=[...new Set(out.tiny)].slice(0,6); return out; });
    console.log(`[${sn} ${w}x${h}] ${pg} overflow=${r.overflow}` + (r.wide.length?`\n   wide: ${r.wide.join(' | ')}`:'') + (r.small.length?`\n   small taps: ${r.small.join(' | ')}`:'') + (r.tiny.length?`\n   tiny text: ${r.tiny.join(' | ')}`:''));
    await p.close(); }
  await c.close(); }
await b.close();
