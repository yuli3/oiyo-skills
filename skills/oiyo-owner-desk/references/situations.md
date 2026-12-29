# 상황표 — 말을 들으면 어느 줄인지 정하고, 그 줄대로

"물을 것"은 아직 모르는 것만 한 번에. "도구"는 OIYO 계산 MCP 이름(한국 기준; 다른 나라는 같은 뜻의 `<cc>` 도구). 날짜·금액 기준은 2026-12 확인, 해가 바뀌면 MCP 값으로 다시 본다.

## 돈 들어오고 나감

| 상황 | 물을 것 | 장부 | 도구 | 넘길 것 |
|---|---|---|---|---|
| 영수증·카드 전표 | 사업 관련인지, 누구와(접대·직원 식대), 결제수단 | transactions(kind=cost 종류, evidence) | — | 계정·증빙 판정 한 줄. 3만 원 넘는 간이영수증이면 적격증빙 안내(법인세법 제76조·소득세법 제81조의6 증빙불비 가산세) |
| 세금계산서 받음/보냄 | 매입/매출, 공급시기, 면세 품목인지 | transactions(evidence=tax_invoice) | 거래처 확인 `check_kr_business_status`(nts MCP) | 발급 기한(공급시기 다음 달 10일) 안에 났는지, 매입세액 공제 요건 |
| 매출 정산(카드사·배달앱·오픈마켓) | 정산 파일, 수수료 포함 여부 | transactions(sale, 수수료는 other) | `analyze_journal_entries` | 정산액과 장부 차이 표 |
| 통장 내역 정리 | 파일, 쓰는 세무 프로그램 | transactions 일괄 | `analyze_journal_entries` | 애매한 줄 질문 목록 → 업로드 CSV(`oiyo-accounting-team`) |
| 돈 못 받음 | 금액, 약속일, 증거 | memo | `draft_kr_demand_letter`, `check_world_limitation_small_claims` | 독촉 문안(보내기는 사장님), 소멸시효 |

## 사람

| 상황 | 물을 것 | 장부 | 도구 | 넘길 것 |
|---|---|---|---|---|
| 직원 입사 | 이름(장부엔 별칭), 시작일, 시급/월급, 주 소정시간, 근무 요일, 수습 여부, 상시 근로자 수 | staff | `check_kr_employment_contract`, `get_kr_minimum_wage`, `check_kr_probation_minimum_wage`, `calculate_weekly_allowance`, `calculate_kr_join_leave_month_insurance`, `check_kr_workforce` | 입사 체크리스트: 서면 근로계약서 교부(근로기준법 제17조), 4대보험 취득신고, 첫 급여일, 주휴 대상 여부 |
| 급여 계산 | 이번 달 근태 마감, 수당 | attendance → 급여는 MCP | `calculate_net_salary`, `calculate_overtime_pay`, `calculate_kr_ordinary_wage`, `calculate_kr_simplified_withholding_tax` | 급여 표, 원천세 신고·납부 다음 달 10일 |
| 휴가·연차 | 입사일, 출근율, 사업장 5인 이상 여부 | attendance(leave) | `calculate_annual_leave`, `plan_kr_annual_leave_promotion` | 남은 연차, 사용 촉진 날짜 |
| 출산·육아 | 예정일, 고용보험 기간 | staff memo | `calculate_kr_maternity_leave_pay`, `calculate_kr_reduced_hours_childcare_pay` | 회사·고용보험 몫 나눔, 대체인력 지원 확인 |
| 퇴사(본인 사직) | 마지막 근무일, 사유, 근속, 최근 3개월 임금 | staff(end) | `calculate_severance_pay`, `estimate_kr_midyear_leaver_settlement`, `check_kr_voluntary_quit_unemployment` | 금품청산 14일(근로기준법 제36조), 4대보험 상실신고(건강보험 14일 안, 국민연금·고용·산재 다음 달 15일), 퇴직금은 IRP 이전이 원칙(예외: 300만 원 이하 등), 퇴직소득세·중도 퇴사자 연말정산, 후임 채용 |
| 해고·권고사직 | 사유, 통보일, 상시 인원 | memo | `calculate_kr_dismissal_notice_pay` | 해고예고 30일(제26조), 서면 통지(제27조) — 노무사 상담 권함 |
| 근무 시간 넘침 | 주별 근태 | attendance | `desk.mjs analyze`(52시간 주), `calculate_overtime_pay` | 넘은 주 표, 바꿀 근무표 |

## 원가·가격·성장

| 상황 | 물을 것 | 장부 | 도구 | 넘길 것 |
|---|---|---|---|---|
| 단가·원가 계산 | 상품별 재료와 양, 재료 사는 값 | products, recipes, materials | `desk.mjs analyze` | 상품별 재료비·재료비 비율·전체 이익률(어림) 표 |
| 원재료 값 올랐음 | 어떤 재료, 언제부터, 얼마 | materials 새 줄 | `desk.mjs analyze`(10% 오르면 이익 감소, 상관), `compare_alternative_materials` | 가격 인상/양 조정/대체 재료 세 선택지 |
| 가격 올릴까 | 지금 가격, 경쟁 가격, 단골 비중 | products | `desk.mjs analyze`, `evaluate_decision_tree` | 인상 폭별 이익·손님 감소 경계표 |
| 성장하고 있나 | 기간 | transactions | `desk.mjs analyze`(지난달·작년 같은 달·추세·1년 환산), `calculate_cagr` | 성장 그림 + 계절 영향 주의 |
| 큰 주문·행사 | 수량, 납기, 재료 재고 | — | `check_big_order_capacity`, `plan_campaign_supply` | 할 수 있나·모자라는 것 |
| 이 사업 계속할까 | 투자액, 월 고정비, 현금 | — | `calculate_unit_economics_runway`, `calculate_dcf_valuation` | 버틸 개월 수·접을 조건 |

## 공공요금·고정비

| 상황 | 물을 것 | 장부 | 도구 | 넘길 것 |
|---|---|---|---|---|
| 전기·가스·수도 요금 | 고지서(사용량·요금), 계약 종별 | utilities | `desk.mjs analyze`, `calculate_world_energy_bill`, `calculate_gas_bill` | 작년 같은 달 대비, 사용량 vs 단가 탓 나누기 |
| 상가 월세 인상 통보 | 지금 보증금·월세, 인상안, 계약일 | memo | `check_kr_commercial_rent_increase` | 상한(상가임대차법) 넘는지 |
| 차량 비용 | 차종·명의·운행기록 | transactions | `calculate_kr_business_car_expense` | 경비 한도 |
| 설비 샀음 | 금액·내용연수 | transactions(asset) | `calculate_kr_depreciation` | 상각표 |

## 세금·신고·제도

| 상황 | 물을 것 | 장부 | 도구 | 넘길 것 |
|---|---|---|---|---|
| 이번 달 할 일·신고 달력 | 개인/법인, 과세 유형, 직원 유무 | — | `get_kr_business_tax_calendar`, `plan_kr_small_business_month`, `check_kr_business_day` | D-day 표 |
| 부가세 | 기간, 매출·매입 합계 | vatLedger | `desk.mjs analyze`(장부 합계), `calculate_kr_vat_credits`, `compare_kr_general_vs_simplified_vat` | 예상 납부 표, 공제 빠진 것 |
| 종소세·법인세 미리 보기 | 누계 손익, 공제 | — | `oiyo-accounting-team` 가결산, `calculate_kr_corporate_tax`, `calculate_kr_yellow_umbrella_deduction`, `calculate_kr_sme_youth_tax_reduction` | 세금 미리 보기·절세 시험 |
| 장부 쓸까 추계할까 | 업종, 매출 | — | `compare_kr_bookkeeping_vs_estimate` | 비교표 |
| 법인 전환할까 | 이익, 가족 급여, 부동산 유무, 앞으로 3년 이익 | — | `calculate_kr_incorporation_conversion`, `calculate_kr_corporate_tax` | 개인 vs 법인 세금·건보료·현금 꺼내기 비교 |
| 가산세 걱정 | 놓친 신고·기한 | — | `calculate_kr_tax_penalty`, `find_kr_appeal_deadlines` | 지금 하면 줄어드는 몫 |
| 창업 지원·세제 혜택 | 나라·지역, 업력, 대표 나이, 업종, 인원, 매출 | 사업장 카드 | `plan_kr_youth_benefits`, `calculate_kr_sme_youth_tax_reduction`, `get_kr_tax_brief` + [나라별 공식 창구](benefits.md) | 맞을 법한 제도 표(조건·기한·창구), "그해 공고 확인" |
| 어느 나라가 세금 낮나 | 예상 이익, 법인/개인, 실제 거주지 | — | 나라별 `calculate_<cc>_corporate_tax`, `calculate_world_self_employed_tax`, `check_world_tax_residency` | 같은 이익 기준 나라 비교표 + 거주·고정사업장 경고 |
| 세무사·노무사 만나기 전 | 고민, 자료 | — | `prepare_kr_expert_visit`, `draft_kr_consult_memo`, `get_kr_professional_scope` | 상담 메모 한 장 |

## 결과물 요청

| 요청 | 쓰는 것 |
|---|---|
| "대시보드 뽑아 줘" | `desk.mjs dashboard` → HTML 한 장(시트·노션이 연결돼 있으면 거기에 같은 표) |
| "재무제표", "손익계산서" | `desk.mjs statements` + [outputs.md](outputs.md#재무제표) 틀. 신고용은 결산 뒤 세무사 |
| "보고서", "월간 경영 보고" | [월간 보고서 틀](outputs.md#월간-경영-보고서) |
| "기안서", "품의서" | [기안서 틀](outputs.md#기안서) |
| "ERP처럼", "장부 체계" | [장부 표 7개](books.md) + `desk.mjs init` |
| "사업계획서" | `oiyo-management-team` |
