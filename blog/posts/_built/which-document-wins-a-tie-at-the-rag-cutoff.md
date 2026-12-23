---
type: article
track: ai-ax
title: "RAG 검색 3위가 동점이면 어느 문서가 답변에 들어갈까"
description: "RAG에 건네는 문서를 세 개로 제한했더니, 검색 점수가 그대로인데도 회수 장소 안내가 빠졌습니다. 후보 다섯 개로 동점에서 정확히 세 개를 고르는 경우와 같은 점수를 모두 보내는 경우를 비교합니다."
aliases:
  - "Which Document Wins a Tie at the RAG Cutoff"
author: 육대근
date created: 2026-12-23
date modified: 2026-12-23
tags:
  - article
  - AI
  - RAG
  - retrieval
  - work-design
thumbnail: images/which-document-wins-a-tie-at-the-rag-cutoff-cover.png
status: completed
---

# RAG 검색 3위가 동점이면 어느 문서가 답변에 들어갈까

![세 칸짜리 문서 정리함의 마지막 칸 앞에 후보 카드 두 장이 놓인 개념 표지](images/which-document-wins-a-tie-at-the-rag-cutoff-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

“빌린 빔프로젝터를 어디에 반납하나요?” 사내 비품 안내 챗봇을 점검하는 담당자가 같은 질문을 두 번 넣는다. 한 번은 모델에 건네는 자료에 반납 장소 안내가 들어 있고, 다른 한 번은 대여 연장 안내가 그 자리를 차지한다. 두 실행의 검색 점수를 나란히 놓아도 바뀐 값은 없다. 이런 경우에는 답변을 다시 생성하기 전에, 검색 결과를 세 개로 자르는 지점부터 살펴볼 수 있다.

## 점수표에는 다섯 개, 모델이 읽는 목록에는 세 개

가상의 검색 결과에서 A는 대여 규정(98점), B는 반납 절차(91점), C는 대여 연장(80점), D는 회수 장소(80점), E는 장비 청소(67점)다. 반납 장소를 명시한 문서는 D뿐이다. 두 실행에서 후보와 점수는 모두 같다. 달라진 것은 검색 결과를 정렬하기 직전 C와 D가 들어온 차례뿐이다. 점수는 표시를 위해 반올림한 숫자가 아니라 이 실험에서 실제 정렬에 쓰는 정수다.

점수가 높은 순서로 정렬한 뒤 앞의 세 개를 자른다고 하자. Python의 정렬은 키가 같으면 들어온 순서를 보존한다. C가 먼저 들어온 실행에서는 C가 마지막 칸을 차지하고, D가 먼저 들어온 실행에서는 D가 들어간다. **동점 문서의 입력 순서가 달라지면, 같은 점수로도 모델이 볼 수 있는 근거가 달라진다.** [Python 정렬의 안정성](https://docs.python.org/3/howto/sorting.html#sort-stability-and-complex-sorts)

## 마지막 한 칸을 처리하는 세 가지 방식

아래 예제는 모델을 호출하지 않고 근거를 고르는 단계만 떼어 낸 것이다. 첫 번째 목록은 점수로만 정렬하고, 두 번째 목록은 동점일 때 고유한 문서 ID가 앞서는 것을 고른다. 세 번째 목록은 3위의 점수 이상을 모두 남긴다. 마지막 목록은 두 실행에서 같은 문서를 골랐는지 비교하기 쉽도록 ID를 알파벳순으로 표시한다.

```python
def select(rows):
    ranked = sorted(rows, key=lambda row: -row[1])
    fixed = sorted(rows, key=lambda row: (-row[1], row[0]))
    cutoff = ranked[2][1]
    return (
        [doc for doc, _ in ranked[:3]],
        [doc for doc, _ in fixed[:3]],
        sorted(doc for doc, score in rows if score >= cutoff),
    )

first = [("A", 98), ("B", 91), ("C", 80), ("D", 80), ("E", 67)]
second = [first[i] for i in (0, 1, 3, 2, 4)]
for rows in (first, second):
    print(*("".join(ids) for ids in select(rows)))
```

| 선택 기준 | C가 먼저 들어온 실행 | D가 먼저 들어온 실행 |
| --- | --- | --- |
| 점수순으로 세 개 | A, B, C | A, B, D |
| 점수순, 동점은 ID순으로 세 개 | A, B, C | A, B, C |
| 3위와 동점까지 모두 포함 | A, B, C, D | A, B, C, D |

두 번째 방식은 실행할 때마다 같은 세 개를 준다. 그러나 이 질문에서는 장소 안내 D가 두 번 다 빠진다. 고유 ID는 어느 문서를 먼저 뽑을지 정해 줄 뿐, 어떤 문서가 답에 필요한지는 판단하지 않는다. 세 번째 방식에서는 D도 모델에 전달할 수 있지만, 이제 읽혀야 할 문서는 네 개다. 뒤에서 다시 앞의 세 개만 자르면 똑같은 문제가 그 단계로 옮겨 간다.

## ‘세 개’가 처리 한도인지, 검토의 시작점인지

카드가 세 장뿐인 상담 화면이라면 결과 개수를 지키면서 동점을 깨야 한다. 저장소에서 정렬할 때도 같은 규칙을 한 번에 적용해야 한다. 예를 들어 문서당 한 행이고 ID가 고유하다면 `ORDER BY score DESC, doc_id ASC LIMIT 3`으로 순서가 정해진다. 이미 세 건만 받아 온 뒤 ID로 정렬하면 탈락한 D를 되찾을 수 없다. [PostgreSQL의 정렬과 LIMIT](https://www.postgresql.org/docs/current/queries-limit.html)

담당자가 후보를 한 번 더 검토할 수 있다면 경계의 동점을 모두 넘기는 선택도 가능하다. PostgreSQL의 `FETCH FIRST 3 ROWS WITH TIES`는 함께 적은 `ORDER BY`의 **전체 정렬 키**로 동점을 판정한다. 이때 점수 동점을 모두 남기려면 안쪽 선택은 점수만으로 정렬한다. 여기에 고유 ID까지 넣으면 C와 D는 더 이상 동점이 아니다. 같은 점수 안에서 표시 순서도 일정해야 한다면, 선택을 끝낸 결과에 별도의 정렬을 적용하면 된다. [PostgreSQL SELECT의 WITH TIES](https://www.postgresql.org/docs/current/sql-select.html)

릴리스 전에는 C와 D의 입력 순서를 바꾼 두 사례를 검수표에 남겨 보자. 첫 질문은 ‘같은 후보에 대해 합의한 규칙대로 고르는가’이고, 다음 질문은 ‘고른 문서로 반납 장소를 확인할 수 있는가’다. 앞의 표에서 두 질문의 답은 서로 다르다. 검색기와 모델 사이에 넘긴 문서 ID까지 기록하면 어느 단계의 결정을 바꿔야 할지 알 수 있다.
