---
title: "띠의 가장자리를 따라가면 어디로 돌아올까, Three.js 뫼비우스 띠"
description: "Three.js에서 일반 띠와 뫼비우스 띠를 만들고, 노란 구슬로 가장자리를 따라간다. 마지막 두 꼭짓점을 잇는 순서가 한 바퀴 뒤의 풍경을 어떻게 바꾸는지 살펴본다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Following the Edge of a Mobius Band in Threejs"
author: 육대근
date created: 2026-12-21
date modified: 2026-12-21
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/mobius-edge-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 띠의 가장자리를 따라가면 어디로 돌아올까, Three.js 뫼비우스 띠

![짙은 남색 공간에 떠 있는 구릿빛 테두리의 종이 띠](images/mobius-edge-cover.png)

종이띠의 양 끝을 붙이기 전에 한쪽 손목을 반 바퀴 돌려 보자. 테두리 한 지점에 펜을 대고 손을 떼지 않은 채 따라간다면, 처음에 반대쪽처럼 보이던 가장자리까지 칠할 수 있다. 이 손동작을 화면에 옮기려면 비틀린 표면 외에 무엇을 그려야 할까?

이 실습에서는 관객에게 노란 구슬 하나를 건넨다. 슬라이더를 밀면 구슬이 띠의 가장자리를 따라간다. 배경, 카메라, 광원은 고정한다. 처음과 끝의 구슬 위치가 달라졌을 때 관객은 그 차이를 자신의 손동작과 연결할 수 있다. 표지는 GPT Image 2로 만든 개념 이미지이고, 아래 세 장은 예제의 **PNG 저장**으로 얻은 실제 장면이다.

## 먼저 평평한 띠에서 출발점을 잡는다

![평평한 띠의 구릿빛 바깥 경계 위에 노란 구슬이 있고 안쪽 경계는 청록색이다](images/mobius-edge-ring.png)

**일반 띠**에서는 구릿빛 선과 청록색 선이 서로 만나지 않는다. 구슬은 바깥 선에 놓인다. 중심 둘레를 1회전하면 처음 자리로 돌아오고, 아무리 더 밀어도 안쪽 선에 닿지 않는다. 여기서 안쪽을 다른 색으로 칠한 까닭은 두 경계를 눈으로 세기 위해서다.

**반 바퀴 꼬인 띠**를 누르면 슬라이더가 0으로 돌아간다. 청록색은 사라지고 테두리가 구릿빛 하나로 이어진다. 작은 구슬이 출발점에 돌아오는 순간을 보자.

![반 바퀴 꼬인 띠의 구릿빛 가장자리와 화면 오른쪽 바깥의 노란 구슬](images/mobius-edge-half.png)

중심 둘레를 정확히 1회전한 장면이 아래에 있다. 카메라는 그대로인데 구슬이 화면 오른쪽의 바깥 끝에서 구멍 가까이로 옮겨 왔다. 출발 단면에서 띠 너비 하나만큼 건너온 것이다. 슬라이더를 2까지 밀면 비로소 첫 화면의 구슬 자리와 겹친다. 여기서 ‘회전’은 원점 주위를 돈 횟수다. 슬라이더 눈금은 원점 둘레의 각도를 나타낸다. 같은 눈금만큼 밀어도 가장자리를 따라 움직인 거리는 구간마다 달라진다.

![한 바퀴 뒤 같은 단면의 반대편, 구멍 가까이에 선 노란 구슬](images/mobius-edge-lap.png)

## 마지막 단면을 어떻게 붙일까

띠의 중심은 반지름 1.65인 원 위를 돈다. 각 단면에는 중심에서 폭 방향으로 −0.58과 +0.58만큼 떨어진 꼭짓점이 하나씩 있다. 중심 둘레의 각도를 t라고 하자. 평평한 띠에서는 폭 방향이 바닥과 평행하다. 뫼비우스 띠에서는 폭 방향을 t/2만큼 기울인다. t가 한 바퀴 도는 동안 폭 방향은 반 바퀴를 돈다. 출발할 때 바깥에 있던 점이 한 바퀴 뒤 같은 단면의 안쪽 위치에 오는 이유다.

원을 160개 단면으로 나누고 이웃한 꼭짓점 네 개를 삼각형 둘로 잇는다. 마지막 단면에서 첫 단면을 참조할 때만 주의한다. 일반 띠는 같은 쪽끼리 붙이고, 반 바퀴 꼬인 띠는 첫 단면의 두 번호를 바꿔 붙인다. 맞닿는 좌표를 눈대중으로 두 번 만드는 대신 처음 두 꼭짓점의 번호를 재사용한다. 그래야 화면을 확대해도 그곳이 실제로 이어진 한 조각이다.

예제의 구릿빛 테두리는 같은 좌표식으로 만든 가느다란 튜브다. 일반 띠에는 한 바퀴짜리 튜브 둘을 놓는다. 뫼비우스 띠에는 두 바퀴짜리 튜브 하나를 놓는다. 구슬도 같은 식으로 움직이기 때문에 띠가 뒤집히는 순간 따로 안쪽 선으로 옮겨 탈 필요가 없다. 종이는 양쪽에서 보이게 그리고 삼각형 단위로 명암을 계산한다. 한 면을 따라 돌다 보면 반대 방향으로 돌아오는 띠에서 이음매의 매끈한 법선 보간에 의존하지 않기 위해서다.

## AI에게 이음매를 검토시키는 방법

AI에게 ‘예쁜 뫼비우스 띠’만 부탁하면, 비슷한 실루엣에 테두리 두 개를 따로 얹은 결과도 답처럼 보인다. 아래처럼 **판별할 수 있는 질문**을 덧붙여 보자.

> 삼각형의 꼭짓점 번호를 보고 경계를 찾아줘. 한 삼각형에서만 쓰인 변을 모아서 출발점으로 돌아올 때까지 따라가. 평평한 띠와 반 바퀴 꼬인 띠에서 폐곡선이 각각 몇 개여야 할까? 결과가 다르면 마지막 단면에서 어느 번호가 어디에 연결됐는지 보여줘.

이 방법은 조명이나 카메라가 달라져도 같은 결과를 준다. 이 예제에서는 일반 띠에 변 160개짜리 경계 두 개, 뫼비우스 띠에 변 320개짜리 경계 한 개가 나온다. AI는 규칙을 점검하거나 대안을 제안할 수 있다. 관객이 보게 될 형태와 구슬의 위치는 아래 좌표식이 매번 계산한다.

## 세 파일로 실행하기

아래 블록을 각각 표시된 이름으로 같은 폴더에 저장한다. Python 3가 설치된 환경에서 그 폴더를 열고 `python3 -m http.server 8000`을 실행한 다음 브라우저에서 `http://localhost:8000/`를 연다. Three.js 0.187.0을 CDN에서 읽으므로 인터넷 연결과 WebGL 2를 지원하는 브라우저가 필요하다. **PNG 저장**은 현재 구슬을 포함한 그림만 840×640픽셀로 내보낸다.

**index.html** — 화면과 조작부

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>띠의 가장자리</title>
<style>
  * { box-sizing: border-box }
  body { margin: auto; max-width: 840px; background: #101c2a; color: #ffeac7; font: 16px/1.5 system-ui }
  canvas { width: 100%; height: auto; display: block }
  fieldset { margin: 12px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center }
  button, input { font: inherit }
  output { display: block; padding: 0 12px 12px }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="아이보리 띠와 그 경계를 따라 움직이는 노란 구슬"></canvas>
<fieldset>
  <legend>띠와 구슬</legend>
  <button data-mode="0">일반 띠</button><button data-mode="1">반 바퀴 꼬인 띠</button>
  <label>중심 둘레 회전 <input id="laps" type="range" min="0" max="2" step="0.01" value="0"></label>
  <button id="save">PNG 저장</button>
</fieldset>
<output id="state" aria-live="polite"></output>
<script type="module" src="./app.mjs"></script>
</html>
```

**band.mjs** — 단면 좌표, 삼각형과 경계 경로

```javascript
import { BufferGeometry, Float32BufferAttribute, Curve, Vector3 } from 'three';

export const SEGMENTS = 160;
export const HALF_WIDTH = 0.58;
const radius = 1.65;
const tau = 2 * Math.PI;

export function edgePoint(t, v, twist) {
  const tilt = twist * t / 2;
  const r = radius + v * Math.cos(tilt);
  return new Vector3(r * Math.cos(t), v * Math.sin(tilt), r * Math.sin(t));
}

export function bandGeometry(twist) {
  const positions = [], indices = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const t = tau * i / SEGMENTS;
    for (const v of [-HALF_WIDTH, HALF_WIDTH]) {
      positions.push(...edgePoint(t, v, twist).toArray());
    }
    const a = 2 * i, b = a + 1;
    const next = 2 * ((i + 1) % SEGMENTS);
    let c = next, d = next + 1;
    if (i === SEGMENTS - 1 && twist === 1) [c, d] = [d, c];
    indices.push(a, c, b, b, c, d);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function edgePaths(twist) {
  return (twist ? [HALF_WIDTH] : [HALF_WIDTH, -HALF_WIDTH]).map(v => {
    const laps = twist ? 2 : 1;
    class Rim extends Curve {
      getPoint(u) { return edgePoint(tau * laps * u, v, twist); }
    }
    return { curve: new Rim(), v, laps };
  });
}
```

**app.mjs** — 두 띠의 재질, 구슬과 카메라

```javascript
import * as THREE from 'three';
import { bandGeometry, edgePoint, edgePaths, HALF_WIDTH, SEGMENTS } from './band.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(840, 640, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x122333);
const camera = new THREE.OrthographicCamera(-2.95, 2.95, 2.95*640/840, -2.95*640/840, 0.1, 30);
camera.position.set(4, 4, 5);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xfff2d1, 0x739db3, 2));
const light = new THREE.DirectionalLight(0xffe5c3, 2.4);
light.position.set(-3, 5, 3);
scene.add(light);

const paper = new THREE.MeshStandardMaterial({
  color: 0xe7ddbd, side: THREE.DoubleSide, flatShading: true, roughness: 0.9
});
const groups = [0, 1].map(twist => {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(bandGeometry(twist), paper));
  edgePaths(twist).forEach(({curve, laps}, i) => {
    const tube = new THREE.TubeGeometry(curve, SEGMENTS*laps, 0.032, 8, true);
    const ink = new THREE.MeshStandardMaterial({color: i === 0 ? 0xb34c19 : 0x067e86});
    group.add(new THREE.Mesh(tube, ink));
  });
  scene.add(group);
  return group;
});
const bead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16),
  new THREE.MeshStandardMaterial({ color: 0xffce25, emissive: 0x4b2500 }));
scene.add(bead);
const slider = document.querySelector('#laps');
const output = document.querySelector('#state');
let mode = 0;

function draw() {
  const laps = Number(slider.value);
  groups.forEach((g, i) => { g.visible = i === mode; });
  bead.position.copy(edgePoint(2*Math.PI*laps, HALF_WIDTH, mode));
  output.textContent = (mode ? '경계 1개' : '경계 2개') + ' · 중심 둘레 ' + laps.toFixed(2) + '회전';
  renderer.render(scene, camera);
}
for (const button of document.querySelectorAll('[data-mode]')) {
  button.addEventListener('click', () => {
    mode = Number(button.dataset.mode);
    slider.value = 0;
    draw();
  });
}
slider.addEventListener('input', draw);
document.querySelector('#save').addEventListener('click', () => {
  draw();
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.download = 'band-' + mode + '-' + slider.value + '.png';
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
draw();
```

## 한 번에 변수 하나를 바꿔 본다

먼저 `HALF_WIDTH`를 0.58에서 0.28로 줄여 두 장면을 저장해 보자. 띠가 가늘어지면 구슬이 한 바퀴 뒤 건너가는 폭도 1.16에서 0.56으로 줄어든다. 두 귀환을 또렷이 구별하고 싶다면 띠의 폭을 먼저 정한 뒤 구슬 크기를 맞추는 편이 좋다. 중심 반지름보다 작은 양의 반너비를 유지하면 이 비교를 읽기 쉽다.

다음에는 카메라만 옮겨 보자. 위에서 내려다보면 구슬이 어느 테두리에 놓였는지 잘 보이지만, 띠가 서는 대목은 가늘게 눌린다. 비스듬히 보면 종이가 뒤집히는 깊이가 살아난다. 어느 쪽을 택해도 일반 띠의 두 경계와 뫼비우스 띠의 한 경계는 그대로다. 전시에서 관객에게 먼저 발견하게 하고 싶은 것이 뒤틀린 표면인지, 두 번째 바퀴에야 찾아오는 귀환인지에 따라 시점을 고르면 된다.

구현에 사용한 Three.js 공식 문서에서 삼각형 인덱스, 경로를 감싼 튜브, 표면 재질의 설정을 확인할 수 있다. [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) · [TubeGeometry](https://threejs.org/docs/pages/TubeGeometry.html) · [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html)
