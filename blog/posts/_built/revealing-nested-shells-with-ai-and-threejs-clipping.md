---
title: "잘라 보이는 만큼 드러나는 색, AI와 Three.js 클리핑 조형"
description: "Three.js 클리핑 평면으로 다섯 겹의 구 안쪽을 드러내는 제작 실습이다. AI 구현 명세와 전체 코드, 두 절단 위치의 실제 PNG를 비교하고 화면 클리핑과 메시 절단의 차이를 살핀다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Revealing Nested Shells with AI and Threejs Clipping"
author: 육대근
date created: 2026-12-07
date modified: 2026-12-07
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/clipped-shells-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 잘라 보이는 만큼 드러나는 색, AI와 Three.js 클리핑 조형

![다섯 겹의 구형 껍질 안쪽을 드러낸 청록색과 황토색 조형의 개념 표지](images/clipped-shells-cover.png)

*GPT Image 2로 만든 개념 표지다. 표지의 두꺼운 테두리와 도자기 질감, 바닥은 예제에 포함되지 않는다. 아래 두 비교 이미지는 실제 Three.js 코드에서 저장했다.*

크기가 다른 구를 같은 중심에 겹쳐 놓으면 가장 바깥의 표면만 보인다. 안쪽에 어떤 색을 넣었든, 관객에게는 감춰진 상태다. 평면 하나를 기준으로 앞쪽을 가리면 숨겨 둔 색이 차례로 드러난다. 새로운 물체를 더하지 않아도 어디까지 보이게 하는지만으로 조형의 인상을 바꿀 수 있다.

이번에는 다섯 겹의 구를 만들고 클리핑 평면의 위치만 바꾼다. 중심을 지나는 상태에서는 다섯 색이 보이고, 더 뒤로 옮기면 작은 두 구가 사라져 세 겹만 남는다. 카메라와 조명을 고정한 채 두 화면을 비교하면, 색의 개수와 남는 면적이 함께 달라지는 것을 볼 수 있다.

AI는 구의 반복 배치와 버튼, 저장 기능의 구현을 돕는다. 실행 중 이미지를 계속 생성하는 방식은 아니다. 같은 규칙과 매개변수로 장면을 만드는 알고리즘 기반 제작이며, 생성형 AI는 그 규칙을 코드로 옮기는 과정에 참여한다. 안쪽에 어떤 색을 숨기고 언제 드러낼지는 제작자의 선택이다.

## 화면에서 가리는 평면, 실제로 자르는 메시

[Material 공식 문서](https://threejs.org/docs/#Material.clippingPlanes)는 재질의 `clippingPlanes`에 월드 좌표계의 평면을 지정하며, 평면까지의 부호 있는 거리가 음수인 부분을 렌더링하지 않는다고 설명한다. 이 기능을 쓰려면 [WebGLRenderer의 localClippingEnabled](https://threejs.org/docs/#WebGLRenderer.localClippingEnabled)를 켜야 한다. 이름에 local이 들어가지만 재질에 넣은 평면의 좌표는 월드 좌표라는 점을 구별해야 한다.

여기서는 법선을 `(0, 0, -1)`로 두고 평면의 상수를 `cutZ`로 사용한다. 점의 z좌표가 `z`라면 부호 있는 거리는 `cutZ - z`다. 따라서 `z > cutZ`인 앞쪽 표면이 사라지고, `z <= cutZ`인 뒤쪽이 남는다. `cutZ = 0`은 중심을 지나는 평면이고, `cutZ = -1.2`는 뒤쪽으로 더 들어간 평면이다. 법선의 방향을 뒤집으면 남는 쪽도 바뀐다. [Plane 문서](https://threejs.org/docs/#Plane)는 단위 법선과 상수로 평면을 표현하는 형식을 설명한다.

이때 구의 정점이나 삼각형을 삭제하지는 않는다. 클리핑은 그릴 부분을 걸러 내는 렌더링 조건이다. 잘린 자리에 새 뚜껑이 자동으로 생기는 것도 아니다. 예제는 `DoubleSide`로 구 표면의 안쪽까지 그리므로 속이 열린 그릇처럼 보인다. 원판으로 막힌 단면, 두께가 있는 껍질, 3D 프린팅용 절단 형상이 필요하다면 별도의 단면 생성이나 메시 연산이 필요하다.

다섯 구의 반지름은 `2.4, 1.95, 1.5, 1.05, 0.6`이다. 중심이 원점인 이상적인 구와 `z = cutZ` 평면이 만나는 원의 반지름은 `sqrt(radius² - cutZ²)`다. `cutZ = -1.2`에서는 반지름이 `1.05`와 `0.6`인 구가 평면 앞쪽에 전부 놓여 화면에서 사라진다. 큰 세 구의 경계 반지름은 약 `2.078`, `1.537`, `0.9`가 된다. 실제 화면의 경계는 삼각형 메시의 근사와 원근 투영을 거치므로 이 수치가 곧 픽셀 크기는 아니다.

## AI에게는 한 변수의 실험을 맡긴다

처음부터 복잡한 절단 애니메이션을 요청하면 빛, 카메라, 색이 함께 변해 결과를 읽기 어렵다. 아래처럼 고정할 것과 바꿀 것을 먼저 나누면 코드 검토도 쉬워진다. 이 문장은 독자가 사용할 요청 예시이며 특정 모델의 답변을 인용한 것은 아니다.

```text
Three.js 0.187.0으로 같은 중심의 구5개를 겹쳐 줘.
반지름은2.4,1.95,1.5,1.05,0.6이고 청록·황토·짙은 청록·산호·크림색을 써.
모든 재질은 같은 Plane을 참조하고 법선은(0,0,-1)로 해.
localClippingEnabled를 켜고 DoubleSide로 안쪽 표면도 보여 줘.
cutZ만0과-1.2로 바꾸는 버튼, 초기화, PNG 저장을 넣어 줘.
카메라와 조명은 고정하고 출력은960×540으로 해.
작은 화면에서도16:9를 유지하고 실제 메시나 절단 뚜껑은 만들지 마.
단면 반지름 함수는 별도 모듈로 분리하고 경계·잘못된 입력을 검사해.
```

받은 코드에서는 평면의 부호와 좌표계를 먼저 본다. `cutZ`를 낮췄는데 반대쪽이 사라진다면 법선과 상수의 관계를 확인한다. 재질마다 다른 평면을 새로 만들면 한쪽 값만 바꿨을 때 일부 구가 그대로 남을 수 있다. 아래 코드는 하나의 평면 객체를 모든 재질이 함께 참조한다.

## 세 파일로 만드는 겹겹의 색

WebGL2를 지원하는 브라우저와 로컬 HTTP 서버가 필요하다. 예제는 Three.js 버전을 `0.187.0`으로 고정했고, CDN에서 모듈을 가져오므로 처음 실행할 때 인터넷 연결이 필요하다. 별도의 3D 모델이나 텍스처 파일은 사용하지 않는다.

빈 폴더에 아래 세 파일을 각각 저장한다. 먼저 `index.html`이다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>겹겹의 구를 여는 평면</title>
<style>body{background:#152132;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:0 10px 12px 0;padding:8px}output{display:block;margin-bottom:12px}</style>
<button id="center">가운데 열기</button><button id="deep">더 깊이 열기</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`layout.mjs`에는 반지름 목록과 작은 수치 함수를 둔다. `sectionRadius`가 반환하는 `null`은 그 평면과 구가 만나지 않는다는 뜻이다. 그 자체만으로 구 전체가 사라지는지 판정하는 값은 아니다. 예컨대 평면이 구보다 앞에 있으면 구가 통째로 남을 수 있다. 이 예제의 두 위치는 `0`과 `-1.2`로 한정한다.

```javascript
export function shellRadii() {
  return [2.4, 1.95, 1.5, 1.05, 0.6];
}

export function sectionRadius(radius, cutZ) {
  if (!Number.isFinite(radius) || radius <= 0 || !Number.isFinite(cutZ)) {
    throw new RangeError('Use a positive radius and a finite cutZ.');
  }
  if (Math.abs(cutZ) > radius) return null;
  return Math.sqrt(radius * radius - cutZ * cutZ);
}

export function planeDistance(z, cutZ) {
  if (!Number.isFinite(z) || !Number.isFinite(cutZ)) {
    throw new RangeError('Use finite z and cutZ.');
  }
  return cutZ - z;
}
```

마지막으로 `app.mjs`가 장면을 만들고 버튼을 연결한다.

```javascript
import * as THREE from 'three';
import { shellRadii, sectionRadius } from './layout.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#152132');
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
camera.position.set(3.2, 2.1, 8);
camera.lookAt(0, 0, -0.25);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540, false);
renderer.localClippingEnabled = true;
document.querySelector('#view').append(renderer.domElement);
renderer.domElement.setAttribute('aria-label', '클리핑 평면으로 앞쪽을 숨긴 다섯 겹의 구');

const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
const colors = ['#3babb3', '#f2b56b', '#387880', '#ed794f', '#e8d7ad'];
const radii = shellRadii();
radii.forEach((radius, i) => {
  const material = new THREE.MeshStandardMaterial({
    color: colors[i], roughness: 0.7, metalness: 0,
    side: THREE.DoubleSide, clippingPlanes: [plane]
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(radius, 64, 32), material));
});
scene.add(new THREE.HemisphereLight('#e5f6ff', '#293344', 2.4));
const key = new THREE.DirectionalLight('#fff0d9', 3);
key.position.set(-3, 5, 6);
scene.add(key);

function render(cutZ) {
  plane.constant = cutZ;
  const sections = radii.map(r => sectionRadius(r, cutZ));
  document.querySelector('#readout').textContent =
    `cutZ = ${cutZ.toFixed(1)} · 평면과 만나는 구 ${sections.filter(r => r !== null).length}개`;
  renderer.render(scene, camera);
}
document.querySelector('#center').onclick = () => render(0);
document.querySelector('#deep').onclick = () => render(-1.2);
document.querySelector('#reset').onclick = () => render(0);
document.querySelector('#save').onclick = () => {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'clipped-shells.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
};
render(0);
```

이 폴더에서 아래 명령을 실행한 뒤 `http://127.0.0.1:8000/`을 연다. 파일을 더블클릭해서 여는 방식 대신 HTTP 서버를 사용한다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

`setSize(960, 540, false)`의 마지막 인자는 캔버스의 인라인 CSS 크기를 덮어쓰지 않게 한다. 출력 버퍼는 그대로 유지하면서 CSS의 `max-width:100%`와 `height:auto`가 작은 화면의 비율을 지키게 한다. PNG 저장을 위해 `preserveDrawingBuffer`도 켰다. 장시간 실시간 작품의 성능이나 다른 저장 방식은 별도로 검토할 사항이다.

## 세 겹만 남겼을 때 무엇이 달라지는가

![cutZ가0일 때 다섯 겹의 구 안쪽이 드러나는 실제 Three.js 렌더](images/clipped-shells-frame.png)

기본 상태는 `cutZ = 0`이다. 밝은 크림색 중심과 산호색 층이 시선을 안쪽으로 끌어들인다. 따뜻한 색과 차가운 색을 번갈아 놓았기 때문에 인접한 껍질의 경계도 쉽게 읽힌다. 정면에 가까운 시점에서는 동심원처럼 보이지만, 기울어진 시선과 안쪽의 명암이 깊이를 만든다.

![cutZ가-1.2일 때 작은 두 구가 사라지고 세 겹이 남는 실제 Three.js 렌더](images/clipped-shells-short.png)

‘더 깊이 열기’를 누르면 `cutZ = -1.2`가 된다. 작은 두 구가 사라져 청록색이 중심을 차지하고, 전체 윤곽도 줄어든다. 색을 직접 바꾼 것이 아니라 남는 표면의 구성이 달라진 것이다. 작품에 적용할 때는 자르는 양을 부드럽게 움직이는 것뿐 아니라, 특정 깊이에서 멈춰 색의 관계를 오래 보게 하는 방법도 생각할 수 있다.

이 글의 코드는 브라우저에서 두 상태를 실제 렌더링하고 각각 `960×540` PNG로 저장했다. 초기화 뒤 저장한 PNG는 기본 상태와 같은 바이트였고, 두 절단 위치의 PNG는 서로 달랐다. `390px` 화면에서는 캔버스가 `342×192.375` CSS 픽셀로 표시되어 비율과 가로 폭을 유지했다. 반지름, 단면 경계, 평면의 부호와 잘못된 입력을 다루는 수치 테스트도 `6개` 통과했다. 다른 GPU의 픽셀 일치나 모든 브라우저 호환성, 3D 파일의 절단 결과까지 확인했다는 뜻은 아니다.

변형할 때는 먼저 `cutZ`만 바꿔 남는 층을 고르고, 그다음 구의 간격이나 색을 조정하는 편이 좋다. 이 예제의 껍질에는 실제 두께가 없다. 테두리가 얇다고 느껴진다면 조명으로 숨기기보다 두께 있는 형상을 만들지, 얇은 표면의 감각을 유지할지 결정해야 한다. 클리핑은 그 결정을 대신하는 기능이 아니라, 이미 만든 형태의 어떤 부분을 관객에게 열어 보일지 고르는 도구다.
