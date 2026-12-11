// The pack is a 2S LiPo (7.4 V 2200 mAh, charged to 8.4 V). Same curve as robotd's
// duck_control::battery_percent, applied here because the shown voltage can come from the
// servos directly rather than from robotd's health reading.
const LIPO_CELL_CURVE = [[3.30, 0], [3.60, 10], [3.70, 20], [3.75, 30], [3.79, 40], [3.83, 50],
  [3.87, 60], [3.92, 70], [4.00, 80], [4.10, 90], [4.20, 100]];

export function batteryPercent(volts) {
  if (!Number.isFinite(volts) || volts <= 0) return null;
  const cell = volts / 2;
  if (cell <= LIPO_CELL_CURVE[0][0]) return 0;
  for (let i = 1; i < LIPO_CELL_CURVE.length; i++) {
    const [v1, p1] = LIPO_CELL_CURVE[i], [v0, p0] = LIPO_CELL_CURVE[i - 1];
    if (cell <= v1) return Math.round(p0 + (cell - v0) / (v1 - v0) * (p1 - p0));
  }
  return 100;
}

export function batteryText(volts, runtimeMinutes) {
  const percent = batteryPercent(volts);
  let text = `${volts.toFixed(1)} V`;
  if (percent !== null) text += ` · ${percent}%`;
  if (Number.isFinite(runtimeMinutes)) {
    text += runtimeMinutes >= 60 ? ` · ~${Math.floor(runtimeMinutes / 60)} h ${runtimeMinutes % 60} min` : ` · ~${runtimeMinutes} min`;
  }
  return text;
}
