'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ZX = require('../public/js/engine.js');

test('chipset-aware tiering recognises flagship processors', () => {
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Snapdragon 8 Gen 3'),3);
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Dimensity 9300'),3);
});

test('chipset-aware tiering recognises mid-range processors', () => {
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','MediaTek Helio G96'),2);
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Snapdragon 778G'),2);
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Dimensity 8300'),2);
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Snapdragon 8s Gen 3'),2);
});

test('entry-level chipset classification remains conservative', () => {
  assert.equal(ZX.tier({name:'Unknown phone',known:null},0,0,'','Helio A22'),1);
});

test('existing device catalogue tier remains authoritative', () => {
  assert.equal(ZX.tier({name:'Test phone',known:{t:2}},12,8,'Adreno 830','Snapdragon 8 Elite'),2);
});

test('sensitivity output stays bounded and scopes remain ordered', () => {
  for (const ps of Object.keys(ZX.PS)) {
    const result = ZX.calc({ps,tier:2,hz:90,size:6.6,dpr:2.75,tune:'0'});
    assert.equal(result.vals.length,6);
    for (const [,value] of result.vals) assert.ok(Number.isInteger(value) && value >= 1 && value <= 200);
    for (let i=1;i<5;i++) assert.ok(result.vals[i-1][1] >= result.vals[i][1]);
  }
});

test('admin device performance metadata survives catalogue loading', () => {
  ZX.setCustom([{b:'TestBrand',m:'Test Model',t:2,hz:90,sz:6.5,cpu:'Snapdragon 778G',ram:'8GB',gpu:'Adreno 642L',os:'Android 14',perf:87,gam:62}]);
  const item = ZX.LIST[0];
  assert.equal(item.perf,87);
  assert.equal(item.gam,62);
  assert.equal(item.cpu,'Snapdragon 778G');
  ZX.setCustom([]);
});
