"""One-off free Google Translate authoring for exact missing daily audio.

Normal builds are offline. Existing recordings are never overwritten. Only
public curriculum strings go to Google; no learner data, keys or paid API.
"""
import argparse
import concurrent.futures
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.parse import urlencode
from content_loader import require, unique_object
from daily_sentences import project_daily,required_audio,existing_audio


def produce(root):
    original={'en-ru':{'units':json.loads((root/'content/sentences/en-ru.json').read_text(encoding='utf-8'),object_pairs_hook=unique_object)}}
    packs=project_daily(root,original);required=required_audio(packs);old=existing_audio(root)
    manifest={'schemaVersion':1,'attribution':'Google Translate speech (gTTS-compatible; owner-selected personal noncommercial learning use). Exact archived recordings reused.','languages':{}}
    pending=[]
    for language,sets in required.items():
        entries=manifest['languages'][language]={}
        for value in sorted(set().union(*sets.values())):
            if (prior:=old[language].get(value)):
                entries[value]={**{k:prior[k] for k in ('file','sha256')},'text':value,'provider':'gtts','reused':True}
            else:pending.append((language,value,entries))
    print(f'{len(pending)} exact missing recordings',flush=True)
    dirs={l:(root/'audio'/'sentences'/'daily'/l) for l in ('en','ja','ru')}
    for directory in dirs.values():directory.mkdir(parents=True,exist_ok=True)
    dirs={l:p.resolve() for l,p in dirs.items()}
    base=(root/'audio'/'sentences').resolve()
    require(all(p.is_relative_to(base) for p in dirs.values()),'unsafe daily audio directories')
    def record(task):
        language,value,entries=task
        ident=hashlib.sha256(value.encode()).hexdigest()[:16];relative=Path('audio')/'sentences'/'daily'/language/(ident+'.mp3');file=dirs[language]/(ident+'.mp3')
        require(file.is_relative_to(base) and file.name==ident+'.mp3' and not file.is_symlink(),'unsafe daily audio output')
        # A previous interrupted authoring run may have completed this exact content-addressed asset.
        if not file.exists():
            temp=file.with_suffix('.mp3.tmp')
            try:
                url='https://translate.google.com/translate_tts?'+urlencode({'ie':'UTF-8','client':'tw-ob','tl':language,'q':value})
                subprocess.run(['curl','-fsS','--max-time','20','-A','Mozilla/5.0',url,'-o',str(temp)],check=True,capture_output=True)
                data=temp.read_bytes();require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255),'Google response not MP3');temp.replace(file)
            finally:temp.unlink(missing_ok=True)
        data=file.read_bytes();require(len(data)>100 and (data.startswith(b'ID3') or data[0]==255),'invalid recording')
        entries[value]={'text':value,'file':relative.as_posix(),'sha256':hashlib.sha256(data).hexdigest(),'provider':'gtts','reused':False}
    # Small batches; never queue unlimited retries or requests.
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        for i in range(0,len(pending),3):
            list(pool.map(record,pending[i:i+3]));
            if i%15==0 or i+3>=len(pending):print(f'{min(i+3,len(pending))}/{len(pending)}',flush=True)
    p=root/'content/sentences/daily-audio.json';p.write_text(json.dumps(manifest,ensure_ascii=False,indent=2,sort_keys=True)+'\n',encoding='utf-8')
    print('Exact daily audio manifest complete',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.parse_args();produce(Path(__file__).resolve().parents[1])
