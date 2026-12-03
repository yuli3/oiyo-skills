import contextlib
from datetime import date
import importlib.util
import io
import json
from pathlib import Path
import unittest
from unittest.mock import patch
from urllib.error import URLError


SPEC = importlib.util.spec_from_file_location(
    "oiyo_tax_research", Path(__file__).with_name("oiyo-tax-research.py"))
research = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(research)
TODAY = date(2026, 12, 3)


def law_reply():
    return {
        "법령명": "국세기본법",
        "기준일": "20261101",
        "적용버전": {"mst": "289999", "ef_yd": "20261002", "다음_시행일자": None},
        "조문_원문": {"조문": "제68조", "본문": "제68조(청구기간)", "항": [{"내용": "예시"}]},
    }


class LookupTests(unittest.TestCase):
    def article(self, data, article="68", as_of=date(2026, 11, 1)):
        with patch.object(research, "official_mcp", return_value=data):
            return research.article_evidence("국세기본법", article, as_of, TODAY)

    def test_article_source_is_pinned_to_version(self):
        result = self.article(law_reply())
        self.assertEqual(result["status"], "retrieved")
        self.assertIn("lsiSeq=289999&efYd=20261002", result["official_web"])
        self.assertTrue(result["requires_supplement_review"])

    def test_as_of_never_promotes_missing_history(self):
        result = self.article({"결과": "시행 전", "법령명": "국세기본법", "기준일": "19851101"},
                              as_of=date(1985, 11, 1))
        self.assertEqual(result["status"], "history_unverified")
        self.assertEqual(result["provider_status"], "시행 전")
        self.assertNotIn("evidence", result)

    def test_rejects_incorrect_date_law_or_expired_version(self):
        for field, value in (("기준일", "20261102"), ("법령명", "국세징수법"),
                             ("적용버전", {"mst": "289999", "ef_yd": "20261002",
                                        "다음_시행일자": "20261101"})):
            with self.subTest(field=field):
                reply = law_reply()
                reply[field] = value
                self.assertEqual(self.article(reply)["status"], "history_unverified")

    def test_rejects_future_requests_before_call(self):
        with patch.object(research, "official_mcp") as mcp:
            result = research.article_evidence("국세기본법", "68", date(2027, 1, 1), TODAY)
        self.assertEqual(result["status"], "future_date")
        mcp.assert_not_called()

    def test_rejects_wrong_article_and_later_article_effective_date(self):
        self.assertEqual(self.article(law_reply(), "61")["status"], "article_unverified")
        response = law_reply()
        response["조문_원문"]["시행일자"] = "20261102"
        self.assertEqual(self.article(response)["status"], "article_unverified")

    def test_article_branch_matches_official_spelling(self):
        response = law_reply()
        response["조문_원문"]["조문"] = "제68조의2"
        self.assertEqual(self.article(response, "68의2")["status"], "retrieved")

    def test_decodes_json_rpc_text_payload(self):
        message = {"id": 1, "result": {"content": [{"type": "text", "text": '{"ok":true}'}]}}
        with patch.object(research, "read", return_value=json.dumps(message).encode()) as read:
            self.assertEqual(research.official_mcp("get_article", {"no": 68}), {"ok": True})
            self.assertEqual(read.call_args.args[0].full_url, research.MCP_URL)

    def test_provider_errors_do_not_leak_payload(self):
        with patch.object(research, "read", return_value=b'{"id":1,"error":{"message":"hidden"}}'):
            with self.assertRaisesRegex(research.LookupError, "^법제처 MCP가 조회 오류"):
                research.official_mcp("get_article", {})

    def test_precedent_without_body_links_to_nts(self):
        source = "https://taxlaw.nts.go.kr/qt/USEQTA002P.do?ntstDcmId=200000000000024376"
        with patch.object(research, "official_mcp", return_value={"prec_id": "625819", "출처": source}):
            result = research.execute(research.parser().parse_args(["precedent", "625819"]))
        self.assertEqual(result["status"], "text_unavailable")
        self.assertEqual(result["official_web"], source)

    def test_drf_without_credentials_gives_official_web(self):
        with patch.dict(research.os.environ, {"OIYO_LAW_API_OC": ""}), patch.object(research, "read") as read:
            result = research.drf_evidence("search-rulings", "증여", 1)
        self.assertEqual(result["status"], "credential_required")
        self.assertEqual(result["official_web"], research.NTS)
        read.assert_not_called()

    def test_drf_handles_http_200_provider_rejection(self):
        with patch.dict(research.os.environ, {"OIYO_LAW_API_OC": "dummy_oc"}), patch.object(
                research, "read", return_value=b"<Response><result>rejected</result></Response>"):
            result = research.drf_evidence("search-tribunal", "증여", 1)
        self.assertEqual(result["status"], "provider_rejected")

    def test_drf_preserves_official_links_and_strips_credential_urls(self):
        reply = """<Search><totalCnt>1</totalCnt>
        <법령해석상세링크>https://taxlaw.nts.go.kr/qt/USEQTA002P.do?ntstDcmId=123</법령해석상세링크>
        <내부링크>https://www.law.go.kr/DRF/lawService.do?%4fC=dummy_oc</내부링크></Search>"""
        with patch.dict(research.os.environ, {"OIYO_LAW_API_OC": "dummy_oc"}), patch.object(
                research, "read", return_value=reply.encode()):
            result = research.drf_evidence("search-rulings", "증여", 1)
        self.assertIn("ntstDcmId=123", result["evidence_xml"])
        self.assertNotIn("dummy_oc", result["evidence_xml"])

    def test_source_unavailable_for_dns_and_timeout_is_structured(self):
        output = io.StringIO()
        with patch("sys.argv", ["lookup", "article", "국세기본법", "68"]), patch.object(
                research, "read", side_effect=URLError("private detail")), contextlib.redirect_stdout(output):
            self.assertEqual(research.main(), 2)
        self.assertEqual(json.loads(output.getvalue())["status"], "source_unavailable")
        self.assertNotIn("private detail", output.getvalue())


if __name__ == "__main__":
    unittest.main()
