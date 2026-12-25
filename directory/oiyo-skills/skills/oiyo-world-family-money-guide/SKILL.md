---
name: oiyo-world-family-money-guide
description: Use when someone asks about child benefit (US Child Tax Credit, German Kindergeld, Canada child benefit, Australian Family Tax Benefit A, French allocations familiales), student loan repayments (US RAP, Japan JASSO income-linked, German BAföG) or caps on medical costs (US ACA out-of-pocket maximum, Japan 高額療養費 from Aug 2026, German Zuzahlung Belastungsgrenze). Computes from official pages; does not check eligibility or file claims.
---

# Family money: child benefit, student loans, medical cost caps (OIYO)

Every figure comes from the OIYO MCP tools listed under **OIYO MCP tools**; never answer an amount from memory. As-of dates: `CHILD_BENEFIT_AS_OF` and `LOANS_MEDICAL_AS_OF` in the two libs. Pages: OIYO Tools and their linked country pages.

## Boundaries (always)

- General information. Do not apply, file or appeal for anyone; point to the IRS, Familienkasse, CRA, Services Australia, CAF, the loan servicer, JASSO, the Bundesverwaltungsamt or the health insurer.
- Eligibility is not checked: say so every time.
- Not computed: Australian FTB taper (a range is returned), French majoration pour âge, provincial child benefits, Japanese 70+ bands and 世帯合算, German allowances for dependants (the user enters them from their Krankenkasse).
- UK and Korean student loans and UK/JP child benefit have their own OIYO tools; say so instead of guessing.

## Steps

1. Identify the topic (`child`, `studentLoan`, `medical`), the country and the inputs the lib names.
2. Run the matching tool from **OIYO MCP tools** below, e.g. `{"topic":"studentLoan","country":"us","agi":60000,"dependents":1}` or `{"topic":"medical","country":"jp","band":"u","totalMedicalCost":1000000}`.
3. Answer in the user's language: the amount, each item's `text` and `cite`, what was not checked, and a last line saying this is general information.

## Sources

IRS Rev. Proc. 2025-32; BMBFSFJ Kindergeld; CRA CCB; DSS rates list 1 July 2026; CAF barème; Edfinancial and Illinois AG on RAP; JASSO 所得連動返還方式; Deutsches Studierendenwerk BAföG FAQ 01/2026; HealthCare (US Marketplace) out-of-pocket maximum; 港区 令和8年8月 高額療養費; BMG Belastungsgrenze.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching OIYO Tools page instead.
