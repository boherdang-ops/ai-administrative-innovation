from html.parser import HTMLParser
from pathlib import Path
import subprocess,re,json
R=Path(__file__).resolve().parents[2];OUT=R/'docs/reviews/consulting-followup-20261211'
class Blocks(HTMLParser):
 def __init__(self):super().__init__();self.stack=[];self.open=[];self.blocks=[]
 def handle_starttag(self,tag,attrs):
  if tag in ['meta','link','img','input','br','hr','col','source','wbr']:return
  attrs=dict(attrs);skip=(self.stack[-1][1] if self.stack else False) or tag=='template' or 'hidden' in attrs or 'consulting-outline-print' in attrs.get('class','').split();self.stack.append((tag,skip))
  if tag in ['p','h1','h2','h3','h4','li','td','th','dd','dt','button','a'] and not skip:self.open.append([len(self.stack),[]])
 def handle_endtag(self,tag):
  if not self.stack:return
  for block in self.open[:]:
   if block[0]==len(self.stack):self.blocks.append(''.join(block[1]).strip());self.open.remove(block)
  self.stack.pop()
 def handle_data(self,text):
  if self.stack and not self.stack[-1][1]:
   for block in self.open:block[1].append(text)
pattern=re.compile(r'[가-힣](?:입니다|습니다)[ \t]+[가-힣]')
reports={}
for version in ['before','after']:
 found=[]
 for file in ['index','ax0-s','ax0','ax1','ax2','ax3','ax4','ax5','ax-s']:
  text=subprocess.check_output(['git','show','f781914:consulting/'+file+'.html'],cwd=R,encoding='utf-8') if version=='before' else (R/'consulting'/ (file+'.html')).read_text(encoding='utf-8')
  parser=Blocks();parser.feed(text)
  found += [{'page':file+'.html','text':s} for s in dict.fromkeys(parser.blocks) if pattern.search(s)]
 reports[version]=found
(OUT/'sentence-ending-audit.json').write_text(json.dumps({'pattern':pattern.pattern,**reports},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
lines=['# 문장 중간의 입니다/습니다 전수 검색','', '기준: PR #10 병합본(f781914) → 이번 생성 결과. 컨설팅 9쪽의 화면용 문구를 문단·제목·표 칸 단위로 검색했습니다. 인쇄 전용 원문과 비공개 template는 화면 검색에서 제외합니다.','', '`[가-힣](입니다|습니다)[공백][가-힣]` 형태를 검색했습니다. 단락 경계의 줄바꿈은 문장 중간으로 세지 않습니다. 별도 브라우저 검사에서도 공개 20쪽의 보이는 문구를 같은 기준으로 확인했습니다.','', '## 수정 전 후보 목록','', '| 화면 | 발견 문구 |','| --- | --- |']
for item in reports['before']:lines.append('| '+item['page']+' | '+item['text'].replace('|','\\|')+' |')
lines+=['','## 수정 후 후보 목록','',('**0건 — 남은 문장 중간 변환 후보가 없습니다.**' if not reports['after'] else '\n'.join('- '+x['page']+': '+x['text'] for x in reports['after'])),'', '책임 컨설턴트·후임 역할은 원래 낱말로 유지하며, 공통 수행 체계는 전체 안내와 해당 상품의 전체 인쇄 부록에서 확인할 수 있습니다.','']
(OUT/'sentence-ending-audit.md').write_text('\n'.join(lines),encoding='utf-8');print('Before:',len(reports['before']),'After:',len(reports['after']))

assert not reports['after'],reports['after']
