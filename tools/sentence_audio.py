"""Package exact conversation builder tiles and full recorded dialogue lines."""
import base64
import hashlib
from content_loader import read_module, require, text

def key(value):
    return ''.join(c.lower() for c in value if c.isalnum())

def add_sentence_audio(root, packs, audio, *, source_for_clip=None):
    manifest=read_module(root/'content','sentences/tile-audio.json')
    require(manifest.get('schemaVersion')==1 and text(manifest.get('attribution')) and set(manifest['courses'])==set(packs),'invalid sentence audio manifest')
    originals=[read_module(root/'content',p)['clips'] for p in ('audio/manifest.json','focused/audio.json')]
    writing=read_module(root/'content','writing/contextual-audio.json')['clips']
    for pair,pack in packs.items():
        language=pair.split('-')[1]; clips=manifest['courses'][pair]; required=set()
        for unit in pack['units']:
            for i,j in ((2,3),(3,2)):
                answer=unit['items'][i][1].split('|');other=unit['items'][j][1].split('|')
                extra=next((x for x in other if key(x) not in {key(a) for a in answer}),None)
                required.update(answer);required.update([extra] if extra else [])
                if language=='ja':
                    require(all(t in clips for t in answer) and key(''.join(clips[t]['reading'] for t in answer))==key(unit['items'][i][3]),'sentence context reading differs')
        require(set(clips)==required,'sentence audio must cover exact builder tiles')
        existing=[entry for pack in originals for entry in pack[language].values() if entry.get('provider','gtts')=='gtts']
        if language=='ja':existing+=list(writing.values())
        for tile,entry in clips.items():
            require(entry.get('text')==tile and text(entry.get('reading')) and type(entry.get('reused')) is bool,'invalid tile pronunciation binding')
            if language=='ru':require(entry['reading']==tile,'Russian tile reading differs')
            if entry['reused']:
                require(any(e['text']==tile and e['file']==entry['file'] and e['sha256']==entry['sha256'] for e in existing),'unknown reused tile recording')
            else:
                ident=hashlib.sha256(tile.encode()).hexdigest()[:16]
                require(entry['file']==f'audio/sentences/{language}-{ident}.mp3','invalid new tile recording path')
            file=(root/entry['file']).resolve()
            require(file.is_relative_to((root/'audio').resolve()) and file.suffix=='.mp3','unsafe tile recording path')
            data=file.read_bytes();digest=hashlib.sha256(data).hexdigest()
            require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255) and digest==entry['sha256'],'invalid tile recording MP3 or checksum')
            src=source_for_clip(data,digest) if source_for_clip is not None else 'data:audio/mpeg;base64,'+base64.b64encode(data).decode('ascii')
            audio['clips'][language]['sentence:'+tile]={'text':tile,'src':src}


def add_dialogue_audio(root, packs, audio, *, source_for_clip=None):
    manifest=read_module(root/'content','sentences/dialogue-audio.json')
    require(manifest.get('schemaVersion')==1 and text(manifest.get('attribution')) and set(manifest['courses'])==set(packs),'invalid dialogue audio manifest')
    originals=[read_module(root/'content',p)['clips'] for p in ('basic100/audio.json','audio/manifest.json','focused/audio.json')]
    tiles=read_module(root/'content','sentences/tile-audio.json')['courses']
    for pair,pack in packs.items():
        language=pair.split('-')[1];separator='' if language=='ja' else ' '
        required={separator.join(item[1].split('|')) for unit in pack['units'] for item in unit['items']}
        clips=manifest['courses'][pair]
        require(set(clips)==required,'dialogue audio must cover exact full lines')
        existing=[entry for source in originals for entry in source[language].values() if entry.get('provider','gtts')=='gtts']+list(tiles[pair].values())
        for line,entry in clips.items():
            require(entry.get('text')==line and entry.get('provider')=='gtts' and type(entry.get('reused')) is bool,'invalid dialogue pronunciation binding')
            if entry['reused']:
                require(any(e['text']==line and e['file']==entry['file'] and e['sha256']==entry['sha256'] for e in existing),'unknown reused dialogue recording')
            else:
                ident=hashlib.sha256(line.encode()).hexdigest()[:16]
                require(entry['file']==f'audio/sentences/dialogue/{language}/{ident}.mp3','invalid new dialogue recording path')
            file=(root/entry['file']).resolve()
            require(file.is_relative_to((root/'audio').resolve()) and file.suffix=='.mp3','unsafe dialogue recording path')
            data=file.read_bytes();digest=hashlib.sha256(data).hexdigest()
            require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255) and digest==entry['sha256'],'invalid dialogue recording MP3 or checksum')
            src=source_for_clip(data,digest) if source_for_clip is not None else 'data:audio/mpeg;base64,'+base64.b64encode(data).decode('ascii')
            audio['clips'][language]['dialogue:'+line]={'text':line,'src':src}
