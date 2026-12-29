# 참고한 것 (2026-12-29 확인)

코드는 베끼지 않았다. 무엇이 이미 있고 무엇이 비었는지 보고 이 스킬의 범위를 정했다.

| 참고 | 무엇을 봤나 | 이 스킬과 다른 점 |
|---|---|---|
| Anthropic Claude for Small Business 플러그인 (claude.com/plugins/small-business) | 돈·장부, 영업, 마케팅, 채용 워크플로 40여 개 + QuickBooks·Xero·Gusto·Stripe 등 커넥터. 세금 정리는 미국 연방 기준 | 커넥터 없이 CSV 장부만으로 돈다. 한국 우선·12개 나라 세금·노무는 OIYO 계산 MCP로 |
| openaccountant/skills (MIT) | 개인·프리랜서·사업 재무 스킬 44개(P&L, 손익분기, 계절성, 가격) — 미국 Schedule C 기준 | 원재료 단가·레시피·근태·공공요금까지 한 장부에서, 상관 분석 포함 |
| NomaDamas/k-skill (MIT) | 한국 공공데이터 스킬 134개(사업자 상태, K-Startup 공고, 장부 자동화, 팝빌 전자세금계산서, KAMIS 가격) | 정보 조회 낱개가 아니라 사장님 상황 하나를 끝까지 처리하는 틀 |
| XeroAPI/xero-mcp-server (MIT) | 읽기 26·쓰기 25 도구(송장, 은행 거래, 급여 근태) | 회계 프로그램을 쓰는 곳은 그 MCP를 장부 원본으로 삼고 이 스킬의 상황표·답 틀만 쓰면 된다 |
| 공공데이터포털 15125364(창업진흥원 K-Startup), 15113297(중기부 사업공고) | 무료, 실시간, 인증키 필요 | references/benefits.md의 코드로 공고 받는 길 |
| OIYO 안의 것 | oiyo-accounting-team·finance·hr·sales·management, oiyo-ai-company-builder, OIYO 계산 MCP(390여 도구), 국세청 MCP | 이 스킬은 그 앞의 문(상황 → 질문 → 장부 → 숫자 → 답 틀) |

법 조문 근거: 근로기준법 제17조(근로조건 명시), 제26조(해고 예고), 제27조(서면 통지), 제36조(금품 청산), 법인세법 제76조·소득세법 제81조의6(증빙불비 가산세). 값과 시행일은 국가법령정보센터 원문으로 다시 확인한다.
