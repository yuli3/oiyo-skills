"""Verify the installed server through the SDK's stdio transport."""
import os
from pathlib import Path
import sys
import unittest

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

SERVER = Path(__file__).with_name("oiyo-tax-mcp.py")


class TaxMcpTest(unittest.IsolatedAsyncioTestCase):
    async def test_tool_contract_and_input_validation(self):
        params = StdioServerParameters(command=sys.executable, args=[str(SERVER)])
        async with stdio_client(params) as (receive, send):
            async with ClientSession(receive, send) as session:
                info = await session.initialize()
                self.assertEqual(info.serverInfo.name, "oiyo-kr-tax-research")
                tools = (await session.list_tools()).tools
                self.assertEqual([tool.name for tool in tools], ["lookup_kr_tax_article"])
                tool = tools[0]
                self.assertTrue(tool.annotations.readOnlyHint)
                self.assertFalse(tool.annotations.destructiveHint)
                invalid = await session.call_tool(tool.name, {
                    "law": "https://example.org", "article": "68", "as_of": "2026-11-01"
                })
                self.assertTrue(invalid.isError)

    @unittest.skipUnless(os.getenv("OIYO_TAX_LIVE_TEST") == "1", "official network check")
    async def test_official_recent_and_unverified_historical_cases(self):
        params = StdioServerParameters(command=sys.executable, args=[str(SERVER)])
        async with stdio_client(params) as (receive, send):
            async with ClientSession(receive, send) as session:
                await session.initialize()
                for article, reference, expected in [
                    ("68", "2026-11-01", "retrieved"),
                    ("61", "1985-11-01", "history_unverified"),
                ]:
                    result = await session.call_tool("lookup_kr_tax_article", {
                        "law": "국세기본법", "article": article, "as_of": reference
                    })
                    self.assertFalse(result.isError)
                    self.assertEqual(result.structuredContent["status"], expected)
                    self.assertEqual(result.structuredContent["as_of"], reference)
                    self.assertTrue(result.structuredContent["official_web"].startswith(
                        "https://www.law.go.kr/"))


if __name__ == "__main__":
    unittest.main()
