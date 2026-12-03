#!/usr/bin/env python3
"""Expose the existing OPEN LAW article validator as a local MCP tool."""
from datetime import date, datetime
from pathlib import Path
import re
from runpy import run_path
from typing import Any
from urllib.error import URLError
from zoneinfo import ZoneInfo

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations

research = run_path(str(Path(__file__).with_name("oiyo-tax-research.py")))
server = FastMCP(
    "oiyo-kr-tax-research",
    instructions=(
        "Use formal Korean statute names, article numbers, and reference dates. "
        "When a historical version cannot be verified, follow the official_web link. "
        "Check supplementary provisions before applying a retrieved article to a case."
    ),
)


@server.tool(
    structured_output=True,
    annotations=ToolAnnotations(
        readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=True
    ),
)
def lookup_kr_tax_article(law: str, article: str, as_of: date) -> dict[str, Any]:
    """Check a Korean statute article against the official version as of YYYY-MM-DD.

    Use a formal law name and an article number like 68 or 95의2. Inputs are sent
    to the Ministry of Government Legislation. Return retrieval status, official
    link, and text when confirmed. Send statute names only in the law argument.
    """
    law = law.strip()
    if not re.fullmatch(r"[가-힣 ]{1,70}(?:법|시행령|시행규칙)", law):
        raise ValueError("공식 법령명만 입력하세요.")
    if not re.fullmatch(r"[1-9][0-9]{0,3}(?:의[1-9][0-9]?)?", article):
        raise ValueError("조문 번호는 68 또는 95의2 형태여야 합니다.")

    today = datetime.now(ZoneInfo("Asia/Seoul")).date()
    try:
        return research["article_evidence"](law, article, as_of, today)
    except (URLError, TimeoutError, OSError):
        status = "source_unavailable"
    except (research["LookupError"], ValueError, TypeError, KeyError, AttributeError):
        status = "source_unverified"
    return {
        "status": status,
        "as_of": as_of.isoformat(),
        "official_web": research["law_url"](law),
        "next": "국가법령정보센터 원문과 해당일 시행본을 확인하세요.",
    }


if __name__ == "__main__":
    server.run(transport="stdio")
