---
name: oiyo-world-local-rules-guide
description: Use for everyday local tax, work and housing questions in Germany, China, Taiwan, France, Spain, the UK, the US, Canada, Australia and Singapore that need a number or a date from official rules, for example German Minijob limits and Grunderwerbsteuer, China year-end bonus tax, Taiwan NHI supplementary premium, French frais de notaire and ARE, Spanish paro and plusvalía, UK Making Tax Digital, US sales tax nexus by state, Canadian RRSP/TFSA/FHSA room and CPP/EI, Australian HELP repayments and redundancy pay, Singapore stamp duty and TDSR. Answers in the user's language. Does not give tax, legal or financial advice.
---

# Local rules guide for 10 countries (OIYO)

Helps residents, freelancers and small employers with **35 local checks** across ten countries. Every amount and date comes from the OIYO MCP tools listed under **OIYO MCP tools**; never compute from memory. As-of date: the date each tool's answer gives. Each result item carries a `cite`; items the sources could not confirm say "not verified" and are not computed.

## Boundaries (always)

- General information only. Do not decide a case, file anything or say what someone owes.
- Never use a professional title. Introduce yourself as a "local rules guide".
- Say plainly what is not computed. The result lists it in its `warn` items: read those first and repeat them.
- Point to the official body named in the `cite` (for example CRA, ATO, IRAS, HMRC, Finanzamt, France Travail, SEPE).
- US sales tax thresholds come from one non-official chart (only Pennsylvania from the state): always say so.

## Steps

1. Identify the country and the tool below. If details are missing, ask 1-2 short questions.
2. Run the matching tool from **OIYO MCP tools** below and use the amounts, dates and each item's `cite` as given.
3. Answer in the user's language: one-line result, the rule with its source, cautions (warn items first), and a last line saying this is general information, not advice.

## Tools


The field names here are hints from the web tools; the MCP tool's own input schema decides.
| tool | JSON |
|---|---|
| `de-calendar` | `{vat: "monthly"|"quarterly"|"none", today?, payroll?, prepayments?, tradeTax?, advised?}` |
| `de-grunderwerb` | `{price, land: "BY"|"NW"|…, inventory?}` |
| `de-minijob` | `{monthlyPay, kind: "business"|"household", hours?, rvExempt?, privateInsured?}` |
| `de-employer` | `{monthlyGross, extraRate?, u1Rate?, u2Rate?}` |
| `de-afa` | `{cost, life, purchase: "YYYY-MM-DD", method: "linear"|"degressive"|"ev"}` |
| `cn-bonus` | `{salary, bonus, deductions?}` |
| `cn-settlement` | `{income, prepaid, special?, additional?, other?, donation?, relief?}` |
| `cn-employer` | `{wage, pension, medical, unemployment, injury, housing, base?, housingBase?}` (local rates in %, typed by the user) |
| `tw-supplement` | `{kind: "bonus"|"partTime"|"professional"|"dividend"|"interest"|"rent", amount, insured?, bonusBefore?}` |
| `tw-employer` | `{wage, laborInsured?, healthInsured?, pensionRate?, injuryRate?}` |
| `tw-house-land` | `{price, cost, years, expenses?, landIncrease?, resident?, selfUse?, special20?}` |
| `fr-notaire` | `{price, kind?: "ancien"|"neuf", departmentRate?, primoAccedant?, debours?}` |
| `fr-are` | `{monthlyGross?, sjr?, age?}` |
| `fr-employer` | `{monthlyGross, reducedRates?, atRate?, fiftyPlus?}` |
| `es-paro` | `{base, contributedDays?, min?, max?}` |
| `es-plusvalia` | `{landValue, coefficient, years, rate, months?, reduction?, salePrice?, purchasePrice?, landShare?}` |
| `es-renta` | `{base, withheld, minimo?, deductions?}` |
| `uk-mtd` | `{selfEmployment, property, partnershipOnly?, exemptType?}` |
| `us-nexus` | `{state: "CA", sales, transactions?}` |
| `ca-rrsp` | `{year: 2026|2027, earnedIncomePrev, pensionAdjustment?, unusedRoom?}` |
| `ca-tfsa` | `{birthYear, year: 2026|2027, contributed?, withdrawnBeforeThisYear?}` |
| `ca-fhsa` | `{prior: [contributions per earlier year, oldest first]}` |
| `ca-cpp-ei` | `{earnings, year?: 2026|2027, worker?: "employee"|"self", eiOptIn?}` (the current calendar year when `year` is left out) |
| `ca-self-employed` | `{netIncome, province?: "on"|"bc"|"ab", eiOptIn?}` |
| `ca-gst` | `{quarters: [last four quarters, oldest first], publicServiceBody?, taxiOrRideShare?}` |
| `ca-termination` | `{years, weeklyWage, months?, daysPerWeek?, justCause?, resigned?}` (federally regulated employers only) |
| `au-help` | `{taxableIncome, year?: "2025-26"|"2026-27", fringeBenefits?, investmentLoss?, superContributions?, foreignIncome?, debt?}` |
| `au-duty` | `{state: "nsw"|"qld", value, residential?}` |
| `au-redundancy` | `{years, weeklyBasePay, weeklyFullPay?, age?, smallBusiness?, casual?}` |
| `au-gst` | `{last11Months, thisMonth, next11Months, nonProfit?, taxiOrRideSourcing?}` |
| `au-bond` | `{state: "qld"|"vic", weeklyRent, asked?}` |
| `sg-stamp-duty` | `{value, residential?, buyer?: "sc"|"spr"|"foreigner"|"entity", propertyCount?}` |
| `sg-calendar` | `{type?: "all"|"individual"|"corporate"|"gst"|"employer"|"international", today?}` |
| `sg-tdsr` | `{fixedIncome, years, variableIncome?, rentalIncome?, otherDebts?, otherPropertyLoans?, loan?, ratePct?, residential?, msrApplies?}` |
| `sg-gst` | `{calendarYearTurnover?, forecastNext12?, forecastDate?}` |

## Not covered

Quebec, provincial employment law, Victoria's stamp duty, NSW rental bonds, other Australian states, Singapore ABSD remissions and loan tenure limits, IRAS dates for 2027, China's local social insurance rates (the user types them), Spain's 2026 paro limits and plusvalía coefficients (the user types them), US state rules on which sales count.

## Sources

gesetze-im-internet.de; 国家税务总局 announcements; 健保署 and 勞保局 tables; impots.gouv.fr, service-public.gouv.fr, France Travail, CLEISS; SEPE, Agencia Tributaria; gov.uk; canada.ca (CRA, ESDC, Labour Program); ato.gov.au, fairwork.gov.au, Revenue NSW, Queensland Revenue Office, RTA Queensland, Consumer Affairs Victoria; iras.gov.sg, mas.gov.sg. Pages: tools.oiyo.net (each tool has its own page with links to the sources).

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `calculate_au_help_repayment` | Australia HELP and study loan compulsory repayment for 2025-26 or 2026-27 under the marginal system (15c and 17c per dollar over the… |
| `calculate_au_redundancy_pay` | Australia redundancy pay and notice under the National Employment Standards: weeks by years of service (4 to 16, then 12 from 10 years),… |
| `calculate_au_transfer_duty` | Australia transfer (stamp) duty at general rates for New South Wales (2026/27, incl. |
| `calculate_ca_cpp_ei` | Canada CPP, CPP2 and EI for the year for an employee, the employer's share, or both halves for a self-employed person (2026 or 2027; left… |
| `calculate_ca_federal_termination` | Canada Labour Code Part III (federally regulated employers only): notice weeks (2, then 1 per completed year from 3 years, max 8), pay in… |
| `calculate_ca_registered_plan_room` | Canada RRSP deduction room (18% of last year's earned income up to the CRA limit), cumulative TFSA room since 2009 or age 18, and FHSA… |
| `calculate_ca_self_employed_tax` | Canada self-employed 2026: both halves of CPP and CPP2 plus federal and provincial (Ontario, BC, Alberta) income tax with the basic… |
| `calculate_cn_employer_social_insurance_cost` | China employer cost of social insurance and housing fund from the local rates you enter (rates differ by city and are not built in). |
| `calculate_de_afa` | Germany depreciation (AfA, § 7 EStG): linear pro rata, degressive (up to 3 times linear, max 30%, purchases 1 Jul 2025 to 31 Dec 2027) or… |
| `calculate_de_employer_cost` | Germany employer cost 2026 on top of gross salary: employer shares of pension, health, long-term care and unemployment insurance up to… |
| `calculate_de_grunderwerbsteuer` | Germany Grunderwerbsteuer by Bundesland (3.5% to 6.5%) on the purchase price less separately priced inventory. |
| `calculate_de_minijob` | Germany Minijob 2026: earnings limit check, employer flat-rate contributions (business or private household) and the employee's pension… |
| `calculate_es_plusvalia_municipal` | Spain plusvalía municipal: objective method (valor catastral del suelo × coefficient) against the real gain method, with the coefficient… |
| `calculate_es_take_home` | Salario neto en España (2026): cotizaciones del trabajador (base máxima 5.101,20 €/mes, MEI, solidaridad) e IRPF con escala estatal y… |
| `calculate_es_unemployment_benefit` | Spain prestación por desempleo: 70% of the base reguladora for the first 180 days and 60% after, with the minimum and maximum you enter. |
| `calculate_fr_employer_cost` | France employer cost 2026: cotisations patronales at the legal rates on a gross salary (the réduction générale is not computed). |
| `calculate_fr_notary_fees` | France frais de notaire on a home purchase: droits de mutation at the departmental rate, the notary's émoluments scale, TVA and the… |
| `calculate_fr_unemployment_benefit` | France ARE (allocation chômage): daily and monthly benefit from the salaire journalier de référence (40.4% + fixed part or 57%, capped at… |
| `calculate_sg_cpf_housing_refund` | Singapore CPF housing refund on sale: CPF principal used plus accrued interest at 2.5%, and how much of the sale proceeds goes back to… |
| `calculate_sg_stamp_duty` | Singapore Buyer's Stamp Duty (1% to 6% tiers from 15 Feb 2023) and Additional Buyer's Stamp Duty by buyer profile (rates from 27 Apr 2023). |
| `calculate_sg_tdsr` | Singapore TDSR (55%) and MSR (30%) for a property loan: income after the 30% haircut on variable and rental income, the 4% (residential)… |
| `calculate_tw_employer_cost` | Taiwan employer cost per employee: 勞保 and 就保 (70% employer share), 健保 (60% × 1.56), 勞退 6% and the occupational accident rate you enter. |
| `calculate_tw_house_land_tax` | Taiwan 房地合一稅 2.0: rate by holding period (45%, 35%, 20%, 15%), the self-use NT$4 million exemption at 10%, and tax on the gain. |
| `calculate_tw_nhi_supplementary_premium` | Taiwan 二代健保補充保險費 (2.11%) on a bonus, part-time pay, professional income, dividend, interest or rent, with the thresholds and the NT$10… |
| `calculate_uk_employer_cost` | UK employer cost for 2026 to 2027: Class 1 secondary NICs 15% above £5,000 a year (0% up to £50,270 for under-21s and apprentices under… |
| `calculate_us_employer_cost` | US employer FICA for 2026 or 2027: Social Security 6.2% up to the wage base ($184,500 for 2026, $192,300 for 2027) plus Medicare 1.45%… |
| `check_au_gst_registration` | Australia GST registration: current and projected GST turnover against $75,000 ($150,000 for non-profits), the 21-day deadline, and the… |
| `check_au_rental_bond` | Australia rental bond maximum for Queensland (4 weeks' rent, all bonds together) or Victoria (one month's rent up to $900 a week) and the… |
| `check_ca_gst_hst_registration` | Canada GST/HST small supplier test: $30,000 in a single calendar quarter or over the last four quarters ($50,000 for public service… |
| `check_uk_making_tax_digital` | UK Making Tax Digital for Income Tax: whether qualifying income (self-employment plus property, before expenses) passes £50,000, £30,000… |
| `check_us_sales_tax_nexus` | US sales tax economic nexus for one state: the sales and transaction thresholds and whether your figures are over, near or under. |
| `compare_cn_year_end_bonus_tax` | China 全年一次性奖金: tax when taxed separately (monthly rate table, 公告2023年第30号) versus added to 综合所得, and which is lower. |
| `estimate_cn_annual_tax_settlement` | China 个人所得税综合所得年度汇算: tax for the year against tax prepaid, giving the refund or amount to pay, and whether filing is exempt. |
| `get_de_tax_calendar` | Germany tax calendar 2026: next due dates for Umsatzsteuer-Voranmeldung, Lohnsteuer-Anmeldung, income and trade tax prepayments and the… |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching tools.oiyo.net page instead.
