"""Handwriting mode: validate against only the two active 100-prompt courses."""
import base64
import hashlib
import unicodedata
from content_loader import read_module, require, text

def writable(value):
    return ''.join(c for c in value if unicodedata.category(c)[0] not in ('P','Z'))

def load_course_writing(root, course, focused, direction, audience, paths, *, source_for_clip=None):
    lang=direction.split("-")[1]
    reading_data=read_module(root/'content',paths[0])
    stroke_data=read_module(root/'content',paths[1])
    require(reading_data.get('schemaVersion')==stroke_data.get('schemaVersion')==1 and stroke_data.get('viewBox')==109,'invalid writing data schema')
    bank={p['id']:p for p in course['phrases']+focused['extensions']}
    ids=[q['conceptId'] for b in focused['courses'][audience]['blocks'] for q in b['prompts']]
    entries=reading_data['entries'];glyphs=stroke_data['glyphs']
    require(len(ids)==len(set(ids))==100 and set(entries)==set(ids),'writing must map exactly the existing 100 course prompts')
    needed=set(); readings=set()
    for ident in ids:
        item=entries[ident]
        require(item.get('text')==bank[ident][lang],'writing text differs from canonical word')
        groups=item.get('groups')
        require(isinstance(groups,list) and groups and all(isinstance(g,list) and len(g)==2 and all(text(x) for x in g) for g in groups),'invalid contextual group')
        require(''.join(g[0] for g in groups)==writable(item['text']),'writing group order differs')
        needed.update(writable(item['text'])); readings.update(g[1] for g in groups)
    require(set(glyphs)==needed and all(isinstance(paths,list) and paths and all(text(x) and x.startswith('M') for x in paths) for paths in glyphs.values()),'writing stroke coverage differs')
    attribution=stroke_data.get('attribution',{})
    require(all(text(attribution.get(k)) for k in ('title','author','license','source','modifications')),'missing stroke attribution')
    if lang=='ja':require(attribution.get('license')=='CC BY-SA 3.0','KanjiVG license differs')
    clips={};credit=''
    path=root/'content'/paths[2]
    require(path.exists(),'active writing audio manifest missing')
    if path.exists():
        manifest=read_module(root/'content',paths[2])
        require(manifest.get('schemaVersion')==1 and isinstance(manifest.get('clips'),dict),'invalid writing audio manifest')
        require(set(manifest['clips'])==readings,'contextual audio must cover exact readings')
        credit=manifest.get('attribution')
        require(text(credit),'missing contextual audio attribution')
        for reading,entry in manifest['clips'].items():
            require(entry.get('text')==reading and text(entry.get('file')),'writing audio text differs')
            file=(root/entry['file']).resolve()
            require(file.is_relative_to((root/'audio/writing').resolve()) and file.suffix=='.mp3','unsafe writing audio path')
            data=file.read_bytes();digest=hashlib.sha256(data).hexdigest()
            require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255) and digest==entry.get('sha256'),'invalid writing MP3 or checksum')
            src=source_for_clip(data,digest) if source_for_clip is not None else 'data:audio/mpeg;base64,'+base64.b64encode(data).decode('ascii')
            clips[reading]={'text':reading,'src':src}
    return {'entries':entries,'glyphs':glyphs,'viewBox':109,'clips':clips,'audioCredit':credit,'attribution':attribution}

def load_writing(root, course, focused, *, source_for_clip=None):
    courses={}
    specs={
      'en-ja':('adults',('writing/readings.json','writing/kanjivg-strokes.json','writing/contextual-audio.json')),
      'en-ru':('kids',('writing/russian-readings.json','writing/cyrillic-strokes.json','writing/russian-audio.json')),
    }
    for direction,(audience,paths) in specs.items():
        require((root/'content'/paths[0]).exists(),'active writing course data missing')
        courses[direction]=load_course_writing(root,course,focused,direction,audience,paths,source_for_clip=source_for_clip)
    return {'courses':courses}
