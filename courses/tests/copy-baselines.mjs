import assert from 'node:assert/strict';import fs from 'node:fs';
const patch=JSON.parse(fs.readFileSync(new URL('../content-review/inquiry-followup-20261211.json',import.meta.url),'utf8'));
const editorial=JSON.parse(fs.readFileSync(new URL('../content-review/editorial-followup-20261211.json',import.meta.url),'utf8'));
const consultingTwo=JSON.parse(fs.readFileSync(new URL('../content-review/consulting-two-20261211.json',import.meta.url),'utf8'));
export function beforeConsultingTwo(data){const out=beforePracticeCopy(data);for(const op of consultingTwo.changes){const target=out.courses.find(c=>c.id===op.id).sections.find(s=>s.title===op.section);assert.equal(target[op.field],op.after);target[op.field]=op.before;}return out;}
export function beforeEditorialCopy(data){const out=beforeConsultingTwo(data);for(const op of editorial.changes){const target=op.target==='course'?out.courses.find(c=>c.id===op.id):op.target==='section'?out.courses.find(c=>c.id===op.id).sections.find(s=>s.title===op.section):op.target==='group'?out.groupProfiles[op.id]:out[op.target];assert.equal(target[op.field],op.after);target[op.field]=op.before;}return out;}
export function beforeInquiryCopy(data){const out=beforeEditorialCopy(data);for(const op of patch.changes){const target=op.target==='group'?out.groupProfiles[op.id]:out[op.target];assert.equal(target[op.field],op.after);target[op.field]=op.before;}return out;}

// Historical migration contracts run against the seed before the seventh editorial revision.
const practice=JSON.parse(fs.readFileSync(new URL('../content-review/practice-followup-20261211.json',import.meta.url),'utf8'));
export function beforePracticeCopy(data){const out=beforeContactCopy(data);for(const op of [...practice.changes].reverse()){let t=out;for(const k of op.path.slice(0,-1)){t=Array.isArray(t)&&typeof k==='string'?t.find(c=>c.id===k):t?.[k];if(!t)break;}if(!t)continue;const k=op.path.at(-1);if(JSON.stringify(t[k])===JSON.stringify(op.after)){if(op.before===null)delete t[k];else t[k]=structuredClone(op.before);}}for(const c of out.courses)if(c.siteDetails&&!Object.keys(c.siteDetails).length)delete c.siteDetails;return out;}

const contact=JSON.parse(fs.readFileSync(new URL('../content-review/contact-followup-20261211.json',import.meta.url),'utf8'));
export function beforeContactCopy(data){const out=beforeCapacityCopy(data);for(const op of contact.changes){let t=out;for(const k of op.path.slice(0,-1))t=Array.isArray(t)&&typeof k==='string'?t.find(c=>c.id===k):t?.[k];if(t&&JSON.stringify(t[op.path.at(-1)])===JSON.stringify(op.after))t[op.path.at(-1)]=structuredClone(op.before);}for(const op of contact.documents){const c=out.courses.find(c=>c.id===op.id);if(c?.document===op.document){c.document='';c.documentLabel='';}}return out;}

const capacity=JSON.parse(fs.readFileSync(new URL('../content-review/capacity-followup-20261211.json',import.meta.url),'utf8'));
export function beforeCapacityCopy(data){const out=structuredClone(data);for(const op of capacity.changes){let t=out;for(const k of op.path.slice(0,-1))t=Array.isArray(t)&&typeof k==='string'?t.find(c=>c.id===k):t?.[k];if(t&&JSON.stringify(t[op.path.at(-1)])===JSON.stringify(op.after))t[op.path.at(-1)]=structuredClone(op.previous);}for(const op of capacity.documents){const c=out.courses.find(c=>c.id===op.id);if(c?.document===op.document)c.document=op.from[0];}return out;}
