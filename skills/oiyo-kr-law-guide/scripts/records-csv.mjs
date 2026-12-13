import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {reconcile} from './reconcile.mjs';

export const templates = {
  pay: 'date,source,minutes\n2026-12-01,log,480\n2026-12-01,statement,450',
  expense: 'id,ref,kind,won\nP1,T1,payment,10000\nR1,T1,receipt,10000\nF1,T1,refund,2000\nR2,,receipt,10000',
  lease: 'id,date,kind\nB,2026-12-03,amended\nA,2026-12-01,signed'
};

// Each accepted field is a code, integer or date. Never absorb another physical line into one record.
function splitLine(line) {
  const cells=[];
  for(let i=0; i<=line.length;) {
    let value='';
    if(line[i]==='"') {
      i++;
      while(i<line.length) {
        if(line[i] !== '"') value+=line[i++];
        else if(line[i+1]==='"') {value+='"';i+=2;}
        else break;
      }
      if(line[i++] !== '"' || (i<line.length && line[i]!==',')) throw Error('INVALID_CSV');
    } else {
      while(i<line.length && line[i]!==',') {
        if(line[i]==='"') throw Error('INVALID_CSV');
        value+=line[i++];
      }
    }
    cells.push(value.trim());
    i++;
  }
  return cells;
}

export function auditCSV(topic,text) {
  if (!Object.hasOwn(templates,topic) || typeof text!=='string' || text.length>1000000)
    throw Error('INVALID_INPUT');
  const lines=text.replace(/^\uFEFF/,'').split(/\r\n|\r|\n/);
  const header=splitLine(lines[0]);
  const expected=templates[topic].split('\n')[0].split(',');
  if(header.length!==expected.length || !expected.every(key=>header.includes(key)))
    throw Error('INVALID_HEADER');
  const rows=[],unlinked=[],seen=new Set();
  for(let i=1;i<lines.length;i++) {
    if(!lines[i].trim()) continue;
    if(rows.length+unlinked.length>=1000) throw Error('ROW_LIMIT');
    const cells=splitLine(lines[i]);
    if(cells.length!==header.length) throw Error('INVALID_CSV');
    const row=Object.fromEntries(header.map((k,j)=>[k,cells[j]]));
    const field=topic==='pay'?'minutes':topic==='expense'?'won':null;
    if(field) {
      if(!/^\d+$/.test(row[field])) throw Error('INVALID_NUMBER');
      row[field]=Number(row[field]);
    }
    if(Object.hasOwn(row,'id')) {
      if(seen.has(row.id)) throw Error('DUPLICATE_ID');
      seen.add(row.id);
    }
    if(topic==='expense' && !row.ref) {
      // Validate in isolation. A missing reference must never create a synthetic match.
      reconcile({topic,rows:[{...row,ref:'unlinked'}]});
      unlinked.push({line:i+1,issue:'missing_ref'});
    } else rows.push(row);
  }
  if(!rows.length && !unlinked.length) throw Error('EMPTY_CSV');
  const report=rows.length ? reconcile({topic,rows}) : {version:1,topic,results:[],reviewGroups:0};
  return {...report,unlinked,needsReview:!!(unlinked.length||report.reviewGroups)};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const [topic,flag,...extra]=process.argv.slice(2);
    if(!Object.hasOwn(templates,topic)||extra.length||(flag!==undefined&&flag!=='--example'))
      throw Error('INVALID_INPUT');
    console.log(flag ? templates[topic] : JSON.stringify(auditCSV(topic,readFileSync(0,'utf8'))));
  } catch(e) {
    const codes=['INVALID_HEADER','INVALID_CSV','INVALID_NUMBER','ROW_LIMIT','DUPLICATE_ID','EMPTY_CSV'];
    console.log(JSON.stringify({error:codes.includes(e.message)?e.message:'INVALID_INPUT'}));
    process.exitCode=2;
  }
}
