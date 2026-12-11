from html import escape as e
VER="inquiry-followup-20261211"
def section(title,body,*args):
    return f'<section class="content-section"><div class="section-top"><h2>{e(title)}</h2></div><div class="prose">{body}</div></section>'
def p(s): return f'<p>{e(s)}</p>'
def h3(s): return f'<h3>{e(s)}</h3>'
def bullets(items,marker="○"): return "".join(f'<p class="g2">{e(marker)} {e(s)}</p>' for s in items)
def table(rows,classes=""):
    head,*body=rows
    return '<p class="table-scroll-hint">작은 화면에서는 표를 좌우로 밀어 확인하세요.</p><div class="table-scroll" tabindex="0" role="region" aria-label="좌우로 스크롤하는 표">'+f'<table class="{classes}"><thead><tr>'+''.join(f'<th scope="col">{e(c)}</th>' for c in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{e(c)}</td>' for c in row)+'</tr>' for row in body)+'</tbody></table></div>'
def header(area):
    c='../courses/' if area=='consulting' else './'
    ax='./' if area=='consulting' else '../consulting/'
    return f'<header class="top"><a class="brand" href="{c}"><img src="{c}assets/kai-logo.png" alt="한국공공자치연구원"><span>AI행정혁신연구소<small>교육·컨설팅 안내</small></span></a><nav aria-label="주 메뉴"><a href="{c}" aria-label="교육·컨설팅 안내"><span class="nav-full">교육·컨설팅 안내</span><span class="nav-compact" aria-hidden="true">교육 선택</span></a><a href="{ax}">실행 컨설팅</a><a class="nav-contact" href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">상담 문의 ↗</a><a href="{c}units.html">유닛 카탈로그</a><a href="../learning/">러닝 허브</a><a href="https://happybrain.ai.kr/">공식 홈페이지 ↗</a></nav></header>'
def footer():
    return '<footer class="site-footer"><div><strong>(주)한국공공자치연구원 AI행정혁신연구소</strong><p><a href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">교육·컨설팅 문의 양식 ↗</a> · <a href="tel:027171318">02-717-1318</a> · <a href="mailto:contact@happybrain.ai.kr">contact@happybrain.ai.kr</a></p></div><p>기획·집필 및 저작권 © 박상득</p></footer>'
def shell(title,content,area='consulting'):
    c='../courses/' if area=='consulting' else './'
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+f'<title>{e(title)} | AI행정혁신연구소</title><link rel="stylesheet" href="{c}style.css?v=mobile-tables-20261204"><link rel="stylesheet" href="{c}site-ui.css?v={VER}"></head><body>'+header(area)+'<main class="wrap web-document">'+content+'</main>'+footer()+f'<script src="{c}document-ui.js?v={VER}"></script><script src="{c}inquiry-ui.js?v={VER}"></script></body></html>'


def consultation(title, code, filename):
    text='\n'.join(['관심 컨설팅: '+code+' · '+title,'안내 주소: https://boherdang-ops.github.io/ai-administrative-innovation/consulting/'+filename,'','기관·담당 부서:','해결하려는 업무와 현재의 어려움:','희망 일정:','사용 가능한 AI 환경·자료 제공 제약:','확인할 사항: 진단 또는 실행 범위, 착수 가능 시기, 계약 규모·예산 과목'])
    from urllib.parse import quote
    mail='mailto:contact@happybrain.ai.kr?subject='+quote(code+' 컨설팅 문의')+'&body='+quote(text)
    return '<aside class="consulting-contact" id="consulting-contact" tabindex="-1"><h2>부서 업무 상담하기</h2><p>'+e(title)+'</p><p>아래 내용을 복사한 뒤 홈페이지 ‘질문하기’의 문의 내용에 붙여넣어 주세요. 비공개 업무 원문과 개인정보는 보내지 마세요.</p><div class="actions"><button type="button" data-copy-inquiry="consulting-inquiry-text">문의 내용 복사</button><a class="button primary" href="https://happybrain.ai.kr/contact/" target="_blank" rel="noopener">웹 문의 양식 열기 ↗</a><a class="button" href="'+e(mail)+'">이메일 문의</a><a class="button" href="tel:027171318">전화 02-717-1318</a></div><details class="inquiry-template"><summary>복사할 문의 내용 보기</summary><label for="consulting-inquiry-text">상품명이 포함된 문의 내용</label><textarea id="consulting-inquiry-text" rows="9" readonly>'+e(text)+'</textarea></details><p class="copy-status" data-copy-status role="status" aria-live="polite"></p><div class="consultation-steps"><h3>상담에서 확인할 순서</h3><ol><li>부서와 대상 업무, 현재의 어려움, 희망 일정을 알려 주세요.</li><li>진단·실행 중 필요한 범위와 AI 환경·자료 제공 조건을 확인합니다.</li><li>과업 범위·일정·계약 규모·예산 과목 등 협의할 항목을 확인합니다.</li></ol></div><p>착수 가능 시기·계약 규모·예산 과목은 상담 시 안내합니다.</p></aside>'
