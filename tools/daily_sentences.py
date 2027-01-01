"""One ordered everyday sentence corpus, projected into the three active directions.

The original EN/RU dialogue is the canonical source. Japanese text is bound to
its exact English prompt, with standard-script audio and hiragana-first display.
The original anime, dialogue clip manifests and archived content stay intact.
"""
import base64
import hashlib
from content_loader import read_module, require, text
from hiragana import STANDARD
from sentence_audio import key


def english_chunks(line):
    words=line.split(' ')
    require(len(words)>=2 and all(words), 'invalid canonical English sentence')
    # Preserve exact text while giving the builder meaningful short pieces.
    size=2 if len(words)>5 else 1
    return '|'.join(' '.join(words[i:i+size]) for i in range(0,len(words),size))


def project_daily(root, original):
    ja=read_module(root/'content','sentences/daily-ja.json')
    reverse=read_module(root/'content','sentences/daily-ru-en.json')
    require(ja['schemaVersion']==reverse['schemaVersion']==1,'invalid daily dialogue schema')
    ru_units=original['en-ru']['units']
    require(len(ja['units'])==len(reverse['units'])==len(ru_units)==10,'one ordered shared dialogue per lesson required')
    packs={'en-ru':{'audience':'basic','units':ru_units},'en-ja':{'audience':'basic','units':[]},'ru-en':{'audience':'basic','units':[]}}
    for unit,j,r in zip(ru_units,ja['units'],reverse['units']):
        require(len(unit['items'])==len(j['items'])==len(r['contexts'])==6,'six shared daily lines required')
        require(text(j['tip']) and not STANDARD.search(j['tip']) and all(text(r.get(k)) for k in ('title','tip','challenge')),'invalid daily language guide')
        japanese={**unit,'tip':j['tip'],'items':[]}
        english={**{k:r[k] for k in ('title','tip','challenge')},'items':[]}
        for i,(line,translation,context) in enumerate(zip(unit['items'],j['items'],r['contexts'])):
            require(len(translation)==3 and translation[0]==line[0] and text(context),'daily sentence meaning or order changed')
            prompt,standard,display=translation
            pieces,shown=standard.split('|'),display.split('|')
            require(len(pieces)==len(shown) and (1 if i not in (2,3) else 2)<=len(pieces)<=6 and all(text(p) for p in pieces+shown) and not STANDARD.search(display),'invalid hiragana dialogue chunks')
            japanese['items'].append([prompt,display,line[2],display.replace('|',''),standard])
            russian=' '.join(line[1].split('|'))
            english['items'].append([russian,english_chunks(prompt),context])
        for p in (japanese,english):
            require(len({x[1] for x in p['items']})==6,'ambiguous daily dialogue lines')
        packs['en-ja']['units'].append(japanese);packs['ru-en']['units'].append(english)
    return packs


def required_audio(packs):
    required={}
    for direction,pack in packs.items():
        language=direction.split('-')[1];sets={'sentence':set(),'dialogue':set()};separator='' if language=='ja' else ' '
        for unit in pack['units']:
            chunks=lambda i:(unit['items'][i][4] if len(unit['items'][i])>4 else unit['items'][i][1]).split('|')
            for i in range(6):sets['dialogue'].add(separator.join(chunks(i)))
            for i,j in ((2,3),(3,2)):
                answer=chunks(i);other=chunks(j);extra=next((x for x in other if key(x) not in {key(a) for a in answer}),None)
                require(extra is not None,'daily sentence builder missing distinct distractor');sets['sentence'].update(answer);sets['sentence'].add(extra)
        required[language]=sets
    return required


def existing_audio(root):
    """Lookup already recorded exact Google texts; prefer old conversation recordings."""
    found={lang:{} for lang in ('en','ru','ja')}
    for path in ('sentences/dialogue-audio.json','sentences/tile-audio.json'):
        for pair,clips in read_module(root/'content',path)['courses'].items():
            language=pair.split('-')[1]
            for value,entry in clips.items():found[language].setdefault(value,entry)
    for path in ('basic100/audio.json','audio/manifest.json','focused/audio.json'):
        for language,clips in read_module(root/'content',path)['clips'].items():
            if language in found:
                for entry in clips.values():
                    if entry.get('provider','gtts')=='gtts':found[language].setdefault(entry['text'],entry)
    return found


def add_daily_audio(root,packs,audio,*,source_for_clip=None):
    manifest=read_module(root/'content','sentences/daily-audio.json');expected=required_audio(packs);old=existing_audio(root)
    require(manifest['schemaVersion']==1 and text(manifest.get('attribution')) and set(manifest['languages'])==set(expected),'invalid daily audio manifest')
    for language,sets in expected.items():
        entries=manifest['languages'][language]
        require(set(entries)==set().union(*sets.values()),'daily audio must cover exact shared lines and builder tiles')
        for value,entry in entries.items():
            require(entry.get('text')==value and entry.get('provider')=='gtts' and type(entry.get('reused')) is bool,'invalid daily recording binding')
            if entry['reused']:
                prior=old[language].get(value)
                require(prior and prior['file']==entry['file'] and prior['sha256']==entry['sha256'],'unknown reused daily recording')
            else:
                ident=hashlib.sha256(value.encode()).hexdigest()[:16]
                require(entry['file']==f'audio/sentences/daily/{language}/{ident}.mp3','invalid new daily recording path')
            file=(root/entry['file']).resolve();require(file.is_relative_to((root/'audio').resolve()) and file.suffix=='.mp3','unsafe daily audio path')
            data=file.read_bytes();digest=hashlib.sha256(data).hexdigest();require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255) and digest==entry['sha256'],'invalid daily MP3 or checksum')
            clip={'text':value,'src':source_for_clip(data,digest) if source_for_clip is not None else 'data:audio/mpeg;base64,'+base64.b64encode(data).decode('ascii')}
            for kind,values in sets.items():
                if value in values:audio['clips'][language][kind+':'+value]=clip
