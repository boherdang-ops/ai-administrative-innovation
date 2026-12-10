from html import escape as e
VER="second-followup-20261211"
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
    return f'<header class="top"><a class="brand" href="{c}"><img src="{c}assets/kai-logo.png" alt="한국공공자치연구원"><span>AI행정혁신연구소<small>교육·컨설팅 안내</small></span></a><nav aria-label="주 메뉴"><a href="{c}">교육·컨설팅 안내</a><a href="{ax}">실행 컨설팅</a><a href="{c}units.html">유닛 카탈로그</a><a href="../learning/">러닝 허브</a><a href="https://happybrain.ai.kr/">공식 홈페이지 ↗</a></nav></header>'
def footer():
    return '<footer class="site-footer"><div><strong>(주)한국공공자치연구원 AI행정혁신연구소</strong><p>교육·컨설팅 문의 <a href="tel:027171318">02-717-1318</a> · <a href="mailto:contact@happybrain.ai.kr">contact@happybrain.ai.kr</a></p></div><p>기획·집필 및 저작권 © 박상득</p></footer>'
def shell(title,content,area='consulting'):
    c='../courses/' if area=='consulting' else './'
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+f'<title>{e(title)} | AI행정혁신연구소</title><link rel="stylesheet" href="{c}style.css?v=mobile-tables-20261204"><link rel="stylesheet" href="{c}site-ui.css?v={VER}"></head><body>'+header(area)+'<main class="wrap web-document">'+content+'</main>'+footer()+f'<script src="{c}document-ui.js?v={VER}"></script></body></html>'
