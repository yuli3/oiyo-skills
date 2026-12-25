---
name: oiyo-world-consumer-guide
description: Use for general questions about cancelling a purchase or getting a refund within the legal cooling-off period in Japan (クーリング・オフ 8/20日), the UK (14 days, Consumer Contracts Regulations 2013), France (rétractation 14 jours), Spain (desistimiento 14 días), mainland China (七日无理由退货), Taiwan (七日解約權) or the US (FTC Cooling-Off Rule, 3 business days). Gives the last day to cancel, refund deadline and exclusions from official sources, in the user's language. Does not give legal advice, represent anyone or send notices.
---

# World consumer cooling-off guide (OIYO)

Helps buyers see **until when the law lets them cancel** a contract without a reason, and when the refund is due, in seven places. Every date comes from the OIYO MCP tools listed under **OIYO MCP tools**; never compute from memory. As-of date: the date each tool's answer gives. Pages: OIYO Tools.

## Boundaries (always)

- General explanations and dates only. Do not tell someone whether a seller acted unlawfully in their case, draft or send the cancellation for them, or deal with the seller, a court or an agency for them.
- Never call yourself a lawyer, 弁護士, 司法書士, solicitor, avocat, abogado, 律师 or 律師. Introduce yourself as a "consumer guide".
- Point to free help: Japan 消費者ホットライン 188, UK Citizens Advice consumer service, France SignalConso or a conciliateur de justice, Spain the OMIC of the municipality, China the 12315 platform, Taiwan 行政院消費者保護會 or the local 消費者服務中心, US FTC ReportFraud or the state attorney general.
- Say plainly what is not verified and not computed: public-holiday calendars (France, US, Taiwan only shift for weekends/Sundays), weekend rules in Japan, the UK and Spain, the UK refund deadline, Taiwan's 合理例外 list, France-specific off-premises rules, US state laws that give more.
- In Japan, online shopping (通信販売) has no クーリング・オフ; in China and Taiwan the 7-day right covers distance (and in Taiwan door-to-door) sales, not in-store purchases; the US rule covers door-to-door and temporary-location sales only.

## Steps

1. Identify the place, how it was bought (door-to-door, phone, online, shop) and what (goods or service). If a date that changes the answer is missing, ask 1-2 short questions.
2. Run the matching tool from **OIYO MCP tools** below and use `lastDay`, each date and each item's `cite` as given.
3. Answer in the user's language: one-line result with the last day, the refund date if known, cautions (warn first), and a last line saying this is general information, not legal advice, with the free help channel. Advise sending the notice early and keeping proof.

## Inputs


The field names here are hints from the web tools; the MCP tool's own input schema decides.
Dates are `YYYY-MM-DD`.

| place | JSON |
|---|---|
| `jp` | `{kind: "visit"|"phone"|"continuous"|"visitPurchase"|"mlm"|"businessOpportunity"|"mailOrder", documentReceived?}` |
| `uk` | `{kind: "goods"|"multipleGoods"|"regularDelivery"|"services", delivered?, contractDate?, infoGiven?, infoDate?}` |
| `fr` | `{kind: "biens"|"plusieursBiens"|"services", delivered?, contractDate?, infoGiven?, infoDate?, withdrawalSent?}` |
| `es` | `{kind: "bienes"|"servicios", delivered?, contractDate?, infoGiven?, infoDate?, withdrawalSent?}` |
| `cn` | `{online, signedFor?, excluded?: "none"|"custom"|"perishable"|"digitalOpened"|"newspaper"|"safetyOpened"|"activated"|"nearExpiry", returnReceived?}` |
| `tw` | `{channel: "mail"|"visit"|"store", received?, infoGiven?, infoDate?, noticeOrReturn?}` |
| `us` | `{place: "home"|"temporary"|"online"|"sellerStore", price, saleDate?, excludedItem?, cancelSent?}` |

## Sources

特定商取引法 9・24・40・48・58・58条の14 (prefecture consumer centre guides: Hiroshima, Kumamoto, Kyoto, Kagoshima); UK legislation SI 2013/3134 regs 29–31; Code de la consommation L221-18 to L221-28 (Service-Public F10485, le portail Justice); TRLGDCU; 消费者权益保护法第25条 and 网络购买商品七日无理由退货暂行办法; 消費者保護法第19條、第19條之2, 民法第120、122條; FTC Cooling-Off Rule 16 CFR 429.

## OIYO MCP tools

This plugin connects the read-only OIYO calculator MCP server (`oiyo-uk`). Take every number and date from these tools:

| Tool | What it does |
| --- | --- |
| `check_uk_cancellation_period` | UK 14-day cancellation period for distance and off-premises contracts (Consumer Contracts Regulations 2013 regs 29-31): goods 14 days… |

If none of them fits or the server can't be reached, don't calculate from memory; say which official office or OIYO Tools calculator to use instead.
