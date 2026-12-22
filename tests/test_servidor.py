"""Run with python -m unittest discover -s tests from the project root."""
import unittest
from unittest.mock import patch

from servidor import Relay, TIMEOUT


class RoomTest(unittest.TestCase):
    def setUp(self):
        self.room = Relay(["http://127.0.0.1:8080/sala"])

    def post(self, path, local=False, **data):
        return self.room.exchange(path, data, local)

    def start(self):
        status, reply = self.post("/host", local=True)
        self.assertEqual(status, 200)
        return reply["key"]

    def test_only_local_host(self):
        self.assertEqual(self.post("/host")[0], 403)
        self.assertEqual(self.post("/play")[0], 503)
        key = self.start()
        self.assertEqual(self.post("/host", True)[0], 409)
        self.assertEqual(self.post("/stop", key=key)[0], 403)
        self.assertEqual(self.post("/host", True, key="wrong")[0], 410)
        self.post("/stop", True, key=key)
        self.assertEqual(self.post("/play")[0], 503)

    def test_separate_players_and_latest_frame(self):
        host = self.start()
        a, b = [self.post("/play", messages=[{"type":"join"}])[1]["key"] for _ in range(2)]
        self.assertNotEqual(a, b)
        queue = [{"key": a, "data": {"type": "frame", "id": n}} for n in range(2)]
        events = self.post("/host", True, key=host, out=queue)[1]["events"]
        self.assertEqual([e["key"] for e in events], [a, b])
        self.assertEqual(self.post("/play", key=b)[1]["messages"], [])
        self.assertEqual(self.post("/play", key=a)[1]["messages"], [{"type":"frame","id":1}])
        self.post("/leave", key=b)
        self.assertEqual(self.post("/host", True, key=host)[1]["events"], [{"key":b,"closed":True}])

    def test_timeout(self):
        with patch("servidor.time.monotonic", return_value=10) as clock:
            host = self.start()
            key = self.post("/play")[1]["key"]
            clock.return_value += TIMEOUT - 1
            self.post("/host", True, key=host)
            clock.return_value += 2
            self.assertEqual(self.post("/play", key=key)[0], 410)
            clock.return_value += TIMEOUT + 1
            self.assertEqual(self.post("/play")[0], 503)
            self.assertNotEqual(self.start(), host)

