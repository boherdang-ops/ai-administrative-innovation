"""교육 사이트·실습 주제 목록 생성. app.js는 저장소 원본을 사용하며 문자열 패치를 하지 않는다."""
from pathlib import Path
from web_shell import e, section, table, p, h3, bullets, shell, header, footer, VER
from units import U, ORDER, WHAT
PKG_UNITS = {"P1": ["DOC-01", "DOC-03", "DOC-04", "DOC-05"], "P2": ["XLS-01", "XLS-02", "XLS-03", "XLS-04"],
             "P3": ["PLN-01", "PLN-03", "PLN-04", "PLN-05"], "P4": ["AID-01", "AID-02", "AID-03"]}
AREA = {"DOC": "문서·회의·안내", "XLS": "엑셀 정리·집계·취합", "PLN": "사업 조사·계획·예산·발표", "AID": "업무 도우미·간이 도구"}


def units_page():
    import json
    reviewed=json.loads((Path(__file__).resolve().parents[2]/'data/portal-content.json').read_text(encoding='utf-8'))
    blocks={b['id']:b['html'] for b in reviewed['blocks']}
    intro=blocks['units-1']
    hero='<header class="detail-head">'+blocks['units-0']+'</header>'
    groups=[blocks['units-2']]
    planning=''
    contact='<aside class="topic-contact consulting-contact">'+blocks['units-contact']+'</aside>'
    page=shell('실습 주제 목록',hero+'<div class="topic-introduction">'+intro+'</div><div class="practice-topic-groups">'+''.join(groups)+'</div>'+planning+contact+'<nav class="document-nav topic-return"><a href="./#group-series">← 직무 실습 과정으로</a></nav>',area='courses')
    page=page.replace('<script src="./portal-runtime.js','<script src="./data/final-alignment.js?v=final-alignment-20261219"></script><script src="./final-alignment.js?v=final-alignment-20261219"></script><script src="./portal-runtime.js')
    return page.replace('<script src="./portal-runtime.js', '<script src="./data/contact-update.js?v=contact-followup-20261211"></script><script src="./contact-update.js?v=contact-followup-20261211"></script><script src="./portal-runtime.js').replace('<script src="./portal-runtime.js', '<script src="./data/capacity-update.js?v=capacity-followup-20261211"></script><script src="./capacity-update.js?v=capacity-followup-20261211"></script><script src="./portal-runtime.js').replace('<script src="./portal-runtime.js','<script src="./data/practice-copy.js?v=planning-followup-20261216"></script><script src="./data/planning-update.js?v=planning-followup-20261216"></script><script src="./planning-update.js?v=planning-followup-20261216"></script><script src="./planning-ui.js?v=planning-followup-20261216"></script><script src="./portal-runtime.js').replace('site-ui.css?v='+VER,'site-ui.css?v=final-alignment-20261219').replace('planning-ui.js?v=planning-followup-20261216','planning-ui.js?v=final-alignment-20261219').replace('data/practice-copy.js?v=planning-followup-20261216','data/practice-copy.js?v=final-alignment-20261219')

def followup_shell(page):
    import re
    for name in ['app.js','catalog-ui.js','planning-ui.js','site-ui.css','data/seed.js','portal-runtime.js']:
        page=re.sub(r'('+re.escape(name)+r'\?v=)[^"\s]+',r'\g<1>workshop-choice-20261220',page)
    for name in ['app.js','catalog-ui.js','data/seed.js','visitor-guidance.js','shared.js']:
        page=re.sub(r'('+re.escape(name)+r'\?v=)[^"\s]+',r'\g<1>c01-policy-lecture-20261222',page)
    page=page.replace('data/seed.js?v=c01-policy-lecture-20261222','data/seed.js?v=c01-cross-lecture-20261223')
    for name in ['catalog-ui.js','planning-ui.js','app.js']:
        version='simple-contact-20261229' if name=='app.js' else 'topic-guidance-20261230' if name=='planning-ui.js' else 'topic-choice-20261230'
        page=re.sub(r'('+re.escape(name)+r'\?v=)[^"\s]+',r'\g<1>'+version,page)
    if 'reading-ui.css' not in page:
        page=page.replace('</head>', '<link rel="stylesheet" href="./reading-ui.css?v=responsive-comparison-20270101"></head>').replace('</body>', '<script src="./reading-ui.js?v=responsive-comparison-20270101"></script></body>')
    page=page.replace('<script src="'+('./' if '<script src="./portal-runtime.js' in page else '')+'portal-runtime.js', '<script src="'+('./' if '<script src="./portal-runtime.js' in page else '')+'data/workshop-choice.js?v=workshop-choice-20261220"></script><script src="'+('./' if '<script src="./portal-runtime.js' in page else '')+'workshop-choice.js?v=workshop-choice-20261220"></script><script src="'+('./' if '<script src="./portal-runtime.js' in page else '')+'portal-runtime.js')
    page=re.sub(r'(<script src="(?:\./)?)(portal-runtime\.js)',r'\1data/topic-choice.js?v=topic-choice-20261230"></script>\1topic-choice.js?v=topic-choice-20261230"></script>\1\2',page)
    page=re.sub(r'(<script src="(?:\./)?)(portal-runtime\.js)',r'\1data/topic-guidance.js?v=topic-guidance-20261230"></script>\1topic-guidance.js?v=topic-guidance-20261230"></script>\1\2',page)
    return page

def main():
    import argparse,shutil,json
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,help='저장소 courses 폴더')
    parser.add_argument('output',type=Path,nargs='?')
    args=parser.parse_args();src=args.source.resolve();out=(args.output or src).resolve();out.mkdir(parents=True,exist_ok=True)
    if out!=src:
        for name in ['workshop-choice.js','final-alignment.js','planning-update.js','planning-ui.js','capacity-update.js','contact-update.js','editorial-update.js','portal-core.js','portal-runtime.js','app.js','catalog-ui.js','site-ui.css','document-ui.js','inquiry-ui.js','visitor-guidance.js','visitor-guidance.css','style.css','shared.js','config.js','reading-ui.js','reading-ui.css','topic-choice.js','topic-guidance.js']:
            shutil.copyfile(src/name,out/name)
        shutil.copytree(src/'assets',out/'assets',dirs_exist_ok=True)
        shutil.copytree(src/'data',out/'data',dirs_exist_ok=True)
    copy=json.loads((src/'data/practice-copy.json').read_text(encoding='utf-8'))
    (out/'data/practice-copy.js').write_text('window.PRACTICE_COPY = '+json.dumps(copy,ensure_ascii=False)+';\n',encoding='utf-8')
    patch=json.loads((src/'content-review/practice-followup-20261211.json').read_text(encoding='utf-8'))
    (out/'data/practice-update.js').write_text('window.COURSE_COPY_PATCH = '+json.dumps(patch,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    contact=json.loads((src/'content-review/contact-followup-20261211.json').read_text(encoding='utf-8'))
    (out/'data/contact-update.js').write_text('window.COURSE_CONTACT_PATCH = '+json.dumps(contact,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    capacity=json.loads((src/'content-review/capacity-followup-20261211.json').read_text(encoding='utf-8'))
    (out/'data/capacity-update.js').write_text('window.COURSE_CAPACITY_PATCH = '+json.dumps(capacity,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    planning=json.loads((src/'content-review/planning-followup-20261216.json').read_text(encoding='utf-8'))
    (out/'data/planning-update.js').write_text('window.COURSE_PLANNING_PATCH = '+json.dumps(planning,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    choice=json.loads((src/'content-review/workshop-choice-20261220.json').read_text(encoding='utf-8'))
    (out/'data/workshop-choice.js').write_text('window.COURSE_WORKSHOP_CHOICE_PATCH = '+json.dumps(choice,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    # Existing app is canonical; regenerate shell, cache tokens and catalog, never legacy redirects/bands.
    scripts=''.join(f'<script src="{name}?v={"planning-followup-20261216" if name in ["data/seed.js","data/practice-copy.js","catalog-ui.js","data/planning-update.js","planning-update.js","planning-ui.js"] else "capacity-followup-20261211" if name in ["data/seed.js","data/practice-copy.js","visitor-guidance.js","catalog-ui.js","data/capacity-update.js","capacity-update.js","app.js"] else "contact-followup-20261211" if name in ["data/contact-update.js","contact-update.js"]  else "practice-followup-20261211" if name in ["shared.js","app.js","portal-core.js","portal-runtime.js"] else VER}"></script>' for name in ['config.js','data/seed.js','data/practice-copy.js','shared.js','visitor-guidance.js','catalog-ui.js','portal-core.js','data/practice-update.js','editorial-update.js','data/contact-update.js','contact-update.js','data/capacity-update.js','capacity-update.js','data/planning-update.js','planning-update.js','planning-ui.js','data/final-alignment.js','final-alignment.js','inquiry-ui.js','app.js','portal-runtime.js'])
    page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="직급·역할별 표준 과정, 직무 실습 과정과 부서 실행 컨설팅 안내">'
    page+=f'<title>교육·컨설팅 안내 | AI행정혁신연구소</title><link rel="stylesheet" href="style.css?v=mobile-tables-20261204"><link rel="stylesheet" href="visitor-guidance.css?v={VER}"><link rel="stylesheet" href="site-ui.css?v=planning-followup-20261216"><link rel="stylesheet" href="table-layout.css?v={VER}"></head><body>'+header('courses')+'<main id="app"><p class="loading">교육과정을 불러오는 중입니다.</p></main>'+footer()+'<div id="notice" role="status" aria-live="polite"></div>'+scripts+'</body></html>'
    page=page.replace("data/seed.js?v=planning-followup-20261216","data/seed.js?v=c05-renewal-20261218").replace("catalog-ui.js?v=responsive-comparison-20270101","catalog-ui.js?v=responsive-comparison-20270101")
    page=page.replace('planning-ui.js?v=planning-followup-20261216','planning-ui.js?v=final-alignment-20261219').replace('catalog-ui.js?v=responsive-comparison-20270101','catalog-ui.js?v=responsive-comparison-20270101').replace('data/practice-copy.js?v=planning-followup-20261216','data/practice-copy.js?v=final-alignment-20261219')
    page=page.replace('data/seed.js?v=c05-renewal-20261218','data/seed.js?v=final-alignment-20261219').replace('site-ui.css?v=planning-followup-20261216','site-ui.css?v=final-alignment-20261219').replace('inquiry-ui.js?v=practice-followup-20261211','inquiry-ui.js?v=final-alignment-20261219')
    import re,json
    shared=(src/'shared.js').read_text(encoding='utf-8')
    css=json.loads(re.search(r'const tableStyle=(.*?);\nconst mobileTableStyle',shared).group(1))
    (out/'table-layout.css').write_text(css,encoding='utf-8')
    page=followup_shell(page)
    (out/'index.html').write_text(page,encoding='utf-8')
    (out/'units.html').write_text(followup_shell(units_page()),encoding='utf-8')
    print('교육 사이트·실습 주제 목록 생성:',out)
if __name__=='__main__':main()
