---
title: "세 배 무거운 구는 어디에 매달까, Three.js 모빌의 균형점"
description: "Three.js에서 주황색과 청록색 구를 양끝에 매달고 질량을 바꾼다. 막대가 수평을 이루는 받침점, 구의 부피와 실 길이를 나누어 설계하고 AI의 계산을 정면 인화에서 확인한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Finding the Hanging Point of a Threejs Mobile"
author: 육대근
date created: 2027-01-01
date modified: 2027-01-01
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/balance-mobile-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 세 배 무거운 구는 어디에 매달까, Three.js 모빌의 균형점

![짙은 청록색 벽 앞에서 주황색 구 쪽으로 매다는 점이 치우친 모빌의 개념 표지](images/balance-mobile-cover.png)

주황색 구를 키우고도 가로대를 수평으로 걸고 싶다. 구를 떼어 안쪽으로 옮기는 대신, 이번에는 **천장에서 내려온 실을 가로대의 어디에 묶을지** 정해 보자. 짧은 팔에는 큰 덩어리가, 긴 팔에는 작은 덩어리가 매달린다. 양쪽의 여백까지 달라져 같은 가로대로 전혀 다른 구도를 만들 수 있다.

표지는 생성형 AI로 만든 설치 개념 이미지다. 아래 네 장은 Three.js에서 같은 가로대와 두 구의 조건을 바꿔 직접 저장한 PNG다. AI에는 먼저 세 경우의 균형점을 계산하게 하고, 화면의 형태는 그 답을 검산한 규칙으로 그린다.

## 빈 막대의 가운데에서 출발한다

가로대의 길이는 8이다. 왼쪽 끝 좌표를 −4, 오른쪽 끝을 +4로 두고 두 끝에서 실을 수직으로 내린다. 주황색 구는 청록색 구보다 조금 낮게 달았다. 왼쪽이 처진 것처럼 보여도 **같은 질량이면 천장 실은 한가운데**에 온다. 정지 상태에서 중력이 만드는 회전 효과는 매다는 점에서 각 구의 무게가 작용하는 수직선까지의 가로 거리로 정해진다. 아래로 늘어뜨린 실의 길이는 그 거리를 바꾸지 않는다.

![같은 질량의 두 구는 높이가 달라도 가로대 중앙의 노란 점에서 균형을 이룬다](images/balance-mobile-equal.png)

이 작품에서는 가로대·실·노란 표식의 질량을 0으로 두고 구 두 개만 계산한다. 막대가 기울어졌다가 잦아드는 시간도 생략한다. 각 사진은 해당 조합에서 수평으로 걸 수 있는 정지 자세다.

## 3 대 1을 먼저 종이에 걸어 본다

AI에 이렇게 부탁해 보자. “길이 8인 가로대 양끝의 x좌표는 −4와 +4다. 왼쪽과 오른쪽 질량이 1:1, 3:1, 1:3일 때 매다는 점의 x좌표를 표로 써 줘. 각 줄에서 양쪽 질량에 각자의 팔 길이를 곱한 값도 보여 줘. 막대와 실의 무게는 0으로 둬.”

| 왼쪽:오른쪽 질량 | 매다는 점 x | 왼쪽 팔 · 오른쪽 팔 | 양쪽에서 확인할 곱 |
| --- | ---: | --- | --- |
| 1:1 | 0 | 4 · 4 | 1×4 = 1×4 |
| 3:1 | −2 | 2 · 6 | 3×2 = 1×6 |
| 1:3 | +2 | 6 · 2 | 1×6 = 3×2 |

한 줄만 손으로 계산해도 매다는 점이 어느 쪽인지 알 수 있다. 주황색이 세 배 무거운데 AI가 +2를 제안하면, 주황색 쪽의 팔이 6으로 길어진다. 두 곱은 18과 2로 벌어진다. 무거운 쪽에 더 짧은 팔을 주는 −2를 써야 양쪽이 6으로 맞는다. 일반식은 두 끝의 위치에 각 질량을 곱해 더한 뒤 전체 질량으로 나눈 값이다. 양끝이 −4와 +4이므로 `4 * (right - left) / (left + right)`로 줄어든다.

![주황 구의 질량을 세 배로 올리자 천장 실이 왼쪽 끝과 중앙 사이로 이동한 정면 인화](images/balance-mobile-left.png)

색뿐 아니라 크기에서도 무게를 읽게 하려면 두 구의 밀도를 같게 둔다. 구의 부피는 반지름의 세제곱에 비례한다. 그래서 질량이 세 배일 때 반지름에는 3의 세제곱근, 약 1.44만 곱한다. 실을 옆으로 옮기는 거리와 구를 키우는 비율을 따로 계산한 이유다. 청록색이 무거운 장면에서는 같은 두 계산이 오른쪽에 적용된다.

![청록 구가 커지고 노란 매듭이 오른쪽으로 옮겨간 모빌](images/balance-mobile-right.png)

## 정면으로 재고 사선으로 걸어 본다

세 파일을 같은 폴더에 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행하고 브라우저로 `http://localhost:8000/`을 연다. 예제는 인터넷에서 Three.js 0.187.0을 불러오며 WebGL 2가 필요하다. 질량과 시점을 바꾼 뒤 ‘PNG 저장’을 누르면 현재 구도가 960×540픽셀로 저장된다.

**index.html**은 두 선택 상자와 결과 좌표, 인화 버튼을 둔다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>두 구의 균형점</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; background: #132a30; color: #efe6cf; font: 16px/1.5 system-ui}
  canvas {display: block; width: 100%; height: auto}
  fieldset {display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 8px}
  button, select {font: inherit}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas id="print" aria-label="한 가로대 양끝에 두 구를 매단 모빌"></canvas>
<fieldset><legend>모빌 인화</legend>
  <label>왼쪽과 오른쪽 질량 <select id="pair"><option>1:1</option><option>3:1</option><option>1:3</option></select></label>
  <label>시점 <select id="view"><option value="front">정면</option><option value="side">사선</option></select></label>
  <output id="reading"></output><button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**는 매다는 점과 구의 반지름을 계산한다. 가로대 너비와 기본 반지름은 여기서 바꿀 수 있다.

```javascript
export const span = 8;

function positiveMass(mass) {
  if (!Number.isFinite(mass) || mass <= 0) throw new RangeError('양의 유한한 질량을 입력하세요.');
  return mass;
}

export function suspension(left, right) {
  positiveMass(left);
  positiveMass(right);
  return (right - left) / (left + right) * (span / 2);
}

export function radiusFor(mass) {
  return 0.54 * Math.cbrt(positiveMass(mass));
}
```

**app.mjs**에서는 조명과 색을 유지하고 가로대 위의 노란 표식, 위쪽 실, 구의 반지름만 질량에 맞춰 바꾼다. 정사영 카메라는 정면 사진의 길이를 재기에도 편하다.

```javascript
import * as THREE from 'three';
import {span, suspension, radiusFor} from './model.mjs';

const canvas = document.querySelector('#print');
const pair = document.querySelector('#pair');
const view = document.querySelector('#view');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x132a30);
const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 60);
scene.add(new THREE.HemisphereLight(0xfff4d6, 0x719ba5, 1.5));
const lamp = new THREE.DirectionalLight(0xffedcd, 2);
lamp.position.set(-3, 5, 7);
scene.add(lamp);

function mesh(geometry, color, x, y, z = 0) {
  const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({color, roughness: 0.68}));
  object.position.set(x, y, z);
  scene.add(object);
  return object;
}
function wire(x, top, bottom) {
  return mesh(new THREE.CylinderGeometry(0.023, 0.023, top-bottom, 12),
    0xe3d3ad, x, (top+bottom)/2);
}
const beam = mesh(new THREE.CylinderGeometry(0.065, 0.065, span, 24), 0xe1c79d, 0, 1);
beam.rotation.z = Math.PI/2;
const thread = wire(0, 4.5, 1);
const unitBall = new THREE.SphereGeometry(1, 48, 32);
const marker = new THREE.Mesh(unitBall, new THREE.MeshBasicMaterial({color: 0xffdb53}));
marker.position.set(0, 1, 0.12);
marker.scale.setScalar(0.13);
scene.add(marker);
const ends = [-span/2, span/2];
const levels = [-1.5, -0.85];
const balls = ends.map((x, i) => {
  wire(x, 1, levels[i]);
  return mesh(unitBall, [0xf16932, 0x26adab][i], x, levels[i]);
});

function draw() {
  const masses = pair.value.split(':').map(Number);
  const pivot = suspension(...masses);
  thread.position.x = marker.position.x = pivot;
  balls.forEach((ball, i) => ball.scale.setScalar(radiusFor(masses[i])));
  if (view.value === 'front') camera.position.set(0, 0, 16);
  else camera.position.set(8, 4, 16);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
  document.querySelector('#reading').value = '매다는 점 x = ' + pivot.toFixed(1);
}
pair.onchange = view.onchange = draw;
document.querySelector('#save').onclick = () => {
  draw();
  const link = document.createElement('a');
  link.download = 'mobile-' + pair.value.replace(':', '-') + '-' + view.value + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
};
draw();
```

정면의 카메라 폭은 16이므로 960픽셀에서는 길이 1이 60픽셀이다. 매다는 점을 0에서 −2로 옮기면 화면에서도 왼쪽으로 120픽셀 옮겨야 한다. 세 정면 PNG에서 노란 표식의 좌우 끝 픽셀 번호를 평균냈더니 **479.5 → 359.5 → 599.5**였다. 첫 위치를 기준으로 정확히 왼쪽 120픽셀, 오른쪽 120픽셀이다. 렌더 결과가 이상할 때는 먼저 이 노란 점을 재 보자. 점은 맞고 구만 지나치게 커 보이면 반지름 계산을, 점이 반대편에 있으면 좌우 질량의 순서를 확인할 수 있다.

![왼쪽이 무거운 모빌을 위쪽 사선에서 바라보자 수평이던 가로대가 화면에서 비스듬히 보인다](images/balance-mobile-oblique.png)

마지막 사진은 3:1을 그대로 두고 카메라만 오른쪽 위로 옮겼다. 가로대가 화면에서 비스듬히 보여도 노란 점은 여전히 왼쪽 끝에서 길이 2인 자리에 있다. 전시용 인화를 고른다면 정면은 두 팔의 비를 읽히게 하고, 사선은 두 구의 앞뒤 거리를 드러낸다. 다음 변형에서는 `levels`의 한 값만 낮춰 보자. 무게중심을 구하는 가로 좌표는 그대로 두고 두 색 사이의 빈 공간을 조형 재료로 쓸 수 있다.

사용한 Three.js 문서. [정사영 카메라](https://threejs.org/docs/pages/OrthographicCamera.html) · [원기둥](https://threejs.org/docs/pages/CylinderGeometry.html) · [구](https://threejs.org/docs/pages/SphereGeometry.html) · [표준 재질](https://threejs.org/docs/pages/MeshStandardMaterial.html) · [WebGL 렌더러](https://threejs.org/docs/pages/WebGLRenderer.html)
