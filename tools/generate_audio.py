"""Regenerate one explicitly selected Basic 100 Google clip; never run during normal builds.

Install optional tooling: python -m pip install -r tools/audio-requirements.txt
Run: python tools/generate_audio.py --language ru --id vocab-0001
Google receives only the canonical Basic vocabulary text. Historical recordings
and their manifest remain read-only, even for an active reused concept.
"""
import argparse
import hashlib
import json
from pathlib import Path
from content_loader import load_content, read_module, require
from focused_loader import load_focused_content
from active_courses import project_active

def generate(root, language, ident):
    legacy, _ = load_content(root)
    course, focused, required = project_active(legacy, load_focused_content(root, legacy), root=root)
    require(ident in required.get(language,set()), 'inactive course clip is archived; no update authorized')
    extra_ids={p['id'] for p in read_module(root/'content','basic100/extras.json')['rows']}
    relative_manifest='basic100/extra-audio.json' if ident in extra_ids else 'basic100/audio.json'
    manifest_path=root/'content'/relative_manifest
    manifest=read_module(root/'content',relative_manifest)
    require(manifest.get('schemaVersion') == 1 and manifest.get('contentVersion') == focused['contentVersion'], 'stale Basic audio revision')
    phrase = next(p for p in course['phrases'] if p['id'] == ident)
    require(ident in manifest['clips'].get(language, {}), 'register this Basic clip in the manifest first')
    entry = manifest['clips'][language][ident]
    require(entry.get('provider') == 'gtts', 'active Basic audio requires Google authoring provider')
    # Never overwrite an archive alias, even when the Basic concept reuses its bytes.
    relative = Path('audio')/'basic100'/('extra' if ident in extra_ids else '')/language/(ident+'.mp3')
    path = (root/relative).resolve()
    require(path == root.resolve()/relative and path.suffix == '.mp3', 'unsafe audio path')
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix('.mp3.tmp')
    try:
        from gtts import gTTS
        gTTS(entry.get('spokenText',phrase[language]), lang=language, timeout=20).save(str(temporary))
        data = temporary.read_bytes()
        require(len(data) > 100 and (data.startswith(b'ID3') or data[0] == 255), 'invalid MP3 output')
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)
    entry.update(text=phrase[language], file=relative.as_posix(), sha256=hashlib.sha256(data).hexdigest(),
                 provider='gtts', source='Google Translate speech (gTTS-compatible; owner-selected personal noncommercial learning use)')
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--language', required=True)
    parser.add_argument('--id', required=True)
    args = parser.parse_args()
    generate(Path(__file__).resolve().parents[1], args.language, args.id)
