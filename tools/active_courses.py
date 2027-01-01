"""One practical Basic 100 projection; canonical archive stays intact."""
from pathlib import Path
from content_loader import require,read_module

ACTIVE_COURSES = {d:'basic' for d in ('en-ru','en-ja','ru-en')}
LANGUAGES=tuple(dict.fromkeys(l for d in ACTIVE_COURSES for l in d.split('-')))
ROOT=Path(__file__).resolve().parents[1]

def project_active(legacy, focused, *, root=ROOT):
    require(focused is not None, 'active focused archive missing')
    data=read_module(root/'content','basic100.json');require(data.get('schemaVersion')==1,'unsupported Basic curriculum schema');rows=data['rows']
    require(len(rows)==100 and len({p['id'] for p in rows})==100,'Basic 100 requires exactly 100 unique concepts')
    archive={p['id']:p for p in legacy['phrases']+focused['extensions']}
    for row in rows:
        require(all(isinstance(row.get(l),str) and row[l].strip() for l in LANGUAGES),'missing Basic translation')
        if row['id'] in archive:require(all(row[l]==archive[row['id']][l] for l in LANGUAGES),'historical concept meaning changed')
        else:require(row['id'].startswith('basic100-'),'new concept ID namespace differs')
    for l in LANGUAGES:require(len({p[l].strip().casefold() for p in rows})==100,'ambiguous Basic text')
    blocks=[]
    for offset in range(0,100,10):
        group=rows[offset:offset+10];blocks.append({'id':f'basic100-{offset//10+1:02d}','prompts':[{'id':f'basic100-prompt-{offset+i+1:03d}','conceptId':row['id'],'distractorIds':[group[(i+j)%10]['id'] for j in (1,3,5)]} for i,row in enumerate(group)]})
    ids={p['id'] for p in rows};required={l:ids.copy() for l in LANGUAGES}
    source={**legacy,'languages':list(LANGUAGES),'directions':list(ACTIVE_COURSES),'defaultDirection':next(iter(ACTIVE_COURSES)),'phrases':[{k:p[k] for k in ('id',*LANGUAGES)} for p in rows],'lessons':[]}
    pack={**focused,'contentVersion':'basic100-2026-12-31-family','defaultAudience':'basic','courses':{'basic':{'id':'basic','audience':'basic','blocks':blocks}},'extensions':[],'activeDirections':ACTIVE_COURSES}
    return source,pack,required
