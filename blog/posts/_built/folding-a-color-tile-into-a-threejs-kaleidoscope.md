---
title: "한 칸씩 뒤집으면 바람개비가 꽃이 된다, Three.js 만화경"
description: "산호색과 옥색 조각 한 칸으로 바람개비와 꽃무늬를 인화한다. Three.js에서 회전과 반사를 나란히 만들고 AI가 짠 배열 규칙을 노란 점의 위치로 검산한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Folding a Color Tile into a Threejs Kaleidoscope"
author: 육대근
date created: 2027-01-02
date modified: 2027-01-02
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/mirror-rosette-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 한 칸씩 뒤집으면 바람개비가 꽃이 된다, Three.js 만화경

![떼어 놓은 색 조각 하나와 산호색·옥색 조각을 원형으로 맞댄 만화경의 개념 표지](images/mirror-rosette-cover.png)

원을 여덟 칸으로 나누고, 한 칸에 산호색 잎 하나와 가느다란 옥색 잎 하나를 놓는다. 그대로 돌려 찍으면 산호색 날이 원을 따라 다음 날을 가리킨다. 그런데 두 번째, 네 번째, 여섯 번째, 여덟 번째 칸에서만 조각을 뒤집으면 시선이 달라진다. 앞서가던 잎 두 장이 경계에서 마주 서고, 빙글 돌던 그림이 네 쌍의 꽃잎으로 읽힌다.

표지는 생성형 AI로 만든 아크릴 조각의 개념 이미지다. 아래 인화 네 장은 같은 꼭짓점 목록을 Three.js에서 직접 그려 저장했다. 제작하면서 AI에 맡길 일은 배열식의 초안을 짜는 것이다. 어느 색을 더 길게 뽑을지, 무늬가 돌아 보이는지 맞물려 보이는지는 원본 한 칸과 인화를 번갈아 보며 결정한다.

## 한 칸에 방향을 심는다

먼저 ‘원본 한 칸’을 연다. 오른쪽을 향한 수평선에서 반시계 방향으로 45도까지가 첫 부채꼴이다. 산호색 면은 넓게, 옥색 면은 뾰족하게 뻗는다. 작은 노란 점은 중심에서 3.2만큼 떨어진 자리에 놓고 칸 너비의 4분의 1만큼 돌린다. 점이 칸 한가운데 있으면 좌우로 뒤집어도 같은 자리에 남는다. 일부러 한쪽에 치우쳐 두면 이 점 하나로 어느 칸이 뒤집혔는지 읽을 수 있다.

![오른쪽 위 부채꼴 안에 놓인 넓은 산호색 잎과 뾰족한 옥색 잎, 한쪽에 치우친 노란 점](images/mirror-rosette-tile.png)

꼭짓점을 종이에 표시할 때는 가로·세로 대신 **중심에서의 거리와 칸 안에서의 위치**를 적는다. 위치를 `u`라 하면 0은 칸의 시작선, 1은 끝선이다. 이 좌표를 쓰면 45도짜리 조각을 30도 안에 다시 그릴 때도 꼭짓점을 하나씩 손으로 옮길 필요가 없다.

## 두 번째 노란 점은 어디로 갈까

AI에게 이렇게 요청해 보자. “한 바퀴를 같은 너비의 8칸으로 나눈다. 칸 번호는 0부터 시작하고 각도는 오른쪽에서 반시계 방향으로 잰다. 각 칸의 4분의 1 위치에 점을 찍어라. 모두 회전 복사한 경우와 홀수 번호 칸만 반사한 경우에 대해 첫 두 점의 각도를 계산해 줘. 두 번째 점이 어느 경계와 대칭인지도 설명해 줘.”

| 배열 | 0번 칸 | 1번 칸 | 두 점이 놓인 방식 |
| --- | ---: | ---: | --- |
| 회전 | 11.25도 | 56.25도 | 같은 방향으로 45도 이동 |
| 반사 | 11.25도 | 78.75도 | 45도 경계에서 각각 33.75도 떨어짐 |

‘8칸 회전’에서는 모든 칸에 `(i + u) * 45`를 쓴다. 산호색 면에서 바로 옆의 옥색 면으로 눈을 옮기면 같은 순서가 원을 따라 여덟 번 이어진다.

![여덟 칸 모두 같은 방향을 향해 원을 따라 회전하는 바람개비 인화](images/mirror-rosette-turn.png)

‘8칸 반사’에서는 홀수 번호 칸의 `u`만 `1 - u`로 바꾼다. 두 번째 점은 `(1 + 0.75) * 45`에 온다. AI가 반사를 `-u`로만 구현했다면 두 번째 점은 33.75도에 찍혀 첫 칸으로 넘어간다. 두 번째 점 하나로 반사식의 오류를 찾을 수 있다. 노란 점의 둘레를 따라가면 반사 인화에서는 이웃한 점 사이의 좁은 틈과 넓은 틈이 번갈아 나타난다.

![여덟 칸의 조각을 번갈아 반사하자 같은 색 잎들이 두 장씩 마주 선 만화경 인화](images/mirror-rosette-mirror.png)

## 색면에 얇은 두께를 주고 인화한다

아래 세 파일을 한 폴더에 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행하고 브라우저로 `http://localhost:8000/`을 연다. Three.js 0.187.0을 인터넷에서 불러오며 WebGL 2가 필요하다. 배열을 바꿔 보고 ‘PNG 저장’을 누르면 현재 무늬를 960×540픽셀로 얻는다.

**index.html**에는 네 가지 인화를 고르는 메뉴와 캔버스를 둔다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>색 조각의 만화경</title>
<style>
  * {box-sizing: border-box}
  body {max-width: 960px; margin: auto; background: #102a32; color: #fff0d0; font: 16px/1.5 system-ui}
  canvas {display: block; width: 100%; height: auto}
  fieldset {display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 10px}
  button, select {font: inherit}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas id="print" aria-label="비대칭 조각을 돌리거나 뒤집어 만든 원형 무늬"></canvas>
<fieldset><legend>인화할 배열</legend>
  <label>무늬 <select id="mode">
    <option value="tile">원본 한 칸</option><option value="turn">8칸 회전</option>
    <option value="mirror" selected>8칸 반사</option><option value="dense">12칸 반사</option>
  </select></label><button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs**는 한 칸 안의 위치를 실제 각도로 바꾼다. 반사 배열에는 짝수 칸을 쓴다. 마지막 칸과 첫 칸이 만나는 자리에서도 뒤집은 조각과 원래 조각이 이어져야 하기 때문이다.

```javascript
export function angleAt(index, u, count, mode) {
  if (!Number.isInteger(count) || count < 2 ||
      !Number.isInteger(index) || index < 0 || index >= count ||
      !Number.isFinite(u) || u < 0 || u > 1 ||
      !['turn', 'mirror'].includes(mode) || (mode === 'mirror' && count % 2 !== 0)) {
    throw new RangeError('칸 수, 번호, 위치와 배열 방식을 확인하세요.');
  }
  const fraction = mode === 'mirror' && index % 2 === 1 ? 1 - u : u;
  return (index + fraction) * 360 / count;
}

export function xy(radius, degrees) {
  const a = degrees * Math.PI / 180;
  return [radius * Math.cos(a), radius * Math.sin(a)];
}
```

**app.mjs**의 `pieces`가 재단 도안이다. 앞의 두 면이 산호색 잎, 다음 두 면이 옥색 잎, 마지막 작은 면이 밝은 결을 이룬다. 각 면을 얇게 밀어 올리고 모서리를 깎아 조명이 가장자리에 걸리도록 했다. 좌우 대칭은 꼭짓점의 배치에 적용된다. 조명은 한자리에 있으므로 양쪽 가장자리의 밝기가 조금씩 다르다.

```javascript
import * as THREE from 'three';
import {angleAt, xy} from './model.mjs';

const canvas = document.querySelector('#print');
const select = document.querySelector('#mode');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x102a32);
const camera = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 30);
camera.position.z = 12;
scene.add(new THREE.HemisphereLight(0xfff3df, 0x79aba6, 1.7));
const lamp = new THREE.DirectionalLight(0xffedcf, 2);
lamp.position.set(-3, 6, 8);
scene.add(lamp);
const motif = new THREE.Group();
scene.add(motif);
const ink = [0xed6d53, 0xc34443, 0x51bbba, 0x95d8c9, 0xffdfb4]
  .map(color => new THREE.MeshStandardMaterial({color, roughness: 0.7}));
const gold = new THREE.MeshBasicMaterial({color: 0xffcf45});
const rim = new THREE.MeshBasicMaterial({color: 0x508082});
for (const r of [0.47, 3.85, 3.96]) {
  scene.add(new THREE.Mesh(new THREE.RingGeometry(r, r+0.015, 192), rim));
}
// 한 꼭짓점은 [중심에서의 거리, 칸 안의 각도 비율]이다.
const pieces = [
  [[0.54,.54], [1.82,.12], [3.04,.08], [3.69,.50], [2.22,.36]],
  [[0.54,.54], [2.22,.36], [3.69,.50], [2.43,.57]],
  [[0.80,.62], [2.14,.62], [3.38,.90], [2.64,.95]],
  [[0.80,.62], [2.64,.95], [1.63,.86]],
  [[1.52,.47], [2.10,.39], [2.48,.46], [2.00,.51]]
];

function draw() {
  for (const mesh of [...motif.children]) {
    motif.remove(mesh);
    mesh.geometry.dispose();
  }
  const preset = select.value;
  const count = preset === 'dense' ? 12 : 8;
  const copies = preset === 'tile' ? 1 : count;
  const mode = preset === 'mirror' || preset === 'dense' ? 'mirror' : 'turn';
  for (let i = 0; i < copies; i++) {
    const point = (r, u) => xy(r, angleAt(i, u, count, mode));
    pieces.forEach((vertices, j) => {
      const path = new THREE.Shape(vertices.map(([r,u]) => new THREE.Vector2(...point(r,u))));
      const geometry = new THREE.ExtrudeGeometry(path, {
        depth: 0.06, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 1
      });
      motif.add(new THREE.Mesh(geometry, ink[j]));
    });
    const bead = new THREE.Mesh(new THREE.CircleGeometry(0.078, 32), gold);
    const [x,y] = point(3.2, 0.25);
    bead.position.set(x, y, 0.12);
    motif.add(bead);
  }
  renderer.render(scene, camera);
}
select.onchange = draw;
document.querySelector('#save').onclick = () => {
  draw();
  const link = document.createElement('a');
  link.download = 'rosette-' + select.value + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
};
draw();
```

‘12칸 반사’로 바꾸면 한 칸의 폭이 30도가 된다. 노란 점은 첫 두 칸에서 7.5도와 52.5도로 옮겨가고, 같은 반지름 안에 여섯 쌍의 잎이 찬다. 잎 수가 늘어날 때 바깥 고리를 키우면 밀도의 변화를 놓치기 쉽다. 두 인화를 같은 크기로 놓고 바탕색이 드러난 틈부터 비교해 보자.

![여섯 쌍의 가느다란 잎이 같은 바깥 고리를 채운 열두 칸 반사 인화](images/mirror-rosette-dense.png)

정면 카메라의 가로 폭은 16이다. 960픽셀 인화에서는 길이 1이 60픽셀이므로 노란 점들은 중심에서 192픽셀 떨어진 원 위에 놓인다. 네 PNG에서 점 29개의 노란 영역 중심을 구해 계산값과 대조했다. 두 위치 사이의 최대 거리는 0.13픽셀 미만이었다. 내 도안으로 바꿔 볼 때도 이 점은 한동안 남겨 두면 좋다. 회전과 반사가 맞는지 먼저 확인한 다음 산호색 잎의 끝만 늘여 보면, 구도가 달라진 이유를 색과 형태에서 찾을 수 있다.

사용한 Three.js 문서. [Shape](https://threejs.org/docs/pages/Shape.html) · [ExtrudeGeometry](https://threejs.org/docs/pages/ExtrudeGeometry.html) · [CircleGeometry](https://threejs.org/docs/pages/CircleGeometry.html) · [정사영 카메라](https://threejs.org/docs/pages/OrthographicCamera.html)
