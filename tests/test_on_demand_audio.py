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
    return json.loads(match[1]), html[:match.start(1)] + html[match.end(1):]

class OnDemandAudioTest(unittest.TestCase):
    def test_asset_parity_and_portable_fallback(self):
        with tempfile.TemporaryDirectory() as work:
            output = build_site(ROOT, Path(work) / 'site', on_demand_audio=True)
            fast_pack, fast_shell = audio_pack(output / 'learn/index.html')
            offline_pack, offline_shell = audio_pack(output / 'language-learning-test.html')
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
            self.assertGreater(count, 1000)
            self.assertEqual({p.name for p in (output / 'learn/audio').iterdir()}, expected_files)

    def test_tested_app_and_split_mode_are_exclusive(self):
        with tempfile.TemporaryDirectory() as work:
            output = Path(work) / 'site'
            with self.assertRaisesRegex(ValueError, 'cannot be combined'):
                build_site(ROOT, output, Path(work) / 'tested.html', on_demand_audio=True)
            self.assertFalse(output.exists())
