---
title: "한 장에 두 풍경을 접어 넣는 법, Three.js 주름판"
description: "왼쪽에서는 달밤, 오른쪽에서는 해질녘이 나타나는 주름판을 만든다. Three.js에서 두 풍경을 서로 다른 면에 인쇄하고, 카메라의 시점만 옮겨 그림이 바뀌는 원리를 확인한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Folding Two Landscapes into One Threejs Panel"
author: 육대근
date created: 2026-12-14
date modified: 2026-12-14
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/folded-views-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 한 장에 두 풍경을 접어 넣는 법, Three.js 주름판

![청록색 달밤과 주황색 해질녘을 번갈아 인쇄한 접이식 종이 부조의 개념 일러스트](images/folded-views-cover.png)

*표지는 GPT Image 2로 제작한 개념 일러스트다. 아래 세 이미지는 같은 Three.js 주름판을 실제로 렌더해 저장했다.*

복도를 걷다가 달이 해로 바뀌는 그림을 만났다고 하자. 두 걸음 되돌아가면 다시 밤이다. 그림을 바꾸는 스위치를 관객의 발걸음에 맡기려면 어떻게 만들까. 여기서는 종이를 병풍처럼 접은 부조를 만든다. 주름의 왼쪽을 향한 면에는 바다의 밤을, 오른쪽을 향한 면에는 산 너머의 저녁을 한 열씩 나누어 칠한다.

![정면에서 본 주름판. 남색과 주황색 줄무늬 속에 왼쪽의 달과 오른쪽의 해가 동시에 보인다.](images/folded-views-front.png)

정면의 줄무늬는 두 그림 사이에 잠시 머무는 세 번째 장면이다. 달과 해를 서로 떨어진 곳에 둔 것도 그 때문이다. 눈이 줄무늬를 따라가다가 화면 양쪽에서 서로 다른 시간을 발견한다.

## 왜 마흔다섯 도에서 한 그림이 모일까

주름 하나를 위에서 보면 끝이 관객 쪽으로 튀어나온 산 모양이다. 가로 폭은 0.15, 중앙의 마루는 바닥보다 0.075만큼 앞에 놓는다. 한쪽 면에서 가로로 나아간 거리와 앞으로 나온 깊이가 같다. 각 면이 평평한 판과 이루는 각도가 45도가 되는 이유다.

왼쪽 45도에서 보면 왼쪽을 향한 면은 카메라를 정면으로 마주한다. 다른 면은 시선과 나란해져 화면에 투영되는 가로 폭이 0이 된다. 이웃 주름의 왼쪽 면들이 그림 한 폭으로 이어진다. 오른쪽으로 가면 역할이 바뀐다. **그림 데이터를 한 번 만들고 관찰 위치만 바꾼다**는 것이 이 예제의 제작 조건이다.

![왼쪽 45도에서 본 실행 화면. 남색 하늘에 밝은 달이 떠 있고 청록색 물결이 층을 이룬다.](images/folded-views-left.png)

[정사영 카메라](https://threejs.org/docs/pages/OrthographicCamera.html)를 택하면 화면 전체의 투영선이 평행하므로 모든 주름을 같은 각도에서 비교할 수 있다. 실제 복도에서 가까운 종이 부조를 보면 눈과 각 주름을 잇는 방향이 조금씩 다르다. 화면처럼 단번에 바뀌는 결과가 필요하다면 정사영이 좋은 출발점이다. 실제 설치를 구상한다면 나중에 관람 거리와 판의 폭을 바꿔 보면서 전환 구간을 따로 살펴볼 만하다.

## 두 장을 바꿔 끼우는 코드가 나오지 않도록

AI에게 “옆에서 보면 다른 그림을 보여 줘”라고만 하면 버튼으로 텍스처를 교체하는 답도 나올 수 있다. 주름판은 중간 시점에서 두 풍경이 한꺼번에 보여야 한다. 구현을 부탁할 때 그 장면을 검사 조건으로 건네면, 코드에서 어디를 들여다볼지 분명해진다.

```text
Three.js 0.187.0에서 삼각 단면을 가진 주름 40개를 가로로 이어 줘.
왼쪽을 향한 면에는 달밤, 오른쪽을 향한 면에는 해질녘을 칠해.
정면에서 두 그림의 열이 교대로 보이고, 좌우 45도에서는 각각 한 풍경이 모여야 해.
버튼은 정사영 카메라의 시점만 옮겨. 버튼을 눌러도 기하와 색 배열은 다시 만들지 마.
세 시점을 각각 PNG로 저장할 수 있게 해.
```

풍경도 작은 규칙으로 그릴 수 있다. 원 안쪽에 든 칸은 달이나 해의 색으로, 높이가 사인 곡선 아래에 있는 칸은 물결이나 산등성이의 색으로 채운다. 40열과 32행에 맞춰 칠하므로 둥근 해의 가장자리에 작은 계단이 남는다. 이 낮은 해상도를 유지하면 접힌 그림 조각이 모이는 과정이 잘 보인다. AI는 좌표와 색 배열을 만드는 코드를 돕고, 어떤 풍경을 양쪽에 숨길지는 작가가 정한다.

세 파일을 한 폴더에 저장한다. Python 3가 설치된 환경에서 그 폴더를 `python3 -m http.server 8000`으로 열고, 인터넷에 연결된 WebGL 2 브라우저로 `http://localhost:8000`에 접속한다. 첫 파일 `index.html`은 지정 버전의 Three.js를 불러온다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>두 풍경 주름판</title>
<style>
  body { margin: 16px; background: #141c25; color: #f6e7c6; font: 16px sans-serif }
  button { padding: 8px; margin: 0 4px 6px 0 }
  output { display: block; margin: 5px 0 12px }
  canvas { display: block; width: min(100%, 840px); height: auto }
</style>
<button data-angle="-45">왼쪽</button><button data-angle="0">정면</button>
<button data-angle="45">오른쪽</button><button id="save">PNG 저장</button>
<output aria-live="polite"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script>
</html>
```

`panel.mjs`가 접힌 면과 색을 만든다. 각 칸의 사각 면을 삼각형 두 개로 나누고 삼각형의 세 꼭짓점에 같은 색을 준다. 이웃한 면이 공간에서 같은 모서리에 닿아도 서로 다른 색을 가질 수 있도록 꼭짓점 데이터를 따로 적는다. 달과 해의 식에서 가로 거리를 `Math.SQRT2`로 나누는 것은 45도 시점에서 판의 전체 가로 폭이 정면의 약 0.707배로 줄어드는 효과를 보정하기 위해서다. [BufferGeometry 공식 문서](https://threejs.org/docs/pages/BufferGeometry.html) · [꼭짓점 색 속성](https://threejs.org/docs/pages/Material.html)

```javascript
import * as THREE from 'three';

function night(x, y) {
  if (Math.hypot((x + 1.25) / Math.SQRT2, y - 0.65) < 0.42) return '#f7e6aa';
  if (y < -0.98 + 0.15 * Math.sin(1.8 * x)) return '#173d54';
  if (y < -0.62 + 0.18 * Math.sin(1.7 * x + 1)) return '#338889';
  if (y < -0.28 + 0.13 * Math.sin(1.4 * x)) return '#79c9bc';
  return '#193754';
}

function sunset(x, y) {
  if (Math.hypot((x - 1.16) / Math.SQRT2, y - 0.52) < 0.53) return '#ffde85';
  if (y < -0.94 + 0.22 * Math.sin(x + 1.4)) return '#553448';
  if (y < -0.54 + 0.20 * Math.sin(x - 0.6)) return '#a55050';
  if (y < -0.05 + 0.24 * Math.sin(x + 0.5)) return '#cb7257';
  return '#ec985e';
}

export function makePanel() {
  const positions = [];
  const colors = [];
  const pitch = 6 / 40;
  const rowHeight = 3 / 32;

  function facet(x0, z0, x1, z1, y, color) {
    const a = [x0, y, z0], b = [x1, y, z1];
    const c = [x1, y + rowHeight, z1], d = [x0, y + rowHeight, z0];
    const ink = new THREE.Color(color);
    for (const vertex of [a, b, c, a, c, d]) {
      positions.push(...vertex);
      colors.push(ink.r, ink.g, ink.b);
    }
  }

  for (let fold = 0; fold < 40; fold++) {
    const left = -3 + fold * pitch;
    const ridge = left + pitch / 2;
    for (let row = 0; row < 32; row++) {
      const y = -1.5 + row * rowHeight;
      const sampleY = y + rowHeight / 2;
      facet(left, 0, ridge, pitch / 2, y, night(ridge, sampleY));
      facet(ridge, pitch / 2, left + pitch, 0, y, sunset(ridge, sampleY));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true }));
}

export function pointCamera(camera, degrees) {
  const angle = THREE.MathUtils.degToRad(degrees);
  camera.position.set(8 * Math.sin(angle), 0, 8 * Math.cos(angle));
  camera.lookAt(0, 0, 0);
}
```

`app.mjs`의 버튼은 판을 원점에 두고 카메라를 같은 반지름 위에서 옮긴다. 조명의 변화가 잉크색에 섞이지 않도록 조명을 받지 않는 재질을 썼다. [MeshBasicMaterial 공식 문서](https://threejs.org/docs/pages/MeshBasicMaterial.html)

```javascript
import * as THREE from 'three';
import { makePanel, pointCamera } from './panel.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#141c25');
scene.add(makePanel());
const camera = new THREE.OrthographicCamera(-3.4, 3.4, 2.59, -2.59, 0.1, 30);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(840, 640, false);
document.querySelector('#view').appendChild(renderer.domElement);
let current = 0;

function show(angle) {
  current = angle;
  pointCamera(camera, angle);
  renderer.render(scene, camera);
  document.querySelector('output').textContent = '카메라 ' + angle + '°';
}
for (const button of document.querySelectorAll('[data-angle]')) {
  button.onclick = () => show(Number(button.dataset.angle));
}
document.querySelector('#save').onclick = () => {
  const angle = current;
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fold-' + angle + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
};
show(0);
```

## 한쪽 그림을 고르고, 정면으로 돌아온다

![오른쪽 45도에서 본 실행 화면. 주황 하늘 오른쪽에 노란 해가 있고 아래에는 적갈색 산등성이가 겹친다.](images/folded-views-right.png)

예제를 정면, 왼쪽, 오른쪽, 다시 정면 순서로 돌려 840×640 PNG 네 장을 저장했다. 왼쪽 파일에는 달의 밝은 크림색이 남고 해의 노란색은 사라졌다. 오른쪽에서는 그 반대였다. 마지막 정면 파일은 처음 파일과 바이트까지 같았다. 버튼을 눌러 풍경을 바꿔 그린 흔적 없이 관찰 위치만으로 두 장면을 오갈 수 있었다.

자기 그림으로 바꿀 때는 색보다 먼저 **두 그림에서 가장 먼저 읽힐 형태를 어디에 놓을지** 골라 보자. 달과 해를 같은 자리에 두면 관객이 옆으로 움직일 때 한 물체의 시간이 바뀌는 듯하다. 서로 반대쪽에 두면 시선이 판을 가로지른다. 그 차이를 보고 싶을 때는 정면 버튼이 가장 유용하다.
