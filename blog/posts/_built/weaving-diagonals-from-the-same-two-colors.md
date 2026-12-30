---
title: "색의 양은 그대로인데 사선이 생긴다, Three.js로 짜는 두 색의 직물"
description: "주황색 날실 12개와 남색 씨실 8개로 평직과 두 방향의 능직을 짠다. AI에게 작은 조직도를 먼저 그리게 하고 Three.js에서 리본을 실제로 오르내리게 만들어, 교차점의 색과 높이를 확인한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Weaving Diagonals from the Same Two Colors"
author: 육대근
date created: 2026-12-30
date modified: 2026-12-30
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/weave-draft-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 색의 양은 그대로인데 사선이 생긴다, Three.js로 짜는 두 색의 직물

![주황색 날실과 남색 씨실이 엇갈려 대각선 결을 이루는 개념 이미지](images/weave-draft-cover.png)

주황색 하나, 남색 하나. 처음 견본에서는 눈이 바둑판의 모서리를 따라 짧게 움직인다. 두 번째 견본에서는 같은 두 색이 사선으로 흘러간다. 주황색 실을 더 보탠 것도, 판을 비스듬히 돌린 것도 아니다. 한 칸씩 번갈던 두 색을 두 칸씩 묶고, 그 묶음의 시작을 줄마다 오른쪽으로 한 칸 밀었다.

이번에 짤 직물은 납작한 리본 스무 개다. 세로로 놓인 주황 날실은 12개, 가로로 건너가는 남색 씨실은 8개다. 표지는 GPT Image 2로 만든 개념 이미지이고 아래 견본 네 장은 Three.js 예제에서 저장했다. 먼저 정면에서 교차점마다 어느 색이 보이는지 읽고, 마지막에는 판을 기울여 리본이 오르내리는 부분을 본다.

## 두 색의 실로 사선의 방향을 고른다

![주황과 남색이 한 칸마다 교대하는 평직의 정면 견본](images/weave-draft-plain.png)

**평직**은 한 올 위, 한 올 아래다. 첫 줄의 맨 왼쪽에서 주황이 위라면 바로 옆은 남색, 바로 아래도 남색이다. 12×8칸을 채우면 주황이 위로 나온 자리가 48곳, 남색이 위로 나온 자리도 48곳이다. 두 색이 서로를 자주 끊어서 멀리서는 작은 점들이 고르게 떨리는 면으로 읽힌다.

![날실이 두 칸씩 위로 보이며 그 묶음이 다음 줄에서 오른쪽으로 한 칸씩 밀린 능직](images/weave-draft-right.png)

**2/2 능직**에서는 씨실을 따라가며 위에 보이는 색을 두 칸씩 읽는다. 첫 줄을 ‘주주남남’으로 채우고 다음 줄에서는 그 무늬를 오른쪽으로 한 칸 민다. 화면 아래로 한 줄씩 내려가며 주황 두 칸의 시작점을 짚으면 손끝이 대각선으로 움직인다. 한 줄에 주황 여섯 칸은 그대로다. 실의 수나 교차점의 색 비율을 바꾸지 않고도 눈이 오래 따라갈 길을 만든 셈이다.

![시작 줄의 색 순서를 유지하고 다음 줄부터 왼쪽으로 밀어 사선 방향을 뒤집은 능직](images/weave-draft-left.png)

왼쪽으로 한 칸씩 민 견본에서는 첫 줄이 앞의 능직과 같다. 둘째 줄의 맨 왼쪽을 보면 차이가 난다. 오른쪽으로 민 견본은 **남주주남**, 왼쪽으로 민 견본은 **주남남주**로 시작한다. 두 장을 한 쌍의 패널로 인쇄한다면 이 첫 묶음을 기준으로 어느 변이 마주 보게 될지 고를 수 있다. 여기서 반반이라는 말은 **교차점 중심의 개수**를 가리킨다. 종이가 드러나는 틈과 빛을 받는 경사면까지 합친 전체 화면의 색 면적은 별개의 값이다.

## AI에 그림보다 작은 조직도를 주문한다

직조 코드에서 한 칸은 색 하나가 아니라 앞뒤 관계 하나다. 좌상단을 0열 0행으로 잡자. 평직은 열과 행의 합이 짝수면 날실을 위에 둔다. 오른쪽 능직은 열에서 행을 뺀 뒤 4로 나눈 나머지가 0이나 1인 칸에서 날실이 올라온다. 왼쪽 능직에서는 행을 더한다.

AI에게는 **“오른쪽으로 한 칸씩 밀리는 2/2 능직의 첫 네 줄을 여덟 칸씩 출력해 줘. 날실이 위면 1, 씨실이 위면 0으로 쓰고, 첫 줄은 11001100에서 시작해. 0열 1행 계산도 보여 줘.”**라고 주문할 수 있다. 이 한 칸이 좋은 검산점이다. 0에서 1을 빼면 −1이고, 반복되는 네 칸에서 −1의 자리는 3이다. 따라서 오른쪽 능직의 그 칸은 남색이다. JavaScript의 `-1 % 4`는 −1이므로 그대로 ‘2보다 작은가’를 물으면 잘못된 주황이 찍힌다. 코드의 `((shift % 4) + 4) % 4`는 비교 전에 나머지를 0부터 3 사이로 돌려놓는다.

![비스듬히 본 능직에서 리본이 교차점을 지나며 아래층과 위층 사이를 잇는 모습](images/weave-draft-slant.png)

교차점의 답이 정해지면 **같은 답으로 두 리본을 함께** 움직인다. 날실이 화면 앞으로 0.18 올라온 자리에서는 씨실이 0.18 물러난다. 리본 폭은 0.64이고, 교차 중심 양옆 0.35까지는 같은 높이를 유지한다. 겹치는 구간의 반폭 0.32보다 평평한 부분이 조금 길어서, 위아래를 잇는 경사는 두 실이 겹치는 네모 밖에 놓인다. 이 작은 여유 덕분에 비스듬한 시점에서도 어느 띠가 위를 지나는지 읽을 수 있다.

## 정면 견본 세 장과 옆모습 한 장을 뽑는다

아래 세 파일을 같은 폴더에 저장하고 거기서 `python3 -m http.server 8000`을 실행한다. 브라우저에서 `http://localhost:8000/`을 연다. Three.js 0.187.0을 CDN에서 불러오므로 인터넷 연결과 WebGL 2를 지원하는 브라우저가 필요하다.

**index.html**은 조직과 시점을 따로 고를 수 있게 한다. 처음에는 정면을 유지하고 조직만 바꿔 보자.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>두 색의 직물 견본</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; font: 16px/1.5 system-ui; color: #342f46; background: #f3ead8}
  canvas {display: block; width: 100%; height: auto}
  fieldset {margin: 10px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center}
  select, button {font: inherit}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="주황색 날실과 남색 씨실을 엮은 입체 리본 견본"></canvas>
<fieldset>
  <legend>직물 견본</legend>
  <label>조직 <select id="draft"><option value="plain">평직</option><option value="right">오른쪽으로 한 칸</option><option value="left">왼쪽으로 한 칸</option></select></label>
  <label>시점 <select id="view"><option value="top">정면</option><option value="slant">비스듬히</option></select></label>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**는 한 장의 조직도를 높이로 바꾼다. 한 리본을 따라가면서 매 교차점의 앞뒤에 한 쌍씩 꼭짓점을 놓고, 이웃한 쌍 사이를 삼각형 두 개로 메운다. 같은 높이끼리 이으면 평평한 띠가, 다른 높이끼리 이으면 짧은 비탈이 된다.

```javascript
export const columns = 12, rows = 8;
const halfWidth = 0.32, plateau = 0.35, lift = 0.18;

export function warpOnTop(col, row, draft) {
  if (draft === 'plain') return (col + row) % 2 === 0;
  if (draft !== 'right' && draft !== 'left') throw new RangeError('알 수 없는 조직');
  const shift = draft === 'right' ? col - row : col + row;
  return ((shift % 4) + 4) % 4 < 2;
}

export function ribbon(warp, index, draft) {
  const positions = [], indices = [];
  const count = warp ? rows : columns;
  for (let k = 0; k < count; k++) {
    const col = warp ? index : k, row = warp ? k : index;
    const up = warpOnTop(col, row, draft) === warp;
    const z = up ? lift : -lift;
    const cx = col - (columns - 1) / 2, cy = (rows - 1) / 2 - row;
    for (const d of [-plateau, plateau]) {
      const a = positions.length / 3;
      if (warp) {
        positions.push(cx-halfWidth, cy-d, z, cx+halfWidth, cy-d, z);
      } else {
        positions.push(cx+d, cy-halfWidth, z, cx+d, cy+halfWidth, z);
      }
      if (a > 0) indices.push(a-2, a, a-1, a-1, a, a+1);
    }
  }
  return {positions, indices};
}
```

**app.mjs**는 주황색과 남색에 서로 다른 재질을 배정하고 리본 스무 개를 한 장면에 놓는다. 조직을 바꾸면 꼭짓점을 다시 계산한다. 정면과 비스듬한 시점 사이를 오갈 때는 카메라만 옮긴다.

```javascript
import * as THREE from 'three';
import {columns, rows, ribbon} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3ead8);
const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 50);
const sky = new THREE.HemisphereLight(0xffffff, 0xe5dfd5, 1.6);
sky.position.set(0, 0, 6);
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(-3, 4, 6);
scene.add(sky, key);

function yarn(color) {
  return new THREE.MeshLambertMaterial({color, side: THREE.DoubleSide, flatShading: true});
}
const orange = yarn(0xd96b3b), indigo = yarn(0x46558c);
const sample = new THREE.Group();
scene.add(sample);
const draft = document.querySelector('#draft');
const view = document.querySelector('#view');

function draw() {
  if (view.value === 'top') camera.position.set(0, 0, 15);
  else camera.position.set(4, -7, 10);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
function weave() {
  for (const strip of [...sample.children]) {
    sample.remove(strip);
    strip.geometry.dispose();
  }
  for (const warp of [true, false]) {
    const count = warp ? columns : rows;
    for (let i = 0; i < count; i++) {
      const {positions, indices} = ribbon(warp, i, draft.value);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      sample.add(new THREE.Mesh(g, warp ? orange : indigo));
    }
  }
  draw();
}
draft.onchange = weave;
view.onchange = draw;
document.querySelector('#save').onclick = () => {
  draw();
  const a = document.createElement('a');
  a.download = 'weave-' + draft.value + '-' + view.value + '.png';
  a.href = canvas.toDataURL('image/png');
  a.click();
};
weave();
```

저장 버튼으로 만든 960×540 정면 PNG에서 가로 150픽셀, 세로 60픽셀 지점이 첫 교차점 중심이다. 여기서 오른쪽과 아래로 60픽셀씩 이동하며 세 장의 색을 읽었다. 세 장 모두 주황 48곳, 남색 48곳이었고, **288개 중심의 색이 조직도의 예측과 일치했다.** 같은 수의 색이 같게 보인다는 보장은 없다. 견본을 조금 멀리 놓고 눈이 먼저 따라가는 방향을 살펴보자. 체크무늬와 사선을 가르는 차이는 그 시선 안에 있다.

사용한 Three.js 공식 문서. [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) · [Float32BufferAttribute](https://threejs.org/docs/pages/Float32BufferAttribute.html) · [MeshLambertMaterial](https://threejs.org/docs/pages/MeshLambertMaterial.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html)
