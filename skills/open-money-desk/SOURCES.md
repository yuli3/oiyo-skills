# 출처

남의 코드는 복사하지 않았다. 흐름과 점검 기준만 골라 한국 시장(거래세·세금·공시)에 맞게 새로 썼고, 스크립트는 모두 새로 작성했다.

| 가져온 것 | 어디서 | 뺀 것 |
|---|---|---|
| "제일 덜 무너지는 규칙" 원칙, 변수 ±25·50% 이웃 점검, 비용 2배, 기간 쪼개기, 최소 거래 30번, 시험 변형 수 묻기 | [tradermonty/claude-trading-skills](https://github.com/tradermonty/claude-trading-skills) @402a117 (MIT) backtest-expert | 파이썬 평가 스크립트, 미국 데이터 API 키 의존 |
| 고정 비율·ATR·켈리 크기, 한 종목 상한 | 같은 저장소 position-sizer | 소수점 주식 |
| 일·주·월 손실 한도와 연속 손실 쉬기 기본값(2%·5%·8%·2번 24시간) | 같은 저장소 drawdown-circuit-breaker | 미국 거래일 달력, 일지 YAML 형식 |
| 주문 전 점검(계획·손절·위험 금액·복수 매매, GO/NO_GO/REVIEW), "주문은 내지 않음" | 같은 저장소 pre-trade-discipline-gate | 승인 규칙 장부 |
| 실적 분석은 예상 대비 차이부터, 숫자마다 원문 링크, DCF는 민감도 표와 같이 | [anthropics/financial-services](https://github.com/anthropics/financial-services) @18162e3 (Apache-2.0) equity-research/earnings-analysis, financial-analysis/dcf-model | 기관 보고서 서식(분량·글꼴), 엑셀 작성 단계 |
| 투자 판단을 여러 관점으로 나눠 보기(가치·성장·위험 관리 분리) | [virattt/ai-hedge-fund](https://github.com/virattt/ai-hedge-fund) @4b9a91e (MIT) | 유명 투자자 흉내 에이전트, 주문 시뮬레이션 |
| 인기 순위 참고 | claudemarketplaces.com 「Finance & Trading skills」(2026-12-24), Snyk 「Top Claude skills for finance」 | — |

## 세법·시장 규칙 (2026-12-25 확인)

- 증권거래세 2026-01-01부터 코스피 0.05%+농특세 0.15%, 코스닥 0.20%, 코넥스 0.10%: 증권거래세법 시행령 제5조 개정, [세정일보 2025-12-01](https://www.taxtimes.co.kr/mobile/article.html?no=272624).
- 고배당 기업 배당소득 분리과세 14/20/25/30%: [KB Think 「2026년 달라지는 세법」](https://kbthink.com/tax/expert/gw/251230.html).
- 대주주 기준 50억 원 유지(2025-09-15 기획재정부): [한국경제](https://www.hankyung.com/article/202509153348i).
- 가상자산 과세 2029-01-01로 연기, 손실 3년 이월(2026-12-02 국회 본회의): [SBS Biz](https://biz.sbs.co.kr/amp/article/20000350436).
- 해외주식 양도소득 연 250만 원 기본공제, 20%+지방소득세 2%, 2020년부터 국내 과세 주식과 손익 통산: 국세청 「해외주식과 세금」 안내 https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=74295 . 금액은 OIYO 계산 MCP `compare_kr_overseas_stock_vs_etf_tax`로 낸다.
