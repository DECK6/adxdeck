---
type: article
track: ai-ax
title: "AI 상담 일보에서 자정에 넘어간 두 건은 어느 날 실적일까"
description: "같은 AI 상담 기록에서 12월 20일 상담원 이관이 두 건으로도, 한 건도 없는 것으로도 집계됩니다. 서울 자정을 사이에 둔 가상 티켓 네 건으로 일보의 날짜 경계를 확인합니다."
aliases:
  - "Which Day Gets the AI Support Tickets at Midnight"
author: 육대근
date created: 2026-12-21
date modified: 2026-12-21
tags:
  - article
  - AI
  - analytics
  - time-zones
  - work-design
thumbnail: images/which-day-gets-the-ai-support-tickets-at-midnight-cover.png
status: completed
---

# AI 상담 일보에서 자정에 넘어간 두 건은 어느 날 실적일까

![탁상시계 양쪽에 상담 접수표를 나눠 놓은 개념 표지](images/which-day-gets-the-ai-support-tickets-at-midnight-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

월요일 오전, 상담팀이 전날 AI 상담 일보를 연다. 운영 담당자가 기억하기로 일요일에 접수된 상담 중 사람에게 넘어간 건은 없었다. 데이터 담당자가 뽑은 표에는 두 건이 찍혀 있다. 둘이 보고 있는 티켓과 이관 기록은 정확히 같다. 다른 것은 일요일을 어디서 끊었느냐다.

## 12월 20일이라는 필터에 들어오는 티켓

서울에서 운영하는 가상의 상담 창구를 생각해 보자. 일보에는 **서울 시각으로 그날 접수된 티켓 중 최종적으로 상담원에게 이관된 건수**를 적기로 했다. 표의 한 줄은 티켓 한 건이다. 네 건 모두 처리가 끝났다. 서버는 접수 시각을 UTC로 저장한다. 접수와 이관이 서로 다른 날일 수도 있으므로, 여기서 날짜를 정하는 사건은 접수다.

| 티켓 | 접수 시각 UTC | 접수 시각 서울 | 최종 처리 |
| --- | --- | --- | --- |
| A | 12월 19일 15:05:00 | 12월 20일 00:05:00 | AI 종결 |
| B | 12월 20일 14:59:59 | 12월 20일 23:59:59 | AI 종결 |
| C | 12월 20일 15:00:00 | 12월 21일 00:00:00 | 상담원 이관 |
| D | 12월 20일 15:05:00 | 12월 21일 00:05:00 | 상담원 이관 |

UTC 기록에서 날짜가 20일인 행을 고르면 B·C·D가 남는다. 세 건 중 C와 D가 이관됐으니 이관은 두 건이다. 서울 일보의 20일에는 A·B가 들어온다. 두 건 모두 AI가 종결했으므로 이관은 0건이다. B와 C는 겨우 1초 차이지만 서로 다른 서울 영업일에 속한다. 네 건의 총합만 대조하면 어느 날의 값이 달라졌는지 드러나지 않는다.

## 날짜를 꺼내기 전에 시각을 변환한다

날짜부터 잘라 내면 원래 티켓이 자정의 어느 쪽에 있었는지 복원할 수 없다. 원본의 UTC 오프셋을 읽고 서울 시간대로 바꾼 뒤 날짜를 꺼내야 한다. Python의 `astimezone`은 같은 순간을 다른 시간대의 달력과 시계로 표현한다. 아래 코드는 같은 입력에서 집계 기준만 바꾼다. [Python datetime 문서](https://docs.python.org/3/library/datetime.html#datetime.datetime.astimezone) · [Python zoneinfo 문서](https://docs.python.org/3/library/zoneinfo.html#using-zoneinfo)

```python
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

rows = [
    ("A", "2026-12-19T15:05:00+00:00", False),
    ("B", "2026-12-20T14:59:59+00:00", False),
    ("C", "2026-12-20T15:00:00+00:00", True),
    ("D", "2026-12-20T15:05:00+00:00", True),
]
day = date(2026, 12, 20)
for zone in (timezone.utc, ZoneInfo("Asia/Seoul")):
    tickets = [(key, handed_off) for key, stamp, handed_off in rows
               if datetime.fromisoformat(stamp).astimezone(zone).date() == day]
    count = sum(handed_off for _, handed_off in tickets)
    print(zone, ",".join(key for key, _ in tickets), count, len(tickets))
```

출력은 `UTC B,C,D 2 3`과 `Asia/Seoul A,B 0 2`다. 끝의 두 수는 각각 이관 건수와 접수 건수다. 운영팀이 서울 날짜로 질문했다면 두 번째 줄이 답이다. 첫 번째 값을 그대로 쓰면 실제론 월요일에 접수된 C와 D를 일요일 이관 사유 검토에 올리게 된다.

## 일보를 넘기기 전에 물어볼 두 가지

**날짜가 어느 사건에 붙는가?** 일요일에 들어온 상담이 나중에 얼마나 이관됐는지를 보려면 접수 시각을 쓴다. 일요일 당직자가 실제로 몇 건을 넘겨받았는지를 보려면 이관 시각이 있어야 한다. 위 표에는 이관 시각이 없어서 두 번째 질문에는 답할 수 없다. 날짜 기준을 맞춘 뒤에도, 처리 중인 티켓까지 있다면 언제까지 확인한 최종 상태인지 함께 적어야 한다.

**그날의 끝을 어떻게 표현하는가?** 서울의 12월 20일을 UTC 저장소에서 조회하려면 19일 15:00:00 이상, 20일 15:00:00 미만으로 범위를 잡는다. 다음 날의 시작을 상한으로 두면 자정에 접수한 C가 두 일보에 겹쳐 들어가지 않는다. 마지막 순간을 23:59:59라고 적는 방식은 초보다 정밀하게 저장한 기록을 빠뜨릴 수 있다.

AI에게 집계 쿼리를 맡기는 팀이라면 보고서의 머리글에 ‘접수일 기준 · 서울 시간 · 최종 이관 건수’라고 적고, 검수 예시에 B와 C를 남겨 두자. 경계 바로 앞의 B는 오늘 표에 들어오고, 경계 위의 C는 내일 표에 들어가야 한다. 이 두 행이면 다음번 쿼리 변경 때 팀이 합의한 ‘하루’가 지켜졌는지 확인할 수 있다.
