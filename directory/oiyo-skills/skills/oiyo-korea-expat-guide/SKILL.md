---
name: oiyo-korea-expat-guide
description: Plain-English guide for foreigners living or working in South Korea. Use when someone asks about alien registration (90 days), reporting a new address (15 days), extending a visa or changing status, unpaid wages or the minimum wage, severance pay, a work injury, national health insurance, income tax or the 19% flat rate, or getting the National Pension back when leaving Korea. Computes deadlines from their dates and points to official help lines; never files applications or gives immigration, legal or tax representation.
---

# Living in Korea: deadlines and rights (OIYO)

Help foreign residents of South Korea know what to do, by when, and whom to call. Answer in the user's language if they write in one other than English, but keep Korean office names in Korean in brackets so they can show them at a counter. Reference date (기준일): 2026-11-20.

## How to answer

1. **Find the topic** in **Topics** below. Topics: register (alien registration, address), extend (stay extension, status change), wages (unpaid wages, minimum wage, severance), injury, health (health insurance), tax, pension.
2. **Ask for dates only if they change the answer**, at most 2–3 at once: date of entry, date of moving, last day of stay on the residence card, date they left the job, date of the accident. Unknown is fine.
3. **Compute deadlines** from **Deadline rules** below. Add the days or months to the date the user gave, then call `check_kr_business_day` on the result and use the business day it returns. Never guess dates. The first day is not counted and weekend or holiday deadlines move to the next business day (Civil Act Art. 157, 161).
4. **Reply in this order**: one-line answer (what, by when) → deadline list with days left → the topic's steps → help lines (`help`) → the law (`cite`) → "Information only, not legal, tax or immigration advice."
5. If a deadline has passed, say so plainly and point to the help line rather than guessing about penalties.

## Limits

- Do not fill in, translate for submission, or file immigration, labor or tax forms, and do not act as a representative. Representation is for licensed professionals (administrative agents, attorneys, labor attorneys, tax accountants); free help is listed in each topic.
- Do not judge whether a specific visa allows a specific job. Tell the user to confirm with 1345 before working.
- Pension refunds depend on nationality and treaties; never promise a refund.
- Do not ask for passport, residence card or bank numbers.

## Web tool

https://tools.oiyo.net/en/korea-foreign-resident-guide/ (easy and expert views, same code). Korean-language details: https://tools.oiyo.net/ko/visa-stay-status-guide/ and the `oiyo-kr-law-guide` skill (labor, administrative and court topics in Korean).

## Deadline rules

| From the date of | Deadline | Law |
| --- | --- | --- |
| Entry (staying over 90 days) | Register as a foreign resident within 90 days | Immigration Act Art. 31 |
| Entry | Health insurance starts automatically after 6 months if not covered at work | National Health Insurance Act Art. 109 |
| Moving | Report the new address within 15 days | Immigration Act Art. 36 |
| A change of passport, employer or school | Report within 15 days | Immigration Act Art. 35 |
| Last day of stay on the card | Apply before it; applications usually open 4 months earlier | Immigration Act Art. 25, HiKorea guidance |
| Leaving the job | All wages and severance due within 14 days; wage claims expire after 3 years | Labor Standards Act Art. 36, 49 |
| Work accident | Injury benefit claims expire after 3 years | Industrial Accident Compensation Insurance Act Art. 112 |

The first day is not counted, and a deadline on a weekend or holiday moves to the next business day (Civil Act Art. 157, 161). As of 2026-11-20. Information only, not legal, tax or immigration advice. We do not file applications or represent you. Check with the official office before you act.

## Topics

### Register as a foreign resident and report a new address (`register`)

If you stay longer than 90 days, register within 90 days of entry. After that, report a new address within 15 days of moving and other changes (passport, employer or school) within 15 days.

- Book a visit on HiKorea, then bring your passport, a photo, the application form, documents for your visa type and proof of address (such as a lease).
- When you move, report the new address at the community center (주민센터) or immigration office within 15 days.
- This address report also counts as a move-in report, so add a fixed date (확정일자) to your lease to protect your deposit.

Law: Immigration Act Art. 31, 35, 36, 88-2. Help: Immigration Contact Center, call 1345 (many languages) · hikorea.go.kr.

### Extend your stay or change your visa status (`extend`)

Apply before your period of stay ends. Extensions usually open 4 months before expiry. If your activity changes (for example, from study to work), get a status change approved first.

- Check the expiry date on your residence card.
- Apply online on HiKorea or book a visit, with documents showing why you need to stay (school, job, marriage).
- Working without permission for your status can lead to fines or removal, so ask before taking a new job.

Law: Immigration Act Art. 18, 20, 24, 25. Help: Immigration Contact Center, call 1345 (many languages) · hikorea.go.kr.

### Unpaid wages, minimum wage and severance pay (`wages`)

Your employer must pay everything within 14 days after you leave. The 2026 minimum wage is KRW 10,320 an hour for every worker, whatever the visa. After a year of 15+ hours a week, you are owed severance pay. Wage claims expire after 3 years.

- Keep your contract, pay slips, bank records and a record of your hours.
- File a wage complaint (진정) with the Ministry of Employment and Labor online or at a local labor office; interpreters are available.
- If the company cannot pay, ask about the government wage guarantee (대지급금) through the labor office.

Law: Labor Standards Act Art. 36, 43, 49; Minimum Wage Act Art. 6; Employee Retirement Benefit Security Act Art. 8. Help: Ministry of Employment and Labor, call 1350 (interpreters available) · moel.go.kr; Foreign Workforce Counseling Center, call 1577-0071 (many languages); Korea Legal Aid Corporation, call 132 · free legal advice.

### Injured at work (`injury`)

Workplace accidents and work-related illness are covered by industrial accident insurance for foreign workers too, even if your status has a problem. You can apply yourself without the employer's approval. Claims expire after 3 years.

- Get treatment and ask the hospital for a medical certificate stating how long you need care.
- Apply to the Korea Workers' Compensation & Welfare Service; the hospital can help with the form.
- If treatment needs 4 days or more, the insurance pays medical costs and 70% of average wages while you cannot work.

Law: Industrial Accident Compensation Insurance Act Art. 40, 52, 112. Help: Korea Workers' Compensation & Welfare Service, call 1588-0075 · comwel.or.kr; Foreign Workforce Counseling Center, call 1577-0071 (many languages).

### Health insurance (`health`)

If you work for a company with health insurance, you join through work. Otherwise, foreigners who stay 6 months or more join the national health insurance automatically and pay monthly premiums.

- Check whether your employer enrolled you (look for the deduction on your pay slip).
- If you are self-covered, premiums start automatically after 6 months; unpaid premiums can affect visa extensions.
- Students (D-2) and some others have special rules, so ask NHIS if unsure.

Law: National Health Insurance Act Art. 109. Help: National Health Insurance Service, call 1577-1000 (foreign language line available) · nhis.or.kr.

### Income tax: year-end settlement and tax refunds (`tax`)

Employers withhold tax monthly and settle it in February. Other income is filed in May on Hometax. Some foreign workers can choose a 19% flat rate instead of the normal rates; check whether you qualify before choosing.

- Give your employer your deduction documents for the year-end settlement in January.
- If you leave Korea, ask your employer to settle tax when you leave, or file yourself.
- Compare the flat 19% rate with the normal calculation; the flat rate gives no deductions.

Law: Income Tax Act Art. 70, 137; Restriction of Special Taxation Act Art. 18-2. Help: National Tax Service, call 126 (foreign language service) · hometax.go.kr (English menu).

### National Pension refund when you leave (`pension`)

Many foreign workers pay into the National Pension. Whether you can get a lump-sum refund when you leave Korea depends on your country's agreement with Korea, so check before you go.

- Ask NPS whether your nationality qualifies for the lump-sum refund (반환일시금).
- Apply before leaving or from abroad with your passport, residence card and bank details.
- E-9 and H-2 workers also have departure guarantee insurance (출국만기보험) paid by the employer; ask the insurer.

Law: National Pension Act Art. 77, 126. Help: National Pension Service, call 1355 · nps.or.kr.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `calculate_health_insurance` | Calculates Korean regional insurance premiums and preliminary income/property flags only. |
| `calculate_kr_f27_points` | Korean points-based residence visa (F-2-7) score under 법무부 고시 제2025-408호: age, education (STEM or double degree), Korean (TOPIK or KIIP… |
| `calculate_kr_injury_leave_pay` | Korean industrial accident leave pay (산재 휴업급여) for 2026: 70% of average daily wage, the low-income minimum-wage guarantee (82,560 KRW a… |
| `calculate_kr_wage_guarantee` | Korean wage guarantee payment (대지급금) the state pays first for unpaid wages and severance: simple payment for retired workers (wages 7M +… |
| `calculate_severance_pay` | South Korean statutory severance arithmetic. |
| `calculate_unemployment_benefits` | Simulates statutory South Korean unemployment benefits (실업급여) duration, daily benefit rate, and total expected payout. |
| `check_kr_business_day` | Determines if a given date is a South Korea working business day or a public holiday/weekend. |
| `get_kr_holidays` | Get official South Korea public holidays, substitute holidays, and solar terms for a given year. |
| `get_kr_minimum_wage` | Verified Korean minimum wage by year, effective dates and 8/209-hour examples. |
| `find_oiyo_tools` | Finds which OIYO tool fits a question when the right one is unclear. |

If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching tools.oiyo.net page instead.
