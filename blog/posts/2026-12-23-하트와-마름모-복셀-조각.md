---
title: "앞에서는 하트, 옆에서는 마름모가 되는 Three.js 복셀 조각"
description: "두 장의 9×9 도안을 정육면체 301개로 번역한다. Three.js에서 정면의 하트와 옆면의 마름모가 함께 남는 규칙을 만들고, 카메라를 돌리며 어느 모서리가 어느 그림에 속하는지 살펴본다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Carving Two Silhouettes into One Voxel Sculpture"
author: 육대근
date created: 2026-12-23
date modified: 2026-12-23
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/dual-voxel-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 앞에서는 하트, 옆에서는 마름모가 되는 Three.js 복셀 조각

![청록색 좌대에 올린 산호색 정육면체 하트의 개념 이미지](images/dual-voxel-cover.png)

하트 모양의 쿠키 틀로 점토를 누르면 앞에서 본 윤곽은 하트가 된다. 이번에는 점토를 옆으로 돌려 마름모 틀로 한 번 더 잘라 보자. 두 번째로 잘랐을 때도 첫 그림이 남으려면 어디까지 깎아도 될까?

이 실습에서 점토 한 덩어리는 작은 정육면체들의 격자다. 이런 입체 격자의 한 칸을 **복셀**이라고 한다. 정면용 하트와 오른쪽에서 볼 마름모를 각각 9×9칸으로 그린 뒤, 두 그림이 모두 허락하는 자리에만 복셀을 놓는다. 관객은 하나의 물체 주위를 돌며 두 그림과 그 사이의 낯선 형상을 차례로 보게 된다. 표지는 GPT Image 2로 만든 개념 이미지이며, 아래 세 장은 같은 Three.js 예제의 카메라만 옮겨 저장했다.

## 한 층씩 자르면 두 그림이 남는다

![정면에서 본 9칸 폭의 붉은 픽셀 하트. 윗줄 가운데가 파이고 아래는 한 칸으로 끝난다](images/dual-voxel-front.png)

하트 도안에서 채운 칸은 55개다. 우선 각 칸을 뒤로 아홉 칸씩 밀어내면 정육면체 495개로 된 두꺼운 하트 판이 생긴다. 이대로 옆에서 보면 9×9 정사각형이다. 하트의 어느 높이에도 적어도 한 칸씩 차 있기 때문이다.

이제 조각을 옆으로 돌려 보자. 마름모의 맨 윗줄은 가운데 한 칸뿐이다. 따라서 하트 맨 윗줄의 네 칸은 각각 깊이 한 칸만 남기고 자른다. 위에서 둘째 줄은 하트가 여덟 칸, 마름모가 세 칸이므로 정육면체가 24개 남는다. 이렇게 같은 높이의 두 줄을 하나씩 짝지어 채우면 301개가 된다. 정면 윤곽은 여전히 하트다. 각 높이에서 정면의 채운 칸마다 옆 도안이 허락하는 깊이가 적어도 하나는 있기 때문이다.

![비스듬한 시점에서 정육면체들이 계단처럼 물러나며 조각의 깊이가 보이는 장면](images/dual-voxel-turn.png)

슬라이더를 45도로 옮기면 양쪽 얼굴을 이어 주는 계단이 드러난다. 카메라를 이 구간에서만 조금 위로 올려 윗면도 보이게 했다. 정면 그림의 윗부분에 있던 두 봉우리와 마름모 한가운데의 넓은 허리가 한 덩어리 안에서 만난다. 이 중간 장면을 조각의 주 시점으로 삼으면 관객은 조금 걸어야 익숙한 기호를 찾을 수 있다.

![오른쪽에서 본 마름모. 위아래는 한 칸, 가운데는 아홉 칸이다](images/dual-voxel-side.png)

90도에서는 카메라가 다시 수평이 된다. 같은 위치에서 **옆 도안 적용**을 껐다 켜 보자. 화면이 정사각형과 마름모 사이를 오가고, 정육면체 수도 495개와 301개 사이를 오간다. 색을 바꿔 그린 그림이라면 확인할 수 없는 차이다. 같은 재질의 옆면이 더 어둡게 보이는 것은 조명을 왼쪽 앞에 두었기 때문이다.

## AI에게는 반대편에서 읽을 수 있는 도안을 부탁한다

도안을 수정할 때는 AI에게 먼저 두 장의 작은 흑백 그림을 부탁해 보자. “앞은 불꽃, 옆은 물방울”처럼 짝을 정하되 아래 조건까지 함께 건네면 화면에서 확인할 수 있는 답을 얻기 쉽다.

> 두 그림을 각각 9줄로, 한 줄에 정확히 9글자씩 그려 줘. 채울 칸은 #, 빈칸은 마침표야. 맨 윗줄끼리 높이가 같아. 한쪽만 완전히 빈 줄이 있는지 확인한 다음, 같은 높이에서 양쪽의 채운 칸 수를 곱해 몇 개의 큐브가 필요한지 계산해 줘.

AI가 돌려준 두 배열을 아래 `HEART`와 `DIAMOND` 자리에 넣는다. 한쪽 도안이 완전히 빈 높이에서는 반대쪽에 그린 점도 사라진다. 이를테면 옆 도안의 첫 줄을 모두 지우면 하트의 두 봉우리 끝도 잘려 나간다. 그 결손을 살릴지, 도안을 다시 그릴지는 작가의 선택이다. AI는 도안 후보와 예상 개수를 제안하고, 실제 입체는 코드의 교집합 규칙이 만든다.

좌우도 점검할 만하다. 오른쪽 카메라는 공간의 +X축에서 원점을 본다. 이때 관객의 오른쪽은 공간의 −Z 방향이다. 그래서 옆 도안의 열 번호가 커질수록 코드의 Z 좌표는 작아진다. 마름모는 좌우 대칭이라 부호를 거꾸로 써도 오류가 숨어 버린다. 자기 도안의 방향을 확인하려면 옆 도안 가운데 줄의 왼쪽 끝 한 칸만 비우고 어느 끝에 홈이 나는지 보자.

## 세 파일로 조각 세우기

아래 세 파일을 같은 폴더에 저장한다. Python 3가 있는 환경에서 그 폴더를 열고 `python3 -m http.server 8000`을 실행한 뒤 `http://localhost:8000/`에 접속한다. 인터넷으로 Three.js 0.187.0을 불러오며, 브라우저에는 WebGL 2가 필요하다. **PNG 저장**을 누르면 현재 각도와 도안 상태의 그림을 840×520픽셀로 저장한다.

**index.html** — 각도와 도안 비교를 위한 조작부

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>두 얼굴의 복셀 조각</title>
<style>
  * { box-sizing: border-box }
  body { max-width: 840px; margin: auto; color: #f7e6cc; background: #12323b; font: 16px/1.5 system-ui }
  canvas { display: block; width: 100%; height: auto }
  fieldset { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 12px }
  input, button { font: inherit }
  output { display: block; margin: 10px 14px }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="시점에 따라 하트와 마름모로 보이는 붉은 정육면체 조각"></canvas>
<fieldset>
  <legend>조각 둘러보기</legend>
  <label>시점 <input id="angle" type="range" min="0" max="90" value="0" step="1"></label>
  <label><input id="cut" type="checkbox" checked> 옆 도안 적용</label>
  <button id="save">PNG 저장</button>
</fieldset>
<output id="state"></output>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs** — 두 도안을 같은 높이에서 맞추는 규칙

```javascript
export const HEART = [
  '.##...##.',
  '####.####',
  '#########',
  '#########',
  '#########',
  '.#######.',
  '..#####..',
  '...###...',
  '....#....'
];
export const DIAMOND = [
  '....#....',
  '...###...',
  '..#####..',
  '.#######.',
  '#########',
  '.#######.',
  '..#####..',
  '...###...',
  '....#....'
];

function isGrid(rows) {
  return Array.isArray(rows) && rows.length > 0 && rows.every(row =>
    typeof row === 'string' && row.length === rows[0].length && /^[.#]+$/.test(row));
}

export function voxels(front, side, intersect = true) {
  if (!isGrid(front) || !isGrid(side) || front.length !== side.length) {
    throw new RangeError('각 도안의 행 폭을 맞추고 두 도안의 높이를 같게 하세요.');
  }
  const points = [];
  for (let row = 0; row < front.length; row++) {
    const y = (front.length - 1) / 2 - row;
    for (let col = 0; col < front[row].length; col++) {
      if (front[row][col] !== '#') continue;
      const x = col - (front[row].length - 1) / 2;
      for (let depth = 0; depth < side[row].length; depth++) {
        if (intersect && side[row][depth] !== '#') continue;
        const z = (side[row].length - 1) / 2 - depth;
        points.push([x, y, z]);
      }
    }
  }
  return points;
}
```

**app.mjs** — 정육면체 배치와 카메라 이동

```javascript
import * as THREE from 'three';
import { HEART, DIAMOND, voxels } from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(840, 520, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x12323b);
const h = 5.9;
const camera = new THREE.OrthographicCamera(-h*840/520, h*840/520, h, -h, 0.1, 80);
scene.add(new THREE.HemisphereLight(0xffe8cc, 0x558699, 1.8));
const lamp = new THREE.DirectionalLight(0xffe6c2, 2.7);
lamp.position.set(-4, 7, 9);
scene.add(lamp);

const full = voxels(HEART, DIAMOND, false);
const carved = voxels(HEART, DIAMOND);
const cube = new THREE.BoxGeometry(0.96, 0.96, 0.96);
const clay = new THREE.MeshStandardMaterial({color: 0xd85f48, roughness: 0.8});
const mesh = new THREE.InstancedMesh(cube, clay, full.length);
scene.add(mesh);
const pose = new THREE.Matrix4();
const angle = document.querySelector('#angle');
const cut = document.querySelector('#cut');
const state = document.querySelector('#state');

function fill() {
  const points = cut.checked ? carved : full;
  mesh.count = points.length;
  points.forEach(([x,y,z], i) => mesh.setMatrixAt(i, pose.makeTranslation(x,y,z)));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}
function draw() {
  const degrees = Number(angle.value);
  const t = degrees * Math.PI / 180;
  camera.position.set(24*Math.sin(t), 4*Math.sin(2*t), 24*Math.cos(t));
  camera.lookAt(0, 0, 0);
  state.textContent = degrees + '° · 정육면체 ' + mesh.count + '개';
  renderer.render(scene, camera);
}
angle.addEventListener('input', draw);
cut.addEventListener('change', () => { fill(); draw(); });
document.querySelector('#save').addEventListener('click', () => {
  draw();
  const name = 'voxel-' + (cut.checked ? 'cut' : 'full') + '-' + angle.value + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
fill();
draw();
```

## 격자의 틈도 작품의 일부다

예제에서는 중심 간격을 1로 두고 정육면체의 한 변을 0.96으로 잡았다. 정면에서는 가느다란 줄눈 덕분에 도안을 한 칸씩 셀 수 있다. 한 변을 1로 늘리면 붙어 있는 정면들이 더 매끈한 색면처럼 읽히고, 0.75로 줄이면 청록색 바탕이 칸 사이로 깊이 들어온다. 큐브 개수는 그대로인데 전자는 덩어리, 후자는 점들의 집합에 가까워진다.

두 시점의 그림이 모두 읽힌다고 해서 내부까지 하나의 답으로 정해지지는 않는다. 어느 복셀을 빼더라도 같은 정면 칸과 같은 측면 칸을 다른 복셀이 각각 대신 채운다면 두 그림은 유지된다. 이 예제는 두 도안으로 허용되는 자리를 모두 채운 경우다. 나만의 변형을 만들 때는 정면과 측면을 저장해 두고, 비스듬한 시점에서 어떤 빈틈이 새로 생겼는지 함께 비교해 보자.

같은 정육면체를 여러 자리에 그리는 방식과 카메라 설정은 Three.js 공식 문서에서 확인할 수 있다. [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) · [Matrix4](https://threejs.org/docs/pages/Matrix4.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html)
