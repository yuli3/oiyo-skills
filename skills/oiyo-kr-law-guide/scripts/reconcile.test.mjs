import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {reconcile,schema} from './reconcile.mjs';
const cli=(input,...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('./reconcile.mjs',import.meta.url)),...args],{encoding:'utf8',input});
const date='2026-12-01';
const log={date,source:'log',minutes:480};
const payment={id:'P1',ref:'T1',kind:'payment',won:10000};
const receipt={...payment,id:'R1',kind:'receipt'};
const refund={...payment,id:'F1',kind:'refund',won:2000};
const signed={id:'A',date,kind:'signed'};
const data={
  pay:[log,{...log,source:'statement',minutes:450}],
  expense:[payment,receipt,refund,{...refund,id:'F2'}],
  lease:[{...signed,date:'2026-12-02',id:'B',kind:'amended'},signed]
};
const result=(topic,rows=data[topic])=>reconcile({topic,rows}).results;
for(const [topic,rows] of Object.entries(data)) test(topic+' API agrees with CLI',()=>{
  const input={topic,rows},r=cli(JSON.stringify(input));
  assert.equal(r.status,0);
  assert.deepEqual(JSON.parse(r.stdout),reconcile(input));
});
test('schema',()=>assert.deepEqual(JSON.parse(cli('','--schema').stdout),schema));
test('day totals, missing vs zero, duplicate',()=>{
  assert.equal(result('pay')[0].differenceMinutes,30);
  const [day]=result('pay',[{...log,minutes:0}]);
  assert.deepEqual([day.log,day.statement,day.differenceMinutes],[0,null,null]);
  assert.deepEqual(result('pay',[log,log])[0].issues,['duplicate_log','missing_statement']);
});
test('partial refunds and independent references',()=>{
  assert.equal(result('expense')[0].netWon,6000);
  const groups=result('expense',[payment,{...receipt,ref:'T2'}]);
  assert.deepEqual(groups.map(r=>r.issues),[['missing_receipt'],['missing_payment']]);
});
test('ambiguous and excessive refunds',()=>{
  assert.equal(result('expense',[payment,{...payment,id:'P2'}])[0].netWon,null);
  assert.equal(result('expense',[payment,{...refund,won:10001}])[0].netWon,null);
  assert.throws(()=>result('expense',[refund,refund]),/DUPLICATE_ID/);
});
test('dates ordered without inventing same-day sequence',()=>{
  assert.equal(result('lease')[0].date,date);
  assert.deepEqual(result('lease',[signed,{...signed,id:'B'}])[0].issues,['same_day_order_unknown']);
});
test('reject invalid dates, units and extra fields',()=>{
  for(const row of [{...log,date:'2026-02-29'},{...log,minutes:1441},{...log,name:'sample'}])
    assert.throws(()=>result('pay',[row]),/INVALID_INPUT/);
  assert.throws(()=>result('expense',[{...refund,won:0.25}]));
  assert.throws(()=>result('lease',[]));
});
test('no raw input in error',()=>{
  const r=cli('private sample');
  assert.equal(r.status,2);
  assert.equal(r.stderr,'');
  assert.deepEqual(JSON.parse(r.stdout),{error:'INVALID_INPUT'});
});
