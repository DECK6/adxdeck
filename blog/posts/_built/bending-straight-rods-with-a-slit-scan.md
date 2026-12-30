---
title: "곧은 막대가 사진 안에서 휘는 이유, Three.js 슬릿 스캔"
description: "Three.js에서 위아래로 움직이는 막대 세 개를 세로 띠로 채집해 한 장의 슬릿 스캔을 만든다. 정방향과 역방향, 8픽셀과 40픽셀 띠를 비교하고 AI가 짠 시간표를 두 칸으로 검산한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Bending Straight Rods with a Slit Scan"
author: 육대근
date created: 2026-12-31
date modified: 2026-12-31
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/time-slit-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 곧은 막대가 사진 안에서 휘는 이유, Three.js 슬릿 스캔

![곧은 색 막대와 시간에 따라 굽은 빛의 흔적을 병치한 슬릿 스캔 설치 개념 이미지](images/time-slit-cover.png)

주황 막대를 통째로 들어 올렸다가 내린다. 어느 순간에 멈춰 찍어도 막대는 곧다. 그런데 왼쪽 끝을 먼저 찍고 한참 뒤에 오른쪽 끝을 찍으면, 두 끝 사이에 언덕 하나가 생긴다. 사진의 가로축에 위치와 시간이 함께 들어갔기 때문이다.

이 방식으로 세 막대의 움직임을 한 장씩 인쇄해 보자. 표지는 GPT Image 2로 만든 설치 구상이고, 본문의 네 그림은 같은 Three.js 예제에서 저장한 PNG다. 이 예제의 시간은 컴퓨터 시계가 아니라 **한 번의 왕복을 1로 놓은 값**이다. 같은 설정으로 다시 인쇄하면 같은 시점을 부를 수 있다.

## 카메라를 멈춘 한 장, 시간을 펼친 한 장

![한 순간에 본 주황·청록·모래색 막대 세 개가 화면 양끝까지 수평으로 뻗어 있다](images/time-slit-still.png)

먼저 ‘한 순간’을 고른다. 막대는 화면 너비보다 길고 위아래로만 움직인다. 세 막대가 가장 높이 닿는 시점을 달리하려고 위상을 한 주기의 4분의 1씩 어긋나게 했다. 시작 위상을 바꿔도 이 모드에서 찍히는 선은 언제나 수평이다. 구부러진 막대를 모델링할 필요가 없다는 것을 이 사진으로 확인할 수 있다.

![정방향 스캔에서 주황색 막대가 왼쪽에서부터 솟아오르고 세 막대가 서로 다른 곡선을 그린다](images/time-slit-forward.png)

이번에는 시작 위상을 0, 순서를 ‘정방향’, 띠 개수를 120으로 둔다. 빈 종이 왼쪽의 8픽셀은 첫 순간의 장면에서 가져온다. 다음 8픽셀은 한 주기의 120분의 1만큼 지난 순간에서 가져온다. 960픽셀을 다 채우면 주황색 선이 한 번 올라갔다 내려온 흔적이 보인다. 막대 표면의 밝은 부분과 어두운 부분까지 함께 옮겨져, 평면의 파형이 아니라 굽힌 관처럼 읽힌다.

![역방향에서 주황색 선이 왼쪽에서 먼저 가라앉고 오른쪽에서 올라온다](images/time-slit-reverse.png)

‘역방향’에서도 종이는 왼쪽부터 채운다. 달라지는 것은 채집할 시간의 순서다. 정방향의 마지막 시점을 맨 왼쪽에, 첫 시점을 맨 오른쪽에 둔다. 이 장면의 막대는 어느 가로 위치에서 보아도 단면이 같아서 정방향과 역방향의 기복이 좌우로 뒤집힌다. 막대 한쪽 끝에만 흰 점을 찍는다면 점은 그쪽에 남는다. 시간을 거슬러 채집하는 조작과 완성한 그림을 좌우 반전하는 조작을 구별할 수 있는 간단한 변형이다.

## AI에게 렌더 코드보다 두 칸의 시간표를 먼저 받는다

“폭 960픽셀을 120개의 같은 띠로 나눠. 0부터 세어서 30번 띠에 넣을 시점과, 역순에서 그 시점이 들어갈 띠 번호를 알려 줘. 마지막 띠에서 첫 순간을 중복하지 마.” 구현 전에 이 두 칸의 답을 받아 두면 인덱스 오류를 찾기 쉽다.

기대하는 답은 **정방향 30번과 역방향 89번이 모두 1/4주기**라는 것이다. 정방향 시점은 `k / 120`, 역방향은 `(119 - k) / 120`이다. 30번 띠는 가로 240~247픽셀, 89번 띠는 712~719픽셀을 차지한다. 흔히 쓰는 `k / 119`를 넣으면 마지막 칸이 한 주기를 돌아 첫 칸과 같은 위상을 두 번 찍는다. 움직임을 한 번씩 고르게 채집하려면 분모와 마지막 칸 번호를 구분해야 한다.

![24개의 굵은 띠로 다시 찍어 막대 윤곽이 계단처럼 드러난 정방향 스캔](images/time-slit-coarse.png)

띠를 24개로 줄이면 시간 간격은 1/24주기, 종이 한 칸은 40픽셀이 된다. 120개일 때와 같은 높이 범위를 오가지만, 막대가 가장 빨리 움직이는 구간에서 단차가 크게 보인다. 디지털 인화를 만드는 목적이라면 그 단차 자체도 재료다. 막대의 곡면을 멀리서 읽히게 할 때는 가는 띠를, 시간이 잘려 붙은 자리를 가까이서 보여 주고 싶을 때는 굵은 띠를 고를 수 있다.

## 장면을 세로로 잘라 종이에 옮긴다

세 파일을 같은 폴더에 저장하고 그곳에서 `python3 -m http.server 8000`을 실행한 뒤 `http://localhost:8000/`을 연다. 인터넷에서 Three.js 0.187.0을 불러오므로 네트워크와 WebGL 2를 지원하는 브라우저가 필요하다. ‘시작 위상’의 25는 한 주기의 25%다. 손잡이를 놓은 뒤 현재 설정의 결과를 PNG로 저장할 수 있다.

**index.html**에는 완성된 이미지를 받는 캔버스 하나를 둔다. Three.js가 사용할 작은 렌더 캔버스는 스크립트가 따로 만든다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>세 막대의 슬릿 스캔</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; color: #f3e8cd; background: #162b36; font: 16px/1.5 system-ui}
  canvas {display: block; width: 100%; height: auto}
  fieldset {display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 10px}
  select, button {font: inherit}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas id="print" width="960" height="540" aria-label="막대 세 개의 시간을 세로 띠로 이어 붙인 그림"></canvas>
<fieldset>
  <legend>채집할 시간</legend>
  <label>순서 <select id="order"><option value="still">한 순간</option><option value="forward">정방향</option><option value="reverse">역방향</option></select></label>
  <label>띠 개수 <select id="count"><option>120</option><option>24</option></select></label>
  <label>시작 위상 <input id="start" type="range" min="0" max="99" value="0"></label>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**는 막대의 높이와 띠별 시간표를 계산한다. 주황 막대의 기준 높이는 1.7이고 위아래로 0.65씩 움직인다. 1/4주기에는 높이 2.35에 닿는다.

```javascript
export const W = 960, H = 540;
export const rods = [
  {base: 1.7, delay: 0, color: 0xf57955},
  {base: 0, delay: 0.25, color: 0x41cec2},
  {base: -1.7, delay: 0.5, color: 0xf2cf85}
];

export function heightAt(rod, time) {
  return rod.base + 0.65 * Math.sin(2 * Math.PI * (time + rod.delay));
}

export function slices(count, mode, start = 0) {
  if (!Number.isInteger(count) || count <= 0 || W % count !== 0) {
    throw new RangeError('띠 개수는 가로 픽셀 수의 양의 약수여야 합니다.');
  }
  if (!['still', 'forward', 'reverse'].includes(mode)) throw new RangeError('잘못된 순서');
  if (mode === 'still') return [{x: 0, width: W, time: start}];
  const width = W / count;
  return Array.from({length: count}, (_, k) => ({
    x: k * width, width,
    time: start + (mode === 'forward' ? k : count - 1 - k) / count
  }));
}
```

**app.mjs**는 전체 카메라 구도 중 필요한 세로 띠만 렌더한다. `setViewOffset`의 앞 두 인자는 완성할 종이의 크기이고, 뒤쪽 네 인자는 이번에 가져올 직사각형이다. 각 띠를 그린 즉시 2D 캔버스의 해당 가로 위치에 복사하므로 앞서 찍은 띠는 다음 렌더에도 남는다.

```javascript
import * as THREE from 'three';
import {W, H, rods, heightAt, slices} from './model.mjs';

const paper = document.querySelector('#print');
const ink = paper.getContext('2d', {alpha: false});
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setPixelRatio(1);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x162b36);
const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 40);
camera.position.z = 12;
const sky = new THREE.HemisphereLight(0xfff9e8, 0x8095a4, 1.5);
const key = new THREE.DirectionalLight(0xfff3de, 2);
key.position.set(0, 4, 5);
scene.add(sky, key);
const shape = new THREE.CylinderGeometry(0.22, 0.22, 18, 48);
const bars = rods.map(rod => {
  const bar = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({color: rod.color}));
  bar.rotation.z = Math.PI / 2;
  scene.add(bar);
  return bar;
});

const order = document.querySelector('#order'), count = document.querySelector('#count');
const start = document.querySelector('#start');
function expose() {
  const plan = slices(Number(count.value), order.value, Number(start.value) / 100);
  renderer.setSize(plan[0].width, H, false);
  for (const s of plan) {
    bars.forEach((bar, i) => { bar.position.y = heightAt(rods[i], s.time); });
    camera.setViewOffset(W, H, s.x, 0, s.width, H);
    renderer.render(scene, camera);
    ink.drawImage(renderer.domElement, s.x, 0);
  }
  camera.clearViewOffset();
}
for (const control of [order, count, start]) control.onchange = expose;
document.querySelector('#save').onclick = () => {
  const link = document.createElement('a');
  link.download = 'slit-' + order.value + '-' + count.value + '-' + start.value + '.png';
  link.href = paper.toDataURL('image/png');
  link.click();
};
expose();
```

저장한 그림에서 정방향 30번 띠와 역방향 89번 띠를 대조했다. 계산상 주황·청록·모래색 막대의 중심 높이는 위에서 129·270·411픽셀이다. 두 띠에서 막대의 윗변과 아랫변 사이를 재니 중심은 각각 128.5·269.5·410.5픽셀이었다. 나란히 놓은 두 인화에서 같은 높이를 찾아 손끝으로 짚으면, 한 순간이 종이 위에서 서로 다른 자리를 차지한다. 원래 막대를 다시 보지 않아도 어느 쪽부터 시간을 읽었는지 드러나는 지점이다.

예제에서 사용한 공식 문서. [Three.js 정사영 카메라](https://threejs.org/docs/pages/OrthographicCamera.html) · [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) · [원기둥 기하](https://threejs.org/docs/pages/CylinderGeometry.html) · [캔버스에 이미지 그리기](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage)
