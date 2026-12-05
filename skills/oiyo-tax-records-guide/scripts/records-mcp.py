# /// script
# requires-python = ">=3.11"
# dependencies = ["mcp==1.28.0"]
# ///
"""Return public record-collection guidance through local STDIO."""
import json
from pathlib import Path
from typing import Any, Literal
from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations

server = FastMCP("oiyo-tax-records")
records = Path(__file__).resolve().parents[1] / "references" / "records.json"


@server.tool(
    structured_output=True,
    annotations=ToolAnnotations(
        readOnlyHint=True, destructiveHint=False, idempotentHint=True, openWorldHint=False
    ),
)
def get_oiyo_tax_records_guide(country: Literal["us", "jp", "uk"]) -> dict[str, Any]:
    """Guide a business owner to official tax portal records and their original sales and expense sources."""
    return {"country": country, **json.loads(records.read_text(encoding="utf-8"))[country]}


if __name__ == "__main__":
    server.run(transport="stdio")
