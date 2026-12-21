import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, extname, join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Optional local gate. Reuse the pinned library's Playwright installation;
// no package or browser download is performed by this test.
const root = fileURLToPath(new URL('../', import.meta.url));
const modules = resolve(process.env.SANKOFA_LOCAL_NODE_MODULES ||
  join(root, '../sankofa-visual-template-library/node_modules'));
const { chromium } = await import(pathToFileURL(join(modules, 'playwright-core/index.mjs')).href);
const dist = join(root, 'dist');
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.xml':'application/xml' };
const server = createServer(async (req,res) => {
  try {
    const name = new URL(req.url,'http://localhost').pathname.replace(/^\//,'') || 'index.html';
    const file = resolve(dist,name);
    assert(file.startsWith(dist+sep));
    const body = await readFile(file);
    res.writeHead(200, {'Content-Type':mime[extname(file)]||'application/octet-stream'});
    res.end(body);
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0,'127.0.0.1',r));
const origin = 'http://127.0.0.1:'+server.address().port;
let browser;
let failures=0;
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true});
  for(const width of [320,390,430,1363]){
    const ctx=await browser.newContext({viewport:{width,height:900}});
    const external=[], errors=[], bad=[];
    await ctx.route('**/*', async route=>{
      if(!route.request().url().startsWith(origin+'/')) {external.push(route.request().url()); return route.abort();}
      await route.continue();
    });
    const page=await ctx.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{ if(r.status()>=400)bad.push(r.status()+' '+r.url()); });
    try{
      await page.goto(origin+'/design-system.html',{waitUntil:'networkidle'});
      const lab=page.locator('#portfolio-lab-mount');
      await lab.waitFor({state:'visible'});
      assert.equal(await page.locator('#portfolio-lab-fallback').isVisible(),false);
      assert.equal(await lab.locator('.portfolio-lab-chip').count(),5);
      const results=lab.locator('.portfolio-lab-evidence-card');
      assert.equal(await results.count(),6);
      const dims=await page.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth}));
      assert(dims.body<=width+1,JSON.stringify(dims));
      const search=lab.getByRole('searchbox');
      await search.fill('Water PWA');
      await page.waitForFunction(()=>document.querySelectorAll('.portfolio-lab-evidence-card').length===1);
      assert.match(await results.innerText(),/Water PWA/);
      await search.fill('no-such-synthetic-project');
      await lab.getByText('No Sankofa projects match your current search.').waitFor();
      await lab.getByRole('button',{name:'Reset project filters'}).click();
      await page.waitForFunction(()=>document.querySelectorAll('.portfolio-lab-evidence-card').length===6);
      await lab.getByRole('combobox',{name:'Filter projects by maturity'}).selectOption('Prototype');
      await page.waitForFunction(()=>document.querySelectorAll('.portfolio-lab-evidence-card').length===1);
      assert.match(await results.innerText(),/Water PWA/);
      await lab.getByRole('button',{name:'All projects',exact:true}).click();
      await page.waitForFunction(()=>document.querySelectorAll('.portfolio-lab-evidence-card').length===6);
      const map=lab.getByRole('region',{name:'Interactive workflow system map'});
      await map.getByRole('tab',{name:/Compose/}).click();
      assert.equal(await map.getAttribute('data-step'),'build');
      await map.getByRole('tab',{name:/Compose/}).press('ArrowRight');
      assert.equal(await map.getAttribute('data-step'),'handover');
      const contact=lab.getByRole('region',{name:'Direct contact enquiry'});
      assert.match(await contact.getByRole('link',{name:'Prepare an email'}).getAttribute('href'),/^mailto:/);
      assert.match(await contact.getByRole('link',{name:'Open WhatsApp'}).getAttribute('href'),/^https:\/\/wa\.me\//);
      assert.equal(await ctx.cookies().then(c=>c.length),0);
      assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
      assert.deepEqual(external,[]);
      assert.deepEqual(errors,[]);
      assert.deepEqual(bad,[]);
      console.log('PASS',width,'px: 5 components, 6 evidence cards, search/filter/reset, keyboard workflow, contact links, viewport, no external requests/cookies/storage/errors');
    }catch(e){ failures++; console.log('FAIL',width,e.stack,JSON.stringify({external,errors,bad})); }
    await ctx.close();
  }
  const ctx=await browser.newContext();
  const page=await ctx.newPage();
  const external=[], errors=[], bad=[];
  await ctx.route('**/*',r=>{ if(!r.request().url().startsWith(origin+'/')){external.push(r.request().url());return r.abort();}return r.continue();});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
  for(const route of (await readdir(dist)).filter(f=>f.endsWith('.html'))){
    await page.goto(origin+'/'+route,{waitUntil:'networkidle'});
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,''],route);
  }
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(await ctx.cookies(),[]);
  console.log('PASS all 14 HTML pages: no external passive requests, cookies, web storage, response or JavaScript errors');
  await page.goto(origin+'/contact.html?goal=shop');
  await page.evaluate(()=>{window.__opened=[];window.open=(...args)=>window.__opened.push(args);});
  await page.locator('#name').fill('Synthetic Tester');
  await page.locator('#email').fill('tester@example.invalid');
  await page.locator('#stage').selectOption({index:1});
  await page.locator('[data-whatsapp-enquiry]').click();
  const opened=await page.evaluate(()=>window.__opened);
  assert.equal(opened.length,1);assert.match(opened[0][0],/^https:\/\/wa\.me\//);
  assert.match(decodeURIComponent(opened[0][0]),/Synthetic Tester/);
  assert.deepEqual(external,[]);
  console.log('PASS contact: synthetic WhatsApp intent assembled only on click; intercepted before transmission');
  await ctx.close();
  const noJS=await browser.newContext({javaScriptEnabled:false});
  const fallbackExternal=[];
  await noJS.route('**/*',r=>{if(!r.request().url().startsWith(origin+'/')){fallbackExternal.push(r.request().url());return r.abort();}return r.continue();});
  const p=await noJS.newPage();
  await p.goto(origin+'/design-system.html');
  assert(await p.locator('#portfolio-lab-fallback').isVisible());
  assert(await p.locator('#portfolio-lab-fallback li').count()>=6);
  assert.equal(await p.locator('#portfolio-lab-mount').isVisible(),false);
  assert.deepEqual(fallbackExternal,[]);
  console.log('PASS no-JavaScript fallback: evidence accessible without React bundle');
  await noJS.close();
}finally{await browser?.close();await new Promise(r=>server.close(r));}
if(failures)process.exitCode=1;
