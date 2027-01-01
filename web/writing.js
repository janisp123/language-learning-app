(function(root){
'use strict';
function create(document,data,{playWord,playReading,stopAudio,onComplete}){
 const copy=(en,ru)=>shown?.source==='ru'?ru:en;
 const $=id=>document.getElementById(id),canvas=$('writing-ink'),NS='http://www.w3.org/2000/svg',D=109,SAMPLES=64,LAST=SAMPLES-1;
 let course,word,shown,key='',positions=[],groups=[],records=[],charIndex=0,expected=[],preview=null,drawing=null,visible=true,active=false,locked=false,generation=0,advanceTimer=null,speechUtterance=null,speechCancel=null;
 const current=()=>records[charIndex],distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),corridor=g=>Math.min(.13,.074+g.length*.09);
 function nearest(points,p,lo,hi){let best=lo,gap=Infinity;for(let i=lo;i<=hi;i++){const d=distance(points[i],p);if(d<gap){gap=d;best=i}}return{index:best,gap}}
 function message(value,kind=''){const e=$('writing-status');e.textContent=value;e.className='writing-hint'+(kind?' '+kind:'')}
 function point(e){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))}}
 function cancelDrawing(){const p=drawing;drawing=null;preview=null;if(p!==null&&canvas.hasPointerCapture(p))canvas.releasePointerCapture(p)}
 function cancelPlayback(){if(speechCancel){const cancel=speechCancel;speechCancel=null;cancel()}if(speechUtterance){speechUtterance=null;root.speechSynthesis?.cancel()}stopAudio();}
 function cancelPending(){generation++;if(advanceTimer!==null){clearTimeout(advanceTimer);advanceTimer=null}cancelPlayback();cancelDrawing();locked=false;$('writing-audio').disabled=false;}
 function paint(){
  if(!active||!current())return;const record=current(),step=preview?preview.progress:record.progress;
  $('writing-guides').querySelectorAll('path.guide').forEach((p,i)=>p.setAttribute('class','guide'+(i<record.strokes?' done':i===record.strokes?' current':'')));
  $('writing-guides').querySelectorAll('path.fill').forEach((p,i)=>{const f=i<record.strokes?1:i===record.strokes?step/LAST:0,n=expected[i]?.svgLength||0;p.style.strokeDasharray=n+' '+n;p.style.strokeDashoffset=String(n*(1-f));p.style.opacity=f>0?'1':'0';p.dataset.fill=String(f)});
  const dot=$('writing-guides').querySelector('circle');if(dot){const p=expected[record.strokes]?.points[step];dot.setAttribute('visibility',p?'visible':'hidden');if(p){dot.setAttribute('cx',p.x*D);dot.setAttribute('cy',p.y*D)}}
  $('writing-character').textContent=(shown.target!=='ja'?copy('Letter ','Буква '):copy('Character ','Символ '))+(charIndex+1)+' / '+records.length+copy(' · Stroke ',' · Штрих ')+Math.min(record.strokes+1,expected.length)+' / '+expected.length;
 }
 function makeGuide(glyph){
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+D+' '+D);svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  if(shown.target!=='ja'){for(const [y,kind] of [[18,'cap'],[39,'height'],[76,'baseline'],[101,'descender']]){const line=document.createElementNS(NS,'line');line.setAttribute('x1','6');line.setAttribute('x2','103');line.setAttribute('y1',String(y));line.setAttribute('y2',String(y));line.setAttribute('class','cursive-rule '+kind);line.setAttribute('aria-hidden','true');svg.append(line)}}
  for(const d of course.glyphs[glyph]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class','guide');svg.append(p)}
  for(const d of course.glyphs[glyph]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('class','fill');p.style.opacity='0';svg.append(p)}
  const dot=document.createElementNS(NS,'circle');dot.setAttribute('r','2.3');dot.setAttribute('class','start-dot');svg.append(dot);$('writing-guides').replaceChildren(svg);
  expected=[...svg.querySelectorAll('path.guide')].map(path=>{const n=path.getTotalLength();return{length:n/D,svgLength:n,points:Array.from({length:SAMPLES},(_,i)=>{const p=path.getPointAtLength(n*i/LAST);return{x:p.x/D,y:p.y/D}})}});
 }
 function guide(){$('writing-guides').classList.toggle('hide',!visible);$('writing-guide').textContent=visible?copy('Hide guide','Скрыть образец'):copy('Show guide','Показать образец');$('writing-guide').setAttribute('aria-pressed',String(visible))}
 function renderWord(){
  const target=$('writing-whole');target.lang=shown.target;target.replaceChildren();let j=0;
  for(const glyph of [...word.text]){const e=document.createElement('span');e.textContent=glyph;if(Object.hasOwn(course.glyphs,glyph)){if(j===charIndex){e.className='active';e.setAttribute('aria-current','step')}else if(records[j].done)e.className='traced';j++}target.append(e)}
 }
 function controls(){
  $('writing-prev').disabled=charIndex===0;
  $('writing-next').disabled=charIndex===records.length-1&&!records.every(r=>r.done);
  $('writing-next').textContent=records.every(r=>r.done)?copy('Finish word ›','Завершить слово ›'):charIndex<records.length-1?copy('Next symbol ›','Следующий символ ›'):copy('Trace all symbols','Обведите все символы');
 }
 function renderSymbol(){renderWord();makeGuide(positions[charIndex].glyph);guide();paint();controls();message('');}
 function go(index){if(!active||index<0||index>=records.length)return;cancelPending();charIndex=index;renderSymbol();}
 function reset(){cancelPending();active=false;key='';shown=null;word=null;positions=[];groups=[];records=[];expected=[];$('writing-guides').replaceChildren();$('writing-whole').replaceChildren();}
 function hide(){cancelPending();active=false;}
 function show(question,state){
  const pack=data.targets?.[data.courses?.[question.direction]],entry=(question.alphabet?pack?.alphabetEntries:pack?.entries)?.[question.correctId],answer=question.options.find(o=>o.id===question.correctId);
  if(!pack||!entry||!answer||entry.text!==answer.text)return false;
  const nextKey=question.direction+':'+question.promptId+':'+question.revision;
  cancelPending();active=true;shown=question;course=pack;word=entry;
  $('writing-panel').setAttribute('aria-label',copy('Handwriting practice','Практика письма'));$('writing-ink').setAttribute('aria-label',copy('Stroke tracing pad','Поле для письма'));
  $('writing-clear').textContent=copy('Clear','Очистить');$('writing-flag').textContent=copy('Flag','Сообщить');$('writing-prev').textContent=copy('‹ Previous','‹ Назад');
  if(key!==nextKey){
   key=nextKey;charIndex=0;positions=[];groups=[];records=[];visible=true;
   for(const [text,reading] of entry.groups){const group={reading,indices:[]};for(const glyph of [...text]){group.indices.push(positions.length);positions.push({glyph,group:groups.length});records.push({strokes:0,progress:0,done:false})}groups.push(group)}
  }else if(records[charIndex]?.done&&!records.every(r=>r.done)){
   const remaining=records.findIndex((r,i)=>i>charIndex&&!r.done);charIndex=remaining<0?records.findIndex(r=>!r.done):remaining;
  }
  $('writing-step').textContent=question.alphabet?copy('Alphabet · ','Алфавит · ')+(state.promptIndex+1)+' / '+state.alphabetCount:copy('Lesson ','Урок ')+(state.lessonIndex+1)+copy(' · Word ',' · Слово ')+(state.promptIndex+1)+' / '+(state.lessonPromptCount||10);
  $('writing-progress').textContent=question.alphabet?copy('Writing practice','Практика письма'):state.consecutive+' / '+(state.lessonPromptCount||10)+copy(' correct',' верно');
  $('writing-meaning').textContent=question.text;$('writing-audio').textContent=question.alphabet?copy('♪ Letter','♪ Буква'):copy('♪ Word','♪ Слово');
  const spoken=entry.groups.map(g=>g[1]).join('');
  $('writing-reading').textContent=question.target==='ja'?(spoken===entry.text?'':'Pronunciation: '+spoken):copy('Cursive practice · letter names','Пропись · названия букв');
  $('writing-reading').lang=question.target==='ja'?'ja':question.source;
  const attr=$('writing-stroke-credit');attr.replaceChildren();
  const a=course.attribution;attr.append(document.createTextNode(shown.target==='ja'?'Stroke paths adapted from ':'Stroke paths: '));
  if(/^https:\/\//.test(a.source)){const link=document.createElement('a');link.textContent=a.title;link.href=a.source;link.target='_blank';link.rel='noopener noreferrer';attr.append(link)}else attr.append(document.createTextNode(a.title));
  attr.append(document.createTextNode(' · '+(a.copyright||a.author)+' · '));
  if(a.licenseUrl){const license=document.createElement('a');license.textContent=a.license;license.href=a.licenseUrl;license.target='_blank';license.rel='noopener noreferrer';attr.append(license)}else attr.append(document.createTextNode(a.license));
  $('writing-audio-credit').textContent=course.audioCredit||'Reading audio uses an available local voice; the existing full-word recording works offline.';
  renderSymbol();return true;
 }
 function movePoint(p){
  const t=preview,g=expected[current().strokes],from=t.last,span=distance(from,p);if(!span)return;
  // Same approved forgiving ordered path matching; subdivide touch events to prevent shortcuts.
  const n=Math.min(100,Math.max(1,Math.ceil(span/.013)));let prior=from;
  for(let j=1;j<=n;j++){
   const q={x:from.x+(p.x-from.x)*j/n,y:from.y+(p.y-from.y)*j/n},dx=q.x-prior.x,dy=q.y-prior.y,step=Math.hypot(dx,dy);prior=q;t.motion+=step;
   const near=nearest(g.points,q,Math.max(0,t.progress-9),Math.min(LAST,t.progress+13));
   if(near.gap>corridor(g)){t.outside+=step;continue}
   const a=g.points[Math.max(0,t.progress-1)],b=g.points[Math.min(LAST,t.progress+6)],norm=distance(a,b),along=norm?(dx*(b.x-a.x)+dy*(b.y-a.y))/norm:0;
   if(along<-.002){t.backward+=-along;continue}if(along>0)t.forward+=along;
   if(near.index>t.progress&&along>0){const cap=t.start+Math.floor(t.forward/g.length*LAST*1.7)+2;t.progress=Math.min(near.index,cap,LAST)}
  }t.last=p;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active||locked||drawing!==null||e.button!==0||!expected[current().strokes])return;
  cancelPlayback();const record=current(),g=expected[record.strokes],p=point(e),near=nearest(g.points,p,Math.max(0,record.progress-7),Math.min(LAST,record.progress+5));
  if(near.gap>corridor(g)){message(copy('Start near the blue dot.','Начните рядом с синей точкой.'),'retry');return}
  drawing=e.pointerId;canvas.setPointerCapture(e.pointerId);preview={start:record.progress,progress:record.progress,last:p,motion:0,forward:0,backward:0,outside:0};message('');
 });
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==drawing)return;const events=e.getCoalescedEvents?.()||[];for(const p of events.length?events:[e])movePoint(point(p));paint()});
 function finishStroke(e,readFinalPoint){
  if(e.pointerId!==drawing)return;if(readFinalPoint)movePoint(point(e));
  const t=preview,record=current(),g=expected[record.strokes];cancelDrawing();
  const remaining=g.length*(1-t.start/LAST),minMotion=Math.max(.004,Math.min(.016,remaining*.3)),minForward=Math.max(.003,Math.min(.008,remaining*.2));
  const good=t.motion>=minMotion&&t.forward>=minForward&&t.progress>t.start&&t.outside<=t.motion*.45&&t.backward<=Math.max(.025,t.forward*.8);
  if(!good){paint();message(copy('Keep tracing from the blue dot.','Продолжайте от синей точки.'),'retry');return}
  const complete=t.progress===LAST||(t.progress/LAST>=.90&&distance(t.last,g.points[LAST])<=corridor(g)*1.4);
  if(!complete){record.progress=Math.min(t.progress,LAST-1);paint();message(copy('Good! Continue from the blue dot.','Хорошо! Продолжайте от синей точки.'),'good');return}
  record.strokes++;record.progress=0;paint();
  if(record.strokes<expected.length){message(copy('Good! Next stroke.','Хорошо! Следующий штрих.'),'good');return}
  record.done=true;locked=true;$('writing-audio').disabled=true;renderWord();controls();void completeSymbol(generation);
 }
 canvas.addEventListener('pointerup',e=>finishStroke(e,true));
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>finishStroke(e,false));
 function localVoice(language){try{return root.speechSynthesis?.getVoices().find(v=>v.localService===true&&new RegExp('^'+language+'(?:[-_]|$)','i').test(v.lang))||null}catch{return null}}
 async function speakReading(reading){
  const existing=await playReading(shown.target,reading);if(existing!==false)return existing;
  if(!active)return null;const voice=localVoice(shown.target);
  if(!voice||!root.SpeechSynthesisUtterance)return false;
  return new Promise(resolve=>{
   let done=false,timer;const utterance=new SpeechSynthesisUtterance(reading);speechUtterance=utterance;utterance.lang=voice.lang;utterance.voice=voice;utterance.rate=.9;
   const finish=result=>{if(done)return;done=true;clearTimeout(timer);if(speechCancel===cancel)speechCancel=null;utterance.onend=utterance.onerror=null;if(speechUtterance===utterance)speechUtterance=null;if(result!==true)root.speechSynthesis.cancel();resolve(result)};
   const cancel=()=>finish(null);speechCancel=cancel;utterance.onend=()=>finish(true);utterance.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),5000);try{root.speechSynthesis.speak(utterance)}catch{finish(false)}
  });
 }
 function still(token){return active&&locked&&token===generation}
 async function finishWord(token){
  message(copy('✓ Word complete · Listen to ','✓ Слово готово · Прослушайте ')+word.text,'good');
  const played=shown.alphabet?true:await playWord(shown).catch(()=>false);if(!still(token))return;
  message(played===true?copy('✓ Word complete!','✓ Слово готово!'):copy('✓ Word complete · Word audio unavailable','✓ Слово готово · Аудио недоступно'),'good');
  advanceTimer=setTimeout(()=>{if(!still(token))return;advanceTimer=null;locked=false;onComplete(shown)},550);
 }
 async function completeSymbol(token){
  const group=groups[positions[charIndex].group],groupDone=group.indices.every(i=>records[i].done);
  if(groupDone){
   message('✓ '+group.reading+' · '+(shown.target!=='ja'?copy('Letter complete','Буква готова'):copy('Reading complete','Чтение завершено')),'good');
   const spoken=await speakReading(group.reading).catch(()=>false);if(!still(token))return;
   if(spoken===false)message('✓ '+group.reading+copy(' · Reading audio unavailable',' · Аудио недоступно'),'good');
  }else message(copy('✓ Symbol complete · Finish the reading group','✓ Символ готов · Завершите группу'),'good');
  if(records.every(r=>r.done)){await finishWord(token);return;}
  advanceTimer=setTimeout(()=>{if(!still(token))return;advanceTimer=null;const next=records.findIndex((r,i)=>i>charIndex&&!r.done);go(next<0?records.findIndex(r=>!r.done):next)},400);
 }
 $('writing-clear').addEventListener('click',()=>{if(!active)return;cancelPending();records[charIndex]={strokes:0,progress:0,done:false};paint();controls();renderWord();message(copy('Pad cleared. Start again.','Поле очищено. Начните заново.'))});
 $('writing-guide').addEventListener('click',()=>{visible=!visible;guide()});
 $('writing-prev').addEventListener('click',()=>go(charIndex-1));
 $('writing-next').addEventListener('click',()=>{if(!active||locked)return;if(records.every(r=>r.done)){locked=true;$('writing-audio').disabled=true;void finishWord(generation)}else go(charIndex+1)});
 $('writing-audio').addEventListener('click',async()=>{if(!active||locked)return;cancelPlayback();const token=generation;message(copy('Playing pronunciation.','Воспроизводится произношение.'));const result=await playWord(shown).catch(()=>false);if(active&&token===generation&&!locked&&result!==null)message(result===true?'':copy('Audio could not play on this device.','Не удалось воспроизвести аудио на этом устройстве.'))});
 root.speechSynthesis?.getVoices();
 function flagContext(){
  if(!active||!shown||!word||!positions[charIndex])return null;
  const glyph=positions[charIndex].glyph,group=groups[positions[charIndex].group],groupText=group.indices.map(i=>positions[i].glyph).join('');
  return {direction:shown.direction,mode:shown.alphabet?'Alphabet':'Writing',itemId:shown.correctId,promptId:shown.promptId,language:shown.target,word:word.text,originalText:word.originalText,glyph,group:groupText,reading:group.reading,options:[
   {kind:'Wrong letter shape',text:glyph},
   ...(course.clips[group.reading]?[{kind:'Wrong reading pronunciation',text:group.reading,clip:'writing:'+group.reading}]:[]),
   ...(!shown.alphabet?[{kind:'Wrong full-word pronunciation',text:word.text,clip:shown.correctId}]:[])
  ]};
 }
 return {show,hide,reset,flagContext,available:direction=>Boolean(data.courses?.[direction])};
}
root.LanguageWriting=Object.freeze({create});
})(globalThis);
