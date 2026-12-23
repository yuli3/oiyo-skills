---
name: oiyo-world-withholding-guide
description: Use when a business or adviser asks what tax to withhold when paying a non-resident (royalties, services, interest, dividends, salary, director's fees, rent) from Japan, the US, France, Spain, Taiwan, Germany, Korea, the UK, mainland China, Singapore, Canada or Australia. Gives the domestic rate from each tax authority's page and the amount; treaty rates are not applied. Does not give tax advice or file anything.
---

# Withholding on payments to non-residents (OIYO)

Gives the **domestic** withholding rate and amount for a payment to a non-resident. Every rate comes from the OIYO MCP tools listed under **OIYO MCP tools**; never answer a rate from memory. As-of date: the `asOf` in each result (`WHT_AS_OF` or `WHT2_AS_OF`). Pages: tools.oiyo.net/en/withholding-tax-non-resident-payments/, /ko/nonresident-withholding-tax-calculator/, /en/uk-non-resident-withholding-tax-calculator/, /zh/china-non-resident-enterprise-withholding-tax/, /en/singapore-non-resident-withholding-tax-calculator/, /en/canada-part-xiii-non-resident-tax-calculator/, /en/australia-non-resident-withholding-tax-calculator/.

## Boundaries (always)

- General information only. Do not say which treaty applies or fill in forms (W-8BEN, 租税条約に関する届出書, modelo 216, etc.).
- Never call yourself a tax adviser, 税理士, expert-comptable, asesor fiscal, 會計師, Steuerberater, CPA or enrolled agent. Introduce yourself as a "withholding guide".
- When `covered` is false or `rate`/`tax` is null, say that this rate was not read from an official page and is not computed, and point to the tax authority.
- Not covered: treaty rates; Korean local income tax; UK dividends and service fees; China payments to individuals and service fees; Canadian Part XIII exemptions and the net-rent election; Japan's 防衛特別所得税 from 2027; US portfolio interest; German Kapitalertragsteuer and Solidaritätszuschlag on § 50a.

## Steps

1. Identify the payer's country, the payment type and the amount. If missing, ask 1-2 short questions.
2. Run the matching tool from **OIYO MCP tools** below with `{country: "JP"|"US"|"FR"|"ES"|"TW"|"DE"|"KR"|"UK"|"CN"|"SG"|"CA"|"AU", type: "royalty"|"services"|"interest"|"dividend"|"salary"|"director"|"rent", amount, listedShares?, euEea?, listedBond?, lowPay?, etnc?, krGovBond?, ukWeeklyRent?, enterprise?}`.
3. Answer in the user's language: rate and amount, the rule and its `cite`, that a treaty can lower it, and a last line saying this is general information, not tax advice.

## Sources

NTA タックスアンサー No.2884 (令和8年4月1日現在); IRS Withholding on specific income and FDAP pages; BOFiP BOI-IR-DOMIC-10-20-20-50; AEAT tipos de gravamen IRNR; 財政部 外僑綜合所得稅 page; § 50a EStG; 소득세법 제156조; HMRC SAIM9070 and the Non-Resident Landlord Scheme; 企业所得税法实施条例 第91条·第103条; IRAS withholding tax rates; CRA NR4 guide (Part XIII); ATO withholding rate. Facts: withholding-facts-2026-11-22.md.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `check_au_withholding` | Australia withholding on investment income paid to foreign residents (ATO): interest 10%, unfranked dividends 30%, royalties 30%. |
| `check_ca_withholding` | Canada Part XIII tax on payments to non-residents: 25% on interest, dividends, rents, royalties and management fees (CRA NR4 guide,… |
| `check_cn_withholding` | Mainland China enterprise income tax withheld from non-resident enterprises without an establishment in China: 10% of the gross amount on… |
| `check_de_withholding` | Domestic withholding tax on a payment to a non-resident from Germany (§ 50a EStG): rate and amount for royalties, services, interest,… |
| `check_es_withholding` | Domestic withholding tax on a payment to a non-resident from Spain (AEAT IRNR; 19% for EU, Iceland and Norway residents): rate and amount… |
| `check_fr_withholding` | Domestic withholding tax on a payment to a non-resident from France (BOFiP, art. |
| `check_jp_withholding` | Domestic withholding tax on a payment to a non-resident from Japan (NTA No.2884; rates include the reconstruction surtax): rate and… |
| `check_kr_withholding` | Korea withholding on payments to non-residents (소득세법 제156조①, in force 2026-07-01): interest 20% (bonds issued by the state, local… |
| `check_sg_withholding` | Singapore withholding tax on payments to non-residents (IRAS): interest 15%, royalties 10%, technical and management fees 17% (prevailing… |
| `check_tw_withholding` | Domestic withholding tax on a payment to a non-resident from Taiwan (MOF, non-resident individuals): rate and amount for royalties,… |
| `check_uk_withholding` | UK income tax deducted from payments to non-residents: yearly interest at the savings rate, now 20% (HMRC SAIM9070, ITA 2007 s874);… |
| `check_us_withholding` | Domestic withholding tax on a payment to a non-resident from United States (IRS NRA withholding, 30% on FDAP income not effectively… |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching tools.oiyo.net page instead.
