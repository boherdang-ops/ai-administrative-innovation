import vm from'node:vm';import assert from'node:assert/strict';
// Compare existing public table semantics, rather than freezing shared.js source bytes.
export function assertExistingTableBehavior(oldSource,newSource){
 const load=s=>{const c=vm.createContext({window:{},URL,structuredClone});vm.runInContext(s,c);return c.window.Course;},a=load(oldSource),b=load(newSource);
 const cases=[[['과정명','기존 과정'],['교육시간','7시간']],[['회차','모듈','핵심 실습·산출물','시간'],['1회차','M1','① 첫 실행 ② 저장','60분'],['','M2','③ 수정 ④ 재시험','120분']],[['시간','활동','방법'],['10분','자료 확인','직접 실습']],[['순서','실습 주제','완성 파일','시간'],['1','문서 작성','공문','95분']]];
 for(const rows of cases)for(const singleSession of[false,true])assert.equal(b.tableHTML(rows,{singleSession}),a.tableHTML(rows,{singleSession}));
 assert.equal(b.prose('○ 안내 문장입니다.\n- 자료를 확인합니다.'),a.prose('○ 안내 문장입니다.\n- 자료를 확인합니다.'));
}
