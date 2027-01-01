(function (root) {
  'use strict';
  function create(document, pack, player) {
    const $ = id => document.getElementById(id);
    player = player || root.LanguageAudio.create(pack, src => {
      const media = $('audio-media'); media.src = src; return media;
    });
    let labels, prompt = null, activeQuestion = null, generation = 0, correcting = false;
    function reset() {
      generation++; correcting = false; player.stop(); prompt = null; activeQuestion = null;
      $('question-replay').hidden = true;
      $('question-replay').disabled = true;
      $('question-audio-error').textContent = '';
    }
    function localize(source) {
      labels = pack.ui[source];
    }
    function question(shown) {
      reset(); activeQuestion = shown;
      const clip = pack.clips[shown.source]?.[shown.conceptId];
      if (!labels || !pack.directions.includes(shown.source + '-' + shown.target) || !clip || clip.text !== shown.text) return;
      prompt = {id:shown.conceptId, language:shown.source, text:clip.text};
      const button = $('question-replay');
      const label = labels.prompt + ': ' + shown.text;
      button.setAttribute('aria-label', label); button.title = label;
      button.hidden = false; button.disabled = false;
      void replay();
    }
    async function play(binding) {
      if (!binding) return;
      const ticket = ++generation;
      $('question-audio-error').textContent = '';
      const failed = () => { if (ticket === generation) $('question-audio-error').textContent = labels.error; };
      const result = await player.play(binding.id, binding.language, binding.text, failed);
      if (ticket === generation && result === false) $('question-audio-error').textContent = labels.error;
    }
    function replay() { if (!correcting) return play(prompt); }
    async function selected(shown) {
      if (activeQuestion !== shown) return null;
      if (!labels || !pack.directions.includes(shown.source + '-' + shown.target)) return false;
      const answer = shown.options.find(item => item.id === shown.correctId);
      if (!answer) return false;
      const ticket = ++generation;
      correcting = true; player.stop();
      $('question-replay').disabled = true;
      $('question-audio-error').textContent = '';
      const failed = () => { if (ticket === generation) $('question-audio-error').textContent = labels.error; };
      const result = await player.playToEnd(answer.id,shown.target,answer.text,failed);
      if (ticket !== generation || result === null) return null;
      if (result !== true) failed();
      correcting = false;
      return result;
    }
    async function correct(shown, correctText, onRound = () => {}) {
      if (activeQuestion !== shown) return null;
      if (!labels || !pack.directions.includes(shown.source + '-' + shown.target)) return false;
      const answer = shown.options.find(item => item.id === shown.correctId);
      if (!answer || answer.text !== correctText) return false;
      const ticket = ++generation;
      correcting = true; player.stop();
      $('question-replay').disabled = true;
      $('question-audio-error').textContent = '';
      const failed = () => { if (ticket === generation) $('question-audio-error').textContent = labels.error; };
      for (let round = 1; round <= 3; round++) {
        if (ticket !== generation) return null;
        onRound(round);
        for (const binding of [{id:shown.conceptId,language:shown.source,text:shown.text}, {id:shown.correctId,language:shown.target,text:correctText}]) {
          const result = await player.playToEnd(binding.id,binding.language,binding.text,failed);
          if (ticket !== generation || result === null) return null;
          if (result !== true) { failed(); correcting = false; return false; }
        }
      }
      correcting = false;
      return true;
    }
    function option(shown, answer, button) {
      const clip = pack.clips[shown.target]?.[answer.id];
      const available = labels && pack.directions.includes(shown.source + '-' + shown.target) &&
        shown.options.some(item => item.id === answer.id && item.text === answer.text) && clip && clip.text === answer.text;
      button.disabled = !available;
      const label = (available ? labels.answer : labels?.unavailable) + ': ' + answer.text;
      button.setAttribute('aria-label', label); button.title = label;
      button.addEventListener('click', () => {
        if (button.disabled || correcting || activeQuestion !== shown) return;
        return play({id:answer.id, language:shown.target, text:answer.text});
      });
    }
    // Writing uses the exact existing target clip, with the same cancellation player.
    function writingWord(shown) {
      const answer=shown?.options.find(item=>item.id===shown.correctId);
      if(!answer||!pack.directions.includes(shown.direction))return Promise.resolve(false);
      return player.playToEnd(answer.id,shown.target,answer.text);
    }
    function writingReading(language,reading) {
      const clips=pack.clips[language]||{},generated='writing:'+reading;
      const id=clips[generated]?.text===reading?generated:Object.keys(clips).find(key=>clips[key].text===reading);
      return id?player.playToEnd(id,language,reading):Promise.resolve(false);
    }
    // Speech practice hears the exact pinned source-side meaning only after
    // recognition has ended. The caller advances only on playToEnd true.
    function speakingMeaning(shown) {
      if(!shown||!pack.directions.includes(shown.direction))return Promise.resolve(false);
      return player.playToEnd(shown.conceptId,shown.source,shown.text);
    }
    function conversationTile(language,text,onError) {
      return player.play('sentence:'+text,language,text,onError);
    }
    function conversationLine(language,text,onError) {
      return player.playToEnd('dialogue:'+text,language,text,onError);
    }
    function stopConversation() { player.stop(); }
    $('question-replay').addEventListener('click', replay);
    return {localize, question, option, selected, correct, reset, writingWord, writingReading, speakingMeaning, conversationTile, conversationLine, stopConversation};
  }
  const api = {create};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LanguageAudioView = api;
})(globalThis);
