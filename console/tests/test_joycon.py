import json
from http.server import ThreadingHTTPServer
from pathlib import Path
import sys
import tempfile
import threading
from types import SimpleNamespace
import unittest
from urllib.error import HTTPError
from urllib.request import ProxyHandler, Request, build_opener

import server as server_module
from server import Handler


STUB = '''
calls = []
def status():
    return {"joycons": [], "pad": "none"}
def pair(seconds=60):
    calls.append(("pair", seconds))
    return {"paired": None, "side": None, "error": None}
def connect(address, seconds=20):
    calls.append(("connect", address))
    return {"connected": True, "error": None}
def forget(address):
    calls.append(("forget", address))
    return {"removed": True, "error": None}
'''


class JoyconRouteTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        root = Path(folder.name)
        (root / "scripts").mkdir()
        (root / "scripts/joycon.py").write_text(STUB, encoding="utf-8")
        sys.modules.pop("joycon", None)
        self.addCleanup(sys.modules.pop, "joycon", None)
        self.addCleanup(lambda: str(root / "scripts") in sys.path and sys.path.remove(str(root / "scripts")))

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        server.studio = True
        server.controller = SimpleNamespace(token="session", demo=False)
        server.robot_root = root
        server.supports_joycon = True
        self.server = server
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{server.server_port}"
        self.opener = build_opener(ProxyHandler({}))

    def call(self, path, data=None, *, token="session"):
        headers = {"Content-Type": "application/json", "X-Console-Token": token,
                   "X-Console-Client": "test", "X-Studio-Workspace": "network"}
        request = Request(self.url + path, headers=headers,
                          data=None if data is None else json.dumps(data).encode())
        try:
            with self.opener.open(request, timeout=2) as response:
                return response.status, json.load(response)
        except HTTPError as error:
            with error:
                return error.code, json.load(error)

    def test_routes(self):
        self.assertEqual(self.call("/api/joycon"), (200, {"joycons": [], "pad": "none"}))
        self.assertEqual(self.call("/api/joycon", token="stale")[0], 403)
        self.assertEqual(self.call("/api/joycon/pair", {"seconds": 500})[0], 200)
        self.assertEqual(self.call("/api/joycon/connect", {"address": "aa:bb:cc:dd:ee:ff"})[0], 200)
        self.assertEqual(self.call("/api/joycon/forget", {"address": "../etc"})[0], 400)
        self.assertEqual(self.call("/api/joycon/pair", {"seconds": True})[0], 400)
        self.assertEqual(sys.modules["joycon"].calls, [("pair", 120), ("connect", "aa:bb:cc:dd:ee:ff")])

        with server_module.JOYCON_PAIRING:
            self.assertEqual(self.call("/api/joycon/pair", {})[0], 409)

        self.server.supports_joycon = False
        self.assertEqual(self.call("/api/joycon")[0], 404)
        self.assertEqual(self.call("/api/joycon/forget", {"address": "aa:bb:cc:dd:ee:ff"})[0], 404)


if __name__ == "__main__":
    unittest.main()
