import importlib.util,json,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
import sys
sys.path.insert(0,str(ROOT/'courses/tools/generation'))
import make_ax as m

class ConsultingEditorialTests(unittest.TestCase):
    def test_nouns_inside_sentences_are_untouched(self):
        for text in ['책임 컨설턴트가 직접 수행함','후임 역할을 맡은 직원이 시연함','선임 담당자와 후임 직원이 확인함']:
            value=m.web_sentence(text)
            self.assertNotIn('책입니다',value);self.assertNotIn('후입니다',value);self.assertNotIn('선입니다',value)
            self.assertTrue(value.endswith('합니다'))
    def test_only_sentence_endings_convert(self):
        self.assertEqual(m.web_sentence('책임 컨설턴트'), '책임 컨설턴트')
        self.assertEqual(m.web_sentence('후임 역할'), '후임 역할')
        self.assertEqual(m.web_sentence('정식 진단임. 결과를 확인함'), '정식 진단입니다. 결과를 확인합니다')
        self.assertEqual(m.web_sentence('기준임 여부를 확인함'), '기준임 여부를 확인합니다')
        self.assertEqual(m.web_sentence('확인함 — 다시 시험함'), '확인함 — 다시 시험합니다')
    def test_standalone_nouns_are_not_predicates(self):
        for noun in ['책임','후임','모임','다음','도움']:
            self.assertEqual(m.web_sentence(noun),noun)
    def test_publication_gate_applies_to_all_renderers(self):
        self.assertEqual(set(m.PUBLIC_PRODUCTS),{'AX0-S','AX1'})
        self.assertEqual(m.PUBLICATION['AX2']['status'],'inactive')
        self.assertEqual(m.PUBLICATION['AX3']['status'],'inactive')
        for item in [m.AX2,m.AX3,m.AX4,m.AX5,m.AXS]:
            html=m.exec_page(item)
            self.assertIn('이 안내는 현재 운영하지 않습니다',html)
            self.assertNotIn('data-print-summary',html)
            self.assertNotIn('준비 중',html)
        self.assertIn('이 안내는 현재 운영하지 않습니다',m.ax0_page(False))
    def test_names_report_principles_and_recommendations(self):
        html=m.exec_page(m.AX1)
        self.assertIn('<h1>업무 AI 전환 실행</h1>',html)
        self.assertIn('12주',html)
        self.assertIn('실제 보고 1주기 작성·갱신 시간',html)
        self.assertIn('독립 검산',html)
        for question in ['원자료 형식이 가끔 바뀌면 어떻게 됩니까?','숫자를 AI가 계산합니까?']:self.assertIn(question,html)
        self.assertIn(m.AX1_SCOPE,html)
        self.assertIn('정기보고 자동화는 업무 AI 전환 실행에서 진행합니다',m.exec_page(m.AX3))
        self.assertNotIn('6주 + 보고 1주기',html)
        diagnostic=m.ax0_page(True)
        self.assertIn('<h1>부서 AI 적용 진단</h1>',diagnostic)
        self.assertNotIn('주간보고(월 4건',diagnostic)
        self.assertIn('가상 예시',diagnostic)
        self.assertEqual(diagnostic.count(m.DIAG_RECOMMENDATION),2)
        self.assertNotIn('발주 전 대상 업무 확정',diagnostic)
    def test_screen_preparation_list_and_print_checklist(self):
        self.assertIn('<ul class="preparation-list">',m.preparation_html('AX1',True))
        self.assertNotIn('□',m.preparation_html('AX1',True))
        self.assertIn('□ 예 / □ 아니오',m.preparation_html('AX1',False))
    def test_no_new_or_changed_commitments(self):
        import subprocess
        source=subprocess.check_output(['git','show','c2575af:courses/tools/generation/make_ax.py'],cwd=ROOT,encoding='utf-8')
        baseline={'__name__':'consulting_previous','__file__':str(ROOT/'courses/tools/generation/make_ax.py')}
        exec(compile(source,'consulting_previous','exec'),baseline)
        for key in ['GATE_TEXT','BURDEN','CONTRACT','DIAG_CONTRACT','FAQ_COMMON','MEASURE_COMMON']:
            self.assertEqual(getattr(m,key),baseline[key],key)
    def test_public_flow_contact_and_no_withdrawn_cross_references(self):
        from html.parser import HTMLParser
        class Text(HTMLParser):
            def __init__(self):super().__init__();self.skip=0;self.text=''
            def handle_starttag(self,t,a):
                if t=='template':self.skip+=1
            def handle_endtag(self,t):
                if t=='template':self.skip-=1
            def handle_data(self,t):
                if not self.skip:self.text+=t
        for html in [m.line_page(),m.ax0_page(True),m.exec_page(m.AX1),*[m.exec_page(x) for x in [m.AX2,m.AX3,m.AX4,m.AX5,m.AXS]]]:
            parsed=Text();parsed.feed(html)
            import re
            self.assertIsNone(re.search(r'AX[0-9]|AX-S|공개 [0-9]+종|조건부 공개|조건부 [0-9]+종|경량 진단|실행 8~12주',parsed.text))
            self.assertNotIn('운영자 확인 후 게시',parsed.text)
        html=m.line_page()
        self.assertNotIn('<h2>상품 구성</h2>',html)
        self.assertNotIn('<h2>어디서 시작하면 되나요?</h2>',html)
        self.assertIn('<summary>공통 진행 원칙</summary>',html)
        self.assertIn('상담부터 착수까지',html)
        self.assertLess(html.index('consulting-situation'),html.index('consulting-choice'))
    def test_existing_stage_durations_preserved(self):
        import subprocess
        source=subprocess.check_output(['git','show','f781914:courses/tools/generation/make_ax.py'],cwd=ROOT,encoding='utf-8')
        baseline={'__name__':'consulting_baseline','__file__':str(ROOT/'courses/tools/generation/make_ax.py')}
        exec(compile(source,'consulting_baseline','exec'),baseline)
        periods=lambda text:[row.split('|')[1:3] for row in text.splitlines() if row.startswith('|')][1:]
        for old,new in zip(baseline['EXEC'],m.EXEC):
            self.assertEqual(periods(old['steps']),periods(new['steps']),new['title'])
    def test_manuscripts_remain_and_operator_slots_are_pending(self):
        self.assertEqual(len(m.PRODUCTS),8)
        data=json.loads((ROOT/'courses/content-review/consulting-operator-slots-20261211.json').read_text(encoding='utf-8'))
        self.assertEqual(len(data['slots']),6)
        for slot in data['slots']:
            self.assertFalse(slot['approved']);self.assertEqual(slot['body'],'운영자 확인 후 게시')
        self.assertIn('가상 예시',m.operator_placeholders())

if __name__=='__main__':unittest.main()
