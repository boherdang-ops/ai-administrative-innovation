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
    def test_formal_diagnosis_stays_three_weeks(self):
        html=m.ax0_page(False)
        self.assertIn('3주 진행안',html)
        for week in ['1주차','2주차','3주차']:self.assertIn(week,html)
        self.assertIn('주차별 배치는 기관의 자료 준비와 일정 협의로 확정합니다',html)
    def test_report_and_procurement_periods_follow_existing_stages(self):
        self.assertIn('6주 + 보고 1주기',m.exec_page(m.AX3))
        self.assertNotIn('5~10건',m.exec_page(m.AX3))
        self.assertNotIn('20~50건',m.exec_page(m.AX3))
        self.assertNotIn('10~20건',m.exec_page(m.AX3))
        self.assertIn('발주 준비 5주(착수 1주·진단 2주·설계 2주)',m.exec_page(m.AX5))
        self.assertIn('검수 후 1회',m.exec_page(m.AX5))
    def test_spread_has_no_second_choice_rule(self):
        self.assertNotIn('차순위로',m.exec_page(m.AXS))
        self.assertNotIn('10~12주',m.exec_page(m.AXS))
    def test_existing_stage_durations_preserved(self):
        import subprocess
        source=subprocess.check_output(['git','show','f781914:courses/tools/generation/make_ax.py'],cwd=ROOT,encoding='utf-8')
        baseline={'__name__':'consulting_baseline','__file__':str(ROOT/'courses/tools/generation/make_ax.py')}
        exec(compile(source,'consulting_baseline','exec'),baseline)
        periods=lambda text:[row.split('|')[1:3] for row in text.splitlines() if row.startswith('|')][1:]
        for old,new in zip(baseline['EXEC'],m.EXEC):
            self.assertEqual(periods(old['steps']),periods(new['steps']),new['title'])
    def test_eight_products_remain_visible_and_operator_slots_are_pending(self):
        self.assertEqual(len(m.PRODUCTS),8)
        data=json.loads((ROOT/'courses/content-review/consulting-operator-slots-20261211.json').read_text(encoding='utf-8'))
        self.assertEqual(len(data['slots']),4)
        for slot in data['slots']:
            self.assertFalse(slot['approved']);self.assertEqual(slot['body'],'운영자 확인 후 게시')
        self.assertIn('가상 예시',m.operator_placeholders())

if __name__=='__main__':unittest.main()
