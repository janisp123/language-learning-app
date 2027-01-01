(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;else root.LanguageSpeakingCore=v})(globalThis,function(){
'use strict';
function normalize(value,language){
 if(typeof value!=='string')return '';
 let s=value.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[‐‑–—]/g,'-');
 if(language==='ja'){
  s=s.replace(/[\u30a1-\u30f6]/g,k=>String.fromCharCode(k.charCodeAt(0)-0x60));
  return s.replace(/[\p{P}\p{Z}\s]/gu,'');
 }
 return s.replace(/[.!?,;:…¿¡()[\]{}“”"]/g,' ').replace(/-/g,' ').replace(/\s+/gu,' ').trim();
}
// Numeric curriculum entries have an explicit digit alias. Do not let generic
// punctuation normalization turn a signed or decimal expression into an integer.
function normalizeNumeric(value,language){
 if(typeof value!=='string')return '';
 const s=value.normalize('NFKC').trim().replace(/[.!?,…。！？、，]+$/u,'').trim();
 if(/^[0-9]+$/.test(s))return s;
 if(/[\p{Nd}\p{P}\p{S}]/u.test(s))return '';
 return normalize(s,language);
}
function evaluate(alternatives,expected,language,threshold){
 const top=alternatives?.[0], text=typeof top?.transcript==='string'?top.transcript:'';
 const numeric=expected.some(x=>typeof x==='string'&&/^[0-9]+$/.test(x.normalize('NFKC')));
 const norm=numeric?normalizeNumeric:normalize;
 const candidate=norm(text,language), accepted=expected.map(x=>norm(x,language)).filter(Boolean);
 const confidence=top?.confidence;
 const score=typeof confidence==='number'&&Number.isFinite(confidence)&&confidence>=0&&confidence<=1?confidence*100:null;
 const matches=Boolean(candidate)&&accepted.includes(candidate);
 return {text,score,matches,pass:matches&&score!==null&&Number.isFinite(threshold)&&score>=threshold};
}
function createController({Recognition,onEvent,setTimer=setTimeout,clearTimer=clearTimeout,timeout=14000}){
 let generation=0,recognizer=null,timer=null;
 function cleanup(){if(timer!==null){clearTimer(timer);timer=null}const old=recognizer;recognizer=null;try{old?.abort()}catch{}}
 function cancel(){generation++;cleanup()}
 async function start({locale,mode,consent}){
  cancel();const token=generation;let finished=false,finalResult=null;
  function end(e){if(token!==generation||finished)return;finished=true;generation++;cleanup();onEvent(e)}
  if(!Recognition){end({kind:'error',code:'unsupported'});return false}
  if(mode==='remote'&&!consent){end({kind:'error',code:'consent'});return false}
  if(!['local','remote'].includes(mode)){end({kind:'error',code:'mode'});return false}
  if(mode==='local'){
   if(typeof Recognition.available!=='function'){end({kind:'error',code:'local-unavailable'});return false}
   onEvent({kind:'checking'});
   let available;
   try{available=await Recognition.available({langs:[locale],processLocally:true})}catch{available='unavailable'}
   if(token!==generation)return false;
   if(available!=='available'){end({kind:'error',code:available==='downloadable'||available==='downloading'?'pack-needed':'local-unavailable'});return false}
  }
  try{
   recognizer=new Recognition();
   if(mode==='local'&&!('processLocally' in recognizer)){end({kind:'error',code:'local-unavailable'});return false}
   if('processLocally' in recognizer)recognizer.processLocally=mode==='local';
   recognizer.lang=locale;recognizer.continuous=false;recognizer.interimResults=false;recognizer.maxAlternatives=1;
   recognizer.onresult=e=>{
    const result=e.results[e.resultIndex??0];
    if(!result||!result.isFinal)return;
    const alternatives=Array.from(result,x=>({transcript:x.transcript,confidence:x.confidence}));
    if(token!==generation||finished||finalResult)return;
    finalResult={kind:'result',alternatives};
    // Only the recognizer end event proves microphone input is finished.
    try{if(typeof recognizer.stop==='function')recognizer.stop();else recognizer.abort()}catch{}
   };
   recognizer.onerror=e=>end({kind:'error',code:e.error||'recognition-error'});
   recognizer.onend=()=>end(finalResult||{kind:'error',code:'no-speech'});
   recognizer.onstart=()=>{if(token===generation&&!finished)onEvent({kind:'listening'})};
   timer=setTimer(()=>end({kind:'error',code:'timeout'}),timeout);
   onEvent({kind:'starting'});recognizer.start();return true;
  }catch(e){end({kind:'error',code:e?.name==='NotAllowedError'?'not-allowed':'recognition-error'});return false}
 }
 return {start,cancel};
}
function expected(shown,writing){
 const word=shown?.options?.find(o=>o.id===shown.correctId)?.text;
 if(typeof word!=='string')return [];
 const forms=[word],target=shown.target,id=shown.correctId;
 if(target==='ja'){
  const entry=writing?.targets?.ja?.entries?.[id];
  if(entry?.text===word&&typeof entry.originalText==='string'&&!forms.includes(entry.originalText))forms.push(entry.originalText);
 }
 if(target==='ru'&&word.toLowerCase().includes('ё'))forms.push(word.toLowerCase().replace(/ё/g,'е'));
 if(target==='en'&&id==='basic100-family-brother')forms.push('brother','brother older');
 const numeric=/^vocab-00(2[1-9]|30)$/.exec(id);
 if(numeric)forms.push(String(Number(numeric[1])-20));
 return [...new Set(forms)];
}
function createSession({Recognition,playMeaning=()=>Promise.resolve(false),stopAudio=()=>{},onEvent=()=>{},onComplete=()=>{},setTimer,clearTimer}){
 let generation=0,question=null,forms=[],threshold=75,phase='idle';
 const recognizer=createController({Recognition,setTimer,clearTimer,onEvent:async e=>{
  if(!question||phase!=='recording')return;
  if(e.kind==='error'){phase='ready';onEvent(e);return}
  if(e.kind!=='result'){onEvent(e);return}
  const grade=evaluate(e.alternatives,forms,question.target,threshold);
  if(!grade.pass){phase='ready';onEvent({kind:'retry',grade});return}
  const pinned=question,ticket=generation;
  phase='meaning';onEvent({kind:'meaning',grade,text:pinned.text,source:pinned.source});
  let played=false;
  try{played=await playMeaning(pinned)}catch{}
  if(ticket!==generation||question!==pinned||phase!=='meaning')return;
  if(played===true){phase='done';onComplete(pinned)}
  else{phase='continue';onEvent({kind:'audio-failed',text:pinned.text,source:pinned.source})}
 }});
 function hide(){generation++;question=null;forms=[];phase='idle';recognizer.cancel();stopAudio()}
 function show(next,allowed){hide();question=next;forms=allowed;phase='ready';}
 function start(options){if(phase!=='ready'||!question||!forms.length)return Promise.resolve(false);phase='recording';threshold=options.threshold;stopAudio();return recognizer.start(options)}
 function cancel(){if(phase!=='recording')return false;recognizer.cancel();phase='ready';onEvent({kind:'stopped'});return true;}
 function next(){if(phase!=='continue'||!question)return false;phase='done';onComplete(question);return true;}
 return {show,hide,start,cancel,continue:next};
}
return {normalize,evaluate,expected,createController,createSession};
});