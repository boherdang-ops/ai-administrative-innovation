"""Inspect the delivered proposal PDFs, including actual coordinates and hyperlinks."""
import json,re,unittest
from pathlib import Path
import pymupdf

ROOT=Path(__file__).resolve().parents[1]
SEED=json.loads((ROOT/'data/seed.js').read_text('utf-8').split('=',1)[1].strip().removesuffix(';'))

class Proposals(unittest.TestCase):
 def test_public_facts_and_links(self):
  for id in ['P1','P2','P3','P4']:
   c=next(x for x in SEED['courses'] if x['id']==id)
   with pymupdf.open(ROOT/f'downloads/{id}_Proposal_v3.pdf') as doc:
    text=''.join(p.get_text() for p in doc);compact=re.sub(r'\s+','',text)
    self.assertIn(re.sub(r'\s+','',c['title']),compact)
    self.assertIn(re.sub(r'\s+','',c['capacity']),compact)
    self.assertIn('강사1명과보조강사1명',compact)
    self.assertIn('7시간',compact)
    self.assertNotIn('업무파일1개',compact)
    self.assertNotIn('\ufffd',text)
    urls=[x.get('uri','') for p in doc for x in p.get_links()]
    self.assertIn('https://happybrain.ai.kr/contact/#question-toggle',urls)
    self.assertIn('https://boherdang-ops.github.io/ai-administrative-innovation/courses/#'+id,urls)
    self.assertIn('mailto:contact@happybrain.ai.kr',urls)
    self.assertIn('9. 교육 편성과 운영',doc[-1].get_text())
    self.assertIn('상담 신청',doc[-1].get_text())
    self.assertIn('02-717-1318',doc[-1].get_text())
 def test_short_columns_centered_and_cells_within_print_area(self):
  for id in ['P1','P2','P3','P4']:
   with pymupdf.open(ROOT/f'downloads/{id}_Proposal_v3.pdf') as doc:
    checked=0
    for page in doc:
     spans=[s for b in page.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans']]
     # Module activity tables have a 44 pt first column starting at x=62 (the document frame includes 6 pt padding).
     times=[s for s in spans if re.fullmatch(r'(?:10|15|25|45)분',s['text']) and s['bbox'][0]<90]
     for s in times:
      self.assertAlmostEqual((s['bbox'][0]+s['bbox'][2])/2,84,delta=.6)
      checked+=1
     for s in spans:
      self.assertGreaterEqual(s['bbox'][0],55)
      self.assertLessEqual(s['bbox'][2],540)
    self.assertGreaterEqual(checked,12)
 def test_p4_atomic_practice_and_replacement(self):
  with pymupdf.open(ROOT/'downloads/P4_Proposal_v3.pdf') as doc:
   text=re.sub(r'\s+','',''.join(p.get_text() for p in doc))
   for value in ['190분','전반95분만떼어편성하지않습니다','190분주제를95분주제2개로','백업','복원','다른PC']:
    self.assertIn(value,text)

if __name__=='__main__':unittest.main()
