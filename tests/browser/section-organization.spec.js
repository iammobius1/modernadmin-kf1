// SPDX-License-Identifier: GPL-3.0-only
const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
async function fixture(page,request){
  await request.post('/__reset');
  const model={labels:['Maps','Example - Blast','Example - Zeds','Example - Players','Chain - Waves'],game:'Example.Game',writes:[],requests:[]};
  await page.route('**/ServerAdmin/defaults_menu*',route=>route.fulfill({contentType:'text/html',body:
    `<form action="defaultsframe"><input type="hidden" name="GameType" value="${model.game}"><select name="GameTypeSelect"><option value="${model.game}">Survival (example)</option></select><input type="submit" name="GameTypeSet" value="Select game"></form>`+
    model.labels.map((label,i)=>`<a href="defaultsframe?Page=${i===0?'defaults_maps':'defaults_rules'}&amp;GameType=${model.game}&amp;Filter=${encodeURIComponent(label)}">${esc(label)}</a>`).join('')}));
  await page.route('**/ServerAdmin/defaults_rules*',async route=>{
    const req=route.request();model.requests.push(req.url());
    if(req.method()==='POST')model.writes.push(Object.fromEntries(new URLSearchParams(req.postData())));
    const filter=new URL(req.url()).searchParams.get('Filter')||'Example - Blast';
    await route.fulfill({contentType:'text/html',body:`<form action="defaults_rules"><input type="hidden" name="Filter" value="${esc(filter)}"><input type="hidden" name="GameType" value="${model.game}"><table><tr><td><span title="Applies after saving.">Blast damage</span></td><td><input name="Example.BlastDamage" value="300"></td></tr></table><input type="submit" name="Save" value="Accept"></form>`});
  });
  await page.goto('/ServerAdmin/');await open(page);return model;
}
async function open(page){await page.evaluate(()=>ModernAdmin.admin.navigate('defaultsframe'));await expect(page.getByRole('button',{name:'Organize sections',exact:true})).toBeVisible();}
async function edit(page){await page.getByRole('button',{name:'Organize sections',exact:true}).click();}
async function folder(page,name){await page.getByRole('textbox',{name:'New folder',exact:true}).fill(name);await page.getByRole('button',{name:'Add folder',exact:true}).click();}
function box(page,name){return page.locator('details.organization-folder').filter({has:page.locator('summary').filter({hasText:name})});}
async function assign(page,label,name){await page.getByRole('combobox',{name:'Folder for '+label,exact:true}).selectOption({label:name});}
async function alias(page,label,name){const x=page.getByRole('textbox',{name:'Display name for '+label,exact:true});await x.fill(name);await x.press('Tab');}
const nav=page=>page.getByRole('navigation',{name:'Configuration sections'});
const key='modernadmin:section-layout:v1:/ServerAdmin/:example.game';

test('folders, aliases, order and collapse persist; navigation and Save retain original identities',async({page,request})=>{
  const model=await fixture(page,request);await edit(page);await folder(page,'Explosions');
  await assign(page,'Example - Blast','Explosions');await assign(page,'Example - Zeds','Explosions');
  await alias(page,'Example - Blast','Damage');await page.getByRole('button',{name:'Move up Example - Zeds',exact:true}).click();
  await expect(box(page,'Explosions').locator('a')).toHaveText(['Example - Zeds','Damage']);
  await page.getByRole('button',{name:'Done organizing',exact:true}).click();
  await box(page,'Explosions').locator('summary').click();await expect(box(page,'Explosions')).not.toHaveAttribute('open','');
  await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).folders[0].collapsed,key)).toBe(true);
  expect(model.writes).toEqual([]);expect((await(await request.get('/__state')).json()).writes).toEqual([]);
  await page.reload();await open(page);await expect(box(page,'Explosions')).not.toHaveAttribute('open','');
  await box(page,'Explosions').locator('summary').click();await nav(page).getByRole('link',{name:'Damage',exact:true}).click();
  await expect(page.locator('#section-content [name="Filter"]')).toHaveValue('Example - Blast');
  await expect(nav(page).locator('a[aria-current=page]')).toHaveText('Damage');
  await page.locator('[name="Example.BlastDamage"]').fill('450');
  page.once('dialog',d=>d.accept());await page.locator('#section-content [name="Save"]').click();
  expect(model.writes).toEqual([{Filter:'Example - Blast',GameType:'Example.Game','Example.BlastDamage':'450',Save:'Accept'}]);
  expect(model.requests.some(u=>u.includes('Filter=Damage'))).toBe(false);
});

test('dragging moves sections into folders and before siblings without network mutations',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'Explosions');
  const row=label=>page.locator('.organized-section').filter({has:page.getByRole('link',{name:label,exact:true})});
  await row('Example - Blast').getByRole('button',{name:'Drag',exact:true}).dragTo(box(page,'Explosions').locator('.organization-links'));
  await expect(box(page,'Explosions').locator('a')).toHaveText(['Example - Blast']);
  await row('Example - Zeds').getByRole('button',{name:'Drag',exact:true}).dragTo(row('Example - Blast'));
  await expect(box(page,'Explosions').locator('a')).toHaveText(['Example - Zeds','Example - Blast']);
  expect((await(await request.get('/__state')).json()).writes).toEqual([]);
});

test('keyboard controls rename, reorder and remove folders; reset restores server order',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'First');await folder(page,'Second');
  await assign(page,'Example - Blast','First');await assign(page,'Example - Zeds','First');
  await page.getByRole('button',{name:'Move down Example - Blast',exact:true}).focus();await page.keyboard.press('Enter');
  await expect(box(page,'First').locator('a')).toHaveText(['Example - Zeds','Example - Blast']);
  await box(page,'Second').getByRole('button',{name:'Move folder up',exact:true}).click();
  await expect(page.locator('.organization-folder>summary')).toHaveText(['Second (0)','First (2)']);
  const name=page.getByRole('textbox',{name:'Folder name: First',exact:true});await name.fill('Renamed');await name.press('Tab');
  await expect(box(page,'Renamed')).toBeVisible();await box(page,'Renamed').getByRole('button',{name:'Remove folder',exact:true}).click();
  await expect(page.locator('[data-folder=""] a')).toHaveText(['Maps','Example - Players','Chain - Waves','Example - Zeds','Example - Blast']);
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reset layout',exact:true}).click();
  await expect(page.locator('details.organization-folder')).toHaveCount(0);
  await expect(nav(page).locator('a')).toHaveText(['Maps','Example - Blast','Example - Zeds','Example - Players','Chain - Waves']);
});

test('export/import round trips without settings; invalid imports leave current layout intact',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'My folder');await assign(page,'Example - Blast','My folder');
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export layout',exact:true}).click();
  const data=await fs.readFile(await(await download).path(),'utf8'),parsed=JSON.parse(data);
  expect(parsed.folders[0].name).toBe('My folder');expect(data).not.toContain('synthetic-secret');expect(data).not.toContain('BlastDamage');
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reset layout',exact:true}).click();
  page.once('dialog',d=>d.accept());await nav(page).locator('input[type=file]').setInputFiles({name:'layout.json',mimeType:'application/json',buffer:Buffer.from(data)});
  await expect(box(page,'My folder').locator('a')).toHaveText(['Example - Blast']);
  for(const buffer of [Buffer.from('{oops'),Buffer.from(JSON.stringify({...parsed,version:999})),Buffer.alloc(262145,32)]){
    await nav(page).locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer});
    await expect(page.locator('.organization-status')).toContainText(/Invalid|too large/);
    await expect(box(page,'My folder').locator('a')).toHaveText(['Example - Blast']);
  }
});

test('unknown imported sections cannot become links; aliases are inert text',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'Folder');
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  saved.sections.find(s=>s.id.includes('Example - Blast')).alias='<img src=x onerror=alert(1)>';
  saved.sections.push({id:'https://evil.test/steal',alias:'Unexpected link',folder:saved.folders[0].id});
  page.once('dialog',d=>d.accept());await nav(page).locator('input[type=file]').setInputFiles({name:'layout.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  await expect(nav(page).getByRole('link',{name:'<img src=x onerror=alert(1)>',exact:true})).toBeVisible();
  await expect(nav(page).locator('img')).toHaveCount(0);await expect(nav(page).getByRole('link',{name:'Unexpected link'})).toHaveCount(0);
});

test('new sections appear ungrouped; removed sections return to their saved folder; game types are isolated',async({page,request})=>{
  const model=await fixture(page,request);await edit(page);await folder(page,'Explosions');await assign(page,'Example - Blast','Explosions');
  model.labels=model.labels.filter(s=>s!=='Example - Blast');model.labels.push('New plugin');await open(page);
  await expect(nav(page).getByRole('link',{name:'Example - Blast',exact:true})).toHaveCount(0);
  await expect(page.locator('[data-folder=""] a').filter({hasText:'New plugin'})).toBeVisible();
  model.labels.push('Example - Blast');await open(page);await expect(box(page,'Explosions').getByRole('link',{name:'Example - Blast',exact:true})).toBeVisible();
  model.game='Other.Game';await open(page);await expect(page.locator('details.organization-folder')).toHaveCount(0);
  model.game='Example.Game';await open(page);await expect(box(page,'Explosions')).toBeVisible();
});

test('unavailable storage keeps tab-local layout with an explicit export warning',async({page,request})=>{
  await page.addInitScript(()=>{Storage.prototype.getItem=function(){throw new Error('blocked');};Storage.prototype.setItem=function(){throw new Error('blocked');};});
  await fixture(page,request);await edit(page);await folder(page,'Temporary');await assign(page,'Example - Blast','Temporary');
  await expect(page.locator('.organization-status')).toContainText('changes last only in this tab');
  await open(page);await expect(box(page,'Temporary')).toBeVisible();
});

test('failed storage writes do not restore stale saved layouts on navigation',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'Saved folder');
  await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new Error('quota');};});
  await folder(page,'Unsaved folder');await assign(page,'Example - Blast','Unsaved folder');
  await open(page);await expect(box(page,'Unsaved folder').locator('a')).toHaveText(['Example - Blast']);
  await expect(page.locator('.organization-status')).toContainText('changes last only in this tab');
});

test('corrupt saved layouts recover, and separate browser origins do not share organization',async({page,request})=>{
  await fixture(page,request);
  await page.evaluate(k=>localStorage.setItem(k,'{broken'),key);await page.reload();await open(page);
  await expect(page.locator('.organization-status')).toContainText('Saved layout is invalid');
  await edit(page);await folder(page,'This address');await assign(page,'Example - Blast','This address');
  await page.goto('http://localhost:8765/ServerAdmin/');await open(page);
  await expect(page.locator('details.organization-folder')).toHaveCount(0);
  await page.goto('http://127.0.0.1:8765/ServerAdmin/');await open(page);await expect(box(page,'This address')).toBeVisible();
});

test('organizer textboxes align with adjacent controls across desktop and narrow layouts',async({page,request})=>{
  const model=await fixture(page,request);
  model.labels.push('LongSectionName'.repeat(8));await open(page);await edit(page);
  await folder(page,'Short');await folder(page,'LongFolderName'.repeat(5));
  await assign(page,'Example - Blast','Short');await assign(page,'Example - Zeds','LongFolderName'.repeat(5));
  const rect=element=>{const r=element.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const near=(a,b)=>expect(Math.abs(a-b)).toBeLessThanOrEqual(1);
  const toolbar=await page.locator('.organization-tools').evaluate(node=>{
    const box=element=>{const r=element.getBoundingClientRect();return {bottom:r.bottom,height:r.height};};
    return [box(node.querySelector('input[type=text]')),...[...node.querySelectorAll('button')].map(box)];
  });
  for(const button of toolbar.slice(1)){near(button.bottom,toolbar[0].bottom);near(button.height,toolbar[0].height);}
  for(const width of [1440,1280,1024,1001,1000,900,650,390,320]){
    await page.setViewportSize({width,height:1150});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const folders=await page.locator('.organization-folder-tools input').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,width:r.width};}));
    near(folders[0].x,folders[1].x);near(folders[0].width,folders[1].width);
    const rows=page.locator('.organized-section');
    let first;
    for(let i=0;i<await rows.count();i++){
      const row=rows.nth(i),input=await row.locator('input[type=text]').evaluate(rect),select=await row.locator('select').evaluate(rect);
      near(input.bottom,select.bottom);near(input.height,select.height);
      if(first){near(input.x,first.input.x);near(input.width,first.input.width);near(select.x,first.select.x);near(select.width,first.select.width);}
      else first={input,select};
      expect(input.width).toBeGreaterThan(50);expect(select.width).toBeGreaterThan(50);
      expect(input.right).toBeLessThanOrEqual(select.x);expect(select.right).toBeLessThanOrEqual(width);
      if(width>1000){
        const controls=await row.locator(':scope > button, :scope > a').evaluateAll(nodes=>nodes.map(n=>({
          text:n.textContent,bottom:n.getBoundingClientRect().bottom
        })));
        for(const control of controls)expect(Math.abs(control.bottom-input.bottom),JSON.stringify({width,control,input})).toBeLessThanOrEqual(1);
      }
    }
  }
  expect(model.writes).toEqual([]);expect((await(await request.get('/__state')).json()).writes).toEqual([]);
});

test('responsive organization remains usable and produces synthetic screenshots',async({page,request})=>{
  await fixture(page,request);await edit(page);await folder(page,'Explosions');await folder(page,'Zed progression');
  for(const label of ['Example - Blast','Example - Zeds','Example - Players'])await assign(page,label,'Explosions');
  await assign(page,'Chain - Waves','Zed progression');await alias(page,'Example - Blast','Blast');await alias(page,'Example - Zeds','Zeds');await alias(page,'Example - Players','Players');
  for(const width of [1440,900,390]){
    await page.setViewportSize({width,height:1150});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(process.env.UPDATE_SCREENSHOTS==='1' && width!==900)await page.screenshot({path:`docs/screenshots/section-organization-edit${width===1440?'':'-'+width}.png`,fullPage:true});
  }
  await page.getByRole('button',{name:'Done organizing',exact:true}).click();
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:1150});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(process.env.UPDATE_SCREENSHOTS==='1')await page.screenshot({path:`docs/screenshots/section-organization-${width}.png`,fullPage:true});
  }
});
