// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require('@playwright/test');

test('generic PlayInfo rows preserve mixed control order at desktop and mobile widths', async ({ page, request }) => {
  await request.post('/__reset');
  await page.route('**/ServerAdmin/defaults_rules*', route => route.fulfill({contentType:'text/html',body:`
    <form action="defaults_rules"><input type="hidden" name="Filter" value="Unrelated plugin">
    <table>${['First chance','First chain','Second chance','Second chain','Beginner offset','Normal offset','Hard offset'].map((label,i)=>
      `<tr><td><span title="Applies after saving; this is a description that should wrap without splitting related fields into different columns.">${label}</span></td><td><input type="${i===1||i===3?'checkbox':'text'}" name="Unrelated.Field${i}" value="${i===1||i===3?'True':'20'}"></td></tr>`).join('')}</table>
    <input type="submit" name="Save" value="Accept"></form>`}));
  await page.goto('/ServerAdmin/');
  await page.evaluate(()=>ModernAdmin.admin.navigate('defaults_rules?Filter=Unrelated%20plugin'));
  const rows=page.locator('.settings-list > label');
  await expect(rows).toHaveCount(7);
  for (const width of [1440,1024,900,650,390]) {
    await page.setViewportSize({width,height:1100});
    const bounds=await rows.evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,bottom:r.bottom};}));
    for(let i=1;i<bounds.length;i++) {expect(bounds[i].x).toBe(bounds[0].x);expect(bounds[i].y).toBeGreaterThanOrEqual(bounds[i-1].bottom);}
    expect(await rows.locator('input').evaluateAll(nodes=>nodes.map(n=>n.name))).toEqual(Array.from({length:7},(_,i)=>`Unrelated.Field${i}`));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(process.env.UPDATE_SCREENSHOTS==='1' && [1440,390].includes(width)) await page.screenshot({path:`docs/screenshots/plugin-settings-${width}.png`,fullPage:true});
  }
});

test('same-name mutators show distinct class identities without merging submitted choices', async ({ page, request }) => {
  await request.post('/__reset');
  const writes=[];
  const classes=['FirstPack.Example','SecondPack.Example'];
  await page.route('**/ServerAdmin/current_mutators', async route=>{
    if(route.request().method()==='POST') writes.push(Object.fromEntries(new URLSearchParams(route.request().postData())));
    await route.fulfill({contentType:'text/html',body:`<form action="current_mutators"><table>
      ${[...classes,classes[0]].map(c=>`<tr><td><input type="checkbox" name="${c}" value="True">Same display name</td><td>Original description</td></tr>`).join('')}
      <tr><td><input type="checkbox" name="OtherPack.Unique" value="True">Unique name</td></tr>
      <tr><td><input type="radio" name="Loadout" value="ThirdPack.A">Same grouped name</td></tr>
      <tr><td><input type="radio" name="Loadout" value="FourthPack.B">Same grouped name</td></tr>
      </table><input type="submit" name="setmutes" value="Save"></form>`});
  });
  await page.goto('/ServerAdmin/');
  await page.evaluate(()=>ModernAdmin.admin.navigate('current_mutators'));
  await expect(page.locator('.mutator-identity')).toHaveCount(4);
  for(const c of [...classes,'ThirdPack.A','FourthPack.B']) await expect(page.locator('.mutator-identity').getByText(c,{exact:true})).toBeVisible();
  await expect(page.locator('[name="FirstPack.Example"]')).toHaveCount(1);
  await expect(page.getByRole('checkbox',{name:'Same display name (SecondPack.Example)',exact:true})).toBeVisible();
  await expect(page.locator('[name="OtherPack.Unique"]').locator('..').locator('.mutator-identity')).toHaveCount(0);
  if(process.env.UPDATE_SCREENSHOTS==='1') await page.screenshot({path:'docs/screenshots/mutator-identities.png',fullPage:true});
  await page.locator('[name="SecondPack.Example"]').check();
  await page.locator('[value="FourthPack.B"]').check();
  page.once('dialog',d=>d.accept());await page.locator('[name="setmutes"]').click();
  await expect.poll(()=>writes.length).toBe(1);
  expect(writes[0]).toEqual({'SecondPack.Example':'True',Loadout:'FourthPack.B',setmutes:'Save'});
});
