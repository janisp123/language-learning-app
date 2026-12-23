import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from audit_courses import GUIDED_DIRECTIONS, compare_readings, indexes


class AuditTests(unittest.TestCase):
    def test_only_a_visible_alternative_in_the_same_direction_is_flagged(self):
        rows = [
            ['ru-en', 'kids', 'b', 'q1', 'Извините!', [['a', 'sorry'], ['x', 'stop']]],
            ['ru-en', 'full', 'c', 'q2', 'извините', [['b', 'excuse me'], ['z', 'Sorry.']]],
            ['lv-en', 'kids', 'b', 'q1', 'извините', [['c', 'stop'], ['y', 'sorry']]],
        ]
        _, usage, repeated, competing = indexes(rows)
        self.assertEqual(usage['ru-en']['x'], 1)
        self.assertEqual(repeated, [['ru-en', 'извините', ['a', 'b']]])
        self.assertEqual(competing, [[*rows[1][:2], 'q2', 'извините', *rows[1][-1]]])
        with self.assertRaisesRegex(ValueError, 'duplicate row'):
            indexes(rows + [rows[0]])

    def test_guide_comparison_distinguishes_stale_missing_and_malformed(self):
        bank = {'a': {'ru': 'извините', 'en': 'sorry', 'ja': 'ごめんなさい'},
                'd': {'ru': 'вода', 'en': 'water', 'ja': '水'}}
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            usage = {d: {'a': 4, 'd': 1} for d in GUIDED_DIRECTIONS}
            for direction in GUIDED_DIRECTIONS:
                (root / direction).mkdir()
                word = 'извини' if direction == 'lv-ru' else bank['a'][direction[-2:]]
                module = {'direction': direction, 'blockId': 'b', 'entries': {
                    'a': {'text': word, 'segments': [{'text': word}]}}}
                path = root / direction / 'b.json'
                path.write_text(json.dumps(module), encoding='utf-8')
            result = compare_readings(root, bank, usage)
            self.assertEqual(result['lv-ru']['stale'], {'a': ['извини', 'извините', 4]})
            self.assertEqual(result['ru-en']['stale'], {})
            self.assertEqual(result['en-ja']['missing'], {'d': ['水', 1]})
            module['entries']['a']['segments'][0]['text'] = 'unrelated'
            path.write_text(json.dumps(module), encoding='utf-8')
            with self.assertRaisesRegex(ValueError, 'bad segments'):
                compare_readings(root, bank, usage)
