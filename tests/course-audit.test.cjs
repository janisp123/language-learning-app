const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const engine = require('../core/engine.js');
const {select} = require('../core/course-selection.js');
const {course, html} = require('./runtime.cjs');
const focused = JSON.parse(html.match(/id="focused-data">([\s\S]*?)<\/script>/)[1]);
const audit = JSON.parse(execFileSync('python', ['tools/audit_courses.py', '--rows', '--archive-review'], {
  cwd: path.resolve(__dirname, '..'), encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
}));

test('every projected prompt and answer agrees with the built quiz across all presets and directions', () => {
  let index = 0;
  for (const direction of course.directions) {
    for (const audience of ['kids', 'adults', 'full']) {
      const current = audience === 'full' ? course : select(course, focused, audience, direction);
      let state = engine.start(current, direction);
      for (const lesson of current.lessons) {
        for (const prompt of lesson.prompts) {
          const shown = engine.question(current, state, () => .25);
          const [pair, preset, block, id, cue, options] = audit.rows[index++];
          assert.deepEqual([pair, preset, block, id, cue], [direction, audience, lesson.id, prompt.id, shown.text]);
          assert.equal(options[0][0], shown.correctId);
          assert.deepEqual(new Map(options), new Map(shown.options.map(o => [o.id, o.text])));
          state = engine.answer(current, state, shown, shown.correctId).state;
        }
      }
      assert.equal(state.phase, 'complete');
    }
  }
  assert.equal(index, audit.rows.length);
  assert.equal(index, 4970);
  assert.equal(audit.optionBindings, 19880);
  assert.equal(audit.questions, 630);
  assert.deepEqual(audit.unused, ['focus-s02']);
});

test('same-cue alternatives stay out of the same four choices', () => {
  assert.deepEqual(audit.competingInSameQuestion, []);
  // Apology and getting attention have distinct meanings despite the shared Russian cue.
  assert.ok(audit.multipleAnswersAcrossQuestions.some(([direction, cue, ids]) =>
    direction === 'ru-en' && cue === 'извините' && ids.includes('vocab-0005') && ids.includes('vocab-0266')));
  for (const [, , , question, , options] of audit.rows) {
    const ids = options.map(o => o[0]);
    if (question === 'focused-s02') assert.equal(ids[0], 'vocab-0002');
    if (question === 'basic-26-prompt-01') assert.ok(!ids.includes('vocab-0252'));
    if (question === 'basic-10-prompt-07') assert.ok(!ids.includes('vocab-0098'));
  }
});

test('the two optional speaking packs stay separate from graded and recorded concepts', () => {
  assert.equal(audit.audio.textBindings, 2308);
  assert.deepEqual(audit.speaking, {
    'en-ru': {preset: 'kids', units: 10, lines: 60, readings: 0},
    'en-ja': {preset: 'adults', units: 10, lines: 60, readings: 60},
  });
});
