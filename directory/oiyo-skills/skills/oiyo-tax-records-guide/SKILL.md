---
name: oiyo-tax-records-guide
description: Guide US sole proprietors, Japanese 個人事業主 and UK sole traders through collecting sales, expenses and filing records from their own tax portals and original providers. Use for IRS transcripts and 1099-K, e-Tax and マイナポータル, HMRC Self Assessment and Making Tax Digital, or month-end document checklists.
---

# OIYO Small-Business Tax Records

Confirm the country, business type and reporting period. US, Japan and UK guides apply to individuals operating their own businesses. Ask about any relevant state or local scope before giving US state or local guidance.

Use [the official-source collection guides](references/records.json). Use the user's language and retain the portal labels they will see. Provide the relevant government link with each step.

1. Explain which records the owner can retrieve from the tax portal. The owner signs in and retrieves their own records. Keep credentials, one-time codes and tax identification numbers out of the conversation.
2. List separately the records to collect from the bank, card processor, sales platform, POS or supplier. Ask for the same business, dates and currency across sources. Distinguish transaction dates, payment dates and settlement dates.
3. Reconcile gross sales, discounts, refunds, fees and net payout. Treat a bank deposit or tax-portal summary as reconciliation evidence when it represents transactions already recorded. Keep unsettled items and discrepancies visible. Match purchases to invoices or receipts and distinguish credit card payments from the underlying card transactions.
4. Return a checklist showing source, period, what the user should obtain and what remains missing. Continue to the appropriate country tax skill for calculation scope and filing calendars. The owner verifies any forms and submits through the official service or authorized software.

The guide works with public links and de-identified figures. See [installation and examples](README.md).

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `check_uk_making_tax_digital` | UK Making Tax Digital for Income Tax: whether qualifying income (self-employment plus property, before expenses) passes £50,000, £30,000… |
| `get_jp_tax_calendar` | Japanese sole proprietor tax deadlines for a year: income tax return and payment for the previous year (3/15, filing from 2/16, NTA… |
| `get_uk_tax_calendar` | UK deadlines for a tax year (taxYear 2025 = 2025-26): tell HMRC by 5 October if new to Self Assessment, paper return 31 October, online… |
| `get_us_tax_calendar` | US federal tax deadlines for a tax year: Form 1040 (April 15 of the next year), Form 4868 extension (October 15), 1040-ES estimated tax… |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching tools.oiyo.net page instead.
