# 장부 — 표 7개와 사업장 카드

ERP 대신 CSV(구글 시트·엑셀·노션 표로 같은 열) 일곱 개면 된다. `node scripts/desk.mjs init <폴더>`가 빈 표를 만든다. 머리글은 영어나 한국어(날짜·구분·금액…) 둘 다 읽는다. 금액은 **부가세 뺀 공급가액**을 `amount`에, 부가세는 `vat`에.

## 사업장 카드

한 번 들으면 적어 두고 다시 묻지 않는 것. 장부 폴더의 `business.md`에 둔다.

```
나라: kr        지역: 서울 마포구      업종: 카페(음식점)
형태: 개인 / 법인   과세 유형: 일반 / 간이 / 면세   개업일: 2024-02-01
대표 나이대: 30대   상시 근로자: 3명(5인 미만)   결산월: 12
쓰는 것: 카드 단말기 ○○, 배달앱 2곳, 세무 프로그램/세무사 유무
```

## 표

| 표 | 열 | 쓰는 법 |
|---|---|---|
| `transactions` 거래 | date, kind, category, item, qty, amount, vat, counterparty, evidence, memo | kind: sale(매출)·material(원재료)·labor(인건비)·utility(공공요금)·rent(임대료)·other(기타 비용)·tax(세금)·asset(설비)·loan(대출, 받으면 +)·owner(사장 인출). evidence: tax_invoice·card·cash_receipt·receipt(간이영수증)·none. 매출에 item·qty를 적으면 상품별 판매 개수가 잡힌다 |
| `products` 상품 | product, price, vat_included | 판매가. 부가세 포함 가격이면 vat_included=y |
| `recipes` 레시피·자재 명세 | product, material, qty_per_unit, unit | 한 개 만드는 데 드는 재료와 양(BOM) |
| `materials` 재료 단가 | date, material, unit, price | 살 때마다 한 줄(단위당 값). 값의 역사가 원가·상관 분석의 재료 |
| `staff` 직원 | staff, role, start, end, pay_type, wage, weekly_hours | 이름은 별칭으로. pay_type: hourly·monthly. 퇴사하면 end |
| `attendance` 근태 | date, staff, in, out, break_min, leave | 시간은 09:00 꼴. 휴가 날은 leave에 연차·병가 |
| `utilities` 공공요금 | month, kind, amount, usage | 고지서 한 장 = 한 줄. 거래 장부에도 utility로 적었으면 이 표는 사용량 기록용 |

## 기장 규칙 (한국, 2026-12)

- 계정은 낱말만 보고 정하지 않는다: 식대는 직원 복리후생인지 거래처 접대인지, 차량은 업무용인지 묻는다.
- 적격증빙: 세금계산서·계산서·카드·현금영수증. 3만 원 넘는 지출을 간이영수증으로만 받으면 증빙불비 가산세(2%) 대상이 될 수 있다. 경조사비는 20만 원까지 청첩장 등으로.
- 면세 품목(우유·채소 등 미가공 식료품)은 부가세 0, 의제매입세액공제 대상인지 회계팀에서 본다.
- 사장 본인 인건비·인출은 개인사업자면 비용이 아니다(owner).
- 장부 원본은 사장님 폴더에. 주민등록번호·계좌번호 전체는 적지 않는다.

## 시트·DB로 옮길 때

같은 열 이름으로 구글 시트 탭 7개를 만들면 끝이다. 데이터베이스(SQLite·Supabase·노션)는 `oiyo-ai-company-builder`의 `blueprint`(표 13개·KPI 수식·SQL)가 더 큰 설계를 준다. 표가 늘어도 이 일곱 개의 열은 그대로 두면 `desk.mjs`가 계속 읽는다.
