const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html=fs.readFileSync('dist/language-learning-test.html','utf8');
const {shuffled, localVoice, withExtra} = require('../web/sentences.js');
const packs = JSON.parse(html.match(/id="sentence-data">([\s\S]*?)<\/script>/)[1]);
const audio = JSON.parse(html.match(/id="audio-data">([\s\S]*?)<\/script>/)[1]);

test('both Basic courses have ten dialogues with new prompts, meaningful choices and no missing readings', () => {
  assert.deepEqual(Object.keys(packs).sort(), ['en-ja', 'en-ru']);
  for (const [direction, {units, audience}] of Object.entries(packs)) {
    const japanese = direction === 'en-ja';
    const clips = audio.clips[direction.split('-')[1]];
    const used = new Set(), full = new Set();
    assert.equal(audience, 'basic');
    assert.equal(units.length, 10);
    const originals=require('../content/sentences/' + direction + '.json');
    if(!japanese)assert.deepEqual(units, originals);
    else for(const [index,u] of units.entries()){
      assert.equal(u.title,originals[index].title);assert.equal(u.challenge,originals[index].challenge);assert.doesNotMatch(u.tip,/[\p{Script=Han}\p{Script=Katakana}]/u);
      for(const [i,item] of u.items.entries()){const original=originals[index].items[i];assert.equal(item[0],original[0]);assert.equal(item[2],original[2]);assert.equal(item[4],original[1]);assert.equal(item[1].replaceAll('|',''),item[3]);assert.doesNotMatch(item[1],/[\p{Script=Han}\p{Script=Katakana}]/u);}
    }
    for (const {items} of units) {
      assert.equal(items.length, 6);
      assert.equal(new Set(items.map(item => item[1].replaceAll('|', ''))).size, 6);
      for (const item of items) {
        const line=(item[4]||item[1]).split('|').join(japanese?'':' ');full.add('dialogue:'+line);
        assert.equal(clips['dialogue:'+line]?.text,line);
        assert.match(clips['dialogue:'+line].src,/^data:audio\/mpeg;base64,/);
        assert.match(item[1], japanese ? /[ぁ-んァ-ヺ一-龯]/u : /[а-яё]/iu);
        if (japanese) {
          assert.doesNotMatch(item[1], /[a-z]/i);
          assert.match(item[3], /[ぁ-んァ-ヺ]/u);
        } else assert.ok(item[1].replaceAll('|', ' ').split(' ').length <= 12);
      }
      for (const i of [2, 3]) {
        const answer = (items[i][4]||items[i][1]).split('|');
        const tiles = withExtra(answer, (items[5-i][4]||items[5-i][1]).split('|'));
        if(japanese){const mapping=new Map([...items[5-i][4].split('|').map((x,k)=>[x,items[5-i][1].split('|')[k]]),...answer.map((x,k)=>[x,items[i][1].split('|')[k]])]);assert.equal(new Set(tiles.map(x=>mapping.get(x))).size,new Set(tiles).size);}
        assert.equal(tiles.length, answer.length + 1);
        for (const tile of tiles) {
          used.add('sentence:'+tile);
          assert.equal(clips['sentence:'+tile]?.text,tile);
          assert.match(clips['sentence:'+tile].src,/^data:audio\/mpeg;base64,/);
        }
        for (const value of [0, .3, .9, .999]) {
          const pool = shuffled(tiles, () => value);
          assert.notDeepEqual(pool.slice(0, answer.length), answer);
          assert.deepEqual(pool.slice().sort(), tiles.slice().sort());
        }
      }
    }
    assert.deepEqual(Object.keys(clips).filter(id=>id.startsWith('sentence:')).sort(),[...used].sort());
    assert.equal(full.size,60);assert.deepEqual(Object.keys(clips).filter(id=>id.startsWith('dialogue:')).sort(),[...full].sort());
  }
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
test('a learner can build, recall and return to the exact quiz in both courses', {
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
      await page.click('.speech-model button');
      const first=(units[0].items[0][4]||units[0].items[0][1]).split('|').join(pair==='en-ja'?'':' ');
      assert.deepEqual(await page.evaluate(() => window.spoken), []);
      assert.equal(await page.locator('#audio-media').getAttribute('src'),audio.clips[pair.split('-')[1]]['dialogue:'+first].src);
      assert.match(await page.textContent('#speak-status'), /Recording unavailable/);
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
          const launch = $(i < 9 ? 'speak-unit' : 'speak-end');
          if (!launch.hidden) throw new Error('Unrelated archived scene linked to Basic lesson ' + i);
          if (i < 9) {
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
      assert.equal(count, 10);
      await page.click('#again');
      assert.equal(await page.isVisible('#speak-unit'), false);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
});
