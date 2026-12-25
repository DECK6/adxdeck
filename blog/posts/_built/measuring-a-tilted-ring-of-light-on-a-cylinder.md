---
title: "선처럼 보이는 고리, Three.js로 원통 단면의 지름 재기"
description: "원통에 감긴 주황색 고리가 한쪽 화면에서는 가느다란 선으로, 다른 쪽에서는 타원으로 보인다. Three.js로 같은 단면을 두 시점에 그리고, AI가 제안한 좌표식으로 긴 지름이 얼마나 늘어나는지 검산한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Measuring a Tilted Ring of Light on a Cylinder"
author: 육대근
date created: 2026-12-26
date modified: 2026-12-26
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/cylinder-cut-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 선처럼 보이는 고리, Three.js로 원통 단면의 지름 재기

![어두운 전시 공간에 세운 투명한 원통. 벽을 따라 주황색 빛이 비스듬한 고리를 이룬다](images/cylinder-cut-cover.png)

각도 손잡이를 30° 근처로 옮기면 원통에 두른 주황색 고리가 가느다란 선처럼 보인다. 그런데 바로 옆 화면에는 같은 고리가 좌우로 넉넉한 타원으로 남아 있다. 무슨 일이 일어났을까?

왼쪽은 조각 앞에 서서 본 풍경이고, 오른쪽은 잘린 면을 꺼내 책상 위에 놓고 수직으로 내려다본 도면이다. 두 화면은 하나의 좌표식을 쓴다. 이 실습에서는 원통의 표면과 가상의 절단면이 만나는 자리만 밝은 선으로 그린다. 맨 위 표지는 GPT Image 2로 만든 개념 이미지이고, 아래 세 장은 각도만 바꿔 같은 Three.js 예제에서 저장했다.

## 원통의 폭은 그대로 두고 높이만 바꾼다

![0도. 왼쪽의 수평 고리는 납작하게 보이지만 오른쪽 단면도에서는 가로와 세로가 같은 원이다](images/cylinder-cut-level.png)

수직으로 선 원통의 반지름을 1로 둔다. 바닥이 x와 z축, 높이가 y축이다. 원통 벽을 한 바퀴 돌 때의 각도를 θ라 하면 바닥 위치는 `x = cos θ`, `z = sin θ`다. 이 두 값을 그대로 두면 모든 점이 원통 벽에 머문다.

이제 수평면에서 α만큼 기울인 판을 상상하자. 판은 z축을 경첩 삼아 돌아가며, 오른쪽(x가 양수인 쪽)이 올라간다. 그 위에 있는 점의 높이는 `y = x × tan α`다. 원통과 판이 만나는 선을 얻으려면 원 위의 각 점에 이 높이만 주면 된다. 한 바퀴를 다 돈 점은 처음 높이로 돌아온다. 손잡이를 올릴 때 빛의 끝이 원통 위를 타고 올라가 버린다면, 회전각이 커질수록 높이가 누적되는 나선을 그린 셈이다.

## 카메라를 믿기 어려운 순간에 도면을 붙인다

![30도. 왼쪽 원통에서는 고리의 앞뒤가 거의 포개져 사선 하나처럼 보인다. 오른쪽에서는 가로가 조금 긴 타원이다](images/cylinder-cut-middle.png)

30°에서 왼쪽 고리가 유난히 얇아지는 것은 카메라가 절단면을 거의 옆에서 보기 때문이다. 실제로 길이가 사라졌는지는 원통의 양옆을 짚어 보면 알 수 있다. x가 −1인 점에서 x가 1인 점까지 바닥을 따라 잰 거리는 늘 2다. 그러나 두 점의 높이 차이는 `2 × tan α`다. 줄자를 양 끝점 사이에 곧게 당기면 빗변을 재게 된다. 그 길이, 곧 **긴 지름은 2 / cos α**다. z축을 따라 마주 보는 두 점은 처음부터 높이 0에 그대로 있어 **짧은 지름은 2**다. 여기서 지름은 빛 선의 중심을 기준으로 잰다.

오른쪽 그림은 카메라로 왼쪽 화면을 잡아 늘린 결과가 아니다. 기울어진 판을 따라 오른쪽 위를 향하는 단위 방향은 `(cos α, sin α, 0)`다. 공간의 점을 이 방향으로 재면 도면의 가로 좌표 `u = x × cos α + y × sin α`가 된다. 세로 좌표 v에는 z를 그대로 쓴다. 판 위에서 잰 거리를 보존한 채 종이 위의 두 좌표로 옮기는 방법이다.

![60도. 왼쪽 주황색 고리는 위아래로 길게 서고, 오른쪽 단면도는 가로 지름이 세로의 두 배인 타원이 된다](images/cylinder-cut-steep.png)

60°에서는 긴 지름이 4, 짧은 지름이 2다. 손잡이를 천천히 움직이며 왼쪽 고리가 가장 얇아지는 순간을 골라 보자. 왼쪽만 보여 주면 관객은 고리가 접혔다 펴진다고 느낄 수 있다. 오른쪽 도면까지 나란히 걸면 그때에도 타원은 계속 넓어지고 있었다는 사실이 보인다.

### AI에는 그림보다 먼저 두 끝점을 요청한다

AI가 회전행렬을 제안하면 결과부터 렌더링하기 쉽다. 하지만 이미 만든 수평 원을 통째로 회전시키면 원의 실제 지름은 2로 남고, 대부분의 점이 원통 벽에서 떨어진다. 여기서 원하는 것은 고정된 원통을 다른 각도의 평면으로 잘랐을 때의 새 교선이다. 다음처럼 **고정할 조건**과 **틀릴 수 있는 값**을 함께 물어본다.

> 반지름 1인 수직 원통과 평면 y = x × tan α의 교선을 그릴 거야. 원통 조건 x² + z² = 1을 유지하면서 한 바퀴 돌아 제자리로 오는 좌표식을 써 줘. α = 60°에서 x = −1과 x = 1인 두 점의 높이를 각각 계산하고, 두 점 사이의 거리도 구해 줘. 원 자체를 회전시킨 방식이 왜 맞지 않는지 한 점으로 확인해 줘.

두 높이는 각각 −√3, √3이고, 두 점은 4만큼 떨어져 있어야 한다. 처음 점 (1, 0, 0)을 z축 주위로 60°만큼 단순 회전한 답에서는 x가 0.5가 된다. z는 여전히 0이라서 원통 조건의 왼쪽 값이 0.25다. 화면에서 얼핏 비슷한 고리가 나와도 이 한 점이면 두 방식을 구분할 수 있다. AI에는 식과 반례를 맡기고, 어느 시점에서 고리를 일부러 가늘게 보일지는 카메라를 움직여 결정한다.

## 두 화면을 같은 손잡이로 움직이기

빈 폴더에 아래 세 파일을 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행한 뒤 WebGL 2를 지원하는 브라우저로 `http://localhost:8000`을 연다. 예제는 Three.js 0.187.0을 사용하며 모듈을 처음 불러올 인터넷 연결이 필요하다.

**index.html** — 각도 손잡이와 지름 표시, 두 화면을 한 장으로 저장하는 버튼을 둔다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>원통과 단면</title>
<style>
  * { box-sizing: border-box }
  body { max-width: 960px; margin: auto; color: #f1e7d5; background: #142b36; font: 16px/1.5 system-ui }
  header { display: grid; grid-template-columns: 1fr 1fr; text-align: center; padding: 8px 0 }
  canvas { display: block; width: 100%; height: auto }
  fieldset { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 12px }
  input, button { font: inherit }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<header><span>원통 위의 고리</span><span>단면의 실제 비율</span></header>
<canvas aria-label="왼쪽은 원통 위 단면선, 오른쪽은 그 선을 정면에서 본 단면도"></canvas>
<fieldset>
  <legend>단면 기울이기</legend>
  <label>각도 <input id="tilt" type="range" min="0" max="60" value="30"></label>
  <output id="state" aria-live="polite"></output>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs** — t는 한 바퀴를 0에서 1로 표시한 값이다. 공간의 좌표와 도면의 좌표를 같이 반환해 같은 점을 두 번 다른 방식으로 계산하는 일을 줄인다.

```javascript
export function section(t, degrees) {
  const a = degrees * Math.PI / 180;
  const turn = 2 * Math.PI * t;
  const x = Math.cos(turn);
  const z = Math.sin(turn);
  const y = x * Math.tan(a);
  const u = x * Math.cos(a) + y * Math.sin(a);
  return {x, y, z, u, v: z};
}

export function axes(degrees) {
  return {major: 2 / Math.cos(degrees * Math.PI / 180), minor: 2};
}
```

**app.mjs** — 얇은 관을 닫힌 곡선에 따라 만들고, 한 캔버스를 두 영역으로 나눈다. 왼쪽 원통의 옆줄은 앞뒤가 모두 보이는 철사 모형이다. 오른쪽 축 위의 선 굵기까지 포함해 픽셀로 재면 표시된 지름보다 약간 크게 나온다.

```javascript
import * as THREE from 'three';
import {section, axes} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
const width = 480, height = 540;
renderer.setSize(width * 2, height, false);
renderer.setScissorTest(true);
const spatial = new THREE.Scene(), drawing = new THREE.Scene();
spatial.background = new THREE.Color(0x142b36);
drawing.background = new THREE.Color(0xf1e7d5);

function camera(x, y, z) {
  const h = 2.55, w = h * width / height;
  const c = new THREE.OrthographicCamera(-w, w, h, -h, 0.1, 30);
  c.position.set(x, y, z);
  c.lookAt(0, 0, 0);
  return c;
}
const oblique = camera(3, 1.8, 6);
const straight = camera(0, 0, 6);

function guide(scene, points, color) {
  const geometry = new THREE.BufferGeometry().setFromPoints(
    points.map(p => new THREE.Vector3(...p))
  );
  scene.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({color})));
}
for (const end of [-1.9, 1.9]) {
  const rim = Array.from({length: 97}, (_, i) => {
    const {x, z} = section(i / 96, 0);
    return [x, end, z];
  });
  guide(spatial, rim, 0x85a4ad);
}
for (let i = 0; i < 16; i++) {
  const {x, z} = section(i / 16, 0);
  guide(spatial, [[x,-1.9,z], [x,1.9,z]], 0x42616c);
}
guide(drawing, [[-2.15,0,-0.1], [2.15,0,-0.1]], 0xb9ad98);
guide(drawing, [[0,-1.25,-0.1], [0,1.25,-0.1]], 0xb9ad98);

class Cut extends THREE.Curve {
  constructor(degrees, flat) {
    super();
    this.degrees = degrees;
    this.flat = flat;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const p = section(t, this.degrees);
    return this.flat ? target.set(p.u, p.v, 0) : target.set(p.x, p.y, p.z);
  }
}
const rings = [spatial, drawing].map((scene, i) => {
  const material = new THREE.MeshBasicMaterial({color: i === 0 ? 0xff8359 : 0x9e3929});
  const ring = new THREE.Mesh(new THREE.BufferGeometry(), material);
  scene.add(ring);
  return ring;
});
function render() {
  for (const [i, scene, c] of [[0, spatial, oblique], [1, drawing, straight]]) {
    renderer.setViewport(i * width, 0, width, height);
    renderer.setScissor(i * width, 0, width, height);
    renderer.render(scene, c);
  }
}
const tilt = document.querySelector('#tilt');
function update() {
  const a = Number(tilt.value);
  rings.forEach((ring, i) => {
    ring.geometry.dispose();
    ring.geometry = new THREE.TubeGeometry(new Cut(a, i === 1), 192, 0.022, 8, true);
  });
  const {major, minor} = axes(a);
  document.querySelector('#state').value =
    a + '° · 긴 지름 ' + major.toFixed(2) + ' · 짧은 지름 ' + minor.toFixed(2);
  render();
}
tilt.addEventListener('input', update);
document.querySelector('#save').addEventListener('click', () => {
  render();
  const name = 'cylinder-cut-' + tilt.value + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
update();
```

처음은 30°다. 0°, 30°, 60°에서 차례로 저장해 보면 긴 지름 표시는 2.00, 2.31, 4.00으로 바뀌고 짧은 지름 표시는 2.00에 머문다. 실제로 저장한 960×540 PNG에서 오른쪽 고리의 색이 차지한 폭은 차례로 216, 248, 428픽셀이었고 세로는 모두 216픽셀이었다. 화면에 찍힌 외곽과 수학식으로 잰 중심선 사이에 선 굵기만큼 차이가 난다.

전시용 장면을 만들 때는 카메라 위치부터 바꿔 보자. `camera(3, 1.8, 6)`의 두 번째 값을 올리면 왼쪽 고리의 앞뒤가 겹치는 각도가 달라진다. 오른쪽 도면은 그대로다. 이 작은 차이를 이용하면 같은 물체를 측정하는 화면과 그 물체가 사라지는 듯 보이는 화면을 한 작품 안에 둘 수 있다.

곡선을 따라 관을 만드는 방법과 한 캔버스를 나누는 API는 Three.js 공식 문서에서 확인할 수 있다. [Curve](https://threejs.org/docs/pages/Curve.html) · [TubeGeometry](https://threejs.org/docs/pages/TubeGeometry.html) · [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html)
