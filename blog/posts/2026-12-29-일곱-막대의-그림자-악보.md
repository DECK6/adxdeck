---
title: "해를 낮추면 일곱 줄이 길어진다, Three.js로 그리는 그림자 악보"
description: "높이가 다른 일곱 막대를 세우고 빛의 고도만 바꿔 그림자 드로잉을 만든다. AI가 제안한 끝점 좌표를 45도에서 검산하고, Three.js 정사영 화면에서 세 장의 판화를 뽑는다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Drawing Seven Shadows with One Light Angle"
author: 육대근
date created: 2026-12-29
date modified: 2026-12-29
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/shadow-comb-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 해를 낮추면 일곱 줄이 길어진다, Three.js로 그리는 그림자 악보

![낮게 비친 빛 아래 구릿빛 막대와 푸른 그림자가 나란히 놓인 전시 개념 이미지](images/shadow-comb-cover.png)

짧게, 길게, 짧게, 길게. 종이 위에 찍힌 일곱 개의 주황색 점에서 남색 획이 같은 방향으로 뻗는다. 점은 한자리인데 손잡이를 왼쪽으로 밀면 획의 끝이 일제히 미끄러진다. 낮은 해를 본뜬 이 작은 기계에서 일정하게 유지되는 것은 길이가 아니라 **짧은 획과 긴 획의 비율**이다.

오늘 만들 그림은 높은 막대 세 개와 낮은 막대 네 개로 구성한 그림자 악보다. 여기서 악보는 눈으로 읽는 길이의 배열이다. 표지는 GPT Image 2로 만든 설치 개념 이미지이고, 고도별 세 그림은 같은 Three.js 장면을 위에서 보고 저장한 PNG다. 비스듬한 시점으로 돌리면 종이에 찍힌 점의 정체가 드러난다.

## 한낮과 늦은 오후를 손잡이 하나에 담기

![고도 60도. 일곱 주황색 밑점 가까이에 짧은 남색 획과 붉은 끝점이 있다](images/shadow-comb-high.png)

높이 1과 2인 막대를 한 줄에 번갈아 세운다. 위에서 보면 높이 차이가 보이지 않는다. 대신 짧은 막대에서 뻗은 획 하나와 그 옆의 긴 획 하나를 짝지어 보자. 고도 60도에서는 두 획 모두 밑점 가까이에 모인다. 작은 종이로 인쇄한다면 이 상태의 붉은 끝점은 획보다 먼저 눈에 들어온다.

![고도 45도. 남색 획의 길이가 각각 해당 막대 높이와 같아진다](images/shadow-comb-mid.png)

고도를 45도로 맞추면 막대와 바닥의 그림자가 직각이등변삼각형의 두 변이 된다. 높이가 1이면 그림자 길이도 1, 높이가 2이면 길이도 2다. 이 한 장을 기준판으로 삼으면 기울기를 수직에서 재는 실수와 바닥에서 재는 실수를 다음 장에서 찾아낼 수 있다.

![고도 30도. 같은 일곱 밑점에서 뻗은 대각선이 길어지고 붉은 점들이 멀어진다](images/shadow-comb-low.png)

고도를 30도로 낮추면 긴 막대의 획은 약 3.46까지 뻗는다. 60도일 때는 약 1.15였다. 빛의 고도를 절반으로 줄였는데 종이 위의 선은 세 배가 됐다. 이 차이가 인쇄물 세 장을 나란히 놓았을 때의 박자를 만든다. 시각과 장소가 정해진 해시계가 필요한 것은 아니다. 이 실험에서는 방향을 고정하고 고도만 손으로 고른다.

## AI가 제안한 좌표를 작은 삼각형으로 검산하기

![같은 장면을 비스듬히 본 화면. 주황색 원기둥 일곱 개가 번갈아 높아지고 낮아진다](images/shadow-comb-perspective.png)

바닥은 Three.js의 xz 평면이고 높이는 y다. 막대 밑점에서 그림자 끝을 향하는 수평 방향을 `(0.6, 0.8)`로 정한다. 두 성분을 제곱해서 더하면 1이다. 막대 높이를 `h`, 빛이 수평면과 이루는 각을 `a`라고 하면 그림자 길이 `L = h / tan(a)`다. 밑점이 `(x, z)`일 때 끝점은 `(x + 0.6L, z + 0.8L)`에 놓인다. 따라서 붉은 점은 오른쪽으로 세 칸 갈 때 화면 아래로 네 칸 이동하는 방향에 머문다.

AI에 건넬 주문은 이렇게 좁힐 수 있다. **“빛의 고도를 바닥에서 잰다. 막대 높이는 2이고 그림자는 x와 z가 모두 커지는 쪽으로 뻗는다. 고도 30도와 60도에서 수평 길이를 손으로 계산한 다음, 도 단위를 받는 JavaScript 함수 하나로 작성해 줘.”** 45도 하나만 시험하면 탄젠트로 곱한 코드도 통과한다. 30도에서 60도보다 긴지까지 확인하면 나눗셈과 곱셈을 가려낼 수 있다. 각을 라디안으로 바꾸는 일도 함수 한곳에 모아 둔다.

그림에서 남색 띠는 막대 중심축의 투영을 일정한 폭으로 칠한 흔적이다. 물리적인 원기둥 그림자에는 바닥의 재질, 광원의 크기, 막대의 굵기도 작용한다. 이 작업에서는 그런 변수를 덜어 내고 두 끝점 사이의 거리만 잉크로 옮긴다. 그래서 막대의 표면은 같은 주황색을 유지하고, 고도에 따라 달라지는 것은 남색 띠의 길이와 빨간 점의 위치다.

## 같은 원판에서 세 장 찍기

빈 폴더에 아래 세 파일을 같은 이름으로 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000/`을 연다. 예제는 인터넷으로 Three.js 0.187.0을 불러온다. WebGL 2를 지원하는 브라우저에서 먼저 ‘비스듬히’를 골라 높이가 번갈아 바뀌는지 보고, ‘위에서’로 돌아와 고도별 그림을 저장해 보자.

**index.html**에는 고도와 시점을 고르는 손잡이, 현재 화면을 저장하는 버튼이 있다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>일곱 막대의 그림자 악보</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; background: #f2dfb7; color: #342f46; font: 16px/1.5 system-ui}
  canvas {display: block; width: 100%; height: auto}
  fieldset {margin: 10px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center}
  select, button, input {font: inherit; max-width: 100%}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="높이가 교대로 바뀌는 일곱 막대와 남색 그림자 띠"></canvas>
<fieldset>
  <legend>그림자 악보</legend>
  <label>빛의 고도 <input id="sun" type="range" min="25" max="75" value="45"></label>
  <output id="label"></output>
  <label>시점 <select id="view"><option value="top">위에서</option><option value="side">비스듬히</option></select></label>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**는 일곱 밑점과 투영 규칙이다. 막대 배열을 바꾸고 싶다면 이 파일의 높이부터 고치면 된다.

```javascript
export const poles = Array.from({length: 7}, (_, i) => ({
  x: (i - 3) * 1.15, z: -1.25, height: i % 2 ? 2 : 1
}));

export function projectTip(pole, degrees) {
  if (!Number.isFinite(degrees) || degrees <= 0 || degrees >= 90) {
    throw new RangeError('고도는 0도와 90도 사이여야 합니다.');
  }
  const length = pole.height / Math.tan(degrees * Math.PI / 180);
  return {length, x: pole.x + 0.6 * length, z: pole.z + 0.8 * length};
}
```

**app.mjs**에서는 막대 하나에 남색 띠 하나와 붉은 끝점 하나를 대응시킨다. 각도가 바뀔 때 같은 띠를 늘이고 중심을 옮긴다. 띠의 한쪽 끝을 막대 밑점에 붙들어 두려면 중심을 두 끝점의 중간에 놓아야 한다.

```javascript
import * as THREE from 'three';
import {poles, projectTip} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2dfb7);
const camera = new THREE.OrthographicCamera(-6, 6, 3.375, -3.375, 0.1, 50);

function paint(color) {
  return new THREE.MeshBasicMaterial({color});
}
function mesh(geometry, material) {
  const object = new THREE.Mesh(geometry, material);
  scene.add(object);
  return object;
}
const ink = paint(0x344477), dot = paint(0xd14a2f);
const stripGeometry = new THREE.BoxGeometry(0.12, 0.008, 1);
const tipGeometry = new THREE.CylinderGeometry(0.095, 0.095, 0.012, 24);
const poleGeometry = new THREE.CylinderGeometry(0.105, 0.105, 1, 24);
const polePaint = [paint(0xaa572f), paint(0xf69a39), paint(0xaa572f)];
const ruleGeometry = new THREE.BoxGeometry(11.2, 0.001, 0.012);
const rulePaint = paint(0xdec79e);
for (let row = -3; row <= 3; row++) {
  mesh(ruleGeometry, rulePaint).position.set(0, -0.01, row);
}
const marks = poles.map(p => {
  const pole = mesh(poleGeometry, polePaint);
  pole.scale.y = p.height;
  pole.position.set(p.x, p.height / 2, p.z);
  const strip = mesh(stripGeometry, ink);
  strip.rotation.y = Math.atan2(0.6, 0.8);
  return {strip, tip: mesh(tipGeometry, dot)};
});

const sun = document.querySelector('#sun');
const view = document.querySelector('#view');
function draw() {
  const a = Number(sun.value);
  document.querySelector('#label').value = a + '°';
  poles.forEach((p, i) => {
    const q = projectTip(p, a), {strip, tip} = marks[i];
    strip.scale.z = q.length;
    strip.position.set((p.x + q.x) / 2, 0.006, (p.z + q.z) / 2);
    tip.position.set(q.x, 0.018, q.z);
  });
  const top = view.value === 'top';
  camera.position.set(...(top ? [0, 12, 0] : [5, 6, 9]));
  camera.up.set(...(top ? [0, 0, -1] : [0, 1, 0]));
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
sun.oninput = view.onchange = draw;
document.querySelector('#save').onclick = () => {
  draw();
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'shadow-' + sun.value + '-' + view.value + '.png';
  a.click();
};
draw();
```

같은 크기의 960×540 PNG에서 가운데 긴 막대의 붉은 점을 읽었다. 고도 60도·45도·30도 순서로 끝점은 (535, 244), (576, 298), (646, 392)에 놓였다. 바닥 1단위가 80픽셀이므로 45도에서 길이 2인 획은 화면에서 160픽셀이다. 중심 사이의 거리를 재야 하며, 띠와 끝점의 바깥 윤곽까지 재면 잉크 두께가 끼어든다.

세 장을 나란히 놓고 가장 짧은 획부터 보자. 촘촘한 첫 장에서는 막대가 찍어 놓은 점들이 줄을 이끈다. 해를 낮춘 마지막 장에서는 점 사이의 빈 종이로 긴 대각선이 들어온다. 높이 배열을 바꾸기 전에 어느 장에서 그 전환이 가장 또렷한지 한 장을 골라보면 좋다.

예제에서 사용한 Three.js 공식 문서. [정사영 카메라](https://threejs.org/docs/pages/OrthographicCamera.html) · [원기둥](https://threejs.org/docs/pages/CylinderGeometry.html) · [기본 재질](https://threejs.org/docs/pages/MeshBasicMaterial.html) · [카메라 방향 지정](https://threejs.org/docs/pages/Object3D.html)
