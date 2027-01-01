(function(root){
'use strict';
const labels={
 en:{title:'Speaking practice',instruction:'Read the word in the target language.',start:'Speak now',stop:'Stop microphone',reference:'Hear word',threshold:'Pass threshold',score:'Recognition confidence',explanation:'Correct text and confidence at or above the threshold are required. This is recognisability, not an accent score.',ready:'Tap Speak now. Microphone starts only when you request it.',checking:'Checking on-device language support…',starting:'Waiting for microphone permission / speech…',listening:'Listening… say the word.',stopped:'Microphone stopped.',wrong:'Different word or phrase. Try again.',low:'Correct text, below threshold. Try again.',missing:'Correct text, confidence unavailable. Try again.',passed:'Passed! Listening to the meaning…',audioFailed:'Meaning audio could not play. You can continue manually.',next:'Continue',heard:'Heard',cloud:'Allow browser speech processing',disclosure:'On-device recognition is unavailable. The browser may send your voice to its speech service. Only consent if you agree. No recording or transcript is saved by this app. Do not speak personal information.',unsupported:'Speech recognition is not available in this browser. Downloaded files may also restrict microphone access.',local:'On-device only unless you explicitly permit browser speech processing. Downloaded files may restrict microphone access.',pack:'On-device language pack unavailable or not installed. You can retry after installing it in your browser.',denied:'Microphone permission denied. Check browser permissions, then try again.',timeout:'Speech timed out. Try again.',noSpeech:'No speech recognised. Try again.',network:'Browser speech service could not connect.',generic:'Speech service failed or is unavailable. Try again.',refFailed:'Reference audio unavailable.'},
 ru:{title:'Разговорная практика',instruction:'Произнесите слово на изучаемом языке.',start:'Говорить',stop:'Остановить',reference:'Прослушать слово',threshold:'Порог успеха',score:'Уверенность распознавания',explanation:'Нужны правильный текст и уверенность не ниже порога. Это оценка распознавания, а не произношения.',ready:'Нажмите «Говорить». Микрофон включается только по вашему запросу.',checking:'Проверяем распознавание на устройстве…',starting:'Ожидаем разрешение на микрофон…',listening:'Слушаем… произнесите слово.',stopped:'Микрофон остановлен.',wrong:'Другое слово или фраза. Попробуйте снова.',low:'Текст верный, но уверенность ниже порога. Повторите.',missing:'Текст верный, оценка недоступна. Повторите.',passed:'Верно! Слушайте перевод…',audioFailed:'Не удалось воспроизвести перевод. Можно продолжить вручную.',next:'Продолжить',heard:'Распознано',cloud:'Разрешить распознавание браузером',disclosure:'Распознавание на устройстве недоступно. Браузер может отправить голос в службу распознавания. Разрешайте только при согласии. Приложение не сохраняет запись или текст. Не произносите личные данные.',unsupported:'Браузер не поддерживает распознавание речи. В скачанных файлах микрофон также может быть заблокирован.',local:'Только на устройстве, пока вы явно не разрешите обработку браузером. В скачанных файлах микрофон может быть заблокирован.',pack:'Языковой пакет отсутствует или недоступен. Можно установить его в браузере и повторить.',denied:'Доступ к микрофону запрещён. Проверьте разрешения браузера.',timeout:'Время ожидания истекло. Повторите.',noSpeech:'Речь не распознана. Попробуйте снова.',network:'Не удалось подключиться к службе распознавания.',generic:'Распознавание недоступно или произошла ошибка. Повторите.',refFailed:'Запись произношения недоступна.'}
};
const locales={en:'en-US',ru:'ru-RU',ja:'ja-JP'};
function create(document,writing,{playMeaning,playReference,stopAudio,onComplete}){
 const $=id=>document.getElementById(id);
 const Recognition=root.SpeechRecognition||root.webkitSpeechRecognition;
 let q=null,generation=0,copy=labels.en,phase='ready',currentDirection=null,cloudAllowed=false;
 const panel=$('speaking-panel');
 function setPhase(next){phase=next;const locked=['recording','meaning','continue'].includes(next);$('speaking-record').disabled=locked||!Recognition;$('speaking-reference').disabled=locked;$('speaking-stop').disabled=next!=='recording';$('speaking-threshold').disabled=locked;$('speaking-consent').disabled=locked;$('speaking-next').hidden=next!=='continue';}
 function status(text){$('speaking-status').textContent=text}
 function clear(){ $('speaking-number').textContent='—';$('speaking-heard').textContent='';$('speaking-meaning').hidden=true;$('speaking-meaning').textContent='';status(Recognition?copy.ready:copy.unsupported)}
 function grade(g){$('speaking-number').textContent=g.score===null?'—':Math.floor(g.score)+'%';$('speaking-heard').textContent=g.text?copy.heard+': '+g.text:'';$('speaking-heard').lang=q?.target||''}
 function localize(){copy=labels[q.source]||labels.en;for(const [id,key] of Object.entries({'speaking-title':'title','speaking-instruction':'instruction','speaking-record':'start','speaking-stop':'stop','speaking-reference':'reference','speaking-threshold-label':'threshold','speaking-score-label':'score','speaking-explanation':'explanation','speaking-next':'next','speaking-consent-label':'cloud','speaking-disclosure':'disclosure','speaking-local':'local'}))$(id).textContent=copy[key];$('speaking-threshold').setAttribute('aria-label',copy.threshold);}
 const session=root.LanguageSpeakingCore.createSession({Recognition,playMeaning,stopAudio,onComplete:pinned=>{if(q===pinned){setPhase('meaning');onComplete(pinned)}},onEvent:e=>{
  if(!q)return;
  if(e.kind==='checking'||e.kind==='starting'||e.kind==='listening'){setPhase('recording');status(copy[e.kind]);return}
  if(e.kind==='stopped'){setPhase('ready');status(copy.stopped);return}
  if(e.kind==='retry'){setPhase('ready');grade(e.grade);status(!e.grade.matches?copy.wrong:e.grade.score===null?copy.missing:copy.low);return}
  if(e.kind==='meaning'){setPhase('meaning');grade(e.grade);const meaning=$('speaking-meaning');meaning.textContent=e.text;meaning.lang=e.source;meaning.hidden=false;status(copy.passed);return}
  if(e.kind==='audio-failed'){setPhase('continue');status(copy.audioFailed);return}
  if(e.kind==='error'){
   setPhase('ready');
   if(['local-unavailable','pack-needed','language-unavailable','language-not-supported','service-not-allowed'].includes(e.code)){cloudAllowed=true;$('speaking-cloud').hidden=false}
   const names={'unsupported':'unsupported','local-unavailable':'pack','pack-needed':'pack','language-unavailable':'pack','language-not-supported':'pack','not-allowed':'denied','timeout':'timeout','no-speech':'noSpeech','network':'network','consent':'disclosure'};
   status(copy[names[e.code]||'generic']);return
  }
 }});
 function show(shown,state){
  const allowed=root.LanguageSpeakingCore.expected(shown,writing);if(!allowed.length)return false;
  generation++;q=shown;session.show(q,allowed);localize();
  if(currentDirection!==q.direction){currentDirection=q.direction;cloudAllowed=false;$('speaking-consent').checked=false;$('speaking-cloud').hidden=true}
  $('speaking-word').textContent=allowed[0];$('speaking-word').lang=q.target;$('speaking-progress').textContent=(state.lessonIndex+1)+' · '+(state.promptIndex+1)+' / '+state.lessonPromptCount;
  clear();setPhase('ready');panel.hidden=false;return true;
 }
 function hide(){if(q){generation++;q=null;session.hide();currentDirection=null;cloudAllowed=false;$('speaking-consent').checked=false;$('speaking-cloud').hidden=true;$('speaking-heard').textContent='';$('speaking-meaning').textContent='';$('speaking-meaning').hidden=true}panel.hidden=true}
 $('speaking-threshold').addEventListener('input',()=>{$('speaking-threshold-value').textContent=$('speaking-threshold').value+'%'});
 $('speaking-record').addEventListener('click',()=>{if(!q||phase!=='ready')return;generation++;clear();setPhase('recording');const consent=cloudAllowed&&$('speaking-consent').checked;void session.start({locale:locales[q.target],mode:consent?'remote':'local',consent,threshold:Number($('speaking-threshold').value)})});
 $('speaking-stop').addEventListener('click',()=>{session.cancel()});
 $('speaking-next').addEventListener('click',()=>{session.continue()});
 $('speaking-reference').addEventListener('click',async()=>{if(!q||phase!=='ready')return;const pinned=q,ticket=++generation;let played=false;try{played=await playReference(pinned)}catch{}if(q===pinned&&ticket===generation&&phase==='ready'&&played===false)status(copy.refFailed)});
 root.addEventListener?.('pagehide',hide);
 return {show,hide};
}
root.LanguageSpeakingView={create};
})(globalThis);