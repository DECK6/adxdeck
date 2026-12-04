---
title: "형태는 그대로, AI와 Three.js로 옮기는 빛의 방향"
description: "Three.js DirectionalLight의 방향을 바꿔 같은 고리 조형물의 명암을 비교한다. AI 제작 명세, 방위각 좌표 계산과 실행 코드, 실제 PNG 출력으로 형태·재질·카메라를 고정한 조명 실험을 만든다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Sculpting Light Direction with AI and Threejs"
author: 육대근
date created: 2026-12-05
date modified: 2026-12-05
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/light-direction-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 형태는 그대로, AI와 Three.js로 옮기는 빛의 방향

![왼쪽의 따뜻한 빛과 푸른 주변광으로 드러나는 고리 조형물의 개념 표지](images/light-direction-cover.png)

*GPT Image 2로 생성한 개념 표지다. 표지의 질감과 조명은 실제 실행 결과와 다르다. 아래 두 비교 이미지는 예제 코드에서 저장했다.*

같은 입체를 보고 있는데도 빛이 닿는 쪽을 바꾸면 형태가 다르게 읽힌다. 밝은 면이 넓어지면 덩어리가 앞으로 나오고, 구멍 안쪽이 어두워지면 깊이가 강조된다. 제작 중 화면이 밋밋해 보일 때 정점을 더하거나 재질을 복잡하게 만들기 전에 조명의 방향만 바꿔 볼 이유다.

이번에는 아이보리색 고리 하나를 만들고 왼쪽 위와 오른쪽 위에서 오는 빛을 비교한다. 고리의 형태와 회전, 카메라, 재질, 빛의 색과 세기는 고정한다. 바꾸는 것은 방향광의 방위각 하나다. 한 번에 하나의 관계만 바꾸면 어떤 선택이 화면을 바꿨는지 찾기 쉽다.

AI는 조명 위치의 계산과 버튼 연결, 저장 기능을 구현하는 보조자로 쓸 수 있다. 실행 화면을 매번 생성형 AI가 그리는 것은 아니다. 여기서는 수식으로 조명을 배치하고 Three.js가 표면의 명암을 렌더링한다. AI를 이용한 제작과 규칙에 따른 이미지 생성의 역할을 나누어 이해하는 작은 실험이다.

## 방향광을 돌리는 기준은 회전값이 아니다

[DirectionalLight 공식 문서](https://threejs.org/docs/#DirectionalLight)는 방향광을 아주 멀리서 오는 평행한 광선처럼 다룬다고 설명한다. 방향은 조명의 `position`에서 `target`으로 향하는 관계로 결정된다. 조명 객체의 `rotation`을 바꾸는 방식으로는 방향을 제어하지 않는다.

이 예제는 target을 원점에 놓고, 원점을 중심으로 반지름 5인 구면 위에 조명의 위치를 잡는다. 방위각 a는 +z에서 +x 쪽으로 도는 각도, 고도 e는 수평면에서 위로 올라가는 각도로 정한다. 위치는 x = r cos(e) sin(a), y = r sin(e), z = r cos(e) cos(a)로 계산한다. 코드 안에서는 도 단위 각도를 라디안으로 바꾼다.

고도는 35도로 고정하고 방위각을 -60도와 60도로 비교한다. x의 부호만 바뀌고 y와 z는 같다. 카메라도 +z 쪽에서 원점을 바라보므로 화면의 왼쪽 위와 오른쪽 위에서 오는 빛을 비교하기 쉽다. 이 좌표계의 약속을 먼저 적어 두어야 AI가 작성한 코드에서 각도의 기준을 확인할 수 있다.

여기서 반지름 5는 방향을 표현하기 위한 위치 값이다. DirectionalLight를 같은 방향으로 더 멀리 옮겨도 점광원처럼 거리 때문에 어두워지는 모델은 아니다. 빛의 세기는 `intensity`로 따로 정한다. 또한 표면의 명암과 다른 물체에 드리우는 그림자는 구분해야 한다. 이번 예제에는 바닥이나 그림자 맵을 넣지 않는다. 고리 안쪽이 어둡게 보인다고 해서 자기 그림자가 계산되었다는 뜻은 아니다.

## AI에 맡길 범위를 세 파일로 고정하기

다음은 같은 실험을 요청할 때 사용할 수 있는 명세다. 특정 모델의 실제 답변을 인용한 문장은 아니다. 기능을 많이 나열하기보다 유지할 값과 바꿀 값을 분명하게 적는다.

```text
Three.js 0.187.0으로 고리 조형물 하나의 조명 비교 예제를 만들어 줘.
TorusGeometry(1.35,0.42,32,96), 아이보리 MeshStandardMaterial을 써.
카메라와 고리 회전, 재질, 조명 세기는 고정해.
DirectionalLight의 target은 원점, 고도는35도, 위치 반지름은5로 해.
방위각은+z에서+x 방향을 양수로 정의하고 -60도/60도 버튼을 넣어.
좌표 계산은 별도 함수로 두고 유한수·고도·양수 반지름을 검사해.
초기화는-60도, PNG는960×540으로 저장하게 해.
CSS로 줄여도16:9를 유지하고, 그림자나 애니메이션은 추가하지 마.
```

실행에는 ES 모듈과 WebGL2를 지원하는 브라우저, Python 3의 로컬 서버, CDN 접속을 위한 인터넷 연결이 필요하다. 빈 폴더에 아래 세 파일을 저장한다. 먼저 `index.html`에 버튼과 표시 영역을 둔다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>빛의 방향으로 읽는 형태</title>
<style>body{background:#101522;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:0 10px 12px 0;padding:8px}output{display:block;margin-bottom:12px}</style>
<button id="left">왼쪽 빛</button><button id="right">오른쪽 빛</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`light.mjs`는 각도를 위치로 바꾼다. 단위와 축의 정의가 맞는지 화면을 보면서 추측하지 않도록 계산을 분리했다. 고도는 -90도에서 90도 사이, 반지름은 양수만 허용한다. 방위각에는 한 바퀴를 넘는 값도 허용하므로 25도와 385도는 같은 방향이다.

```javascript
export function lightPosition(azimuth, elevation = 35, radius = 5) {
  if (![azimuth, elevation, radius].every(Number.isFinite) ||
      Math.abs(elevation) > 90 || radius <= 0) {
    throw new RangeError('finite angles, elevation within ±90, positive radius required');
  }
  const a = (azimuth % 360) * Math.PI / 180;
  const e = elevation * Math.PI / 180;
  return { x: radius * Math.cos(e) * Math.sin(a),
    y: radius * Math.sin(e), z: radius * Math.cos(e) * Math.cos(a) };
}
```

`app.mjs`는 geometry와 material을 한 번 만들고 버튼 입력 때 방향광의 위치만 바꿔 다시 그린다. 약한 HemisphereLight를 유지해 빛의 반대쪽도 완전히 검게 사라지지 않게 했다. 이 주변광의 색과 세기도 두 비교에서 동일하다. target을 scene에 추가하는 부분은 목표 위치를 장면 안에서 명시적으로 관리하기 위한 것이다.

```javascript
import * as THREE from 'three';
import { lightPosition } from './light.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101522');
const camera = new THREE.PerspectiveCamera(42, 960 / 540, 0.1, 100);
camera.position.set(0, 0, 7);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540, false);
document.querySelector('#view').append(renderer.domElement);
const geometry = new THREE.TorusGeometry(1.35, 0.42, 32, 96);
const material = new THREE.MeshStandardMaterial({ color: '#f0dcc0', roughness: 0.5, metalness: 0 });
const sculpture = new THREE.Mesh(geometry, material);
sculpture.rotation.set(0.2, -0.35, 0.15);
scene.add(sculpture);
scene.add(new THREE.HemisphereLight('#a6c9ee', '#161526', 0.6));
const light = new THREE.DirectionalLight('#fff0d5', 3);
scene.add(light);
scene.add(light.target);
light.target.position.set(0, 0, 0);

function setAzimuth(angle) {
  const p = lightPosition(angle);
  light.position.set(p.x, p.y, p.z);
  document.querySelector('#readout').textContent =
    `방위각 ${angle}° · 고도 35° · 위치 (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
  renderer.render(scene, camera);
}
document.querySelector('#left').addEventListener('click', () => setAzimuth(-60));
document.querySelector('#right').addEventListener('click', () => setAzimuth(60));
document.querySelector('#reset').addEventListener('click', () => setAzimuth(-60));
document.querySelector('#save').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'light-direction.png';
  link.href = renderer.domElement.toDataURL('image/png');
  link.click();
});
setAzimuth(-60);
```

세 파일을 저장한 폴더에서 아래 명령을 실행하고 `http://localhost:8000/`을 연다.

```bash
python3 -m http.server 8000
```

`setSize(960, 540, false)`는 출력 버퍼 크기를 정하면서 인라인 CSS 크기는 쓰지 않게 한다. 화면에서는 `max-width`와 `height:auto`가 비율을 유지한다. `preserveDrawingBuffer`는 이 작은 예제의 PNG 저장을 단순하게 만들기 위한 설정이다. 고해상도 애니메이션의 성능을 검증한 설정으로 받아들이지는 않아야 한다.

## 밝은 면의 위치를 비교하기

![방위각 마이너스60도에서 왼쪽 위의 빛으로 렌더링한 고리](images/light-direction-frame.png)

*실제 960×540 출력. 방위각 -60도, 고도 35도다.*

처음에는 왼쪽 빛이 켜진다. 밝은 부분만 보지 말고 밝음에서 어두움으로 넘어가는 폭, 안쪽 곡면의 명암, 바깥 실루엣을 함께 본다. 이제 오른쪽 빛 버튼을 누른다. 구멍의 위치와 외곽선은 그대로인데 표면에서 눈이 먼저 머무는 자리가 달라진다. 형태를 변형한 효과와 조명을 옮긴 효과를 분리해서 보는 연습이다.

![방위각60도에서 오른쪽 위의 빛으로 렌더링한 같은 고리](images/light-direction-right.png)

*같은 geometry·카메라·재질에서 방위각만 60도로 바꾼 실제 출력이다.*

두 이미지를 정확한 좌우 반전이라고 생각할 필요는 없다. 고리가 이미 비스듬하게 회전해 있고, 표면의 법선과 카메라의 관계도 고정되어 있기 때문이다. 빛의 위치가 좌우 대칭이라는 사실과 최종 픽셀이 대칭이라는 주장은 다르다.

다음 실험에서는 한 값씩 바꿔 본다. 고도를 낮추면 옆면을 스치는 빛의 성격을 비교할 수 있고, `roughness`를 낮추면 하이라이트가 더 집중되는지 살필 수 있다. 둘을 동시에 바꾸면 방향의 영향과 재질의 영향을 구분하기 어렵다. 화면이 너무 어둡다면 먼저 어느 면을 보여 주려는지 정하고, 그다음 방향광과 주변광의 균형을 조정하는 편이 좋다.

## 확인한 결과와 전시로 넓힐 때의 차이

좌표 함수는 기준 방향, 사분의1회전, 고도, 좌우 대칭과 거리, 한 바퀴 주기, 잘못된 입력을 다루는 테스트 6개를 통과했다. 실제 브라우저에서 두 방향 버튼과 초기화, PNG 저장을 확인했다. 오른쪽 출력은 왼쪽 출력과 달랐으며, 초기화한 PNG는 최초 출력과 바이트가 같았다. 저장 버튼으로 받은 PNG도 선택한 방향의 캔버스 PNG와 같았다.

390px 너비에서는 캔버스가 342×192.375 CSS 픽셀로 표시되어16:9를 유지했고, 출력 파일은 계속960×540이었다. 이 확인은 사용한 브라우저 실행의 범위다. 모든 GPU에서 같은 픽셀, 실제 휴대전화 터치, 장시간 전시 운용까지 검증한 것은 아니다. 이 글의 이미지는 정적 비교이며 버튼은 위 코드로 실행한 예제에 있다.

실제 전시의 조명은 화면 안의 DirectionalLight와 같은 조건이 아니다. 광원의 크기와 거리, 표면 재료, 주변 공간의 반사가 결과에 영향을 준다. 이 예제를 전시장 조도 계산기로 사용할 수는 없다. 대신 어떤 방향에서 형태가 읽히기를 원하는지 비교하고, 제작 의도를 구체화하는 도구로 쓸 수 있다.

AI에 다음 구현을 요청할 때도 “더 멋진 조명”보다 “형태는 고정하고 고도만 바꾸며 두 결과를 저장하게 해 달라”처럼 관찰할 관계를 좁히면 좋다. 기술을 더하는 일이 아니라 보여 줄 면을 선택하는 일에서 시작하면, 조명 코드는 작품의 시선을 설계하는 수단이 된다.
