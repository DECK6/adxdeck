---
title: "빈 곳에도 깊이가 생긴다, AI와 Three.js로 만드는 압출 조형"
description: "꽃 모양 윤곽과 원형 구멍을 Three.js ExtrudeGeometry로 입체화한다. AI 요청문과 전체 코드, 실제 비교 이미지로 윤곽 방향과 깊이·베벨의 차이를 설명하고 빈 공간의 인상을 조절한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Giving an Open Silhouette Depth with AI and Threejs"
author: 육대근
date created: 2026-12-10
date modified: 2026-12-10
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/extruded-aperture-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 빈 곳에도 깊이가 생긴다, AI와 Three.js로 만드는 압출 조형

![같은 꽃 모양 윤곽과 원형 구멍을 가진 얇은 판과 두꺼운 입체의 개념 표지](images/extruded-aperture-cover.png)

*GPT Image 2로 만든 개념 표지다. 재질감과 조명은 아래 코드의 정확한 렌더를 뜻하지 않는다. 본문의 두 비교 이미지는 실제 예제에서 저장했다.*

종이에 구멍을 뚫으면 빈 부분이 보인다. 두꺼운 판에 같은 구멍을 뚫으면 그 안쪽 벽도 보인다. 윤곽은 같아도 빈 공간이 화면을 통과하는 창처럼 느껴질지, 안으로 들어가는 짧은 통로처럼 느껴질지는 두께와 시점에 따라 달라진다.

이번에는 꽃처럼 여섯 번 굽이치는 윤곽 안에 원형 구멍 하나를 넣고, 그 도형을 깊이 방향으로 밀어 입체를 만든다. Three.js의 `Shape`와 `ExtrudeGeometry`를 사용한다. 카메라·색 표현·윤곽을 고정하고 깊이만 바꿔, 더 복잡한 도형을 만들지 않고도 부피감이 달라지는지 살펴본다.

생성형 AI에는 반복 좌표 계산과 브라우저 인터페이스의 구현을 맡길 수 있다. 하지만 실행되는 작품은 AI가 매 순간 그림을 생성하는 구조가 아니다. 정해진 수식과 압출 규칙이 형태를 만드는 제너러티브 제작이다. AI가 내놓은 코드를 확인하고, 얇은 기호와 두꺼운 조형 사이에서 무엇을 남길지 선택하는 일은 제작자의 몫이다.

## 구멍은 배경색으로 칠한 원이 아니다

[Shape](https://threejs.org/docs/#Shape)는 구멍을 포함할 수 있는 평면 도형을 정의한다. 화면 위에 배경색 원을 덧칠하는 것과 달리 `shape.holes`에 경로를 넣으면 실제 메시의 가운데가 비어 있게 된다. 비스듬히 보아도 구멍 뒤의 배경이 보이고, 압출한 깊이만큼 안쪽 벽이 생긴다.

외곽은 각도 `a`마다 반지름 `2 + 0.35 * cos(6*a)`를 계산해 만든다. 여섯 번 반복하는 코사인 항 때문에 둥근 돌출부 여섯 개가 생긴다. 구멍 반지름은 `0.8`이다. 외곽과 구멍을 각각 `120`개의 점으로 샘플링하며, 마지막 점은 첫 점과 중복시키지 않고 경로를 닫는다. 화면에서 곡선처럼 보이지만 실제 경계는 짧은 직선들을 이은 다각형이다.

[공식 문서의 holes 설명](https://threejs.org/docs/#Shape.holes)은 외곽과 구멍의 점 순서를 서로 반대로 두도록 안내한다. 여기서는 XY 좌표에서 외곽이 시계 방향, 구멍이 반시계 방향이다. 외곽의 y값에 음수를 붙이고 구멍에는 붙이지 않는 이유다. AI가 두 배열을 같은 반복문에서 만들었다는 것만으로 이 조건까지 지켜졌다고 가정해서는 안 된다.

[ExtrudeGeometry](https://threejs.org/docs/#ExtrudeGeometry)의 `depth`는 도형에 줄 깊이다. 이 예제에서는 `0.2`와 `1.4`를 비교한다. 장면의 좌표 단위이며 실제 센티미터로 지정한 값은 아니다. `bevelEnabled: false`로 모서리를 깎는 효과를 끄고 `steps: 1`로 깊이 방향 분할을 단순하게 둔다. 베벨까지 동시에 바꾸면 깊이의 효과와 모서리의 효과를 구별하기 어려워진다.

압출은 기본적으로 앞뒤 위치를 만들므로, 생성 직후 z 방향으로 `-depth / 2`만큼 옮긴다. 이렇게 하면 두께가 변해도 입체의 깊이 중심은 `0`에 남는다. 화면에서 한쪽으로 밀려나는 움직임과 부피 변화가 섞이지 않게 하기 위한 작은 조건이다.

## AI에게 윤곽과 비교 조건을 함께 준다

“꽃 모양 입체를 만들어 줘”라는 요청은 이미지, 구 여러 개, 복잡한 셰이더 등으로도 해결될 수 있다. 이번 제작에서는 구멍과 측면이 실제 기하로 존재해야 하므로 데이터 구조를 구체적으로 지정한다. 다음은 독자가 사용할 구현 요청 예시이며 특정 모델 답변을 인용한 것은 아니다.

```text
Three.js 0.187.0으로 구멍이 있는 꽃 모양 압출 조형을 만들어 줘.
외곽 반지름은2+0.35*cos(6*a), 원형 구멍 반지름은0.8로 해.
각 경로는120점으로 만들고 외곽은시계방향, 구멍은반시계방향으로 해.
Shape.holes와 ExtrudeGeometry를 쓰고 베벨은 꺼 줘.
깊이는0.2~1.4 슬라이더로 바꾸되 깊이 중심은z=0에 유지해.
깊이를 바꿀 때 기존 geometry를 dispose하고 새 geometry를 넣어 줘.
카메라는(4,3,9)에서 원점을 보고 MeshNormalMaterial을 써.
960×640 캔버스, 얇게·두껍게·초기화·PNG 저장 버튼을 넣어 줘.
좌표 생성 함수를 별도 파일로 분리하고 외곽·구멍 방향을 검사해.
조명·그림자·자동 회전·외부 이미지는 넣지 마.
```

검토할 것은 구멍이 보인다는 인상만이 아니다. 구멍의 중심으로 광선을 쏘았을 때 메시와 충돌하지 않는지, 그 옆의 면에서는 충돌하는지 확인할 수 있다. 또한 깊이 `0.2`일 때 z 범위가 약 `-0.1~0.1`, 깊이 `1.4`일 때 약 `-0.7~0.7`인지 읽어 보면 중심을 보존했는지 알 수 있다. 부동소수점 계산이므로 끝자리는 작은 오차를 허용한다.

색은 [MeshNormalMaterial](https://threejs.org/docs/#MeshNormalMaterial)이 면의 법선 방향을 RGB로 보여 준다. 파란 앞면과 여러 색의 측면은 따로 페인트를 칠한 결과가 아니다. `flatShading: true`로 분할된 면의 방향을 드러내며, 카메라가 바뀌면 같은 면의 색도 달라질 수 있다. 이 예제는 조명과 그림자를 추가하지 않고 형태를 읽는 데 집중한다.

## 세 파일로 두께를 비교한다

WebGL2를 지원하는 브라우저, Python 3 로컬 HTTP 서버, CDN을 읽을 인터넷 연결이 필요하다. 아래 코드는 라이브러리를 `three@0.187.0`으로 고정한다. 다른 버전의 옵션을 무심코 섞지 않고, 확인한 버전으로 시작하기 위한 선택이다.

빈 폴더에 다음 세 파일을 저장한다. `index.html`에는 버튼과 슬라이더, Three.js의 import map이 들어간다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>빈 곳에도 깊이가 생긴다</title>
<style>body{background:#f0ede6;color:#253044;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:12px 8px 12px 0;padding:8px}label{display:block}input{width:200px;max-width:100%}output{display:block;margin:8px 0}</style>
<label>깊이 <input id="depth" type="range" min="0.2" max="1.4" step="0.1" value="0.2"></label>
<button id="shallow">얇게</button><button id="deep">두껍게</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`profile.mjs`는 렌더러와 분리된 좌표 생성 함수다. 샘플 수를 바꾸면 경계의 분할 정도가 달라진다. 여기서는 과도한 입력을 피하기 위해 정수 `24~2400` 범위만 허용한다. 최소 허용값이 모든 모양에 충분한 품질을 보장하는 것은 아니므로 실제 제작에서는 윤곽을 확대해 확인한다.

```javascript
export function profile(samples = 120) {
  if (!Number.isInteger(samples) || samples < 24 || samples > 2400) {
    throw new RangeError('samples must be an integer from 24 to 2400');
  }
  const outer = [], hole = [];
  for (let i = 0; i < samples; i++) {
    const angle = 2 * Math.PI * i / samples;
    const radius = 2 + 0.35 * Math.cos(6 * angle);
    outer.push([radius * Math.cos(angle), -radius * Math.sin(angle)]);
    hole.push([0.8 * Math.cos(angle), 0.8 * Math.sin(angle)]);
  }
  return { outer, hole };
}
```

`app.mjs`는 두 경로를 닫아 하나의 입체로 만든다. 깊이를 바꿀 때 `geometry.parameters.options.depth`만 수정하면 이미 만들어진 정점은 바뀌지 않는다. [생성자 매개변수 설명](https://threejs.org/docs/#ExtrudeGeometry.parameters)처럼 새 geometry를 만들고 이전 것을 `dispose()`한다. 하나의 슬라이더 입력마다 새 메시 전체를 누적해서 장면에 넣는 방식은 피한다.

```javascript
import * as THREE from 'three';
import { profile } from './profile.mjs';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 640);
document.querySelector('#view').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f0ede6');
const camera = new THREE.PerspectiveCamera(38, 960 / 640, 0.1, 100);
camera.position.set(4, 3, 9);
camera.lookAt(0, 0, 0);
const material = new THREE.MeshNormalMaterial({ flatShading: true });
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
scene.add(mesh);
const coordinates = profile();
const shape = new THREE.Shape(coordinates.outer.map(p => new THREE.Vector2(...p)));
shape.closePath();
const hole = new THREE.Path(coordinates.hole.map(p => new THREE.Vector2(...p)));
hole.closePath();
shape.holes.push(hole);
const slider = document.querySelector('#depth');

function update(depth) {
  const next = new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: false
  });
  next.translate(0, 0, -depth / 2);
  mesh.geometry.dispose();
  mesh.geometry = next;
  slider.value = String(depth);
  document.querySelector('#readout').textContent =
    `깊이 ${depth.toFixed(1)} · 외곽 120점 · 구멍 120점`;
  renderer.render(scene, camera);
}
slider.addEventListener('input', () => update(Number(slider.value)));
document.querySelector('#shallow').onclick = () => update(0.2);
document.querySelector('#deep').onclick = () => update(1.4);
document.querySelector('#reset').onclick = () => update(0.2);
document.querySelector('#save').onclick = () => {
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `extruded-aperture-${slider.value}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};
update(0.2);
```

파일을 저장한 폴더에서 다음 명령을 실행한 뒤 `http://localhost:8000`을 연다.

```bash
python3 -m http.server 8000
```

처음에는 깊이 `0.2`의 얇은 판이 나온다. 두껍게 버튼은 `1.4`, 얇게와 초기화 버튼은 `0.2`를 지정한다. 슬라이더는 그 사이를 `0.1` 간격으로 바꾼다. PNG 저장은 현재 화면을 다시 렌더링한 뒤 `960×640` 이미지로 내려받는다. 모바일에서는 표시 크기만 줄어들고 저장 픽셀 수는 같다.

![깊이 0.2에서 얇은 측면을 가진 꽃 모양 압출 조형](images/extruded-aperture-frame.png)

*실제 코드에서 저장한 깊이 0.2 결과. 구멍과 꽃 모양 윤곽이 평면 기호처럼 먼저 읽힌다.*

![깊이 1.4에서 외벽과 구멍 안쪽 벽이 길어진 같은 조형](images/extruded-aperture-deep.png)

*같은 카메라와 재질에서 깊이만 1.4로 바꾼 결과. 안쪽 벽이 드러나면서 빈 공간에도 방향과 길이가 생긴다.*

좌표의 회전 방향·중복점·반지름·해상도 대응·잘못된 입력에 대한 검사 6개를 실행했다. 실제 브라우저에서는 두 깊이의 경계 상자와 구멍·면의 광선 교차를 확인했고, 초기화 후 저장한 PNG가 처음 PNG와 같은 바이트인지 비교했다. `390px` 폭에서도 가로 넘침 없이 보였다. 장시간 슬라이더 조작이나 모든 모바일 GPU의 성능까지 시험한 결과는 아니다.

## 깊이는 빈 공간을 읽는 방식도 바꾼다

두꺼운 조형이 항상 더 입체적으로 좋은 것은 아니다. 얇은 상태에서는 꽃의 윤곽과 중앙 구멍이 또렷하게 한 장의 기호를 이룬다. 두꺼운 상태에서는 측면이 시선을 끌고, 비스듬한 구멍 안쪽이 일부 배경을 가린다. 실제 구멍의 반지름은 같지만 화면에서 보이는 빈 영역은 달라질 수 있다. 깊이를 고를 때 외곽뿐 아니라 안쪽 여백도 함께 살펴야 하는 이유다.

다음 변형에서는 한 번에 한 조건을 바꿔 본다. 코사인의 반복 수 `6`을 바꾸면 돌출부의 리듬이 달라지고, 진폭 `0.35`를 줄이면 원에 가까워진다. 구멍 반지름을 바꿀 때는 단지 외곽의 최대 반지름보다 작다는 이유로 안전하다고 판단하지 않는다. 오목한 부분의 경계 안에 완전히 들어가는지 확인해야 한다. 샘플 수를 바꾼다면 화면의 `외곽 120점 · 구멍 120점` 표시도 실제 값과 맞춘다.

베벨은 그다음 선택지다. 모서리를 깎으면 앞면과 측면 사이에 새로운 면이 생겨 색의 이행과 부피감이 달라진다. 다만 좁은 통로와 오목한 윤곽에 큰 베벨을 주면 면이 겹칠 수 있으므로, 이번의 베벨 없는 결과를 기준으로 작은 값부터 확인하는 편이 좋다. 구멍 여러 개, 복잡한 외곽, 그림자 재질로 확장하는 경우도 별도 검증이 필요하다.

완성의 기준은 계산이 더 복잡해졌는지가 아니다. 하나의 윤곽에 깊이를 주었을 때 어느 면이 먼저 보이고, 빈 곳이 어떻게 이어지는지 설명할 수 있는지가 중요하다. AI가 좌표와 버튼을 빠르게 마련해 주면, 확보한 시간을 두께 하나를 고르는 데 써 볼 수 있다.
