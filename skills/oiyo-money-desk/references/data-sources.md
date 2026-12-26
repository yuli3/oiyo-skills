# 데이터와 MCP (2026-12-25 조사)

공식 원문 → 공식 업체 MCP → 커뮤니티 순으로 쓴다. 무료 한도는 바뀌니 연결할 때 다시 확인한다.

## 공식 원문 (무료)

| 나라 | 무엇 | 어디 |
|---|---|---|
| 한국 | 공시·재무제표(XBRL) | OpenDART https://opendart.fss.or.kr (인증키 무료) |
| 한국 | 시세·지수·투자자별 매매 | KRX 정보데이터시스템 https://data.krx.co.kr |
| 한국 | 금리·환율·통화량 | 한국은행 ECOS https://ecos.bok.or.kr |
| 한국 | 일별 주식 시세 API | 공공데이터포털 「금융위원회_주식시세정보」 https://www.data.go.kr |
| 미국 | 공시(10-K·10-Q·8-K)·XBRL | SEC EDGAR https://www.sec.gov/edgar |
| 미국 | 금리·물가·고용 | FRED https://fred.stlouisfed.org |

## 시세·재무 MCP (업체 공식, 무료 한도)

| 서버 | 무료 | 데이터 |
|---|---|---|
| Alpha Vantage (`mcp.alphavantage.co/mcp`) | 하루 25회 | 주식·외환·코인·옵션·지표·뉴스 |
| Financial Modeling Prep | 하루 250회 | 재무제표·공시·경제·일정 |
| Twelve Data (`mcp.twelvedata.com/mcp`) | 하루 800 크레딧 | 시세·지표 60+·재무 |
| Finnhub (`mcp.finnhub.io/mcp`) | 분당 60회 | 재무·추정치·실적 발표 원고 |
| Massive(옛 Polygon) | 분당 5회 | 주식·옵션·선물·지수 |
| EODHD | 하루 20회 | 세계 일봉·재무 |
| FRED MCP | 무료 | 경제 지표 |
| CoinGecko (`mcp.api.coingecko.com/mcp`) | 월 1만 크레딧 | 코인 시세 |

출처: geekflare 「12 Best MCP Servers for Financial Data in 2026」(2026-12 확인)와 각 업체 문서.

## 증권사 MCP (주의)

한국투자증권 Open API를 감싼 커뮤니티 MCP(예: migusdn/KIS_MCP_Server), 미국 Alpaca 등은 **주문 도구가 들어 있다.** 이 스킬은 주문을 하지 않으니, 연결하더라도 시세·잔고 읽기 도구만 허용하고 주문 도구는 꺼 둔다(Claude 설정의 도구 허용 목록). 모의투자 계좌부터.

## 비공식

yfinance(Yahoo 화면 데이터)는 편하지만 공식 API가 아니다. 수정주가·배당·분할 반영과 빈 날짜를 `backtest.mjs`의 경고(겹친 날짜)와 눈으로 확인하고, 결과에 "비공식 데이터"라고 적는다.
