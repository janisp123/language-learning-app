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
    extra=read_module(root/'content','basic100/extras.json');require(extra.get('schemaVersion')==1,'unsupported extra curriculum schema')
    core_ids={p['id'] for p in rows};new_rows=extra['rows'];new_ids={p['id'] for p in new_rows};require(len(new_rows)==len(new_ids) and not core_ids&new_ids,'extra concept collision')
    for row in new_rows:
        require(all(isinstance(row.get(l),str) and row[l].strip() for l in LANGUAGES),'missing extra translation')
        if row['id'] in archive:require(all(row[l]==archive[row['id']][l] for l in LANGUAGES),'historical extra meaning changed')
        else:require(row['id'].startswith('basic100-extra-'),'new extra concept ID namespace differs')
    order=extra['order'];all_rows=rows+new_rows;ids=core_ids|new_ids
    require(len(order)==len(set(order))==10 and set(order)<=ids and new_ids<=set(order),'extra lesson must contain ten distinct known items')
    for l in LANGUAGES:require(len({p[l].strip().casefold() for p in all_rows})==len(ids),'ambiguous active text')
    related=[set(group) for group in extra.get('related',[])];require(all(group<=set(order) for group in related),'unknown extra semantic family')
    prompts=[]
    for i,ident in enumerate(order):
        forbidden=set().union(*(group for group in related if ident in group))|{ident}
        candidates=[order[(i+j)%len(order)] for j in range(1,len(order)) if order[(i+j)%len(order)] not in forbidden]
        require(len(candidates)>=3,'extra prompt has insufficient distinct choices')
        prompts.append({'id':f'extra-daily-prompt-{i+1:02d}','conceptId':ident,'distractorIds':candidates[:3]})
    extra_block={'id':'extra-daily-phrases','prompts':prompts}
    required={l:ids.copy() for l in LANGUAGES}
    source={**legacy,'languages':list(LANGUAGES),'directions':list(ACTIVE_COURSES),'defaultDirection':next(iter(ACTIVE_COURSES)),'phrases':[{k:p[k] for k in ('id',*LANGUAGES)} for p in all_rows],'lessons':[]}
    pack={**focused,'contentVersion':'basic100-2026-12-31-family','defaultAudience':'basic','courses':{'basic':{'id':'basic','audience':'basic','blocks':blocks},'extras':{'id':'extras','audience':'basic','blocks':[extra_block]}},'extensions':[],'activeDirections':ACTIVE_COURSES}
    return source,pack,required
