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
    extra=read_module(root/'content','basic100/extras.json');require(extra.get('schemaVersion')==1,'unsupported extra curriculum schema')
    core_ids={p['id'] for p in rows};new_rows=extra['rows'];new_ids={p['id'] for p in new_rows};require(len(new_rows)==len(new_ids) and not core_ids&new_ids,'extra concept collision')
    for row in new_rows:
        require(all(isinstance(row.get(l),str) and row[l].strip() for l in LANGUAGES),'missing extra translation')
        if row['id'] in archive:require(all(row[l]==archive[row['id']][l] for l in LANGUAGES),'historical extra meaning changed')
        else:require(row['id'].startswith('basic100-extra-'),'new extra concept ID namespace differs')
    order=extra['order'];all_rows=rows+new_rows;ids=core_ids|new_ids
    require(len(order)==len(set(order))==10 and set(order)<=ids and len(new_ids&set(order))==5,'extra lesson must contain ten distinct known items')
    for l in LANGUAGES:require(len({p[l].strip().casefold() for p in all_rows})==len(ids),'ambiguous active text')
    # Keep every original prompt ID bound to its concept. Move urgent survival words and new requests to the start; retain all other order.
    prompts_by_id={row['id']:f'basic100-prompt-{i+1:03d}' for i,row in enumerate(rows)}
    prompts_by_id.update({ident:f'extra-daily-prompt-{i+1:02d}' for i,ident in enumerate(order) if ident in new_ids})
    survival=extra['earlyOrder'];require(len(survival)==len(set(survival))==20 and set(survival)<=ids and new_ids<=set(survival),'survival-first sequence must include all added concepts')
    for i,ident in enumerate(row['id'] for row in new_rows if row['id'] not in prompts_by_id):prompts_by_id[ident]=f'basic100-survival-prompt-{i+1:02d}'
    normal=survival+[row['id'] for row in rows if row['id'] not in survival]
    require(len(normal)==len(ids)==108 and set(normal)==ids,'combined curriculum must retain all 108 concepts')
    related=[set(group) for group in extra.get('related',[])];require(all(group<=ids for group in related),'unknown semantic family')
    blocks=[]
    for offset in range(0,len(normal),10):
        group=normal[offset:offset+10];prompts=[]
        for i,ident in enumerate(group):
            forbidden=set().union(*(family for family in related if ident in family))|{ident}
            preferred=[group[(i+j)%len(group)] for j in (1,3,5) if j<len(group)]
            candidates=list(dict.fromkeys(preferred+[group[(i+j)%len(group)] for j in range(1,len(group))]+normal))
            distractors=[candidate for candidate in candidates if candidate not in forbidden][:3]
            require(len(distractors)==3,'combined prompt has insufficient distinct choices')
            prompts.append({'id':prompts_by_id[ident],'conceptId':ident,'distractorIds':distractors})
        blocks.append({'id':f'basic100-{offset//10+1:02d}','prompts':prompts})
    required={l:ids.copy() for l in LANGUAGES}
    source={**legacy,'languages':list(LANGUAGES),'directions':list(ACTIVE_COURSES),'defaultDirection':next(iter(ACTIVE_COURSES)),'phrases':[{k:p[k] for k in ('id',*LANGUAGES)} for ident in normal for p in all_rows if p['id']==ident],'lessons':[]}
    pack={**focused,'contentVersion':'basic100-2026-12-31-family','defaultAudience':'basic','courses':{'basic':{'id':'basic','audience':'basic','blocks':blocks}},'extensions':[],'activeDirections':ACTIVE_COURSES}
    return source,pack,required
