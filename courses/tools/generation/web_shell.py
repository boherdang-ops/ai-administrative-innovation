from html import escape as e
VER="practice-followup-20261211"
def section(title,body,*args):
    return f'<section class="content-section"><div class="section-top"><h2>{e(title)}</h2></div><div class="prose">{body}</div></section>'
def p(s): return f'<p>{e(s)}</p>'
def h3(s): return f'<h3>{e(s)}</h3>'
def bullets(items,marker="○"): return '<ul>'+''.join(f'<li>{e(s)}</li>' for s in items)+'</ul>'

def role(label):
    label=''.join(label.split())
    for name,labels in {'time':['시간','운영시간','교육시간'],'session':['회차','주차'],'code':['코드','번호'],'plan':['기본편성','편성'],'approval':['부서확인(승인)'],'method':['방법','단위'],'period':['기간'],'stage':['구분','단계','기존단계','시점'],'count':['인원','교육인원','권장인원'],'unit':['유닛명'],'product':['상품'],'type':['유형']}.items():
        if label in labels:return name
    return 'text'

def table(rows,classes=""):
    head,*body=rows
    if head==['구분','상품','기간','부서에 남는 것']:classes+=' product-table'
    if list(head)==['유형','예시','측정 단위','유의점']:classes+=' application-types-table'
    roles=[role(c) for c in head]
    short={'time','session','code','plan','method','period','stage','count','approval','type'}
    cols='<colgroup>'+''.join(f'<col class="col-{v}" data-col="{i}">' for i,v in enumerate(roles))+'</colgroup>'
    return '<p class="table-scroll-hint">작은 화면에서는 표를 좌우로 밀어 확인하세요.</p><div class="table-scroll" tabindex="0" role="region" aria-label="좌우로 스크롤하는 표">'+f'<table class="data-table mobile-wide-table {classes}">'+cols+'<thead><tr>'+''.join(f'<th scope="col">{e(c)}</th>' for c in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td class="cell-{"short" if roles[i] in short and not (roles[i]=="approval" and len(c)>14) else "text"}">{e(c)}</td>' for i,c in enumerate(row))+'</tr>' for row in body)+'</tbody></table></div>'

def header(area,contact_anchor=None):
    c='../courses/' if area=='consulting' else './'
    ax='./' if area=='consulting' else '../consulting/'
    contact='<a class="nav-contact" href="'+e(contact_anchor)+'">상담 신청</a>' if contact_anchor else '<a class="nav-contact" href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">상담 신청 ↗</a>'
    if contact_anchor is False:contact=''
    return f'<header class="top"><a class="brand" href="{c}"><img src="{c}assets/kai-logo.png" alt="한국공공자치연구원"><span>AI행정혁신연구소<small>교육·컨설팅 안내</small></span></a><nav aria-label="주 메뉴"><a href="{c}" aria-label="교육·컨설팅 안내"><span class="nav-full">교육·컨설팅 안내</span><span class="nav-compact" aria-hidden="true">교육·컨설팅 안내</span></a><a href="{ax}">실행 컨설팅</a>{contact}<a href="../learning/">러닝 허브</a><a href="https://happybrain.ai.kr/">공식 홈페이지 ↗</a></nav></header>'
def footer(contact_anchor=None):
    contact='<a href="'+e(contact_anchor)+'">상담 신청</a>' if contact_anchor else '<a href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">상담 신청 ↗</a>'
    if contact_anchor is False:contact=''
    return '<footer class="site-footer"><div><strong>(주)한국공공자치연구원 AI행정혁신연구소</strong><p>'+((contact+' · ') if contact else '')+'<a href="tel:027171318">02-717-1318</a> · <a href="mailto:contact@happybrain.ai.kr">contact@happybrain.ai.kr</a></p></div><p>기획·집필 및 저작권 © 박상득</p></footer>'
def shell(title,content,area='consulting',styles=(),contact_anchor=None,scripts=()):
    c='../courses/' if area=='consulting' else './'
    extra=''.join(f'<link rel="stylesheet" href="{e(url)}">' for url in styles)
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+f'<title>{e(title)} | AI행정혁신연구소</title><link rel="stylesheet" href="{c}style.css?v=mobile-tables-20261204"><link rel="stylesheet" href="{c}site-ui.css?v={VER}"><link rel="stylesheet" href="{c}table-layout.css?v={VER}">{extra}<link rel="stylesheet" href="{c}reading-ui.css?v=journey-four-followup-20270101"></head><body>'+header(area,contact_anchor)+'<main class="wrap web-document">'+content+'</main>'+footer(contact_anchor)+f'<script src="{c}document-ui.js?v={VER}"></script><script src="{c}inquiry-ui.js?v={VER}"></script>'+''.join(f'<script src="{e(url)}"></script>' for url in scripts)+f'<script src="{c}config.js?v=practice-followup-20261211"></script><script src="{c}shared.js?v=practice-followup-20261211"></script><script src="{c}portal-core.js?v=practice-followup-20261211"></script><script src="{c}data/practice-update.js?v=practice-followup-20261211"></script><script src="{c}editorial-update.js?v=practice-followup-20261211"></script><script src="{c}portal-runtime.js?v=practice-followup-20261211"></script>'+f'<script src="{c}reading-ui.js?v=journey-four-followup-20270101"></script></body></html>'


def consultation(title, code, filename,direct_first=False):
    label=title if code==title or code=='실행 컨설팅' else code+' · '+title
    text='\n'.join(['관심 컨설팅: '+label,'안내 주소: https://boherdang-ops.github.io/ai-administrative-innovation/consulting/'+filename,'','기관·담당 부서:','해결하려는 업무와 현재의 어려움:','희망 일정:','사용 가능한 AI 환경·자료 제공 제약:','확인할 사항: 진단 또는 실행 범위, 착수 가능 시기, 계약 규모·예산 과목'])
    from urllib.parse import quote
    mail='mailto:contact@happybrain.ai.kr?subject='+quote(code+' 컨설팅 문의')+'&body='+quote(text)
    if direct_first:
        return '<aside class="consulting-contact" id="consulting-contact" tabindex="-1"><h2>상담 신청</h2><p>'+e(title)+'</p><p>전화 또는 이메일로 부서와 대상 업무, 현재의 어려움, 희망 일정을 알려 주세요. 비공개 업무 원문과 개인정보는 보내지 마세요.</p><div class="actions direct-contact"><a class="button primary" href="tel:027171318">전화 02-717-1318</a><a class="button" href="'+e(mail)+'">이메일로 상담</a></div><details class="inquiry-template"><summary>홈페이지 질문하기 양식 이용</summary><p>아래 내용을 복사해 홈페이지 ‘질문하기’의 문의 내용에 붙여넣을 수 있습니다.</p><label for="consulting-inquiry-text">상품명이 포함된 문의 내용</label><textarea id="consulting-inquiry-text" rows="9" readonly>'+e(text)+'</textarea><div class="actions"><button type="button" data-copy-inquiry="consulting-inquiry-text">문의 내용 복사</button><a class="button" href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">홈페이지 질문하기 열기 ↗</a></div></details><p class="copy-status" data-copy-status role="status" aria-live="polite"></p><p>상담에서 대상 업무와 AI 환경·자료 제공 조건을 확인하고, 범위·일정·계약 규모·예산 과목을 협의합니다.</p></aside>'
    return '<aside class="consulting-contact" id="consulting-contact" tabindex="-1"><h2>상담 신청</h2><p>'+e(title)+'</p><p>아래 내용을 복사한 뒤 홈페이지 ‘질문하기’의 문의 내용에 붙여넣어 주세요. 비공개 업무 원문과 개인정보는 보내지 마세요.</p><div class="actions"><button type="button" data-copy-inquiry="consulting-inquiry-text">문의 내용 복사</button><a class="button primary" href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">상담 신청 ↗</a><a href="'+e(mail)+'">이메일</a><a href="tel:027171318">전화 02-717-1318</a></div><details class="inquiry-template"><summary>복사할 문의 내용 보기</summary><label for="consulting-inquiry-text">상품명이 포함된 문의 내용</label><textarea id="consulting-inquiry-text" rows="9" readonly>'+e(text)+'</textarea></details><p class="copy-status" data-copy-status role="status" aria-live="polite"></p><div class="consultation-steps"><h3>상담에서 확인할 순서</h3><ol><li>부서와 대상 업무, 현재의 어려움, 희망 일정을 알려 주세요.</li><li>진단·실행 중 필요한 범위와 AI 환경·자료 제공 조건을 확인합니다.</li><li>과업 범위·일정·계약 규모·예산 과목 등 협의할 항목을 확인합니다.</li></ol></div><p>착수 가능 시기·계약 규모·예산 과목은 상담 시 안내합니다.</p></aside>'
