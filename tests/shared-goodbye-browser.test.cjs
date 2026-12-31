const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs'),http=require('node:http');let chromium;try{({chromium}=require('playwright'));}catch{}
test('Basic no uses canonical English/Russian text, existing audio and stable report IDs',{
 skip:!chromium||!fs.existsSync('/usr/bin/chromium')?'Optional Chromium unavailable':false
},async()=>{
 const server=http.createServer((_q,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync('dist/language-learning-test.html'));});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:900}});await page.goto('http://127.0.0.1:'+server.address().port);await page.click('#start');await page.locator('[data-option-id="vocab-0006"]').click();await page.waitForFunction(()=>document.getElementById('progress').value===1);
  assert.equal(await page.locator('#question').innerText(),'no');assert.equal(await page.locator('[data-option-id="vocab-0007"]').innerText(),'нет');assert.ok(!(await page.locator('.choice').allTextContents()).includes('До встречи'));
  assert.ok(await page.evaluate(()=>document.getElementById('audio-media').src===JSON.parse(document.getElementById('audio-data').textContent).clips.en['vocab-0007'].src));
  await page.locator('[data-option-id="vocab-0007"]').locator('..').locator('.answer-replay').click();assert.equal(await page.locator('#progress').getAttribute('value'),'1');
  assert.ok(await page.evaluate(()=>document.getElementById('audio-media').src===JSON.parse(document.getElementById('audio-data').textContent).clips.ru['vocab-0007'].src));
  await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedFarewell=text;}}});});await page.click('#report-open');await page.selectOption('#report-type','answer');await page.selectOption('#report-answer','vocab-0007');await page.fill('#report-proposal','нет');await page.click('#report-copy');await page.waitForFunction(()=>!!window.copiedFarewell);
  const report=await page.evaluate(()=>window.copiedFarewell);for(const text of ['Question ID: basic100-prompt-002','Question concept ID: vocab-0007','Answer ID: vocab-0007','Question (en): no','Original text (ru): нет','Content version: '+'basic100-2026-12-31-family'])assert.ok(report.includes(text),text);
  await page.keyboard.press('Escape');await page.locator('[data-option-id="vocab-0007"]').click();assert.ok(await page.evaluate(()=>document.getElementById('audio-media').src===JSON.parse(document.getElementById('audio-data').textContent).clips.ru['vocab-0007'].src));await page.waitForFunction(()=>document.getElementById('progress').value===2);
  assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
 }finally{await browser.close();server.close();}
});
