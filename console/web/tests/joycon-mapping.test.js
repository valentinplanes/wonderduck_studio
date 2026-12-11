import assert from 'node:assert/strict';
import test from 'node:test';
import { JOYCON_VIEWS } from '../src/joycon-mapping.js';

test('every Joy-Con view labels each control once in both languages', () => {
  assert.deepEqual(JOYCON_VIEWS.map(view => view.pad), ['dual', 'single_l']);
  for (const view of JOYCON_VIEWS) {
    assert.ok(view.zh.trim() && view.en.trim(), view.id);
    const ids = view.controls.map(control => control.id);
    assert.equal(new Set(ids).size, ids.length, `${view.id} repeats a control`);
    for (const control of view.controls) {
      assert.ok(control.zh.trim() && control.en.trim(), `${view.id}/${control.id} has an empty label`);
    }
    for (const language of ['zh', 'en']) {
      const actions = view.controls.filter(control => !control.unused).map(control => control[language]);
      assert.equal(new Set(actions).size, actions.length, `${view.id} repeats a ${language} action label`);
    }
  }
});
