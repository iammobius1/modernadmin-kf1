// SPDX-License-Identifier: GPL-3.0-only
const {test}=require('node:test'),assert=require('node:assert/strict');
const {presets,contrast,derive}=require('../../src/themes.js');
test('WCAG reference contrast values',()=>{assert.equal(contrast('#000000','#ffffff'),21);assert.equal(contrast('#ffffff','#ffffff'),1);});
for(const [name,colors]of Object.entries(presets))test(name+' derived surfaces remain readable',()=>{const d=derive(colors);assert(d.valid);assert(d.ratios.text>=4.5);assert(d.ratios.muted>=4.5);assert(d.ratios.button>=4.5);assert(d.ratios.border>=3);assert(d.ratios.focus>=3);});
test('all foreground/background grayscale combinations are checked, not blindly accepted',()=>{for(const bg of ['#000000','#333333','#777777','#bbbbbb','#ffffff'])for(const ink of ['#000000','#333333','#777777','#bbbbbb','#ffffff']){const d=derive({bg,ink,accent:'#ff6575'});if(d.valid){assert(contrast(ink,bg)>=4.5);assert(contrast(ink,d.panel)>=4.5);}if(bg===ink)assert.equal(d.valid,false);}});
test('malformed color input is rejected',()=>assert.throws(()=>derive({bg:'red',ink:'#ffffff',accent:'#ff6575'})));
