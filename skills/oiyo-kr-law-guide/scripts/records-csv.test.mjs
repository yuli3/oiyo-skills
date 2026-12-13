import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {auditCSV,templates} from './records-csv.mjs';
const run=(topic,input)=>spawnSync(process.execPath,[fileURLToPath(new URL('./records-csv.mjs',import.meta.url)),topic],{encoding:'utf8',input});
for(const [topic,csv] of Object.entries(templates)) test(topic+' CLI and API',()=>{
  const r=run(topic,csv);
  assert.equal(r.status,0);
  assert.deepEqual(JSON.parse(r.stdout),auditCSV(topic,csv));
});
test('quoted BOM CRLF, no amount-based match',()=>{
  const a=auditCSV('expense','\uFEFF'+templates.expense.replaceAll('\n','\r\n').replace('T1','"T1"'));
  assert.equal(a.results[0].netWon,8000);
  assert.equal(a.reviewGroups,0);
  assert.deepEqual(a.unlinked,[{line:5,issue:'missing_ref'}]);
  assert.ok(a.needsReview);
});
test('unlinked only, reordered columns',()=>{
  const a=auditCSV('expense','kind,ref,id,won\n\nreceipt,,R,125');
  assert.equal(a.unlinked[0].line,3);
  assert.deepEqual(a.results,[]);
  assert.ok(a.needsReview);
});
test('duplicate across linked and unlinked',()=>{
  assert.throws(()=>auditCSV('expense',templates.expense.replace('R2','P1')),/DUPLICATE_ID/);
});
test('empty, malformed, over limit, formula, unknown columns',()=>{
  for(const csv of ['date,source,minutes',templates.pay.replace('480',''),templates.pay.replace('480','"480'),templates.pay.replace('480','=2+2'),templates.pay.replace('480','4e2'),templates.pay.replace('minutes','source'),templates.pay+'\n2026-01-01,log,0'.repeat(999)])
    assert.throws(()=>auditCSV('pay',csv));
  assert.throws(()=>auditCSV('expense',templates.expense.replace('R2,,','R2,,extra,')));
});
test('raw values not echoed on failure',()=>{
  const r=run('pay','name,private\nprivate,private');
  assert.equal(r.status,2);
  assert.equal(r.stderr,'');
  assert.deepEqual(JSON.parse(r.stdout),{error:'INVALID_HEADER'});
});
