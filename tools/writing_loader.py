"""One validated, deduplicated writing pack per target language."""
import base64,hashlib,unicodedata
from content_loader import read_module,require,text
from hiragana import project_entry

ALPHABETS={'en':'abcdefghijklmnopqrstuvwxyz','lv':'aābcčdeēfgģhiījkķlļmnņoprsštuūvzž','ru':'абвгдеёжзийклмнопрстуфхцчшщъыьэюя','ja':'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'}
def writable(value):return ''.join(c for c in value if unicodedata.category(c)[0] not in ('P','Z'))

def load_target(root,bank,lang,names,source_for_clip=None):
    read=lambda p:read_module(root/'content',p)
    reading_data=read(f'basic100/writing-{lang}-readings.json');manifest=read(f'basic100/writing-{lang}-audio.json')
    if lang in ('en','lv'):stroke_data=read('writing/basic-latin-strokes.json');glyphs=stroke_data['glyphs'];attribution=stroke_data['attribution']
    else:
        base='kanjivg-strokes' if lang=='ja' else 'cyrillic-strokes';addon='basic-kanjivg-additions' if lang=='ja' else 'basic-cyrillic-additions';stroke_data=read('writing/'+base+'.json');addition=read('writing/'+addon+'.json')
        require(addition['schemaVersion']==1 and addition['viewBox']==109 and not set(stroke_data['glyphs'])&set(addition['glyphs']),'invalid stroke additions')
        glyphs={**stroke_data['glyphs'],**addition['glyphs']};attribution={**stroke_data['attribution'],'modifications':stroke_data['attribution']['modifications']+' '+addition['attribution']['modifications']}
    require(reading_data.get('schemaVersion')==stroke_data.get('schemaVersion')==1 and stroke_data.get('viewBox')==109,'invalid writing data schema')
    entries=reading_data['entries'];require(len(entries)==100 and set(entries)<=set(bank),'writing must preserve exact Basic100')
    extra=read('basic100/extras.json');extra_rows={p['id']:p for p in extra['rows']}
    require(set(bank)-set(entries)==set(extra_rows),'writing coverage differs from extras')
    entries={**entries,**{ident:{'text':row[lang],'groups':row['jaGroups'] if lang=='ja' else [[c,names[lang][c.lower()]] for c in writable(row[lang])]} for ident,row in extra_rows.items()}}
    letters=ALPHABETS[lang];alphabet=[]
    if lang=='ja':alphabet=[(c,'お' if c=='を' else c) for c in letters]
    else:alphabet=[(form,names[lang][c]) for c in letters for form in (c.upper(),c)]
    alphabet_entries={'alphabet:'+ch:{'text':ch,'groups':[[ch,reading]]} for ch,reading in alphabet}
    needed=set();readings=set()
    for ident,item in {**entries,**alphabet_entries}.items():
        if ident in bank:require(item.get('text')==bank[ident][lang],'writing text differs from canonical word')
        groups=item.get('groups');require(isinstance(groups,list) and groups and all(isinstance(g,list) and len(g)==2 and all(text(x) for x in g) for g in groups),'invalid contextual group')
        require(''.join(g[0] for g in groups)==writable(item['text']),'writing group order differs');needed.update(writable(item['text']));readings.update(g[1] for g in groups)
    if lang=='ja':
        entries={ident:project_entry(item) for ident,item in entries.items()}
        needed={c for item in {**entries,**alphabet_entries}.values() for c in writable(item['text'])}
    require(needed<=set(glyphs),'missing writing glyphs: '+''.join(sorted(needed-set(glyphs))))
    glyphs={k:glyphs[k] for k in sorted(needed)};require(all(isinstance(paths,list) and paths and all(text(x) and x.startswith('M') for x in paths) for paths in glyphs.values()),'writing path coverage differs')
    require(all(text(attribution.get(k)) for k in ('title','author','license','source','modifications')),'missing stroke attribution')
    if lang=='ja':require(attribution.get('license')=='CC BY-SA 3.0','KanjiVG license differs')
    require(manifest.get('schemaVersion')==1 and set(manifest['clips'])==readings,'contextual audio must cover exact course and alphabet readings')
    credit=manifest.get('attribution');require(text(credit),'missing contextual audio attribution');clips={}
    for reading,entry in manifest['clips'].items():
        require(entry.get('text')==reading and text(entry.get('file')),'writing audio text differs');file=(root/entry['file']).resolve();require(file.is_relative_to((root/'audio/writing').resolve()) and file.suffix=='.mp3','unsafe writing audio path')
        data=file.read_bytes();digest=hashlib.sha256(data).hexdigest();require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255) and digest==entry.get('sha256'),'invalid writing MP3 or checksum')
        clips[reading]={'text':reading,'src':source_for_clip(data,digest) if source_for_clip is not None else 'data:audio/mpeg;base64,'+base64.b64encode(data).decode('ascii')}
    return {'entries':entries,'alphabetEntries':alphabet_entries,'alphabetOrder':list(alphabet_entries),'glyphs':glyphs,'viewBox':109,'clips':clips,'audioCredit':credit,'attribution':attribution}

def load_writing(root,course,focused,*,source_for_clip=None):
    bank={p['id']:p for p in course['phrases']+focused['extensions']};names=read_module(root/'content','basic100/letter-names.json');directions={d:d.split('-')[1] for d in course['directions']}
    return {'courses':directions,'targets':{lang:load_target(root,bank,lang,names,source_for_clip) for lang in sorted(set(directions.values()))}}
