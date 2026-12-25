import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const topics = {
  pay: { items: { terms:'근무 조건 메모', hours:'날짜별 근무 기록', slip:'급여명세서', deposits:'입금 기록' },
    question:'근무 기록과 급여명세서에서 어느 기간을 함께 비교할까요?' },
  expense: { items: { purpose:'지출 날짜와 목적', receipts:'영수증 목록', payments:'결제 내역', refunds:'취소·환불 기록' },
    question:'결제와 환불이 다른 날짜에 기록된 건은 어떻게 연결할까요?' },
  lease: { items: { contract:'계약서', changes:'변경 이력', payments:'납부 기록', notices:'통지 날짜' },
    question:'계약 변경과 통지 시점을 어떤 자료로 대조할까요?' }
};
const codes = Object.keys(topics);
const schema = { type:'object', additionalProperties:false, required:['topic','ready'],
  oneOf:codes.map(topic => ({ properties:{ topic:{const:topic},
    ready:{type:'array', uniqueItems:true, items:{enum:Object.keys(topics[topic].items)}} } })) };

export function prepare(input) {
  if (!input || !codes.includes(input.topic) || Object.keys(input).length !== 2 ||
      !Object.hasOwn(input, 'topic') || !Object.hasOwn(input, 'ready')) throw Error('INVALID_INPUT');
  const { topic, ready } = input;
  const { items, question } = topics[topic];
  if (!Array.isArray(ready) || new Set(ready).size !== ready.length ||
      ready.some(id => typeof id !== 'string' || !Object.hasOwn(items,id))) throw Error('INVALID_READY');
  const rows = Object.entries(items).map(([id,label]) => ({id,label}));
  return {version:1,topic,ready:rows.filter(r=>ready.includes(r.id)),
    missing:rows.filter(r=>!ready.includes(r.id)),question};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length && args[0] !== '--schema')) throw Error('INVALID_INPUT');
    console.log(JSON.stringify(args.length ? schema : prepare(JSON.parse(readFileSync(0,'utf8')))));
  } catch (error) {
    console.log(JSON.stringify({error:error.message === 'INVALID_READY' ? 'INVALID_READY' : 'INVALID_INPUT'}));
    process.exitCode = 2;
  }
}
