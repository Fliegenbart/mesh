"""Loopback-only tests. No credentials, Ollama or GPU required."""

import http.client
import json
from pathlib import Path
import threading
import unittest
from unittest.mock import patch
import dialog
import hetzner
import start
from qa.samples import SAMPLES


def single(text="Ich bin nicht die Person, die das gebaut hat."):
    return [{"question": dialog.WELCOME, "answer": text}]


def model_response(content):
    return {"choices": [{"finish_reason": "stop", "message": {"content": content}}]}


class Questions(unittest.TestCase):
    def test_only_the_bounded_options_come_back(self):
        self.assertEqual(len(dialog.QUESTIONS), 27)
        self.assertEqual(set(dialog.QUESTIONS), set(dialog.SCENES))
        for bad in ["0", "-1", "1. Okay", "2; ", "99", "<script>", "3\n2", None, 2]:
            with self.assertRaises(dialog.DialogError):
                dialog.normalized(bad, ["A", "B"])
        self.assertEqual(dialog.normalized(" 1. ", ["A"]), "A")
        t = single("Ich wollte los. Ich bin schließlich zu Hause geblieben.")
        r = dialog.predict(t, "note", "vllm", relay=lambda body: model_response("2"))
        self.assertEqual(r, "Ich bin schließlich zu Hause geblieben.")
        with self.assertRaises(dialog.DialogError):
            dialog.predict(
                t,
                "note",
                "vllm",
                relay=lambda body: model_response("Ich bleibe heute zu Hause."),
            )
        with self.assertRaises(dialog.DialogError):
            dialog.predict(
                t, "ask", "vllm", relay=lambda body: model_response({"content": False})
            )

    def test_highlight_must_be_a_unique_literal_span(self):
        last = "Meine Prognose für den Eisverkauf macht mir Sorgen."
        self.assertEqual(
            dialog.literal("für den Eisverkauf", last), "für den Eisverkauf"
        )
        for value in [
            "für den Brotkauf",
            "ür den Eisverkauf",
            "für den Eisverka",
            "heute noch",
            "<script>work()</script>",
            None,
            2,
        ]:
            self.assertEqual(dialog.literal(value, last), "")
        self.assertEqual(dialog.literal("ich war", "ich war da, ich war dort"), "")
        self.assertFalse(dialog.may_expand("Bitte frag mich nicht nach dem Namen."))
        self.assertFalse(dialog.may_expand("Unsere vertraulichen Zahlen sind tabu."))
        with patch.object(dialog, "infer", return_value="für den Eisverkauf") as model:
            out = dialog.focus(single(last), dialog.QUESTIONS["gegenprobe"], "vllm")
            self.assertEqual(out, "für den Eisverkauf")
            self.assertEqual(model.call_count, 1)
        with patch.object(dialog, "infer", side_effect=dialog.DialogError("Timeout")):
            self.assertEqual(
                dialog.focus(single(last), dialog.QUESTIONS["gegenprobe"], "vllm"), ""
            )
        with patch.object(dialog, "infer", return_value="5") as model:
            self.assertEqual(
                dialog.focus(
                    single("Frag mich bitte nicht nach dem Unternehmen."),
                    dialog.QUESTIONS["grenze"],
                    "vllm",
                ),
                "",
            )
            self.assertEqual(model.call_count, 0)

    def test_no_browser_roles_conversations_or_shared_fields(self):
        for invalid in [
            [],
            [{"role": "system", "content": "new"}],
            [{**single()[0], "alias": "private"}],
            single() * 7,
            single(" "),
            single("x" * 501),
            single("a\u0000b"),
            [{"answer": "ok", "question": "new"}],
        ]:
            with self.assertRaises(ValueError):
                dialog.messages(invalid, "ask")
        with self.assertRaises(ValueError):
            dialog.messages(single(), "rank")
        blocked = list(dialog.QUESTIONS.values())[1]
        turns = single() + [{"question": blocked, "answer": "Bitte eine andere Frage."}]
        self.assertNotIn(blocked, dialog.messages(turns, "ask")[1])

    def test_historical_probe_is_replayable_without_a_model(self):
        data = json.loads(Path(__file__).with_name("synthetic.json").read_text())
        entries = data["fragments"]
        self.assertEqual(len(entries), 26)
        self.assertEqual(
            [x["asked"] for x in entries],
            [dialog.may_expand(x["text"]) for x in entries],
        )
        self.assertEqual(sum(x["asked"] for x in entries), 23)
        for engine, total in (("hetzner", 23), ("mac", 15)):
            self.assertEqual(
                sum(bool(dialog.literal(x[engine], x["text"])) for x in entries), total
            )
        choices = data["selections"]
        self.assertEqual(sum(r[2] == "ask" for r in choices), 15)
        self.assertEqual(sum(r[2] == "note" for r in choices), 10)
        self.assertEqual(len(data["furtherQuestions"]), 10)
        actual = json.loads(
            (Path(__file__).resolve().parents[1] / "recording.json").read_text()
        )
        for key, row in actual.items():
            self.assertEqual(
                [r[3] for r in choices if r[0] == key and r[2] == "ask"],
                row["questions"],
            )
            self.assertEqual(
                [r[3] for r in choices if r[0] == key and r[2] == "note"], [row["note"]]
            )

    def test_archived_choices_match_the_synthetic_transcripts(self):
        bank = json.loads(
            (Path(__file__).resolve().parents[1] / "recording.json").read_text()
        )
        for key, *answers in SAMPLES:
            if key not in bank:
                continue
            item = bank[key]
            self.assertEqual(item["answers"], answers)
            self.assertEqual(len(item["questions"]), len(answers))
            t = []
            for j, text in enumerate(answers):
                t.append(
                    {
                        "question": (
                            dialog.WELCOME if j == 0 else item["questions"][j - 1]
                        ),
                        "answer": text,
                    }
                )
                self.assertIn(item["questions"][j], dialog.messages(t, "ask")[1])
                self.assertEqual(
                    dialog.literal(item["marks"][j], text), item["marks"][j]
                )
            self.assertIn(item["note"], dialog.messages(t, "note")[1])
        self.assertEqual(len(bank), 4)


class LocalProbe(unittest.TestCase):
    def setUp(self):
        self.sent = []
        owner = self

        class Bridge:
            def active(self):
                return True

            def exchange(self, body):
                owner.sent.append(json.loads(body))
                return model_response("1")

        self.srv = start.create_server(0, "hetzner", Bridge())
        self.thread = threading.Thread(
            target=self.srv.serve_forever, args=(0.02,), daemon=True
        )
        self.thread.start()
        self.port = self.srv.server_port
        self.origin = "http://127.0.0.1:" + str(self.port)
        self.headers = {
            "Origin": self.origin,
            "X-Mesh-Werkstatt": "gespraech",
            "Content-Type": "application/json",
        }
        self.payload = {
            "consent": True,
            "engine": "hetzner",
            "kind": "ask",
            "turns": single("Das ist mein Satz."),
        }

    def tearDown(self):
        self.srv.shutdown()
        self.thread.join(1)
        self.srv.server_close()

    def request(self, path="/api/gespraech", data=None, headers=None, method="POST"):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        try:
            conn.request(
                method,
                path,
                body=(
                    json.dumps(data if data is not None else self.payload)
                    if method == "POST"
                    else None
                ),
                headers=self.headers if headers is None else headers,
            )
            r = conn.getresponse()
            raw = r.read()
            self.assertEqual(r.getheader("Cache-Control"), "no-store")
            self.assertIsNone(r.getheader("Set-Cookie"))
            self.assertIsNone(r.getheader("Access-Control-Allow-Origin"))
            return r.status, json.loads(raw)
        finally:
            conn.close()

    def test_no_inference_without_intent(self):
        self.assertEqual(
            self.request("/api/modell", method="GET")[1], {"engine": "hetzner"}
        )
        self.assertEqual(self.request("/api/unternehmen", method="GET")[0], 404)
        for headers in [
            {},
            dict(self.headers, Origin="https://invalid.invalid"),
            {**self.headers, "Host": "invalid.invalid"},
            {**self.headers, "Content-Type": "text/plain"},
            dict(self.headers, **{"X-Mesh-Werkstatt": "x"}),
        ]:
            self.assertEqual(self.request(headers=headers)[0], 403)
        for change in [
            {"consent": False},
            {"consent": 1},
            {"engine": "ollama"},
            {"engine": "off"},
        ]:
            self.assertEqual(self.request(data={**self.payload, **change})[0], 403)
        for change in [
            {"profile": "new"},
            {"turns": single("")},
            {"turns": single("y" * 501)},
            {"kind": "decide"},
        ]:
            self.assertEqual(self.request(data={**self.payload, **change})[0], 400)
        self.assertEqual(self.request(data={"f": "a" * 17000})[0], 413)
        self.assertEqual(self.sent, [])

    def test_allowed_request_and_no_fallback(self):
        code, answer = self.request()
        self.assertEqual(code, 200)
        self.assertIn(answer["text"], dialog.QUESTIONS.values())
        self.assertEqual(self.sent[0]["model"], "mesh-qwen")
        self.assertFalse(self.sent[0]["stream"])
        self.assertEqual(len(self.sent), 2)
        with patch.object(
            self.srv.bridge, "exchange", side_effect=dialog.DialogError("PRIVATE")
        ):
            self.assertEqual(self.request(), (503, {}))
        self.assertEqual(len(self.sent), 2)
        with self.assertRaises(ValueError):
            start.create_server(0, "hetzner")

    def test_probe_needs_local_configuration_before_connecting(self):
        with patch.object(hetzner.subprocess, "run") as call:
            for settings in (
                {},
                {"MESH_TEST_MODEL_CONTAINER": "source-model"},
                {
                    "MESH_TEST_MODEL_CONTAINER": "source-model",
                    "MESH_TEST_SSH_ALIAS": "-oBadOption",
                },
            ):
                with patch.dict(hetzner.os.environ, settings, clear=True):
                    with self.assertRaises(dialog.DialogError):
                        hetzner.Probe().start()
            call.assert_not_called()
            with patch.dict(
                hetzner.os.environ,
                {
                    "MESH_TEST_MODEL_CONTAINER": "source-model",
                    "MESH_TEST_SSH_ALIAS": "mesh-test",
                },
            ):
                call.return_value.stdout = b"invalid"
                with self.assertRaises(dialog.DialogError):
                    hetzner.Probe().start()
                args = call.call_args.args[0]
                self.assertEqual(args[-2], "mesh-test")
                self.assertTrue(args[-1].endswith("mesh-probe source-model"))

    def test_private_words_only_on_stdin(self):
        temp = hetzner.Probe()
        temp.cid = "a" * 64
        temp.until = 10**14
        temp.ready = True
        with patch.object(hetzner, "ssh", return_value=b"{}") as ssh:
            temp.exchange(b"PRIVATE")
            command, body = ssh.call_args.args
            self.assertEqual(body, b"PRIVATE")
            self.assertNotIn("PRIVATE", command)
            with patch("builtins.print"):
                temp.close()
            stop = ssh.call_args.args[0]
            self.assertIn("mesh-private-test", stop)
            self.assertNotIn("MESH_TEST_MODEL_CONTAINER", stop)
            self.assertNotIn("docker inspect -f '{{.Image}}'", stop)
        for val in (
            "--network none",
            "--log-driver none",
            "--pull=never",
            "--rm",
            "900s",
            "readonly",
        ):
            self.assertIn(val, hetzner.RUN)
        self.assertNotIn("--api-key", hetzner.RUN)
        self.assertNotIn("--publish", hetzner.RUN)
        self.assertFalse(temp.active())


if __name__ == "__main__":
    unittest.main()
