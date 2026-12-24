---
type: article
track: ai-ax
title: "AI가 분류를 모두 맞혔는데 문의 세 건이 엉뚱한 팀으로 갔다"
description: "결제·계정·배송 문의의 분류값은 각각 맞았습니다. 그런데 배치 결과를 입력 순서대로 붙이자 세 문의가 모두 잘못 배정됐습니다. 작은 재현 예제로 응답과 원래 문의가 제대로 연결됐는지 확인합니다."
aliases:
  - "When Correct AI Labels Reach the Wrong Tickets"
author: 육대근
date created: 2026-12-24
date modified: 2026-12-24
tags:
  - article
  - AI
  - batch-processing
  - automation
  - work-design
thumbnail: images/when-correct-ai-labels-reach-the-wrong-tickets-cover.png
status: completed
---

# AI가 분류를 모두 맞혔는데 문의 세 건이 엉뚱한 팀으로 갔다

![세 장의 문의 카드와 색이 다른 분류 표지를 늘어놓은 개념 표지](images/when-correct-ai-labels-reach-the-wrong-tickets-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

아침에 배송팀이 받은 첫 문의는 “결제 영수증을 다시 보내 주세요”였다. 담당자가 밤사이 돌아간 AI 분류 결과를 열어 본다. 영수증 문의에 모델이 붙인 답은 분명히 ‘결제’다. 그 답이 어떻게 배송팀 배정으로 이어졌을까? 다음은 이 상황을 가상 문의 세 건으로 줄인 사례다. 답을 다시 생성할 필요 없이, 두 파일을 어떻게 합쳤는지만 바꿔 보면 된다.

## 건수도 맞고 분류별 합계도 맞는다

상담 시스템은 K17, K28, K41 순으로 문의를 보냈다. 돌아온 파일에는 K41의 ‘배송’, K17의 ‘결제’, K28의 ‘계정’ 순으로 세 줄이 들어왔다. 이 가상 예제에서 각 응답은 자신이 받은 질문에는 정확히 답했다. 반면 배정 프로그램은 첫 번째 요청 옆에 첫 번째 응답을 붙이는 식으로 처리했다.

| 문의 ID | 원래 문의 | 줄 순서로 붙인 담당 팀 | 응답 ID로 붙인 담당 팀 |
| --- | --- | --- | --- |
| K17 | 결제 영수증을 다시 받고 싶다 | 배송 | 결제 |
| K28 | 계정 비밀번호를 재설정하고 싶다 | 결제 | 계정 |
| K41 | 택배가 언제 도착하는지 알고 싶다 | 계정 | 배송 |

양쪽 표에서 결제·계정·배송은 모두 한 번씩 나온다. 처리한 건수도 3건이다. **분류별 합계만 비교하면 세 건 전부 잘못 연결된 배치도 검사를 통과한다.** 담당 팀은 문의별로 결정되므로 검수할 단위도 ‘오늘 배송 1건’이 아니라 ‘K41에 돌아온 답은 배송’이어야 한다.

## 응답에서 줄 번호를 버리고 요청 ID를 읽는다

OpenAI Batch API는 출력 줄의 순서가 입력과 다를 수 있다고 명시한다. 입력할 때 각 요청에 고유한 `custom_id`를 넣고, 결과에도 실려 오는 이 값을 이용해 둘을 연결한다. 다음 Python 3.10 이상 예제는 API 응답에서 필요한 ID와 분류만 뽑아 놓은 상태다. `zip(..., strict=True)`는 두 목록의 길이가 다르면 오류를 내지만, 길이가 같을 때 원소끼리 짝이 맞는지까지 확인하지는 않는다. [OpenAI Batch API 가이드](https://developers.openai.com/api/docs/guides/batch) · [Python zip 문서](https://docs.python.org/3/library/functions.html#zip)

```python
def match_results(request_ids, results):
    expected = set(request_ids)
    if len(expected) != len(request_ids):
        raise ValueError("duplicate request ID")
    labels = {}
    for request_id, label in results:
        if request_id not in expected:
            raise ValueError("unknown result ID")
        if request_id in labels:
            raise ValueError("duplicate result ID")
        labels[request_id] = label
    missing = expected.difference(labels)
    if missing:
        raise ValueError(f"missing result IDs: {sorted(missing)}")
    return [(key, labels[key]) for key in request_ids]

requests = ["K17", "K28", "K41"]
results = [("K41", "배송"), ("K17", "결제"), ("K28", "계정")]
by_position = list(zip(requests, (label for _, label in results), strict=True))
print(by_position)
print(match_results(requests, results))
```

첫 번째 출력에서 K17은 ‘배송’에, 두 번째 출력에서 K17은 ‘결제’에 연결된다. 두 번째 함수는 결과를 ID로 모은 다음 원래 문의 순서대로 돌려준다. 원래 순서로 표시하면 직원이 기존 화면에서 문의를 찾기 쉽다. 누구의 답인지를 판단하는 근거는 응답에 들어 있던 ID다.

## 결과가 세 줄인데 한 문의에 답이 없을 때

K28의 응답을 빼고 K17의 응답을 한 줄 더 넣어 보자. 입력도 출력도 여전히 세 줄이다. 단순히 사전으로 변환하면 K17에 같은 키가 두 번 들어간 사실이 가려질 수 있다. 위 함수는 두 번째 K17을 읽는 자리에서 멈춘다. 반대로 결과 두 줄만 돌아오면, 전부 읽은 뒤 K28이 빠졌음을 검출한다. 목록 밖의 ID가 섞였을 때도 팀 배정표를 반환하기 전에 오류를 낸다.

이 예제는 **모든 요청에 성공 응답 한 건이 있어야 배정표를 반영한다**는 팀의 정책을 가정했다. 실제 배치에서는 일부 요청이 정상적으로 실패할 수 있다. OpenAI는 실패한 요청의 정보를 별도 오류 파일로 제공한다. 성공 파일에서 빠진 ID는 오류 파일 및 배치 상태와 먼저 대조해야 한다. 오류 사유가 기록된 문의와 결과를 아직 확인하지 못한 문의를 구별해야 어느 건을 다시 처리할지 정할 수 있다.

운영 화면에는 문의 ID와 요청 ID의 대응을 남겨 두자. 한 문의에서 요약과 분류를 각각 요청한다면 두 요청을 구분하고, 여러 배치의 결과를 합칠 때는 어느 배치에서 나온 응답인지도 보존한다. 다음 배포의 검수에는 결과 세 줄을 일부러 뒤섞은 파일 하나면 충분한 출발점이 된다. 세 줄의 차례가 바뀌어도 K17의 영수증 문의는 결제팀으로 가야 한다.
