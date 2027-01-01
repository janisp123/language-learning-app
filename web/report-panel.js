(function(root){
 'use strict';
 const presets={kids:'Basic Kids',adults:'Basic Adults',basic:'Basic 108',full:'Full'};
 function createSnapshot(context){
  return Object.freeze({appVersion:context.appVersion,contentVersion:context.contentVersion,preset:context.preset,presetLabel:context.presetLabel||presets[context.preset],direction:context.direction,directionLabel:context.directionLabel,courseId:context.courseId,lessonId:context.lessonId,promptId:context.promptId,conceptId:context.conceptId,source:context.source,target:context.target,text:context.text,options:Object.freeze(context.options.map(o=>Object.freeze({id:o.id,text:o.text, ...(o.originalText&&o.originalText!==o.text?{originalText:o.originalText}:{})})))});
 }
 function formatReport(snapshot,type,answerId,proposal){
  if(!['question','answer'].includes(type))throw new Error('Unknown correction target.');
  const answer=type==='answer'?snapshot.options.find(o=>o.id===answerId):null;
  if(type==='answer'&&!answer)throw new Error('Answer does not belong to the captured question.');
  const language=answer?snapshot.target:snapshot.source;
  return ['Language learning correction',`App version: ${snapshot.appVersion}`,`Content version: ${snapshot.contentVersion}`,`Direction: ${snapshot.directionLabel} (${snapshot.direction})`,`Preset: ${presets[snapshot.preset]} (${snapshot.preset})`,`Course ID: ${snapshot.courseId}`,`Lesson ID: ${snapshot.lessonId}`,`Question ID: ${snapshot.promptId}`,`Question concept ID: ${snapshot.conceptId}`,`Question (${snapshot.source}): ${snapshot.text}`,`Correction target: ${type==='question'?'Question':'Answer'}`,...(answer?[`Answer ID: ${answer.id}`]:[]),`Original text (${language}): ${answer?answer.text:snapshot.text}`,...(answer?.originalText?[`Standard spelling (reference): ${answer.originalText}`]:[]),`Proposed correction (${language}): ${proposal}`,'Options shown:',...snapshot.options.map(o=>`- [${o.id}] ${o.text}`)].join('\n');
 }
 function create(document,{getContext,message,afterClose,openPronunciation}){
  const $=id=>document.getElementById(id),dialog=$('report-dialog');
  let snapshot=null,generation=0;
  function clear(){
   generation++;snapshot=null;$('report-type').value='question';$('report-proposal').value='';$('report-original').value='';$('report-output').value='';$('report-context').textContent='';$('report-status').textContent='';$('report-manual').hidden=true;$('report-answer-field').hidden=true;$('report-answer').replaceChildren();$('report-copy').disabled=true;
  }
  function reset(){if(dialog.open)dialog.close();clear();}
  function update(){
   if(!snapshot)return;
   generation++;$('report-status').textContent='';$('report-output').value='';$('report-manual').hidden=true;
   const answer=$('report-type').value==='answer'?snapshot.options.find(o=>o.id===$('report-answer').value):null;
   $('report-answer-field').hidden=$('report-type').value!=='answer';
   $('report-original').value=answer?answer.text:snapshot.text;$('report-original').lang=answer?snapshot.target:snapshot.source;
   $('report-proposal').lang=answer?snapshot.target:snapshot.source;
   $('report-copy').disabled=!$('report-proposal').value.trim();
  }
  $('report-open').addEventListener('click',()=>{
   if(dialog.open)return;
   const context=getContext();if(!context)return;
   clear();snapshot=createSnapshot(context);dialog.lang=snapshot.source;
   for(const option of snapshot.options){const node=document.createElement('option');node.value=option.id;node.textContent=option.text;node.lang=snapshot.target;$('report-answer').append(node);}
   $('report-answer').value=snapshot.options[0].id;
   $('report-context').textContent=message('reportDetails',{version:snapshot.appVersion,contentVersion:snapshot.contentVersion,direction:snapshot.directionLabel,preset:snapshot.presetLabel,course:snapshot.courseId,lesson:snapshot.lessonId,question:snapshot.promptId,concept:snapshot.conceptId,source:snapshot.source,original:snapshot.text,options:snapshot.options.map(o=>`[${o.id}] ${o.text}`).join('\n')});
   update();dialog.showModal();$('report-type').focus();
  });
  for(const id of ['report-type','report-answer'])$(id).addEventListener('change',update);
  $('report-proposal').addEventListener('input',update);
  $('report-close').addEventListener('click',reset);
  const pronunciation=$('report-pronunciation');if(pronunciation&&openPronunciation){pronunciation.hidden=false;pronunciation.addEventListener('click',()=>{if(!snapshot)return;const pinned=snapshot;reset();openPronunciation(pinned);});}
  dialog.addEventListener('cancel',clear);
  dialog.addEventListener('close',()=>{if(!dialog.open){clear();afterClose?.();}});
  $('report-copy').addEventListener('click',async()=>{
   if(!snapshot||!$('report-proposal').value.trim())return;
   const report=formatReport(snapshot,$('report-type').value,$('report-answer').value,$('report-proposal').value);
   const ticket=++generation;
   try{
    if(!root.navigator?.clipboard?.writeText)throw new Error('Clipboard unavailable.');
    await root.navigator.clipboard.writeText(report);
    if(ticket===generation)$('report-status').textContent=message('reportCopied');
   }catch(_){
    if(ticket!==generation)return;
    $('report-output').value=report;$('report-manual').hidden=false;$('report-status').textContent=message('reportCopyFailed');$('report-output').focus();$('report-output').select();
   }
  });
  clear();return {reset};
 }
 function createFlags(document){
  const $=id=>document.getElementById(id),dialog=$('issue-dialog');
  if(!dialog)return null;
  const list=new Map();let snapshot=null,returnFocus=null;
  function update(text=''){
   $('issue-output').value=[...list.values()].join('\n\n');$('issue-output').hidden=!list.size;$('issue-copy').disabled=!list.size;
   $('issue-status').textContent=(text?text+' ':'')+list.size+' session flag'+(list.size===1?'':'s')+'.';
  }
  function open(context,focus){
   if(!context?.options?.length||dialog.open)return;
   snapshot=context;returnFocus=focus;$('issue-note').value='';$('issue-kind').replaceChildren();
   for(const [i,o] of context.options.entries()){const e=document.createElement('option');e.value=String(i);e.textContent=o.kind+': '+o.text;$('issue-kind').append(e);}
   $('issue-context').textContent=[context.direction,context.mode,context.word,context.glyph?'Glyph '+context.glyph:'',context.group?'Reading group '+context.group+' — '+context.reading:''].filter(Boolean).join(' · ');
   update();dialog.showModal();$('issue-kind').focus();
  }
  $('issue-add').addEventListener('click',()=>{
   if(!snapshot)return;const o=snapshot.options[Number($('issue-kind').value)];if(!o)return;
   const note=$('issue-note').value.trim(),key=JSON.stringify([snapshot.direction,snapshot.mode,snapshot.itemId,snapshot.promptId,snapshot.glyph,o.kind,o.language||snapshot.language,o.clip,o.text]);
   const report=['Language learning issue','Direction: '+snapshot.direction,'Mode: '+snapshot.mode,'Item ID: '+snapshot.itemId,'Prompt ID: '+snapshot.promptId,...(snapshot.word?['Full word: '+snapshot.word]:[]),...(o.originalText?['Standard spelling (reference): '+o.originalText]:snapshot.originalText&&snapshot.originalText!==snapshot.word?['Standard spelling (reference): '+snapshot.originalText]:[]),...(snapshot.glyph?['Glyph: '+snapshot.glyph,'Reading group: '+snapshot.group,'Expected reading: '+snapshot.reading]:[]),'Issue: '+o.kind,'Language: '+(o.language||snapshot.language),'Expected text: '+o.text,...(o.clip?['Clip key: '+(o.language||snapshot.language)+':'+o.clip]:[]),...(note?['Note: '+note]:[])].join('\n');
   const duplicate=list.has(key);list.set(key,report);$('issue-note').value='';update(duplicate?'Flag updated.':'Flag added.');
  });
  $('issue-copy').addEventListener('click',async()=>{if(!list.size)return;const text=$('issue-output').value;try{await root.navigator.clipboard.writeText(text);update('Copied.');}catch{update('Select and copy the report below.');$('issue-output').focus();$('issue-output').select();}});
  $('issue-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{snapshot=null;returnFocus?.focus();returnFocus=null;});
  update();return {open};
 }
 const api={createSnapshot,formatReport,create,createFlags};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LanguageReport=api;
})(globalThis);
