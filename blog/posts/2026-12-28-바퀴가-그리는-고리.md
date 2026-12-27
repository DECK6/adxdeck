---
title: "바닥을 찍던 점이 고리를 그릴 때, Three.js로 굴리는 바퀴"
description: "반지름이 1인 바퀴에서 펜을 꽂는 위치만 바꿔 세 가지 곡선을 만든다. AI에게 회전 방향을 검산시키고 Three.js에서 점이 멈추거나 뒤로 움직이는 구간을 눈으로 확인한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "When a Rolling Wheel Draws a Loop"
author: 육대근
date created: 2026-12-28
date modified: 2026-12-28
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/rolling-pin-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 바닥을 찍던 점이 고리를 그릴 때, Three.js로 굴리는 바퀴

![청록색 바퀴에 달린 필기구가 구릿빛 곡선을 남기는 드로잉 기계의 개념 이미지](images/rolling-pin-cover.png)

바퀴가 오른쪽으로 굴러가는데, 바퀴에 꽂은 펜은 잠깐 왼쪽으로 간다. 종이 위에는 매듭 같은 작은 고리가 남는다. 펜을 축 쪽으로 조금 당겨 꽂으면 매듭이 풀리고, 둥근 골이 두 봉우리를 잇는다. 이번에 만들 드로잉 기계에는 방향을 바꾸는 모터도, 선을 흔드는 난수도 필요 없다. 펜을 꽂을 구멍 세 개면 된다.

위 표지는 GPT Image 2로 만든 개념 이미지다. 아래 세 장은 같은 Three.js 예제에서 저장했다. 청록색 원은 굴림을 정하는 바퀴, 가는 수평선은 기준선, 밝은 점은 펜 끝이다. 주황색 선에는 두 바퀴분의 궤적을 미리 그려 놓았다. 각도 손잡이를 천천히 밀면 바퀴와 펜이 그 선을 어떻게 지나는지 따라갈 수 있다.

## 펜이 바퀴 안, 테두리, 바깥에 있을 때

![안쪽 핀의 궤적. 주황색 두 봉우리 사이의 둥근 골이 수평선 위에 떠 있다](images/rolling-pin-inner.png)

바퀴의 반지름을 1로 두고 축에서 펜까지 거리를 0.65로 잡아 보자. 펜이 축 바로 아래로 내려와도 기준선 위로 0.35가 남는다. 이때 각도를 360도에서 조금 더 밀면 펜도 곧바로 오른쪽으로 움직인다. 같은 모양을 긴 띠로 배치하면 선이 어느 지점에서도 되접히지 않는다.

![테두리 핀의 궤적. 바닥에 닿는 점에서 두 아치가 뾰족하게 이어진다](images/rolling-pin-rim.png)

거리를 1로 올리면 펜이 바퀴의 테두리에 놓인다. 한 바퀴를 마치는 순간 펜이 바닥을 찍고, 그 자리에서 새 아치가 솟는다. 이 뾰족점이 있는 곡선이 **사이클로이드**다. 각도가 일정한 속도로 변한다면 이 순간 펜 끝의 수평·수직 속도가 함께 0이 된다. 바퀴의 축은 그동안 계속 전진한다.

![바깥 핀의 궤적. 수평선 아래에 밝은 점이 있고 위쪽에서 선이 교차해 고리가 생긴다](images/rolling-pin-outer.png)

거리를 1.35로 늘리면 펜 끝은 기준선 아래로 0.35 내려간다. 여기서 수평선은 종이 위에 그은 눈금이다. 실제 장치로 옮길 때는 굴림 레일을 종이 앞에 띄우고 펜을 바퀴의 옆면에 달아야 레일이 펜을 막지 않는다. 화면 중앙에서 손잡이를 350도에서 370도로 옮겨 보자. 축은 오른쪽으로 가지만 밝은 점은 왼쪽으로 돌아 나온다. 궤적이 자신을 가로지르는 이유가 여기에 있다.

## AI에는 바닥에 닿는 순간을 물어본다

미끄럼 없이 오른쪽으로 구르는 바퀴에서 회전각을 라디안 `t`로 쓰면 축이 이동한 거리는 반지름과 회전각의 곱이다. 반지름이 1이므로 축은 `(t, 1)`에 있다. 축에서 아래로 거리 `d`만큼 떨어진 펜이 시계 방향으로 돌아가므로 펜 끝은 `x = t - d·sin(t)`, `y = 1 - d·cos(t)`에 놓인다. 한 바퀴 뒤에는 처음 높이로 돌아오고, 같은 모양이 오른쪽으로 2π만큼 옮겨진다.

AI에게 좌표 함수를 맡길 때는 “바퀴가 구르는 코드를 짜 줘”보다 다음 주문이 낫다. **“반지름은 1, 펜의 시작점은 축 바로 아래, 바퀴는 오른쪽으로 구른다. 수평 좌표에서 회전 항의 부호를 정하고, 한 바퀴 직후 펜이 어느 쪽으로 움직이는지 거리 0.65, 1, 1.35에서 각각 설명해 줘.”** 답을 받으면 기울기 하나를 확인한다. 수평 좌표를 각도로 미분한 값은 `1 - d·cos(t)`다. 정확히 한 바퀴일 때 세 값은 차례로 0.35, 0, −0.35다. 가운데 설정에서는 그 순간에만 멈추고, 마지막 설정에서는 실제로 후진한다. AI가 제안한 부호를 이 한 장면으로 걸러낼 수 있다.

## 같은 화면에서 세 장을 뽑는다

아래 세 파일을 같은 폴더에 저장하고 그 폴더에서 `python3 -m http.server 8000`을 실행한다. 브라우저에서 `http://localhost:8000/`을 열면 된다. 예제는 CDN에서 Three.js 0.187.0을 가져오므로 인터넷 연결과 WebGL 2를 지원하는 브라우저가 필요하다. 정사영 카메라를 정면에 고정해, 펜과 테두리를 조금 앞뒤로 띄워 그려도 화면상의 길이 비율은 같다.

**index.html**에는 펜 거리 선택 상자와 각도 손잡이가 있다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>바퀴의 필기구</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; background: #172e35; color: #fff4dd; font: 16px/1.5 system-ui}
  canvas {display: block; width: 100%; height: auto}
  fieldset {display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin: 12px}
  input, select, button {font: inherit; max-width: 100%}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="굴러가는 바퀴와 바퀴에 붙인 점이 그린 두 바퀴분의 궤적"></canvas>
<fieldset>
  <legend>바퀴 반지름은 1</legend>
  <label>핀 거리 <select id="distance"><option>0.65</option><option selected>1</option><option>1.35</option></select></label>
  <label>회전 각도 <input id="angle" type="range" min="0" max="720" value="360"></label>
  <output id="readout"></output><button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**에서는 두 바퀴를 720구간으로 나눈다. 주황색 선은 계산된 점 721개를 잇는 꺾은선이다. 뾰족점이 있는 한 바퀴 지점도 표본에 포함된다.

```javascript
export const turn = 2 * Math.PI;

export function pin(t, d) {
  return {x: t - d * Math.sin(t), y: 1 - d * Math.cos(t)};
}

export function trace(d, steps = 720) {
  return Array.from({length: steps + 1}, (_, i) => pin(2 * turn * i / steps, d));
}
```

**app.mjs**는 펜 거리가 달라질 때만 전체 궤적을 다시 만든다. 각도만 바꾸면 이미 그려진 선 위에서 현재 바퀴와 펜의 위치를 확인할 수 있다.

```javascript
import * as THREE from 'three';
import {pin, trace, turn} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x172e35);
const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 20);
camera.position.set(turn, 1.05, 8);

function line(points, color, z) {
  const vertices = points.map(({x, y}) => new THREE.Vector3(x, y, z));
  const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
  const object = new THREE.Line(geometry, new THREE.LineBasicMaterial({color}));
  scene.add(object);
  return object;
}

line([{x: -2, y: 0}, {x: 15, y: 0}], 0x749792, 0);
const rim = line(Array.from({length: 181}, (_, i) => ({
  x: Math.cos(turn * i / 180), y: Math.sin(turn * i / 180)
})), 0x79ccc2, 0.1);
const point = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32),
  new THREE.MeshBasicMaterial({color: 0xfff1c3}));
scene.add(point);

const distance = document.querySelector('#distance');
const angle = document.querySelector('#angle');
let ink, spoke;
function removeLine(object) {
  if (!object) return;
  scene.remove(object);
  object.geometry.dispose();
  object.material.dispose();
}
function draw() {
  const d = Number(distance.value), t = Number(angle.value) * Math.PI / 180;
  const p = pin(t, d);
  rim.position.set(t, 1, 0);
  point.position.set(p.x, p.y, 0.4);
  removeLine(spoke);
  spoke = line([{x: t, y: 1}, p], 0x79ccc2, 0.2);
  document.querySelector('#readout').value = angle.value + '°';
  renderer.render(scene, camera);
}
function changePen() {
  removeLine(ink);
  ink = line(trace(Number(distance.value)), 0xff975f, 0.3);
  draw();
}
distance.onchange = changePen;
angle.oninput = draw;
document.querySelector('#save').onclick = () => {
  draw();
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'wheel-' + distance.value + '-' + angle.value + '.png';
  a.click();
};
changePen();
```

세 장을 비교할 때는 회전 각도를 360도에 맞춘다. 같은 배율로 저장한 960×540 PNG에서 펜 중심은 가로 480픽셀에 머물렀고, 세로 좌표만 위에서부터 312, 333, 354픽셀로 달라졌다. 가운데 그림을 기준으로 21픽셀씩 오르내린 셈이다. 인쇄 전에는 고리의 가장 좁은 틈부터 살펴보자. 안쪽 핀의 선은 길게 이어 붙여도 흐름이 끊기지 않고, 테두리의 선에는 일정한 간격으로 쉼표 같은 꼭짓점이 찍힌다. 바깥 핀의 작은 고리를 남기고 싶다면 종이의 크기와 선 굵기도 그 틈에 맞춰 고르는 편이 좋다.

예제에 사용한 카메라와 선의 공식 문서. [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html) · [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) · [Line](https://threejs.org/docs/pages/Line.html) · [LineBasicMaterial](https://threejs.org/docs/pages/LineBasicMaterial.html)
