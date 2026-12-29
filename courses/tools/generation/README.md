# 공통 디자인 생성 스크립트

이 폴더의 `make_ax.py`와 `make_site_files.py`가 이번 PR 이후의 생성 원본입니다. 드라이브의 구형 스크립트가 사용하던 절대 경로·인쇄 문서 템플릿·app.js 문자열 패치는 사용하지 않습니다.

저장소 루트에서 Python 3으로 실행합니다. 별도 패키지는 필요 없습니다.

```powershell
python courses/tools/generation/make_ax.py --deploy consulting
python courses/tools/generation/make_site_files.py courses
```

- 컨설팅 원고와 상품 요약: `make_ax.py`. 전체 안내와 부서 AI 적용 진단(1주)·업무 AI 전환 실행(12주), 비운영 전환 안내 6쪽을 만듭니다. `courses/content-review/consulting-publication.json`이 공개 상태의 기준입니다. 비공개 원고는 생성 스크립트에 보존되며 페이지·목록·인쇄는 상태를 함께 따릅니다.
- 교육 사이트의 공통 상단·하단 및 유닛 카탈로그: `make_site_files.py`, `web_shell.py`, `units.py`.
- 컨설팅 공통 안내 펼침: `consulting/consulting-ui.js`. 처음에는 접혀 있고 공통 원칙 직접 링크로 들어올 때 펼칩니다.
- 교육 화면 동작의 원본: `courses/app.js`, `catalog-ui.js`. 구형 문자열 패치로 되돌리지 않습니다.
- 공통 화면 디자인: `courses/site-ui.css`와 기존 `style.css`. 인쇄 전용 추가 규칙은 `@media print`에만 있습니다.
- `make_site_files.py courses 별도출력폴더`는 실행 파일·데이터·이미지도 함께 복사합니다. 관리자 폴더 전체를 복사하는 배포 명령은 아닙니다.

생성 결과 일치 검증:

```powershell
node --test courses/tests/second-followup.test.mjs
```

CMS 변경은 생성 명령이 수행하지 않습니다. 최신 CMS 전체 백업에 `courses/tools/apply-second-followup.mjs`를 적용한 뒤 운영자가 관리자 화면에서 불러오고 미리보기·공개합니다. 전체 백업과 불러오기 파일은 비공개·숨김 데이터를 포함하므로 저장소 밖에 보관합니다. Pages 빌드에서는 `tools/`, `content-review/`, `tests/`, `docs/`를 제외합니다.

선택·문의 동선 보완 이후에는 `inquiry-ui.js`도 공통 런타임에 포함합니다. 컨설팅의 상담 패널·문의 맥락은 `web_shell.py`의 `consultation()`에서 생성합니다. 웹 문의는 기존 홈페이지로 이동한 뒤 복사한 내용을 ‘질문하기’에 붙여넣는 방식입니다. 교육 상세의 중복 상담·1쪽 요약 인쇄 버튼은 8차 보완에서 제거했습니다. 각 절의 확인란과 안내자료 다운로드·인쇄를 사용합니다.

컨설팅 2종 명칭 개편의 CMS 변경분은 `courses/content-review/consulting-two-20261211.json`입니다. `node courses/tools/apply-consulting-two.mjs 최신전체백업.json 저장소밖의새불러오기.json`으로 공개 교육 안내의 연결 문구 세 곳만 바꿉니다. 충돌이 있으면 출력하지 않으며 숨김 과정·비공개 운영 안내·제안서 링크는 보존합니다.

## 7차 직무 실습 과정·실습 주제 목록

현재 공개 문안은 `courses/data/practice-copy.json`, 과정 본문은 `seed.js`, 주제 이름·산출물·지정된 설명은 `units.py`의 `U`·`WHAT`을 사용합니다. `make_site_files.py`는 `practice-copy.js`와 승인 문구 변경분 `practice-update.js`도 함께 만듭니다. 메뉴·캐시 식별자와 공통 런타임 연결은 `web_shell.py`에서 재현합니다.

화면·데이터를 고칠 때는 생성 후 `node courses/tools/capture-portal-defaults.mjs`로 공개 안내 기본값을 확인하고 CMS 변경분도 대조합니다. 이 도구는 로컬 생성 결과만 읽으며 서버에 쓰지 않습니다. 화면 변경과 CMS 변경분의 일치 검사는 `node --test courses/tests/*.test.mjs`와 `node courses/tests/practice-followup-browser.mjs`입니다. 브라우저 검사에는 Playwright 모듈 경로와 로컬 Chrome 실행 경로를 사용합니다.

이번 전체 변경분은 `node courses/tools/apply-practice-followup.mjs 최신전체백업.json 저장소밖의새파일.json`으로 적용합니다. 위에 남긴 이전 PR별 도구는 당시의 좁은 문구 변경용입니다. 이번 변경분과 초기 설정 도구는 기존 숨김·비공개 항목을 보존하며 최근 편집과 충돌하면 출력을 중단합니다. 드라이브의 교재 원본은 생성 명령의 수정 대상이 아닙니다.

## 8차 상담·제안서 연결

변경분: `content-review/contact-followup-20261211.json`. `node courses/tools/apply-contact-followup.mjs 최신전체백업.json 저장소밖의새파일.json`으로 7차 공개본에 적용합니다. 경로가 빈 P1~P4에만 제안서를 연결하며 기존 업로드 경로·표시 이름은 그대로 둡니다. 충돌 시 출력하지 않습니다. `make_site_files.py`는 `data/contact-update.js`도 재생성합니다. PDF 4개는 운영자가 제공한 원본을 그대로 복사했으며 생성 스크립트가 원본을 수정하지 않습니다.

CMS 기본값을 다시 캡처한 뒤 변경분의 블록 변경 전후 값도 대조하세요. 공통 메뉴·바닥글·컨설팅 본문은 이번 변경분에 포함되지 않습니다. 실습 주제 목록 끝의 상담 상자는 CMS의 유닛 카탈로그에서 편집합니다. `node courses/tests/contact-followup-browser.mjs`로 상세 9개·주제 목록·CMS 제안서 교체·선택 인쇄를 검증합니다.

## 9차 교육 인원·제안서 v2

현재 적용에는 `node courses/tools/apply-capacity-followup.mjs 최신전체백업.json 저장소밖의새파일.json`을 사용합니다. `content-review/capacity-followup-20261211.json`은 PR #16 변경분도 포함합니다. PR #16을 적용하지 않은 백업과 적용한 백업 모두 이 명령 한 번으로 처리하며, 이전 적용 도구를 먼저 실행할 필요가 없습니다. 이미 적용된 결과에 다시 실행해도 같습니다.

확정된 인원·강사 문구, 제안서 강조 순서, 준비 안내 조건, 교체 주제의 줄바꿈을 반영합니다. 제안서는 빈 값 또는 제공했던 v1 기본 경로만 v2로 바꿉니다. CMS에 별도로 올린 주소·표시 이름과 숨김·비공개·공개 상태는 유지합니다. 원본과 충돌하면 출력하지 않습니다. v1 PDF는 보존하며 Drive 폴더를 변경하지 않습니다.

`make_site_files.py`는 `data/capacity-update.js`도 재생성합니다. `capacity-update.js`는 승인된 이전 값과 정확히 일치하는 필드만 변경하고, CMS·미리보기·공개 화면에서 같은 규칙을 사용합니다. 이 PR 이후 화면 검사는 `node courses/tests/capacity-followup-browser.mjs`입니다. 이전 PR 이름의 브라우저 기록은 해당 시점의 계약을 검증한 기록입니다.

## 직무 실습 주제 선택 개편

현재 선택 흐름은 planning-ui.js가 담당합니다. 기본 워크숍/직접 선택을 다시 고르는 메뉴와 복사 절차를 없애고, 업무 분야 → 주제 → 선택 목록 → 상담으로 이어집니다. 기존 sessionStorage 선택 기록은 보존하며 저장 차단 시 현재 페이지 메모리로 동작합니다.

CMS 공개 안내 3곳의 변경분은 content-review/topic-choice-20261230.json입니다. node courses/tools/apply-topic-choice.mjs 최신전체백업.json 저장소밖의새파일.json 으로 불러오기 파일을 만듭니다. 숨김·비공개를 포함한 전체 백업만 허용하고 직접 편집 충돌이 있으면 중단합니다. 기존 업로드·과정 본문·교육시간·공개 상태는 변경하지 않습니다.

홈페이지 happybrain-site PR #2를 먼저 배포한 뒤 교육 사이트 변경을 배포합니다. node courses/tests/topic-choice-browser.mjs는 HOMEPAGE_BUILD에 실제 Astro 빌드 경로를 지정해 선택 주제가 문의 양식에 들어가는지 검증합니다. 문의를 전송하지 않습니다. 생성 스크립트는 새 안내 기본값과 런타임 자산을 함께 재현합니다.
