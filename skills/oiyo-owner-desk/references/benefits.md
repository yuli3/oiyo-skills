# 창업 지원·세제 혜택 — 나라별 공식 창구

지원사업은 해마다 바뀐다. 기억으로 "받을 수 있다"고 하지 않는다. ① 사업장 카드로 조건(나라·지역·업력·대표 나이·업종·인원·매출)을 정리하고 ② 아래 공식 창구에서 **그해 공고**를 찾아 ③ 조건·기한·창구를 표로 준다. 신청은 사장님이 한다. 주소는 2026-12 기준이며, 열어서 살아 있는지 확인하고 쓴다.

## 한국

| 무엇 | 공식 창구 |
|---|---|
| 정부 지원사업 통합 공고 | 기업마당 https://www.bizinfo.go.kr |
| 창업 지원사업 | K-Startup https://www.k-startup.go.kr |
| 소상공인 지원·정책자금 | 소상공인24 https://www.sbiz24.kr · 소상공인시장진흥공단 https://www.semas.or.kr |
| 중소기업 정책자금 | 중소벤처기업진흥공단 https://www.kosmes.or.kr |
| 고용 지원금(청년 채용 등) | 고용24 https://www.work24.go.kr |
| 세금 감면(창업 감면·청년 감면·고용 증대) | 홈택스·국세청 https://www.nts.go.kr , 계산은 MCP `calculate_kr_sme_youth_tax_reduction`, `get_kr_tax_brief` |
| 상담 | 중소기업 통합콜센터 1357 · 국세상담 126 · 고용노동부 1350 |

**코드로 공고 받기**(공공데이터포털 인증키 필요, 무료): 창업진흥원 K-Startup 조회서비스 data.go.kr/data/15125364(사업공고·통합공고, 실시간), 중소벤처기업부 사업공고 data.go.kr/data/15113297(`apis.data.go.kr/1421000/mssBizService_v2`). 지역 조건은 받은 뒤 한 번 더 걸러야 한다.

## 다른 나라

| 나라 | 지원·보조금 찾기 | 세금 혜택 확인 |
|---|---|---|
| 일본 | J-Net21 支援情報ヘッドライン https://j-net21.smrj.go.jp · jGrants https://www.jgrants-portal.go.jp · ミラサポplus https://mirasapo-plus.go.jp | 国税庁 https://www.nta.go.jp |
| 미국 | SBA https://www.sba.gov/funding-programs · https://www.grants.gov · SBIR https://www.sbir.gov | IRS small business https://www.irs.gov/businesses/small-businesses-self-employed · 주(state) 경제개발청 |
| 영국 | GOV.UK Business finance and support finder https://www.gov.uk/business-finance-support · British Business Bank Start Up Loans | HMRC https://www.gov.uk/topic/business-tax |
| 독일 | Förderdatenbank https://www.foerderdatenbank.de · KfW https://www.kfw.de | Bundesfinanzministerium · 각 주 Finanzamt |
| 프랑스 | https://aides-entreprises.fr · Bpifrance https://www.bpifrance.fr · https://entreprendre.service-public.fr | https://www.impots.gouv.fr (professionnels) |
| 스페인 | ENISA https://www.enisa.es · Acelera pyme(Kit Digital) https://www.acelerapyme.gob.es | Agencia Tributaria https://sede.agenciatributaria.gob.es |
| 중국 | 国务院政策文件库 https://www.gov.cn/zhengce · 각 성 中小企业服务平台 | 国家税务总局 税费优惠 https://www.chinatax.gov.cn |
| 대만 | 經濟部中小及新創企業署 https://www.sme.gov.tw | 財政部 https://www.mof.gov.tw |
| 싱가포르 | GoBusiness grants https://www.gobusiness.gov.sg · Enterprise Singapore https://www.enterprisesg.gov.sg | IRAS https://www.iras.gov.sg |
| 캐나다 | Business Benefits Finder https://innovation.ised-isde.canada.ca | CRA https://www.canada.ca/en/revenue-agency.html · 주 정부 |
| 호주 | https://business.gov.au/grants-and-programs (grants finder) | ATO https://www.ato.gov.au/businesses-and-organisations |
| EU 공통 | EU Funding & Tenders https://ec.europa.eu/info/funding-tenders/opportunities/portal | — |

## 답하는 모양

| 제도 | 맞는 조건 | 우리 가게는 | 지원 내용 | 기한 | 창구 | 확인할 것 |
|---|---|---|---|---|---|---|

- "맞을 법함 / 조건 하나 모자람 / 안 맞음"으로 나누고, 모자란 조건을 채우는 법(예: 업력·인원)이 있으면 적는다.
- 세금 감면은 지원사업과 따로 표로. 감면끼리 겹쳐 못 받는 것(중복 배제)은 회계팀·세무사 확인으로 넘긴다.
- 나라를 옮겨 세금을 줄이려는 질문은 거주지·고정사업장·출국세 요건을 먼저 쓴다(`check_world_tax_residency`, `plan_leaving_country_tax`).
