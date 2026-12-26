---
title: "안개가 마지막 세 문을 지우는 순간, Three.js로 만드는 다섯 겹의 복도"
description: "같은 크기의 주황색 문틀 다섯 개를 세우고 안개의 끝 거리만 바꾼다. Three.js에서 어떤 문이 배경색에 잠길지 AI와 먼저 예측한 뒤, 세 장의 PNG에서 실제 색을 확인한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Letting Five Doorways Disappear into Fog"
author: 육대근
date created: 2026-12-27
date modified: 2026-12-27
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/fog-gates-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 안개가 마지막 세 문을 지우는 순간, Three.js로 만드는 다섯 겹의 복도

![짙은 청록색 전시장에 늘어선 주홍색 문틀들이 안쪽으로 갈수록 안개에 묻히는 개념 이미지](images/fog-gates-cover.png)

화면 한가운데 작은 사각형이 보인다. 그 둘레에 조금 더 큰 사각형, 그 바깥에 다시 한 겹. 눈으로 다섯 겹을 세고 손잡이를 왼쪽으로 밀면, 맨 앞의 주황색 테두리는 그대로인데 복도 끝에 있던 문 세 개가 사라진다. 카메라는 한 발도 움직이지 않았다.

이번에 만들 장면은 색 두 개와 문틀 다섯 개로 충분하다. 먼저 원근감만 있는 그림을 만들고, **어느 깊이에서부터 물체의 색이 배경과 구별되지 않을지** 정한다. 표지는 GPT Image 2로 만든 전시 개념 이미지다. 아래 세 그림은 같은 카메라와 같은 문틀을 두고 Three.js 예제에서 직접 저장했다.

## 안개를 끄고 먼저 다섯 겹을 센다

![안개를 끈 화면. 크기가 다른 주황색 직사각형 다섯 개가 같은 선명도로 겹쳐 있다](images/fog-gates-clear.png)

실제 장면에서 문은 모두 가로 3.8, 세로 2.7로 크기가 같다. 카메라는 음의 z축을 정면으로 보고, 문은 깊이 4, 6, 8, 10, 12에 놓인다. 원근 카메라를 썼으므로 깊이 12에 있는 문은 깊이 4에 있는 문의 약 3분의 1 너비로 찍힌다. 안개를 꺼도 문 다섯 개가 서로 다른 크기로 보이는 까닭이다.

반면 색은 다섯 개 모두 같다. 조명의 방향과 세기가 색에 끼어들지 않게 `MeshBasicMaterial` 하나를 공유한다. 카메라는 중심에서 왼쪽으로 0.65만큼 옮겼다. 그러면 가장 가까운 문과 가장 먼 문 사이의 여백이 좌우에 똑같이 남지 않는다. 그 작은 어긋남만으로도 도형 과녁보다는 누군가 비켜 서서 본 통로에 가까워진다.

## 마지막 문이 보이는 거리와 사라지는 거리

![안개 끝이 16인 화면. 가까운 문은 주황색이고 먼 문으로 갈수록 채도가 낮아져 안쪽 윤곽이 희미해진다](images/fog-gates-long.png)

Three.js의 `Fog`에는 두 경계가 있다. 이 장면의 시작 깊이인 4까지는 문이 원래 색을 유지한다. 끝 깊이에 닿으면 문은 안개색과 완전히 섞인다. **안개색과 배경색을 같은 값으로 정해야** 완전히 섞인 문이 빈 배경 속으로 사라진다. 먼 문이 다른 색 띠로 남기를 원한다면 두 색을 다르게 주는 것만으로도 결과가 바뀐다.

끝을 16으로 두면 깊이 12의 마지막 문도 약간의 주황색을 간직한다. 끝을 8로 당기면 세 번째 문이 정확히 끝 경계에 걸리고, 그 뒤의 두 문도 같은 색이 된다. 첫 번째 문은 시작 경계에 있어 여전히 선명하다. 두 번째 문은 시작과 끝의 한가운데인 깊이 6에 있어서 문 색과 안개색이 절반씩 섞인다.

![안개 끝이 8인 화면. 주황색 바깥 문과 갈색에 가까운 두 번째 문만 배경에서 구별된다](images/fog-gates-short.png)

이 상태에서 **안개 켜기**의 체크를 한 번 풀어 보자. 사라진 세 문이 정확히 원래 자리에 돌아온다. 카메라가 그리는 범위는 깊이 40까지로 고정돼 있다. 안개의 끝을 움직일 때 바뀐 것은 색뿐이다. 사진의 초점을 흐리게 한 것처럼 윤곽이 번지지도 않는다. 끝 거리 8의 그림에서 두 번째 문 안쪽이 텅 빈 파란 방처럼 느껴진다면, 색 차이만으로 방의 길이를 바꾼 셈이다.

### AI에는 두 번째 문과 세 번째 문을 먼저 묻는다

코드를 만들기 전에 AI에 다음처럼 요청해 보자. 그림 전체의 분위기를 설명하는 대신, 두 설정을 가르는 가장 작은 차이를 묻는다.

> 카메라는 음의 z축을 정면으로 바라본다. 다섯 문틀의 카메라 깊이는 4, 6, 8, 10, 12다. Three.js의 Fog를 쓰고 배경색은 안개색과 같다. 시작 4, 끝 8일 때 깊이 6과 8의 문은 각각 어떻게 보일까? 끝을 16으로 바꾸면 가장 먼 문이 완전히 사라지는지도 설명해 줘. 문 크기나 카메라 클리핑 범위는 바꾸지 마.

검산할 때는 카메라에서 문 모서리까지 줄자로 잰 사선 거리와 **보는 방향을 따라 잰 깊이**를 구분한다. 이 예제의 문은 카메라와 평행한 납작한 면이라서 한 문의 모든 점이 같은 깊이에 있다. 카메라가 옆으로 조금 비켜 있어도 같은 문 안에서 왼쪽과 오른쪽의 안개 농도가 갈라지지 않는다.

중간 농도까지 예측하려면 Three.js r187이 쓰는 부드러운 보간을 적용한다. 시작부터 끝까지의 진행률을 0과 1 사이로 제한한 값을 u라 하면, 안개색의 비중은 `u² × (3 − 2u)`다. 시작 4, 끝 16에서 깊이 8의 진행률은 1/3이고 실제 비중은 7/27이다. 단순히 “거리가 3분의 1이니 색도 3분의 1”이라고 답하면 여기서 차이가 난다. 아래 예제의 수식은 문 개수를 표시하고 결과를 검사하는 데 쓴다. 화면의 안개 자체는 Three.js가 그린다. [r187 안개 혼합 코드](https://github.com/mrdoob/three.js/blob/r187/src/renderers/shaders/ShaderChunk/fog_fragment.glsl.js) · [r187 깊이 계산 코드](https://github.com/mrdoob/three.js/blob/r187/src/renderers/shaders/ShaderChunk/fog_vertex.glsl.js)

## 고정한 카메라에서 세 장을 저장한다

빈 폴더에 다음 세 파일을 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행하고 WebGL 2를 지원하는 브라우저로 `http://localhost:8000`을 연다. Three.js 0.187.0을 사용하며 CDN에서 모듈을 받으려면 인터넷 연결이 필요하다.

**index.html** — 안개를 켜고 끄는 상자와 끝 거리를 조절하는 손잡이를 둔다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>다섯 겹의 복도</title>
<style>
  * { box-sizing: border-box }
  body { max-width: 960px; margin: auto; font: 16px/1.5 system-ui; color: #f5e8d2; background: #233849 }
  canvas { display: block; width: 100%; height: auto }
  fieldset { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 12px }
  input, button { font: inherit }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="푸른 배경 속으로 겹겹이 물러나는 주황색 문틀 다섯 개"></canvas>
<fieldset>
  <legend>복도의 가시거리</legend>
  <label><input id="enabled" type="checkbox" checked> 안개 켜기</label>
  <label>안개 끝 <input id="end" type="range" min="6" max="18" value="16"></label>
  <output id="state" aria-live="polite"></output>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs** — 깊이 다섯 개와 시작값을 한곳에 둔다. 개수는 색이 배경과 완전히 같아지는 수학적 경계로 센다. 전시장 밝기나 관객의 시력에 따라 실제로 구별해 낼 수 있는 문은 더 적을 수 있다.

```javascript
export const depths = [4, 6, 8, 10, 12];
export const fogStart = 4;

// Three.js r187의 Fog 혼합률을 화면 표시용으로 계산한다.
export function fogWeight(depth, end) {
  if (!Number.isFinite(depth) || !Number.isFinite(end) || end <= fogStart) {
    throw new RangeError('깊이와 안개 끝 값을 확인하세요.');
  }
  const u = Math.max(0, Math.min(1, (depth - fogStart) / (end - fogStart)));
  return u * u * (3 - 2 * u);
}

export function remainingGates(end, enabled) {
  return depths.filter(d => !enabled || fogWeight(d, end) < 1).length;
}
```

**app.mjs** — 가로 띠와 세로 띠를 조합해 가운데가 빈 문을 만든다. 그림을 저장할 때는 버튼을 누른 순간의 끝값을 파일명에 담는다.

```javascript
import * as THREE from 'three';
import {depths, fogStart, remainingGates} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(960, 540, false);
const scene = new THREE.Scene();
const sky = 0x233849;
scene.background = new THREE.Color(sky);
const fog = new THREE.Fog(sky, fogStart, 16);
const camera = new THREE.PerspectiveCamera(45, 960/540, 0.1, 40);
camera.position.set(-0.65, 0.12, 0);

const width = 3.8, height = 2.7, bar = 0.14;
const horizontal = new THREE.PlaneGeometry(width, bar);
const vertical = new THREE.PlaneGeometry(bar, height - 2 * bar);
const paint = new THREE.MeshBasicMaterial({color: 0xff9866});
function strip(geometry, x, y, depth) {
  const mesh = new THREE.Mesh(geometry, paint);
  mesh.position.set(x, y, -depth);
  scene.add(mesh);
}
for (const d of depths) {
  for (const sign of [-1, 1]) {
    strip(horizontal, 0, sign * (height - bar) / 2, d);
    strip(vertical, sign * (width - bar) / 2, 0, d);
  }
}
const enabled = document.querySelector('#enabled');
const end = document.querySelector('#end');
function draw() {
  fog.far = Number(end.value);
  scene.fog = enabled.checked ? fog : null;
  const count = remainingGates(fog.far, enabled.checked);
  document.querySelector('#state').value =
    '끝 ' + fog.far + ' · 배경색에 완전히 섞이기 전의 문 ' + count + '개';
  renderer.render(scene, camera);
}
enabled.addEventListener('change', draw);
end.addEventListener('input', draw);
document.querySelector('#save').addEventListener('click', () => {
  draw();
  const name = 'gates-' + (enabled.checked ? end.value : 'clear') + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.download = name;
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
draw();
```

안개를 끈 상태, 끝이 16인 상태, 끝이 8인 상태를 각각 PNG로 저장해 보자. 실습에서 내보낸 960×540 이미지의 위쪽 가로 띠 가운데를 비교했다. 깊이 6인 문의 RGB는 차례로 (255, 152, 102), (239, 145, 100), (145, 104, 88)이었다. 마지막 설정에서 깊이 8, 10, 12의 같은 지점을 찍으면 셋 다 배경과 같은 (35, 56, 73)이 나온다.

전시장에서는 맨 뒤 문을 보며 손잡이를 조절해 보자. 관객이 가까이 다가가야 다섯 번째 윤곽을 발견하게 할 것인지, 아무리 보아도 세 번째 문 뒤에는 빈 색만 남길 것인지. 이 복도의 길이는 이미 놓인 문에 색을 얼마만큼 남기느냐에 달려 있다.

사용한 속성과 도형은 Three.js 공식 문서에서 확인할 수 있다. [Fog](https://threejs.org/docs/pages/Fog.html) · [PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html) · [PlaneGeometry](https://threejs.org/docs/pages/PlaneGeometry.html) · [MeshBasicMaterial](https://threejs.org/docs/pages/MeshBasicMaterial.html)
