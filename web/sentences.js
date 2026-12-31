// Optional conversation practice. Does not read or advance the scored quiz.
(function (root) {
  'use strict';
  function shuffled(pieces, random = Math.random) {
    const tiles = pieces.slice();
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    if (tiles.every((word, i) => word === pieces[i])) tiles.push(tiles.shift());
    return tiles;
  }
  function localVoice(voices, lang) {
    return voices.find(v => v.localService === true && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  }
  // Even a two-piece answer requires choosing the right words, not just reversing the tiles.
  function withExtra(answer, alternative) {
    const key = text => text.replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
    const extra = alternative.find(word => !answer.some(value => key(value) === key(word)));
    return extra ? [...answer, extra] : answer;
  }
  function create(document, {playTile, playLine, stopTile} = {}) {
    const $ = id => document.getElementById('speak-' + id);
    const dialog = $('dialog'), scene = $('scene'), picker = $('unit-list');
    const data = document.getElementById('sentence-data')?.textContent;
    if (!data || !dialog?.showModal) return null;
    const packs = JSON.parse(data);
    let lang, units, unit, step, voiceLine, tileGeneration=0;
    const node = (tag, text, cls) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    };
    const target = (tag, text, cls) => {
      const el = node(tag, text, cls);
      el.lang = lang;
      return el;
    };
    const button = (label, click, cls = 'quiet') => {
      const el = node('button', label, cls);
      el.type = 'button';
      el.addEventListener('click', click);
      return el;
    };
    const pieces = item => (item[4]||item[1]).split('|');
    const shownPieces = item => item[1].split('|');
    const join = values => values.join(lang === 'ja' ? '' : ' ');
    function pattern() {
      const tip = node('p', '', 'speech-tip');
      // Mark target-language examples even inside English guidance.
      const targetScript = lang === 'ja' ? /([ぁ-んァ-ヺー一-龯々]+)/u : /([а-яё]+(?: [а-яё]+)*)/iu;
      units[unit].tip.split(targetScript).forEach((part, index) => {
        tip.append(index % 2 ? target('strong', part) : part);
      });
      return tip;
    }
    const stop = () => {
      tileGeneration++;
      stopTile?.();
      if (voiceLine) {
        voiceLine = null;
        root.speechSynthesis?.cancel();
      }
      $('status').textContent = '';
    };
    function pronounceTile(value) {
      if (!playTile) return;
      stop();
      const ticket=tileGeneration;
      const unavailable=()=>{if(ticket===tileGeneration) $('status').textContent='Recording unavailable. You can still build the sentence.';};
      Promise.resolve(playTile(lang,value,unavailable)).then(result=>{if(result===false) unavailable();},unavailable);
    }
    function listen(line) {
      stop();
      if(playLine){
        const ticket=tileGeneration;
        const unavailable=()=>{if(ticket===tileGeneration){$('status').textContent='Recording unavailable. Tap Listen to retry.';$('status').scrollIntoView({block:'nearest'});}};
        Promise.resolve(playLine(lang,line,unavailable)).then(result=>{if(result===false)unavailable();},unavailable);
        return;
      }
      const unavailable = () => {
        $('status').textContent = 'No local voice available for this language. You can still practise aloud.';
        $('status').scrollIntoView({block:'nearest'});
      };
      try {
        const speech = root.speechSynthesis;
        const voice = localVoice(speech?.getVoices() || [], lang);
        if (!voice || !root.SpeechSynthesisUtterance) return unavailable();
        const utterance = new root.SpeechSynthesisUtterance(line);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.9;
        utterance.onerror = () => { if (voiceLine === utterance) unavailable(); };
        utterance.onend = () => { if (voiceLine === utterance) voiceLine = null; };
        voiceLine = utterance;
        speech.speak(utterance);
      } catch {
        voiceLine = null;
        unavailable();
      }
    }
    function model(item) {
      const text = join(shownPieces(item)), original=join(pieces(item));
      const box = node('div', '', 'speech-model');
      box.append(target('strong', text));
      if (item[3]&&item[3]!==text) box.append(target('span', item[3], 'speech-reading'));
      const play = button('Listen', () => listen(original));
      play.setAttribute('aria-label', 'Listen to “' + item[0] + '” on this device');
      box.append(play);
      return box;
    }
    function line(item) {
      const box = node('section', '', 'speech-line');
      box.append(node('p', item[2], 'small'), node('h3', item[0]), model(item));
      return box;
    }
    function actions(...buttons) {
      const row = node('div', '', 'speech-actions');
      row.append(...buttons);
      return row;
    }
    function showStep(next) {
      step = next;
      stop();
      scene.replaceChildren();
      const items = units[unit].items;
      const title = node('h3', [
        'Read both parts aloud', 'Build a sentence · 1 of 2', 'Build a sentence · 2 of 2',
        'Say it from memory · 1 of 2', 'Say it from memory · 2 of 2', 'Make it your own'
      ][step], 'eyebrow');
      title.tabIndex = -1;
      scene.append(title);
      if (step === 0) {
        scene.append(line(items[0]), line(items[1]), pattern(),
          button('Build a sentence', () => showStep(1), 'primary'));
      } else if (step < 5) {
        const item = items[step + 1];
        const prompt = node('div', '', 'speech-prompt');
        prompt.append(node('p', item[2], 'small'), node('h3', item[0]));
        scene.append(prompt);
        if (step < 3) build(item);
        else recall(item);
      } else {
        scene.append(node('p', 'Say both parts of the conversation without looking back.'),
          node('p', items[0][0], 'speech-line'), node('p', items[1][0], 'speech-line'),
          node('p', units[unit].challenge || 'Change the time, the place or one other detail. Say both lines again.', 'speech-tip'));
        const again = button('Practise again', () => showStep(0));
        const forward = unit + 1 < units.length
          ? button('Next conversation', () => choose(unit + 1), 'primary')
          : button('Finish practice', () => dialog.close(), 'primary');
        scene.append(actions(again, forward));
      }
      title.focus({preventScroll:true});
      dialog.scrollTop = 0;
    }
    function solution(item, attempt, shownAttempt=attempt) {
      const answer = node('section', '', 'speech-solution');
      const matched = attempt === join(pieces(item));
      const heading = node('h3', matched ? 'That matches. Say it aloud.' : 'One way to say it');
      heading.tabIndex = -1;
      if (attempt && !matched) {
        answer.append(node('p', 'Your line', 'small'), target('p', shownAttempt, 'speech-attempt'));
      }
      answer.append(heading, model(item), pattern(),
        actions(button('Try again', () => showStep(step)), button(step === 4 ? 'Use it in a conversation' : 'Next line', () => showStep(step + 1), 'primary')));
      scene.append(answer);
      (answer.querySelector('.speech-attempt') || heading).scrollIntoView({block:'center'});
      heading.focus({preventScroll:true});
    }
    function recall(item) {
      scene.append(node('p', 'Say the whole line aloud before you look. Compare your words with the example. Your voice is never recorded.'));
      const hint = target('p', '', 'speech-hint');
      hint.setAttribute('role', 'status');
      const row = actions(button('First words', () => { hint.textContent = shownPieces(item)[0] + ' …'; }),
        button('Show example', () => { row.remove(); hint.remove(); solution(item); }, 'primary'));
      scene.append(hint, row);
    }
    function build(item) {
      const answer = pieces(item);
      const other = units[unit].items[step === 1 ? 3 : 2];
      const pool = shuffled(withExtra(answer, pieces(other)));
      const visible=new Map([...pieces(other).map((value,i)=>[value,shownPieces(other)[i]]),...answer.map((value,i)=>[value,shownPieces(item)[i]])]);
      const display=value=>visible.get(value)??value;
      const order = [];
      const board = node('div');
      const tray = node('div', '', 'speech-tiles');
      const assembled = target('p', '', 'speech-built');
      assembled.setAttribute('aria-live', 'polite');
      const hint = node('p', '', 'speech-hint');
      hint.setAttribute('role', 'status');
      const words = () => order.map(i => pool[i]);
      const undo = button('Undo', () => {
        stop();
        const tile = tray.children[order.pop()];
        update();
        tile.focus();
      });
      const check = button('Compare', () => {
        stop();
        board.remove();
        solution(item, join(words()),join(words().map(display)));
      }, 'primary');
      const help = button('Hint', () => {
        const attempt = words();
        const i = answer.findIndex((value, index) => value !== attempt[index]);
        if (i < 0) hint.textContent = 'Ready to compare.';
        else {
          hint.textContent = 'For this pattern, piece ' + (i + 1) + ' is ';
          hint.append(target('strong', display(answer[i])));
        }
      });
      function update() {
        assembled.textContent = join(words().map(display));
        hint.textContent = '';
        undo.disabled = !order.length;
        check.disabled = order.length !== answer.length;
        Array.from(tray.children).forEach((el, i) => { el.disabled = !check.disabled || order.includes(i); });
      }
      for (const [i, value] of pool.entries()) {
        const tile = button(display(value), () => {
          order.push(i);
          update();
          pronounceTile(value);
          (tray.querySelector('button:enabled') || check).focus();
        }, 'quiet speech-tile');
        tile.lang = lang;
        tray.append(tile);
      }
      update();
      board.append(node('p', 'Choose ' + answer.length + ' pieces in order, then say your line aloud.'), assembled, tray, hint, actions(undo, help, check));
      scene.append(board);
    }
    function choose(index) {
      unit = index;
      picker.value = String(index);
      showStep(0);
    }
    function open(index) {
      if (!units || dialog.open) return;
      // Only offer this after correction playback and the quiz transition have finished.
      document.getElementById('audio-media')?.pause();
      picker.replaceChildren();
      units.forEach((topic, i) => {
        const option = node('option', (i + 1) + ' · ' + topic.title);
        option.value = String(i);
        picker.append(option);
      });
      dialog.showModal();
      choose(index);
    }
    function clear() {
      if (dialog.open) dialog.close();
      $('unit').hidden = $('end').hidden = true;
    }
    function select(pair, audience) {
      clear();
      const pack = packs[pair];
      units = pack?.audience === audience ? pack.units : null;
      $('start').hidden = !units;
      if (!units) return;
      lang = pair.split('-')[1];
      $('title').textContent = lang === 'ja' ? 'Japanese in anime' : 'Everyday Russian';
      $('start').textContent = lang === 'ja' ? 'Practise anime dialogue' : 'Build Russian sentences';
    }
    function offer(index, complete) {
      if (!units || !units[index]) return;
      const el = $(complete ? 'end' : 'unit');
      el.textContent = 'Speak · ' + units[index].title;
      el.onclick = () => open(index);
      el.hidden = false;
      // Enlarging the sticky banner can cover a question that already had focus.
      if (!complete) document.getElementById('question').scrollIntoView({block:'center'});
    }
    $('start').addEventListener('click', () => open(0));
    $('close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      stop();
      scene.replaceChildren();
      picker.replaceChildren();
    });
    picker.addEventListener('change', () => choose(Number(picker.value)));
    return {select, clear, offer};
  }
  const api = {create, shuffled, localVoice, withExtra};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LanguageSentences = api;
})(globalThis);
