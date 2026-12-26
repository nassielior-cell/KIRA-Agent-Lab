# SPDX-License-Identifier: MPL-2.0
from copy import deepcopy
import json, unittest
import insight59 as visual

def proposal(kind,labels='',metric='',unit=''):
    return dict(kind=kind,labels=labels,metric=metric,unit=unit)

class Visual(unittest.TestCase):
    def test_references_do_not_become_metrics(self):
        for q in ('השווה פריט #3 ופריט #4','Compare #11 with #12','compare item 4 and item 6',
                  'Chart #10 at 30 and #20 at 70','תרשים לפריט 3 ולפריט 4',
                  'Compare #101 and #102', 'Compare # 3 and # 4'):
            self.assertFalse(visual.candidate(q),q)
        self.assertFalse(visual.NUMBER.findall('Compare #12 and #20'))

    def test_distance_units(self):
        for word in ('ק״מ','ק"מ','קילומטרים','km'):
            q=f'השווה בטבלה מסלול אייל {word} לפי מרחק: יער 13 {word}, נחל 29 {word}'
            self.assertEqual(self.frame(q,'table','יער|נחל')['unit'],word)
        with self.assertRaises(ValueError):
            visual.bind('השווה בטבלה יער 12 ק״מ, נחל 9 מ״מ',proposal('table','יער|נחל'))

    def test_literal_values_remain_visual(self):
        for q in ('Compare north: 3, south: 4', 'השווה בטבלה שמש 42 מול רוח 35',
                  'Flow diagram Start -> End'):
            self.assertTrue(visual.candidate(q),q)

    def frame(self,q,kind,labels='',metric='',unit=''):
        self.assertTrue(visual.candidate(q),q)
        hint=proposal(kind,labels,metric,unit)
        frame=visual.bind(q,hint)
        serialized=json.dumps(frame,ensure_ascii=False,allow_nan=False)
        self.assertTrue(visual.verify(q,hint,json.loads(serialized)))
        return frame

    def test_currency_trend(self):
        q='השווה מכירות חודשיות בגרף קו: ינואר 120 ₪, פברואר 155 ₪, מרץ 90 ₪'
        out=self.frame(q,'line','ינואר|פברואר|מרץ','מכירות','₪')
        self.assertEqual(out['rows'],[['ינואר',120],['פברואר',155],['מרץ',90]])
        self.assertEqual(out['columns'],['פריט','מכירות'])
        self.assertEqual(out['unit'],'₪')
        self.assertIn('65 ₪',visual.summary(out,False))

    def test_bounded_label_authority(self):
        q='Compare: Red 5, Blue 15'
        out=self.frame(q,'bar','Blue|Yellow','Invented','USD')
        self.assertEqual(out['rows'],[['Red',5],['Blue',15]])
        self.assertNotIn('unit',out)
        self.assertEqual(out['columns'],['Item','Value'])

    def test_literal_arrows(self):
        q='שרטט תרשים בלוקים: חיישן → בקר → מנוע; משוב: מנוע → בקר'
        out=self.frame(q,'blocks')
        self.assertEqual(out['rows'],[['חיישן','בקר','data'],['בקר','מנוע','data'],['מנוע','בקר','feedback']])
        self.assertIn('קשר משוב אחד',visual.summary(out,False))

    def test_reverse_and_edge_types(self):
        q='Dependency: Task B ← Task A; control: Task B -> Motor; feedback: Task B <- Motor'
        out=self.frame(q,'flow')
        self.assertEqual(out['rows'],[['Task A','Task B','dependency'],['Task B','Motor','control'],['Motor','Task B','feedback']])

    def test_language_relations(self):
        out=self.frame('צייר תרשים של חיישן שמעביר מידע לבקר שמפעיל את המנוע','blocks','חיישן|בקר|מנוע')
        self.assertEqual(out['rows'],[['חיישן','בקר','data'],['בקר','המנוע','control']])
        out=self.frame('Show diagram: Sensor feeds Controller controls Pump','blocks')
        self.assertEqual(out['rows'],[['Sensor','Controller','data'],['Controller','Pump','control']])

    def test_no_implicit_relation(self):
        for q in ('diagram: Monitor, keyboard, mouse','Diagram: A does not control B',
                  'Diagram: Input -> Input','Flow: unknown -> target; target',
                  'Diagram: T -> R; T -> R','Diagram: In -> Out: X -> Y'):
            with self.subTest(q=q),self.assertRaises(visual.Ambiguous):
                visual.bind(q,proposal('flow','Monitor|keyboard|mouse'))

    def test_product_table(self):
        q='Compare in a table: Alpha: Price 100 USD, Mass 2 kg; Beta: Price 130 USD, Mass 1 kg'
        out=self.frame(q,'combo')
        self.assertEqual(out['kind'],'table')
        self.assertEqual(out['columns'],['Item','Price (USD)','Mass (kg)'])
        self.assertEqual(out['rows'],[['Alpha',100,2],['Beta',130,1]])

    def test_hebrew_multimetric(self):
        q='השווה בטבלה את דגם א במחיר 1200 שח ומשקל 1.5 קג לעומת דגם ב במחיר 1500 שח ומשקל 1.2 קג'
        out=self.frame(q,'table','דגם א|דגם ב')
        self.assertEqual(out['rows'],[['דגם א',1200,1.5],['דגם ב',1500,1.2]])

    def test_multiseries(self):
        q='Compare revenue: Jan: Alpha 30, Beta 55; Feb: Alpha 35, Beta 60'
        out=self.frame(q,'combo')
        self.assertEqual(out['columns'],['Item','Alpha','Beta'])
        self.assertEqual(out['rows'],[['Jan',30,55],['Feb',35,60]])
        self.assertEqual(out['kind'],'combo')

    def test_no_swapped_columns(self):
        q='Compare revenue: Jan: Alpha 30, Beta 55; Feb: Beta 60, Alpha 35'
        with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('combo'))

    def test_progress(self):
        out=self.frame('הצג התקדמות: הושלמו 12 מתוך 50 יחידות','progress','','הושלמו','יחידות')
        self.assertEqual(out['rows'],[['הושלמו',12,50]])
        self.assertEqual(visual.summary(out,False),'12 / 50 יחידות · 24%')
        self.assertEqual(self.frame('progress 4/8','progress')['rows'],[['Value',4,8]])
        for q in ('progress 1/0','progress 4 and 5','progress −7/9'):
            with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('progress'))

    def test_shares_percentages(self):
        out=self.frame('תרשים עוגה: מזון 50%, פנאי 25%, תחבורה 25%','pie')
        self.assertEqual(out['unit'],'%')
        self.assertIn('25 נקודות אחוז',visual.summary(out,False))
        for q in ['pie: Red 15%, Blue 60%','pie: A -5, B 10','pie: Red 0, Blue 0']:
            with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('pie'))

    def test_units_and_scale(self):
        out=self.frame('תציג גרף עמודות: מכירות באלפי שקלים בינואר 12, בפברואר 14 ובמרץ 18','bar','ינואר|פברואר|מרץ','מכירות','שקלים')
        self.assertEqual(out['unit'],'אלפי שקלים')
        self.assertEqual(out['rows'][2],['מרץ',18])
        for q in ['compare: Red 1 km, Blue 2 mm','compare: Red 1, Blue 2 USD','compare: Red 1 million, Blue 2']:
            with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('bar'))

    def test_before_after(self):
        out=self.frame('compare before 15.1 kg and after 14.2 kg','table','before|after')
        self.assertEqual(out['rows'],[['before',15.1],['after',14.2]])
        self.assertEqual(out['unit'],'kg')
        self.assertIn('0.9 kg',visual.summary(out,True))

    def test_ineligible(self):
        for q in ('show me Gmail messages 1 and 4 in a table','send chart 3, 4',
                  'Text only compare 2 vs 4','השווה ללא גרף א 30 ב 45','compare: A 3 B 2 <script>',
                  'Compare 2 and 1 https://example.org','Chart A: 4, B: 8 \u202e','line chart 1 and 2 | javascript:alert(1)',
                  'Here is a single number 42','what is the capital of France?','X'*1801):
            with self.subTest(q=q):self.assertFalse(visual.candidate(q))

    def test_source_roundtrip(self):
        q='Chart: Baseline 1,300, Peak 1,560'
        plan=proposal('bar')
        out=visual.bind(q,plan)
        for mutate in [lambda r:r['rows'][0].__setitem__(1,1301),
                       lambda r:r['rows'][1].__setitem__(1,float('nan')),
                       lambda r:r['rows'].reverse(),lambda r:r.update(source='invented'),
                       lambda r:r.update(unit='false'),
                       lambda r:r.update(custom={}),lambda r:r.update(kind='line')]:
            changed=deepcopy(out)
            mutate(changed)
            self.assertFalse(visual.verify(q,plan,changed))
        self.assertFalse(visual.verify('Chart: New 90, Old 100',plan,out))

    def test_empty_and_malformed(self):
        for q in ('compare: A 4, A 6','compare: A 1.2.3, B 4','compare: A 1,25, B 4,50',
                  'compare: A 1e400, B 4','compare: A -1e12, B 2','compare: A 2.0000000000000001, B 1',
                  'compare: A '+'9'*18+', B 1','compare: 45, 46','compare: A 1, B 4, C .5'):
            with self.subTest(q=q),self.assertRaises(visual.Ambiguous):
                visual.bind(q,proposal('bar'))

    def test_labels_cannot_be_invented(self):
        with self.assertRaises(visual.Ambiguous):
            visual.bind('compare first group 10 and next group 20',proposal('bar','Imaginary|Absent'))
        with self.assertRaises(visual.Ambiguous):
            visual.bind('compare first group 10 and next group 20',dict(**proposal('bar'),chartJS='unsupported'))

    def test_explicit_language(self):
        self.assertTrue(visual.english('תציג באנגלית גרף מכירות'))
        self.assertFalse(visual.english('Please compare in Hebrew'))

    def test_unrecognized_units_refuse_silent_drop(self):
        q='Compare: Tower 4 furlongs, Canal 15 leagues'
        with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('bar'))

    def test_tied_highs(self):
        out=self.frame('Compare weather: West 11°C, East 11°C, North -3°C','bar')
        self.assertIn('West, East',visual.summary(out,True))
        self.assertIn('14 °C',visual.summary(out,True))

    def test_volume_bound(self):
        with self.assertRaises(visual.Ambiguous):
            visual.bind('bars: '+', '.join(f'Q{i} {i}' for i in range(65)),proposal('bar'))
        with self.assertRaises(visual.Ambiguous):
            visual.bind('Flow: '+' → '.join(f'Part{i}' for i in range(23)),proposal('flow'))

    def test_intro_then_composite_label(self):
        q='השווה בטבלה את התכנון מול הביצוע. אזור הצפון: תכנון 7 ביצוע 9; אזור הדרום: תכנון 3 ביצוע 2'
        self.assertEqual(self.frame(q,'table')['rows'],[['אזור הצפון',7,9],['אזור הדרום',3,2]])

    def test_preserve_dotted_label(self):
        q='Compare sales. St. Louis: sales 11 cost 2; U.S. East: sales 51 cost 15'
        self.assertEqual(self.frame(q,'combo')['rows'],[['St. Louis',11,2],['U.S. East',51,15]])
        q='Compare sales: St. Louis: sales 11 cost 2; U.S. East: sales 51 cost 15'
        self.assertEqual(self.frame(q,'combo')['rows'][0][0],'St. Louis')

    def test_label_does_not_depend_on_model_truncation(self):
        q='Draw a bar chart. Upper Valley 22, Southern Bay 33'
        self.assertEqual(self.frame(q,'bar','Valley|Bay')['rows'],[['Upper Valley',22],['Southern Bay',33]])

    def test_no_loss_of_input_values(self):
        q='Compare data A 10 B 8. East: A 1 B 8; West: A 2 B 3'
        with self.assertRaises(visual.Ambiguous):visual.bind(q,proposal('combo'))
