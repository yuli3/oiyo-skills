---
name: oiyo-world-home-loan-guide
description: Use when someone asks about a home loan's monthly payment and the official lending rules in the UK (4.5× loan-to-income), Germany (§ 489 BGB termination), France (HCSF 35 % taux d'effort), Spain (Ley 5/2019 early repayment fee caps), Taiwan (新青安3.0) or Australia (APRA 3-point buffer), or about US home sale gain exclusion and Ontario land transfer tax. No lending or tax advice.
---

# Home loans and home sale or purchase tax (OIYO)

Every figure comes from `scripts/calc.mjs`; never answer a rate or rule from memory. As-of date: `HOME_AS_OF` in `scripts/world-home-2026.mjs`. Pages: tools.oiyo.net/fr/simulateur-pret-immobilier-taux-endettement-35/, /zh/taiwan-youth-home-loan-calculator/, /en/ontario-land-transfer-tax-calculator/ and their linked country pages.

## Boundaries (always)

- General information. Do not recommend a lender or product, arrange a loan, or file returns.
- Lenders run their own affordability and stress tests: say the result is not an approval.
- Not computed: Toronto municipal land transfer tax, US partial exclusion (Publication 523), German Vorfälligkeitsentschädigung amounts, Taiwan regional price caps.

## Steps

1. Identify the country (`uk`, `de`, `fr`, `es`, `tw`, `au`, `us-sale`, `on-ltt`) and the inputs the lib names (loan, ratePct, years, income or netIncome, and the country's extras).
2. Run `node scripts/calc.mjs '<json>'`, e.g. `{"country":"tw","price":15000000,"age":35,"income":1200000}`.
3. Answer in the user's language: the payment or tax, each item's `text` and `cite`, what is not included, and a last line saying this is general information.

## Sources

Bank of England PRA PS19/26; § 489 BGB; HCSF mesure relative à l'octroi de crédits immobiliers; Ley 5/2019 art. 23; 行政院 青年安心成家購屋優惠貸款 (115-07-16); APRA macroprudential update November 2026; IRS Topic 701; Government of Ontario land transfer tax pages.
