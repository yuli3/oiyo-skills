import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const object = properties => ({
  type:'object', properties, required:Object.keys(properties), additionalProperties:false
});
const choice = (...values) => ({enum:values});
const id = {type:'string', pattern:'^[A-Za-z0-9_-]{1,32}$'};
const date = {type:'string', format:'date', pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'};
const formats = {
  pay: object({date, source:choice('log','statement'), minutes:{type:'integer',minimum:0,maximum:1440}}),
  expense: object({id, ref:id, kind:choice('payment','receipt','refund'),
    won:{type:'integer',minimum:1,maximum:999999999999}}),
  lease: object({id,date,kind:choice('signed','amended','notice','ended')})
};
export const schema = {
  $schema:'https://json-schema.org/draft/2020-12/schema',
  oneOf:Object.entries(formats).map(([topic,items])=>object({
    topic:{const:topic}, rows:{type:'array',minItems:1,maxItems:1000,items}
  }))
};

function check(value, rule) {
  if (rule.enum) return rule.enum.includes(value);
  if ('const' in rule) return value === rule.const;
  switch (rule.type) {
    case 'object':
      return value !== null && typeof value === 'object' && !Array.isArray(value) &&
        Object.keys(value).length === rule.required.length &&
        rule.required.every(k=>Object.hasOwn(value,k) && check(value[k],rule.properties[k]));
    case 'array':
      return Array.isArray(value) && value.length >= rule.minItems && value.length <= rule.maxItems &&
        Array.from(value).every(row=>check(row,rule.items));
    case 'integer':
      return Number.isSafeInteger(value) && value >= rule.minimum && value <= rule.maximum;
    case 'string': {
      if (typeof value !== 'string' || !new RegExp(rule.pattern).test(value)) return false;
      if (rule.format !== 'date') return true;
      const parsed = new Date(value+'T00:00:00Z');
      return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
    }
    default: return false;
  }
}

function group(rows,key) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key],[]);
    groups.get(row[key]).push(row);
  }
  return [...groups.keys()].sort().map(k=>[k,groups.get(k)]);
}

function daily([date, rows]) {
  const issues = [];
  function total(source) {
    const found = rows.filter(r=>r.source === source);
    // Inputs are daily totals. Adding a repeated export would inflate the discrepancy.
    if (found.length === 1) return found[0].minutes;
    issues.push((found.length ? 'duplicate_' : 'missing_') + source);
    return null;
  }
  const log = total('log'), statement = total('statement');
  const differenceMinutes = issues.length ? null : log - statement;
  if (differenceMinutes) issues.push('minutes_differ');
  return {date,log,statement,differenceMinutes,issues};
}

function expense([ref, rows]) {
  const issues = [];
  function single(kind) {
    const found = rows.filter(r=>r.kind === kind);
    if (found.length === 1) return found[0].won;
    issues.push((found.length ? 'multiple_' : 'missing_') + kind);
    return null;
  }
  const payment = single('payment'), receipt = single('receipt');
  const refunds = rows.filter(r=>r.kind === 'refund').reduce((s,r)=>s+r.won,0);
  if (payment !== null && receipt !== null && payment !== receipt) issues.push('gross_differ');
  if (payment !== null && refunds > payment) issues.push('refund_exceeds_payment');
  return {ref, ids:rows.map(r=>r.id), payment, receipt, refunds,
    netWon:payment === null || refunds > payment ? null : payment-refunds, issues};
}

export function reconcile(input) {
  if (!schema.oneOf.some(rule=>check(input,rule))) throw Error('INVALID_INPUT');
  const {rows,topic} = input;
  if (topic !== 'pay' && new Set(rows.map(r=>r.id)).size !== rows.length) throw Error('DUPLICATE_ID');
  const results = topic === 'expense' ? group(rows,'ref').map(expense)
    : topic === 'pay' ? group(rows,'date').map(daily)
    : group(rows,'date').map(([date,events])=>({
        date,events:events.map(({id,kind})=>({id,kind})),
        issues:events.length>1 ? ['same_day_order_unknown'] : []
      }));
  return {version:1,topic,results,reviewGroups:results.filter(r=>r.issues.length).length};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args=process.argv.slice(2);
    if (args.length && (args.length !== 1 || args[0] !== '--schema')) throw Error('INVALID_INPUT');
    console.log(JSON.stringify(args.length ? schema : reconcile(JSON.parse(readFileSync(0,'utf8')))));
  } catch (e) {
    console.log(JSON.stringify({error:e.message === 'DUPLICATE_ID' ? e.message : 'INVALID_INPUT'}));
    process.exitCode=2;
  }
}
