# AI 역량진단 CMS

주소: `https://boherdang-ops.github.io/ai-administrative-innovation/diagnosis/admin/`

기존 Supabase Auth 계정과 `cms_admins` 명단을 그대로 사용한다. 로그인 세션은 탭의 sessionStorage에만 두고 비밀번호는 보관하지 않는다.

## 사용 순서

1. 로그인한 뒤 왼쪽에서 항목을 골라 고친다.
2. ‘미리보기’에서 첫 화면, 문항, 결과 화면을 확인한다.
3. ‘초안 저장’을 누른다. 공개 화면은 아직 바뀌지 않는다.
4. ‘공개 게시’를 누른다. 새로 시작하는 사람부터 적용된다. 이미 풀고 있는 사람은 시작할 때의 내용으로 끝까지 푼다.

## 고칠 수 있는 것

30문항의 질문·자료·보기·해설(오답마다 붙는 해설 포함), 첫 화면(진단 기준 포함), 맛보기 문제, 상단 메뉴, 로고, 하단, 의견 받을 주소, 다섯 영역의 이름·설명·추천 연습, 예상·결과 화면의 주요 문구.

문항 번호·영역·난이도·개수, 수준 이름과 점수 구간은 채점 기준이므로 고정한다. 링크 공유용 문구(og 태그)는 `../index.html`에서 고친다.

## 저장 구조

- 기존 `diagnosis_cms_drafts`, `diagnosis_cms_published`, `diagnosis_cms_revisions`와 저장·게시 함수를 그대로 쓴다. DB 구조 변경은 없다.
- 새 진단 내용은 `content.objective`에 들어간다. `content`의 나머지(이전 15문항)는 저장할 때 그대로 보존한다.
- 기본 내용·검증·채점: `../objective-content.js` / 공개 화면: `../objective-app.js`
- 공개 화면은 게시본을 GET으로 읽기만 한다. 게시본이 없거나 형식이 잘못되었거나 연결이 안 되면 기본 내용을 쓴다. 응시자의 답과 결과는 보내지 않는다.

테스트: `diagnosis`에서 `node --test tests/*.test.mjs`
