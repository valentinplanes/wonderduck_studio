"""Remaining battery runtime, measured: how fast the charge falls, projected to empty.

There is no current sensor, so the draw is inferred from robotd's battery percentage over the
last minutes (least-squares slope). The bus voltage sags with load, so the estimate needs a few
minutes of samples and moves as the robot switches between walking and standing.
"""
from collections import deque

# 2S LiPo (7.4 V 2200 mAh, 8.4 V full); same curve as duck_control::battery_percent and the
# web's battery.js, applied to the voltage so an older robotd's linear percent cannot skew it.
LIPO_CELL_CURVE = ((3.30, 0), (3.60, 10), (3.70, 20), (3.75, 30), (3.79, 40), (3.83, 50),
                   (3.87, 60), (3.92, 70), (4.00, 80), (4.10, 90), (4.20, 100))


def lipo_percent(volts):
    if not isinstance(volts, (int, float)) or volts <= 0:
        return None
    cell = volts / 2
    if cell <= LIPO_CELL_CURVE[0][0]:
        return 0.0
    for (v0, p0), (v1, p1) in zip(LIPO_CELL_CURVE, LIPO_CELL_CURVE[1:]):
        if cell <= v1:
            return p0 + (cell - v0) / (v1 - v0) * (p1 - p0)
    return 100.0

WINDOW_S = 15 * 60
MIN_SPAN_S = 10 * 60  # a stand→walk voltage step looks like a steep drain over a short window
SAMPLE_EVERY_S = 10
MAX_MINUTES = 600


class BatteryRuntime:
    def __init__(self):
        self.samples = deque()

    def update(self, now, percent):
        """Record a reading (monotonic seconds, %); return estimated minutes left, or None."""
        if not isinstance(percent, (int, float)) or not 0 <= percent <= 100:
            return self.estimate()
        if self.samples and percent > self.samples[-1][1] + 3:
            self.samples.clear()  # charged or swapped
        if not self.samples or now - self.samples[-1][0] >= SAMPLE_EVERY_S:
            self.samples.append((now, float(percent)))
        while self.samples and now - self.samples[0][0] > WINDOW_S:
            self.samples.popleft()
        return self.estimate()

    def estimate(self):
        if len(self.samples) < 6 or self.samples[-1][0] - self.samples[0][0] < MIN_SPAN_S:
            return None
        n = len(self.samples)
        mt = sum(t for t, _ in self.samples) / n
        mp = sum(p for _, p in self.samples) / n
        var = sum((t - mt) ** 2 for t, _ in self.samples)
        slope = sum((t - mt) * (p - mp) for t, p in self.samples) / var  # %/s
        if slope >= -1e-4:  # not measurably discharging (resting, charging)
            return None
        return round(min(MAX_MINUTES, self.samples[-1][1] / -slope / 60))
