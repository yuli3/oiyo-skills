# Open OIYO Skills (directory edition)

Guide skills for law, tax, labor and everyday-life questions in South Korea and eleven other places (Japan, the United States, the United Kingdom, France, Spain, Germany, mainland China, Taiwan, Singapore, Canada and Australia). Each skill asks the questions that change the answer first, then gives deadlines, statute citations, estimates and the free official help line. Numbers and dates come only from the read-only OIYO calculator MCP server, never from the model's memory.

These skills give general information and estimates. They are not legal, tax, labor or immigration advice, and they never file, sign or submit anything for the user.

## What this plugin runs, sends and fetches

- **Runs:** nothing on your computer. This edition contains Markdown and JSON files only.
- **Connects to:** one remote MCP server, `oiyo-calculations` at `https://api-oiyo.861106.workers.dev/mcp` (the same server as `https://api.oiyo.net/mcp`). It needs no account or key and has read-only calculator tools.
- **Sends:** only the figures and dates a skill passes to a calculator tool, such as a salary, a date of leaving a job or a purchase price. The server returns the result and does not store tool inputs. It keeps aggregate request counts (path, time, client software name) for up to 90 days. See the [privacy policy](https://api.oiyo.net/privacy).
- **Links:** answers point to the matching page on tools.oiyo.net and to official government sites. Nothing is fetched until the user opens a link.

## Skills (42)

- **Korea (Korean):** `oiyo-kr-law-guide` (18 fields of Korean law), `kr-tax-advisor`, `oiyo-kr-benefits-navigator`, `oiyo-business-strategist`, `oiyo-kr-life-desk`, `oiyo-ai-company-builder` (small-business AI adoption and AI-native company blueprint)
- **Korea (English):** `oiyo-korea-expat-guide` for foreign residents
- **Country tax guides in the local language:** Japan, the US, the UK, France, Spain, mainland China, Taiwan, Germany and Singapore
- **Cross-country guides:** job ending, tenancy, consumer cancellation, inheritance, civil claims, employer cost, company calendar, e-invoicing, tax residency, take-home pay, withholding, corporate tax, home purchase, late payment, parental pay, the 2027 tax season, immigration points, money when living abroad, 35 local rules, financial planning, small-business VAT, labor practice, court fees, fresh start, tax records and the nine-country law intake

## Differences from the full edition

The full edition in the [same repository](https://github.com/yuli3/oiyo-skills) also bundles local calculators. This edition contains the same skills as text only and leaves out three that need local code: `oiyo-motion-studio` (video rendering), `oiyo-second-brain-setup` (writes a folder kit) and `oiyo-kr-tax-research` (a separate law database server). Bank and card statement conversion in `kr-tax-advisor` is also only in the full edition.

## License

CC BY 4.0. Support: [api.oiyo.net/support](https://api.oiyo.net/support).
