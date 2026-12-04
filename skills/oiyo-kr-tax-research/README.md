# OIYO 세법 리서치

한국 국세를 조사할 때 적용되는 시행본과 조문을 찾고, 부칙·경과조치와 관련 판례를 공식 원문에서 대조하는 에이전트 스킬입니다. [스킬](SKILL.md)과 [정밀 검토 지침](references/review.md)을 함께 제공합니다.

## 설치와 첫 조회

```sh
npx skills add yuli3/oiyo-skills --skill oiyo-kr-tax-research
```

수동 설치는 이 폴더를 사용하는 에이전트의 스킬 디렉터리에 복사하면 됩니다. 에이전트에서 “국세기본법 제68조의 2026년 11월 1일 시행본과 공식 원문 링크를 찾아줘”처럼 요청하세요.

Codex 또는 Claude Code에서 [법제처 OPEN LAW MCP](https://open.law.go.kr/LSO/mcp/mcpConnectGuide.do)를 연결하려면 해당 명령을 실행하세요.

```sh
codex mcp add oiyo-open-law --url https://www.law.go.kr/lawmcp
claude mcp add --transport http oiyo-open-law https://www.law.go.kr/lawmcp
```

법제처가 운영하고 OIYO 스킬은 조회 절차를 제공합니다. OIYO의 별도 계산 MCP 연결은 선택 사항입니다.

## TaxDoctor 선택 연결

법제처에서 구법을 확인하기 어렵거나 심판례·국세청 해석례의 후보가 필요하면 TaxDoctor 공개 MCP를 직접 연결할 수 있습니다. 사용자가 별도의 API 키를 발급받을 필요는 없습니다. 두 명령 중 사용하는 런타임의 명령 하나를 실행하세요.

```sh
codex mcp add taxdoctor --url https://mcp.taxdoctorai.com/mcp
claude mcp add --transport http taxdoctor https://mcp.taxdoctorai.com/mcp
```

검색에는 일반화된 쟁점과 공개 조문 식별 정보만 사용하세요. TaxDoctor는 일부 검색어와 후보 조문을 외부 순위 서비스에 전달한다고 안내합니다. 검색 결과는 관련 문서를 찾는 데 쓰고, 결론에 인용하는 내용은 소관 기관의 공식 원문에서 확인하세요. [TaxDoctor 연결·데이터 처리 안내](https://taxdoctorai.com/mcp-guide)

## CLI

Python 3.9 이상과 IANA 시간대 데이터(Asia/Seoul)가 필요합니다. 이 폴더에서 실행하세요.

```sh
python3 scripts/oiyo-tax-research.py --help
python3 scripts/oiyo-tax-research.py article 국세기본법 68 --as-of 2026-11-01
python3 scripts/oiyo-tax-research.py article 국세기본법 61 --as-of 1985-11-01
python3 -m unittest discover -s scripts -p 'test_oiyo_tax_research.py'
```

두 번째 조문 예시에서 MCP는 시행 이력을 찾지 못할 수 있습니다. 이때 CLI는 `history_unverified`를 반환하므로 [국가법령정보센터 연혁](https://www.law.go.kr/lsInfoP.do?efYd=19851001&lsiSeq=58376)에서 시행본을 확인하세요. 시행예정 조회와 판례 검색·본문 조회 명령도 제공하며, 원문 제공이 제한되면 공식 웹에서 확인합니다.

조세심판원 재결례와 국세청 해석 목록 명령에는 사용자가 승인받은 `OIYO_LAW_API_OC`가 필요합니다. 승인된 인증값으로 실조회한 기록은 아직 없습니다. 사용 전 [법제처 공동활용 이용안내](https://open.law.go.kr/LSO/information/guide.do)를 확인하세요.

## 조회 데이터와 라이선스

조회어와 조문 번호·기준일 등은 공식 서비스에 전송됩니다. 사람을 식별할 수 있는 정보와 사건 문서 전문은 조회어에서 빼세요. 이 패키지는 조회 결과를 저장하거나 법령·판례 원문을 묶어 배포하지 않습니다. 공식 데이터는 각 제공기관의 정책을 따릅니다.

스킬·문서·스크립트는 OIYO Skills의 [CC BY-NC 4.0 조건](https://github.com/yuli3/oiyo-skills/blob/main/LICENSE)을 따릅니다. 8개 분야의 대표 조문 조회를 점검했습니다. 실제 사건 적용 정확도와 다른 서비스 대비 성능은 미평가 항목입니다.

## OIYO 로컬 MCP

읽기 전용 `lookup_kr_tax_article` 도구를 제공합니다. 법제처 OPEN LAW MCP에 공식 법령명·조문 번호·기준일을 보내고, 응답에서 시행본과 조문 번호를 확인합니다. 확인할 수 없는 버전에는 공식 웹 링크와 상태를 반환합니다. 조회 기준일에 시행 중이던 조문과 개별 사건의 적용례·경과조치는 각각 확인해야 합니다.

Claude Desktop에서는 [MCP 번들](https://github.com/yuli3/oiyo-skills/releases/tag/oiyo-kr-tax-mcp-v0.1.0)을 내려받아 UV 기반 확장을 지원하는 클라이언트에서 열 수 있습니다. Codex나 Claude Code에서는 [uv](https://docs.astral.sh/uv/getting-started/installation/)를 설치하고, 이 폴더에서 아래 명령 중 하나를 실행하세요.

```sh
codex mcp add oiyo-kr-tax-research -- uv run --locked --directory "$PWD" scripts/oiyo-tax-mcp.py
claude mcp add oiyo-kr-tax-research -- uv run --locked --directory "$PWD" scripts/oiyo-tax-mcp.py
```

OIYO는 로컬 도구를 배포합니다. 공식 조문 데이터는 법제처가 운영하는 서버에서 조회합니다. 조세심판원·국세청 공동활용 조회는 위 CLI의 선택 기능입니다.
