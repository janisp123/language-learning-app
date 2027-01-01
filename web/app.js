(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let messages;
  let loadFailed = false;
  try {
    const E = globalThis.LanguageEngine;
    const locales = JSON.parse($('ui-data').textContent);
    const writingNode=$('writing-data'),writingData=writingNode?.textContent?JSON.parse(writingNode.textContent):null;
    const audioPack=JSON.parse($('audio-data').textContent);
    for(const [language,pack] of Object.entries(writingData?.targets||{})){
      for(const [reading,clip] of Object.entries(pack.clips||{})){
        (audioPack.clips[language]??={})['writing:'+reading]=clip;
      }
    }
    const audio = globalThis.LanguageAudioView?.create(document, audioPack);
    function renderTheme() {
      const dark = document.documentElement.dataset.theme === 'dark';
      $('learning-theme-toggle').textContent = dark ? '☀' : '☾';
      $('learning-theme-toggle').setAttribute('aria-pressed', String(dark));
      const theme=document.documentElement.dataset.courseTheme;
      $('theme-color').setAttribute('content', theme==='ru'?(dark?'#26171e':'#fff7eb'):theme==='ja'?(dark?'#142137':'#f3f5fc'):(dark?'#14261f':'#183f36'));
    }
    $('learning-theme-toggle').addEventListener('click', () => {
      document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      renderTheme();
    });
    renderTheme();
    const focusedNode = $('focused-data');
    const focusedData = focusedNode?.textContent ? JSON.parse(focusedNode.textContent) : null;
    const activeNode = $('active-courses');
    const activeCourses = activeNode?.textContent ? JSON.parse(activeNode.textContent) : null;
    const speaking = focusedData && globalThis.LanguageSentences?.create(document, activeCourses ? {
      playTile:(language,text,onError)=>audio?.conversationTile?.(language,text,onError)??Promise.resolve(false),
      playLine:(language,text,onError)=>audio?.conversationLine?.(language,text,onError)??Promise.resolve(false),
      stopTile:()=>audio?.stopConversation?.()
    } : {});
    let legacyCourse = null;
    let course = null;
    let state = null;
    let shown = null;
    let pending = null;
    let advanceTimer = null;
    let generation = 0;
    let mode='listening',alphabet=null;
    const writing=writingData&&globalThis.LanguageWriting?.create(document,writingData,{
      playWord:question=>(question.alphabet?audio?.writingReading(question.target,question.reading):audio?.writingWord(question))??Promise.resolve(false),
      playReading:(language,reading)=>audio?.writingReading(language,reading)??Promise.resolve(false),
      stopAudio:()=>audio?.reset(),onComplete:completeWriting
    });

    const voice=activeCourses&&globalThis.LanguageSpeakingView?.create(document,writingData,{
      playMeaning:question=>audio?.speakingMeaning(question)??Promise.resolve(false),
      playReference:question=>audio?.writingWord(question)??Promise.resolve(false),
      stopAudio:()=>audio?.reset(),
      onComplete:question=>{
        if(mode!=='speaking'||pending||!shown||question!==shown||state?.phase!=='learning')return;
        finishTransition(E.answer(course,state,shown,shown.correctId));
      }
    });
    function t(key, values = {}) {
      return messages.messages[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
    }
    const flags=activeCourses&&globalThis.LanguageReport?.createFlags(document);
    function openListeningFlag(pinned){
      const bindings=[{kind:'Wrong prompt pronunciation',language:pinned.source,id:pinned.conceptId,text:pinned.text},...pinned.options.map(o=>({kind:'Wrong answer pronunciation',language:pinned.target,id:o.id,text:o.text,originalText:o.originalText}))];
      const options=bindings.filter(b=>audioPack.clips[b.language]?.[b.id]?.text===b.text).map(b=>({...b,clip:b.id}));
      flags?.open({direction:pinned.direction,mode:'Listening',itemId:pinned.conceptId,promptId:pinned.promptId,word:pinned.text,language:pinned.source,options},$('report-open'));
    }
    $('writing-flag')?.addEventListener('click',()=>flags?.open(writing?.flagContext(),$('writing-flag')));
    const reports = globalThis.LanguageReport?.create(document, {
      openPronunciation:flags?openListeningFlag:null,
      message: t,
      getContext: () => shown && state?.phase === 'learning' ? {
        ...shown, options:shown.options.map(o=>({...o,originalText:shown.target==='ja'?writingData?.targets?.ja?.entries?.[o.id]?.originalText:undefined})), appVersion: $('app-version').getAttribute('content'), contentVersion: course.contentVersion,
        preset: focusedData ? $('course-selection').value : 'full',
        presetLabel: focusedData ? $('course-selection').selectedOptions[0].textContent : messages.static['course-full'],
        directionLabel: `${messages.names[shown.source].label} → ${messages.names[shown.target].label}`
      } : null,
      afterClose: () => {
        if (!$('practice').hidden) $('report-open').focus();
        else if (!$('finished').hidden) $('finished-title').focus();
        else (activeCourses&&$('course-tiles')?$('course-tiles').querySelector('input:checked'):$('direction'))?.focus();
      }
    });
    function localize() {
      const source = $('direction').value.split('-')[0];
      messages = locales[source];
      audio?.localize(source);
      document.documentElement.lang = source;
      document.title = t('pageTitle');
      $('learning-theme-toggle').setAttribute('aria-label', t('theme'));
      $('learning-theme-toggle').title = t('theme');
      $('report-open').setAttribute('aria-label',t('reportOpen'));
      $('report-open').title = t('reportOpen');
      for (const [id, value] of Object.entries(messages.static)) $(id).textContent = value;
      if (activeCourses) {
        document.documentElement.dataset.courseTheme=$('direction').value==='en-ja'?'ja':'ru';renderTheme();
        const ru=source==='ru',copy=(en,ruText)=>ru?ruText:en;
        $('direction-caption').textContent=copy('Choose a course','Выберите курс');
        $('alphabet-start').textContent=copy('Learn alphabet','Учить алфавит');
        $('mode-listening').textContent=copy('Listening','Аудирование');$('mode-writing').textContent=copy('Writing','Письмо');$('mode-speaking').textContent=copy('Speaking','Говорение');$('voice-start').textContent=copy('Speaking practice','Разговорная практика');$('voice-start').hidden=!voice;$('alphabet-exit').textContent=copy('Back to courses','Назад к курсам');
        $('writing-mode').setAttribute('aria-label',copy('Practice mode','Режим занятия'));
        for(const tile of $('course-tiles').querySelectorAll('label')){const [from,to]=tile.querySelector('input').value.split('-');tile.querySelector('span').textContent=messages.names[from].label+' → '+messages.names[to].label;}
        $('alphabet-start').hidden=false;
        $('intro').textContent=copy('The same 108 essential words and everyday phrases in every direction.','Одни и те же 108 важных слов и повседневных фраз в каждом направлении.');
        $('outline-note').textContent=copy('Eleven short lessons, including a final eight-question lesson.','Одиннадцать коротких уроков, в последнем восемь вопросов.');
      }
      for (const option of $('direction').options) {
        const [from, to] = option.value.split('-');
        option.textContent = `${messages.names[from].label} → ${messages.names[to].label}` + (activeCourses ? ' · ' + messages.static['course-'+activeCourses[option.value]] : '');
      }
      $('choices').setAttribute('aria-label', t('choices'));
      $('lesson-list').replaceChildren();
      if (course) for (const lesson of course.lessons) {
        const item = document.createElement('li'); item.textContent = messages.focusedLessons?.[lesson.id] || messages.lessons[lesson.id]; $('lesson-list').append(item);
      }
    }
    localize();
    if(activeCourses&&$('course-tiles'))for(const tile of $('course-tiles').querySelectorAll('input'))tile.addEventListener('change',()=>{if(tile.checked){$('direction').value=tile.value;$('direction').dispatchEvent(new Event('change'));}});
    $('direction').addEventListener('change', () => {
      if(activeCourses&&$('course-tiles'))for(const tile of $('course-tiles').querySelectorAll('input'))tile.checked=tile.value===$('direction').value;
      setup(); selectCourse(); localize();
      if (loadFailed) $('error').textContent = t('error');
    });
    const bank=JSON.parse($('course-data').textContent);
    legacyCourse = activeCourses ? bank : E.validateCourse(bank);
    course = legacyCourse;
    for (const locale of new Set(course.directions.map(direction => direction.split('-')[0]))) for (const lesson of course.lessons) {
      if (!locales[locale].lessons[lesson.id]) throw new Error('Missing lesson translation.');
    }
    if (focusedData) {
      $('course-selection').value = 'kids';
      if (activeCourses) {
        $('focused-controls').hidden = true;
        $('course-selection').disabled = true;
      } else {
        $('focused-controls').hidden=false;
        $('course-selection').addEventListener('change',()=>{setup();selectCourse();localize();});
      }
      selectCourse();
    } else if ($('focused-controls')) $('focused-controls').hidden = true;
    localize();

    function selectCourse() {
      if (!legacyCourse) return;
      if (activeCourses) {
        const audience=activeCourses[$('direction').value];
        if (!Object.hasOwn(activeCourses,$('direction').value) || !focusedData) throw new Error('Unsupported active course.');
        $('course-selection').value=audience;
      }
      course = focusedData && $('course-selection').value !== 'full'
        ? E.validateCourse(globalThis.LanguageCourseSelection.select(legacyCourse,focusedData,$('course-selection').value,$('direction').value))
        : legacyCourse;
      if (speaking) speaking.select($('direction').value, $('course-selection').value);
    }

    function clearUnitCompletion() {
      if (speaking) speaking.clear();
      $('unit-completion').hidden = true;
      $('unit-completion-text').textContent = '';
    }

    function cancelAdvance() {
      clearUnitCompletion();
      reports?.reset();
      voice?.hide();audio?.reset();
      $('correction-status').textContent = '';
      if (advanceTimer !== null) clearTimeout(advanceTimer);
      advanceTimer = null; generation++; pending = null;
    }

    function screen(id) {
      for (const name of ['setup','practice','finished']) $(name).hidden = name !== id;
      if(id!=='practice'){writing?.hide();voice?.hide();$('writing-panel').hidden=true;document.body?.classList?.remove('writing-active');document.body?.classList?.remove('speaking-active');}
    }
    function setup() {
      cancelAdvance();
      writing?.reset();mode='listening';alphabet=null;state = null; shown = null; pending = null;
        $('mode-listening').hidden=false;$('mode-writing').hidden=false;$('mode-speaking').hidden=!voice;$('alphabet-exit').hidden=true;
      screen('setup'); (activeCourses&&$('course-tiles')?$('course-tiles').querySelector('input:checked'):$('direction'))?.focus();
    }
    function begin(initialMode='listening') {
      cancelAdvance();writing?.reset();mode=initialMode==='speaking'&&voice?'speaking':'listening';
      selectCourse(); localize();
      state = E.start(course, $('direction').value);
      pending = null; screen('practice'); render();
    }
    function renderMode(){
      const available=Boolean(activeCourses&&writing?.available(state?.direction));
      $('writing-mode').hidden=!available;
      if(!available)mode='listening';
      const tracing=mode==='writing'&&available, talking=mode==='speaking'&&Boolean(voice)&&available;
      $('mode-speaking').hidden=!voice;
      $('mode-listening').setAttribute('aria-pressed',String(!tracing&&!talking));
      $('mode-writing').setAttribute('aria-pressed',String(tracing));
      $('mode-speaking').setAttribute('aria-pressed',String(talking));
      $('writing-panel').hidden=!tracing;$('speaking-panel').hidden=!talking;
      document.body?.classList?.toggle('speaking-active',talking);
      document.body?.classList?.toggle('writing-active',tracing);
      return tracing;
    }
    function finishTransition(result){
      const completedUnit=result.lessonChanged||result.completed,previousIndex=state.lessonIndex;
      state=result.state;pending=null;
      if(state.phase==='complete'){
        writing?.hide();voice?.hide();audio?.reset();
        $('finished-intro').textContent=t('finishedSummary',{total:course.lessons.length});
        screen('finished');$('finished-title').focus();
      }else render(false);
      if(speaking&&completedUnit&&!activeCourses)speaking.offer(previousIndex,state.phase==='complete');
      // A growing sticky completion banner can cover the already focused question.
      if(activeCourses&&result.lessonChanged&&state.phase==='learning'&&mode==='listening')$('question').scrollIntoView({block:'center'});
    }
    function renderAlphabet(){
      const target=alphabet.direction.split('-')[1],pack=writingData.targets[target],id=pack.alphabetOrder[alphabet.index],entry=pack.alphabetEntries[id];
      if(!entry){setup();$('alphabet-status').hidden=false;$('alphabet-status').textContent=$('direction').value.startsWith('ru-')?'Алфавит пройден.':'Alphabet completed.';return;}
      const q={alphabet:true,direction:alphabet.direction,target,source:alphabet.direction.split('-')[0],promptId:id,revision:alphabet.index,correctId:id,text:entry.groups[0][1],reading:entry.groups[0][1],options:[{id,text:entry.text}]};
      $('writing-mode').hidden=false;$('mode-listening').hidden=true;$('mode-writing').hidden=true;$('mode-speaking').hidden=true;$('alphabet-exit').hidden=false;$('writing-panel').hidden=false;document.body.classList.add('writing-active');
      if(!writing.show(q,{alphabetCount:pack.alphabetOrder.length,promptIndex:alphabet.index})){setup();$('alphabet-status').hidden=false;$('alphabet-status').textContent=$('direction').value.startsWith('ru-')?'Алфавит недоступен.':'Alphabet unavailable.';}
    }
    function beginAlphabet(){
      const direction=$('direction').value;if(!writing?.available(direction))return;
      cancelAdvance();writing.reset();state=null;shown=null;pending=null;mode='writing';alphabet={direction,index:0};$('alphabet-status').hidden=true;screen('practice');renderAlphabet();
    }
    $('alphabet-start').addEventListener('click',beginAlphabet);$('alphabet-exit').addEventListener('click',setup);
    function completeWriting(question){
      if(alphabet&&question.alphabet&&question.revision===alphabet.index&&question.direction===alphabet.direction){alphabet.index++;renderAlphabet();return;}

      if(mode!=='writing'||pending||!shown||question.revision!==shown.revision||question.promptId!==shown.promptId)return;
      finishTransition(E.answer(course,state,shown,shown.correctId));
    }
    function changeMode(next){
      if(next===mode||!state||state.phase!=='learning'||!writing?.available(state.direction)||(next==='speaking'&&!voice))return;
      // An already submitted listening answer retains its real transition; only
      // the pending audio/timer is cancelled. Unsubmitted work stays on the same word.
      const result=pending;cancelAdvance();writing.hide();mode=next;
      if(result)finishTransition(result);else render();
    }
    for(const next of ['listening','writing','speaking']){
      const button=$('mode-'+next);let touch=null;
      button.addEventListener('pointerdown',e=>{
        if(e.pointerType==='touch'&&e.isPrimary&&e.button===0)touch={id:e.pointerId,x:e.clientX,y:e.clientY};
      });
      button.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null;});
      button.addEventListener('pointerup',e=>{
        if(touch?.id!==e.pointerId)return;const start=touch;touch=null;
        if(e.target===button&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=10)changeMode(next);
      });
      button.addEventListener('click',()=>changeMode(next));
    }
    function render(clearFeedback = true) {
      const lesson = course.lessons[state.lessonIndex];
      shown = E.question(course, state);
      $('lesson-label').textContent = t('lesson', {n:state.lessonIndex + 1, total:course.lessons.length});
      $('lesson-title').textContent = (messages.focusedLessons?.[lesson.id] || messages.lessons[lesson.id]);
      $('direction-label').textContent = `${messages.names[shown.source].label} → ${messages.names[shown.target].label}`;
      $('instruction').textContent = t('instruction', {language:messages.names[shown.target].target});
      $('question').textContent = shown.text; $('question').lang = shown.source;
      const tracing=renderMode();
      if(mode==='speaking'&&voice){writing?.hide();audio?.reset();if(!voice.show(shown,{...state,lessonPromptCount:lesson.prompts.length})){mode='listening';render();}return;}
      voice?.hide();
      if(tracing){audio?.reset();if(!writing.show(shown,{...state,lessonPromptCount:lesson.prompts.length})){mode='listening';render();}return;}
      writing?.hide();audio?.question(shown);
      $('progress').max = lesson.prompts.length;$('progress').value = state.consecutive;
      $('progress').textContent = t('progressValue', {n:state.consecutive,total:lesson.prompts.length});
      $('progress-label').textContent = t('progress', {n:state.consecutive,total:lesson.prompts.length});
      $('mistakes').textContent = t('mistakes', {n:state.mistakes});
      if (clearFeedback) { $('feedback').textContent = ''; $('feedback').className = 'feedback'; }
      $('choices').replaceChildren();
      for (const option of shown.options) {
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'choice'; button.lang = shown.target;
        button.textContent = option.text; button.dataset.optionId = option.id;
        button.addEventListener('click', () => select(option.id));
        const row = document.createElement('div'); row.className = 'answer-option';
        const speaker = document.createElement('button');
        speaker.type = 'button'; speaker.className = 'answer-replay';
        speaker.innerHTML = $('question-replay').innerHTML;
        speaker.disabled = true;
        audio?.option(shown, option, speaker);
        row.append(button, speaker); $('choices').append(row);
      }
      $('question').focus();
    }
    function select(id) {
      if (pending||mode!=='listening') return;
      clearUnitCompletion();
      pending = E.answer(course, state, shown, id);
      for (const row of $('choices').children) {
        const [button, speaker] = row.children;
        button.disabled = true; speaker.disabled = true;
        if (button.dataset.optionId === shown.correctId) button.classList.add('correct');
        else if (button.dataset.optionId === id) button.classList.add('incorrect');
      }
      const feedback = $('feedback');
      feedback.className = 'feedback';
      if (!pending.feedback.correct) {
        feedback.className = 'feedback wrong';
        feedback.textContent = t('wrong');
        const translation = document.createElement('span'); translation.lang = shown.target; translation.textContent = pending.feedback.correctText;
        feedback.append(translation, document.createTextNode(t(pending.restarted ? 'reset' : 'back')));
      } else if (pending.completed) feedback.textContent = t('completed');
      else if (pending.lessonChanged) {
        $('unit-completion').hidden = false;
        $('unit-completion-text').textContent = t('nextLesson', {
          n:pending.state.lessonIndex, remaining:course.lessons.length - pending.state.lessonIndex,
          title:(messages.focusedLessons?.[course.lessons[pending.state.lessonIndex].id] || messages.lessons[course.lessons[pending.state.lessonIndex].id])
        });
        feedback.textContent = t('correct');
      } else feedback.textContent = t('correct');
      const ticket = ++generation;
      function advance() {
        if (ticket !== generation || !pending) return;
        advanceTimer = null;
        $('correction-status').textContent = '';
        finishTransition(pending);
      }
      if (pending.feedback.correct) {
        if (audio?.selected) {
          void audio.selected(shown).then(result => {
            if (ticket !== generation || !pending || result === null) return;
            advanceTimer = setTimeout(advance,1000);
          });
        } else advanceTimer = setTimeout(advance,1000);
      } else if (audio?.correct) {
        const round = n => { if (ticket === generation) $('correction-status').textContent = t('listening',{n,total:3}); };
        void audio.correct(shown,pending.feedback.correctText,round).then(result => {
          if (ticket !== generation || !pending || result === null) return;
          if (result === true) advance();
          else advanceTimer = setTimeout(advance,500);
        });
      } else advanceTimer = setTimeout(advance,500);
    }
    $('voice-start').addEventListener('click',()=>begin('speaking'));
    for (const id of ['start','restart','again']) $(id).addEventListener('click', begin);
    for (const id of ['change','choose']) $(id).addEventListener('click', setup);
    screen('setup');
  } catch (error) {
    loadFailed = true;
    $('error').textContent = messages?.messages.error || 'Neizdevās ielādēt mācību materiālu. Lejupielādē failu vēlreiz.';
    $('error').hidden = false;
    $('start').disabled = true;
    for (const id of ['practice','finished']) $(id).hidden = true;
    $('setup').hidden = false;
  }
})();
