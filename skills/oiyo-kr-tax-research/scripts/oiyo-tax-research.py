#!/usr/bin/env python3
"""Retrieve official Korean tax research evidence as JSON."""
import argparse
from datetime import date, datetime
import json
import os
import re
from urllib.error import URLError
from urllib.parse import parse_qsl, quote, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo


LAW_SITE = "https://www.law.go.kr"
MCP_URL = f"{LAW_SITE}/lawmcp"
NTS = "https://taxlaw.nts.go.kr/"
TRIBUNAL = "https://www.tt.go.kr/"
COURTS = "https://glaw.scourt.go.kr/"
MAX_RESPONSE = 4 * 1024 * 1024


class LookupError(Exception):
    pass


class NoRedirect(HTTPRedirectHandler):
    # The DRF credential belongs only to the exact government API origin.
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read(request):
    with build_opener(NoRedirect()).open(request, timeout=20) as response:
        content = response.read(MAX_RESPONSE + 1)
    if len(content) > MAX_RESPONSE:
        raise LookupError("공식 응답 크기 한도 초과. 조회 범위를 좁히세요.")
    return content


def official_mcp(name, arguments):
    # OPEN LAW MCP is stateless and returns JSON directly for tool invocations.
    payload = {"jsonrpc": "2.0", "id": 1, "method": "tools/call",
               "params": {"name": name, "arguments": arguments}}
    request = Request(MCP_URL, json.dumps(payload).encode(), {
        "Content-Type": "application/json", "Accept": "application/json, text/event-stream",
    })
    reply = json.loads(read(request))
    result = reply.get("result", {})
    if reply.get("id") != 1 or reply.get("error") or result.get("isError"):
        raise LookupError("법제처 MCP가 조회 오류를 반환했습니다.")
    blocks = result.get("content", [])
    if len(blocks) != 1 or blocks[0].get("type") != "text":
        raise LookupError("법제처 MCP 응답 형식을 확인할 수 없습니다.")
    data = json.loads(blocks[0]["text"])
    if not isinstance(data, dict) or data.get("오류") or data.get("error"):
        raise LookupError("법제처 MCP가 사용할 수 있는 조회 결과를 반환하지 않았습니다.")
    return data


def law_url(law_name):
    return f"{LAW_SITE}/법령/{quote(law_name, safe='')}"


def date_value(value):
    try:
        parsed = date.fromisoformat(value)
        if parsed.isoformat() == value:
            return parsed
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("YYYY-MM-DD 형식의 실제 날짜를 사용하세요.")


def digit(value):
    if re.fullmatch(r"[0-9]{1,12}", value):
        return value
    raise argparse.ArgumentTypeError("숫자 일련번호를 입력하세요.")


def short_text(value):
    if 0 < len(value.strip()) <= 120 and not any(ord(ch) < 32 for ch in value):
        return value.strip()
    raise argparse.ArgumentTypeError("120자 이내의 한 줄 법령명·사건번호·공개 검색어를 입력하세요.")


def official_date(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{8}", value):
        return None
    try:
        return date(int(value[:4]), int(value[4:6]), int(value[6:]))
    except ValueError:
        return None


def article_evidence(law, article, as_of, today):
    baseline = {"status": "history_unverified", "as_of": as_of.isoformat(),
                "official_web": law_url(law)}
    if as_of > today:
        return {**baseline, "status": "future_date", "next": "upcoming 명령과 부칙을 확인하세요."}

    data = official_mcp("get_law_as_of_date", {"law_name": law, "date": as_of.isoformat(),
                                               "no": article})
    version = data.get("적용버전") or {}
    # The MCP returned '시행 전' for a known 1985 version on 2026-12-03.
    # An absent timeline entry cannot prove that a historical law did not exist.
    effective = official_date(version.get("ef_yd"))
    end = official_date(version.get("다음_시행일자"))
    mst = str(version.get("mst", ""))
    if (official_date(data.get("기준일")) != as_of or effective is None or effective > as_of
            or (version.get("다음_시행일자") and (end is None or end <= as_of))
            or not re.fullmatch(r"[0-9]+", mst)
            or str(data.get("법령명", "")).replace(" ", "") != law.replace(" ", "")):
        return {**baseline, "provider_status": data.get("결과"),
                "next": "공식 웹의 연혁·부칙에서 해당 날짜의 시행본을 확인하세요."}

    source = f"{LAW_SITE}/LSW/lsInfoP.do?" + urlencode(
        {"lsiSeq": mst, "efYd": version["ef_yd"]})
    original = data.get("조문_원문")
    expected = f"제{article.replace('의', '조의')}" if "의" in article else f"제{article}조"
    article_effective = official_date(original.get("시행일자")) if isinstance(original, dict) else None
    body_matches = (isinstance(original, dict)
                    and (article_effective is None or article_effective <= as_of)
                    and str(original.get("조문", "")).replace(" ", "") == expected
                    and (original.get("본문") or original.get("항")))
    return {"status": "retrieved" if body_matches else "article_unverified",
            "as_of": as_of.isoformat(), "official_web": source, "version": version,
            "evidence": original if body_matches else None, "requires_supplement_review": True}


def safe_detail_link(value):
    parts = urlsplit(value)
    if (parts.scheme == "https" and parts.netloc in {"www.law.go.kr", "taxlaw.nts.go.kr", "www.tt.go.kr"}
            and all(key.lower() != "oc" for key, _ in parse_qsl(parts.query, keep_blank_values=True))):
        return value
    return ""


def xml_text(root):
    for parent in root.iter():
        for child in list(parent):
            if child.tag.endswith("링크"):
                child.text = safe_detail_link(child.text or "")
    return ET.tostring(root, encoding="unicode")


def drf_evidence(command, value, page):
    target, source = ("ntsCgmExpc", NTS) if command == "search-rulings" else ("ttSpecialDecc", TRIBUNAL)
    credential = os.environ.get("OIYO_LAW_API_OC", "").strip()
    if not credential:
        return {"status": "credential_required", "official_web": source,
                "next": "공식 웹에서 직접 조회하거나 승인된 OIYO_LAW_API_OC를 사용하세요."}
    is_search = command.startswith("search-")
    operation = "lawSearch" if is_search else "lawService"
    params = {"OC": credential, "target": target, "type": "XML"}
    params.update({"query": value, "page": page, "display": 10} if is_search else {"ID": value})
    response = read(Request(f"{LAW_SITE}/DRF/{operation}.do?" + urlencode(params)))
    root = ET.fromstring(response)
    if root.tag == "Response" or root.find("result") is not None:
        return {"status": "provider_rejected", "official_web": source,
                "next": "법제처 API 사용 승인·접속 장비 등록과 대상 서비스를 확인하세요."}
    if is_search:
        total = root.findtext("totalCnt") or root.findtext(".//totalCnt")
        if total is None or not total.isdecimal():
            raise LookupError("공동활용 API 목록 응답 형식을 확인할 수 없습니다.")
        status = "search_results" if int(total) else "no_results"
    else:
        number = root.findtext(".//특별행정심판재결례일련번호")
        if number != value or root.find(".//이유") is None:
            raise LookupError("요청한 조세심판원 재결 원문과 응답을 대조할 수 없습니다.")
        status = "retrieved"
    evidence = xml_text(root)
    # API-generated links can embed the OC. Strip non-official links above and
    # avoid surfacing a credential if another response field contains it.
    if credential in evidence:
        raise LookupError("공동활용 API가 인증값이 포함된 응답을 반환했습니다.")
    return {"status": status, "official_web": source, "evidence_xml": evidence}


def parser():
    command = argparse.ArgumentParser(description=__doc__)
    commands = command.add_subparsers(dest="command", required=True)
    article = commands.add_parser("article", help="현행 또는 기준일 조문과 시행본 링크")
    article.add_argument("law", type=short_text, help="공식 법령명")
    article.add_argument("article", help="조문 번호, 예: 61 또는 10의2")
    article.add_argument("--as-of", type=date_value)
    upcoming = commands.add_parser("upcoming", help="시행예정 자료")
    upcoming.add_argument("law", type=short_text)
    precedents = commands.add_parser("search-precedents", help="법원 판례 검색")
    precedents.add_argument("query", type=short_text)
    precedents.add_argument("--body", action="store_true")
    precedent = commands.add_parser("precedent", help="법원 판례 본문 조회")
    precedent.add_argument("id", type=digit)
    for name in ("search-tribunal", "search-rulings"):
        search = commands.add_parser(name, help="조세심판원 재결 또는 국세청 해석 목록 검색")
        search.add_argument("query", type=short_text)
        search.add_argument("--page", type=int, choices=range(1, 101), metavar="1-100", default=1)
    tribunal = commands.add_parser("tribunal", help="조세심판원 재결 원문 조회")
    tribunal.add_argument("id", type=digit)
    return command


def execute(args):
    if args.command == "article":
        today = datetime.now(ZoneInfo("Asia/Seoul")).date()
        return article_evidence(args.law, args.article, args.as_of or today, today)
    if args.command == "upcoming":
        evidence = official_mcp("get_upcoming_changes", {"law_name": args.law})
        return {"status": "provider_response", "official_web": law_url(args.law), "evidence": evidence}
    if args.command == "search-precedents":
        evidence = official_mcp("search_precedent", {"query": args.query, "full_text": args.body})
        if not isinstance(evidence.get("결과"), list):
            raise LookupError("판례 목록 응답을 확인할 수 없습니다.")
        status = "search_results" if evidence["결과"] else "no_results"
        return {"status": status, "official_web": COURTS, "evidence": evidence}
    if args.command == "precedent":
        evidence = official_mcp("get_precedent", {"prec_id": args.id})
        if str(evidence.get("prec_id")) != args.id:
            raise LookupError("요청한 판례와 응답 일련번호가 다릅니다.")
        source = safe_detail_link(evidence.get("출처", "")) or COURTS
        body = evidence.get("판례내용")
        return {"status": "retrieved" if body else "text_unavailable",
                "official_web": source, "evidence": evidence}
    return drf_evidence(args.command, getattr(args, "query", None) or args.id,
                        getattr(args, "page", 1))


def main():
    command = parser()
    args = command.parse_args()
    if args.command == "article" and not re.fullmatch(r"[1-9][0-9]{0,3}(?:의[1-9][0-9]?)?", args.article):
        command.error("조문 번호는 61 또는 10의2 형태여야 합니다.")
    try:
        result = execute(args)
    except (URLError, TimeoutError, OSError):
        result = {"status": "source_unavailable", "official_web": LAW_SITE,
                  "next": "공식 사이트에서 자료를 확인하세요."}
    except (LookupError, ET.ParseError, ValueError, TypeError, KeyError, AttributeError):
        result = {"status": "source_unverified", "official_web": LAW_SITE,
                  "next": "공식 원문과 조회 응답 형식을 확인하세요."}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["status"] in {"retrieved", "search_results", "no_results", "provider_response"} else 2


if __name__ == "__main__":
    raise SystemExit(main())
