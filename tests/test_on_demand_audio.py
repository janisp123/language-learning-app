import base64
import hashlib
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from build_site import build_site

def audio_pack(path):
    html = path.read_text(encoding='utf-8')
    match = re.search(r'<script type="application/json" id="audio-data">(.*?)</script>', html)
    course = json.loads(match[1])
    html = html[:match.start(1)] + html[match.end(1):]
    writing = re.search(r'<script type="application/json" id="writing-data">(.*?)</script>', html)
    return course, json.loads(writing[1]), html[:writing.start(1)] + html[writing.end(1):]

class OnDemandAudioTest(unittest.TestCase):
    def test_asset_parity_and_portable_fallback(self):
        with tempfile.TemporaryDirectory() as work:
            output = build_site(ROOT, Path(work) / 'site', on_demand_audio=True)
            fast_pack, fast_writing, fast_shell = audio_pack(output / 'learn/index.html')
            offline_pack, offline_writing, offline_shell = audio_pack(output / 'language-learning-test.html')
            # The public-only sharing metadata is intentionally absent from the portable file.
            share_block = r'\n  <!--PUBLIC-SHARE-BEGIN-->.*?<!--PUBLIC-SHARE-END-->'
            fast_shell, count = re.subn(share_block, '', fast_shell, flags=re.DOTALL)
            self.assertEqual(count, 1)
            # Restore only the exact offline data icon for shell parity; hosted icon
            # URL and exclusivity are asserted by test_share_preview.py.
            offline_icon = re.findall(r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml,[^"]+">', offline_shell)
            self.assertEqual(len(offline_icon), 1)
            online_icon = '<link rel="icon" type="image/png" sizes="64x64" href="https://janisp123.github.io/language-learning-app/assets/favicon-v1.png">'
            self.assertEqual(fast_shell.count(online_icon), 1)
            fast_shell = fast_shell.replace(online_icon, offline_icon[0], 1)
            self.assertEqual(fast_shell, offline_shell)
            self.assertIn('<audio id="audio-media" preload="none"></audio>', fast_shell)
            self.assertEqual(fast_pack.keys(), offline_pack.keys())
            self.assertEqual(fast_pack['directions'], offline_pack['directions'])
            self.assertEqual(fast_pack['ui'], offline_pack['ui'])
            self.assertEqual(fast_pack['clips'].keys(), offline_pack['clips'].keys())
            expected_files = set()
            count = 0
            for lang, originals in offline_pack['clips'].items():
                replacements = fast_pack['clips'][lang]
                self.assertEqual(replacements.keys(), originals.keys())
                for ident, original in originals.items():
                    self.assertTrue(original['src'].startswith('data:audio/mpeg;base64,'))
                    data = base64.b64decode(original['src'].split(',', 1)[1], validate=True)
                    name = hashlib.sha256(data).hexdigest() + '.mp3'
                    self.assertEqual(replacements[ident], {'src': './audio/' + name, 'text': original['text']})
                    self.assertEqual((output / 'learn/audio' / name).read_bytes(), data)
                    expected_files.add(name)
                    count += 1
            self.assertEqual(set(offline_pack['clips']), {'en','ru','ja'})
            self.assertGreaterEqual(count, 300)
            self.assertEqual(count, 324 + 3*60 + 56 + 44 + 66)  # 108 words/language, exact shared lines and distinct builder tiles
            self.assertEqual(fast_writing['courses'], offline_writing['courses'])
            self.assertEqual(fast_writing['targets'].keys(), offline_writing['targets'].keys())
            self.assertEqual(set(offline_writing['targets']), {'en','ru','ja'})
            for direction, original_course in offline_writing['targets'].items():
                fast_course = fast_writing['targets'][direction]
                self.assertEqual({k:v for k,v in fast_course.items() if k != 'clips'},
                                 {k:v for k,v in original_course.items() if k != 'clips'})
                self.assertEqual(fast_course['clips'].keys(), original_course['clips'].keys())
                for reading, original in original_course['clips'].items():
                    self.assertTrue(original['src'].startswith('data:audio/mpeg;base64,'))
                    data = base64.b64decode(original['src'].split(',', 1)[1], validate=True)
                    name = hashlib.sha256(data).hexdigest() + '.mp3'
                    self.assertEqual(fast_course['clips'][reading], {'src': './audio/' + name, 'text': reading})
                    self.assertEqual((output / 'learn/audio' / name).read_bytes(), data)
                    expected_files.add(name)
            self.assertEqual({p.name for p in (output / 'learn/audio').iterdir()}, expected_files)

    def test_archive_review_cannot_be_staged_as_a_public_release(self):
        with tempfile.TemporaryDirectory() as work:
            archive=Path(work)/'archive.html';archive.write_text('<script id="active-courses">null</script>',encoding='utf-8')
            target=Path(work)/'site'
            with self.assertRaisesRegex(ValueError,'not the active course release'):
                build_site(ROOT,target,archive)
            self.assertFalse(target.exists())

    def test_tested_app_and_split_mode_are_exclusive(self):
        with tempfile.TemporaryDirectory() as work:
            output = Path(work) / 'site'
            with self.assertRaisesRegex(ValueError, 'cannot be combined'):
                build_site(ROOT, output, Path(work) / 'tested.html', on_demand_audio=True)
            self.assertFalse(output.exists())
