// SPDX-License-Identifier: GPL-3.0-only
const { test, expect } = require('@playwright/test');

test('unknown PlayInfo dropdowns and pool checkboxes save together without special UI code', async ({ page, request }) => {
  await request.post('/__reset');
  const writes=[];
  let mode='Default', variant='A', included=true, rules='', weight='1';
  const help='Changes apply at the next safe boundary after saving.';
  await page.route('**/ServerAdmin/defaultsframe', route=>route.fulfill({contentType:'text/html',body:'<a href="defaults_rules?Filter=ExampleSelection">Selection settings</a>'}));
  await page.route('**/ServerAdmin/defaults_rules*', async route=>{
    if(route.request().method()==='POST') {
      const values=Object.fromEntries(new URLSearchParams(route.request().postData()));
      writes.push(values);mode=values['ExampleSelection.Mode'];variant=values['ExampleSelection.Variant'];included=values['ExampleSelection.bIncluded']==='True';
      rules=values['ExampleSelection.Rules'];weight=values['ExampleSelection.Weight'];
    }
    const options=(values,current)=>values.map(value=>`<option value="${value}" ${value===current?'selected':''}>${value}</option>`).join('');
    await route.fulfill({contentType:'text/html',body:`<form method="post" action="defaults_rules">
      <input type="hidden" name="Filter" value="ExampleSelection"><input type="hidden" name="GameType" value="KFMod.KFGameType">
      <table><tr><td><span title="${help}">Selection mode</span></td><td><select name="ExampleSelection.Mode">${options(['Default','Fixed','Random'],mode)}</select></td></tr>
      <tr><td><span title="${help}">Selection variant</span></td><td><select name="ExampleSelection.Variant">${options(['A','B','C'],variant)}</select></td></tr>
      <tr><td><span title="${help}">Include example</span></td><td><input type="checkbox" name="ExampleSelection.bIncluded" value="True" ${included?'checked':''}></td></tr>
      <tr><td><span title="${help}">Rules</span></td><td><input name="ExampleSelection.Rules" value="${rules}" type="text"></td></tr>
      <tr><td><span title="${help}">Weight</span></td><td><input name="ExampleSelection.Weight" value="${weight}" type="text"></td></tr></table>
      <input type="submit" name="Save" value="Accept"></form>`});
  });
  await page.goto('/ServerAdmin/');
  await page.getByRole('link',{name:'Configuration & maps',exact:true}).click();
  await page.getByRole('link',{name:'Selection settings',exact:true}).click();
  const modeInput=page.locator('[name="ExampleSelection.Mode"]');
  const variantInput=page.locator('[name="ExampleSelection.Variant"]');
  await expect(modeInput).toHaveAttribute('title',help);
  await modeInput.selectOption('Random');await variantInput.selectOption('C');
  await page.locator('[name="ExampleSelection.bIncluded"]').uncheck();
  const ruleText='Arena-*=Blue;Test=Default;Calendar=1201-0106,0601-0831';
  await page.locator('[name="ExampleSelection.Rules"]').fill(ruleText);
  await page.locator('[name="ExampleSelection.Weight"]').fill('25');
  expect(writes).toHaveLength(0);
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#section-content [name="Save"]').click();
  await expect.poll(()=>writes.length).toBe(1);
  expect(writes[0]).toEqual({Filter:'ExampleSelection',GameType:'KFMod.KFGameType','ExampleSelection.Mode':'Random','ExampleSelection.Variant':'C','ExampleSelection.Rules':ruleText,'ExampleSelection.Weight':'25',Save:'Accept'});
  await expect(modeInput).toHaveValue('Random');await expect(variantInput).toHaveValue('C');
  await expect(page.locator('[name="ExampleSelection.Rules"]')).toHaveValue(ruleText);
  await expect(page.locator('[name="ExampleSelection.Weight"]')).toHaveValue('25');
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('unknown PlayInfo fields retain descriptions and exact generic form payloads', async ({ page, request }) => {
  await request.post('/__reset');
  const writes = [];
  const timing = 'Changes apply after saving. Existing objects are unchanged.';
  const hostile = 'Help includes <img src=x onerror=alert(1)> as plain text.';
  let rate = '0.25', enabled = true;
  await page.route('**/ServerAdmin/defaultsframe', route => route.fulfill({ contentType:'text/html', body:'<html><body><a href="defaults_rules?Filter=CommunityExample">Example settings</a></body></html>' }));
  await page.route('**/ServerAdmin/defaults_rules*', async route => {
    if (route.request().method() === 'POST') {
      const values = Object.fromEntries(new URLSearchParams(route.request().postData()));
      writes.push(values);rate=values['CommunityExample.Rate'];enabled=values['CommunityExample.bEnabled']==='True';
    }
    await route.fulfill({contentType:'text/html',body:`<html><body><form method="post" action="defaults_rules">
      <input type="hidden" name="Filter" value="CommunityExample"><input type="hidden" name="GameType" value="KFMod.KFGameType">
      <table><tr><td><span title="${timing.replaceAll(' ','&nbsp;')}">Example rate</span></td><td><input name="CommunityExample.Rate" value="${rate}" type="text"></td><td><span title="Required Security Level"></span></td></tr>
      <tr><td><span title="${hostile.replaceAll('<','&lt;').replaceAll('>','&gt;')}">Example enabled</span></td><td><input name="CommunityExample.bEnabled" value="True" type="checkbox" ${enabled?'checked':''}></td><td><span title="Required Security Level">0</span></td></tr></table>
      <input type="submit" name="Save" value="Accept"></form></body></html>`});
  });
  await page.goto('/ServerAdmin/');
  await page.getByRole('link',{name:'Configuration & maps',exact:true}).click();
  await page.getByRole('link',{name:'Example settings',exact:true}).click();
  const rateInput=page.locator('[name="CommunityExample.Rate"]');
  await expect(rateInput).toHaveAttribute('title',timing);
  await expect(page.locator('#section-content .field-help').filter({hasText:timing})).toBeVisible();
  await expect(page.locator('#section-content .field-help').filter({hasText:hostile})).toBeVisible();
  await expect(page.locator('#section-content img')).toHaveCount(0);
  await rateInput.fill('3.5');await page.locator('[name="CommunityExample.bEnabled"]').uncheck();
  expect(writes).toHaveLength(0);
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#section-content [name="Save"]').click();
  await expect.poll(()=>writes.length).toBe(1);
  expect(writes[0]).toEqual({'CommunityExample.Rate':'3.5',Filter:'CommunityExample',GameType:'KFMod.KFGameType',Save:'Accept'});
  await expect(rateInput).toHaveValue('3.5');
  await expect(rateInput).toHaveAttribute('title',timing);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
