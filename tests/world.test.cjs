const test = require('node:test');
const assert = require('node:assert/strict');
const {packs,validate} = require('../scripts/messages.cjs');
const {create,language} = require('../web/locale.js');

test('every language is required, including the last message',()=>{
  assert.equal(Object.keys(packs).length,14);
  validate(packs);
  for(const [code,pack] of Object.entries(packs)){
    const broken={...pack};
    delete broken['sky.ready'];
    assert.throws(()=>validate({...packs,[code]:broken}),/missing sky.ready/);
  }
});

test('Arabic direction is set from the cookie before constructing the launcher',()=>{
  assert.equal(create(packs,language(packs,'a=b; world_v1=ar.SG','en.SG')).dir,'rtl');
  assert.equal(create(packs,language(packs,'','de.DE')).dir,'ltr');
});

test('wallet notices use the player language and Arabic plural forms',()=>{
  const ar=create(packs,'ar');
  for(const [suffix,n] of [['Zero',0],['One',1],['Two',2],['Few',3],['Many',12],['',100]]){
    assert.equal(ar.cores('count',n),packs.ar['wallet.count'+suffix].replace('{n}',String(n)));
  }
  assert.equal(create(packs,'en').cores('count',1),'1 core');
  assert.equal(create(packs,'en').cores('count',2),'2 cores');
});
