import assert from 'node:assert/strict';import fs from 'node:fs';
const patch=JSON.parse(fs.readFileSync(new URL('../content-review/inquiry-followup-20261211.json',import.meta.url),'utf8'));
export function beforeInquiryCopy(data){const out=structuredClone(data);for(const op of patch.changes){const target=op.target==='group'?out.groupProfiles[op.id]:out[op.target];assert.equal(target[op.field],op.after);target[op.field]=op.before;}return out;}
