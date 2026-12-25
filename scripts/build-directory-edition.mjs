#!/usr/bin/env node
// Builds directory/oiyo-skills/: the script-free edition of the plugin for the Claude plugin directory.
//
// Why (2026-12-18): the directory's validator refuses plugins from organizations that are not Verified when
// they ship scripts or HTML ("only Verified organizations may ship scripts or HTML"). The 12-15 portal check
// also kept such plugins to Markdown, JSON, YAML and images, 500 KiB in all. The full plugin at the repo root
// carries 220 script files, so it can't pass. This edition keeps every calculation on the remote OIYO MCP
// server (declared by URL in plugin.json, which unverified organizations may use) and drops the scripts.
//
// Run from the repo root:  node scripts/build-directory-edition.mjs
// It rewrites directory/oiyo-skills/skills/ from skills/ every time. scripts/directory-tools.json is the tool list
// from api-oiyo (TOOLS_SPEC, first sentence of each description); refresh it when tools change. Hand-written files are kept in
// scripts/directory-overrides/<skill>/SKILL.md and copied as they are.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "directory", "oiyo-skills");
const OVERRIDES = path.join(ROOT, "scripts", "directory-overrides");
const TOOLS = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "directory-tools.json"), "utf8"));
const LIMIT = 500 * 1024;

// Skills that can't work without running code on the user's machine stay out of this edition.
const EXCLUDED = {
  "oiyo-motion-studio": "renders video with Playwright and ffmpeg",
  "open-game-studio": "builds and checks games with Playwright and local scripts",
  "oiyo-second-brain-setup": "writes a folder kit with a local script",
  "oiyo-kr-tax-research": "needs the separate OPEN LAW MCP and a Python CLI",
  "open-accounting-team": "team skill; full edition first (gasyeolsan script)",
  "open-finance-team": "team skill; full edition first (cash-forecast script)",
  "open-money-desk": "full edition first (backtest and risk scripts)",
  "open-sales-team": "team skill; full edition first (pipeline script)",
  "open-hr-team": "team skill; full edition first",
  "open-management-team": "team skill; full edition first",
};

// Extra files (non-script) a skill needs in this edition. Markdown ones get the same rewrite as SKILL.md.
const EXTRA_FILES = {
  "oiyo-tax-records-guide": ["references/records.json"],
  "kr-tax-advisor": ["references/memo-template.md", "references/law-2026.md", ["references/hometax-download.json", "references/hometax-menus.json"]],
  "oiyo-business-strategist": ["references/frameworks.md", "references/memo-template.md", "references/checklist.md"],
  "oiyo-kr-benefits-navigator": ["references/situations.md"],
};

const FULL_EDITION = "GitHub yuli3/oiyo-skills의 전체판";

// Hand edits for skills whose text doesn't follow the usual "Run `node scripts/calc.mjs`" pattern.
// Applied before the general rewrite. Each pair is [pattern, replacement].
const SPECIAL = {
  "kr-tax-advisor": [
    [/2\. 코드 실행이 되면 이 스킬의 스크립트를 쓴다:[^\n]*\n {3}- [^\n]*\n3\. 둘 다 안 되면/, "2. MCP가 안 되면"],
    [/1\. MCP 서버 `https:\/\/api\.oiyo\.net\/mcp`\(Registry 이름 `io\.github\.yuli3\/oiyo-calculations`\)가 연결돼 있으면 그 도구를 쓴다\.\n {3}- [^\n]*\n/, "1. 이 플러그인에 연결된 OIYO 계산 MCP 도구를 쓴다(아래 **OIYO MCP 도구** 표).\n"],
    [/한국 1인 사업자의 은행·카드 거래를 마감하려면[^\n]*/, `한국 1인 사업자의 은행·카드 거래 월마감(명세서 대조, 전표 후보 내보내기)은 스크립트가 필요해서 이 디렉터리판에는 없어요. 필요하면 ${FULL_EDITION}을 안내해요. 신고 준비에서는 누락 증빙과 일정을 점검하고 홈택스에서 본인이 확인할 항목을 안내해요.`],
    [/MCP `get_kr_hometax_download_guide`를 호출하거나 \[홈택스 메뉴 안내\]/, "[홈택스 메뉴 안내]"],
    [/1\. \*\*넣기 전\*\*:[^\n]*\n2\. \*\*열 맞추기\*\*:[^\n]*\n3\. \*\*넣은 뒤\*\*/, `1. **넣기 전**: 은행·카드 내역 파일을 분개하고 프로그램 업로드 순서의 CSV로 바꾸는 일은 스크립트가 필요해서 이 디렉터리판에는 없어요. 필요하면 ${FULL_EDITION}을 안내해요. 여기서는 계정을 확정하는 데 필요한 질문(접대인지 직원 식대인지, 업무용 승용차인지, 3만 원 넘는 계좌이체의 증빙)만 함께 정리해요. 프로그램별 메뉴 이름이나 양식을 기억으로 지어내지 않는다.\n2. **넣은 뒤**`],
    [/4\. \*\*시즌 순서\*\*: `node scripts\/bridge\.mjs season[^\n]*/, "3. **시즌 순서**: `get_kr_business_tax_calendar`로 다가오는 원천세·부가세·지급명세서·법인세·종소세 마감(휴일이면 다음 영업일)을 받아 프로그램 작업 순서로 정리한다."],
    [/\n5\. 계정 추천은 낱말 규칙이라 틀릴 수 있다\./, "\n4. 계정은 낱말만 보고 정하면 틀릴 수 있다."],
  ],
  "oiyo-business-strategist": [
    [/2\. 코드 실행이 되면 `node scripts\/calc\.mjs[^\n]*\n( {3}- [^\n]*\n)+3\. 둘 다 안 되면/, "2. MCP가 안 되면"],
    [/1\. MCP 서버 `https:\/\/api\.oiyo\.net\/mcp`\(Registry 이름 `io\.github\.yuli3\/oiyo-calculations`\)가 연결돼 있으면 그 도구를 쓴다:/, "1. 이 플러그인에 연결된 OIYO 계산 MCP 도구를 쓴다(아래 **OIYO MCP 도구** 표):"],
    [/`node scripts\/calc\.mjs month '[^`]*'`로만 날짜를 계산한다/, "`plan_kr_small_business_month`로만 날짜를 계산한다"],
  ],
  "oiyo-kr-benefits-navigator": [
    [/기준일은 `scripts\/calc\.mjs help`가 출력한다\./, "기준일은 각 도구 답에 나온다."],
    [/1\. MCP 서버 `https:\/\/api\.oiyo\.net\/mcp`\(Registry 이름 `io\.github\.yuli3\/oiyo-calculations`\)가 연결돼 있으면 그 도구를 쓴다:/, "1. 이 플러그인에 연결된 OIYO 계산 MCP 도구를 쓴다. 맞는 도구를 모르면 `find_oiyo_tools`에 질문을 그대로 넣는다:"],
    [/2\. 코드 실행이 되면 `node scripts\/calc\.mjs[^\n]*\n3\. 둘 다 안 되면/, "2. MCP가 안 되면"],
  ],
  "oiyo-kr-life-desk": [
    [/`scripts\/desk\.mjs` 결과만/, "OIYO MCP 도구(`find_kr_life_desk` 등) 결과만"],
    [/2\. `node scripts\/desk\.mjs find '<질문>'` 로 창구를 찾고, `node scripts\/desk\.mjs show <id>` 로 할 일·기한·도구·창구를 받아요\. `node scripts\/desk\.mjs list` 는 전체 목록이에요\./, "2. `find_kr_life_desk`에 `question`으로 질문을 넣어 창구를 찾고, 같은 도구에 `id`를 넣어 할 일·기한·도구·창구를 받아요."],
    [/`node scripts\/desk\.mjs expert '<질문>'` 로[^\n]*/, "`prepare_kr_expert_visit`에 `question`(또는 분야 `id`: tax, labor, cpa, court, admin, broker, plan)을 넣어 어떤 전문가가 흔히 맡는 일인지, 먼저 해 볼 도구, 챙길 서류, 무료 창구를 받아요."],
    [/`node scripts\/desk\.mjs memo '[^`]*'` 로/, "`draft_kr_consult_memo`(situation, expert, events, amount, wants, questions, have)로"],
    [/`node scripts\/desk\.mjs letter` 로 종류\(loan, deposit, wage, payment, nonrenewal\)를 보고, `letter '[^`]*'` 로 문안을 받아요\./, "`draft_kr_demand_letter`에 종류(`type`: loan, deposit, wage, payment, nonrenewal)와 사용자가 준 사실을 넣어 문안을 받아요."],
    [/`node scripts\/desk\.mjs checkup '[^`]*'` \(원\)\./, "`check_kr_household_finance`(월 실수령·생활비·저축·대출 상환·보장성 보험료·비상금, 원)로 계산해요."],
  ],
  "oiyo-tax-records-guide": [
    [/ or call `get_oiyo_tax_records_guide` with `us`, `jp` or `uk`/, ""],
  ],
  "oiyo-korea-expat-guide": [
    [/1\. \*\*Find the topic\.\*\* Run `node scripts\/expat\.mjs topics "<their words>"` \(Node 22\+, no dependencies\)\./, "1. **Find the topic** in **Topics** below."],
    [/3\. \*\*Compute deadlines\*\* with `node scripts\/expat\.mjs deadlines '<json>' <today>`\. Never compute dates in your head\./, "3. **Compute deadlines** from **Deadline rules** below. Add the days or months to the date the user gave, then call `check_kr_business_day` on the result and use the business day it returns. Never guess dates."],
  ],
};

// Generated sections for skills whose data lived in a script.
const GENERATED = {
  "oiyo-korea-expat-guide": async () => {
    const m = await import(path.join(ROOT, "skills", "oiyo-korea-expat-guide", "scripts", "korea-expat-guide-2026.mjs"));
    const topics = m.EXPAT_TOPICS.map(t => [
      `### ${t.title} (\`${t.id}\`)`, "", t.summary, "",
      ...t.steps.map(s => `- ${s}`), "",
      `Law: ${t.cite.join("; ")}. Help: ${t.help.map(h => `${h.name}, ${h.how}`).join("; ")}.`, "",
    ].join("\n")).join("\n");
    return `\n## Deadline rules\n\n| From the date of | Deadline | Law |\n| --- | --- | --- |\n| Entry (staying over 90 days) | Register as a foreign resident within 90 days | Immigration Act Art. 31 |\n| Entry | Health insurance starts automatically after 6 months if not covered at work | National Health Insurance Act Art. 109 |\n| Moving | Report the new address within 15 days | Immigration Act Art. 36 |\n| A change of passport, employer or school | Report within 15 days | Immigration Act Art. 35 |\n| Last day of stay on the card | Apply before it; applications usually open 4 months earlier | Immigration Act Art. 25, HiKorea guidance |\n| Leaving the job | All wages and severance due within 14 days; wage claims expire after 3 years | Labor Standards Act Art. 36, 49 |\n| Work accident | Injury benefit claims expire after 3 years | Industrial Accident Compensation Insurance Act Art. 112 |\n\nThe first day is not counted, and a deadline on a weekend or holiday moves to the next business day (Civil Act Art. 157, 161). As of ${m.EXPAT_AS_OF}. ${m.EXPAT_NOTE}\n\n## Topics\n\n${topics}`;
  },
};

// MCP tools per skill. A regex over tool names; find_oiyo_tools is always added as the fallback.
const TOOL_MAP = {
  "kr-tax-advisor": /^(value_kr_unlisted_shares|calculate_kr_family_business_deduction|calculate_kr_incorporation_conversion|calculate_dcf_valuation|calculate_kr_corporate_tax|calculate_kr_depreciation|calculate_kr_tax_penalty|build_accounting_schedule|calculate_kr_deferred_tax|plan_kr_audit_materiality_sample|calculate_kr_vat_credits|check_kr_withholding_statement|calculate_kr_student_loan_repayment|compare_kr_bookkeeping_vs_estimate|check_kr_exempt_business_report|compare_kr_private_pension_tax|calculate_kr_simplified_withholding_tax|calculate_kr_join_leave_month_insurance|estimate_kr_midyear_leaver_settlement|analyze_journal_entries|get_kr_business_tax_calendar|check_kr_business_day|draft_kr_consult_memo)$/,
  "oiyo-business-strategist": /^(analyze_market_test|analyze_swot|calculate_unit_economics_runway|check_big_order_capacity|check_sales_rebates|classify_bcg_portfolio|compare_alternative_materials|evaluate_acquisition|evaluate_decision_tree|evaluate_influencer_deal|map_brand_positioning|plan_campaign_supply|plan_quality_recovery|rank_priorities|schedule_critical_path|calculate_cagr|plan_kr_small_business_month|get_kr_business_tax_calendar|check_kr_business_day)$/,
  "oiyo-kr-benefits-navigator": null, // already names its tools in the text
  "open-contract-writer": /^(draft_kr_property_contract|draft_kr_demand_letter|check_kr_business_day)$/,
  "oiyo-kr-life-desk": /^(find_kr_life_desk|prepare_kr_expert_visit|draft_kr_consult_memo|draft_kr_demand_letter|check_kr_household_finance|plan_kr_after_death_tasks|find_kr_appeal_deadlines|check_kr_business_day)$/,
  "oiyo-korea-expat-guide": /^(check_kr_business_day|get_kr_holidays|get_kr_minimum_wage|calculate_kr_wage_guarantee|calculate_severance_pay|calculate_kr_injury_leave_pay|calculate_health_insurance|calculate_kr_f27_points|calculate_unemployment_benefits)$/,
  "oiyo-tax-records-guide": /^(get_us_tax_calendar|get_jp_tax_calendar|get_uk_tax_calendar|check_uk_making_tax_digital)$/,
  "oiyo-jp-tax-guide": /^(get_jp_tax_calendar|calculate_jp_blue_return_deduction|check_jp_consumption_tax|calculate_jp_invoice_transition|calculate_jp_penalty_tax|calculate_jp_appeal_deadlines|calculate_jp_depreciation)$/,
  "oiyo-us-tax-guide": /^(get_us_tax_calendar|calculate_us_self_employment_tax|calculate_us_estimated_tax|calculate_us_irs_penalty|calculate_us_tax_appeal_deadlines|calculate_us_depreciation)$/,
  "oiyo-uk-tax-guide": /^(get_uk_tax_calendar|check_uk_making_tax_digital|calculate_uk_self_employed_tax|check_uk_vat_registration|calculate_uk_sa_penalty|calculate_uk_late_payment_interest|calculate_uk_tax_appeal_deadlines|calculate_uk_capital_allowances)$/,
  "oiyo-fr-tax-guide": /^(get_fr_tax_calendar|calculate_fr_micro_entrepreneur|check_fr_vat_franchise|calculate_fr_tax_penalty|calculate_fr_claim_deadline|calculate_fr_depreciation)$/,
  "oiyo-es-tax-guide": /^(get_es_tax_calendar|calculate_es_autonomo_quota|calculate_es_vat|calculate_es_late_filing_surcharge|calculate_es_tax_sanction|calculate_es_appeal_deadlines|calculate_es_depreciation)$/,
  "oiyo-cn-tax-guide": /^(get_cn_tax_calendar|calculate_cn_business_income_tax|calculate_cn_comprehensive_income_tax|calculate_cn_small_profit_cit|check_cn_small_scale_vat|calculate_cn_late_payment_surcharge|calculate_cn_tax_appeal_deadlines|calculate_cn_depreciation)$/,
  "oiyo-tw-tax-guide": /^(get_tw_tax_calendar|calculate_tw_income_tax|check_tw_business_tax|calculate_tw_late_fee|calculate_tw_tax_appeal_deadlines|calculate_tw_depreciation)$/,
  "oiyo-de-guide": /^(calculate_de_income_tax|calculate_de_notice_period|check_de_minimum_wage|check_de_einvoicing)$/,
  "oiyo-sg-guide": /^(calculate_sg_income_tax|calculate_sg_cpf|calculate_sg_notice_period|calculate_sg_overtime_leave_pay)$/,
  "oiyo-ca-guide": /^(check_ca_minimum_wage|calculate_ca_cpp_ei|calculate_ca_employer_cost|calculate_ca_ei_parental|calculate_ca_corporate_tax|calculate_ca_cca|get_ca_tax_calendar)$/,
  "oiyo-au-guide": /^(check_au_minimum_wage|calculate_au_take_home|calculate_au_employer_cost|calculate_au_parental_leave_pay|calculate_au_company_tax|calculate_au_small_business_depreciation|get_au_tax_calendar)$/,
  "oiyo-de-everyday-law-guide": /^(calculate_de_inheritance_tax|calculate_de_garnishment|check_de_withdrawal_deadline|check_de_rent_deposit|check_de_limitation_period)$/,
  "oiyo-small-business-vat-guide": /^(calculate_de_kleinunternehmer_vat|calculate_sg_gst_registration)$/,
  "oiyo-labor-practice-guide": /^(calculate_jp_overtime_cap_check|calculate_uk_irregular_hours_holiday)$/,
  "oiyo-court-fee-guide": /^(calculate_jp_court_fee|calculate_de_court_fee|check_uk_limitation_small_claims)$/,
  "oiyo-fresh-start-guide": /^(check_tw_debt_clearance|check_es_second_chance|get_es_inheritance_deadline|calculate_(jp|us|fr)_garnishment|check_uk_debt_relief_order|check_(sg|ca|au)_debt_relief_options|check_cn_private_loan_interest_cap)$/,
  "oiyo-world-law-intake": /^(start_world_law_intake|get_world_professional_scope)$/,
  "oiyo-world-labor-guide": /^(calculate_(jp|uk|fr|es|cn|tw)_labor_exit|check_us_labor_rights|calculate_(es|fr)_unemployment_benefit)$/,
  "oiyo-world-tenancy-guide": /^(check_jp_rental_deposit_notice|check_uk_tenancy_deposit_notice|check_us_security_deposit_notice|check_fr_deposit_notice_irl|check_es_fianza_preaviso|check_cn_rental_contract_deposit|check_tw_rental_deposit_termination|check_ca_rent_deposit_increase)$/,
  "oiyo-world-consumer-guide": /^(check_jp_cooling_off|check_uk_cancellation_period|check_fr_retractation|check_es_desistimiento|check_cn_7day_return|check_tw_7day_cancellation|check_us_cooling_off)$/,
  "oiyo-world-inheritance-guide": /^(calculate_jp_inheritance_gift_tax|calculate_uk_inheritance_tax|check_us_estate_gift_exclusion|calculate_fr_droits_succession|check_tw_estate_tax_deadline|calculate_cn_inheritance_shares|calculate_sg_intestate_succession|get_ca_estate_return_deadlines|check_au_inherited_house_cgt)$/,
  "oiyo-world-claims-guide": /^(check_jp_limitation_small_claims|check_uk_limitation_small_claims|check_ca_limitation_small_claims|check_fr_prescription|check_tw_limitation_small_claims|check_cn_small_claims|check_world_limitation_small_claims)$/,
  "oiyo-world-employer-cost-guide": /^calculate_(jp|uk|us|es)_employer_cost$/,
  "oiyo-world-self-employed-guide": /^calculate_world_self_employed_tax$/,
  "oiyo-world-parcel-import-guide": /^calculate_world_parcel_import_duty$/,
  "oiyo-world-company-calendar": /^check_((jp|uk|us|fr)_company_calendar|world_company_calendar)$/,
  "oiyo-world-einvoice-guide": /^(check_fr_einvoicing|calculate_jp_invoice_transition|check_es_verifactu)$/,
  "oiyo-world-tax-residency-guide": /^check_((us|uk|es|tw|jp|fr)_residency|world_tax_residency)$/,
  "oiyo-world-take-home-guide": /^calculate_(uk|us|jp|fr|es)_take_home$/,
  "oiyo-world-withholding-guide": /^check_(jp|us|fr|es|tw|de|kr|uk|cn|sg|ca|au)_withholding$/,
  "oiyo-world-corporate-tax-guide": /^calculate_(jp|uk|us|fr|es|de)_corporate_tax$/,
  "oiyo-world-home-purchase-guide": /^calculate_(uk|jp|fr|es|cn)_home_purchase_tax$/,
  "oiyo-world-home-loan-guide": /^(calculate_world_mortgage_rules|calculate_world_home_purchase_or_sale_tax)$/,
  "oiyo-world-family-money-guide": /^(calculate_world_child_benefit|calculate_world_student_loan_repayment|calculate_world_medical_cost_cap|check_world_legal_aid_eligibility|calculate_world_energy_bill|get_world_vaccination_schedule|calculate_world_vehicle_tax|calculate_world_child_support)$/,
  "oiyo-world-late-payment-guide": /^calculate_(de|fr|es|uk)_late_payment_b2b$/,
  "oiyo-world-parental-pay-guide": /^(calculate_uk_maternity_pay|calculate_uk_child_benefit|calculate_jp_childcare_leave_benefit|calculate_jp_child_allowance|calculate_de_elterngeld)$/,
  "oiyo-world-tax-season-guide": /^(estimate_us_tax_refund_2026|estimate_jp_kakutei_2026|calculate_ca_take_home|calculate_au_take_home)$/,
  "oiyo-world-immigration-points-guide": /^(calculate_ca_crs_score|calculate_au_skilled_points|calculate_jp_hsp_points|check_uk_skilled_worker_salary)$/,
  "oiyo-world-abroad-money-guide": /^(check_au_tax_residency|check_ca_tax_residency|calculate_us_foreign_earned_income_exclusion|calculate_jp_foreign_tax_credit|check_uk_state_pension_abroad|calculate_ca_oas_abroad|plan_leaving_country_tax)$/,
  "oiyo-world-local-rules-guide": /^(get_de_tax_calendar|calculate_de_grunderwerbsteuer|calculate_de_minijob|calculate_de_employer_cost|calculate_de_afa|compare_cn_year_end_bonus_tax|estimate_cn_annual_tax_settlement|calculate_cn_employer_social_insurance_cost|calculate_tw_nhi_supplementary_premium|calculate_tw_employer_cost|calculate_tw_house_land_tax|calculate_fr_notary_fees|calculate_fr_unemployment_benefit|calculate_fr_employer_cost|calculate_es_unemployment_benefit|calculate_es_plusvalia_municipal|calculate_es_take_home|check_uk_making_tax_digital|calculate_uk_employer_cost|check_us_sales_tax_nexus|calculate_us_employer_cost|calculate_ca_registered_plan_room|calculate_ca_cpp_ei|calculate_ca_federal_termination|calculate_ca_self_employed_tax|check_ca_gst_hst_registration|calculate_au_help_repayment|calculate_au_transfer_duty|calculate_au_redundancy_pay|check_au_gst_registration|check_au_rental_bond|calculate_sg_stamp_duty|calculate_sg_tdsr|calculate_sg_cpf_housing_refund)$/,
  "oiyo-financial-planning-guide": /^(calculate_us_retirement_limits|compare_us_traditional_vs_roth|calculate_us_social_security_claiming|calculate_us_pmi_removal|calculate_uk_pension_tax_relief|plan_uk_lifetime_isa|calculate_uk_student_loan_repayment|plan_jp_nisa_limits|calculate_jp_ideco|calculate_jp_housing_loan_credit|calculate_cn_personal_pension_tax|calculate_cn_provident_fund_combo_loan|calculate_fr_per_deduction|calculate_es_pension_plan_limit|calculate_sg_cpf_housing_refund|estimate_kr_national_pension|plan_kr_quit|calculate_jp_furusato_limit|check_uk_marriage_allowance|compare_kr_national_pension_early_deferred|calculate_tw_labor_pension_voluntary|calculate_de_riester_ruerup|calculate_au_super_contribution_caps|calculate_ca_mortgage_stress_test)$/,
};

// Sentences that change per language.
const L = {
  en: {
    src: "the OIYO MCP tools listed under **OIYO MCP tools**",
    run: "the matching tool from **OIYO MCP tools** below",
    asof: "As-of date: the date each tool's answer gives.",
    hint: "The field names here are hints from the web tools; the MCP tool's own input schema decides.",
    head: "## OIYO MCP tools",
    intro: "This plugin connects the read-only OIYO calculator MCP server (`oiyo-calculations`). Take every number and date from these tools:",
    fallback: "If none of them fits, call `find_oiyo_tools` with the user's question. If no tool fits or the server can't be reached, don't calculate from memory; give the matching tools.oiyo.net page instead.",
    col: "| Tool | What it does |",
  },
  ko: {
    src: "아래 **OIYO MCP 도구**",
    run: "아래 **OIYO MCP 도구** 중 맞는 도구",
    asof: "기준일은 각 도구 답에 나오는 날짜예요.",
    hint: "필드 이름은 웹 도구 기준의 힌트예요. 실제 입력은 MCP 도구의 입력 스키마를 따르세요.",
    head: "## OIYO MCP 도구",
    intro: "이 플러그인에는 읽기 전용 OIYO 계산 MCP 서버(`oiyo-calculations`)가 연결돼 있어요. 숫자와 날짜는 모두 이 도구로만 구해요:",
    fallback: "맞는 도구가 없으면 사용자 질문을 그대로 `find_oiyo_tools`에 넣어 찾아요. 그래도 없거나 서버에 닿지 않으면 기억으로 계산하지 말고 tools.oiyo.net의 해당 페이지를 안내해요.",
    col: "| 도구 | 하는 일 |",
  },
  ja: {
    src: "下の OIYO MCP ツール",
    run: "下の OIYO MCP ツールから合うツール",
    asof: "基準日は各ツールの回答に出る日付です。",
    hint: "項目名はウェブ版の目安です。実際の入力は MCP ツールの入力スキーマに従います。",
    head: "## OIYO MCP ツール",
    intro: "このプラグインは読み取り専用の OIYO 計算 MCP サーバー（`oiyo-calculations`）につながっています。数字と日付はすべてこのツールで出します:",
    fallback: "合うものがなければ、ユーザーの質問をそのまま `find_oiyo_tools` に入れて探します。それでも見つからないかサーバーにつながらないときは、記憶で計算せず tools.oiyo.net の該当ページを案内します。",
    col: "| ツール | 内容 |",
  },
  zh: {
    src: "下方 OIYO MCP 工具",
    run: "下方 OIYO MCP 工具中对应的工具",
    asof: "基准日期以各工具回答中的日期为准。",
    hint: "字段名来自网页工具，仅供参考；实际输入以 MCP 工具的输入结构为准。",
    head: "## OIYO MCP 工具",
    intro: "本插件连接只读的 OIYO 计算 MCP 服务器（`oiyo-calculations`）。所有金额和日期都只用这些工具得出：",
    fallback: "如果没有合适的工具，把用户的问题原样交给 `find_oiyo_tools`。仍然没有或无法连接服务器时，不要凭记忆计算，改为提供 tools.oiyo.net 上对应的网页。",
    col: "| 工具 | 用途 |",
  },
  zht: {
    src: "下方 OIYO MCP 工具",
    run: "下方 OIYO MCP 工具中對應的工具",
    asof: "基準日期以各工具回答中的日期為準。",
    hint: "欄位名稱來自網頁工具，僅供參考；實際輸入以 MCP 工具的輸入結構為準。",
    head: "## OIYO MCP 工具",
    intro: "本外掛連接唯讀的 OIYO 計算 MCP 伺服器（`oiyo-calculations`）。所有金額與日期都只用這些工具得出：",
    fallback: "如果沒有合適的工具，把使用者的問題原樣交給 `find_oiyo_tools`。仍然沒有或無法連上伺服器時，不要憑記憶計算，改為提供 tools.oiyo.net 上對應的網頁。",
    col: "| 工具 | 用途 |",
  },
  es: {
    src: "las herramientas de **Herramientas MCP de OIYO**",
    run: "la herramienta que corresponda de **Herramientas MCP de OIYO**",
    asof: "Fecha de referencia: la que indica la respuesta de cada herramienta.",
    hint: "Los nombres de campo son orientativos; manda el esquema de entrada de la herramienta MCP.",
    head: "## Herramientas MCP de OIYO",
    intro: "Este plugin conecta el servidor MCP de cálculo de OIYO, de solo lectura (`oiyo-calculations`). Todas las cifras y fechas salen de estas herramientas:",
    fallback: "Si ninguna encaja, llama a `find_oiyo_tools` con la pregunta del usuario. Si sigue sin haber herramienta o el servidor no responde, no calcules de memoria; da la página de tools.oiyo.net que corresponda.",
    col: "| Herramienta | Qué hace |",
  },
  fr: {
    src: "les outils de **Outils MCP OIYO**",
    run: "l’outil correspondant de **Outils MCP OIYO**",
    asof: "Date de référence : celle qu’indique la réponse de chaque outil.",
    hint: "Les noms de champs sont indicatifs ; le schéma d’entrée de l’outil MCP fait foi.",
    head: "## Outils MCP OIYO",
    intro: "Ce plugin se connecte au serveur MCP de calcul OIYO, en lecture seule (`oiyo-calculations`). Tous les chiffres et toutes les dates viennent de ces outils :",
    fallback: "Si aucun ne convient, appeler `find_oiyo_tools` avec la question de l’utilisateur. S’il n’y en a toujours pas ou si le serveur ne répond pas, ne rien calculer de mémoire ; donner la page tools.oiyo.net correspondante.",
    col: "| Outil | Rôle |",
  },
  de: {
    src: "den Werkzeugen unter **OIYO-MCP-Werkzeuge**",
    run: "das passende Werkzeug aus **OIYO-MCP-Werkzeuge** unten",
    asof: "Stichtag: das Datum in der Antwort des jeweiligen Werkzeugs.",
    hint: "Die Feldnamen sind Hinweise aus den Webrechnern; maßgeblich ist das Eingabeschema des MCP-Werkzeugs.",
    head: "## OIYO-MCP-Werkzeuge",
    intro: "Dieses Plugin verbindet den schreibgeschützten OIYO-Rechen-MCP-Server (`oiyo-calculations`). Alle Beträge und Daten kommen nur aus diesen Werkzeugen:",
    fallback: "Passt keines, `find_oiyo_tools` mit der Frage der Nutzerin oder des Nutzers aufrufen. Gibt es dann immer noch keins oder ist der Server nicht erreichbar, nicht aus dem Gedächtnis rechnen, sondern die passende Seite auf tools.oiyo.net nennen.",
    col: "| Werkzeug | Wofür |",
  },
};

const LANG = {
  "oiyo-jp-tax-guide": "ja", "oiyo-cn-tax-guide": "zh", "oiyo-tw-tax-guide": "zht",
  "oiyo-es-tax-guide": "es", "oiyo-fr-tax-guide": "fr", "oiyo-de-guide": "de",
  "kr-tax-advisor": "ko", "oiyo-business-strategist": "ko", "oiyo-kr-benefits-navigator": "ko",
  "oiyo-kr-life-desk": "ko", "oiyo-kr-law-guide": "ko", "open-contract-writer": "ko",
};

function shortDesc(name) {
  const d = TOOLS[name] || "";
  if (d.length <= 140) return d;
  return d.slice(0, d.lastIndexOf(" ", 137)) + "…";
}

function transform(skill, text) {
  const l = L[LANG[skill] || "en"];
  let s = text;
  for (const [re, to] of SPECIAL[skill] || []) {
    if (!re.test(s)) throw new Error(`${skill}: hand edit no longer matches ${re}`);
    s = s.replace(re, to);
  }
  s = s.replace(/scripts\/calc\.mjs 또는 웹 도구로/g, "OIYO MCP 도구나 웹 도구로");
  // Links to the full edition's per-skill README (install steps) don't exist here.
  s = s.replace(/ ?See \[installation and examples\]\(README\.md\)\./g, "");
  s = s.replace(/references\/hometax-download\.json/g, "references/hometax-menus.json");
  // CLI flags read as shell commands to the directory check; the MCP tools take the same value as a field.
  s = s.replace(/add `--audience=person`/g, "set `audience` to `person`").replace(/or `--audience=pro`/g, "or to `pro`");
  // "As-of date: `X` in `scripts/y.mjs`." and its translations.
  s = s.replace(/As-of date: `[^`]+` in `scripts\/[^`]+`\.?/g, l.asof)
    .replace(/As-of date: \S+ \(`asOf` in every result\)\.?/g, l.asof)
    .replace(/基准日期：`scripts\/[^`]+` 中的 `[^`]+`。/g, l.asof)
    .replace(/基準日期：`scripts\/[^`]+` 中的 `[^`]+`。/g, l.asof)
    .replace(/基準日は `scripts\/[^`]+` の `[^`]+`。/g, l.asof)
    .replace(/Fecha de referencia: `[^`]+` en `scripts\/[^`]+`\./g, l.asof)
    .replace(/Date de référence : `[^`]+` dans `scripts\/[^`]+`\./g, l.asof)
    .replace(/Stichtag: `[^`]+` in `scripts\/[^`]+`\./g, l.asof);
  // A command line: `node scripts/... '<json>'` → the matching MCP tool.
  const cjk = ["ja", "zh", "zht"].includes(LANG[skill]);
  s = s.replace(cjk ? / ?`node scripts\/calc\.mjs[^`]*` ?/g : /`node scripts\/calc\.mjs[^`]*`/g, l.run);
  // Any other mention of the calculator script.
  s = s.replace(cjk ? / ?`scripts\/calc\.mjs` ?/g : /`scripts\/calc\.mjs`/g, l.src);
  s = s.replace(/^(\s*\d+\.)(?=\S)/gm, "$1 ");
  // Input tables keyed by script sub-commands: say the MCP schema decides.
  s = s.replace(/^(## (Inputs|Tools|入力|输入|輸入|Entradas|Entrées|Eingaben|도구)\s*\n)/m, `$1\n${l.hint}\n`);
  return s;
}

// The tool table under each skill. opts (country editions): filter = which tool names the plugin's server
// serves, server = its name in plugin.json, finder = whether find_oiyo_tools is there, lite = tools run through
// run_oiyo_tool. Returns "" when the skill names its tools in its own text.
function toolSection(skill, opts = {}) {
  const re = TOOL_MAP[skill];
  if (re === null) return "";
  const { filter = () => true, server = "oiyo-calculations", finder = true, lite = false } = opts;
  const l = L[LANG[skill] || "en"];
  const names = re ? Object.keys(TOOLS).filter(n => re.test(n) && filter(n)).sort() : [];
  if (finder) names.push("find_oiyo_tools");
  if (!names.length) return `\n${l.head}\n\n${NO_TOOL[LANG[skill] || "en"]}\n`;
  const rows = names.map(n => `| \`${n}\` | ${shortDesc(n).replace(/\|/g, "/")} |`);
  let intro = l.intro.replace("`oiyo-calculations`", `\`${server}\``);
  if (lite) {
    if (!LITE[LANG[skill] || "en"]) throw new Error(`${skill}: no lite sentence for ${LANG[skill]}`);
    intro += ` ${LITE[LANG[skill] || "en"]}`;
  }
  return `\n${l.head}\n\n${intro}\n\n${l.col}\n| --- | --- |\n${rows.join("\n")}\n\n${finder ? l.fallback : NO_FINDER[LANG[skill] || "en"]}\n`;
}

// Country editions whose server is /mcp/lite list only the finder and two gateway tools.
const LITE = {
  en: "The tools below run through `run_oiyo_tool` (tool name plus its arguments); read the input schema first with `describe_oiyo_tool`.",
  ko: "아래 도구는 `run_oiyo_tool`에 도구 이름과 입력을 넣어 실행하고, 입력 형식은 먼저 `describe_oiyo_tool`로 확인해요.",
};
// Country servers (/mcp/<cc>) have no finder.
const NO_FINDER = {
  en: "If none of them fits or the server can't be reached, don't calculate from memory; say which official office or OIYO Tools calculator to use instead.",
  ko: "맞는 도구가 없거나 서버에 닿지 않으면 기억으로 계산하지 말고, 확인할 공식 기관이나 OIYO Tools 계산기를 안내해요.",
  ja: "合うツールがないかサーバーにつながらないときは、記憶で計算せず、確認先の公的機関か OIYO Tools の計算機を案内します。",
  zh: "没有合适的工具或无法连接服务器时，不要凭记忆计算，改为告知应向哪个官方机构确认或使用 OIYO Tools 计算器。",
  zht: "沒有合適的工具或無法連上伺服器時，不要憑記憶計算，改為告知應向哪個官方機關確認或使用 OIYO Tools 計算器。",
  es: "Si ninguna encaja o el servidor no responde, no calcules de memoria; indica qué organismo oficial o qué calculadora de OIYO Tools usar.",
  fr: "Si aucun ne convient ou si le serveur ne répond pas, ne rien calculer de mémoire ; indiquer l’organisme officiel ou la calculatrice OIYO Tools à utiliser.",
  de: "Passt keines oder ist der Server nicht erreichbar, nicht aus dem Gedächtnis rechnen, sondern die zuständige Behörde oder den passenden OIYO-Tools-Rechner nennen.",
};
const NO_TOOL = {
  en: "This plugin's server has no calculator for this skill's questions in this country. Don't calculate from memory; give the rules and the official office to confirm with.",
  ko: "이 플러그인의 서버에는 이 나라에서 이 스킬에 맞는 계산 도구가 없어요. 기억으로 계산하지 말고 규칙과 확인할 공식 기관을 안내해요.",
  ja: "このプラグインのサーバーには、この国でこのスキルに合う計算ツールがありません。記憶で計算せず、ルールと確認先の公的機関を案内します。",
  zh: "本插件的服务器没有适合本技能在该国使用的计算工具。不要凭记忆计算，改为说明规则和应确认的官方机构。",
  zht: "本外掛的伺服器沒有適合本技能在該國使用的計算工具。不要憑記憶計算，改為說明規則與應確認的官方機關。",
  es: "El servidor de este plugin no tiene calculadora para estas preguntas en este país. No calcules de memoria; da las reglas y el organismo oficial que lo confirma.",
  fr: "Le serveur de ce plugin n’a pas de calculatrice pour ces questions dans ce pays. Ne rien calculer de mémoire ; donner les règles et l’organisme officiel à consulter.",
  de: "Der Server dieses Plugins hat für diese Fragen in diesem Land keinen Rechner. Nicht aus dem Gedächtnis rechnen, sondern die Regeln und die zuständige Behörde nennen.",
};

const leftovers = [];
// What each skill is made of, for the country editions below: SKILL.md without the tool table, and extra files.
const parts = {};
fs.rmSync(path.join(OUT, "skills"), { recursive: true, force: true });
for (const skill of fs.readdirSync(path.join(ROOT, "skills")).sort()) {
  const src = path.join(ROOT, "skills", skill, "SKILL.md");
  if (!fs.existsSync(src) || EXCLUDED[skill]) continue;
  const dest = path.join(OUT, "skills", skill);
  fs.mkdirSync(dest, { recursive: true });
  const override = path.join(OVERRIDES, skill, "SKILL.md");
  let out;
  if (fs.existsSync(override)) {
    out = fs.readFileSync(override, "utf8");
  } else {
    if (!(skill in TOOL_MAP)) throw new Error(`No MCP tool map for ${skill}: add it to TOOL_MAP or EXCLUDED`);
    out = transform(skill, fs.readFileSync(src, "utf8")).trimEnd() + "\n";
    if (GENERATED[skill]) out += await GENERATED[skill]();
    parts[skill] = { body: out, extras: [] };
    out += toolSection(skill);
  }
  parts[skill] ??= { body: out, extras: [], override: true };
  fs.writeFileSync(path.join(dest, "SKILL.md"), out);
  for (const entry of EXTRA_FILES[skill] || []) {
    // An entry is a path, or [source path, path in this edition] when the name has to change.
    const [extra, renamed] = Array.isArray(entry) ? entry : [entry, entry];
    const to = path.join(dest, renamed);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    let body = fs.readFileSync(path.join(ROOT, "skills", skill, extra), "utf8");
    if (extra.endsWith(".md")) body = body.replace(/scripts\/calc\.mjs 또는 웹 도구로/g, "OIYO MCP 도구나 웹 도구로");
    if (/scripts\/|node /.test(body) && extra.endsWith(".md")) leftovers.push(`${skill}/${extra}: mentions a script`);
    fs.writeFileSync(to, body);
    parts[skill].extras.push([renamed, body]);
  }
  for (const m of out.matchAll(/[^\n]*(scripts\/|node |python|\.mjs|\.py\b|references\/)[^\n]*/g)) {
    if (!(EXTRA_FILES[skill] || []).flat().some(f => m[0].includes(f))) leftovers.push(`${skill}: ${m[0].trim().slice(0, 120)}`);
  }
}

// ---------------------------------------------------------------------------------------------------------
// Country editions (2026-12-25, 세운 카드 「12개 나라 한꺼번에」): directory/open-oiyo-<cc>/, one plugin per
// country, each its own directory listing. Same skills as the country bundles in plugins/ (scripts/bundles.json)
// minus the ones EXCLUDED above, and the same MCP server as that bundle (/mcp/<cc>, Korea /mcp/lite).
//
// Rules from the 12-23 refusals of the oiyo-skills listing: once a plugin is live, an update is refused when
// changed text contains a web address ("Text changed in a plugin with commands", plugin.json, LICENSE and
// README included). So these editions carry no web address anywhere except the fixed link fields of
// plugin.json, and plugin.json has no version: it never has to change, and skill text can be updated freely.
// Official sources stay named (body, act, article); only the addresses go.
const BUNDLES = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "bundles.json"), "utf8"));
const MCP_BASE = "https://api-oiyo.861106.workers.dev/mcp";
const PRIVACY = "https://api.oiyo.net/privacy";

// Hosts named in skill text, and what to say instead. A host not listed here fails the build.
const HOSTS = {
  "tools.oiyo.net": "OIYO Tools", "api.oiyo.net": "OIYO",
  "gov.uk": "GOV UK", "www.gov.uk": "GOV UK", "legislation.gov.uk": "UK legislation",
  "impots.gouv.fr": "DGFiP (impots)", "service-public.gouv.fr": "Service-Public", "service-public.fr": "Service-Public",
  "entreprendre.service-public.gouv.fr": "Service-Public Entreprendre", "justice.fr": "le portail Justice",
  "canada.ca": "Government of Canada", "www.canada.ca": "Government of Canada",
  "nts.go.kr": "국세청", "www.nts.go.kr": "국세청", "s.nts.go.kr": "국세청", "hometax.go.kr": "홈택스", "mob.tbht.hometax.go.kr": "모바일 홈택스",
  "law.go.kr": "국가법령정보센터", "www.law.go.kr": "국가법령정보센터",
  "hikorea.go.kr": "HiKorea", "moel.go.kr": "MOEL", "comwel.or.kr": "COMWEL", "nhis.or.kr": "NHIS", "nps.or.kr": "NPS",
  "www.nta.go.jp": "国税庁", "nta.go.jp": "国税庁", "www.e-tax.nta.go.jp": "e-Tax", "laws.e-gov.go.jp": "e-Gov 法令検索", "courts.go.jp": "裁判所",
  "www.irs.gov": "IRS", "irs.gov": "IRS", "consumer.ftc.gov": "FTC", "reportfraud.ftc.gov": "ReportFraud",
  "gesetze-im-internet.de": "Gesetze im Internet", "bundesregierung.de": "Bundesregierung",
  "gov.cn": "中国政府网", "law.moj.gov.tw": "全國法規資料庫",
  "ato.gov.au": "ATO", "fairwork.gov.au": "Fair Work", "mom.gov.sg": "MOM", "cpf.gov.sg": "CPF Board", "mas.gov.sg": "MAS", "iras.gov.sg": "IRAS",
  "consumoresponde.es": "Consumo Responde",
};
const URL_RE = /https?:\/\/[^\s)>\]"'`|,;]+/g;
const HOST_RE = /(?<![\w@.\/-])((?:[a-z0-9-]+\.)+(?:net|com|org|kr|uk|jp|cn|tw|sg|ca|au|de|fr|es|gov|io|ai|dev|app))(?![\w-])(\/[^\s)\]"'`|,;]*)?/gi;
const unknownHosts = new Set();

function hostName(host) {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (HOSTS[h]) return HOSTS[h];
  unknownHosts.add(h);
  return h;
}

function stripAddresses(text) {
  let s = text;
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1");           // [text](url) → text
  // Our own calculator pages, alone or as a list of paths ("tools.oiyo.net/en/a/, /en/b/"): name the site.
  s = s.replace(/(https?:\/\/)?tools\.oiyo\.net(\/[\w\-\/]*)?(\s*[,·]\s*(https?:\/\/tools\.oiyo\.net)?\/[a-z]{2}\/[\w\-\/]*)*/g, "OIYO Tools");
  s = s.replace(/<https?:\/\/[^>]+>/g, "");
  s = s.replace(URL_RE, "");
  // "(gov.uk)", " · nhis.or.kr" and "ATO (ato.gov.au, myGov)": a host right after the body's own name adds nothing.
  s = s.replace(/ ?\((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?\)/gi, m => (/\.(net|com|org|kr|uk|jp|cn|tw|sg|ca|au|de|fr|es|gov)\b/i.test(m) ? "" : m));
  s = s.replace(/ · (?:[a-z0-9-]+\.)+[a-z]{2,}(?=[.\s;,]|$)/gim, "");
  s = s.replace(HOST_RE, (m, host) => hostName(host));
  // Tidy what the removals left: empty ": " lists, doubled spaces, " / " runs.
  return s.replace(/[ \t]+\//g, " /").replace(/(\/ ?){2,}/g, "/ ").replace(/(?<=\S)[ \t]{2,}/g, " ").replace(/ +([,.;:])(?=\s|$)/g, "$1").replace(/[ \t]+$/gm, "");
}

// JSON references: drop strings that are only an address; strip addresses inside other strings.
function stripJson(value) {
  if (Array.isArray(value)) return value.filter(v => !(typeof v === "string" && /^https?:\/\/\S+$/.test(v.trim()))).map(stripJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value)
      .filter(([, v]) => !(typeof v === "string" && /^https?:\/\/\S+$/.test(v.trim())))
      .map(([k, v]) => [k, stripJson(v)]));
  }
  return typeof value === "string" ? stripAddresses(value) : value;
}


function countryReadme(info, skills, server) {
  const list = skills.map(s => `- \`${s}\``).join("\n");
  return `# Open OIYO Skills: ${info.en}

Guide skills for law, tax, labor and everyday-life questions in ${info.en}. Each skill asks the questions that change the answer first, then gives deadlines, statute citations, estimates and the free official help line. Numbers and dates come only from the read-only OIYO calculator MCP server, never from the model's memory.

These skills give general information and estimates. They are not legal, tax, labor or immigration advice, and they never file, sign or submit anything for the user.

## What this plugin runs, sends and fetches

- **Runs:** nothing on your computer. This plugin contains Markdown and JSON files only.
- **Connects to:** one remote MCP server, \`${server}\`, operated by Oiyo Tech. It needs no account or key and has read-only calculator tools.
- **Sends:** only the figures and dates a skill passes to a calculator tool, such as a salary, a date of leaving a job or a purchase price. The server returns the result and does not store tool inputs. It keeps aggregate request counts (path, time, client software name) for up to 90 days. The privacy policy is linked from this plugin's listing.
- **Fetches:** nothing. Answers name the official body to check with.

## Skills (${skills.length})

${list}

Other countries have their own Open OIYO Skills plugin.

## License

CC BY 4.0, Oiyo Tech.
`;
}

const editions = [];
for (const [cc, info] of Object.entries(BUNDLES.countries)) {
  const name = `open-oiyo-${cc}`;
  const dir = path.join(ROOT, "directory", name);
  fs.rmSync(dir, { recursive: true, force: true });
  // Korea's bundle server (/mcp/lite) runs tools by name through run_oiyo_tool. The directory's policy check
  // read that as "runs script text returned by a server" (12-25 refusal), so the Korea edition uses the full
  // /mcp server the live Oiyo Skills listing uses, with the finder.
  const full = info.mcp === "lite";
  const lite = false;
  const server = full ? "oiyo-calculations" : `oiyo-${info.mcp}`;
  const filter = full ? () => true : n => n.includes(`_${cc}_`) || n.includes("_world_");
  const skills = Object.entries(BUNDLES.skills).filter(([s, v]) => (v.countries || []).includes(cc) && parts[s]).map(([s]) => s).sort();
  for (const skill of skills) {
    const p = parts[skill];
    let text = p.body;
    if (!p.override) text += toolSection(skill, { filter, server, finder: full, lite });
    const dest = path.join(dir, "skills", skill);
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, "SKILL.md"), stripAddresses(text));
    for (const [rel, body] of p.extras) {
      fs.mkdirSync(path.dirname(path.join(dest, rel)), { recursive: true });
      const out = rel.endsWith(".json") ? JSON.stringify(stripJson(JSON.parse(body)), null, 2) + "\n" : stripAddresses(body);
      fs.writeFileSync(path.join(dest, rel), out);
    }
  }
  fs.mkdirSync(path.join(dir, ".claude-plugin"), { recursive: true });
  fs.copyFileSync(path.join(OUT, ".claude-plugin", "icon.png"), path.join(dir, ".claude-plugin", "icon.png"));
  const manifest = {
    name,
    displayName: `Open OIYO Skills: ${info.en}`,
    description: `Open OIYO Skills for ${info.en}: ${skills.length} tax, work and everyday-law guide skills with the read-only OIYO calculator MCP server. Official-source guidance, not legal or tax advice.`,
    author: { name: "Seun Cho (Oiyo Tech)" },
    license: "CC-BY-4.0",
    keywords: [cc, info.en.toLowerCase(), "tax", "law", "labor", "calculator"],
    icon: ".claude-plugin/icon.png",
    privacyPolicyUrl: PRIVACY,
    mcpServers: { [server]: { type: "http", url: full ? MCP_BASE : `${MCP_BASE}/${info.mcp}` } },
  };
  fs.writeFileSync(path.join(dir, ".claude-plugin", "plugin.json"), JSON.stringify(manifest, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "README.md"), countryReadme(info, skills, server));
  editions.push(dir);
}

// Check what the directory checks: only Markdown/JSON/YAML/images, 500 KiB in all, and no command-like words.
// The directory's policy check refuses text that looks like commands (install steps, package managers,
// shell tools, $VARIABLES, settings-file names, hook names, agent files, CLI flags). It matches words,
// so keep every file (README and plugin.json included) free of them.
const POLICY = /\binstall(ation|ing|s|ed)?\b|\bdownload|\b(npm|npx|pnpm|yarn|pip3?|brew|uvx?|curl|wget|sudo|chmod)\b|git clone|\$[A-Z_]{2,}|\$\{|\.mcp\.json|CLAUDE\.md|AGENTS\.md|SessionStart|PreToolUse|PostToolUse|--[a-z][a-zA-Z-]+|&#\d+;|window\.(top|location)|\/plugin |marketplace add/i;
let failed = false;
function checkEdition(dir, { noAddresses = false } = {}) {
  let total = 0;
  const bad = [], flagged = [], addresses = [];
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      total += fs.statSync(p).size;
      if (!/\.(md|json|ya?ml|png|jpe?g|gif|webp)$/i.test(e.name) && e.name !== "LICENSE") bad.push(path.relative(dir, p));
      if (!/\.(md|json|ya?ml)$/i.test(e.name) && e.name !== "LICENSE") continue;
      const isManifest = path.relative(dir, p) === path.join(".claude-plugin", "plugin.json");
      fs.readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        const where = `${path.relative(dir, p)}:${i + 1}`;
        const m = line.match(POLICY);
        if (m) flagged.push(`${where}: "${m[0]}" in ${line.trim().slice(0, 100)}`);
        // plugin.json's link fields are the only place an address may sit.
        if (noAddresses && !isManifest && (/https?:\/\//.test(line) || new RegExp(HOST_RE.source, "i").test(line))) addresses.push(`${where}: ${line.trim().slice(0, 100)}`);
      });
    }
  };
  walk(dir);
  const label = path.relative(ROOT, dir);
  console.log(`${label}: ${(total / 1024).toFixed(1)} KiB`);
  if (flagged.length) console.log(`${label} directory policy words:\n  ` + flagged.join("\n  "));
  if (addresses.length) console.log(`${label} web addresses:\n  ` + addresses.join("\n  "));
  if (bad.length) console.log(`${label} not allowed:`, bad);
  if (total > LIMIT || bad.length || flagged.length || addresses.length) failed = true;
}
// 2026-12-25 (세운 카드 「Oiyo Skills부터 고치기」): the oiyo-skills listing's refused versions block every plugin
// from this repository, so this edition follows the same no-address rule: skill text is rewritten in place.
// plugin.json, README and LICENSE are hand-written without addresses (link fields of plugin.json excepted).
const stripTree = d => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) stripTree(p);
    else if (e.name.endsWith(".md")) fs.writeFileSync(p, stripAddresses(fs.readFileSync(p, "utf8")));
    else if (e.name.endsWith(".json")) fs.writeFileSync(p, JSON.stringify(stripJson(JSON.parse(fs.readFileSync(p, "utf8"))), null, 2) + "\n");
  }
};
stripTree(path.join(OUT, "skills"));
checkEdition(OUT, { noAddresses: true });
for (const dir of editions) checkEdition(dir, { noAddresses: true });
if (unknownHosts.size) { console.log("Hosts with no name in HOSTS:", [...unknownHosts].join(", ")); failed = true; }
if (leftovers.length) console.log("Script mentions left:\n  " + leftovers.join("\n  "));
if (failed || leftovers.length) process.exitCode = 1;
