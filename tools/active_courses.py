"""Owner-selected release and maintenance scope; canonical archive stays intact."""
from content_loader import require

ACTIVE_COURSES = {"en-ru": "kids", "en-ja": "adults"}

def project_active(legacy, focused):
    require(focused is not None, 'active focused courses missing')
    used, required, courses = {}, {}, {}
    for direction, audience in ACTIVE_COURSES.items():
        require(direction in legacy['directions'] and audience in focused['courses'], 'active course missing')
        source, target = direction.split('-')
        blocks=[];questions=[]
        for block in focused['courses'][audience]['blocks']:
            prompts=[]
            for q in block['prompts']:
                ident=q.get('conceptId') or q['conceptByDirection'][direction]
                distractors=q['distractorIdsByDirection'][direction]
                questions.append(ident)
                prompts.append({'id':q['id'],'conceptId':ident,'distractorIds':distractors})
                required.setdefault(source,set()).add(ident)
                required.setdefault(target,set()).update([ident,*distractors])
                for key in [ident,*distractors]:used.setdefault(key,set()).update((source,target))
            blocks.append({'id':block['id'],'prompts':prompts})
        require(len(blocks)==10 and all(len(b['prompts'])==10 for b in blocks) and len(questions)==len(set(questions))==100,'active course must contain 100 distinct prompts')
        courses[audience]={'id':audience,'audience':audience,'blocks':blocks}
    def bank(phrases):
        return [{k:p[k] for k in ('id',*sorted(used[p['id']]))} for p in phrases if p['id'] in used]
    # This bank is not a standalone legacy course: the old Full lessons are absent.
    source={**legacy,'languages':sorted(required),'directions':list(ACTIVE_COURSES),'defaultDirection':next(iter(ACTIVE_COURSES)),'phrases':bank(legacy['phrases']),'lessons':[]}
    pack={**focused,'courses':courses,'extensions':bank(focused['extensions']),'activeDirections':ACTIVE_COURSES}
    require({p['id'] for p in source['phrases']+pack['extensions']}==set(used),'missing active concept')
    return source,pack,required
