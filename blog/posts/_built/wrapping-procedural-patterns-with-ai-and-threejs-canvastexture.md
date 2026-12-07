---
title: "점무늬를 입체에 감는 법, AI와 Three.js CanvasTexture"
description: "Canvas에서 만든 점무늬를 Three.js 원기둥에 감는 제작 실습이다. AI 구현 명세와 전체 코드, 반복 밀도별 실제 PNG를 비교하며 UV·색 공간·이음새와 해상도의 차이를 설명한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Wrapping Procedural Patterns with AI and Threejs Canvastexture"
author: 육대근
date created: 2026-12-08
date modified: 2026-12-08
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/canvas-wrap-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 점무늬를 입체에 감는 법, AI와 Three.js CanvasTexture

![파란 점무늬의 반복 밀도가 다른 두 크림색 원기둥을 나란히 놓은 개념 표지](images/canvas-wrap-cover.png)

*GPT Image 2로 만든 개념 표지다. 예제에서는 원기둥 하나의 무늬를 바꾸며, 표지의 두 물체 배치와 바닥 그림자는 포함하지 않는다. 아래 비교 이미지는 실제 Three.js 코드에서 저장했다.*

평면에 그린 점 하나는 단순하다. 그 점을 반복해 원기둥에 감으면, 정면에서는 둥글게 보이던 무늬가 가장자리로 갈수록 좁아지고, 뒤편으로 사라진다. 같은 그림이 입체의 방향과 조명을 만나 표면의 리듬이 되는 것이다.

이번에는 크림색 바탕에 파란 점 하나를 그린 작은 타일을 만든다. 그 타일을 원기둥 옆면에 둘레 방향으로 여덟 번, 높이 방향으로 네 번 반복한다. 버튼을 누르면 두 방향의 반복 횟수가 각각 두 배가 된다. 물체의 형태와 카메라, 조명을 고정한 채 무늬가 성길 때와 촘촘할 때의 인상을 비교하는 실습이다.

AI에게는 타일을 그리는 코드와 3D 재질 연결, 비교 버튼의 구현을 맡길 수 있다. 실행 중 매번 AI가 이미지를 생성하는 구성은 아니다. Canvas의 그리기 규칙과 Three.js의 텍스처 좌표가 결과를 결정하는 알고리즘 기반 제작이며, 생성형 AI는 구현 과정을 돕는다. 어떤 간격을 택하고 어느 정도의 반복에서 멈출지는 제작자의 판단이다.

## 작은 그림을 표면 전체로 보내는 좌표

[CanvasTexture 공식 문서](https://threejs.org/docs/#CanvasTexture)는 Canvas 요소를 텍스처로 사용하는 방법을 설명한다. 보통의 이미지 파일 대신 코드로 그린 캔버스를 재질의 `map`에 넣는 것이다. 생성 직후에는 업로드가 필요하도록 설정되어 있지만, 이후 캔버스 내용을 다시 그렸다면 `texture.needsUpdate = true`로 갱신을 알려야 한다. 이번 예제는 그림 자체를 한 번만 만들고 반복 횟수만 바꾼다.

UV는 표면의 어느 지점에서 그림의 어느 부분을 읽을지 정하는 좌표다. 여기서 사용하는 원기둥 옆면은 둘레를 U 방향, 높이를 V 방향으로 펼쳐 읽는다. [0.187.0 CylinderGeometry 소스](https://cdn.jsdelivr.net/npm/three@0.187.0/src/geometries/CylinderGeometry.js)에서 옆면의 UV와 재질 그룹 구분을 확인할 수 있다. 이 좌표 배치는 모든 3D 모델에 자동으로 같은 의미가 되는 규칙은 아니다. 외부에서 가져온 모델은 UV가 어떻게 펼쳐져 있는지 별도로 확인해야 한다.

[Texture의 repeat와 wrapping](https://threejs.org/docs/#Texture.repeat)을 함께 설정해야 무늬가 반복된다. `repeat.set(8, 4)`만 적고 기본 wrapping을 그대로 두면 원하는 타일 반복이 나오지 않는다. 아래 코드는 U와 V 양쪽에 `RepeatWrapping`을 지정한다. 숫자는 이미지의 픽셀 수가 아니라 UV 영역 안에서 반복하는 횟수다.

원기둥의 반지름은 `4 / Math.PI`, 높이는 `4`로 정했다. 이상적인 원기둥의 둘레가 `8`이므로 `8×4` 반복에서는 한 타일이 표면을 따라 가로 `1`, 세로 `1`의 공간을 차지한다. `16×8` 반복으로 바꾸면 각각 `0.5`가 된다. 이 수치는 장면의 단위이며 센티미터가 아니다. 원기둥을 삼각형으로 근사하는 오차와 원근 투영도 있으므로 화면에서 모든 점이 같은 픽셀 크기나 원형으로 보이는 것은 아니다.

## AI에게 무늬의 조건을 먼저 준다

무늬를 더 예쁘게 만들어 달라는 요청만으로는 무엇이 달라졌는지 판단하기 어렵다. 타일의 크기와 여백, 표면의 치수, 비교할 반복 횟수를 미리 정하면 AI가 만든 코드를 검토할 기준도 생긴다. 아래는 독자가 사용할 요청 예시이며 특정 모델의 답변을 인용한 문장은 아니다.

```text
Three.js 0.187.0으로 크림색 원기둥에 파란 점무늬를 감아 줘.
128×128 Canvas 중앙에 반지름32의 원을 하나 그리고 타일로 써.
CanvasTexture에는 SRGBColorSpace와 양방향 RepeatWrapping을 지정해.
원기둥은 반지름4/Math.PI, 높이4, 둘레 분할128로 만들어.
옆면에만 무늬를 넣고 위아래 뚜껑은 무늬 없는 크림색으로 해.
반복8×4와16×8을 비교하는 버튼, 초기화, PNG 저장을 넣어 줘.
카메라·조명·타일 그림은 고정하고 출력은960×540으로 해.
모바일에서도16:9를 유지하고 바닥·그림자·애니메이션은 추가하지 마.
타일 배치와 표면 셀 크기는 별도 함수로 분리해 검사할 수 있게 해.
```

코드를 받았다면 먼저 색 공간과 이음새를 확인한다. 이 타일은 색을 표현하는 그림이므로 `SRGBColorSpace`로 표시한다. 같은 Canvas라도 높이값이나 거칠기 같은 데이터를 담았다면 이 설정을 그대로 복사할 이유는 없다. 색과 데이터의 쓰임을 구별해야 한다. [Texture 공식 문서](https://threejs.org/docs/#Texture.colorSpace)는 색 데이터를 담은 텍스처의 색 공간 표시를 설명한다.

타일 가장자리까지 점이 닿지 않게 한 것도 의도적이다. 중앙의 원은 네 변에서 모두 `32px` 떨어져 있다. 타일을 붙였을 때 경계에는 같은 크림색 여백이 이어지므로 점이 잘린 흔적이 드러나지 않는다. 가장자리까지 이어지는 선이나 사진을 쓰려면 좌우·상하 경계가 맞물리는지 다시 설계해야 한다. 원기둥을 한 바퀴 돌았을 때 무늬가 이어지도록 둘레 방향 반복 횟수도 정수로 둔다.

## 세 파일로 만드는 점무늬 원기둥

WebGL2를 지원하는 브라우저와 로컬 HTTP 서버가 필요하다. Three.js는 `0.187.0`으로 고정했고 CDN에서 가져오므로 처음 실행할 때 인터넷 연결이 필요하다. 무늬는 코드가 그리므로 별도의 이미지 파일을 준비하지 않는다.

빈 폴더에 아래 세 파일을 저장한다. 먼저 버튼과 화면을 담는 `index.html`이다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>점무늬를 감은 원기둥</title>
<style>body{background:#e9e5dc;color:#172b51;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:0 10px 12px 0;padding:8px}output{display:block;margin-bottom:12px}</style>
<button id="sparse">성긴 무늬</button><button id="dense">촘촘한 무늬</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`pattern.mjs`는 타일의 원과 표면에서 한 타일이 차지하는 크기를 계산한다. 텍스처 픽셀 수와 장면의 길이를 별도의 값으로 다루기 위한 작은 모듈이다.

```javascript
export function tileLayout(size) {
  if (!Number.isSafeInteger(size) || size < 8 || size > 4096) {
    throw new RangeError('Tile size must be an integer from 8 to 4096.');
  }
  return { cx: size / 2, cy: size / 2, radius: size / 4 };
}

export function surfaceCell(radius, height, repeatU, repeatV) {
  if (![radius, height].every(x => Number.isFinite(x) && x > 0) ||
      ![repeatU, repeatV].every(x => Number.isSafeInteger(x) && x > 0)) {
    throw new RangeError('Use positive dimensions and positive integer repeats.');
  }
  return { width: 2 * Math.PI * radius / repeatU, height: height / repeatV };
}
```

`app.mjs`에서는 타일을 그려 텍스처로 만들고 장면에 연결한다. [CylinderGeometry](https://threejs.org/docs/#CylinderGeometry)의 옆면과 위·아래 뚜껑에 다른 재질을 넣는다. 옆면의 반복 밀도만 비교하도록 뚜껑에는 무늬 없는 크림색 재질을 사용한다.

```javascript
import * as THREE from 'three';
import { tileLayout, surfaceCell } from './pattern.mjs';

const tile = document.createElement('canvas');
tile.width = tile.height = 128;
const ctx = tile.getContext('2d');
ctx.fillStyle = '#f4eddb';
ctx.fillRect(0, 0, 128, 128);
const dot = tileLayout(128);
ctx.fillStyle = '#244db5';
ctx.beginPath();
ctx.arc(dot.cx, dot.cy, dot.radius, 0, 2 * Math.PI);
ctx.fill();
const texture = new THREE.CanvasTexture(tile);
texture.colorSpace = THREE.SRGBColorSpace;
texture.wrapS = texture.wrapT = THREE.RepeatWrapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e9e5dc');
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
camera.position.set(5, 3, 7);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540, false);
document.querySelector('#view').append(renderer.domElement);
renderer.domElement.setAttribute('aria-label', '크림색 원기둥 표면을 감싼 파란 점무늬');

const radius = 4 / Math.PI, height = 4;
const side = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8 });
const cap = new THREE.MeshStandardMaterial({ color: '#f4eddb', roughness: 0.8 });
const mesh = new THREE.Mesh(
  new THREE.CylinderGeometry(radius, radius, height, 128, 1),
  [side, cap, cap]
);
scene.add(mesh);
scene.add(new THREE.HemisphereLight('#ffffff', '#77746d', 2));
const key = new THREE.DirectionalLight('#fff4e5', 2.4);
key.position.set(-3, 5, 6);
scene.add(key);

function render(u, v) {
  texture.repeat.set(u, v);
  const cell = surfaceCell(radius, height, u, v);
  document.querySelector('#readout').textContent =
    `반복 ${u} × ${v} · 표면 셀 ${cell.width.toFixed(2)} × ${cell.height.toFixed(2)}`;
  renderer.render(scene, camera);
}
document.querySelector('#sparse').onclick = () => render(8, 4);
document.querySelector('#dense').onclick = () => render(16, 8);
document.querySelector('#reset').onclick = () => render(8, 4);
document.querySelector('#save').onclick = () => {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'canvas-wrap.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
};
render(8, 4);
```

파일이 있는 폴더에서 아래 명령을 실행하고 `http://127.0.0.1:8000/`을 연다. 파일을 더블클릭하는 방식 대신 HTTP 서버를 사용한다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

`setSize(960, 540, false)`는 출력 버퍼를 정하되 캔버스의 CSS 크기는 덮어쓰지 않는다. 그래서 작은 화면에서는 `max-width:100%`와 `height:auto`가 비율을 유지한다. PNG 저장을 위해 `preserveDrawingBuffer`를 켰지만, 장시간 실시간 작품의 성능이나 고해상도 출력 방식까지 최적화한 예제는 아니다.

## 밀도를 바꾸는 일과 해상도를 높이는 일

![8×4 반복으로 원기둥에 성긴 파란 점무늬를 감은 실제 Three.js 렌더](images/canvas-wrap-frame.png)

기본 상태에서는 원기둥 옆면 전체에 타일이 `32개` 놓인다. 화면에 그 수가 모두 보이는 것은 아니다. 뒤쪽은 가려지고 가장자리의 점은 좁아진다. 무늬 사이의 넓은 여백 덕분에 각각의 점이 독립된 표식처럼 읽힌다.

![16×8 반복으로 같은 원기둥에 촘촘한 파란 점무늬를 감은 실제 Three.js 렌더](images/canvas-wrap-dense.png)

‘촘촘한 무늬’를 누르면 전체 타일 수는 `128개`가 된다. 두 방향의 횟수를 모두 두 배로 했으므로 개수는 네 배가 되고 한 셀의 면적은 네 분의 일이 된다. 점 하나하나보다 반복되는 표면의 질감이 먼저 눈에 들어온다. 타일 그림과 원기둥을 바꾸지 않고도 물체가 가진 인상을 바꿀 수 있는 부분이다.

두 상태 모두 타일은 `128×128` 픽셀이다. 반복 횟수를 늘렸다고 타일 이미지의 해상도가 높아진 것은 아니다. 반대로 타일 캔버스만 `256×256`으로 키우고 원의 위치와 반지름을 비례해서 키워도 반복 횟수는 그대로다. 가까이 보여 줄 무늬의 선명도와 물체 위에 몇 번 배치할지는 서로 다른 문제다. 너무 촘촘한 반복은 화면의 픽셀보다 작아져 뭉개지거나 간섭 무늬처럼 보일 수 있으므로 최종 출력 크기에서 판단해야 한다.

이번 예제는 브라우저에서 두 상태를 렌더링하고 각각 `960×540` PNG로 저장했다. 초기화 뒤 저장한 PNG는 기본 상태와 같은 바이트였으며, 두 밀도의 PNG는 서로 달랐다. `390px` 화면에서 캔버스는 `342×192.375` CSS 픽셀로 표시됐다. 여백, 타일 배율, 표면 치수, 반복에 따른 면적 변화와 잘못된 입력을 다루는 수치 테스트도 `6개` 통과했다. 다른 GPU의 픽셀 일치나 모든 브라우저, 실제 인쇄·전시 재료의 색 재현까지 검증했다는 뜻은 아니다.

다음에는 점의 형태를 바꾸기 전에 같은 무늬가 얼마나 성겨야 공간을 읽게 하고, 얼마나 촘촘해야 표면처럼 느껴지는지 골라 보자. 그림을 새로 만드는 일만큼, 이미 만든 작은 그림을 어디에 어떤 간격으로 놓을지 정하는 일도 작품 제작의 중요한 선택이다.
