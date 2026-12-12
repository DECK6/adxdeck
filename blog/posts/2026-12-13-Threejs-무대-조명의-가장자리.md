---
title: "빛의 가장자리는 어디까지 번질까, Three.js로 만든 작은 무대"
description: "낮은 고리 일곱 개를 무대에 놓고 스포트라이트 한 개를 비춘다. Three.js에서 빛의 바깥 반지름을 고정한 채 가장자리의 밝기 변화만 조절하고, 같은 구도의 PNG 두 장으로 결과를 비교한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Feathering a Stage Light in Threejs"
author: 육대근
date created: 2026-12-13
date modified: 2026-12-13
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/stage-penumbra-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 빛의 가장자리는 어디까지 번질까, Three.js로 만든 작은 무대

![청록색의 둥근 단 위로 호박빛이 떨어져 바깥으로 갈수록 어두워지는 무대 개념 일러스트](images/stage-penumbra-cover.png)

*표지는 GPT Image 2로 그린 개념 일러스트다. 본문의 두 비교 화면은 아래 코드를 실행해 저장한 PNG다.*

불이 켜지면 어디부터 무대가 될까. 첫 장면에서는 바닥에 경계가 또렷한 빛의 원이 생긴다. 바깥 고리까지 눈으로 단번에 셀 수 있다. 같은 조명에서 경계를 부드럽게 풀면 가운데 고리가 먼저 보이고, 바깥 고리의 윤곽은 한 박자 늦게 눈에 들어온다. 이 차이를 만들기 위해 전등의 높이나 세기를 바꿀 필요는 없다.

![좁은 경계 설정의 실행 화면. 바깥쪽 가까이까지 고리가 밝고 빛의 원 둘레가 또렷하다.](images/stage-penumbra-frame.png)

## 고리 일곱 개에 빛을 떨어뜨린다

무대 바닥을 높이 0에 놓고, 같은 재질의 가는 고리 일곱 개를 중심에서부터 일정한 간격으로 배치한다. 그 위 높이 4에 따뜻한 빛을 달아 바로 아래를 비춘다. 고리는 빛이 지나가는 위치를 읽는 눈금이 된다. 카메라를 무대를 내려다보게 두면 원형 고리가 화면에서 타원으로 보이고 둥근 단면의 밝은 윗부분과 어두운 옆면이 함께 드러난다.

[Three.js의 SpotLight](https://threejs.org/docs/pages/SpotLight.html)에서 `angle`은 중심축에서 원뿔 가장자리까지 잰 각도다. 여기서는 30도, 즉 `Math.PI / 6`으로 둔다. 바닥에서 원뿔의 바깥 반지름은 높이 4에 30도의 탄젠트를 곱한 약 2.31이다. 링을 크게 보이게 하려면 카메라를 바꿀 수도 있지만, 두 그림을 비교할 때는 이 구도를 그대로 둔다.

움직일 손잡이는 `penumbra` 하나다. 이 값이 0.1이면 중심축에서 27도까지는 각도에 따른 밝기 감소가 없고, 27도에서 30도 사이에서 부드럽게 줄어든다. 0.7이면 감소가 시작되는 각도가 9도로 당겨진다. 즉 바닥에서는 감쇠 시작 반지름이 약 2.04에서 0.63으로 들어온다. 바깥 반지름 2.31은 같은 자리에 있다. 이 수치는 평평한 바닥 기준이다. 고리 윗면은 조금 높고 기울기도 부위마다 달라서 고리의 픽셀 밝기를 이 반지름만으로 예측할 수는 없다. [사용한 버전의 조명 각도 계산](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/webgl/WebGLLights.js) · [각도를 밝기로 바꾸는 셰이더](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js)

## AI에게 조명이 바뀌어도 고정할 것을 알려 준다

“무대 가장자리에 부드러운 빛을 만들어 줘”라고만 하면 화면 전체를 흐리거나 조명을 여러 개 더하는 방법도 나온다. 원하는 것은 도자기 고리의 날카로운 윤곽을 유지하면서 그 위에 닿는 빛만 천천히 어두워지는 장면이다. 코드 초안을 요청할 때는 눈으로 판별할 차이를 먼저 적어 둘 수 있다.

```text
Three.js 0.187.0에서 바닥 위에 반지름이 일정하게 커지는 고리 일곱 개를 놓아 줘.
높이 4에서 아래로 비추는 SpotLight의 반각은 30도로 고정해.
두 버튼으로 penumbra만 0.1과 0.7로 바꾸고, 카메라·세기·색·고리 위치는 유지해.
바닥의 감쇠 시작 반지름과 바깥 반지름을 표시하고 현재 화면을 PNG로 저장하게 해.
```

AI가 작성한 코드에서는 버튼을 누를 때 어떤 값에 대입하는지 찾아보자. 목표는 `spot.penumbra` 한 줄로 원하는 차이를 얻는 것이다. 두 그림에서 고리의 크기와 위치가 맞아야 관객의 주의가 어디로 옮겨가는지 비교할 수 있다. 이 작품의 반복 형태는 반지름을 0.35씩 늘리는 규칙으로 만들고, AI는 그 규칙과 조명 조건을 실행 코드로 옮기는 데 쓴다.

세 파일을 한 폴더에 저장한다. 첫 파일 `index.html`이 인터넷에서 고정 버전의 Three.js를 불러온다. Python 3가 설치된 환경에서 해당 폴더를 `python3 -m http.server 8000`으로 열고, WebGL 2를 지원하는 브라우저로 `http://localhost:8000`에 접속하면 된다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>무대 조명의 가장자리</title>
<style>
  body { margin: 16px; background: #152023; color: #f8e5bd; font: 16px sans-serif }
  button { padding: 8px; margin: 0 4px 6px 0 }
  output { display: block; margin: 5px 0 12px }
  canvas { display: block; width: min(100%, 840px); height: auto }
</style>
<button id="narrow">좁은 경계</button><button id="soft">넓은 경계</button>
<button id="save">PNG 저장</button><output id="readout" aria-live="polite"></output>
<div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script>
</html>
```

`stage.mjs`는 무대와 조명을 한 번 만든다. [TorusGeometry](https://threejs.org/docs/pages/TorusGeometry.html)의 큰 반지름만 바꾸고 관의 굵기는 같게 둔다. 낮은 밝기의 주변광을 보태면 스포트라이트 범위 밖에 놓인 마지막 고리도 어렴풋이 남는다.

```javascript
import * as THREE from 'three';

export function makeStage() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#11181c');
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ color: '#526569', roughness: 1 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const clay = new THREE.MeshStandardMaterial({ color: '#cfac85', roughness: 0.9 });
  for (let i = 0; i < 7; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.36 + 0.35 * i, 0.055, 12, 128), clay
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.055;
    scene.add(ring);
  }
  const spot = new THREE.SpotLight('#ffdea1', 105, 0, Math.PI / 6, 0.1, 2);
  spot.position.set(0, 4, 0);
  scene.add(spot, spot.target);
  scene.add(new THREE.AmbientLight('#b8d8e6', 0.16));
  return { scene, spot };
}

// 수직으로 비춘 이 무대의 바닥(y=0)에서 잰 반지름
export function footprint(spot) {
  return {
    outer: spot.position.y * Math.tan(spot.angle),
    inner: spot.position.y * Math.tan(spot.angle * (1 - spot.penumbra))
  };
}
```

`app.mjs`는 두 버튼과 카메라를 연결한다. 화면에 표시하는 반지름은 가상 공간의 길이다. 비스듬한 카메라로 촬영한 PNG의 가로·세로 픽셀 길이와 구별하면 비교하기 쉽다.

```javascript
import * as THREE from 'three';
import { makeStage, footprint } from './stage.mjs';

const { scene, spot } = makeStage();
const camera = new THREE.OrthographicCamera(-3.8, 3.8, 2.90, -2.90, 0.1, 30);
camera.position.set(0, 5.7, 5.2);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(840, 640, false);
document.querySelector('#view').appendChild(renderer.domElement);

function draw(penumbra) {
  spot.penumbra = penumbra;
  const { inner, outer } = footprint(spot);
  document.querySelector('#readout').textContent =
    '바닥 기준 · 감쇠 시작 ' + inner.toFixed(2) + ' · 바깥 반지름 ' + outer.toFixed(2);
  renderer.render(scene, camera);
}
document.querySelector('#narrow').onclick = () => draw(0.1);
document.querySelector('#soft').onclick = () => draw(0.7);
document.querySelector('#save').onclick = () => {
  const setting = spot.penumbra.toFixed(1);
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = 'stage-' + setting + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
};
draw(0.1);
```

## 빛이 남은 마지막 고리를 고른다

![넓은 경계 설정의 실행 화면. 가운데 고리는 여전히 밝고 바깥 고리로 갈수록 바닥과 고리의 밝기 차가 줄어든다.](images/stage-penumbra-wide.png)

두 번째 화면에서는 중심 쪽 몇 겹이 작은 무대처럼 떠오른다. 바깥 테를 한 번에 보여 주고 싶다면 첫 번째 설정이 어울린다. 관객이 중심에서 출발해 주변을 뒤늦게 발견하기를 바란다면 두 번째 설정에서 출발할 만하다. 고리 하나를 추가하지 않고도 보는 순서를 바꿀 수 있다.

브라우저에서 좁은 경계, 넓은 경계, 다시 좁은 경계 순서로 전환해 840×640 PNG 세 장을 저장했다. 처음과 마지막 파일은 바이트까지 같았고 가운데 파일만 달랐다. 설치할 공간에서 시험할 때는 두 장을 같은 크기로 번갈아 띄워 보자. 몇 번째 고리에서 시선이 멈추는지 적어 두면, 다음에는 수치 하나를 어느 쪽으로 옮길지 결정하기 쉽다.
