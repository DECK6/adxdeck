---
title: "열다섯 추가 다시 한 줄이 되는 순간, Three.js 진자 파동"
description: "같은 길이의 추 열다섯 개에 서로 다른 진동 횟수를 준다. Three.js에서 15초에 생기는 네 칸 무늬, 30초에 갈라지는 두 줄, 60초의 귀환을 만들고 비교한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "When Fifteen Pendulums Fall Back in Line"
author: 육대근
date created: 2026-12-22
date modified: 2026-12-22
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/pendulum-phase-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 열다섯 추가 다시 한 줄이 되는 순간, Three.js 진자 파동

![어두운 청록색 공간에서 금빛 추의 높낮이가 파도를 그리는 키네틱 조각 개념도](images/pendulum-phase-cover.png)

한 줄에 매단 열다섯 개의 추가 같은 쪽에서 출발한다. 잠깐 눈을 돌렸다가 보면 줄이 흐트러져 있다. 조금 더 기다리면 이번에는 두 줄이 보인다. 추끼리 신호를 주고받지 않아도 관객이 이 장면을 만날 수 있을까?

한 추에서 다음 추로 넘어갈 때 **1분 동안 왕복하는 횟수만 하나씩** 늘려 보자. 첫 추는 12번, 둘째는 13번, 마지막은 26번 왕복한다. 아래 작품에서 줄 길이와 구슬 크기는 모두 같다. 중력과 줄 길이에서 주기를 구하는 물리 실험과 달리, 여기서는 작가가 정한 각도를 화면의 시계에 맞춰 각 막대에 직접 준다. 같은 모습이 다시 찾아오는 시간을 설계하기 좋다.

표지는 GPT Image 2로 만든 개념 이미지다. 아래의 세 장은 같은 Three.js 예제를 실행하고 시간만 바꿔 저장한 화면이다.

## 정지 화면 세 장으로 리듬 읽기

![열다섯 개의 구리색 추가 같은 쪽으로 기울어 한 줄을 이룬 출발 장면](images/pendulum-phase-aligned.png)

**0초.** 모든 추가 수직에서 30도 기울어 있다. 위의 가로대와 아래의 구슬 줄이 평행하다. 시작할 때는 추마다 속도가 다르다는 단서가 거의 없다. 관객에게 시간 슬라이더를 맡기면 이 정돈된 화면이 비교의 기준이 된다.

![15초에 수직 막대 두 개를 사이사이에 둔 네 칸짜리 배열이 되풀이되는 장면](images/pendulum-phase-quarter.png)

**15초.** 첫 추는 세 번 왕복해 출발 자세로 돌아왔다. 둘째는 세 번과 4분의 1번을 돌아 수직을 지난다. 셋째는 반대편 끝에, 넷째는 다시 수직에 있다. 네 칸의 각도는 차례로 +30도, 0도, −30도, 0도다. 둘째와 넷째의 막대는 나란하지만 그다음 순간에는 반대 방향으로 간다. 한 장의 그림만으로는 보이지 않는 차이다. **재생**을 누르거나 슬라이더를 한 칸 더 밀어 보자.

![30초에 여덟 개와 일곱 개의 추가 서로 반대편으로 기울어 두 줄을 이룬 장면](images/pendulum-phase-split.png)

**30초.** 줄이 두 갈래로 갈라지는 순간을 보자. 왕복 횟수가 짝수인 추 여덟 개는 출발한 쪽 끝에, 홀수인 추 일곱 개는 반대쪽 끝에 있다. **60초**로 옮기면 열다섯 개가 모두 정수 번 왕복해 다시 첫 줄이 된다. 예제에서 저장한 0초와 60초 PNG의 픽셀은 같았다.

## 회전축은 막대의 머리에 둔다

먼저 열다섯 개의 회전축을 가로대에 꽂는다. 축마다 Three.js의 `Group`을 하나씩 놓고 그 자식으로 막대와 구슬을 넣는다. 막대의 중심은 그룹 원점에서 길이의 절반만큼 아래, 구슬 중심은 길이 전체만큼 아래에 둔다. 그룹의 X축 각도 하나를 바꾸면 둘이 함께 앞뒤로 흔들린다. 가로대는 그룹 밖에 두어 고정한다. 만약 막대 중심을 그룹 원점에 그대로 두면 막대의 위끝까지 들려 올라간다.

각도는 `진폭 × cos(2π × 왕복 횟수 × 경과 시간 / 60)`이다. 각 추는 자기 자리에서 이 식 하나를 따른다. 옆 추와의 위상 차이는 시간이 지나면서 쌓인다. **모두 같게**를 고르면 첫 추의 움직임은 그대로인데 나머지 추도 같은 박자를 타면서 물결이 사라진다. 같은 카메라와 조명을 그대로 둔 채 파동을 만드는 조건 하나만 바꿔 볼 수 있다.

AI에게 코드를 맡길 때도 기대하는 두 장면을 먼저 정해 주면 좋다.

> 막대와 구슬이 함께 회전하도록 그룹 원점을 가로대에 두어 줘. 시간은 초로 받고 첫 추부터 1분에 12회, 13회 순서로 왕복하게 해. 구현 뒤에는 30초일 때 어느 추가 어느 쪽 끝에 있는지 홀짝으로 예측하고, 코드가 내놓는 각도와 대조해 줘.

만약 AI가 프레임마다 일정한 양을 더하는 코드를 주면 같은 30초에서도 디스플레이 주사율에 따라 장면이 달라질 수 있다. 아래 예제는 경과 시간에서 각도를 바로 구한다. 15초 장면을 찾으려고 처음 15초를 재생할 필요도 없다. AI는 구현과 점검을 돕고, 화면의 리듬은 열다섯 개의 정수에서 매번 만들어진다.

## 실행하고 세 장면 저장하기

같은 폴더에 아래 세 파일을 만든다. Python 3가 있으면 그 폴더에서 `python3 -m http.server 8000`을 실행하고 `http://localhost:8000/`을 연다. 브라우저는 인터넷으로 Three.js 0.187.0을 불러오며 렌더에는 WebGL 2가 필요하다. 시간 슬라이더를 움직이면 재생이 멈춘다. **PNG 저장**을 누르면 그 순간의 그림만 840×520픽셀로 저장된다.

**index.html** — 캔버스와 시간 조작부

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>다시 한 줄이 되는 추</title>
<style>
  * { box-sizing: border-box }
  body { margin: auto; max-width: 840px; color: #f8e9ca; background: #142c36; font: 16px/1.55 system-ui }
  canvas { display: block; width: 100%; height: auto }
  fieldset { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 12px }
  input, button, select { font: inherit }
  output { display: block; margin: 10px 14px }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="가로 축에 매단 열다섯 개의 진자"></canvas>
<fieldset>
  <legend>진자 파동</legend>
  <label>진동 횟수 <select id="step"><option value="1">옆 추마다 +1</option><option value="0">모두 같게</option></select></label>
  <label>시간 <input id="time" type="range" min="0" max="60" step="0.1" value="0"></label>
  <button id="play">재생</button><button id="save">PNG 저장</button>
</fieldset>
<output id="state"></output>
<script type="module" src="./app.mjs"></script>
</html>
```

**phase.mjs** — 한 추의 각도를 결정하는 규칙

```javascript
export const COUNT = 15;
export const PERIOD = 60;
export const AMPLITUDE = Math.PI / 6;
const FIRST_COUNT = 12;

export function angleAt(index, seconds, step = 1) {
  const cycles = FIRST_COUNT + index * step;
  const progress = (seconds % PERIOD) / PERIOD;
  return AMPLITUDE * Math.cos(2 * Math.PI * cycles * progress);
}
```

**app.mjs** — 회전축에 구슬을 매달고 시계에 연결하기

```javascript
import * as THREE from 'three';
import { COUNT, PERIOD, angleAt } from './phase.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(840, 520, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x132c36);
const camera = new THREE.OrthographicCamera(-4.65, 4.65, 4.65*520/840, -4.65*520/840, 0.1, 40);
camera.position.set(4, 4.6, 8.8);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffedce, 0x70a7ad, 1.9));
const light = new THREE.DirectionalLight(0xffe6bd, 2.8);
light.position.set(-4, 6, 4);
scene.add(light);

const beamMaterial = new THREE.MeshStandardMaterial({color: 0x5c8688, roughness: 0.45});
const beam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.095, 0.12), beamMaterial);
beam.position.y = 1.2;
scene.add(beam);
const length = 2.12;
const rodGeometry = new THREE.CylinderGeometry(0.018, 0.018, length, 8);
const ballGeometry = new THREE.SphereGeometry(0.17, 24, 16);
const wire = new THREE.MeshStandardMaterial({color: 0xcda878, roughness: 0.5});
const copper = new THREE.MeshStandardMaterial({color: 0xd87837, metalness: 0.3, roughness: 0.4});
const pivots = Array.from({length: COUNT}, (_, i) => {
  const pivot = new THREE.Group();
  pivot.position.set((i-(COUNT-1)/2)*0.48, beam.position.y, 0);
  const rod = new THREE.Mesh(rodGeometry, wire);
  rod.position.y = -length / 2;
  const ball = new THREE.Mesh(ballGeometry, copper);
  ball.position.y = -length;
  pivot.add(rod, ball);
  scene.add(pivot);
  return pivot;
});

const slider = document.querySelector('#time');
const step = document.querySelector('#step');
const play = document.querySelector('#play');
const output = document.querySelector('#state');
let frame = null;
let seconds = 0;
function draw(t) {
  seconds = t;
  for (const [i, pivot] of pivots.entries()) {
    pivot.rotation.x = angleAt(i, t, Number(step.value));
  }
  output.textContent = t.toFixed(1) + '초 / ' + PERIOD + '초';
  renderer.render(scene, camera);
}
function pause() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  play.textContent = '재생';
}
slider.addEventListener('input', () => { pause(); draw(Number(slider.value)); });
step.addEventListener('change', () => draw(seconds));
play.addEventListener('click', () => {
  if (frame !== null) { pause(); return; }
  const start = performance.now() - seconds * 1000;
  play.textContent = '일시 정지';
  function tick(now) {
    const t = ((now-start)/1000) % PERIOD;
    slider.value = t;
    draw(t);
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
});
document.querySelector('#save').addEventListener('click', () => {
  pause();
  draw(seconds);
  const name = 'phase-' + step.value + '-' + seconds.toFixed(1) + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
draw(0);
```

## 관객에게 얼마나 오래 기다리게 할까

먼저 `FIRST_COUNT`를 12에서 8로 낮춰 보자. 1분 뒤 돌아오는 약속과 이웃한 추 사이의 횟수 차이는 그대로지만, 개별 추가 왕복하는 속도는 낮아진다. 가로로 번지는 무늬와 구슬 하나의 움직임을 따로 볼 수 있다. 다음에는 진폭만 줄여 보자. 두 줄이 갈라지는 시간은 같아도 구슬 사이의 틈이 좁아져, 한 걸음 다가가야 변화를 읽을 수 있다.

카메라를 비스듬히 둔 것도 그 틈 때문이다. 정면에서 깊이 방향으로 흔들리는 추를 보면 서로 반대쪽에 있어도 화면에서 겹칠 수 있다. 정사영 카메라를 살짝 위로 옮겨 가로대와 구슬 사이의 빈 공간이 드러나는 각도를 찾아 보자. 전시장에서는 30초의 두 줄이 멀리서도 보이는지, 15초의 작은 어긋남은 가까이에서만 발견되는지 비교할 만하다.

그룹의 계층 구조, 라디안 단위의 로컬 회전, 정사영 투영은 Three.js 공식 문서에서도 확인할 수 있다. [Group](https://threejs.org/docs/pages/Group.html) · [Object3D](https://threejs.org/docs/pages/Object3D.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html)
