---
title: "누른 곳에 색이 남는다, AI와 Three.js로 만드는 반응형 배열"
description: "Three.js Raycaster로 누른 구의 색을 바꾸는 작품을 만든다. AI 제작 명세, 캔버스 좌표 변환과 실행 코드, 실제 클릭·초기화·PNG 저장을 통해 관객의 선택을 화면 구성으로 연결한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Composing Clickable Colors with AI and Threejs"
author: 육대근
date created: 2026-12-04
date modified: 2026-12-04
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/raycaster-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 누른 곳에 색이 남는다, AI와 Three.js로 만드는 반응형 배열

![청록색 구의 배열에서 선택한 구가 산호색으로 빛나는 개념 표지](images/raycaster-cover.png)

*GPT Image 2로 만든 개념 표지다. 표면의 질감과 빛줄기는 실행 화면과 다르다. 아래 두 이미지는 실제 예제의 PNG 출력이다.*

같은 모양이 줄지어 놓인 화면에서도 어디에 색 하나를 더하느냐에 따라 시선의 길이 달라진다. 그 위치를 제작자가 미리 정하는 대신 관객이 눌러 고르게 하면, 클릭은 메뉴 조작을 넘어 화면을 구성하는 행위가 된다. 이번 제작에서는 열두 개의 구를 놓고, 누른 구의 색만 청록과 산호색 사이에서 바뀌게 만든다.

질문은 하나다. 화면의 어느 부분을 눌렀는지 알아내어, 그 자리에 있는 입체 하나의 상태만 어떻게 바꿀까. Three.js의 Raycaster로 선택을 판정하고, 각 구에 남겨 둔 상태를 재질의 색으로 보여 준다. 구가 움직이거나 자동으로 색을 바꾸지는 않는다. 관객이 만든 배열은 다음 클릭이나 초기화 전까지 그대로 남는다.

AI는 좌표 변환과 이벤트 처리를 구현하는 데 사용할 수 있다. 하지만 완성된 예제는 실행 중 AI 모델에 이미지를 요청하지 않는다. 반복문으로 배치한 형태와 입력에 반응하는 규칙이 화면을 만든다. 생성형 AI를 제작 보조로 쓰는 과정과 규칙 기반 인터랙티브 작품의 실행을 구분해 두면, 결과를 바꾸고 싶을 때 어디를 고쳐야 할지 분명해진다.

## 클릭 위치에서 입체 하나까지

마우스 이벤트의 `clientX`, `clientY`는 브라우저 화면 안의 좌표다. 반면 [Raycaster의 setFromCamera](https://threejs.org/docs/#Raycaster)는 가로와 세로가 각각 -1에서 1 사이인 정규화 장치 좌표, NDC를 받는다. 창 전체의 너비로 나누면 캔버스 주변에 여백이나 버튼이 있을 때 선택 위치가 어긋난다. 기준은 창이 아니라 실제 캔버스의 화면상 사각형이다.

캔버스의 왼쪽과 위쪽을 뺀 위치를 각각 너비와 높이로 나누어 u와 v를 얻는다. 그다음 x = 2u - 1, y = 1 - 2v로 변환한다. 왼쪽 위는 (-1, 1), 가운데는 (0, 0), 오른쪽 아래는 (1, -1)이다. 브라우저에서는 아래로 갈수록 y가 커지므로 세로 방향을 뒤집는다. 내부 PNG가 960×540이어도 CSS로 표시된 크기는 다를 수 있다. 클릭에는 `getBoundingClientRect()`가 돌려주는 실제 표시 크기를 사용한다.

Raycaster는 이 좌표와 카메라로 광선을 정하고, 지정한 물체와 만나는 지점을 찾는다. 교차 결과는 가까운 순서로 정렬된다. 여기서는 첫 번째 결과의 `object`만 바꾼다. 빈 공간을 누르면 결과가 없으므로 아무 일도 하지 않는다. 같은 삼각형 경계에서 여러 교차 결과가 나올 수 있어도 첫 결과 하나만 처리하면 한 번의 클릭으로 상태가 두 번 뒤집히지 않는다.

이 광선은 선택 판정을 위한 계산이다. 실제로 화면에 빛줄기를 그리거나 장면을 밝히는 조명은 아니다. 또 이 예제는 별도의 구 메쉬 열두 개를 검사한다. 인스턴싱을 쓴다면 선택한 개체를 구분하는 `instanceId`와 인스턴스별 색 처리가 필요하므로 그대로 옮길 수 없다.

## AI에 맡길 명세와 세 파일

다음 요청문은 이 작은 결과물을 구현할 때 쓸 수 있는 명세다. 특정 모델이 실제로 한 답변을 인용한 것은 아니다. 먼저 입력과 반응의 관계를 고정하고, 나중에 형태와 색을 넓히는 순서로 요청한다.

```text
Three.js 0.187.0과 WebGLRenderer로 클릭에 반응하는 구의 배열을 만들어 줘.
열두 구를 4열 3행으로 놓고 간격은 1.25, 반지름은 0.43으로 해.
Raycaster로 클릭한 구 하나만 청록과 산호색 사이에서 토글해.
clientX와 clientY를 캔버스의 실제 표시 사각형 기준 NDC로 바꿔.
빈 공간은 무시하고, 가까운 교차 결과 하나만 처리해.
geometry는 공유하되 각 구는 자기 material과 선택 상태를 갖게 해.
960×540 PNG 저장과 전체 초기화를 넣고 선택 개수를 표시해.
CSS 축소 시 화면 비율을 유지하고, 좌표 변환은 별도 함수로 검사하게 해.
```

ES 모듈과 WebGL2를 지원하는 브라우저, Python 3, 인터넷 연결이 필요하다. 라이브러리는 버전을 고정한 CDN에서 읽는다. 빈 폴더에 다음 세 파일을 저장한다. `index.html`은 버튼과 캔버스 자리를 만든다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><title>클릭으로 고르는 색의 배열</title>
<style>body{background:#101522;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto;touch-action:manipulation}button{margin:0 12px 12px 0;padding:8px}output{display:block;margin:0 0 12px}</style>
<button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`pointer.mjs`는 화면 좌표를 NDC로 바꾼다. 캔버스 바깥이면 `null`을 반환하고, 크기가 0이거나 숫자가 아닌 입력이면 오류를 낸다. 이 함수를 따로 두면 3D 장면 전체를 띄우기 전에 기준점과 축소 비율부터 확인할 수 있다.

```javascript
export function pointerNdc(clientX, clientY, rect) {
  if (!rect || ![clientX, clientY, rect.left, rect.top,
    rect.width, rect.height].every(Number.isFinite) ||
    rect.width <= 0 || rect.height <= 0) {
    throw new RangeError('finite coordinates and a positive canvas size required');
  }
  const u = (clientX - rect.left) / rect.width;
  const v = (clientY - rect.top) / rect.height;
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  return { x: 2 * u - 1, y: 1 - 2 * v };
}
```

`app.mjs`에서는 구의 geometry 하나를 공유하고 material은 각각 만든다. 모든 구에 같은 material 객체를 붙이면 하나의 색을 바꾸었을 때 나머지도 함께 바뀐다. 형태를 공유하는 것과 상태를 공유하는 것은 다른 선택이다.

카메라는 고정하고 반구 조명과 방향광으로 입체감을 준다. 깊이는 작은 사인값으로 조금씩 달리해 완전히 평평한 도표처럼 보이지 않게 했다. `setSize`의 세 번째 인자 `false`는 캔버스의 내부 출력 크기를 정하면서 인라인 CSS 크기는 쓰지 않도록 한다. 그래야 HTML의 `max-width`와 `height:auto`가 작은 화면에서도 16:9 비율을 유지한다.

```javascript
import * as THREE from 'three';
import { pointerNdc } from './pointer.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101522');
const camera = new THREE.PerspectiveCamera(42, 960 / 540, 0.1, 100);
camera.position.set(0, 0, 7.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540, false);
document.querySelector('#view').append(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xddeeff, 0x28202c, 2));
const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(-3, 5, 6);
scene.add(light);

const colors = ['#42c9d0', '#ff725c'];
const geometry = new THREE.SphereGeometry(0.43, 32, 16);
const spheres = Array.from({ length: 12 }, (_, i) => {
  const material = new THREE.MeshStandardMaterial({ color: colors[0], roughness: 0.38 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set((i % 4 - 1.5) * 1.25, (Math.floor(i / 4) - 1) * 1.25, 0.25 * Math.sin(i));
  mesh.userData.selected = false;
  scene.add(mesh);
  return mesh;
});
const raycaster = new THREE.Raycaster();
function render() {
  document.querySelector('#readout').textContent =
    `산호색 ${spheres.filter(s => s.userData.selected).length} / 12 — 구를 눌러 색을 바꿉니다`;
  renderer.render(scene, camera);
}
renderer.domElement.addEventListener('click', event => {
  const ndc = pointerNdc(event.clientX, event.clientY, renderer.domElement.getBoundingClientRect());
  if (!ndc) return;
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(spheres, false)[0];
  if (!hit) return;
  const mesh = hit.object;
  mesh.userData.selected = !mesh.userData.selected;
  mesh.material.color.set(colors[Number(mesh.userData.selected)]);
  render();
});
document.querySelector('#reset').addEventListener('click', () => {
  for (const mesh of spheres) {
    mesh.userData.selected = false;
    mesh.material.color.set(colors[0]);
  }
  render();
});
document.querySelector('#save').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'clickable-colors.png';
  link.href = renderer.domElement.toDataURL('image/png');
  link.click();
});
render();
```

세 파일이 있는 폴더에서 다음 명령을 실행하고 `http://localhost:8000/`을 연다.

```bash
python3 -m http.server 8000
```

이 예제는 입력이 있을 때만 다시 그린다. 저장을 간단히 확인하려고 `preserveDrawingBuffer`를 켰고, 출력 픽셀 비율도 1로 고정했다. 이를 모든 실시간 작품의 성능 설정으로 권하는 것은 아니다. 고해상도 애니메이션으로 확장할 때는 렌더링 시점과 저장 경로를 따로 설계해야 한다.

## 선택이 남긴 색으로 구도를 바꾸기

![청록색 구 열두 개가 놓인 기본 실행 화면](images/raycaster-frame.png)

*실제 960×540 PNG. 선택된 구가 없는 기본 상태다.*

먼저 구 하나를 누르고 같은 구를 다시 눌러 본다. 산호색이 생겼다가 청록색으로 돌아온다. 다음에는 구 사이의 빈 공간을 누른다. 화면과 선택 개수가 그대로여야 한다. 반응하지 않는 여백도 인터랙션의 일부다. 모든 클릭에 무언가를 일으키면 구 자체를 고르는 감각이 약해진다.

이제 떨어진 구 세 개를 골라 본다. 아래 비교에서는 화면의 왼쪽 아래, 가운데 행의 왼쪽에서 두 번째, 위쪽 행의 왼쪽에서 세 번째 구를 선택했다. 같은 기하와 조명 안에서 색의 위치만 달라졌지만, 반복 배열 사이로 비스듬한 방향이 생긴다. 한쪽에 색을 모으면 무게가 쏠리고, 떨어뜨리면 시선이 구 사이를 건넌다.

![서로 떨어진 구 세 개를 산호색으로 바꾼 실제 실행 화면](images/raycaster-selected.png)

*기본 화면에서 세 구를 눌러 저장한 비교 출력. 선택 위치 외의 구는 그대로다.*

색만 바뀌는 반응이 너무 작게 느껴진다면 먼저 두 색의 대비와 구 사이의 여백을 살펴본다. 곧바로 회전·크기 변화·소리를 모두 붙이면 어떤 반응을 의도했는지 읽기 어려워진다. 상태를 유지하는 현재 규칙은 관객이 한 번의 동작으로 구도를 고친다는 감각을 준다. 반대로 일정 시간이 지나면 색이 사라지게 바꾸면 선택의 흔적과 소멸이 중심이 된다. 이 시간 규칙은 현재 코드에는 없으며 다음 실험으로 분리할 수 있다.

## 실제 확인한 범위에서 다음 작품으로

좌표 변환은 중심·모서리·여백·CSS 축소·영역 밖·잘못된 입력을 다루는 테스트 6개로 검사했다. 실제 브라우저에서는 같은 구를 두 번 눌러 복원하기, 빈 공간 무반응, 세 구 선택, 초기화와 PNG 저장을 확인했다. 저장 버튼으로 받은 PNG는 선택 상태의 캔버스 PNG와 바이트가 같았고, 초기화한 결과도 처음 출력과 같았다.

390px 너비의 브라우저에서도 실제 표시 크기에 맞춰 클릭을 검사했다. 캔버스는 342×192.375 CSS 픽셀로 표시되며 16:9 비율을 유지하고, 저장되는 이미지는 계속 960×540이다. 이 결과는 해당 브라우저 실행의 확인 범위다. 휴대전화의 실제 터치 입력이나 모든 GPU에서 같은 픽셀을 얻는다는 보장은 아니다.

구 선택은 현재 포인터 중심의 작은 제작 예제다. 키보드로 각 구를 고르는 방법, 색을 구분하기 어려운 관객을 위한 다른 상태 표시, 새로고침 뒤 선택 유지 기능은 구현하지 않았다. 전시나 공개 인터랙티브 작품으로 확장한다면 관객이 쓰는 입력 장치와 상태를 읽는 방식을 함께 설계해야 한다. 이 글의 정적 이미지를 눌러도 구의 색은 바뀌지 않으며, 상호작용은 위 파일로 실행한 예제에서 확인할 수 있다.

AI에 다음 기능을 요청할 때도 같은 경계를 유지하면 된다. 예를 들어 “선택된 구만 천천히 커지되, 다시 누르면 원래 크기로 돌아가게 해 달라”고 하면 입력·상태·시각적 결과가 연결된다. 형태를 늘리기 전에 무엇이 관객의 행동으로 남아야 하는지 정하는 일, 그것이 클릭 몇 번을 작품의 구성으로 바꾸는 제작 판단이다.
