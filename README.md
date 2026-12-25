# Open OIYO Skills

한국 세금·회계·노동·행정·등기·보험·관세·특허·감정평가·부동산 중개 문제와 경영 판단을 돕는 Claude 스킬 모음이에요. 스킬은 답하기 전에 결론을 바꾸는 질문부터 하고, 근거 조문·기한(D-day)·계산·무료 공공 창구를 붙여 답해요. 업계 종사자(세무·회계·노무·행정·등기·보험·관세·특허·감정평가·중개·경영 실무자)와 일반인 모두 쓸 수 있어요.

> 이 스킬들은 자격사가 아니에요. 세무대리·노무 대리·행정 서류 작성 대행·등기 신청·손해사정·보험 모집·통관 대행·출원 대리·감정평가·중개를 하지 않고, 법령 정보와 계산까지만 해요. 각 자격법은 자격이 없는 사람이 자격 명칭(또는 비슷한 이름)을 쓰는 것을 금지해서, 스킬 이름에도 쓰지 않아요.

## 한국 스킬 9종

| 스킬 | 누가 | 하는 일 |
| --- | --- | --- |
| [`oiyo-kr-law-guide`](skills/oiyo-kr-law-guide/SKILL.md) | 누구나 · 종사자 | 법령 길잡이 18분야(세금·회계·노동·행정·등기·보험·관세·특허·감정평가·부동산 중개·건축 인허가·의료 이용·가사·이혼·복지급여·소비자 환불·개인정보 유출 72시간·처리방침·교통사고·금융·자산·프리랜서 외주 계약서 읽기). 선제 질문 → 기한·조문·서류·서식 찾는 곳·창구, 자격사 업무 범위 비교. 실무 계산(과태료 감경, 수입 관세·FTA, IFRS 17 CSM, K-ICS, 장해·과실 보험금, 전표 분석, 보험 설명 기록, 외주 계약서 점검, 불복·이의신청 기한 31종, 상속분·유류분, 경매 배당, 여행자 휴대품·직구 관세, 상시근로자 수·근무표, 벌점·과징금, 감정평가 3방식·토지보상, 특허·상표 기한, 가맹계약 기한, 공동주택 하자담보, 산재 장해급여 연금·일시금, 공탁금 이자·시효, 셀프 등기 총비용, 거주(F-2-7) 점수)과 실무 길잡이(영업신고 서류, 체류 기한, 전자 창구 6곳, 전문가 서류 읽는 법) |
| [`kr-tax-advisor`](skills/kr-tax-advisor/SKILL.md) | 세무·회계 실무자 | 비상장주식 평가, 가업상속공제, 법인전환, DCF 기업가치, 법인세·세무조정 한도(업무추진비·기부금·최저한세·중간예납), 가산세(무신고·과소·납부지연, 수정·기한후 감면), 감가상각·리스·사채 상각표, 외부감사 대상 판정, 이연법인세와 유효세율, 감사 중요성·표본 크기, 부가세 공제(의제매입·카드·대손), 지급명세서 기한·가산세, 학자금 의무상환, 장부 vs 추계(무기장가산세), 사업장현황신고, 사적연금 분리 vs 종합과세, 근로소득 간이세액표 월 원천징수, 입사·퇴사 달 4대보험, 중도퇴사 연말정산 vs 5월 신고 계산과 상담 메모. 통장·카드 내역을 분개 표로 바꿔 세무 프로그램(세무사랑·위하고·더존·TP) 엑셀 업로드 순서로 넘기기, 신고 시즌 작업 순서 |
| [`oiyo-kr-tax-research`](skills/oiyo-kr-tax-research/README.md) | 누구나 · 종사자 | 국세 8개 분야의 기준일 조문, 부칙·경과조치와 판례를 공식 원문에서 대조. 법제처 OPEN LAW MCP 연결과 Python CLI 제공 |
| [`oiyo-kr-benefits-navigator`](skills/oiyo-kr-benefits-navigator/SKILL.md) | 누구나 | 근로장려금·출산휴가 급여·체불 대지급금·산재·실업급여 등 생활 지원금과 노동권 계산, 가족이 돌아가신 뒤 할 일(사망신고·상속포기·상속세·연금·보험 청구 기한) |
| [`oiyo-business-strategist`](skills/oiyo-business-strategist/SKILL.md) | 경영자·실무자 | 경영 이론 40가지로 의사결정 메모, 한국 사업자 필수 일정, 1인·소상공인 이번 달 백오피스 한 장, 운영 문제 점검 |
| [`oiyo-korea-expat-guide`](skills/oiyo-korea-expat-guide/SKILL.md) | 한국에 사는 외국인 (English) | Alien registration 90 days, address report 15 days, stay extension, unpaid wages and the 2026 minimum wage, work injury, health insurance, tax and pension refunds, with deadlines from your dates and official help lines |
| [`oiyo-kr-life-desk`](skills/oiyo-kr-life-desk/SKILL.md) | 🇰🇷 누구나 | 직업별 창구(유튜버·배달 라이더·카페 사장·쇼핑몰·프리랜서 개발자·학원 강사·집주인)와 인생 사건 내비(결혼·출산·이사·집 사기·교통사고·퇴사·은퇴·가족 사망·해고·임금체불·괴롭힘·빌려준 돈·보증금·세금 고지·영업정지·보험금 거절·이혼·창업·폐업·산재·온라인 환불·보이스피싱·상가 임대차·3.3% 잘못 신고): 할 일, 법정 기한과 근거 조문, 이어지는 계산기, 무료 창구. 전문가 상담 전 준비, 내용증명 뼈대, 가계 재무 건강검진(어림 참고선), 상담 메모 |
| [`oiyo-second-brain-setup`](skills/oiyo-second-brain-setup/SKILL.md) | 개인 · 1인 사업자 · 해외 거주 | 제2의 뇌 세팅 꾸러미. 옵시디언·노션·구글 시트 중 하나를 골라 폴더·표·AI 지침을 한 번에 만듭니다. 파일을 직접 다루는 AI, 앱에 연결된 AI, 대화만 하는 AI 세 방식에 맞춘 지침과 피클·오픈워커·오픈닷츠·ChatGPT 닷츠·메타 뮤즈 같은 AI 비서별 세팅 파일 포함. 이미 있는 파일은 덮어쓰지 않습니다 |
| [`oiyo-ai-company-builder`](skills/oiyo-ai-company-builder/SKILL.md) | 자영업자 · 소상공인 · 1인 사업자 | 우리 가게 AI 도입과 AI 회사 설계도. 욕구 확인 → 모자라면 되묻기 → 리뷰 답글·문의 자동응답·매출 대시보드·재고·예약·근무표 등 활용법 제안(바로 쓰는 문장 템플릿·사용 예) → 추천 형태와 순서 → 데이터베이스 표·대시보드 수식·AI 직원 역할과 승인선·엑셀에서 옮겨 오기를 구글 시트·노션·에어테이블·SQLite·Supabase용 설계도로. 이미 있는 파일은 덮어쓰지 않습니다 |

## 회사 팀 스킬 5종

한 회사의 부서처럼 일을 나눠 맡아요. 사장님에게는 결정할 것만 묻고, 숫자는 같은 저장소의 테스트된 계산 코드와 OIYO 계산 MCP로만 내요. Anthropic 업무 플러그인(재무·영업·인사·운영·소상공인, Apache-2.0)에서 좋은 흐름을 골라 한국 실무에 맞게 다시 썼어요(각 폴더 `SOURCES.md`).

| 스킬 | 팀 | 하는 일 |
| --- | --- | --- |
| [`open-accounting-team`](skills/open-accounting-team/SKILL.md) | 회계팀 | 기장(통장·카드 → 전표), 월마감, **연말 가결산**(`gasyeolsan.mjs`: 누계를 1년 치로 늘리고 결산 정리·절세 시험 항목별 법인세·종합소득세 변화와 현금 영향), 결산 정리 항목표, 부가세·원천세·법인세·종소세 신고 준비, 2026-12 공포 세법 상태 |
| [`open-finance-team`](skills/open-finance-team/SKILL.md) | 재무팀 | 13주 자금 수지표(`cash-forecast.mjs`: 원천세·4대보험·부가세·법인세 납부일을 법정 기한·영업일로 자동 반영), 예산 대비 실적 차이 분해, 재무제표 비율, 런웨이·단위경제, 차입·인수·DCF |
| [`open-sales-team`](skills/open-sales-team/SKILL.md) | 영업팀 | 파이프라인 점검(`pipeline.mjs`: 확정·가능·가중 예측, 커버리지, 멈춘 딜, 고객 쏠림), 딜 하나 깊이 보기, 미팅 한 장, 제안서·견적, 반론, 수주·실주 회고, 외상값 회수와 세금계산서·판매장려금·하도급 |
| [`open-hr-team`](skills/open-hr-team/SKILL.md) | 인사팀 | 상시근로자 수, 근로계약서 점검, 입사·4대보험, 급여·간이세액, 연차·연차 촉진, 통상임금·포괄임금, 출산·육아, 퇴사·퇴직금·해고 예고, 인사 1년 달력, 평가·보상, 2027 노무 변화 단계 표시 |
| [`open-management-team`](skills/open-management-team/SKILL.md) | 경영팀 | 경영전략 전반(진단 → 어디서·어떻게 이길지 → OKR·예산 → 점검), 네 팀 숫자를 모은 월간 경영 리뷰 한 장, 사업계획서·투자자 보고, 리스크·시나리오 표, 신사업·인수·AI 전환 판단. 경영 이론 계산은 `oiyo-business-strategist`로 |

## 내 돈 종합 데스크 (세금·금융·트레이딩)

| 스킬 | 누가 | 하는 일 |
| --- | --- | --- |
| [`open-money-desk`](skills/open-money-desk/SKILL.md) | 개인 투자자 · 직장인 · 1인 사업자 | 한 데스크에서 **내 돈 한 장**(`profile.mjs`: 나이·일한 이력·업종·가계 숫자 → 국민연금 나이·가입 개월, 퇴직금·실업급여 자격, 세금 유형과 신고 달, 놓친 감면, 챙길 보험·금융 제도, 이어 돌릴 계산 도구), **투자 세금**(증권거래세 2026 요율, 해외주식 양도세, 대주주, 고배당 분리과세, 금융소득종합과세, 연금, 가상자산 2029 연기), **재무**(가계 점검·DCF·실적 분석, 회사 일은 팀 스킬로), **트레이딩 분석**(`backtest.mjs`: 미래 엿보기 없는 백테스트·거래세 프리셋·기간 쪼개기·비용 2배·변수 이웃·경고 / `risk.mjs`: 포지션 크기·포트폴리오 VaR·손실 차단기·주문 전 점검). **주문·자동매매 기능 없음**, 종목 추천 없음. 인기 공개 스킬(tradermonty/claude-trading-skills MIT, anthropics/financial-services Apache-2.0)의 점검 기준을 한국 시장에 맞게 새로 썼어요(`SOURCES.md`) |

## 나라별 세무·회계 가이드 (현지 법 기준, 번역 아님)

[미국·일본·영국 사업자 자료 수집](skills/oiyo-tax-records-guide/README.md)에서 세무기관 조회, 카드·현금 매출 및 매입 증빙 준비, 로컬 MCP 연결 방법을 확인하세요.

| 스킬 | 나라·언어 | 하는 일 |
| --- | --- | --- |
| [`oiyo-world-law-intake`](skills/oiyo-world-law-intake/SKILL.md) | 🌐 9곳 길잡이 (현지어 질문) | 세금·퇴직·임대차·소비자·소송 질문을 일본·미국·프랑스·스페인·중국·영국·대만·독일·싱가포르의 현지 도구(페이지·MCP)로 안내하고, 무료 공식 창구와 세무 자격사 범위를 알려 줘요. 일반인/실무자(audience)로 거를 수 있어요. 계산 아님 |
| [`oiyo-jp-tax-guide`](skills/oiyo-jp-tax-guide/SKILL.md) | 🇯🇵 日本語 | 個人事業主の申告・納付期限、青色申告特別控除の比較、消費税の納税義務と2割・3割特例、加算税・延滞税、不服申立て期限、減価償却。税理士法の範囲内で一般的な情報と概算だけ |
| [`oiyo-us-tax-guide`](skills/oiyo-us-tax-guide/SKILL.md) | 🇺🇸 English | 2026 federal deadlines, self-employment tax and QBI, estimated tax safe harbor, IRS penalties and interest, Tax Court/CDP/refund deadlines, de minimis·Section 179·bonus·MACRS. General information and estimates within Circular 230 |
| [`oiyo-fr-tax-guide`](skills/oiyo-fr-tax-guide/SKILL.md) | 🇫🇷 Français | Calendrier fiscal 2026, micro-entrepreneur (cotisations, versement libératoire), franchise en base de TVA, intérêt de retard et majorations, délais de réclamation, amortissement linéaire·dégressif, qui peut donner un conseil fiscal. Information générale et estimations |
| [`oiyo-es-tax-guide`](skills/oiyo-es-tax-guide/SKILL.md) | 🇪🇸 Español | Calendario AEAT 2026 (303, 130, 111, Renta, 200, 202), cuota de autónomos por tramos 2026 e IRPF estimado, IVA y recargo de equivalencia, recargo por presentación tardía, sanciones, plazos de recurso, amortización por la tabla oficial. Información general y estimaciones |
| [`oiyo-cn-tax-guide`](skills/oiyo-cn-tax-guide/SKILL.md) | 🇨🇳 简体中文 | 2026年申报纳税期限、个体工商户经营所得与减半、综合所得、小型微利企业、小规模纳税人起征点与1%、滞纳金与复议诉讼期限、折旧最低年限与一次性扣除。一般信息与估算 |
| [`oiyo-uk-tax-guide`](skills/oiyo-uk-tax-guide/SKILL.md) | 🇬🇧 English (UK) | Self Assessment, MTD, Corporation Tax and VAT deadlines; self-employed Income Tax and Class 2/4 NI; £90k VAT registration and Flat Rate Scheme; HMRC penalties, interest and appeal dates; AIA, full expensing, 40% FYA and WDA. General information and estimates |
| [`oiyo-tw-tax-guide`](skills/oiyo-tw-tax-guide/SKILL.md) | 🇹🇼 繁體中文 | 綜所稅與營所稅申報期限、營業稅單月15日、114與115年度級距與扣除額、營業稅起徵點10萬／5萬與小規模1%、滯納金與復查訴願期限、耐用年數表折舊與8萬元費用化。一般資訊與試算 |
| [`oiyo-world-labor-guide`](skills/oiyo-world-labor-guide/SKILL.md) | 🌐 7개국 (JP·UK·US·FR·ES·CN·TW, 각국 언어) | 퇴직·해고 때 법정 계산: 解雇予告手当·基本手当 일수, UK redundancy pay·notice·tribunal 기한, US 최저임금·overtime·WARN·EEOC, FR indemnité légale·rupture conventionnelle, ES despido 33/20 días·paro, CN 经济补偿 N/2N, TW 資遣費·預告期間·特休. 일반 정보와 추정, 법률 자문·대리 없음 |
| [`oiyo-world-tenancy-guide`](skills/oiyo-world-tenancy-guide/SKILL.md) | 🌐 7곳 (JP·England·CA/NY·FR·ES·CN·TW, 각국 언어) | 집 임대차 법정 기준: 敷金·解約予告, England 5/6주 보증금 상한·30일 보호 기한, CA·NY 1개월 상한·반환 기한·AB 1482 인상 상한, FR dépôt de garantie·préavis·IRL, ES fianza·prórroga·IRAV, CN 书面合同·押金, TW 押金 2個月·30日通知. 일반 정보와 추정, 법률 자문·대리 없음 |
| [`oiyo-world-consumer-guide`](skills/oiyo-world-consumer-guide/SKILL.md) | 🌐 7곳 (JP·UK·FR·ES·CN·TW·US, 각국 언어) | 청약철회·환불 기한: クーリング・オフ 8/20日, UK 14 days (CCR 2013), FR rétractation 14 jours, ES desistimiento 14 días, CN 七日无理由退货, TW 七日解約權, US FTC 3 business days. 마지막 철회일·환불 기한·제외 품목. 일반 정보, 법률 자문·통지 대행 없음 |
| [`oiyo-world-inheritance-guide`](skills/oiyo-world-inheritance-guide/SKILL.md) | 🌐 5곳 (JP·UK·US·FR·TW, 각국 언어) | 상속·증여: 相続税 基礎控除·10か月·速算表, 贈与税 110万円, UK IHT £325k/£175k·6개월 차 말 납부·7년 증여, US 2026 exclusion $15M·$19k·Form 706/709, FR abattement·barème·6 mois, TW 遺產稅 死亡次日起六個月(115년 개정). 일반 정보와 추정, 세무 자문·신고 대리 없음 |
| [`oiyo-world-claims-guide`](skills/oiyo-world-claims-guide/SKILL.md) | 🌐 6곳 (JP·England·CA·FR·TW·CN, 각국 언어) | 민사 소멸시효와 소액 소송: 消滅時効 5年/10年·少額訴訟 60万円, Limitation Act 6/3년·£10,000·법원 수수료, CA 2/3/4년·$12,500, FR prescription 5 ans/2 ans·injonction de payer, TW 民法 15/5/2年·小額 10萬, CN 小额诉讼 기준. 일반 정보, 법률 자문·소송 대리 없음 |
| [`oiyo-world-employer-cost-guide`](skills/oiyo-world-employer-cost-guide/SKILL.md) | 🌐 4개국 (JP·UK·US·ES, 각국 언어) | 고용주 급여 비용: 協会けんぽ·厚生年金 18.3% 折半·子ども・子育て拠出金 0.36%·雇用保険 令和8年度, UK employer NICs 15%·£5,000·Employment Allowance £10,500, US FICA 6.2%($184,500)+1.45%, ES contingencias comunes 23,60 %. 일반 추정, 급여 대행·신고 없음 |
| [`oiyo-world-company-calendar`](skills/oiyo-world-company-calendar/SKILL.md) | 🌐 4개국 (JP·UK·US·FR, 각국 언어) | 결산일 기준 회사 연간 일정: 法人税 確定申告 2か月·中間申告·消費税 延長届出, Companies House accounts 9개월·CT 납부 9개월+1일·CT600 12개월·가산금, Form 1120/1120-S/1065·Form 7004 연장(6월 결산 예외), approbation des comptes 6 mois·dépôt au greffe. 일반 정보, 신고 대행 없음 |
| [`oiyo-world-self-employed-guide`](skills/oiyo-world-self-employed-guide/SKILL.md) | 🌐 4개국 (DE·TW·SG·AU, 각국 언어) | 자영업 세금: 독일 Gewerbesteuer(§ 35 EStG 공제), 대만 執行業務所得 費用標準, 싱가포르 자영업자 MediSave, 호주 개인사업자 세금·소기업 세액공제 |
| [`oiyo-world-parcel-import-guide`](skills/oiyo-world-parcel-import-guide/SKILL.md) | 🌐 11개국 (JP·UK·CA·DE·FR·ES·AU·SG·CN·TW·US, 각국 언어) | 해외직구 소포 관세·부가세: 일본 1만 엔, 영국 £135, 캐나다 C$20, EU €3 정액 관세, 호주 A$1,000, 싱가포르 S$400, 중국 跨境电商, 대만 2,000元, 미국 de minimis 중단 |
| [`oiyo-world-einvoice-guide`](skills/oiyo-world-einvoice-guide/SKILL.md) | 🌐 3개국 (FR·JP·ES, 각국 언어) | 전자세금계산서·인보이스 일정: FR facturation électronique 수신 2026-09-01·발행 GE/ETI 2026·PME/micro 2027, JP インボイス 経過措置 80%→70%(令和8年10月〜)→50%→30%, ES VERI*FACTU sociedades 2027-01-01·autónomos 2027-07-01. 일반 정보, 신고 대행·소프트웨어 인증 없음 |
| [`oiyo-world-tax-residency-guide`](skills/oiyo-world-tax-residency-guide/SKILL.md) | 🌐 6개국 (US·UK·ES·TW·JP·FR, 각국 언어) | 세법상 거주자 판정: US substantial presence test(31일·가중 183일), UK statutory residence test(자동 테스트·ties 표), ES 183일 초과·경제 중심, TW 戶籍 31天·無住所 183天, JP·FR은 요건 안내만. 조세조약 판정 없음, 일반 정보 |
| [`oiyo-de-guide`](skills/oiyo-de-guide/SKILL.md) | 🇩🇪 독일 (Deutsch) | Einkommensteuer 2026(§32a EStG, Splitting, Soli), Kündigungsfrist(§622 BGB), Mindestlohn 13,90 €·Minijob 603 €, E-Rechnung(수신 2025, 발행 2027/2028). Kirchensteuer 미계산 |
| [`oiyo-sg-guide`](skills/oiyo-sg-guide/SKILL.md) | 🇸🇬 싱가포르 (English) | 소득세(IRAS 거주자 0~24%·YA 2025 리베이트·비거주자 15%/24%), CPF 2026 요율(나이별 사용자·근로자, 월 $8,000 상한), Employment Act 해고 예고(1일·1주·2주·4주) |
| [`oiyo-ca-guide`](skills/oiyo-ca-guide/SKILL.md) | 🇨🇦 캐나다 (English) | 연방 최저임금, CPP·CPP2·EI와 고용주 인건비, EI 출산·육아 급여, 연방 법인세(소기업 공제), CCA 감가상각, 2027 CRA 마감 |
| [`oiyo-au-guide`](skills/oiyo-au-guide/SKILL.md) | 🇦🇺 호주 (English) | 전국 최저임금, 실수령, 급여 + 퇴직연금 12%(Payday Super), Parental Leave Pay, 법인세율 25%/30%, 소기업 감가상각, 2026-27 BAS·신고 마감 |
| [`oiyo-world-take-home-guide`](skills/oiyo-world-take-home-guide/SKILL.md) | 🌐 5곳 (현지어) | 근로자 실수령액 2026: 영국(소득세·NI 8%/2%·학자금), 미국(연방세·FICA, 주세 제외), 일본(社会保険料·所得税·住民税), 프랑스(cotisations·IR), 스페인(cotizaciones·IRPF) |
| [`oiyo-world-withholding-guide`](skills/oiyo-world-withholding-guide/SKILL.md) | 🌐 6곳 (실무자) | 비거주자 지급 원천징수 국내 세율: 일본 20.42%·15.315%, 미국 30%, 프랑스 182 B, 스페인 IRNR 24%/19%, 대만 20%·21%·18%, 독일 §50a 15%/30%. 조세조약 세율 미적용 |
| [`oiyo-world-corporate-tax-guide`](skills/oiyo-world-corporate-tax-guide/SKILL.md) | 🌐 6곳 (실무자) | 법인세 2026 국세: 일본 23.2%·중소 15%, 영국 19/25%+marginal relief, 미국 21%, 프랑스 25%·PME 15%, 스페인 2026 세율, 독일 KSt 15%+GewSt(Hebesatz). 지방세 미포함 |
| [`oiyo-world-home-purchase-guide`](skills/oiyo-world-home-purchase-guide/SKILL.md) | 🌐 5곳 (일반인) | 집 살 때 세금: 영국 Stamp Duty(생애최초·추가주택 5%·비거주자 2%), 일본 不動産取得税·登録免許税·印紙税, 프랑스 droits de mutation, 스페인 ITP·IVA·AJD, 중국 契税 |
| [`oiyo-de-everyday-law-guide`](skills/oiyo-de-everyday-law-guide/SKILL.md) | 🇩🇪 독일 (일반인) | 생활법 5종: 상속세(§§15·16·19 ErbStG), 임금 압류한도(2026.7.1 고시), 14일 철회, 보증금 상한, 3년 소멸시효 |
| [`oiyo-world-late-payment-guide`](skills/oiyo-world-late-payment-guide/SKILL.md) | 🌐 4곳 (실무자) | 기업 간 지연이자: 독일 10.52%+€40, 프랑스 ECB+10+€40, 스페인 10.40%, 영국 8%+기준금리+£40/70/100 |
| [`oiyo-world-parental-pay-guide`](skills/oiyo-world-parental-pay-guide/SKILL.md) | 🌐 영국·일본·독일 (일반인) | 육아휴직 급여·아동수당: 영국 SMP·Child Benefit(£6만 초과 환수), 일본 育児休業給付金(2026.8 상한), 독일 Elterngeld·Kindergeld |
| [`oiyo-world-tax-season-guide`](skills/oiyo-world-tax-season-guide/SKILL.md) | 🌐 미국·일본·캐나다·호주 (일반인) | 2027 신고 시즌: 미국 2026 연방 환급 추정(W-2·CTC), 일본 令和8年分 確定申告 還付 추정, 캐나다(ON·BC·AB)·호주 2026-27 실수령 |
| [`oiyo-small-business-vat-guide`](skills/oiyo-small-business-vat-guide/SKILL.md) | 🌐 독일·싱가포르 (실무자) | 소규모 사업자 부가세: 독일 Kleinunternehmer(2025년부터 €2.5만/€10만 순매출), 싱가포르 GST 등록(S$100만, 신청·등록일) |
| [`oiyo-labor-practice-guide`](skills/oiyo-labor-practice-guide/SKILL.md) | 🌐 일본·영국 (실무자) | 노무 실무: 일본 36協定 상한(45/360, 720, 100시간 미만, 2~6개월 평균 80시간, 운전·건설·의사), 영국 불규칙 근무 휴가 12.07% |
| [`oiyo-court-fee-guide`](skills/oiyo-court-fee-guide/SKILL.md) | 🌐 일본·독일 (실무자) | 소송 비용: 일본 민소비용법 별표1(소·항소·상고·지급독촉·조정), 독일 GKG(소 3.0·감액 1.0·독촉 0.5) |
| [`oiyo-fresh-start-guide`](skills/oiyo-fresh-start-guide/SKILL.md) | 🇹🇼🇪🇸 대만·스페인 (일반인) | 새 출발: 대만 消債條例 갱생·청산 가능 여부, 스페인 Segunda Oportunidad 선의 요건, 상속세(Sucesiones) 6개월 기한 |

## 그 밖의 스킬

| 스킬 | 누가 | 하는 일 |
| --- | --- | --- |
| [`oiyo-motion-studio`](skills/oiyo-motion-studio/SKILL.md) | 마케터·1인 사업자·개발자 | 영상 편집기 없이 HTML 한 장으로 세로 광고·숏폼·로고 모션 만들기. 화면 = 시간의 함수(frame = f(t))라서 같은 파일이 웹 데모·썸네일·mp4가 돼요. 뼈대 생성(`new-motion.mjs`), mp4·정지 화면 렌더(`render.cjs`), 작품 17편의 기법 수치 카탈로그. 예시: https://show.oiyo.net/motion/ |
| [`open-game-studio`](skills/open-game-studio/SKILL.md) | 게임 만드는 사람·1인 개발자 | 브라우저 게임 스튜디오. 질문 한 번 → 한 장짜리 브리프(장르 시트 68개) → 직접 빌드(훅 계약을 지킨 스타터) → 자동 점검(`check.mjs`: 오류·입력 반응·375px 폰·이모지·소리 감사) → 인디 수준 기준과 눈 가린 비평 → "아직 사람이 안 해 봄"까지 적는 넘김 카드, 그 뒤 바꾸기·키우기. Claude Code Game Studios 등 공개 스킬 셋에서 골라 합침(MIT, `SOURCES.md`) |
| [`oiyo-financial-planning-guide`](skills/oiyo-financial-planning-guide/SKILL.md) | 🌐 12곳 (KR·US·UK·JP·CN·FR·ES·TW·DE·AU·SG·CA, 각국 언어) | 재무설계 길잡이: 401(k)·IRA·Roth, Social Security 수령 나이, PMI, UK 연금 세액공제·LISA·학자금, 新NISA·iDeCo·住宅ローン控除, 个人养老金·公积金组合贷, PER, plan de pensiones, CPF 환급, 캐나다 스트레스 테스트, 국민연금 예상액·조기·연기, 퇴사 원스톱, ふるさと納税 상한, Marriage Allowance, 勞退自提 6%, Riester·Rürup, 호주 super 한도·Division 293. 상품 추천 없음, 일반 정보 |
| [`oiyo-world-local-rules-guide`](skills/oiyo-world-local-rules-guide/SKILL.md) | 🌐 10곳 (독일·중국·대만·프랑스·스페인·영국·미국·캐나다·호주·싱가포르) | 현지 계산 35종(2026-12-02 기준): 독일 Steuerkalender·Grunderwerbsteuer·Minijob·AfA, 중국 연말 보너스·연간 정산, 대만 2대 건보 보충보험료·房地合一, 프랑스 frais de notaire·ARE, 스페인 paro·plusvalía, 영국 MTD, 미국 sales tax nexus, 캐나다 RRSP·TFSA·FHSA·CPP·EI, 호주 HELP·transfer duty·redundancy, 싱가포르 BSD·ABSD·TDSR. 원문 미확인 항목은 계산하지 않음 |
| [`oiyo-world-immigration-points-guide`](skills/oiyo-world-immigration-points-guide/SKILL.md) | 🌐 4곳 (캐나다·호주·일본·영국) | 이민·체류 점수(2026-12-02 기준): 캐나다 Express Entry CRS(2026-11-03 개편 점수), 호주 기술이민 189 점수, 일본 고도전문직 70점, 영국 Skilled Worker 연봉 기준. 확인하지 못한 항목은 계산하지 않고 알려요. |
| [`oiyo-world-abroad-money-guide`](skills/oiyo-world-abroad-money-guide/SKILL.md) | 🌐 5곳 (호주·캐나다·미국·일본·영국) | 해외 살이 돈(2026-12-03 기준): 호주·캐나다 세법상 거주자 판정, 미국 해외근로소득 제외, 일본 외국세액공제 한도, 영국 국가연금 해외 인상 여부, 캐나다 OAS 해외 수령, 출국하는 해 세금 점검표. |

## 직업별 역량 지도

[COMPETENCIES.md](COMPETENCIES.md)에 세무사·공인회계사·공인노무사·행정사·법무사·보험계리사·손해사정사·보험설계사·관세사·변리사·감정평가사·공인중개사·건축사·의료인·약사·변호사(가사)·사회복지사·경영지도사·가맹거래사·주택관리사·산업안전 실무자(20개 직업)에게 필요한 역량을 7가지(법령 해석·계산·기한·서류·상담·업무 범위·전자 업무)로 나누고, 역량마다 쓸 수 있는 도구·MCP·스킬을 연결했어요. 웹 버전: https://tools.oiyo.net/ko/pro-competency-map/

## 설치

- **Claude 플러그인 디렉터리판**: `directory/oiyo-skills/`는 스크립트 없이 Markdown·JSON만 담은 판이에요. 인증(Verified)받지 않은 조직은 디렉터리에 스크립트를 낼 수 없어서, 계산은 모두 원격 OIYO MCP 서버로 하고 스킬 42종만 넣었어요(모션 스튜디오·제2의 뇌 세팅·세법 리서치 제외). `skills/`를 고친 뒤 `node scripts/build-directory-edition.mjs`로 다시 만들어요. 개발자 포털 제출 때 Plugin path에 `directory/oiyo-skills`를 넣어요.

- **Claude Code 플러그인(추천)**: 세션 안에서 마켓플레이스를 한 번 더한 뒤, 전체 묶음이나 필요한 나라·분야 묶음만 골라 설치해요. 묶음마다 무료 계산 MCP 서버(읽기 전용)가 함께 들어 있어요. 나라 묶음은 그 나라 도구만 담은 주소(`/mcp/jp` 등)를, 한국·분야 묶음은 도구를 찾아 부르는 가벼운 주소(`/mcp/lite`)를 써서 도구 목록이 대화를 덜 차지해요.
  ```
  /plugin marketplace add yuli3/oiyo-skills
  /plugin install oiyo-skills@oiyo-skills          # 전체
  /plugin install open-oiyo-jp@oiyo-skills         # 일본만
  /plugin install open-oiyo-tax@oiyo-skills        # 세금·회계만
  ```
  업데이트는 `/plugin marketplace update oiyo-skills`로 받아요. 묶음 여러 개를 함께 깔아도 돼요(같은 스킬이 겹치면 묶음 이름이 앞에 붙어 구분돼요).

  | 플러그인 | 들어 있는 스킬 |
  | --- | --- |
  | `oiyo-skills` | **전체** (한국 + 글로벌 + 만들기 도구), 전체 계산 MCP `/mcp` |

  나라·분야 묶음은 아래 [나라·분야 묶음](#나라분야-묶음) 표를 보세요.
- **Claude 앱(claude.ai)**: [Releases](https://github.com/yuli3/oiyo-skills/releases/latest)에서 스킬별 zip을 받아 설정 → 기능 → 스킬에 올려요.
- **Claude Code · Codex · Cursor · Antigravity 공통**: 저장소를 받아 `skills/<이름>` 폴더를 사용하는 에이전트의 스킬 폴더(`~/.claude/skills/`, `~/.codex/skills/`, `.agents/skills/` 등)에 복사해요.
  ```sh
  git clone https://github.com/yuli3/oiyo-skills
  cp -r oiyo-skills/skills/oiyo-kr-law-guide ~/.claude/skills/
  ```
- **코드 실행 없는 AI 비서(ChatGPT·Perplexity·노코드) & API/MCP 오픈 연동 (Open-by-Default)**:
  - 웹 계산기·법령 길잡이 LLM 인덱스: [`https://tools.oiyo.net/llms.txt`](https://tools.oiyo.net/llms.txt) (2026 연말정산·2027 휴일·법령 계산기 바로 연결)
  - 무료 MCP 서버 & OpenAPI 문서: `https://api.oiyo.net/mcp` (MCP Registry `io.github.yuli3/oiyo-calculations`) · [`https://api.oiyo.net/docs`](https://api.oiyo.net/docs)
  - Apify Store 액터 호출: [`https://apify.com/oiyo/api-oiyo`](https://apify.com/oiyo/api-oiyo)
  - 스킬 안의 `scripts/*.mjs`는 Node 22 이상에서 외부 의존성 없이 로컬 실행돼요.

## 나라·분야 묶음

<!-- bundles:start (scripts/build-bundles.mjs) -->
**나라별 묶음** — 사는 곳(또는 일하는 곳) 하나만 고르면 그 나라를 다루는 스킬만 들어와요.

| 플러그인 | 묶음 | 스킬 | 계산 MCP | 들어 있는 스킬 |
| --- | --- | --- | --- | --- |
| `open-oiyo-kr` | 🇰🇷 한국 | 16 | `/mcp/lite` | `kr-tax-advisor` `oiyo-ai-company-builder` `oiyo-business-strategist` `oiyo-financial-planning-guide` `oiyo-korea-expat-guide` `oiyo-kr-benefits-navigator` `oiyo-kr-law-guide` `oiyo-kr-life-desk` `oiyo-kr-tax-research` `oiyo-world-withholding-guide` `open-accounting-team` `open-finance-team` `open-hr-team` `open-management-team` `open-money-desk` `open-sales-team` |
| `open-oiyo-jp` | 🇯🇵 일본 | 26 | `/mcp/jp` | `oiyo-court-fee-guide` `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-jp-tax-guide` `oiyo-labor-practice-guide` `oiyo-tax-records-guide` `oiyo-world-abroad-money-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-einvoice-guide` `oiyo-world-employer-cost-guide` `oiyo-world-family-money-guide` `oiyo-world-home-purchase-guide` `oiyo-world-immigration-points-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-law-intake` `oiyo-world-parcel-import-guide` `oiyo-world-parental-pay-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tax-season-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-us` | 🇺🇸 미국 | 23 | `/mcp/us` | `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-tax-records-guide` `oiyo-us-tax-guide` `oiyo-world-abroad-money-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-employer-cost-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tax-season-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` `open-money-desk` |
| `open-oiyo-uk` | 🇬🇧 영국 | 26 | `/mcp/uk` | `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-labor-practice-guide` `oiyo-tax-records-guide` `oiyo-uk-tax-guide` `oiyo-world-abroad-money-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-employer-cost-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-home-purchase-guide` `oiyo-world-immigration-points-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-late-payment-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-parental-pay-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-fr` | 🇫🇷 프랑스 | 21 | `/mcp/fr` | `oiyo-financial-planning-guide` `oiyo-fr-tax-guide` `oiyo-fresh-start-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-einvoice-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-home-purchase-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-late-payment-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-es` | 🇪🇸 스페인 | 19 | `/mcp/es` | `oiyo-es-tax-guide` `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-world-consumer-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-einvoice-guide` `oiyo-world-employer-cost-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-home-purchase-guide` `oiyo-world-labor-guide` `oiyo-world-late-payment-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-de` | 🇩🇪 독일 | 16 | `/mcp/de` | `oiyo-court-fee-guide` `oiyo-de-everyday-law-guide` `oiyo-de-guide` `oiyo-financial-planning-guide` `oiyo-small-business-vat-guide` `oiyo-world-corporate-tax-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-late-payment-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-parental-pay-guide` `oiyo-world-self-employed-guide` `oiyo-world-tax-residency-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-cn` | 🇨🇳 중국 | 16 | `/mcp/cn` | `oiyo-cn-tax-guide` `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-family-money-guide` `oiyo-world-home-purchase-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-tw` | 🇹🇼 대만 | 17 | `/mcp/tw` | `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-tw-tax-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-consumer-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-inheritance-guide` `oiyo-world-labor-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-self-employed-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-sg` | 🇸🇬 싱가포르 | 14 | `/mcp/sg` | `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-sg-guide` `oiyo-small-business-vat-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-family-money-guide` `oiyo-world-inheritance-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-self-employed-guide` `oiyo-world-tax-residency-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-ca` | 🇨🇦 캐나다 | 15 | `/mcp/ca` | `oiyo-ca-guide` `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-world-abroad-money-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-immigration-points-guide` `oiyo-world-inheritance-guide` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-tax-season-guide` `oiyo-world-tenancy-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-au` | 🇦🇺 호주 | 15 | `/mcp/au` | `oiyo-au-guide` `oiyo-financial-planning-guide` `oiyo-fresh-start-guide` `oiyo-world-abroad-money-guide` `oiyo-world-claims-guide` `oiyo-world-company-calendar` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-immigration-points-guide` `oiyo-world-inheritance-guide` `oiyo-world-local-rules-guide` `oiyo-world-parcel-import-guide` `oiyo-world-self-employed-guide` `oiyo-world-tax-season-guide` `oiyo-world-withholding-guide` |

**분야별 묶음** — 나라와 상관없이 한 분야만 필요할 때 골라요.

| 플러그인 | 묶음 | 스킬 | 계산 MCP | 들어 있는 스킬 |
| --- | --- | --- | --- | --- |
| `open-oiyo-tax` | 세금·회계 | 31 | `/mcp/lite` | `kr-tax-advisor` `oiyo-au-guide` `oiyo-ca-guide` `oiyo-cn-tax-guide` `oiyo-de-guide` `oiyo-es-tax-guide` `oiyo-fr-tax-guide` `oiyo-jp-tax-guide` `oiyo-kr-law-guide` `oiyo-kr-tax-research` `oiyo-sg-guide` `oiyo-small-business-vat-guide` `oiyo-tax-records-guide` `oiyo-tw-tax-guide` `oiyo-uk-tax-guide` `oiyo-us-tax-guide` `oiyo-world-company-calendar` `oiyo-world-corporate-tax-guide` `oiyo-world-einvoice-guide` `oiyo-world-home-loan-guide` `oiyo-world-home-purchase-guide` `oiyo-world-inheritance-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-self-employed-guide` `oiyo-world-take-home-guide` `oiyo-world-tax-residency-guide` `oiyo-world-tax-season-guide` `oiyo-world-withholding-guide` `open-accounting-team` `open-money-desk` |
| `open-oiyo-labor` | 노동·급여·육아 | 16 | `/mcp/lite` | `oiyo-au-guide` `oiyo-ca-guide` `oiyo-de-guide` `oiyo-korea-expat-guide` `oiyo-kr-benefits-navigator` `oiyo-kr-law-guide` `oiyo-kr-life-desk` `oiyo-labor-practice-guide` `oiyo-sg-guide` `oiyo-world-employer-cost-guide` `oiyo-world-labor-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-parental-pay-guide` `oiyo-world-take-home-guide` `open-hr-team` |
| `open-oiyo-life-law` | 집·소비자·상속·소송 | 12 | `/mcp/lite` | `oiyo-court-fee-guide` `oiyo-de-everyday-law-guide` `oiyo-fresh-start-guide` `oiyo-kr-benefits-navigator` `oiyo-kr-law-guide` `oiyo-kr-life-desk` `oiyo-world-claims-guide` `oiyo-world-consumer-guide` `oiyo-world-inheritance-guide` `oiyo-world-law-intake` `oiyo-world-local-rules-guide` `oiyo-world-tenancy-guide` |
| `open-oiyo-money` | 재무설계·집 살 때 | 8 | `/mcp/lite` | `oiyo-financial-planning-guide` `oiyo-world-abroad-money-guide` `oiyo-world-family-money-guide` `oiyo-world-home-loan-guide` `oiyo-world-home-purchase-guide` `oiyo-world-parcel-import-guide` `open-finance-team` `open-money-desk` |
| `open-oiyo-abroad` | 해외 살이·이민 | 5 | `/mcp/lite` | `oiyo-korea-expat-guide` `oiyo-world-abroad-money-guide` `oiyo-world-immigration-points-guide` `oiyo-world-tax-residency-guide` `oiyo-world-withholding-guide` |
| `open-oiyo-business` | 경영·사업자 | 18 | `/mcp/lite` | `kr-tax-advisor` `oiyo-ai-company-builder` `oiyo-business-strategist` `oiyo-kr-law-guide` `oiyo-small-business-vat-guide` `oiyo-tax-records-guide` `oiyo-world-company-calendar` `oiyo-world-corporate-tax-guide` `oiyo-world-einvoice-guide` `oiyo-world-employer-cost-guide` `oiyo-world-late-payment-guide` `oiyo-world-self-employed-guide` `oiyo-world-withholding-guide` `open-accounting-team` `open-finance-team` `open-hr-team` `open-management-team` `open-sales-team` |
| `open-oiyo-make` | 만들기 도구 | 3 | 없음 | `oiyo-motion-studio` `oiyo-second-brain-setup` `open-game-studio` |
<!-- bundles:end -->

묶음은 `scripts/bundles.json`(스킬마다 분야·나라)에서 `node scripts/build-bundles.mjs`로 만들어요. 각 묶음의 `skills/`는 `skills/` 원본을 가리키는 링크라서 스킬 원본은 하나예요. 새 스킬을 더하면 `bundles.json`에 한 줄 넣고 다시 돌려요(CI가 빠진 스킬을 잡아요). 묶음 이름은 바꾸지 않아요(설치한 사람이 끊겨요).

## 분야 늘리기

새 지식 분야는 원본 저장소의 `src/lib/kr-law-packs-2026.ts`에 분야 팩 하나(직업·조문·주제·업무 범위)를 더하면 화면·스킬·MCP가 함께 늘어나요. 파일 머리에 추가 체크리스트가 있어요.

## 원본과 갱신

스킬 원본은 tools.oiyo.net 계산기와 같은 엔진에서 생성돼요. 세법·최저임금·보험 규정이 바뀌면 원본을 고친 뒤 이 저장소로 옮기고, `main`에 올라오면 GitHub Actions가 스킬별 zip을 만들어 Releases에 올려요.

- 스킬 안의 조문 링크(law.go.kr)는 매주 월요일 GitHub Actions(`Law citation watch`)가 법제처 원문과 대조해요. 없는 조문·폐지 법령·지난주 뒤 개정된 법령이 있으면 "법령 인용 점검" 이슈가 열려요. 조회는 [korean-law-mcp](https://github.com/chrisryugj/korean-law-mcp) 원격 서버를 쓰고, 저장소 시크릿 `LAW_OC`(법제처 Open API 인증키)를 넣으면 그 키로 조회해요.

## 라이선스

스킬 설명·참고 문서와 스크립트는 [CC BY 4.0](LICENSE)으로 제공해요. 출처("Open OIYO Skills — Oiyo Tech, https://github.com/yuli3/oiyo-skills")를 밝히면 상업적 용도를 포함해 자유롭게 쓰고 고칠 수 있어요. OIYO 이름·로고는 포함되지 않아요.

법령 정보이며 대리·자문이 아니에요. 원문과 담당 기관에서 확인하세요.

## AI 비서로 상담 준비하기

[첫 상담 자료 점검](skills/oiyo-kr-law-guide/SKILL.md#첫-상담-준비)은 Node.js 20 이상에서 로컬로 실행한다. 가입, API 키, 외부 패키지가 필요 없다. 문서 내용과 개인정보를 보내지 않고 보유한 자료 종류만으로 빠진 자료와 질문을 정리한다.

```sh
node skills/oiyo-kr-law-guide/scripts/intake.mjs --schema
echo '{"topic":"pay","ready":["hours"]}' | node skills/oiyo-kr-law-guide/scripts/intake.mjs
```

### 준비한 자료의 숫자와 순서 대조

[실행 예제와 입력 규칙](skills/oiyo-kr-law-guide/SKILL.md#기록-대조) · Node.js 20 이상, 네트워크와 외부 패키지 없이 작동한다. 자료가 없을 때 0으로 채우지 않는다.

```sh
node skills/oiyo-kr-law-guide/scripts/reconcile.mjs --schema
echo '{"topic":"pay","rows":[{"date":"2026-12-01","source":"log","minutes":480},{"date":"2026-12-01","source":"statement","minutes":450}]}' | node skills/oiyo-kr-law-guide/scripts/reconcile.mjs
node --test skills/oiyo-kr-law-guide/scripts/{intake,reconcile}.test.mjs
```

예제 결과는 기록과 명세에 30분 차이가 있다는 뜻이다. 원인이나 지급 의무는 이 숫자만으로 판단하지 않는다.

### 엑셀에서 내보낸 CSV 대조

[고정 양식과 오류 처리](skills/oiyo-kr-law-guide/SKILL.md#csv-대조) · 아래 명령은 가상 예제를 만들어 표준 입력으로 바로 검사한다. Node.js 20 이상만 필요하다.

```sh
tool=skills/oiyo-kr-law-guide/scripts/records-csv.mjs
node "$tool" expense --example | node "$tool" expense
```

만 원 결제에서 2천 원을 환불한 거래와 거래번호 없는 영수증이 들어 있다. 결과에서 netWon은 8000, unlinked는 5행, needsReview는 true다.
