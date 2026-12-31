---
type: article
track: ai-ax
title: "AI는 안내서 2쪽을 인용했는데, 왜 링크를 누르면 목차가 열릴까?"
description: "서문과 목차 뒤에서 본문 쪽수가 다시 시작하는 PDF로 AI 답변의 인용 링크를 점검합니다. 같은 ‘1쪽’이 두 번 나올 때도 독자를 근거 문장으로 데려가는 방법을 예제로 확인합니다."
aliases:
  - "When Page Two Is the Fourth Page of a PDF"
author: 육대근
date created: 2026-12-31
date modified: 2026-12-31
tags:
  - article
  - AI
  - RAG
  - PDF
  - knowledge-management
thumbnail: images/when-page-two-is-the-fourth-page-of-a-pdf-cover.png
status: completed
---

# AI는 안내서 2쪽을 인용했는데, 왜 링크를 누르면 목차가 열릴까?

![서문 두 장이 왼쪽으로 넘어가고 본문에는 색인이 꽂힌 안내서의 개념 표지](images/when-page-two-is-the-fourth-page-of-a-pdf-cover.png)

*표지는 GPT Image 2로 제작한 개념 이미지입니다.*

공모 상담 창에 “도면은 어떤 형식으로 제출하나요?”라는 질문이 들어왔다. AI는 “도면은 PDF로 제출합니다”라고 답하고 출처로 **지원 안내서 본문 2쪽**을 달았다. 담당자가 원고를 펼쳐 보니 맞는 문장이었다. 그런데 신청자가 인용 링크를 누르자 목차가 열렸다. 답변 문구를 고쳐도 신청자는 여전히 목차에 도착한다.

가상의 다섯 장짜리 안내서를 펼쳐 보면 이유가 보인다. 첫 장은 서문, 둘째 장은 목차다. 본문 쪽수는 그다음 장에서 1로 시작한다. 게다가 신청서 양식을 실은 부록에서 쪽수가 다시 1로 돌아간다.

| PDF에서 몇 번째 장인가 | 0부터 센 인덱스 | 독자에게 보이는 쪽 표기 | 해당 면의 내용 |
| ---: | ---: | --- | --- |
| 1 | 0 | i | 서문 |
| 2 | 1 | ii | 목차 |
| 3 | 2 | 1 | 본문 · 신청 자격 |
| 4 | 3 | 2 | 본문 · 도면 제출 형식 |
| 5 | 4 | 1 | 부록 · 신청서 양식 |

이 안내서에서 **본문 2쪽**은 파일의 **네 번째 장**이다. 지원자가 읽을 인용문에는 ‘본문 2쪽’이 자연스럽고, 여는 위치를 지정하는 링크에는 `#page=4`가 들어간다. Adobe가 문서화한 PDF 링크의 페이지 지정 형식이다. 배포처에서 별도 뷰어를 쓰면 그 뷰어가 링크를 어떻게 여는지도 직접 확인해야 한다. [Adobe의 PDF 페이지 링크 안내](https://helpx.adobe.com/acrobat/desktop/edit-documents/use-links-and-attachments/link-html-pdf-page-acrobat.html)

## 근거 문장을 찾았을 때 함께 보관할 값

검색기가 도면 제출 형식 문장을 잘라 저장하는 순간에는 그 문장이 어느 파일의 몇 번째 장에서 왔는지 알고 있다. 이때 **문서 버전, 원본 페이지 인덱스, 독자용 쪽 표기**를 문장과 함께 남긴다. 예를 들어 이번 공고의 도면 안내 문장에는 ‘12월 배포본 / 인덱스 3 / 본문 2쪽’을 붙인다. 검색 결과에서 인덱스를 버리고 답변이 완성된 뒤에 ‘2’를 다시 해석하면, 링크를 만드는 쪽에는 그것이 파일 순번인지 책에 적힌 쪽수인지 가려낼 단서가 없다.

PDF의 **페이지 레이블**은 뷰어가 페이지에 붙여 보여 줄 수 있는 표기다. pypdf의 `page_labels`는 파일에 들어 있는 페이지 순서대로 레이블을 반환한다. PDF.js에서는 명시적인 레이블이 없을 때 `getPageLabels()`가 `null`을 돌려줄 수 있다. 스캔본 하단에 잉크로 찍힌 ‘2’와 파일에 등록된 레이블은 서로 다른 정보다. 종이에는 숫자가 보여도 레이블이 없을 수 있고, 둘이 서로 다를 수도 있다. [pypdf의 PdfReader 문서](https://pypdf.readthedocs.io/en/stable/modules/PdfReader.html) · [PDF.js의 페이지 레이블 구현 문서](https://mozilla.github.io/pdf.js/api/draft/api.js.html)

## 다섯 장으로 링크를 시험해 보기

아래 예제는 pypdf로 메모리에 빈 PDF를 만들고 레이블을 직접 넣는다. 표에 든 공고 문장이나 인쇄된 쪽수를 읽는 코드는 없다. 여기서 시험하는 것은 이미 찾은 문장의 **원본 인덱스**를 표시 문구와 링크로 각각 바꾸는 부분이다.

```python
from io import BytesIO

from pypdf import PdfReader, PdfWriter
from pypdf.constants import PageLabelStyle

writer = PdfWriter()
for _ in range(5):
    writer.add_blank_page(width=360, height=480)
writer.set_page_label(0, 1, style=PageLabelStyle.LOWERCASE_ROMAN, start=1)
writer.set_page_label(2, 3, style=PageLabelStyle.DECIMAL, start=1)
writer.set_page_label(4, 4, style=PageLabelStyle.DECIMAL, start=1)

pdf = BytesIO()
writer.write(pdf)
pdf.seek(0)
labels = PdfReader(pdf).page_labels

hit_index = 3  # 검색 결과가 보관한 원본 페이지 인덱스
print(labels)
print(f"본문 {labels[hit_index]}쪽 → #page={hit_index + 1}")
print("레이블 1의 PDF 순번:", [i + 1 for i, s in enumerate(labels) if s == "1"])
```

실행하면 레이블은 `['i', 'ii', '1', '2', '1']`이고 본문의 인용은 `본문 2쪽 → #page=4`가 된다. 마지막 줄의 결과는 `[3, 5]`다. ‘1쪽’이라는 표기만 받아 첫 번째 일치 항목을 고르면, 부록의 신청서를 찾는 사람이 본문의 신청 자격으로 간다. 반대로 검색 단계에서 부록의 인덱스 4를 남겨 뒀다면 링크는 곧바로 `#page=5`로 정해진다.

## 상담 담당자가 확인할 두 군데

배포 전에는 ‘도면 제출 형식’과 ‘신청서 양식’을 각각 물어본다. 첫 번째 답변의 링크에서는 도면 제출 문장이 보이는지, 두 번째 답변의 링크에서는 빈 신청서 양식이 보이는지 확인한다. 답변에 달린 쪽수만 채점하면 이 사례의 오류를 놓친다. 두 페이지가 하나의 검색 단락에 섞였다면 인용하려는 문장이 실린 면을 따로 확인한다.

안내서를 개정하면서 맨 앞에 표지를 한 장 끼워 넣으면, 본문 2쪽의 인쇄 표기는 그대로여도 파일에서 차지하는 위치는 다섯 번째로 밀린다. 이전 버전에서 만든 링크를 새 파일에 그대로 붙이지 않도록 문서 버전과 위치를 묶어 갱신한다. 인쇄 쪽수를 확인할 수 없는 스캔본이라면 ‘PDF 4번째 장’이라고 쓰는 편이 정확하다. 신청자가 링크를 눌러 제출 형식이 적힌 문장을 직접 확인할 수 있을 때 인용 검수가 끝난다.
