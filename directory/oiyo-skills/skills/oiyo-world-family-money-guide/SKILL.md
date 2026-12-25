---
name: oiyo-world-family-money-guide
description: Use when someone asks about child benefit (US Child Tax Credit, German Kindergeld, Canada child benefit, Australian Family Tax Benefit A, French allocations familiales, Spanish complemento de ayuda para la infancia, China's 育儿补贴, Taiwan's 育兒津貼, Singapore's SG Child Support Package), student loan repayments (US RAP, Japan JASSO income-linked, German BAföG, China's 国家助学贷款, Taiwan's 就學貸款, Canada Student Loans with the Repayment Assistance Plan, France's prêt étudiant garanti par l'État, Singapore's MOE Tuition Fee Loan), caps on medical costs (US ACA out-of-pocket maximum, Japan 高額療養費 from Aug 2026, German Zuzahlung Belastungsgrenze, Australian Medicare Safety Nets 2026, England prescription charges and prepayment certificates 2026/27, French franchises médicales and participations forfaitaires, Spanish copago farmacéutico from May 2026), household energy bills at regulated prices (Great Britain Ofgem price cap Oct 2026 to Mar 2027; Ontario Regulated Price Plan from 1 Nov 2026: Time-of-Use, Ultra-Low Overnight or Tiered; Singapore SP Group tariff Oct to Dec 2026; Australian Default Market Offer 2026-27 reference price), childhood vaccination due dates (UK UKHSA routine schedule, Australian National Immunisation Program schedule June 2026, Singapore National Childhood Immunisation Schedule October 2026, French calendrier vaccinal 2026), yearly car tax (UK vehicle excise duty from April 2026, German Kfz-Steuer under KraftStG § 9, Japanese 自動車税種別割, Singapore road tax, Taiwan 使用牌照稅), child maintenance (UK Child Maintenance Service formula, Australian basic child support formula 2026, Ontario table amount from the 2025 Federal Child Support Tables) or legal aid eligibility (Japan 法テラス, French aide juridictionnelle, England and Wales civil legal aid, German Prozesskostenhilfe, US LSC income limits). Computes from official pages; does not check eligibility or file claims.
---

# Family money: child benefit, student loans, medical cost caps, legal aid, energy bills, vaccination dates, car tax, child maintenance (OIYO)

Every figure comes from the OIYO MCP tools listed under **OIYO MCP tools**; never answer an amount from memory. As-of dates: `CHILD_BENEFIT_AS_OF`, `LOANS_MEDICAL_AS_OF`, `STUDENT_LOAN2_AS_OF` and `AID_AS_OF` in the four libs. Pages: OIYO Tools and their linked country pages.

## Boundaries (always)

- General information. Do not apply, file or appeal for anyone; point to the IRS, Familienkasse, CRA, Services Australia, CAF, Seguridad Social, the local civil affairs office (China) or 公所 (Taiwan), LifeSG, the loan servicer, JASSO, the lending bank (China, Taiwan), the NSLSC (Canada), the partner bank (France), MOE or the agent bank (Singapore), the Bundesverwaltungsamt, the health insurer, 法テラス, the bureau d'aide juridictionnelle, a legal aid adviser (England and Wales), DVLA (car tax), the Child Maintenance Service, the court (Germany) or the local legal aid office (US).
- Eligibility is not checked: say so every time.
- Not computed: Australian FTB taper (a range is returned), French majoration pour âge, provincial child benefits, Japanese 70+ bands and 世帯合算, German allowances for dependants (the user enters them from their Krankenkasse), Spanish CAPI asset test, Singapore Baby Gift top-ups for children born before April 2027, legal aid case-type and merits tests, German PKH assets, UK cars registered before April 2017, child maintenance variations and Northern Ireland.
- UK and Korean student loans and UK/JP child benefit have their own OIYO tools; say so instead of guessing.

## Steps

1. Identify the topic (`child`, `studentLoan`, `medical`, `legalAid`, `energy`, `vaccines`, `vehicleTax`, `childSupport`), the country and the inputs the lib names.
2. Run the matching tool from **OIYO MCP tools** below, e.g. `{"topic":"studentLoan","country":"us","agi":60000,"dependents":1}` or `{"topic":"medical","country":"jp","band":"u","totalMedicalCost":1000000}`.
3. Answer in the user's language: the amount, each item's `text` and `cite`, what was not checked, and a last line saying this is general information.

## Sources

IRS Rev. Proc. 2025-32; BMBFSFJ Kindergeld; CRA CCB; DSS rates list 1 July 2026; CAF barème; Edfinancial and Illinois AG on RAP; JASSO 所得連動返還方式; Deutsches Studierendenwerk BAföG FAQ 01/2026; HealthCare (US Marketplace) out-of-pocket maximum; 港区 令和8年8月 高額療養費; BMG Belastungsgrenze; MBS Online Medicare Safety Net thresholds 1 January 2026; NHSBSA prescription prepayment certificates; Service-Public frais médicaux 16 septembre 2026; Real Decreto-ley 11/2026 (BOE); Ofgem energy price cap announcements 26 Aug and 25 Nov 2026; Ontario Energy Board electricity prices for 1 November 2026; SP Group tariff information October to December 2026; AER Default Market Offer 2026-27 information kit; UKHSA complete routine immunisation schedule September 2026; Australian Government National Immunisation Program Schedule June 2026; CDA National Childhood Immunisation Schedule 12 October 2026; Santé.fr calendrier vaccinal nourrissons et enfants 2026; GOV UK vehicle tax rates and DVLA V149 April 2026; Kraftfahrzeugsteuergesetz § 9, § 3d and § 11; 総務省 自動車税の税率 and 群馬県 自動車税種別割; LTA OneMotoring tax structure for cars; 財政部稅務入口網 使用牌照稅; Child Support Act 1991 Sch. 1 and SI 2012/2677 reg. 43; Services Australia basic child support formula and DSS Child Support Guide 2026 Costs of the Children Table; Justice Canada 2025 Federal Child Support Amounts simplified tables (Ontario); Ministerio de Inclusión CAPI 2026; 国务院 育儿补贴制度实施方案; 行政院 少子女化對策; LifeSG SG Child Support Package; 法テラス; Service-Public aide juridictionnelle; GOV UK civil legal aid means testing; PKHB 2026 and § 115 ZPO; LSC income guidelines 2026.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching OIYO Tools page instead.
