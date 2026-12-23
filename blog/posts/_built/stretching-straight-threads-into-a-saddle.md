---
title: "곧은 실을 걸어 휘어진 면을 만드는 Three.js 실험"
description: "구릿빛 실 31가닥의 끝점 높이만 바꿔 평면을 안장 모양으로 비튼다. Three.js에서 청록색 실을 가로질러 걸고, AI가 제안한 좌표를 세 점으로 검산한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Stretching Straight Threads into a Saddle"
author: 육대근
date created: 2026-12-24
date modified: 2026-12-24
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/ruled-saddle-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 곧은 실을 걸어 휘어진 면을 만드는 Three.js 실험

![나무틀의 높낮이가 다른 모서리 사이로 구리색과 청록색 실을 팽팽하게 건 조각의 개념 이미지](images/ruled-saddle-cover.png)

팽팽하게 당긴 실 한 가닥은 곧다. 그런데 양쪽의 못을 하나씩 옮겨 가며 서른한 가닥을 걸면, 실 사이의 빈 공간에서 휘어진 윤곽이 나타난다. 이 윤곽을 화면에 그리려면 곡선이 몇 개나 필요할까? 이 실습의 답은 **직선 31개**다.

아래 세 장은 같은 Three.js 예제를 같은 카메라로 찍었다. 처음에는 실을 모두 같은 높이에 걸고, 다음에는 대각선으로 마주 보는 모서리 둘은 올리고 나머지 둘은 내린다. 마지막에 청록색 실을 다른 방향으로 걸면 멀리서도 면의 비틀림을 읽을 수 있다. 맨 위의 나무틀 표지는 GPT Image 2로 만든 개념 이미지다. 실제 예제에서는 지지대를 생략해 실의 기울기만 남겼다.

## 양쪽 끝의 높이를 반대로 바꾼다

![같은 높이에 나란히 걸려 납작한 사각형을 이루는 구릿빛 직선 31개](images/ruled-saddle-flat.png)

바닥에 정사각형을 그리고 왼쪽에서 오른쪽으로 가는 좌표를 x, 뒤에서 앞으로 가는 좌표를 z라 하자. 둘 다 −1에서 1까지 쓴다. 높이 y를 정하는 규칙은 `y = h × x × z`다. 손잡이로 바꾸는 값 h가 0이면 어느 못의 높이든 0이다. 이때는 위 사진처럼 납작한 실판이 보인다.

h를 0.8로 바꾸고, x가 0.4인 실 하나만 따라가 보자. 뒤쪽 끝(z = −1)은 높이 −0.32, 앞쪽 끝(z = 1)은 0.32다. 실이 중간을 지나갈 때 높이는 정확히 0이다. 왼쪽으로 옮겨 x가 −0.4인 실을 따라가면 이번에는 뒤쪽이 높고 앞쪽이 낮다. 실마다 기울기가 다르지만 각 실의 양끝은 한 번의 직선으로 이을 수 있다. x가 0인 가운데 실은 손잡이를 끝까지 올려도 수평으로 남는다.

![비틀림 0.8에서 서로 다른 기울기의 곧은 실들이 모여 한쪽 가장자리 안에 오목한 윤곽이 나타난 모습](images/ruled-saddle-warp.png)

이 면의 이름은 **쌍곡포물면**이다. 단면을 자르는 방향에 따라 인상이 달라진다. 두 대각선을 따라가면 한쪽에서는 위로 열린 포물선이, 다른 쪽에서는 아래로 열린 포물선이 나온다. x 또는 z를 고정하고 건너가면 곧은 선이다. 그래서 화면에 보이는 실 하나를 끝까지 눈으로 따라가는 일과, 한 걸음 물러나 조각 전체를 보는 일이 서로 다른 경험이 된다.

## AI에 끝점과 반례를 함께 청한다

코드를 부탁할 때 “곡면을 만들어 줘”라고만 하면 잘게 나눈 삼각형으로 면을 채우는 답도 맞는다. 이번 작품에서 보이고 싶은 것은 줄과 줄 사이의 틈이다. AI에는 다음처럼 실제로 검사할 수 있는 일을 맡긴다.

> x와 z가 −1에서 1인 정사각형에 실을 건다. 높이는 h × x × z다. x를 고정한 실과 z를 고정한 실의 양 끝점을 각각 써 줘. h = 0.8일 때 x = 0.4인 실의 양쪽 끝과 중점도 구해 줘. 양끝 높이의 부호를 같게 쓰면 어디서 틀리는지 보여 줘.

답에 나온 두 끝이 모두 0.32라면 뒤쪽 모서리에서 이미 식에 맞지 않는다. 중점도 높이 0을 지나지 못한다. 이처럼 작은 수로 한 가닥을 먼저 확인하면 실 수를 늘린 뒤 엉킨 화면을 보고 수식을 짐작할 필요가 없다. AI는 좌표식과 검사 사례를 작성하는 데 쓰고, 화면에 남길 두 색과 실의 밀도는 직접 고른다. 아래 장면은 같은 입력에서 늘 같은 좌표를 그린다.

## 같은 규칙을 가로로 한 번 더 건다

![구리색 실을 청록색 실 31개가 가로질러 비틀린 격자와 안장 윤곽이 함께 보이는 모습](images/ruled-saddle-cross.png)

이제 가로실을 더해 두 모습을 비교해 보자. 첫 묶음은 x를 고정하고 z를 바꿨다. 두 번째 묶음은 z를 고정하고 x를 바꾼다. 두 색의 실이 바닥 좌표 (0.4, −0.4)에서 만나면 두 식 모두 높이 −0.128를 돌려준다(h = 0.8). 물리적인 직물처럼 위아래로 엮는 처리는 없고, 같은 수학적 표면에서 교차한다. 따뜻한 색 하나만 켜면 선들이 만든 윤곽이 잘 보이고, 찬색을 더하면 시선이 격자의 교차점을 따라 움직인다.

### 브라우저에서 실을 걸어 보기

빈 폴더에 아래 세 파일을 각 이름으로 저장한다. 터미널에서 그 폴더를 열고 `python3 -m http.server 8000`을 실행한 뒤 브라우저로 `http://localhost:8000`에 접속한다. WebGL 2를 지원하는 브라우저와 Three.js 모듈을 처음 가져올 인터넷 연결이 필요하다. 예제는 Three.js 0.187.0으로 실행했다.

**index.html** — 손잡이는 높이를 바꾸고 체크 상자는 두 번째 실 묶음을 켠다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>곧은 실로 만든 안장면</title>
<style>
  * { box-sizing: border-box }
  body { margin: auto; max-width: 900px; font: 16px/1.5 system-ui; color: #eae6db; background: #11232d }
  canvas { display: block; width: 100%; height: auto }
  fieldset { margin: 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px }
  button { font: inherit }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="두 방향의 직선이 만드는 안장 모양 실 조각"></canvas>
<fieldset>
  <legend>실 걸기</legend>
  <label>비틀림 <input id="twist" type="range" min="0" max="100" value="80"></label>
  <label><input id="cross" type="checkbox" checked> 가로실 추가</label>
  <output id="state" aria-live="polite"></output>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs** — 한 가닥은 점 두 개다. 맨 처음과 마지막 실이 사각형 가장자리에 걸리도록 간격을 실 개수에서 하나 뺀 값으로 나눈다.

```javascript
export function point(u, v, height) {
  return [u, height * u * v, v];
}

export function threads(count, height, family) {
  if (!Number.isInteger(count) || count < 2 || !Number.isFinite(height)) {
    throw new RangeError('실 개수와 높이를 확인하세요.');
  }
  if (family !== 'warp' && family !== 'weft') {
    throw new RangeError('실 방향을 확인하세요.');
  }
  return Array.from({length: count}, (_, i) => {
    const t = -1 + 2 * i / (count - 1);
    return family === 'warp'
      ? [point(t, -1, height), point(t, 1, height)]
      : [point(-1, t, height), point(1, t, height)];
  });
}
```

**app.mjs** — `LineSegments`는 정점 두 개씩을 독립된 선분으로 그린다. 한 실의 끝에서 다음 실의 시작으로 건너가는 대각선이 생기지 않는다. 정사영 카메라는 가까운 쪽을 확대하지 않아 두 색의 간격을 비교하기 좋다.

```javascript
import * as THREE from 'three';
import { threads } from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(900, 600, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11232d);
const camera = new THREE.OrthographicCamera(-2.25, 2.25, 1.5, -1.5, 0.1, 30);
camera.position.set(1.9, 1.7, 3.5);
camera.lookAt(0, 0, 0);

const twist = document.querySelector('#twist');
const cross = document.querySelector('#cross');
const layers = ['warp', 'weft'].map((family, i) => {
  const material = new THREE.LineBasicMaterial({color: i === 0 ? 0xffac71 : 0x65dddc});
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), material);
  scene.add(lines);
  return {family, lines};
});

function draw() {
  const h = Number(twist.value) / 100;
  for (const {family, lines} of layers) {
    const pairs = threads(31, h, family);
    const vertices = pairs.flat().map(p => new THREE.Vector3(...p));
    lines.geometry.setFromPoints(vertices);
    lines.geometry.computeBoundingSphere();
    lines.visible = family === 'warp' || cross.checked;
  }
  document.querySelector('#state').value =
    '높이 ' + h.toFixed(2) + ' · 실 ' + (cross.checked ? 62 : 31) + '가닥';
  renderer.render(scene, camera);
}
twist.addEventListener('input', draw);
cross.addEventListener('change', draw);
document.querySelector('#save').addEventListener('click', () => {
  draw();
  const filename = 'saddle-' + twist.value + '-' + (cross.checked ? 'two' : 'one') + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
draw();
```

예제를 열면 비틀림 0.80, 실 62가닥에서 시작한다. 가로실을 끄고 손잡이를 0까지 내리면 첫 그림, 다시 80까지 올리면 둘째 그림이다. 가로실을 켜면 셋째 그림으로 돌아온다. 세 상태를 PNG로 저장해 확인했다. 출력은 각각 900×600픽셀이며, 390픽셀 너비의 화면에서는 같은 그림이 화면 폭에 맞춰 표시된다.

다른 인상을 내려면 먼저 실의 **간격**을 바꿔 보자. 예제의 `threads(31, h, family)`에서 31을 11로 줄이고 가닥 수 표시도 한 방향 11, 두 방향 22로 맞춘다. 몇 걸음 떨어져 가느다란 윤곽만 보이고 싶은지, 가까이서 각 실의 시작과 끝을 짚을 수 있게 하고 싶은지에 따라 필요한 밀도가 달라진다. 높이를 바꾸기 전에 실 사이로 보이는 바탕을 먼저 살펴보자.

선분을 묶는 방식과 카메라의 투영 규칙은 Three.js 공식 문서에서 확인할 수 있다. [LineSegments](https://threejs.org/docs/pages/LineSegments.html) · [BufferGeometry](https://threejs.org/docs/pages/BufferGeometry.html) · [LineBasicMaterial](https://threejs.org/docs/pages/LineBasicMaterial.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html)
