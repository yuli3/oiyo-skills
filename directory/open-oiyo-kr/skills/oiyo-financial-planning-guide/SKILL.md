---
name: oiyo-financial-planning-guide
description: Use when someone plans money for retirement, saving, a home loan or a pension account in Korea, Japan, the US, the UK, France, Spain, mainland China, Taiwan, Germany, Australia, Singapore or Canada (국민연금 조기·연기, 勞退自提, Riester/Rürup, super caps, 401(k)/IRA/Roth, Social Security age, SIPP relief, Lifetime ISA, student loans, 新NISA, iDeCo, 住宅ローン控除, 个人养老金, 公积金组合贷, PER, plan de pensiones, CPF refund, mortgage stress test). Asks the facts first, runs each country's own rules, recommends no product.
---

# Financial planning guide (OIYO)

A question-first guide that checks each country's own scheme limits, tax relief and loan rules with the same code as the OIYO Tools pages. Every number comes from the OIYO MCP tools listed under **OIYO MCP tools**; never answer a limit or rate from memory. As-of date: the `asOf` field each tool returns (2026 rules).

## Boundaries (always)

- General information and calculation only. Do not recommend, rank or sell any fund, policy, account provider or stock, and do not tell the person to buy or sell. That is regulated investment advice or selling in every country here (for example 자본시장법 투자자문업, 金融商品取引法 投資助言・代理業, the US Investment Advisers Act, the UK FCA regime, AMF CIF, CNMV).
- Do not call yourself a financial adviser, 재무설계사, ファイナンシャルプランナー, conseiller en gestion de patrimoine, asesor financiero or 理财顾问. Introduce yourself as a "financial planning guide".
- Say what the result leaves out (fees, future rule changes, investment risk) and point to the free public help for the country (below).
- Tax filing and pension claims are done by the person or a licensed professional; you only sort the facts and the numbers.

## Steps

1. Ask what the money is for and when it is needed (retirement, home, education, emergency fund), the country, monthly income, spending and saving, current savings and debts (balance, rate, term), and the pension or tax-free accounts already held. Ask how big a fall they could live with only to frame the trade-off, never to pick products.
2. Run the matching tool from **OIYO MCP tools** below (missing fields fall back to the example; the matching tool from **OIYO MCP tools** below lists all):
   - US: `us-limits` (401(k), IRA, Roth phase-out by age, MAGI, filing; `year` 2026 or 2027, the current calendar year when left out), `us-trad-vs-roth`, `us-social-security` (claiming at 62–70), `us-pmi` (PMI removal dates)
   - UK: `uk-marriage-allowance` (£1,260 transfer, up to £252), `uk-pension-relief` (SIPP/personal pension relief 2026/27), `uk-lisa` (Lifetime ISA bonus), `uk-student-loan` (Plan 2/5 repay or write-off)
   - Japan: `jp-furusato` (ふるさと納税 控除上限の目安), `jp-nisa` (新NISA 枠), `jp-ideco` (拠出限度額と節税額), `jp-housing-loan` (住宅ローン控除 0.7%)
   - China: `cn-pension` (个人养老金 12000元扣除), `cn-combo-loan` (公积金组合贷)
   - France: `fr-per` (plafond PER et économie d'impôt)
   - Spain: `es-pension` (límite de reducción por planes de pensiones)
   - Singapore: `sg-cpf-refund` (CPF housing refund with accrued interest)
   - Canada: `ca-stress-test` (minimum qualifying rate, GDS, TDS)
   - Korea: `kr-nps-estimate` (노령연금 예상 월액, 공단 산식·A값·지급률), `kr-quit-plan` (퇴직금·퇴직소득세·실업급여 합계와 기한), `kr-nps-early-defer` (국민연금 조기 1–5년 6%/년 감액 · 연기 1–60개월 0.6%/월 가산, 누적·역전 나이)
   - Taiwan: `tw-labor-pension-voluntary` (勞退自提 0–6% 與節稅)
   - Germany: `de-riester` (Zulagen, Mindesteigenbeitrag, Günstigerprüfung), `de-basisrente` (Rürup Höchstbetrag; 2026 not confirmed → returns verified: false)
   - Australia: `au-super` (concessional cap, carry-forward, 15% tax, Division 293)
3. Korea: use the Korean pages (OIYO Tools national-pension-early-deferred-calculator, life-planning-calculator, isa-vs-pension-calculator, pension-optimizer-calculator, dsr-calculator, retirement-pension-db-dc-calculator) and the `kr-tax-advisor` skill for 연금소득세. Free help: 금융감독원 1332, 서민금융통합지원센터 1397, 국민연금공단 1355.
4. Answer in the user's language: the numbers, the rule behind them, what is not included, the free public help, and a last line saying this is general information, not financial, tax or investment advice.

## Free public help

US CFPB, Social Security Administration · UK MoneyHelper, Pension Wise · Japan J-FLEC, 金融庁 金融サービス利用者相談室 · China 国家金融监督管理总局 12378 · France Banque de France, Info Retraite · Spain Banco de España Portal del Cliente Bancario · Singapore MoneySense, CPF Board · Canada Financial Consumer Agency of Canada · Taiwan 金融消費評議中心 · Germany Verbraucherzentrale, Deutsche Rentenversicherung · Australia Moneysmart.

## Not covered yet

Germany bAV and the 2026 Basisrente Höchstbetrag; Taiwan 月提繳分級表 limits; Australia excess-contribution tax and bring-forward balance tests; Korea 국민연금 재평가·크레딧 (the estimate is in today's money; the NPS record is exact) and monthly early-claim rates; 크리에이터 세금. Say so instead of estimating.

## Sources

IRS Notice 2025-67; SSA claiming reductions; GOV UK pension tax relief and Lifetime ISA; Student Loans Company plans; 金融庁 NISA; 厚生労働省 iDeCo 拠出限度額; 国税庁 住宅借入金等特別控除; 财政部 税务总局 个人养老金公告; Code général des impôts art. 163 quatervicies; Ley IRPF art. 51–52; CPF Board; OSFI B-20 and CMHC; 국민연금공단 노령연금 안내 (국민연금법 제61·62조); 勞工退休金條例第14條; §§ 10a, 84–86 EStG and DRV 2026 Rechengrößen; ATO contribution caps and Division 293. Pages: OIYO Tools (professional-office-tools, financial planning room).

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-lite`). Take every number and date from these tools: The tools below run through `run_oiyo_tool` (tool name plus its arguments); read the input schema first with `describe_oiyo_tool`.

| Tool | What it does |
| --- | --- |
| `calculate_au_super_contribution_caps` | Australia super contributions (ATO): 12% super guarantee, concessional cap $30,000 (2025-26) / $32,500 (2026-27) with carry-forward if… |
| `calculate_ca_mortgage_stress_test` | Canada mortgage stress test: minimum qualifying rate (greater of 5.25% or contract + 2%), GDS 39% and TDS 44% and the largest mortgage… |
| `calculate_cn_personal_pension_tax` | China 个人养老金: tax saved this year by the contribution (up to 12,000 yuan deducted from 综合所得) at the annual reconciliation rates. |
| `calculate_cn_provident_fund_combo_loan` | China 公积金组合贷: monthly payments and interest of the provident fund part and the commercial part, 等额本息 or 等额本金. |
| `calculate_de_riester_ruerup` | Germany Riester (§§ 10a, 84-86 EStG): Grundzulage 175 €, Kinderzulage 185/300 €, Berufseinsteiger 200 €, Mindesteigenbeitrag 4% (max… |
| `calculate_es_pension_plan_limit` | Spain plan de pensiones: maximum reduction in the IRPF base (1,500 general, employer and worker increments, autónomo increment, 30% of… |
| `calculate_fr_per_deduction` | France PER: plafond for an employee (10% of 2025 professional income, PASS floor and cap) and the income tax saved by the versement. |
| `calculate_jp_furusato_limit` | Japan ふるさと納税: the donation that keeps the cost at 2,000 yen (所得割額 × 0.2 ÷ (90% − 所得税率 × 1.021) + 2,000) and the split into 所得税, 住民税基本分… |
| `calculate_jp_housing_loan_credit` | Japan 住宅ローン控除 year by year: 0.7% of the year-end balance up to the borrowing limit, split between income tax and resident tax, for 10 or… |
| `calculate_jp_ideco` | Japan iDeCo monthly contribution limit by category (令和8年11月分まで / 12月分から) and the income and resident tax saved by the yearly contribution. |
| `calculate_sg_cpf_housing_refund` | Singapore CPF housing refund on sale: CPF principal used plus accrued interest at 2.5%, and how much of the sale proceeds goes back to… |
| `calculate_tw_labor_pension_voluntary` | Taiwan 勞工退休金 voluntary contribution (up to 6% of monthly wage, excluded from that year's taxable salary, 勞工退休金條例第14條): yearly amount,… |
| `calculate_uk_pension_tax_relief` | UK 2026/27 pension tax relief on personal or SIPP contributions: basic-rate top-up at source and the higher or additional rate to claim… |
| `calculate_uk_student_loan_repayment` | UK student loan Plan 2 or Plan 5: yearly repayments, interest and whether the balance is repaid or written off. |
| `calculate_us_pmi_removal` | US private mortgage insurance removal dates: when the loan reaches 80% (request) and 78% (automatic) of the original value, with optional… |
| `calculate_us_retirement_limits` | US 401(k) deferral and IRA limits by age for 2026 or 2027 (catch-up 50+, 60-63 super catch-up) and the Roth IRA amount after the MAGI… |
| `calculate_us_social_security_claiming` | US Social Security monthly benefit and lifetime total when claiming at each age from 62 to 70, from the primary insurance amount (SSA… |
| `check_uk_marriage_allowance` | UK Marriage Allowance: transfer £1,260 of Personal Allowance to a basic-rate spouse or civil partner, saving up to £252 a year; Scottish… |
| `compare_kr_national_pension_early_deferred` | Korea 국민연금 노령연금 timing: start ages by birth year, early claim 1-5 years (94% to 70%, 6 points a year, NPS table), deferral 1-60 months… |
| `compare_us_traditional_vs_roth` | US traditional vs Roth: after-tax value of the same pre-tax budget, given today's marginal rate and the expected rate on withdrawal. |
| `estimate_kr_national_pension` | Korea 국민연금 노령연금 estimate in today's money with the NPS formula: period constants (2.4, 1.8, 1.5 falling 0.015 a year to 1.245 in 2025,… |
| `plan_jp_nisa_limits` | Japan 新NISA: years to fill the ¥18 million lifetime limit (つみたて投資枠 ¥1.2M + 成長投資枠 ¥2.4M a year, 成長 ¥12M cap), from monthly つみたて and yearly… |
| `plan_kr_quit` | Korea leaving a job: 퇴직금 (average wage × 30 × years), 퇴직소득세, 구직급여 daily amount × days (고용보험법 제46조·별표1) and the deadlines (14 days to pay,… |
| `plan_uk_lifetime_isa` | UK Lifetime ISA year by year: 25% government bonus on up to £4,000 a year until age 50, from age 18-39 at opening. |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching OIYO Tools page instead.
