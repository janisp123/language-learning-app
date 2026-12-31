import ctypes.util
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import hashlib
import json
from types import SimpleNamespace
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))

class LocalEnglishTests(unittest.TestCase):
    @unittest.skipUnless(ctypes.util.find_library('flite_cmu_us_slt') and shutil.which('ffmpeg'), 'optional local voice tooling not installed')
    def test_renders_decodable_english_without_network(self):
        from local_english import EnglishVoice
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'hello.mp3'
            EnglishVoice().render('hello',path)
            self.assertGreater(path.stat().st_size,100)
            subprocess.run(['ffmpeg','-v','error','-i',str(path),'-f','null','-'],check=True,capture_output=True)

    def test_archived_clip_cannot_enter_audio_authoring(self):
        from generate_audio import generate
        with patch.dict(sys.modules, {'gtts':None}):
            for language, ident in [('en','vocab-0008'), ('lv','vocab-0001'), ('invalid','vocab-0001'), ('en','basic100-999')]:
                with self.subTest(language=language, ident=ident), self.assertRaisesRegex(ValueError,'inactive course clip'):
                    generate(ROOT,language,ident)

    def test_generator_module_exists(self):
        self.assertTrue((ROOT/'tools/local_english.py').exists(),'local English generator missing')

    def test_active_google_authoring_preserves_archive_and_scopes_new_files(self):
        from generate_audio import generate
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            shutil.copytree(ROOT/'content',root/'content')
            shutil.copytree(ROOT/'audio',root/'audio')
            manifest_path=root/'content/basic100/audio.json'
            original=json.loads(manifest_path.read_text(encoding='utf-8'))
            historical=root/'content/audio/manifest.json'
            old_manifest=historical.read_bytes()
            def snapshot():
                return {p.relative_to(root).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()
                        for p in (root/'audio').rglob('*.mp3')}
            before=snapshot()
            # Use valid existing MP3 bytes for the mock; no provider/network or audible playback.
            payload=(root/original['clips']['en']['vocab-0007']['file']).read_bytes()
            calls=[]
            def fake_gtts(text, *, lang, timeout):
                calls.append((text,lang,timeout))
                return SimpleNamespace(save=lambda path: Path(path).write_bytes(payload))
            entries=[('en','vocab-0006'),('en','basic100-021')]
            self.assertEqual(original['clips']['en']['vocab-0006']['file'],'audio/en/vocab-0006.mp3')
            with patch.dict(sys.modules, {'gtts':SimpleNamespace(gTTS=fake_gtts)}):
                for lang, ident in entries: generate(root,lang,ident)
            actual=json.loads(manifest_path.read_text(encoding='utf-8'))
            self.assertEqual(calls,[(original['clips'][lang][ident]['text'],lang,20) for lang,ident in entries])
            digest=hashlib.sha256(payload).hexdigest()
            paths={f'audio/basic100/{lang}/{ident}.mp3' for lang,ident in entries}
            for lang,ident in entries:
                entry=actual['clips'][lang][ident]
                self.assertEqual(entry['file'],f'audio/basic100/{lang}/{ident}.mp3')
                self.assertEqual(entry['text'],original['clips'][lang][ident]['text'])
                self.assertEqual(entry['provider'],'gtts')
                self.assertEqual(entry['sha256'],digest)
                self.assertEqual((root/entry['file']).read_bytes(),payload)
                original['clips'][lang][ident]=entry
            self.assertEqual(actual,original)
            after=snapshot()
            self.assertEqual({p for p in before.keys()|after.keys() if before.get(p)!=after.get(p)},paths)
            self.assertEqual(historical.read_bytes(),old_manifest)
            # An explicitly non-Google active entry must reject before any audio provider is imported.
            actual['clips']['en']['vocab-0006']['provider']='flite-slt'
            manifest_path.write_text(json.dumps(actual),encoding='utf-8')
            with patch.dict(sys.modules, {'gtts':None}), self.assertRaisesRegex(ValueError,'requires Google'):
                generate(root,'en','vocab-0006')
            self.assertEqual(snapshot(),after)

if __name__=='__main__':unittest.main()
