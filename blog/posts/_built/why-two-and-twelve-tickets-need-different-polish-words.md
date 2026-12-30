---
type: article
track: ai-ax
title: "AI가 번역한 박물관 예매 화면에서 2장과 12장은 왜 다르게 쓸까?"
description: "박물관 입장권 2장은 폴란드어로 ‘2 bilety’, 12장은 ‘12 biletów’입니다. AI에 맡길 번역 단위와 예매 시스템이 결정할 복수형을 나누고, 일곱 가지 수량으로 실제 화면 문구를 검수합니다."
aliases:
  - "Why Two and Twelve Tickets Need Different Polish Words"
author: 육대근
date created: 2026-12-30
date modified: 2026-12-30
tags:
  - article
  - AI
  - localization
  - quality-assurance
  - work-design
thumbnail: images/why-two-and-twelve-tickets-need-different-polish-words-cover.png
status: completed
---

# AI가 번역한 박물관 예매 화면에서 2장과 12장은 왜 다르게 쓸까?

![박물관 매표소의 나무 카운터 위에 낱장 입장권과 여러 장의 입장권을 놓은 개념 표지](images/why-two-and-twelve-tickets-need-different-polish-words-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

박물관 예매 화면에 ‘입장권 2장’이 보인다. 언어를 폴란드어로 바꾸면 **2 bilety**다. 이제 단체 관람객이 열 명 더 합류해 수량을 12로 바꾼다. 숫자만 갈아 끼운 화면에는 **12 bilety**가 뜬다. 이 자리에 들어갈 표기는 **12 biletów**다. 번역 검수자가 두 장을 담아 보았을 때는 발견할 수 없었던 오류다.

이 글의 예매 화면은 가상의 사례다. 장바구니 한 줄에 독립적으로 표시할 ‘수량 + 입장권’이라는 짧은 명사구를 다룬다. 번역 모델에 한국어 예시 한 줄을 건네 번역문 한 줄을 받는 작업에서, 빠진 납품물이 무엇인지 살펴보자.

## 번역 문구를 두 칸만 받으면 어디서 틀릴까

영어판에서 입장권 수량을 `1 ticket`과 `2 tickets`로 시험했다고 하자. 같은 방식으로 폴란드어판도 ‘한 장일 때 bilet, 그 밖에는 bilety’ 두 칸만 받으면 검수용 수량 1과 2는 모두 통과한다. 다른 수량을 넣어 보면 차이가 보인다.

| 수량 | 두 칸짜리 화면 | 이 화면에 쓸 표기 | 폴란드어 기수 범주 |
| ---: | --- | --- | --- |
| 0 | 0 bilety | 0 biletów | many |
| 1 | 1 bilet | 1 bilet | one |
| 2 | 2 bilety | 2 bilety | few |
| 5 | 5 bilety | 5 biletów | many |
| 12 | 12 bilety | 12 biletów | many |
| 21 | 21 bilety | 21 biletów | many |
| 22 | 22 bilety | 22 bilety | few |

표에서 유심히 볼 쌍은 2와 12, 12와 22다. 세 수 모두 끝자리가 2다. 폴란드어 기수 규칙에서 정수의 끝자리가 2·3·4여도 끝 두 자리가 12·13·14라면 `few`에 들지 않는다. ‘끝자리 2’를 보고 낱말을 고르는 임시 수정은 12에서 다시 틀린다. 마찬가지로 21의 끝자리가 1이어도 이 표에서 `one`인 수는 1뿐이다. [Unicode CLDR의 폴란드어 수량 규칙](https://www.unicode.org/cldr/charts/49/supplemental/language_plural_rules.html#pl)

## 모델에 줄 일과 코드에 남길 일

번역을 의뢰할 때는 문구가 들어갈 화면도 보여 준다. 예를 들어 ‘박물관 장바구니의 독립된 줄, 품목은 일반 입장권, 수량은 0 이상의 정수, 예시는 1·2·5·12·22장’이라고 적는다. 모델에는 각 범주에 맞는 **문구 후보**를 받고, 폴란드어 검토자는 실제 화면에 들어갈 표현을 승인한다. 입장권을 뜻하는 *bilet*의 굴절표에서도 *bilety*와 *biletów*를 대조할 수 있다. [폴란드어 사전의 bilet 굴절표](https://pl.wiktionary.org/wiki/bilet)

사용자가 수량을 변경할 때마다 모델에 다시 물을 필요는 없다. 브라우저의 `Intl.PluralRules`가 해당 수의 범주를 고르면, 화면은 그 키에 연결한 승인 문구를 꺼낸다. `select(12)`가 돌려주는 값은 `many`다. 이 값에 어떤 단어를 연결할지는 번역 리소스가 책임진다. [ECMA-402의 Intl.PluralRules.prototype.select](https://tc39.es/ecma402/#sec-intl.pluralrules.prototype.select)

```js
const rules = new Intl.PluralRules("pl", { type: "cardinal" });
const forms = { one: "bilet", few: "bilety", many: "biletów" };

function ticketLabel(count) {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError("Expected a nonnegative ticket count");
  }
  const category = rules.select(count);
  if (!Object.hasOwn(forms, category)) {
    throw new Error("Missing ticket form: " + category);
  }
  return count + " " + forms[category];
}

for (const count of [0, 1, 2, 5, 12, 21, 22]) {
  console.log(ticketLabel(count));
}
```

폴란드어를 지원하는 JavaScript 런타임에서 위 코드를 실행하면 출력 순서대로 **0 biletów, 1 bilet, 2 bilety, 5 biletów, 12 biletów, 21 biletów, 22 bilety**가 나온다. 구현에는 정수만 받는 조건이 있다. 소수 수량을 파는 상품으로 예제를 옮길 때는 `other`를 포함한 범주와 표시 자릿수를 다시 검토해야 한다. ‘첫 번째 관람객’ 같은 순서 표현도 별도 문구다.

## 검수자가 실제 장바구니에서 확인할 것

번역 납품서에 **화면 위치, 수량, 기대 문구**를 한 세트로 남긴다. 검수자는 같은 장바구니에서 2장을 담고, 12장으로 늘렸다가 22장으로 바꾼다. 이 순서에서는 숫자와 단어가 함께 바뀌는지, 수량만 갱신되고 이전 단어가 남는지 눈으로 확인할 수 있다. 0장일 때 상품 줄을 숨기는 서비스라면 ‘0 biletów’ 표기는 함수 검사에 남겨 두고, 화면 검사에는 ‘상품 줄이 사라짐’을 기대 결과로 쓴다.

마지막으로 장바구니의 한 줄과 결제 확인 메일의 완전한 문장은 따로 승인한다. 품목 이름이 문장 안에서 맡는 역할에 따라 격이나 어순이 달라질 수 있다. 팀이 다음에도 쓸 수 있는 자료는 **어떤 화면에서 어떤 수량으로 어떤 문구를 확인했는지** 적어 둔 검수표다. 다음 기획자가 새 화면에 입장권 수량을 넣을 때, 번역을 그대로 가져와도 되는 범위를 그 표에서 확인할 수 있다.
