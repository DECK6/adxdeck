---
title: "물결은 어디서 끊겨 보일까, Three.js로 그리는 점선 바다"
description: "스물한 줄로 작은 바다를 만들고, 물결의 높이와 카메라를 고정한 채 점선의 빈 간격만 바꾼다. Three.js 실행 코드와 두 장의 결과를 비교하며 AI에게 어떤 조건을 맡길지 살펴본다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Drawing Tidal Traces with Threejs Dashes"
author: 육대근
date created: 2026-12-12
date modified: 2026-12-12
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/tidal-dashes-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 물결은 어디서 끊겨 보일까, Three.js로 그리는 점선 바다

![남색 바탕에서 청록색과 상아색 점선이 파도처럼 솟는 개념 일러스트](images/tidal-dashes-cover.png)

*표지는 GPT Image 2로 만든 개념 일러스트다. 아래의 두 화면은 같은 Three.js 예제에서 직접 저장했다.*

바다를 그릴 때 어디까지 선을 이어야 물결로 읽힐까. 아래 그림의 가운데를 왼쪽에서 오른쪽으로 따라가 보자. 가늘게 끊긴 획 사이로도 능선이 이어진다. 간격을 더 벌리면 같은 자리의 짧은 획들이 물 위에 따로 뜬다. 물결의 높이는 두 화면에서 똑같다.

![간격 0.06으로 그린 스물한 줄의 물결. 화면 중앙에서 선들이 나란히 휘어 능선을 이룬다.](images/tidal-dashes-frame.png)

## 한 줄의 길이를 따라 획을 놓는다

우선 종이에 물결 하나를 그린다고 생각하자. 펜을 일정한 거리만큼 움직이고 들어 올렸다가 다시 댄다. 굽은 곳에서 가로 좌표만 자로 재면 펜이 실제로 간 거리는 길어진다. 이 예제에서는 각 꼭짓점에서 직전 꼭짓점까지의 거리를 더한다. 이렇게 얻은 누적 길이를 기준으로 펜을 드는 위치를 정한다.

Three.js의 `Line`은 입력한 점을 차례로 잇는다. 한 줄에 점 129개를 놓으면 직선 조각 128개가 생긴다. `computeLineDistances()`를 호출하면 첫 점은 0, 다음 점부터는 그 점까지의 누적 길이가 기하의 `lineDistance` 속성에 들어간다. 여기서는 인덱스 없이 만든 기하를 사용하고, 물결마다 새 선을 만들어 왼쪽 끝에서 획이 다시 시작하게 했다. [Line 공식 문서](https://threejs.org/docs/pages/Line.html) · [사용한 버전의 거리 계산](https://cdn.jsdelivr.net/npm/three@0.187.0/src/objects/Line.js)

획을 그리는 길이 `dashSize`는 0.18로 고정한다. 재질의 `scale`이 1일 때 빈 길이 `gapSize`를 0.06으로 두면 한 주기는 0.24이고, 그중 75%를 그린다. 빈 길이를 0.18로 늘리면 한 주기는 0.36이 되고 그리는 몫은 50%로 줄어든다. 이 비율은 선을 따라 잰 한 주기의 값이다. 화면에서 픽셀을 세면 카메라 각도와 픽셀 경계의 부드러운 처리, 선 끝에서 잘린 마지막 주기까지 영향을 준다. [점선 재질 공식 문서](https://threejs.org/docs/pages/LineDashedMaterial.html) · [사용한 버전의 점선 셰이더](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/shaders/ShaderLib/linedashed.glsl.js)

## AI에는 두 화면에서 같은 것을 먼저 알려 준다

“성긴 파도를 그려 줘”라는 요청에는 파도의 개수, 높이, 선의 개수를 모두 바꿀 여지가 있다. 두 장을 비교해 내 취향을 고르려면 바뀌는 곳을 하나로 좁히는 편이 좋다. 코드 작성을 AI에 맡길 때는 아래 조건을 건넬 수 있다.

```text
Three.js 0.187.0으로 서로 다른 깊이에 평행한 물결선 21개를 그려 줘.
각 선의 점 129개를 순서대로 잇고, 선마다 처음부터 누적 길이를 계산해.
정사영 카메라와 파형, 획 길이 0.18, 재질 scale 1은 고정해.
버튼은 gapSize만 0.06과 0.18로 바꾸게 해. 어느 화면에서든 현재 PNG를 저장하고 싶어.
```

AI가 건넨 코드에서는 버튼 함수를 먼저 보자. 시간이나 난수를 새로 읽거나 좌표를 만드는 함수가 다시 호출된다면, 두 장에서 보이는 차이가 빈 간격 때문인지 가리기 어렵다. 아래 코드에서 높이를 만드는 것은 두 사인파의 합과 가장자리로 갈수록 낮아지는 가중치다. AI는 이 규칙을 코드로 옮기는 일을 도울 수 있고, 실제 화면의 모든 선은 같은 수식으로 다시 그릴 수 있다.

세 파일을 빈 폴더에 저장한다. 인터넷에 연결된 상태에서 그 폴더를 `python3 -m http.server 8000`으로 열고 WebGL 2를 지원하는 브라우저에서 `http://localhost:8000`에 접속한다. 첫 파일 `index.html`은 고정한 버전의 Three.js를 불러온다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>물결의 빈 간격</title>
<style>
  body { margin: 18px; background: #101e2e; color: #f5edcc; font: 16px sans-serif }
  button { padding: 8px; margin: 0 4px 6px 0 }
  output { display: block; margin: 6px 0 }
  canvas { display: block; width: min(100%, 840px); height: auto }
</style>
<button id="near">좁은 간격</button><button id="wide">넓은 간격</button>
<button id="save">PNG 저장</button><output id="count" aria-live="polite"></output>
<div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script>
</html>
```

`trace.mjs`에서 한 줄을 만든다. 가로로 움직이는 `x`와 줄마다 다른 깊이 `z`를 위상에 함께 넣으면, 바로 뒤의 줄에서는 물마루가 조금 옆으로 밀린다. 스물한 줄을 한 화면에 놓았을 때 대각선으로 건너가는 능선은 이 작은 어긋남에서 생긴다.

```javascript
import * as THREE from 'three';

export function makeTrace(row, material) {
  const z = (row - 10) * 0.22;
  const points = [];
  for (let i = 0; i <= 128; i++) {
    const x = -4 + i / 16;
    const phase = 1.6 * x - 1.25 * z;
    const swell = Math.exp(-0.10 * x * x - 0.09 * z * z);
    const y = swell * (0.72 * Math.sin(phase) + 0.18 * Math.sin(2 * phase));
    points.push(new THREE.Vector3(x, y, z));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geometry, material);
  return line.computeLineDistances();
}
```

`app.mjs`는 같은 카메라에서 두 간격을 비교한다. 앞뒤의 선에 다른 색을 주어 화면에서 가까이 놓인 두 줄도 눈으로 구별할 수 있게 했다.

```javascript
import * as THREE from 'three';
import { makeTrace } from './trace.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101e2e');
const camera = new THREE.OrthographicCamera(-4.8, 4.8, 3.66, -3.66, 0.1, 40);
camera.position.set(2.1, 5.8, 7);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(840, 640, false);
document.querySelector('#view').appendChild(renderer.domElement);

const materials = [];
for (let row = 0; row <= 20; row++) {
  const color = new THREE.Color('#69bdc7').lerp(new THREE.Color('#fff0bf'), row / 20);
  const material = new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.06 });
  materials.push(material);
  scene.add(makeTrace(row, material));
}
function draw(gap) {
  for (const material of materials) material.gapSize = gap;
  document.querySelector('#count').textContent = '선 0.18 · 빈 간격 ' + gap.toFixed(2);
  renderer.render(scene, camera);
}
document.querySelector('#near').onclick = () => draw(0.06);
document.querySelector('#wide').onclick = () => draw(0.18);
document.querySelector('#save').onclick = () => {
  const gap = materials[0].gapSize.toFixed(2);
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tide-gap-' + gap + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
};
draw(0.06);
```

## 두 장을 번갈아 놓고 가운데 골을 본다

![간격 0.18로 바꾼 같은 시점의 물결. 획 사이로 남색 바탕이 드러나고 물마루가 짧은 흔적으로 나뉜다.](images/tidal-dashes-wide.png)

‘넓은 간격’을 누르면 줄 전체가 옅어진 듯 보인다. 색과 투명도는 처음 그대로다. 화면 가운데 골에서 남색 바탕이 드러나는 자리가 늘어난 것이다. 좁은 쪽에서는 시선이 한 줄을 타고 오른쪽까지 흐른다. 넓은 쪽에서는 옆줄의 짧은 획으로 건너뛰기 쉽다. 바다의 굴곡을 보여 주는 인쇄물에는 첫 장을, 수면에 남은 바람 자국을 표현할 때는 두 번째 장을 고를 만하다.

예제에서 좁게, 넓게, 다시 좁게 전환해 각각 840×640 PNG로 저장했다. 처음과 마지막 파일은 바이트까지 같았고, 가운데 파일은 달랐다. 자기 작품에 적용할 때는 설치하려는 화면 크기로 두 장을 띄우고 한 걸음 물러나 보자. 획이 사라져도 따라갈 수 있는 마지막 물마루가 어디인지가, 그 작품에 맞는 빈 간격을 고를 기준이다.
