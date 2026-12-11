"""교육 사이트·유닛 카탈로그 생성. app.js는 저장소 원본을 사용하며 문자열 패치를 하지 않는다."""
from pathlib import Path
from web_shell import e, section, table, p, h3, bullets, shell, header, footer, VER
from units import U, ORDER
PKG_UNITS = {"P1": ["DOC-01", "DOC-03", "DOC-04", "DOC-05"], "P2": ["XLS-01", "XLS-02", "XLS-03", "XLS-04"],
             "P3": ["PLN-01", "PLN-03", "PLN-04", "PLN-05"], "P4": ["AID-01", "AID-02", "AID-03"]}
AREA = {"DOC": "문서·회의·안내", "XLS": "엑셀 정리·집계·취합", "PLN": "사업 조사·계획·예산·발표", "AID": "업무 도우미·간이 도구"}


def units_page():
    where = {c: k for k, us in PKG_UNITS.items() for c in us}
    rows = [("코드", "유닛명", "실습 산출물", "시간", "기본 편성")]
    for c in ORDER:
        rows.append((c, U[c]["name"], U[c]["out"], "190분" if c == "AID-03" else "95분",
                     where.get(c, "교체 유닛")))
    secs = [
        section("유닛 카탈로그 안내",
                p("맞춤 조립 패키지(P1~P4)는 95분 유닛 3~4개로 하루 7시간을 편성합니다. 유닛 하나마다 산출물 1종을 실제 파일로 완성합니다. "
                  "기관 업무에 맞게 1일 유닛 중 최대 2개까지 아래 유닛으로 바꿀 수 있으며, 3개 이상 바꾸면 맞춤 과정으로 설계합니다.")
                + bullets(["모든 유닛은 ① 원자료·조건 확인 15분 → ② AI 초안·근거 대조 45분 → ③ 조건 변경 반영 25분 → ④ 저장·재사용 요청문 10분의 4단계로 진행합니다.",
                           "AID-03은 유닛 2개 분량(190분)을 쓰는 확장 유닛입니다. XLS-04·XLS-05·AID-03은 사전 진단 후 편성합니다.",
                           "함께 편성을 권장하는 유닛: DOC-02는 DOC-01과, DOC-04는 DOC-03과, PLN-06은 PLN-05와, AID-02는 AID-01과 함께 편성합니다.",
                           "개설 시기·AI 서비스 및 계정·운영 조건은 상담 시 안내합니다."], "○")),
        section("전체 유닛(19개)", table(rows, "unit-catalog-table"), True),
        section("운영 단위", table([
            ("단위", "구성", "용도"),
            ("2시간 특강", "유닛 1개 + 안내 15분", "부서 자체 교육, 직무 맛보기"),
            ("반일(3.5시간)", "유닛 2개 + 시작 진단·종합 확인 축약", "연수원 반일 과목"),
            ("1일(7시간)", "패키지 1종", "기본 과정"),
            ("2일(14시간)", "패키지 2종, 또는 패키지 + 교체 유닛 4개", "직무 심화 과정"),
            ("맞춤", "유닛 목록 지정(교체 규칙 초과 시)", "기관 맞춤 설계"),
        ], "operating-unit-table"), True),
    ]
    hero='<header class="detail-head"><p class="eyebrow">맞춤 조립 패키지</p><h1>유닛 카탈로그</h1><p>산출물 하나를 완성하는 실습 단위, 유닛 19개로 기관의 직무 교육을 구성합니다.</p></header>'
    return shell('맞춤 조립 패키지 유닛 카탈로그',hero+'<nav class="document-nav"><a href="./#group-series">← 맞춤 조립 패키지</a></nav>'+''.join(secs),area='courses')
def main():
    import argparse,shutil
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,help='저장소 courses 폴더')
    parser.add_argument('output',type=Path,nargs='?')
    args=parser.parse_args();src=args.source.resolve();out=(args.output or src).resolve();out.mkdir(parents=True,exist_ok=True)
    if out!=src:
        for name in ['portal-core.js','portal-runtime.js','app.js','catalog-ui.js','site-ui.css','document-ui.js','inquiry-ui.js','visitor-guidance.js','visitor-guidance.css','style.css','shared.js','config.js']:
            shutil.copyfile(src/name,out/name)
        shutil.copytree(src/'assets',out/'assets',dirs_exist_ok=True)
        shutil.copytree(src/'data',out/'data',dirs_exist_ok=True)
    # Existing app is canonical; regenerate shell, cache tokens and catalog, never legacy redirects/bands.
    scripts=''.join(f'<script src="{name}?v={"portal-cms-20261211" if name=="catalog-ui.js" else "portal-cms-20261211" if name in ["shared.js","app.js","portal-core.js","portal-runtime.js"] else VER}"></script>' for name in ['config.js','data/seed.js','shared.js','visitor-guidance.js','catalog-ui.js','portal-core.js','inquiry-ui.js','app.js','portal-runtime.js'])
    page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="직급·역할별 표준 과정, 직무별 맞춤 조립 패키지와 부서 실행 컨설팅 안내">'
    page+=f'<title>교육·컨설팅 안내 | AI행정혁신연구소</title><link rel="stylesheet" href="style.css?v=mobile-tables-20261204"><link rel="stylesheet" href="visitor-guidance.css?v={VER}"><link rel="stylesheet" href="site-ui.css?v={VER}"><link rel="stylesheet" href="table-layout.css?v={VER}"></head><body>'+header('courses')+'<main id="app"><p class="loading">교육과정을 불러오는 중입니다.</p></main>'+footer()+'<div id="notice" role="status" aria-live="polite"></div>'+scripts+'</body></html>'
    import re,json
    shared=(src/'shared.js').read_text(encoding='utf-8')
    css=json.loads(re.search(r'const tableStyle=(.*?);\nconst mobileTableStyle',shared).group(1))
    (out/'table-layout.css').write_text(css,encoding='utf-8')
    (out/'index.html').write_text(page,encoding='utf-8')
    (out/'units.html').write_text(units_page(),encoding='utf-8')
    print('교육 사이트·유닛 카탈로그 생성:',out)
if __name__=='__main__':main()
