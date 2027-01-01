const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html=fs.readFileSync('dist/language-learning-test.html','utf8');
const {shuffled, localVoice, withExtra} = require('../web/sentences.js');
const packs = JSON.parse(html.match(/id="sentence-data">([\s\S]*?)<\/script>/)[1]);
const audio = JSON.parse(html.match(/id="audio-data">([\s\S]*?)<\/script>/)[1]);

test('all three courses project the same 60 daily sentences in the exact canonical order, with complete Google clips', () => {
  assert.deepEqual(Object.keys(packs).sort(), ['en-ja','en-ru','ru-en']);
  const canonical=require('../content/sentences/en-ru.json'), ja=require('../content/sentences/daily-ja.json').units;
  assert.deepEqual(packs['en-ru'].units,canonical);
  for(const [direction,{units,audience}] of Object.entries(packs)){
    const japanese=direction==='en-ja',reverse=direction==='ru-en',lang=direction.split('-')[1],clips=audio.clips[lang],used=new Set(),full=new Set();
    const joined=(item,standard=false)=>(standard&&item[4]?item[4]:item[1]).split('|').join(japanese?'':' ');
    assert.equal(audience,'basic');assert.equal(units.length,10);
    for(const [i,unit] of units.entries()){
      assert.equal(unit.items.length,6);assert.equal(new Set(unit.items.map(item=>joined(item))).size,6);
      if(japanese){assert.equal(unit.title,canonical[i].title);assert.equal(unit.challenge,canonical[i].challenge);assert.doesNotMatch(unit.tip,/[\p{Script=Han}\p{Script=Katakana}]/u);}
      for(const [j,item] of unit.items.entries()){
        const source=canonical[i].items[j];
        if(reverse){assert.equal(item[0],source[1].split('|').join(' '));assert.equal(joined(item),source[0]);}
        else assert.equal(item[0],source[0]);
        if(japanese){assert.equal(ja[i].items[j][0],source[0]);assert.equal(item[4],ja[i].items[j][1]);assert.equal(item[1],ja[i].items[j][2]);assert.equal(joined(item),item[3]);assert.doesNotMatch(item[1],/[\p{Script=Han}\p{Script=Katakana}]/u);}
        const line=joined(item,true);full.add('dialogue:'+line);assert.equal(clips['dialogue:'+line]?.text,line);assert.match(clips['dialogue:'+line].src,/^data:audio\/mpeg;base64,/);
      }
      for(const [a,b] of [[2,3],[3,2]]){const split=i=>(unit.items[i][4]||unit.items[i][1]).split('|');const answer=split(a),other=split(b),pool=withExtra(answer,other);assert.equal(pool.length,answer.length+1);for(const tile of pool){used.add('sentence:'+tile);assert.equal(clips['sentence:'+tile]?.text,tile);assert.match(clips['sentence:'+tile].src,/^data:audio\/mpeg;base64,/);}}
    }
    assert.equal(full.size,60);assert.deepEqual(Object.keys(clips).filter(id=>id.startsWith('dialogue:')).sort(),[...full].sort());assert.deepEqual(Object.keys(clips).filter(id=>id.startsWith('sentence:')).sort(),[...used].sort());
  }
  const archived=fs.readFileSync('dist/archive-review.html','utf8');const old=JSON.parse(archived.match(/id="sentence-data">([\s\S]*?)<\/script>/)[1]);assert.deepEqual(old['en-ja'].units,require('../content/sentences/en-ja.json'));assert.deepEqual(old['en-ru'].units,canonical);
});

test('speech only selects matching voices explicitly marked local', () => {
  const local = {lang:'ja-JP', localService:true};
  const voices = [{lang:'ja-JP', localService:false}, {lang:'ja'}, local];
  assert.equal(localVoice(voices, 'ja'), local);
  assert.equal(localVoice(voices, 'ru'), undefined);
  assert.equal(localVoice(voices.slice(0, 2), 'ja'), undefined);
});

let chromium;
try { ({chromium} = require('playwright')); } catch {}
const executablePath = process.env.CHROME_BIN || chromium?.executablePath();
test('a learner can build, recall and return to the exact quiz in all three courses', {
  skip: !chromium || !executablePath || !fs.existsSync(executablePath) ? 'Optional Chromium unavailable' : false
}, async () => {
  const browser = await chromium.launch({executablePath, headless:true, args:['--no-sandbox']});
  try {
    for (const [pair, {audience, units}] of Object.entries(packs)) {
      const page = await browser.newPage({viewport:pair === 'en-ru' ? {width:320,height:568} : {width:390,height:720}});
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      await page.evaluate(() => {
        HTMLMediaElement.prototype.play = () => Promise.reject(new Error('Audio unavailable in fixture'));
        const original = window.setTimeout;
        window.setTimeout = (fn, delay) => original(fn, delay === 1000 ? 0 : delay);
        const remote = {lang:'ja-JP',localService:false};
        window.spoken = [];
        Object.defineProperty(window, 'speechSynthesis', {value:{
          getVoices:()=>[remote,{lang:'ru-RU',localService:true}],
          speak:line=>window.spoken.push(line.text), cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance = class { constructor(text){this.text=text;} };
      });
      await page.setContent(html);
      if (pair === 'en-ja') await page.click('#learning-theme-toggle');
      await page.locator('#course-tile-'+pair).check();
      assert.equal(await page.isVisible('#course-selection'), false);
      assert.equal(await page.locator('#course-selection').inputValue(),audience);
      await page.click('#speak-start');
      await page.locator('.speech-model button').first().click();
      const first=(units[0].items[0][4]||units[0].items[0][1]).split('|').join(pair==='en-ja'?'':' ');
      assert.deepEqual(await page.evaluate(() => window.spoken), []);
      assert.equal(await page.locator('#audio-media').getAttribute('src'),audio.clips[pair.split('-')[1]]['dialogue:'+first].src);
      assert.match(await page.textContent('#speak-status'), /Recording unavailable|Запись недоступна/);
      const scenes = await page.evaluate(({units, pair}) => {
        const $ = sel => document.querySelector(sel);
        const check = (v, label) => { if (!v) throw new Error(label); };
        const fit = () => {
          const dialog = $('#speak-dialog');
          check(dialog.scrollWidth <= dialog.clientWidth + 1, 'dialog width');
          check(document.documentElement.scrollWidth <= innerWidth, 'page width');
        };
        const next = () => $('#speak-scene .primary').click();
        const choose = i => {
          const picker = $('#speak-unit-list');
          picker.value = String(i);
          picker.dispatchEvent(new Event('change'));
        };
        for (const [index, unit] of units.entries()) {
          check($('#speak-unit-list').value === String(index), 'topic order');
          check(document.querySelectorAll('.speech-line').length === 2, 'model dialogue');
          fit();
          next();
          for (const [i, line] of unit.items.slice(2, 6).entries()) {
            fit();
            const answer = line[1].split('|');
            const value = answer.join(pair === 'en-ja' ? '' : ' ');
            if (i < 2) {
              check($('#speak-scene .primary').disabled, 'empty comparison');
              $('.speech-tile').click();
              $('.speech-actions button').click();
              check(!$('.speech-built').textContent, 'undo');
              for (const text of answer) {
                [...document.querySelectorAll('.speech-tile:enabled')].find(tile => tile.textContent === text).click();
              }
              check($('.speech-built').textContent === value, 'assembled answer');
              check(!$('.speech-tile:enabled'), 'spare piece');
            } else {
              check(!$('.speech-tile') && !$('.speech-model') && !$('.speech-tip'), 'recall has no answer bank');
              check(!$('#speak-scene').textContent.includes(value), 'hidden model');
            }
            next();
            check($('.speech-model strong').textContent === value, 'solution');
            if (pair === 'en-ja') check(line[3]===value?!$('.speech-reading'):$('.speech-reading')?.textContent===line[3], 'reading');
            fit();
            next();
          }
          if (index < units.length - 1) next();
        }
        choose(0);
        next();
        const extra = units[0].items[2][1].split('|').length;
        for (const button of [...document.querySelectorAll('.speech-tile')].slice(0, extra)) button.click();
        next();
        check($('.speech-attempt') && $('.speech-model'), 'alternate word order can be compared');
        return units.length;
      }, {units, pair});
      assert.equal(scenes, 10);
      await page.keyboard.press('Escape');
      await page.click('#start');
      const count = await page.evaluate(async ({pair, audience}) => {
        const $ = id => document.getElementById(id);
        const read = id => JSON.parse($(id).textContent);
        const active = LanguageCourseSelection.select(read('course-data'), read('focused-data'), audience, pair);
        const snapshot = () => [$('lesson-label'), $('question'), $('mistakes'), $('choices')].map(e => e.textContent).join('|');
        let count = 0;
        for (const [i, lesson] of active.lessons.entries()) {
          for (const q of lesson.prompts) {
            document.querySelector('[data-option-id="' + q.correctAnswerId + '"]').click();
            if (!$('speak-unit').hidden) throw new Error('Pending answer must not open practice');
            const deadline = performance.now() + 5000;
            while (!$('practice').hidden && document.querySelector('.choice').disabled) {
              if (performance.now() > deadline) throw new Error('Quiz did not advance');
              await new Promise(resolve => setTimeout(resolve, 1));
            }
          }
          const launch = $(i < active.lessons.length-1 ? 'speak-unit' : 'speak-end');
          if (!launch.hidden) throw new Error('Unrelated archived scene linked to Basic lesson ' + i);
          if (i < active.lessons.length-1) {
            const banner = $('unit-completion').getBoundingClientRect();
            const prompt = $('question').getBoundingClientRect();
            if (banner.bottom > prompt.top || prompt.bottom > innerHeight + 1) {
              throw new Error('Question obscured '+JSON.stringify({pair,lesson:i+1,banner:{top:banner.top,bottom:banner.bottom},prompt:{top:prompt.top,bottom:prompt.bottom,text:$('question').textContent},innerHeight,scrollY,focus:document.activeElement?.id,sticky:getComputedStyle($('unit-completion')).position,dialogOpen:$('speak-dialog').open,practiceHidden:$('practice').hidden,writingHidden:$('writing-panel').hidden}));
            }
          }
          count++;
        }
        return count;
      }, {pair, audience});
      assert.equal(count, 11);
      await page.click('#again');
      assert.equal(await page.isVisible('#speak-unit'), false);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
});
