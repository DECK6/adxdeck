---
type: article
track: ai-ax
title: "1월 1일 관람객 의견은 어느 해의 AI 주간 보고서에 들어갈까?"
description: "2027년 1월 1일은 금요일이고, ISO 주차로는 2026년 53주차입니다. 전시장 의견함의 가상 기록 10건을 묶어 보고, 새해 첫 주간 보고서에서 같은 주의 의견 5건이 빠지는 이유를 확인합니다."
aliases:
  - "Why New Years Day Belongs in Last Years Weekly Report"
author: 육대근
date created: 2027-01-01
date modified: 2027-01-01
tags:
  - article
  - AI
  - automation
  - reporting
  - work-design
thumbnail: images/why-new-years-day-belongs-in-last-years-weekly-report-cover.png
status: completed
---

# 1월 1일 관람객 의견은 어느 해의 AI 주간 보고서에 들어갈까?

![전시장 안내 데스크의 긴 받침 위에 두 색의 관람객 의견 카드를 나란히 놓은 개념 표지](images/why-new-years-day-belongs-in-last-years-weekly-report-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

새해 첫 월요일, 전시장 운영팀은 지난주에 들어온 의견을 모아 안내판을 손보기로 했다. 종이 의견함에서 꺼낸 카드는 아홉 장이다. 그런데 AI 주간 보고서의 첫 줄은 ‘지난주 관람객 의견 4건’이다. 빠진 다섯 장도 접수 기록에는 남아 있다. 요약 모델에 원문을 더 꼼꼼히 읽으라고 해도 이 숫자는 달라지지 않는다. 모델에 전달한 묶음이 처음부터 네 장뿐이기 때문이다.

이 상황을 가상의 기록으로 재현해 보자. 운영팀은 월요일부터 일요일까지의 의견을 한 번에 읽는다. 2026년 12월 31일 목요일과 2027년 1월 1일 금요일 사이에서 달력 연도는 바뀌지만, 의견함을 비우는 날은 아직 오지 않았다.

## 연도와 주 번호를 서로 다른 달력에서 가져왔을 때

ISO 주차에서 1주차는 그해의 첫 목요일을 포함하는 주다. 2027년 첫 목요일은 1월 7일이고, 그 주는 1월 4일 월요일에 시작한다. 따라서 1월 1일부터 3일까지는 **2026년 53주차**다. Python의 `date.isocalendar()`는 이 기준의 연도·주 번호·요일을 함께 돌려준다. [Python 날짜 문서](https://docs.python.org/3/library/datetime.html#datetime.date.isocalendar)

| 의견을 받은 현지 날짜 | 의견 수 | 달력 연도와 ISO 주 번호를 섞은 값 | ISO 주 연도와 주 번호 |
| --- | ---: | --- | --- |
| 2026-12-31 목 | 4건 | 2026-W53 | 2026-W53 |
| 2027-01-01 금 | 3건 | 2027-W53 | 2026-W53 |
| 2027-01-03 일 | 2건 | 2027-W53 | 2026-W53 |
| 2027-01-04 월 | 1건 | 2027-W01 | 2027-W01 |

표의 세 번째 열을 따라 묶으면 금요일과 일요일에 받은 다섯 장은 ‘2027-W53’이라는 별도 묶음으로 간다. 연말 주간 보고서에 들어갈 `2026-W53`만 꺼낸 운영팀은 목요일의 네 건만 보게 된다. 다음 주 보고서가 `2027-W01`만 읽는다면 거기에도 다섯 건은 없다. 그런데 전체 입력을 더하면 열 건으로 정확히 맞는다. **총량 검사는 통과하면서 특정 주의 기록만 빠질 수 있다.**

## 같은 열 건으로 보고서 두 개를 만들어 보면

다음 예제에서 날짜는 이미 전시장의 현지 날짜로 정리돼 있다. 첫 번째 집계는 달력 연도에 ISO 주 번호를 붙이고, 두 번째 집계는 ISO 연도와 주 번호를 한 쌍으로 쓴다.

```python
from collections import Counter
from datetime import date

rows = [
    ("2026-12-31", 4), ("2027-01-01", 3),
    ("2027-01-03", 2), ("2027-01-04", 1),
]
mixed, weekly = Counter(), Counter()

for stamp, count in rows:
    day = date.fromisoformat(stamp)
    iso = day.isocalendar()
    mixed[day.year, iso.week] += count
    weekly[iso.year, iso.week] += count

print("혼합 집계:", sorted(mixed.items()))
for (year, week), count in sorted(weekly.items()):
    first = date.fromisocalendar(year, week, 1)
    last = date.fromisocalendar(year, week, 7)
    print(f"{year}-W{week:02d}  {first} ~ {last}  {count}건")
```

첫 번째 집계의 세 묶음에는 각각 4건, 1건, 5건이 들어간다. 두 번째 집계는 **2026-12-28 ~ 2027-01-03에 9건**, **2027-01-04 ~ 2027-01-10에 1건**으로 끝난다. 월요일에 새로 들어온 한 건은 다음 보고서로 넘어간다. 이 날짜 범위를 보고서 제목에 쓰면, 현장 담당자는 의견함을 비운 날짜와 맞춰 볼 수 있다.

데이터베이스에서 먼저 묶는 팀도 같은 원리를 적용할 수 있다. PostgreSQL의 `EXTRACT(WEEK FROM d)`와 짝을 이루는 값은 `EXTRACT(ISOYEAR FROM d)`다. 여기서 `d`는 업무 기준으로 확정한 날짜다. 새해 초와 연말에는 `YEAR`와 `ISOYEAR`가 서로 달라질 수 있다. [PostgreSQL 날짜·시간 함수 문서](https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-EXTRACT)

## 보고서를 넘기기 전, 카드 한 장을 따라가 본다

검수할 때는 1월 1일 카드를 한 장 골라 보자. 원본에 찍힌 날짜는 2027년이다. 그 카드는 ‘12월 28일~1월 3일’ 보고서의 근거 목록에 한 번 나타나야 하고, ‘1월 4일~10일’ 목록에는 없어야 한다. 다음으로 1월 4일 카드를 골라 반대로 확인한다. 이 두 장을 따라가면 연도가 바뀌는 금요일과 주가 바뀌는 월요일을 시스템이 구분하는지 알 수 있다.

운영팀이 AI에 넘겨줄 것은 검증된 기간과 그 안의 카드 목록이다. 건수와 기간은 집계 단계에서 확정하고, 모델에는 그 카드에 반복해서 등장한 불편과 대표 사례를 요약하도록 맡긴다. ‘지난주’라는 말을 모델이 다시 해석할 필요가 없어진다. 일요일을 주의 시작으로 삼거나 자체 회계 주차를 쓰는 기관이라면 같은 카드로 그 기관의 경계를 시험하면 된다. 현장에서 확인할 질문은 단순하다. **이번 보고서의 첫날과 마지막 날은 언제이며, 그 사이에 받은 의견이 모두 들어갔는가?**
