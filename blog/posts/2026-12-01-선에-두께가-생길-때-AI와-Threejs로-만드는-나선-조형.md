---
title: "선에 두께가 생길 때, AI와 Three.js로 만드는 나선 조형"
description: "Three.js의 공간 곡선과 TubeGeometry로 나선 관을 만든다. AI 제작 명세, 실행 코드, 높이와 관 굵기 비교, 기하 교체와 PNG 저장을 통해 선이 부피로 바뀌는 과정을 살핀다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Giving a Curve Volume with AI and Threejs"
author: 육대근
date created: 2026-12-01
date modified: 2026-12-01
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/helix-tube-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 선에 두께가 생길 때, AI와 Three.js로 만드는 나선 조형

![매끄러운 나선 관을 표현한 개념 표지](images/helix-tube-cover.png)

*GPT Image 2로 생성한 개념 표지다. 표지의 조명과 막힌 단면은 아래 코드의 출력과 다르다. 실행 예제는 끝이 열린 관이며, 표면 방향을 색으로 보여 주는 재질을 사용한다.*

선은 경로를 보여 주고, 두께는 그 경로가 차지하는 공간을 보여 준다. 같은 나선도 가늘고 길게 늘어뜨리면 느슨한 궤적처럼 보이고, 짧고 굵게 압축하면 고리가 포개진 덩어리처럼 보인다. 좌표식을 새로 만들지 않아도 간격과 굵기의 관계만으로 조형의 인상이 달라진다.

이번에는 세 바퀴 감긴 공간 곡선을 만들고 그 경로를 따라 둥근 단면을 이어 붙인다. 높이와 관 반지름을 조절하면서 비어 있는 공간이 얼마나 남는지 비교한다. 제작의 초점은 복잡한 모델링보다 한 규칙을 입체의 감각으로 옮기는 데 있다.

AI에는 좌표 생성, Three.js 객체 연결, 입력값 검사를 나누어 구현하도록 요청할 수 있다. 여기서 모양을 만드는 것은 사인·코사인과 곡선 보간 규칙이다. 매 프레임 생성형 AI가 그림을 다시 만드는 방식은 아니며, AI는 설계와 구현을 돕고 결과를 선택하는 판단은 제작자에게 남는다.

## 중심선과 표면을 따로 생각하기

먼저 높이 방향으로 올라가며 세 바퀴 도는 중심선을 정한다. 매개변수 t가 0에서 1로 바뀔 때 각도는 0에서 6π로 변하고, 높이는 -h/2에서 h/2로 올라간다. x와 z는 반지름 1.25인 원을 그린다. 세 바퀴를 도는 동안 전체 높이가 h이므로 같은 각도에서 다음 바퀴까지의 수직 간격은 h/3이다.

이 식으로 만든 97개 제어점을 `CatmullRomCurve3`에 전달한다. 제어점 사이를 잇는 곡선은 보간된 나선이므로 연속 나선식 그 자체와 완전히 같다고 말하지 않는다. 기본 반지름이 정확히 1.25인 것은 제어점의 x·z 좌표다. [공식 곡선 문서](https://threejs.org/docs/#CatmullRomCurve3)에 따라 `centripetal` 보간과 열린 경로를 명시한다.

그 곡선을 [TubeGeometry](https://threejs.org/docs/#TubeGeometry)에 넣으면 경로를 따라 단면이 이어진 표면이 생긴다. 경로를 나누는 192구간과 원형 단면을 나누는 16구간은 서로 다른 설정이다. 앞의 값을 늘리면 진행 방향의 굽음이, 뒤의 값을 늘리면 단면의 둥근 정도가 더 세밀해진다. 둘을 늘린다고 작품의 여백이 좋아지는 것은 아니므로 먼저 현재 분할 수로 형태를 비교한다.

이 예제는 `MeshNormalMaterial`을 쓴다. [공식 재질 문서](https://threejs.org/docs/#MeshNormalMaterial)에서 설명하는 것처럼 법선 방향을 RGB 색으로 나타내는 재질이다. 무지갯빛이 금속 반사나 조명 시뮬레이션의 결과는 아니다. 조명을 따로 배치하지 않고도 표면 방향과 겹침을 읽기 쉽지만, 실물 재료를 판단하는 용도로 해석하면 안 된다.

## AI에 요청할 구현 범위를 작게 고정하기

다음은 같은 제작 과정을 시작할 때 쓸 수 있는 요청문이다. 특정 모델이 실제로 반환한 답변을 인용한 것이 아니라, 결과를 비교하기 쉽게 만든 제작 명세다.

```text
Three.js 0.187.0으로 열린 나선 관 한 개를 만들어 줘.
중심선은 반지름 1.25, 세 바퀴, 제어점 97개로 고정해.
전체 높이는 1.2~5.4, 관 반지름은 0.04~0.24에서 바꾸게 해.
centripetal CatmullRomCurve3와 TubeGeometry를 사용하고,
카메라는 고정해. 조명 대신 MeshNormalMaterial로 표면 방향을 보여 줘.
입력 변경 때 이전 geometry를 dispose하고 material은 재사용해.
초기화와 960×540 PNG 저장 버튼을 포함해.
중심선 반지름과 관 반지름을 혼동하지 않도록 코드와 설명을 나눠 줘.
```

실행에는 ES 모듈과 WebGL2를 지원하는 브라우저, 로컬 HTTP 서버가 필요하다. Three.js는 버전을 고정한 CDN에서 읽으므로 인터넷 연결도 필요하다. 빈 폴더에 아래 세 파일을 저장한다. `index.html`은 입력과 캔버스를 놓는 자리다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><title>나선 관 조형</title>
<style>body{background:#101522;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}label{margin-right:20px}button{margin:12px;padding:8px}</style>
<label>높이 <input id="height" type="range" min="12" max="54" value="36"></label>
<label>관 반지름 <input id="radius" type="range" min="4" max="24" value="12"></label>
<button id="reset">초기화</button><button id="save">PNG 저장</button>
<div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`helix.mjs`는 좌표만 만든다. 높이가 바뀌어도 x·z 좌표는 유지되므로, 화면 변화가 중심선의 반지름 변화와 섞이지 않는다.

```javascript
export function helixPoints(height = 3.6) {
  if (!Number.isFinite(height) || height < 1.2 || height > 5.4) {
    throw new RangeError('height must be between 1.2 and 5.4');
  }
  return Array.from({ length: 97 }, (_, i) => {
    const t = i / 96;
    const angle = 6 * Math.PI * t;
    return [1.25 * Math.cos(angle), height * (t - 0.5),
      1.25 * Math.sin(angle)];
  });
}
```

`app.mjs`는 곡선을 표면으로 바꾸고 화면에 그린다. `TubeGeometry`의 생성자 설정을 나중에 바꾸기만 해서는 기존 정점이 바뀌지 않으므로, 입력마다 새 geometry를 만들고 이전 geometry를 해제한다. 재질은 계속 공유한다. 이 예제에는 애니메이션 루프가 없으며 입력과 저장 때만 렌더링한다.

```javascript
import * as THREE from 'three';
import { helixPoints } from './helix.mjs';
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101522');
const camera = new THREE.PerspectiveCamera(42, 960 / 540, 0.1, 50);
camera.position.set(5, 3.5, 7);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540);
document.querySelector('#view').appendChild(renderer.domElement);
const height = document.querySelector('#height');
const radius = document.querySelector('#radius');
const material = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
let mesh;
function rebuild() {
  const points = helixPoints(Number(height.value) / 10).map(p => new THREE.Vector3(...p));
  const path = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const geometry = new THREE.TubeGeometry(path, 192, Number(radius.value) / 100, 16, false);
  if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
  mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);
  renderer.render(scene, camera);
}
height.addEventListener('input', rebuild);
radius.addEventListener('input', rebuild);
document.querySelector('#reset').addEventListener('click', () => {
  height.value = '36'; radius.value = '12'; rebuild();
});
document.querySelector('#save').addEventListener('click', () => {
  renderer.render(scene, camera);
  const link = document.createElement('a');
  link.download = 'helix-tube.png';
  link.href = renderer.domElement.toDataURL('image/png');
  link.click();
});
rebuild();
window.demo = { renderer, scene, camera, get mesh() { return mesh; }, revision: THREE.REVISION };
```

세 파일이 있는 폴더에서 다음 명령을 실행하고 `http://localhost:8000/`을 연다.

```bash
python3 -m http.server 8000
```

## 굵기보다 먼저 남는 틈을 보기

![기본 높이와 반지름으로 실행한 나선 관](images/helix-tube-frame.png)

*실제 예제의 PNG 출력. 높이 3.6, 관 반지름 0.12, 고정 카메라다.*

기본값에서 중심선의 바퀴 간 수직 간격은 1.2이고 관의 지름은 0.24다. 화면에는 틈이 넉넉하게 남아 각 바퀴를 따라 시선이 이동한다. 그러나 카메라가 비스듬히 보므로 화면상의 간격을 이 수치와 그대로 같다고 볼 수는 없다.

높이를 1.2로 내리고 관 반지름을 0.24로 올리면 아래처럼 압축된 형상이 된다. 이때 바퀴 간 수직 간격은 0.4이고 관의 지름은 0.48이다. 나선의 기울기와 국소 단면 방향까지 고려해야 정확한 최소 거리를 계산할 수 있지만, 이미 인접한 관이 겹칠 수 있는 설정이라는 점은 읽을 수 있다. 이 예제는 충돌 방지나 자기 교차 검사를 하지 않는다. 틈이 열린 조형을 원하면 높이를 올리거나 관 반지름을 줄여야 한다.

![높이를 줄이고 관을 굵게 만든 압축형 나선](images/helix-tube-compact.png)

*실제 비교 출력. 높이 1.2, 관 반지름 0.24. 겹침을 포함한 시각 실험이며 제작 가능한 물체의 검증은 아니다.*

`closed: false`는 경로의 끝과 시작을 연결하지 않는다는 뜻이다. 관 끝에 뚜껑을 씌우는 옵션이 아니다. 화면에서 안쪽도 보이도록 `DoubleSide`를 사용했지만, 이것으로 벽 두께나 내부 체적이 생기지는 않는다. 3D 프린트나 실물 가공으로 이어가려면 끝단과 두께, 교차, 출력용 메시의 조건을 별도로 설계해야 한다.

## 확인한 출력에서 다음 변수를 고르기

이 코드의 좌표 생성 검사 6개와 Three.js r187의 실제 브라우저 실행을 확인했다. 기본 geometry는 정점 3,281개와 인덱스 18,432개, 즉 삼각형 6,144개였다. 높이·굵기를 바꾸고 초기화한 뒤에도 렌더러가 추적하는 geometry 수는 1개였으며, 초기화한 PNG의 바이트는 최초 기본 출력과 같았다. 저장 버튼으로 받은 파일도 같은 960×540 PNG였다. 이 확인은 사용한 브라우저의 한 실행에 대한 것이며, 다른 GPU의 동일 픽셀이나 대규모 장면 성능까지 보장하지 않는다.

먼저 높이만 바꾸고, 다음에 관 굵기만 바꾸면 어떤 선택이 틈과 겹침을 만들었는지 구별하기 쉽다. 카메라 이동이나 시간에 따른 변형은 그 뒤에 추가할 수 있다. 계속 움직이는 작품으로 확장한다면 매 프레임 geometry를 새로 만드는 현재 방식을 그대로 쓰기보다 정점 갱신이나 셰이더 변형의 비용을 따로 검토해야 한다. 여기서는 그 확장을 실행하지 않았다.

AI가 만든 코드에 더 많은 효과를 붙이기 전에 한 번의 감김이 다음 감김과 어떤 간격으로 만나는지 보는 편이 좋다. 나선의 표정은 바퀴 수만으로 정해지지 않는다. 선이 차지한 부피와 그 사이에 남은 틈을 함께 고를 때, 수식은 화면 속 조형이 된다.
