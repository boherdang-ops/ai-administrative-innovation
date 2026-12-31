"""Build P1-P4 official proposals from the public CMS format. Never edits Drive originals."""
import argparse,html,json,re
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT,TA_CENTER
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT=Path(__file__).resolve().parents[1]
ORG='(주)한국공공자치연구원 AI행정혁신연구소'
BASE='https://boherdang-ops.github.io/ai-administrative-innovation/courses/'
CONTACT='https://happybrain.ai.kr/contact/#question-toggle'
POLICY='정부는 공공부문의 AI 도입과 공무원의 현장 문제 해결을 지원하는 방향으로 정책을 추진하고 있습니다. 행정안전부는 2026년 6월 공공기관의 AI 도입·운영을 돕는 가이드를 배포하고, 9월에는 공무원의 AI 활용 직접개발과 검증된 성과의 업무 적용·확산을 지원하는 방안을 발표했습니다.'
SOURCES=['행정안전부, 2026.6.10., 「공공부문 AI 도입·활용 가이드」 배포. https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=126757','행정안전부, 2026.9.8., 「공무원의 AI 활용 직접개발 활성화 및 확산 방안」 발표. https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=129351']

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--seed',type=Path,default=ROOT/'data/seed.js')
 parser.add_argument('--output',type=Path,required=True,help='저장소 밖의 폴더. 제안서는 공개 저장소에 두지 않는다.')
 parser.add_argument('--version',default='v3')
 parser.add_argument('--font-dir',type=Path,default=Path('C:/Windows/Fonts'))
 args=parser.parse_args();text=args.seed.read_text('utf-8-sig');text=re.sub(r'^window\.COURSE_SEED\s*=\s*','',text).strip().removesuffix(';');data=json.loads(text);data=data.get('content',data)
 copy=json.loads((ROOT/'data/practice-copy.json').read_text('utf-8'));args.output.mkdir(parents=True,exist_ok=True)
 pdfmetrics.registerFont(TTFont('MG',str(args.font_dir/'malgun.ttf')));pdfmetrics.registerFont(TTFont('MGB',str(args.font_dir/'malgunbd.ttf')))
 pdfmetrics.registerFontFamily('MG',normal='MG',bold='MGB',italic='MG',boldItalic='MGB')
 styles={
 'body':ParagraphStyle('body',fontName='MG',fontSize=9,leading=13.5,spaceAfter=5,wordWrap='CJK'),
 'cell':ParagraphStyle('cell',fontName='MG',fontSize=8.7,leading=12.5,wordWrap='CJK'),
 'center':ParagraphStyle('center',fontName='MG',fontSize=8.7,leading=12.5,alignment=TA_CENTER,wordWrap='CJK'),
 'head':ParagraphStyle('head',fontName='MGB',fontSize=8.7,leading=12.5,alignment=TA_CENTER,wordWrap='CJK'),
 'h2':ParagraphStyle('h2',fontName='MGB',fontSize=13.5,leading=19,spaceBefore=14,spaceAfter=7,keepWithNext=True),
 'h3':ParagraphStyle('h3',fontName='MGB',fontSize=10,leading=15,spaceBefore=9,spaceAfter=4,keepWithNext=True),
 'bullet':ParagraphStyle('bullet',fontName='MG',fontSize=9,leading=13.5,leftIndent=11,firstLineIndent=-9,spaceAfter=4,wordWrap='CJK'),
 'title':ParagraphStyle('title',fontName='MGB',fontSize=21,leading=31,alignment=TA_CENTER,spaceAfter=16,wordWrap='CJK'),
 'subtitle':ParagraphStyle('subtitle',fontName='MGB',fontSize=15,leading=23,alignment=TA_CENTER,spaceAfter=16,wordWrap='CJK'),
 'small':ParagraphStyle('small',fontName='MG',fontSize=7.6,leading=11,spaceAfter=4,wordWrap='CJK')}
 W=471.2756
 def plain(s):
  s=s.replace('(DOC-03 결과 또는 기준 회의록)','(회의록 작성 결과 또는 기준 회의록)').replace('(AID-01 결과 또는 기준 자료)','(자료 정리 결과 또는 기준 자료)').replace('AID-03은','간이 업무 도구 제작은').replace('AID-01 결과를 AID-02 도우미의 자료로','규정·서식 자료 정리 결과를 AI 도우미의 자료로')
  return re.sub(r'\s*\((?:DOC|XLS|PLN|AID)-\d{2}\)','',s)
 def P(s,style='body',raw=False):return Paragraph(s if raw else html.escape(plain(s)),styles[style])
 def table(rows,overview=False):
  n=len(rows[0]);headers=rows[0]
  if overview:widths=[78,W-78];short={0}
  elif n==4:widths=[44,133,W-44-133-44,44];short={0,3}
  elif n==3 and headers[0]=='시간':widths=[44,W-44-62,62];short={0,2}
  else:widths=[79,(W-79)/2,(W-79)/2];short={0}
  cells=[[P(v,'head' if (overview and j==0) or (not overview and i==0) else 'center' if j in short else 'cell') for j,v in enumerate(row)] for i,row in enumerate(rows)]
  t=Table(cells,colWidths=widths,repeatRows=0 if overview else 1,hAlign='LEFT')
  commands=[('VALIGN',(0,0),(-1,-1),'MIDDLE'),('GRID',(0,0),(-1,-1),.5,colors.HexColor('#667085')),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6)]
  commands.append(('BACKGROUND',(0,0),(0,-1) if overview else (-1,0),colors.HexColor('#edf2f7')));t.setStyle(TableStyle(commands));return t
 def prose(body):
  out=[];rows=[]
  def flush():
   if rows:out.append(table(rows.copy()));rows.clear()
  for line in body.splitlines():
   if '\t' in line:rows.append(line.split('\t'));continue
   flush()
   if not line.strip():continue
   if line.startswith('□'):out.append(P(line.lstrip('□ '),'h3'))
   elif line.startswith(('○','- ')):out.append(P(line,'bullet'))
   else:out.append(P(line))
  flush();return out
 def footer(c,doc):
  if doc.page>2:c.saveState();c.setFont('MG',8);c.drawCentredString(297.6378,29,f'- {doc.page-2} -');c.restoreState()
 for id in ['P1','P2','P3','P4']:
  c=next(c for c in data['courses'] if c['id']==id);sections={s['title']:s['body'] for s in c['sections'] if s.get('visible') is not False};story=[]
  story += [Spacer(1,70),P('지방자치단체 AI 활용 역량강화 프로그램 · 직무 실습 과정','small'),Spacer(1,12),P(c['title'],'title'),P('교 육 제 안 서','subtitle'),Spacer(1,40)]
  story += [table([['제안명',c['title']+' 교육 제안'],['교육대상',c['audience']],['교육인원',c['capacity']],['교육시간',c['duration']],['제안일','2026.  .  .'],['제안기관',ORG+' / 홈페이지: https://happybrain.ai.kr / 전화: 02-717-1318 / 010-9145-1318']],True),Spacer(1,35),P(ORG,'subtitle'),P('<link href="'+BASE+'#'+id+'" color="#1859b5">과정 상세 안내 →</link> · <link href="'+CONTACT+'" color="#1859b5">교육 편성 상담 →</link>','body',True),PageBreak()]
  story += [Spacer(1,50),P('제 출 문','subtitle'),Spacer(1,35),P('귀 기관에 「'+c['title']+'」 교육 제안서를 붙임과 같이 제출합니다.'),Spacer(1,15),P('붙임 「'+c['title']+'」 교육 제안서 1부. 끝.'),Spacer(1,65),P('2026.  .  .','subtitle'),P(ORG,'subtitle'),PageBreak()]
  story += [P('1. 과정 개요','h2'),table([x.split('\t',1) for x in sections['과정 개요'].splitlines()],True)]
  story += [P('2. 추진배경','h2'),P(POLICY)]+prose(sections['추진배경'])+[P(s,'small') for s in SOURCES]
  for num,title in [(3,'교육목표'),(4,'전체 커리큘럼'),(5,'실습 주제별 진행'),(6,'과정의 특징'),(7,'기대효과')]:story += [P(f'{num}. '+('실습 주제별 운영계획' if num==5 else title),'h2')]+prose(sections[title])
  prep=[['실습 기기','인터넷이 되는 PC실과 1인 1PC를 준비합니다.'],['AI 서비스 접속','기관 보안 담당자에게 교육에 쓸 AI 서비스 접속 허용 여부를 확인합니다.'],['사용 계정','교육에 사용할 개인 또는 기관 계정을 준비하고 로그인 가능 여부를 확인합니다.'],['파일 저장','실습 파일 저장 위치와 사용 가능한 저장 방식을 기관 기준에 맞춰 미리 정합니다.'],['교육 전 사전 점검','실제 사용할 기기에서 서비스 접속·로그인·파일 저장을 점검합니다.']]
  if id=='P2':prep.append(['엑셀 자동 취합 기능','실습 PC의 엑셀에서 파워 쿼리(자동 취합 기능)를 쓸 수 있어야 합니다. 교육 전 사전 점검에서 함께 확인합니다.'])
  if id=='P4':prep.append(['AI 도우미 저장 기능·브라우저','교육에 쓸 AI 서비스에서 자료와 지침을 저장해 두는 기능을 쓸 수 있어야 합니다. 모든 실습 PC에서 브라우저로 도구를 여는지 교육 전 사전 점검에서 확인합니다.'])
  story += [P('8. 교육 준비 사항','h2'),table(prep,True),PageBreak(),P('9. 교육 편성과 운영','h2'),P('기본 편성은 1일(7시간)입니다. 기관 일정에 맞춰 아래 길이로 편성합니다.'),table(copy['lengths'])]+[P('○ '+x,'bullet') for x in copy['planning']]
  story += [P('○ '+copy['schedule'],'bullet'),P('○ 강사 1명과 보조 강사 1명이 함께 진행합니다. '+('25' if id=='P4' else '30')+'명을 넘으면 반을 나누어 운영합니다.','bullet'),P('상담 신청','h3'),P('<link href="'+CONTACT+'" color="#1859b5">홈페이지 ‘질문하기’로 이동 →</link>','body',True),P('기관·담당 부서, 관심 과정, 교육 길이와 바꾸고 싶은 주제를 알려 주세요. 비공개 업무 자료와 개인정보는 보내지 마세요.'),P('<link href="'+BASE+'#'+id+'" color="#1859b5">'+BASE+'#'+id+'</link>','small',True),P('<link href="mailto:contact@happybrain.ai.kr">contact@happybrain.ai.kr</link> · 전화 02-717-1318','body',True)]
  path=args.output/f'{id}_Proposal_{args.version}.pdf';doc=SimpleDocTemplate(str(path),pagesize=(595.2756,841.8898),leftMargin=56,rightMargin=56,topMargin=48,bottomMargin=48,title=c['title']+' 교육 제안서',author=ORG);doc.build(story,onFirstPage=footer,onLaterPages=footer);print(path)

if __name__=='__main__':main()
