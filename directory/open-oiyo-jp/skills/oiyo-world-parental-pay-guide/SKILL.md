---
name: oiyo-world-parental-pay-guide
description: Use when a parent asks how much they will get on maternity or parental leave, or in child benefit, in the UK (SMP, Child Benefit, High Income Child Benefit Charge), Japan (育児休業給付金, 出生後休業支援給付金, 児童手当) or Germany (Elterngeld, ElterngeldPlus, Kindergeld). Computes from official 2026 rates; does not check eligibility or file claims.
---

# Parental pay and child benefit (OIYO)

Every figure comes from the OIYO MCP tools listed under **OIYO MCP tools**; never answer an amount from memory. As-of date: the date each tool's answer gives. Page: OIYO Tools.

## Boundaries (always)

- General information. Do not file claims or applications; point to GOV UK, Hello Work or the Elterngeldstelle.
- Eligibility (service, earnings, insurance periods) is not checked: say so every time.
- Not computed: Geschwisterbonus, Mehrlingszuschlag, Partnerschaftsbonus, reductions for pay during leave in Japan, Shared Parental Pay splits.

## Steps

1. Identify the country and earnings before the leave (UK weekly average, JP 休業開始時賃金月額, DE monthly net).
2. Run the matching tool from **OIYO MCP tools** below with `{country: "UK"|"JP"|"DE", weeklyEarnings?, children?, adjustedNetIncome?, monthlyWage?, months?, support?, under3?, from3?, supported19to22?, netBefore?, netAfter?, taxableIncome?}`.
3. Answer in the user's language: the amounts, the rule and its `cite`, what was not checked, and a last line saying this is general information.

## Sources

GOV UK maternity pay, employer rates 2026 to 2027, Child Benefit, HICBC; MHLW 支給限度額 (令和8年8月1日) and 出生後休業支援給付; § 2 BEEG, Familienportal, Bundestag WD 8 - 3000 - 012/26, BMBFSFJ Kindergeld. Facts: parental-pay-facts-2026-11-22.md.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-jp`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `calculate_jp_child_allowance` | Japan 児童手当 per month: 15,000 yen under 3, 10,000 yen from 3 to 高校生年代, 30,000 yen from the third child (counted from the oldest, including… |
| `calculate_jp_childcare_leave_benefit` | Japan 育児休業給付金: 67% for 180 days then 50% of 休業開始時賃金月額, with the caps from 2026-08-01 (332,454 / 248,100 yen), and optional 出生後休業支援給付金… |

If none of them fits or the server can't be reached, don't calculate from memory; say which official office or OIYO Tools calculator to use instead.
