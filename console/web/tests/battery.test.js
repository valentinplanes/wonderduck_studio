import test from 'node:test';
import assert from 'node:assert/strict';
import { batteryPercent, batteryText } from '../src/battery.js';

test('LiPo curve: ends, middle, garbage', () => {
  assert.equal(batteryPercent(8.4), 100);
  assert.equal(batteryPercent(6.5), 0);
  assert.equal(batteryPercent(7.66), 50);
  assert.equal(batteryPercent(NaN), null);
});

test('battery text with and without a runtime estimate', () => {
  assert.equal(batteryText(7.66, null), '7.7 V · 50%');
  assert.equal(batteryText(7.66, 42), '7.7 V · 50% · ~42 min');
  assert.equal(batteryText(7.66, 75), '7.7 V · 50% · ~1 h 15 min');
});
