---
title: "등의 살을 어디까지 남길까, Three.js로 그리는 선 조각"
description: "열두 면으로 만든 원기둥 다섯 층을 등 모양으로 쌓고, Three.js의 모서리 각도 기준으로 세로 살만 지운다. AI에 건넬 요청문과 실행 코드, 실제 렌더 두 장으로 어떤 선이 형태를 읽게 하는지 비교한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Drawing a Lantern with Threejs Crease Edges"
author: 육대근
date created: 2026-12-11
date modified: 2026-12-11
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/lantern-edges-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 등의 살을 어디까지 남길까, Three.js로 그리는 선 조각

![세로 살이 있는 등과 수평 테가 남은 등을 나란히 표현한 개념 일러스트](images/lantern-edges-cover.png)

*표지는 GPT Image 2로 만든 개념 일러스트다. 아래 두 비교 이미지는 같은 시점에서 예제 코드를 실행해 저장했다.*

종이등에서 종이를 벗겨 내면 둥근 테와 테 사이를 잇는 살이 보인다. 살까지 빼면 무엇이 남을까. 화면에 수평 테만 층층이 떠 있어도 눈은 가장 넓은 가운데와 좁은 양끝을 이어 등 하나를 읽는다. 이번에는 그 인상이 생기는 데 필요한 선을 직접 고른다.

재료는 열두 면으로 각진 원기둥이다. 가운데가 불룩한 등처럼 다섯 층을 쌓고, 층마다 조금씩 돌린다. 첫 화면에는 따뜻한 색의 세로 살과 수평 테가 함께 보인다. 버튼을 누르면 같은 자리에 수평 테만 남는다. 두 장을 번갈아 보면 살 하나하나는 가늘어도 전체 윤곽을 하나로 묶는 힘이 보인다.

## 열두 면에서 서로 다른 두 각도를 찾는다

[Three.js의 EdgesGeometry](https://threejs.org/docs/#EdgesGeometry)는 서로 이웃한 두 삼각형의 법선이 이루는 각도를 이용해 모서리를 고른다. 법선은 면에 수직인 방향이다. 카메라에서 보이는 선의 기울기를 재는 것이 아니어서, 같은 기하를 통째로 돌리면 모서리 목록은 그대로인 채 화면에서 보이는 방향만 바뀐다.

한 층은 위아래 반지름이 같은 [CylinderGeometry](https://threejs.org/docs/#CylinderGeometry)다. 밑면 둘레를 열두 구간으로 나누면 이웃한 옆면의 법선 방향은 `360° ÷ 12 = 30°`씩 달라진다. 옆면과 수평 뚜껑이 만나는 테에서는 두 법선의 각도가 `90°`다. 반면 사각형 하나를 구성하는 두 삼각형은 같은 평면에 있어 대각선 양쪽의 각도가 `0°`다. 뚜껑을 채우는 삼각형들의 내부 경계도 마찬가지다.

기준 각도를 `10°`로 두면 세로 살 12개와 위아래 테 24개가 남는다. 기준을 `45°`로 올리면 30도인 세로 살은 빠지고 90도인 테만 남는다. 이 예제는 위아래가 닫힌 기하를 쓰므로 테의 각도를 설명할 수 있다. 뚜껑을 연 도형에서 끝의 테는 이웃 면이 없는 경계가 된다. [이 버전의 구현](https://cdn.jsdelivr.net/npm/three@0.187.0/src/geometries/EdgesGeometry.js)은 그런 경계도 선으로 남긴다. 같은 화면이 나와도 선을 선택한 이유가 달라지는 경우다.

`EdgesGeometry`가 돌려주는 위치 배열에는 한 선분마다 양끝점이 들어 있다. [LineSegments](https://threejs.org/docs/#LineSegments)로 그리면 연속한 두 점이 한 쌍씩 연결된다. 여기에 원기둥의 불투명한 면을 덧대지 않았기 때문에 뒤편의 테도 보인다. 등을 금속 덩어리보다 가볍고 속이 빈 구조물처럼 읽히게 하는 선택이다.

## AI에 요청할 때 남아야 할 선의 수를 적는다

“철사로 만든 등을 그려 줘”라고 하면 AI가 원기둥의 모든 삼각형을 와이어프레임으로 표시할 수도 있다. 그러면 평평한 사각 면에 사선이 들어가서 등을 감싼 그물처럼 보인다. 아래처럼 두 결과의 차이를 숫자로 써 주면, 코드를 받은 뒤 무엇을 확인할지 분명해진다.

```text
Three.js 0.187.0에서 위아래가 닫힌 정12각 원기둥을 선으로 그려 줘.
다섯 층을 쌓고 가운데 층을 가장 크게 해. 카메라와 각 층의 위치는 고정해.
버튼 두 개로 EdgesGeometry의 각도 기준을 10도와 45도로 바꿔.
한 층에 남은 선분은 각각 36개와 24개여야 해. 면을 나누는 대각선은 빼 줘.
한 층의 선분 수는 생성된 위치 배열에서 읽고 다섯 층의 합도 표시해.
현재 그림을 PNG로 저장할 수 있게 해.
```

여기서 생성형 AI가 돕는 일은 제작 의도를 코드로 옮기고 예상한 수와 결과를 대조하는 것이다. 브라우저에서 등을 그리는 동안에는 코드에 적힌 반복·회전·각도 규칙이 작동한다. 각도를 바꿨는데도 두 화면의 수가 같다면, AI에 새 그림을 요청하기 전에 화면 숫자가 실제 위치 배열에서 왔는지, 보이는 선의 기하까지 교체했는지를 살핀다.

## 세 파일을 저장하고 등 하나를 두 번 그린다

WebGL2를 지원하는 브라우저와 Python 3가 필요하다. 빈 폴더에 아래 세 파일을 저장한다. 라이브러리는 CDN에서 읽으므로 인터넷에 연결한 상태에서 실행한다.

**index.html**

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>등의 살과 테</title>
<style>
  body { margin: 20px; background: #13202a; color: #fff3de; font: 16px sans-serif }
  button { margin: 0 6px 8px 0; padding: 8px }
  output { display: block; margin: 4px 0 12px }
  canvas { display: block; width: min(100%, 840px); height: auto }
</style>
<button id="ribs">10° · 살과 테</button>
<button id="rims">45° · 테만</button>
<button id="save">현재 PNG 저장</button>
<output id="count" aria-live="polite"></output>
<div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script>
</html>
```

**geometry.mjs**에서 한 층의 기하를 만든다. 인수 `12, 1, false`는 차례대로 둘레를 12등분하고, 높이 방향은 한 구간으로 두며, 위아래 뚜껑을 포함한다는 뜻이다. 원기둥에서 필요한 선을 추출하면 임시 원기둥은 해제할 수 있다.

```javascript
import { CylinderGeometry, EdgesGeometry } from 'three';

export function makeEdges(angle) {
  const cylinder = new CylinderGeometry(1, 1, 0.56, 12, 1, false);
  const edges = new EdgesGeometry(cylinder, angle);
  cylinder.dispose();
  return edges;
}
```

**app.mjs**에서는 각 층이 선 기하 하나를 공유한다. 층마다 반지름에 해당하는 가로·깊이 배율과 회전만 다르게 준다. 각도를 선택하면 새 기하를 다섯 층에 모두 연결한 뒤 이전 기하를 한 번 해제한다. 직교 카메라는 두 그림 사이에 그대로 두어 선이 사라지는 위치를 따라가기 쉽게 했다.

```javascript
import * as THREE from 'three';
import { makeEdges } from './geometry.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#13202a');
const camera = new THREE.OrthographicCamera(-3.15, 3.15, 2.4, -2.4, 0.1, 40);
camera.position.set(4, 2.5, 8);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(840, 640, false);
document.querySelector('#view').appendChild(renderer.domElement);

const radii = [0.82, 1.06, 1.22, 1.06, 0.82];
const colors = ['#ea9875', '#f1bf83', '#ffe9aa', '#f1bf83', '#ea9875'];
let angle = 10;
let edges = makeEdges(angle);
const layers = radii.map((radius, i) => {
  const material = new THREE.LineBasicMaterial({ color: colors[i] });
  const layer = new THREE.LineSegments(edges, material);
  layer.position.y = (i - 2) * 0.68;
  layer.rotation.y = i * Math.PI / 20;
  layer.scale.set(radius, 1, radius);
  scene.add(layer);
  return layer;
});

function draw() {
  const perLayer = edges.getAttribute('position').count / 2;
  document.querySelector('#count').textContent =
    angle + '° · 한 층 ' + perLayer + '개 · 전체 ' + perLayer * layers.length + '개 선분';
  renderer.render(scene, camera);
}

function select(nextAngle) {
  if (angle === nextAngle) return;
  const previous = edges;
  edges = makeEdges(nextAngle);
  for (const layer of layers) layer.geometry = edges;
  previous.dispose();
  angle = nextAngle;
  draw();
}

document.querySelector('#ribs').onclick = () => select(10);
document.querySelector('#rims').onclick = () => select(45);
document.querySelector('#save').onclick = () => {
  const savedAngle = angle;
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lantern-' + savedAngle + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};
draw();
```

이 폴더에서 다음 명령을 실행한 뒤 브라우저로 `http://localhost:8000`을 연다.

```bash
python3 -m http.server 8000
```

10도 상태를 저장하고, 45도를 눌러 두 번째 파일도 저장해 본다. 저장되는 PNG는 각각 `840×640`픽셀이다. 이 예제에서 확인한 모바일 화면 폭은 `390px`였고, 캔버스는 그 안에서 가로 `350px`로 표시됐다.

![10도 기준에서 다섯 층의 수평 테와 세로 살이 남은 실제 렌더](images/lantern-edges-frame.png)

*10도. 모두 180개 선분이다. 가운데 층 오른쪽을 보면 위아래 테가 세로 살로 만나 한 덩어리의 몸통이 된다.*

![45도 기준에서 살이 사라지고 열 줄의 다각형 테가 공중에 겹친 실제 렌더](images/lantern-edges-rims.png)

*45도. 위아래 한 쌍씩 다섯 층, 모두 120개 선분이다. 같은 위치에 시선을 두면 테 사이로 배경이 이어진다.*

## 선이 너무 많이 빠졌을 때

두 번째 그림에는 선분이 60개 줄었지만 등의 가운데가 가장 넓다는 인상은 남는다. 대신 비슷한 높이의 앞쪽 선과 뒤쪽 선이 겹쳐 어느 테가 한 쌍인지 잠시 헷갈릴 수 있다. 층 사이 여백이 필요하면 코드에서 높이 간격 `0.68`을 조금 늘려 본다. 카메라와 각도는 두고 간격만 바꾸면, 선의 개수는 그대로인데 읽는 순서가 달라지는 모습을 볼 수 있다.

둘레 분할 수를 바꿀 때는 기준 각도도 다시 생각해야 한다. 예를 들어 48각으로 바꾸면 이웃 옆면의 각도는 `7.5°`가 된다. 같은 10도 버튼을 눌러도 세로 살이 빠질 것으로 예상할 수 있다. 이 경우 두 버튼이 같은 그림을 만드는 원인을 코드 오류에서만 찾을 필요가 없다. 두 기준 사이에 실제로 걸리는 모서리가 있는지 먼저 계산한다. 경계와 정확히 같은 각도보다 조금 낮거나 높은 값을 고르면 부동소수점 반올림도 비교에서 피하기 쉽다.

직접 실행한 비교는 12각의 10도·45도 두 상태다. 좌표 검사에서도 수평 테와 세로 살을 따로 세었고, 10도로 되돌려 저장한 PNG는 처음과 일치했다. 48각 변형은 계산에서 얻은 다음 실험이다. 선 조각의 밀도를 조절할 때는 먼저 남겨야 할 테 하나를 정해 보자. 그 테가 옆 선과 만나는 각도를 알면, 어떤 두 장을 비교해 볼지도 정할 수 있다.
