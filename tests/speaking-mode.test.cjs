const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../web/speaking-core.js');
const q=(target='ru',id='vocab-0006',text='да',source=target==='en'?'ru':'en',meaning=target==='en'?'да':'yes')=>({target,correctId:id,conceptId:id,source,text:meaning,promptId:id,revision:0,options:[{id,text}]});
test('explicit canonical alternatives and strict numeral grading',()=>{
 assert.deepEqual(S.expected(q('ja','vocab-0491','わたし'),{targets:{ja:{entries:{'vocab-0491':{text:'わたし',originalText:'私'}}}}}),['わたし','私']);
 for(const [target,word] of [['en','one'],['ru','один'],['ja','いち']]){
  const opts=S.expected(q(target,'vocab-0021',word),{});
  assert(opts.includes('1'));for(const bad of ['-1','−1','+1','1.0','1,0','1 0','01'])assert.equal(S.evaluate([{transcript:bad,confidence:.99}],opts,target,75).pass,false);
  for(const good of [word,'１','1.','1。'])assert.equal(S.evaluate([{transcript:good,confidence:.75}],opts,target,75).pass,true);
 }
 assert.equal(S.evaluate([{transcript:'1.0',confidence:.99}],['10'],'ja',75).pass,false);
 assert.equal(S.evaluate([{transcript:'-一',confidence:.99}],['一','1'],'ja',75).pass,false);
 assert.equal(S.evaluate([{transcript:'да',confidence:undefined}],['да'],'ru',75).pass,false);
 assert.equal(S.evaluate([{transcript:'да',confidence:.7499}],['да'],'ru',75).pass,false);
 assert.equal(S.evaluate([{transcript:'нет',confidence:.99},{transcript:'да',confidence:.99}],['да'],'ru',75).pass,false);
});
function fixture(){
 let recognizer,starts=0;const audio=[],events=[],completed=[],pending=[],timers=new Map;let id=0;
 class Fake{static async available(){return 'available'}constructor(){this.processLocally=false;recognizer=this}start(){starts++;this.onstart?.()}stop(){}abort(){this.onend?.()}send(transcript,confidence){this.onresult?.({resultIndex:0,results:[{isFinal:true,length:1,0:{transcript,confidence}}]})}end(){this.onend?.()}}
 const session=S.createSession({Recognition:Fake,playMeaning:question=>{audio.push([question.source,question.conceptId,question.text]);return new Promise(r=>pending.push(r))},stopAudio:()=>{},onEvent:e=>events.push(e),onComplete:x=>completed.push(x),setTimer:f=>{timers.set(++id,f);return id},clearTimer:i=>timers.delete(i)});
 return{session,audio,events,completed,pending,get recognizer(){return recognizer},get starts(){return starts},timers};
}
const flush=async()=>{for(let i=0;i<5;i++)await Promise.resolve()};
test('recognition must end before native/source clip then actual clip end before advance',async()=>{
 const f=fixture(),question=q();f.session.show(question,['да']);await f.session.start({locale:'ru-RU',mode:'local',threshold:75});
 f.recognizer.send('да',.99);assert.equal(f.audio.length,0);assert.equal(f.completed.length,0);
 f.recognizer.end();assert.deepEqual(f.audio,[['en','vocab-0006','yes']]);assert.equal(f.completed.length,0);assert.equal(f.events.at(-1).kind,'meaning');
 f.pending[0](true);await flush();assert.deepEqual(f.completed,[question]);assert.equal(f.timers.size,0);
});
test('wrong/low/missing score, denied, no consent or unavailable never advance',async()=>{
 const f=fixture();f.session.show(q(),['да']);await f.session.start({locale:'ru-RU',mode:'remote',consent:false,threshold:75});assert.equal(f.starts,0);assert.equal(f.events.at(-1).code,'consent');
 for(const [word,score] of [['нет',.99],['да',.74],['да',undefined]]){await f.session.start({locale:'ru-RU',mode:'local',threshold:75});f.recognizer.send(word,score);f.recognizer.end();assert.equal(f.events.at(-1).kind,'retry');assert.equal(f.audio.length,0)}
 await f.session.start({locale:'ru-RU',mode:'local',threshold:75});f.recognizer.onerror({error:'not-allowed'});assert.equal(f.events.at(-1).code,'not-allowed');assert.equal(f.completed.length,0);
});
test('unavailable meaning needs explicit Continue, no duplicate; old callbacks are cancelled',async()=>{
 const f=fixture();f.session.show(q(),['да']);await f.session.start({locale:'ru-RU',mode:'local',threshold:75});f.recognizer.send('да',.9);f.recognizer.end();f.pending[0](false);await flush();assert.equal(f.events.at(-1).kind,'audio-failed');assert.equal(f.completed.length,0);
 assert(f.session.continue());assert.equal(f.completed.length,1);assert.equal(f.session.continue(),false);
 f.session.show(q(),['да']);await f.session.start({locale:'ru-RU',mode:'local',threshold:75});const old=f.recognizer;old.send('да',.99);old.end();f.session.hide();f.pending[1](true);await flush();assert.equal(f.completed.length,1);assert.equal(f.session.continue(),false);
 f.session.show(q('en','vocab-0006','yes'),['yes']);old.send('да',.99);old.end();assert.equal(f.completed.length,1);
});
test('recognition timeout cancels, local capability failure never falls back to service',async()=>{
 let started=0,events=[];class Unavailable{static async available(){return 'unavailable'}constructor(){started++}}
 let session=S.createSession({Recognition:Unavailable,onEvent:e=>events.push(e)});session.show(q(),['да']);await session.start({locale:'ru-RU',mode:'local',threshold:75});assert.equal(started,0);assert.equal(events.at(-1).code,'local-unavailable');
 const f=fixture();f.session.show(q(),['да']);await f.session.start({locale:'ru-RU',mode:'local',threshold:75});[...f.timers.values()][0]();assert.equal(f.events.at(-1).code,'timeout');assert.equal(f.audio.length,0);
});