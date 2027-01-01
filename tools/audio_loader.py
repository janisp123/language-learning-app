"""Validate optional pronunciation modules and embed their bytes for offline playback."""
import base64
import hashlib
from pathlib import Path
from content_loader import read_module, require, text

def load_audio(root: Path, course: dict, manifest=None, *, source_for_clip=None):
    if manifest is None:
        manifest = read_module(root/'content', 'audio/manifest.json')
    require(manifest.get('schemaVersion') == 1, 'unsupported audio schema')
    require(manifest.get('contentVersion') == course['contentVersion'], 'stale audio content revision')
    phrases = {p['id']:p for p in course['phrases']}
    directions = manifest.get('directions')
    require(isinstance(directions, list) and directions, 'audio directions required')
    for direction in directions:
        require(isinstance(direction, str) and direction.count('-') == 1, 'invalid audio direction')
        source, target = direction.split('-')
        require(source != target and source in course['languages'] and target in course['languages'] and direction in course['directions'], 'unknown audio direction')
    ui = read_module(root/'content', 'audio/ui.json')
    for language in {direction.split('-')[0] for direction in directions}:
        require(language in ui and all(text(ui[language].get(k)) for k in ['prompt','error']), 'missing audio UI labels')
    require(isinstance(manifest.get('clips'), dict), 'audio clips required')
    require(manifest.get('coverage') in (None, 'all-phrases'), 'unsupported audio coverage policy')
    if manifest.get('coverage') == 'all-phrases':
        for language in {language for direction in directions for language in direction.split('-')}:
            require(isinstance(manifest['clips'].get(language), dict) and set(manifest['clips'][language]) == set(phrases), f'incomplete audio coverage: {language}')
    clips = {}
    for language, entries in manifest['clips'].items():
        require(language in course['languages'] and isinstance(entries, dict), 'unknown audio language')
        clips[language] = {}
        for ident, entry in entries.items():
            require(ident in phrases and isinstance(entry, dict) and entry.get('text') == phrases[ident][language], 'audio translation mismatch')
            require(text(entry.get('file')), 'missing audio path')
            path = (root/entry['file']).resolve()
            require(path.is_relative_to((root/'audio').resolve()) and path.suffix == '.mp3', 'unsafe audio path')
            try:
                data = path.read_bytes()
            except OSError as error:
                raise ValueError('missing audio clip') from error
            require(len(data) > 100 and (data.startswith(b'ID3') or data[0] == 255), 'invalid MP3 clip')
            digest = hashlib.sha256(data).hexdigest()
            require(digest == entry.get('sha256'), 'audio checksum mismatch')
            src = (source_for_clip(data, digest) if source_for_clip is not None
                   else 'data:audio/mpeg;base64,' + base64.b64encode(data).decode('ascii'))
            clips[language][ident] = {'text': entry['text'], 'src': src}
    return {'directions':directions, 'clips':clips, 'ui':ui}


def load_all_course_audio(root:Path, legacy_course:dict, focused_data:dict, *, source_for_clip=None):
    """Combine new-only recordings without changing the protected legacy manifest."""
    import copy
    original=read_module(root/'content','audio/manifest.json')
    require(original.get('contentVersion')==legacy_course['contentVersion'],'stale legacy audio content revision')
    extra=read_module(root/'content/focused','audio.json')
    require(extra.get('schemaVersion')==1 and extra.get('contentVersion')==focused_data['contentVersion'],'stale focused audio revision')
    merged=copy.deepcopy(original)
    require(set(extra.get('clips',{}))==set(legacy_course['languages']),'focused audio languages differ')
    expected={p['id'] for p in focused_data['extensions']}
    for language,entries in extra['clips'].items():
        require(set(entries)==expected,'focused audio coverage differs')
        require(not set(entries)&set(merged['clips'][language]),'focused audio overwrites existing clip')
        merged['clips'][language].update(entries)
    bank=copy.deepcopy(legacy_course)
    bank['phrases']+=focused_data['extensions']
    bank['contentVersion']=focused_data['contentVersion']
    merged['contentVersion']=bank['contentVersion']
    return load_audio(root,bank,merged,source_for_clip=source_for_clip)


def load_active_course_audio(root, course, focused, required, *, source_for_clip=None):
    manifest=read_module(root/'content','basic100/audio.json')
    require(manifest.get('contentVersion')==focused['contentVersion'],'stale Basic audio revision')
    extra=read_module(root/'content','basic100/extra-audio.json');require(extra.get('schemaVersion')==1 and extra.get('contentVersion')==focused['contentVersion'],'stale extra audio revision')
    extra_ids={p['id'] for p in read_module(root/'content','basic100/extras.json')['rows']}
    require(set(required)<=set(manifest['clips']) and set(extra['clips'])==set(required) and all(set(manifest['clips'][l])==ids-extra_ids and set(extra['clips'][l])==extra_ids for l,ids in required.items()),'Basic/extra audio coverage differs')
    require(all(e.get('provider')=='gtts' for clips in extra['clips'].values() for e in clips.values()),'extra pronunciation must use the active Google source')
    manifest={**manifest,'clips':{l:{**manifest['clips'][l],**extra['clips'][l]} for l in required}}
    # A full-word clip may use a curated phonetic reading while preserving the canonical
    # translation binding. A separate kana clip must never silently become a full word.
    ja_readings=read_module(root/'content','basic100/writing-ja-readings.json')['entries']
    ja_readings={**ja_readings,**{p['id']:{'text':p['ja'],'groups':p['jaGroups']} for p in read_module(root/'content','basic100/extras.json')['rows']}}
    ja_context=read_module(root/'content','basic100/writing-ja-audio.json')['clips']
    for language,entries in manifest['clips'].items():
        for ident,entry in entries.items():
            spoken=entry.get('spokenText')
            if spoken is None:continue
            require(language=='ja' and ident in ja_readings,'explicit reading must be canonical Japanese')
            reading=''.join(g[1] for g in ja_readings[ident]['groups'])
            require(spoken==reading and spoken!=entry['text'],'full-word reading differs from curated kana')
            if str(entry['file']).startswith('audio/writing/'):
                reused=ja_context.get(spoken,{})
                require(reused.get('text')==spoken and reused.get('file')==entry['file'] and reused.get('sha256')==entry['sha256'],'reused whole-word reading mismatch')
            else:
                require(entry.get('provider')=='gtts' and str(entry['file']).startswith('audio/basic100/'),'explicit word reading must use active Google recording')
    bank={**course,'contentVersion':focused['contentVersion']}
    result=load_audio(root,bank,{**manifest,'directions':course['directions']},source_for_clip=source_for_clip)
    result['ui']={l:result['ui'][l] for l in dict.fromkeys(d.split('-')[0] for d in course['directions'])}
    return result
