'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { syncChannelProgress, resetChannelOpens } = require('../verification-state.js');

const base = [
  {id:'wa',platform:'whatsapp',label:'WhatsApp Channel',url:'https://example.com/wa'},
  {id:'tg',platform:'telegram',label:'Telegram Channel',url:'https://example.com/tg'}
];

function session() {
  return {
    o:{wa:123,tg:456}, sh:5, last:789, pend:987,
    ok:true, gens:2, gen:1, fails:0
  };
}

test('first channel revision invalidates legacy verification progress', () => {
  const s=session();
  assert.equal(syncChannelProgress(s,base),true);
  assert.deepEqual(s.o,{});
  assert.equal(s.sh,0);
  assert.equal(s.last,0);
  assert.equal(s.pend,0);
  assert.equal(s.ok,false);
  assert.equal(s.gens,0);
  assert.equal(s.gen,1);
});

test('unchanged channel settings preserve current progress', () => {
  const s=session();
  syncChannelProgress(s,base);
  s.o.wa=111;
  s.sh=2;
  assert.equal(syncChannelProgress(s,base),false);
  assert.deepEqual(s.o,{wa:111});
  assert.equal(s.sh,2);
});

test('editing a channel URL invalidates old join and share progress', () => {
  const s=session();
  syncChannelProgress(s,base);
  s.o={wa:111,tg:222};
  s.sh=4;
  const edited=base.map(ch=>({...ch}));
  edited[0].url='https://example.com/new-wa';
  assert.equal(syncChannelProgress(s,edited),true);
  assert.deepEqual(s.o,{});
  assert.equal(s.sh,0);
  assert.equal(s.ok,false);
});

test('adding a channel invalidates old progress so the new channel is required', () => {
  const s=session();
  syncChannelProgress(s,base);
  s.o={wa:111,tg:222};
  s.sh=5;
  const added=base.concat({id:'ch-new',platform:'other',label:'New Channel',url:'https://example.com/new'});
  assert.equal(syncChannelProgress(s,added),true);
  assert.deepEqual(s.o,{});
  assert.equal(s.sh,0);
  assert.equal(s.ok,false);
});

test('each generation attempt clears channel-open progress but keeps share and verification counters', () => {
  const s=session();
  resetChannelOpens(s);
  assert.deepEqual(s.o,{});
  assert.equal(s.sh,5);
  assert.equal(s.last,789);
  assert.equal(s.pend,987);
  assert.equal(s.ok,true);
  assert.equal(s.gens,2);
  assert.equal(s.gen,1);
});
