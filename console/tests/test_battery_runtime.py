import unittest

from app.robot.battery import BatteryRuntime, lipo_percent


class BatteryRuntimeTest(unittest.TestCase):
    def test_projects_a_steady_drain_and_waits_for_enough_history(self):
        b = BatteryRuntime()
        self.assertIsNone(b.update(0, 60))
        result = None
        for t in range(10, 601, 10):  # 1 % per minute for 10 min
            result = b.update(t, 60 - t / 60)
        self.assertEqual(result, 50)

    def test_flat_charge_and_recharge_give_no_estimate(self):
        b = BatteryRuntime()
        for t in range(0, 601, 10):
            r = b.update(t, 40)
        self.assertIsNone(r)
        self.assertIsNone(b.update(610, 90))  # charged: history restarts
        self.assertEqual(len(b.samples), 1)

    def test_lipo_percent(self):
        self.assertEqual(lipo_percent(8.4), 100.0)
        self.assertEqual(lipo_percent(6.0), 0.0)
        self.assertAlmostEqual(lipo_percent(7.66), 50.0)
        self.assertIsNone(lipo_percent(None))


if __name__ == "__main__":
    unittest.main()
