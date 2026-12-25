import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { prepare } from './intake.mjs';
for (const topic of ['pay','expense','lease']) test(topic,()=>{
  const {missing} = prepare({topic,ready:[]});
  assert.equal(missing.length,4);
  assert.deepEqual(prepare({topic,ready:missing.map(r=>r.id)}).missing,[]);
});
test('reject unexpected data',()=>{
  for (const ready of [['hours','hours'],['contract'],['__proto__'],null])
    assert.throws(()=>prepare({topic:'pay',ready}));
  assert.throws(()=>prepare({topic:'pay',ready:[],name:'example'}));
  assert.throws(()=>prepare({topic:'constructor',ready:[]}));
});
test('CLI does not echo malformed input',()=>{
  const r=spawnSync(process.execPath,[fileURLToPath(new URL('./intake.mjs',import.meta.url))],{input:'private',encoding:'utf8'});
  assert.equal(r.status,2);
  assert.deepEqual(JSON.parse(r.stdout),{error:'INVALID_INPUT'});
  assert.equal(r.stderr,'');
});
