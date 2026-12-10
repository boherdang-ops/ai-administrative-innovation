import test from 'node:test';
import assert from 'node:assert/strict';
import {isPersonalSession,isOrganizationEntry} from '../personal-entry.mjs';

test('기관의 옛 쿼리·해시 진입은 개인 첫 화면으로 안내할 대상으로 판별',()=>{
  for(const input of [{search:'?target=organization'},{search:'?mode=org'},{search:'?course=C06'},{hash:'#setup-organization'},{hash:'#organization/result'},{hash:'#C10'}])assert.equal(isOrganizationEntry(input),true);
});
test('개인 진입·미리보기·무관한 해시는 변경하지 않음',()=>{
  for(const input of [{},{search:'?target=personal'},{search:'?cms-preview=1'},{hash:'#review'},{hash:'#main'}])assert.equal(isOrganizationEntry(input),false);
});
test('기관 임시저장은 개인 복구 대상으로 인정하지 않고 원본은 보존',()=>{
  const org={run:{target:'organization',answers:{O01:'consistent'}}};const before=JSON.stringify(org);
  assert.equal(isPersonalSession(org),false);assert.equal(JSON.stringify(org),before);
  assert.equal(isPersonalSession({run:{target:'personal'}}),true);assert.equal(isPersonalSession(null),false);
});
