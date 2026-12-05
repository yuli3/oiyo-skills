# Small-business tax records — US, Japan and UK

Use this guide to find filing records in your own tax account and collect the underlying sales and expense records from your providers.

```sh
npx skills add yuli3/oiyo-skills --skill oiyo-tax-records-guide
```

The skill can be used on its own. To expose the same guides as a local read-only MCP tool, install [uv](https://docs.astral.sh/uv/) and run one command from the installed skill directory.

```sh
codex mcp add oiyo-tax-records -- uv run --script "$PWD/scripts/records-mcp.py"
claude mcp add oiyo-tax-records -- uv run --script "$PWD/scripts/records-mcp.py"
gemini mcp add oiyo-tax-records -- uv run --script "$PWD/scripts/records-mcp.py"
grok mcp add oiyo-tax-records -- uv run --script "$PWD/scripts/records-mcp.py"
```

For a web assistant, give it the published guide link and a question such as “I am a UK sole trader. Which documents should I download from HMRC, my bank and my payment provider for this quarter?” The tool takes only a country code. The user signs in to official portals themselves. Checklists and reconciliation instructions are provided as guidance. Retain your original records with your business.
