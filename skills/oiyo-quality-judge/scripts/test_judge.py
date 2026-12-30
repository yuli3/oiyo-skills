import json
import unittest
from pathlib import Path

import judge

R = judge.load(judge.RUBRICS)
T = judge.load(judge.TASTE)


def doc_card(**kw):
    c = judge.new_card("document", R, "plan")
    c["hard"] = {k: True for k in c["hard"]}
    c["judged"] = {k: 90 for k in c["judged"]}
    c["maker"], c["judge"] = "claude:writer", "claude:fresh-eye"
    c.update(kw)
    return c


class JudgeTest(unittest.TestCase):
    def test_tables_valid(self):
        self.assertEqual(judge.check(R, T), [])

    def test_pass(self):
        r = judge.score(doc_card(), R, T)
        self.assertEqual((r["verdict"], r["total"]), ("pass", 90.0))

    def test_self_judged_capped(self):
        r = judge.score(doc_card(judge=""), R, T)
        self.assertEqual(r["total"], 70.0)
        self.assertEqual(r["verdict"], "fail")

    def test_unchecked_hard_blocks(self):
        c = doc_card()
        c["hard"]["HG-fact"] = None
        r = judge.score(c, R, T)
        self.assertIn("HG-fact", r["hard_missing"])
        self.assertNotEqual(r["verdict"], "pass")

    def test_third_round_shelved(self):
        c = doc_card(round=3)
        c["judged"]["plain"] = 50
        self.assertEqual(judge.score(c, R, T)["verdict"], "shelved")

    def test_unknown_asset_is_40(self):
        self.assertEqual(judge.tier_of("art", "mystery-tool", T), "unknown")
        self.assertEqual(T["tier_score"]["unknown"], 40)
        t = json.loads(json.dumps(T))
        t["art"]["items"] = {"film-a": {"mystery-tool": "good"}}
        self.assertEqual(judge.tier_of("art", "mystery-tool", t, "film-a"), "good")

    def test_video_auto_rows(self):
        c = judge.new_card("short-video", R, "s1")
        c.update(maker="a:x", judge="b:y", tiers={"voice": "none", "music": "licensed-library", "sfx": "cc0", "art": "own-photo"},
                 metrics={"width": 1080, "height": 1920, "fps": 30, "vcodec": "h264", "acodec": "aac", "duration_s": 20,
                          "lufs": -14.0, "true_peak_db": -0.5, "onset_s": 0, "longest_silence_s": 0, "tail_drop_db": 10,
                          "longest_still_s": 0, "black_s": 0})
        c["hard"] = {k: True for k in c["hard"]}
        c["judged"] = {k: 90 for k in c["judged"]}
        r = judge.score(c, R, T)
        self.assertIn("H-peak", r["hard_failed"])  # -0.5 dBTP > -1.0
        self.assertEqual(next(x for x in r["criteria"] if x["id"] == "assets")["score"], 100)

    def test_panel(self):
        votes = [{"vote": "pass"}] * 5 + [{"vote": "fail", "flip": "글자 키우기"}]
        p = judge.panel({"votes": votes})
        self.assertEqual((p["verdict"], p["judge_score"], p["what_would_flip"]), ("pass", 100, ["글자 키우기"]))
        self.assertEqual(judge.panel({"votes": [{"vote": "pass"}] * 4 + [{"vote": "fail"}] * 2})["judge_score"], 70)
        self.assertEqual(judge.panel({"votes": [{"vote": "pass"}] * 3 + [{"vote": "fail"}] * 3})["judge_score"], 40)

    def test_map_score(self):
        self.assertEqual(judge.map_score(-14, {"band": [-15, -13], "zero_at": 4}), 100)
        self.assertEqual(judge.map_score(-19, {"band": [-15, -13], "zero_at": 4}), 0)
        self.assertEqual(judge.map_score(2.0, {"max": 1.0, "zero_at": 3.0}), 50)


if __name__ == "__main__":
    unittest.main()
