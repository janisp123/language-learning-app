const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const http=require('node:http');let chromium;try{({chromium}=require('playwright'));}catch{}
test('all 108 concepts share one normal course with survival-first essentials and complete audio',()=>{
 const html=fs.readFileSync('dist/language-learning-test.html','utf8');const data=id=>JSON.parse(html.match(new RegExp('id="'+id+'">([\\s\\S]*?)<\\/script>'))[1]);
 const active=data('active-courses'),legacy=data('course-data'),focused=data('focused-data'),audio=data('audio-data');
 assert.deepEqual(active,Object.fromEntries(['en-ru','en-ja','ru-en'].map(d=>[d,'basic'])));assert.deepEqual(legacy.lessons,[]);assert.deepEqual(audio.directions,Object.keys(active));assert.deepEqual(Object.keys(audio.ui),[...new Set(Object.keys(active).map(d=>d.split('-')[0]))]);assert.deepEqual(Object.keys(audio.clips).sort(),['en','ja','ru']);assert.deepEqual([...html.matchAll(/<option id="direction-[^"]+" value="([^"]+)"/g)].map(m=>m[1]),Object.keys(active));
 const E=require('../core/engine.js'),S=require('../core/course-selection.js');
 assert.throws(()=>S.select(legacy,focused,'adults','en-ru'));assert.throws(()=>S.select(legacy,focused,'kids','en-ja'));for(const disabled of ['en-lv','lv-en','lv-ru','ru-lv'])assert.throws(()=>S.select(legacy,focused,'basic',disabled));
 assert.deepEqual(Object.keys(data('writing-data').targets).sort(),['en','ja','ru']);assert.ok(legacy.phrases.every(p=>!Object.hasOwn(p,'lv')));
 const required={en:new Set(),ru:new Set(),ja:new Set()};const rows=require('../content/basic100.json').rows, canonical=rows.map(p=>p.id),extra=require('../content/basic100/extras.json');
 const early=extra.earlyOrder,normal=[...early,...canonical.filter(id=>!early.includes(id))];assert.equal(normal.length,108);assert.deepEqual(normal.slice(0,20),['vocab-0006','vocab-0007','focus-s71','vocab-0419','vocab-0420','vocab-0085','focus-s74','vocab-0271','vocab-0033','vocab-0034','vocab-0491','vocab-0492','basic100-extra-price','vocab-0264','basic100-extra-maybe-later','vocab-0003','vocab-0461','vocab-0462','basic100-family-mom','basic100-family-dad']);const first=rows.slice(0,12);assert.deepEqual(first.map(p=>p.en),['yes','no','here','there','I','you','mom','dad','son','brother (older)','school','teacher']);
 const writing=data('writing-data'),hira=writing.targets.ja;assert.equal(hira.alphabetOrder.length,46);assert.equal(writing.targets.en.alphabetOrder.length,52);
 assert.deepEqual(first.map(row=>hira.entries[row.id].text),['はい','いいえ','ここ','そこ','わたし','あなた','おかあさん','おとうさん','むすこ','あに','がっこう','せんせい']);
 for(const row of rows){const jp=hira.entries[row.id];assert.equal(jp.originalText,row.ja);assert.doesNotMatch(jp.text,/[\p{Script=Han}\p{Script=Katakana}]/u);assert.equal(audio.clips.ja[row.id].text,jp.text);assert.equal(legacy.phrases.find(p=>p.id===row.id).ja,jp.text);assert.equal(writing.targets.ru.entries[row.id].text,row.ru);assert.equal(writing.targets.en.entries[row.id].text,row.en);assert.equal(audio.clips.ru[row.id].text,row.ru);assert.equal(audio.clips.en[row.id].text,row.en);}
 assert.equal(hira.entries['vocab-0001'].text,'こんにちは');assert.equal(hira.entries['focus-s08'].text,'なまえはなんですか');assert.equal(hira.entries['basic100-023'].text,'これをとってください');
 for(const [direction,preset] of Object.entries(active)){
  const course=E.validateCourse(S.select(legacy,focused,preset,direction));const prompts=course.lessons.flatMap(l=>l.prompts);
  assert.deepEqual(course.lessons.map(l=>l.prompts.length),[10,10,10,10,10,10,10,10,10,10,8]);assert.deepEqual(prompts.map(p=>p.phraseId),normal);assert.equal(new Set(prompts.map(p=>p.phraseId)).size,108);assert.throws(()=>S.select(legacy,focused,'extras',direction));
  for(const [i,id] of canonical.entries())assert.equal(prompts.find(p=>p.phraseId===id).id,'basic100-prompt-'+String(i+1).padStart(3,'0'));
  let state=E.start(course,direction);for(const id of normal){const q=E.question(course,state,()=>0.2);assert.equal(q.correctId,id);state=E.answer(course,state,q,id).state;}assert.equal(state.phase,'complete');assert.equal(state.consecutive,8);
  state={...E.start(course,direction),lessonIndex:10};let q=E.question(course,state,()=>0.2);state=E.answer(course,state,q,q.correctId).state;q=E.question(course,state,()=>0.2);state=E.answer(course,state,q,q.options.find(x=>x.id!==q.correctId).id).state;assert.equal(state.consecutive,0);for(let n=0;n<8;n++){q=E.question(course,state,()=>0.2);state=E.answer(course,state,q,q.correctId).state;}assert.equal(state.phase,'complete');
  for(const row of extra.rows){assert.equal(audio.clips.en[row.id].text,row.en);assert.equal(audio.clips.ru[row.id].text,row.ru);assert.equal(audio.clips.ja[row.id].text,writing.targets.ja.entries[row.id].text);assert.equal(writing.targets.en.entries[row.id].text,row.en);assert.equal(writing.targets.ru.entries[row.id].text,row.ru);assert.equal(writing.targets.ja.entries[row.id].originalText,row.ja);assert.doesNotMatch(writing.targets.ja.entries[row.id].text,/[\p{Script=Han}\p{Script=Katakana}]/u);}
  for(const p of prompts)for(const family of extra.related)if(family.includes(p.phraseId))assert.ok(p.distractorIds.every(x=>!family.includes(x)));
  for(const p of prompts){required[direction.slice(0,2)].add(p.phraseId);for(const id of [p.phraseId,...p.distractorIds])required[direction.slice(-2)].add(id);}
 }
 for(const [language,ids] of Object.entries(required))assert.deepEqual(Object.keys(audio.clips[language]).filter(id=>!id.startsWith('sentence:')&&!id.startsWith('dialogue:')).sort(),[...ids].sort());
});
test('Japanese full-word audio uses the exact curated reading, not the last kana',()=>{
 const html=fs.readFileSync('dist/language-learning-test.html','utf8');const read=id=>JSON.parse(html.match(new RegExp('id="'+id+'">([\\s\\S]*?)<\\/script>'))[1]);
 const audio=read('audio-data'),writing=read('writing-data').targets.ja;
 const entries=JSON.parse(fs.readFileSync('content/basic100/audio.json','utf8')).clips.ja,extra=JSON.parse(fs.readFileSync('content/basic100/extra-audio.json','utf8')).clips.ja;
 const corrected=Object.entries({...entries,...extra}).filter(([,e])=>e.spokenText);
 assert.equal(corrected.length,36);
 for(const [id,e] of corrected){assert.equal(audio.clips.ja[id].text,writing.entries[id].text);const b=fs.readFileSync(e.file);assert.equal(audio.clips.ja[id].src,'data:audio/mpeg;base64,'+b.toString('base64'));if(e.file.startsWith('audio/writing/'))assert.equal(audio.clips.ja[id].src,writing.clips[e.spokenText].src);}
 assert.equal(audio.clips.ja['vocab-0491'].text,'わたし');assert.notEqual(audio.clips.ja['vocab-0491'].src,writing.clips['し'].src);
});
test('setup exposes exactly three owner-selected courses, dark on fresh load with no saved preference',{skip:!chromium||!fs.existsSync('/usr/bin/chromium')?'Optional Chromium unavailable':false},async()=>{
 const server=http.createServer((_req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('dist/language-learning-test.html'));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:320,height:900}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 assert.equal(await page.locator('#course-selection').isVisible(),false);assert.equal(await page.locator('#course-selection').isDisabled(),true);
 assert.deepEqual(await page.locator('#course-selection option').evaluateAll(es=>es.map(e=>e.value)),['basic','kids','adults','full']);
 assert.equal(await page.locator('#extra-start').count(),0);assert.equal(await page.locator('#original-course').count(),0);assert.equal(await page.locator('#learner-audience').count(),0);
 assert.ok(await page.evaluate(()=>!!(document.getElementById('direction').compareDocumentPosition(document.getElementById('course-selection'))&Node.DOCUMENT_POSITION_FOLLOWING)));
 assert.equal(await page.locator('#direction').isVisible(),false);
 const directions=await page.locator('#course-tiles input').evaluateAll(es=>es.map(e=>e.value));assert.deepEqual(directions,['en-ru','en-ja','ru-en']);
 for(const direction of directions){
  await page.locator('#course-tile-'+direction).check();const choice='basic';assert.equal(await page.locator('#course-selection').inputValue(),choice);await page.click('#start');
  assert.match(await page.locator('#lesson-label').textContent(),/11/);assert.equal(await page.locator('.choice').count(),4);
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.click('#change');
 }
 await page.click('#learning-theme-toggle');assert.equal(await page.locator('html').getAttribute('data-theme'),'light');await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 assert.equal(await page.locator('#course-selection').inputValue(),'basic');
 assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close();}
});
