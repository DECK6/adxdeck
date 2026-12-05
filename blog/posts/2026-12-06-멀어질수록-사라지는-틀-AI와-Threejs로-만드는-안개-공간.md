---
title: "멀어질수록 사라지는 틀, AI와 Three.js로 만드는 안개 공간"
description: "Three.js Fog로 반복된 3D 틀의 뒤쪽을 배경에 녹이는 공간 실습이다. AI 구현 명세와 실행 코드, 거리 범위별 실제 PNG를 비교하며 안개 효과와 물리적 볼륨의 차이를 살핀다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Fading Spatial Frames with AI and Threejs Fog"
author: 육대근
date created: 2026-12-06
date modified: 2026-12-06
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/fog-frames-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 멀어질수록 사라지는 틀, AI와 Three.js로 만드는 안개 공간

![푸른 안개 속으로 사라지는 청록색과 호박색 프레임의 개념 표지](images/fog-frames-cover.png)

*GPT Image 2로 만든 개념 표지다. 바닥과 입체적인 빛 번짐은 예제에 포함되지 않는다. 아래 두 비교 이미지는 실제 Three.js 코드에서 저장했다.*

같은 모양을 깊이 방향으로 나열하면 원근법만으로도 공간이 생긴다. 그런데 맨 뒤의 작은 모양까지 모두 선명하면 화면이 정교한 도형 문제처럼 보일 수 있다. 멀리 있는 형태가 배경에 녹아들게 하면 시선은 어디까지 들어가고, 어디서 멈출까.

이번에는 얇은 직사각형 틀을 열 개 놓고 안개가 완전히 짙어지는 거리만 바꾼다. 틀의 개수와 간격, 색, 카메라는 고정한다. 안개를 실제 연기처럼 시뮬레이션하지 않고, 표면 색을 깊이에 따라 배경색과 섞는 Three.js의 Fog를 사용한다.

AI는 좌표 배열과 버튼, 이미지 저장 코드를 만드는 보조자로 활용한다. 실행 중 매번 AI가 그림을 생성하는 방식은 아니다. 규칙으로 배치한 물체를 렌더링하고 한 변수의 결과를 비교하는 제너러티브 제작 실습이다. 코드 생성을 맡기더라도 어떤 관계를 고정할지는 제작자가 먼저 정해야 한다.

## 공간의 끝을 지우는 두 거리

[Fog 공식 문서](https://threejs.org/docs/#Fog)는 색과 near, far를 받는 안개 모델을 설명한다. near는 효과가 시작되는 거리, far는 안개색으로 완전히 섞이는 경계로 사용한다. 배경과 안개의 색을 같게 두면 멀리 있는 표면이 배경 안으로 사라지는 것처럼 보인다. 색이 다르면 뒤쪽 형태가 별도의 색으로 남을 수 있다.

실제 계산도 확인해 두면 이름 때문에 생기는 오해를 줄일 수 있다. 이 예제가 고정한 Three.js 0.187.0의 [안개 프래그먼트 셰이더](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/shaders/ShaderChunk/fog_fragment.glsl.js)는 일반 Fog에서 `smoothstep(fogNear, fogFar, vFogDepth)`로 섞는 비율을 만든다. 문서의 linear fog라는 분류를 화면 밝기가 거리마다 정확히 같은 양으로 바뀐다는 뜻으로 해석하지 않는다. [깊이 셰이더](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/shaders/ShaderChunk/fog_vertex.glsl.js)는 카메라 좌표계의 음의 z를 사용한다. 물체 중심과 카메라 사이의 유클리드 거리만으로 전체 표면의 결과를 설명할 수도 없다.

여기서는 카메라를 z=8에 놓고 기본 시선인 -z를 유지한다. 틀 중심의 z는 0, -3, -6 순서로 -27까지 이어지므로 중심 깊이는 8에서 35까지다. near는 8로 고정하고 far를 42와 24로 비교한다. far가 작아지면 뒤쪽의 더 많은 틀이 안개색과 같아진다. 이 far는 카메라의 클리핑 거리와 별개다. 카메라의 far는 100으로 유지하며, 물체를 장면에서 삭제하지도 않는다.

## AI에게 맡길 장면을 작게 정하기

아래 명세는 같은 실험을 만들 때 사용할 수 있는 요청 예시다. 특정 모델의 답변을 인용한 문장은 아니다. 조명이나 애니메이션을 한꺼번에 추가하면 무엇 때문에 깊이감이 바뀌었는지 구별하기 어렵다.

```text
Three.js 0.187.0으로 직사각형 틀10개를 -z 방향으로 간격3씩 배치해 줘.
틀은 네 개의 얇은 BoxGeometry로 만들고 청록색과 호박색을 번갈아 써.
MeshBasicMaterial로 조명 영향을 제외하고 카메라는(0,0,8)에 고정해.
배경과 Fog 색은 #172333, near는8, far는42/24 버튼으로 비교해.
초기화는far42로 되돌리고 PNG 저장 버튼을 넣어 줘.
깊이 배열 함수는 별도 파일로 두고 개수·간격을 검사해.
출력은960×540, 작은 화면에서도16:9를 유지해.
바닥·그림자·움직임·외부 모델은 추가하지 마.
```

실행 환경은 ES 모듈과 WebGL2를 지원하는 브라우저, Python 3의 로컬 서버, CDN에 접속할 인터넷 연결이다. 빈 폴더에 다음 세 파일을 저장한다. `index.html`에는 버튼과 캔버스가 들어갈 영역을 둔다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>안개 속 반복 프레임</title>
<style>body{background:#172333;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:0 10px 12px 0;padding:8px}output{display:block;margin-bottom:12px}</style>
<button id="long">멀리 남기기</button><button id="short">가까이 지우기</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`layout.mjs`는 틀 중심의 z 좌표만 만든다. 이 작은 함수에 장면 코드를 섞지 않으면 개수와 간격을 렌더링하지 않고 검증할 수 있다. 실수로 지나치게 큰 장면을 만들지 않도록 개수는 정수 1~1000, 간격은 0보다 크고 1000 이하로 제한한다. 이 상한은 성능 보증이 아니라 예제의 입력 경계다.

```javascript
export function frameDepths(count, spacing) {
  if (!Number.isInteger(count) || count < 1 || count > 1000 ||
      !Number.isFinite(spacing) || spacing <= 0 || spacing > 1000) {
    throw new RangeError('count integer1..1000, spacing positive and at most1000');
  }
  return Array.from({length:count}, (_,i) => i === 0 ? 0 : -i * spacing);
}
```

`app.mjs`에서는 배치와 재질을 한 번 만들고 버튼을 누를 때 안개의 far만 바꾼다. MeshBasicMaterial은 조명 없이 재질 색을 보여 주지만 이 예제의 안개 효과는 적용된다. 따라서 이번 비교에는 조명 밝기 변화가 끼어들지 않는다.

```javascript
import * as THREE from 'three';
import {frameDepths} from './layout.mjs';
const scene = new THREE.Scene();
scene.background = new THREE.Color('#172333');
scene.fog = new THREE.Fog('#172333',8,42);
const camera = new THREE.PerspectiveCamera(45,16/9,.1,100);
camera.position.set(0,0,8);
const renderer = new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);
renderer.setSize(960,540,false);
document.querySelector('#view').appendChild(renderer.domElement);
const vertical = new THREE.BoxGeometry(.14,3,.14);
const horizontal = new THREE.BoxGeometry(4.14,.14,.14);
frameDepths(10,3).forEach((z,i)=>{
  const material = new THREE.MeshBasicMaterial({color:i%2 ? '#efb671':'#76d5d2'});
  for(const x of [-2,2]){
    const mesh = new THREE.Mesh(vertical,material);
    mesh.position.set(x,0,z);scene.add(mesh);
  }
  for(const y of [-1.5,1.5]){
    const mesh = new THREE.Mesh(horizontal,material);
    mesh.position.set(0,y,z);scene.add(mesh);
  }
});
function render(far=42){
  scene.fog.far=far;
  document.querySelector('#readout').textContent=`near8 · far${far} · 틀10개 · 간격3`;
  renderer.render(scene,camera);
}
document.querySelector('#long').onclick=()=>render(42);
document.querySelector('#short').onclick=()=>render(24);
document.querySelector('#reset').onclick=()=>render();
document.querySelector('#save').onclick=()=>{
  const a=document.createElement('a');a.download='fog-frames.png';
  a.href=renderer.domElement.toDataURL('image/png');a.click();
};
render();
```

세 파일이 있는 폴더에서 아래 명령을 실행하고 `http://localhost:8000/`을 연다.

```bash
python3 -m http.server 8000
```

`setSize(960,540,false)`와 `max-width:100%;height:auto`를 함께 사용해 출력 버퍼와 화면 표시 크기를 나눴다. 작은 화면에서 줄어드는 것은 캔버스의 표시 크기이며 저장되는 PNG는 960×540이다. 애니메이션 루프가 없으므로 버튼을 누르지 않으면 장면을 계속 다시 그리지 않는다.

## 뒤쪽의 몇 겹을 남길 것인가

![far42에서 뒤쪽 틀이 차츰 흐려지는 실제 렌더링](images/fog-frames-frame.png)

*실제 960×540 출력. near=8, far=42다.*

처음에는 안쪽에 여러 겹의 작은 틀이 남는다. 청록색과 호박색의 교대가 멀리까지 이어지고, 중앙에 남은 작은 사각형들이 통로의 길이를 암시한다. 이 상태에서 가까이 지우기 버튼을 누르면 형태의 위치는 그대로인데 안쪽의 겹이 줄어든다.

![far24에서 뒤쪽 틀이 배경색으로 사라지는 실제 렌더링](images/fog-frames-short.png)

*같은 장면에서 far만 24로 줄인 출력이다.*

뒤쪽 틀의 중심 깊이가 24를 넘으면 그 틀은 배경에 거의 또는 완전히 묻힌다. 상자에는 두께가 있으므로 경계 부근에서 물체 전체를 하나의 중심점처럼 취급하지 않는다. 겹의 개수를 기계적으로 세기보다 어느 틀부터 색의 차이가 느껴지지 않는지 보는 편이 실제 화면을 판단하는 데 가깝다.

far를 줄인 화면은 공간을 더 짧게 읽히게 할 수도 있고, 보이지 않는 뒤쪽을 더 깊게 상상하게 할 수도 있다. 둘 중 하나를 정답으로 두지 않는다. 주변 화면과 연결해야 하는 작품이라면 바깥 실루엣을 남기고 안쪽만 지울 수 있고, 반복의 리듬을 강조하려면 더 많은 틀을 보이게 할 수 있다. 다음 변형에서는 far를 고정하고 틀 사이의 간격만 바꿔 두 효과를 따로 비교해 볼 수 있다.

## 확인한 범위와 안개라는 이름의 한계

깊이 배열 함수는 시작점, 마지막 위치, 간격, 소수 간격, 잘못된 개수와 간격을 다루는 테스트 6개를 통과했다. 실제 브라우저에서는 두 거리 버튼과 초기화, PNG 저장을 확인했다. 두 상태의 PNG는 달랐고 초기화 결과는 최초 출력과 바이트가 같았다. 저장 버튼으로 받은 파일은 선택된 캔버스와 같았다. 390px 화면에서 캔버스는 342×192.375 CSS px로 표시돼 16:9를 유지했다. 이는 이 실행 환경의 확인이며 모든 GPU에서 같은 픽셀이 나온다는 보증은 아니다.

이 안개는 공간을 채운 연기의 흐름, 광선의 산란, 빛줄기나 물체 뒤로 드리운 그림자를 계산하지 않는다. 배경에 녹아 보이는 틀도 여전히 장면에 있으므로 안개를 성능 최적화 수단으로 생각해서는 안 된다. 나중에 직접 작성한 셰이더 재질로 바꾼다면 기본 재질에서 보던 Fog가 자동으로 이어진다고 가정하지 말고 별도로 확인해야 한다.

이번 실습에서 얻을 것은 사실적인 안개 한 장보다, 반복된 형태의 어느 깊이까지 관객에게 보여 줄지 조절하는 방법이다. AI에 복잡한 공간을 한꺼번에 요구하기 전에 고정된 장면과 두 개의 비교값을 만들면 코드의 오류와 시각적 선택을 나누어 다룰 수 있다.
