// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const data=require('../../src/command-data.js');
test('complete research catalog retains excluded and context-dependent evidence',()=>{assert.equal(data.meta.scriptFiles,3763);assert.ok(data.records.length>1300);assert.ok(data.records.some(r=>r[0]==='EnableCheats'&&r[3].includes('Excluded')&&!r[5]));assert.ok(data.records.some(r=>r[0]==='memstat'&&r[3].includes('Unavailable')&&!r[5]));assert.ok(data.records.some(r=>r[0]==='obj classes'&&r[3].includes('large output')&&!r[5]));});
test('automatic insertion is restricted to the reviewed read vocabulary',()=>{const allowed=/^(?:get(?:all)?\s+[\w.]+\s+\w+|getmaxtickrate|getcurrenttickrate|namecount|obj hash|obj list class=KFGameType)$/i;for(const row of data.records.filter(r=>r[5]))assert.match(row[0],allowed);assert.ok(data.records.filter(r=>r[5]).length>700);});
