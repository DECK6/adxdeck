---
title: "같은 프레임이 다른 공간이 될 때, AI와 Three.js 카메라"
description: "같은 프레임 배열을 원근·직교 카메라로 비교하며 공간의 리듬을 만든다. AI 제작 명세와 Three.js 실행 코드, 기준 평면의 크기 맞추기, 간격 조절과 PNG 저장을 연결한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Changing Spatial Rhythm with AI and Threejs Cameras"
author: 육대근
date created: 2026-11-30
date modified: 2026-11-30
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/depth-frames-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 같은 프레임이 다른 공간이 될 때, AI와 Three.js 카메라

![어두운 공간 속에서 멀어지는 사각 프레임을 표현한 개념 표지](images/depth-frames-cover.png)

*GPT Image 2로 생성한 개념 표지다. 발광 효과와 비스듬한 시점은 아래 실행 예제에 포함되지 않는다. 예제는 정면에서 얇은 선을 비교한다.*

같은 크기의 사각형을 깊이 방향으로 늘어놓으면 통로처럼 보일 것 같다. 그런데 카메라를 바꾸면 통로는 겹쳐진 평면 무늬로 바뀐다. 좌표와 색은 그대로인데 공간을 읽는 방식이 달라진다. 이 차이는 모델을 더 복잡하게 만들기 전에 시도해 볼 제작 변수다.

이번에는 사각 프레임 12개를 놓고 원근 카메라와 직교 카메라를 전환한다. 각 프레임은 조금씩 회전하고 옆으로 흔들리지만, 두 카메라 사이에서 배열 자체를 바꾸지는 않는다. 비교할 대상이 명확해야 화면의 차이를 투영 방식에 연결할 수 있다.

AI는 이 비교를 구현하는 코드와 검증 조건을 정리하는 보조 역할을 맡을 수 있다. 규칙으로 프레임을 배열하는 것은 알고리즘 기반 제너러티브 작업이며, 실행할 때마다 AI가 새 그림을 생성하는 구조는 아니다. 어떤 투영이 작품의 의도에 맞는지 판단하는 일은 제작자에게 남는다.

## 기준 평면 하나를 맞춰야 비교가 보인다

[Three.js의 원근 카메라](https://threejs.org/docs/#PerspectiveCamera)는 시야각과 화면 비율을 사용한다. 예제에서는 수직 시야각 45도, 화면 비율 960/540, 카메라 위치 `(0, 0, 8)`을 쓴다. 카메라는 원점을 향한다. 프레임은 z=0에서 시작해 음의 z 방향으로 멀어진다.

[직교 카메라](https://threejs.org/docs/#OrthographicCamera)는 거리 때문에 물체의 화면 크기가 줄어들지 않는다. 그렇다고 두 카메라를 아무 설정으로 만들고 비교하면 안 된다. 한쪽이 처음부터 더 확대되어 있으면 투영의 차이와 전체 배율의 차이를 혼동하기 쉽다.

여기서는 가장 앞의 z=0 평면에서 두 카메라의 화면 범위를 맞춘다. 수직 시야각이 θ이고 기준 평면까지의 거리가 d라면 원근 카메라가 보는 반높이는 `d × tan(θ/2)`다. 이 예제에서는 `8 × tan(22.5°)`, 약 3.314다. 직교 카메라의 위·아래 경계를 이 값과 그 음수로 두고 좌우에는 화면 비율을 곱한다. 두 카메라의 zoom은 기본값 1을 유지한다.

이 일치는 기준 평면에만 해당한다. 기본 간격 0.65에서 마지막 프레임의 z는 -7.15다. 같은 방향의 길이를 비교하면 원근 투영의 배율은 앞쪽에 비해 `8/15.15`, 약 0.528이 된다. 각 프레임의 회전까지 달라지므로 화면에서 보이는 외접 사각형의 폭이 모두 이 비율이라는 뜻은 아니다. 직교 투영에서는 같은 방향의 길이가 깊이에 따라 줄어들지 않는다.

## AI에게 형태보다 비교 조건을 먼저 건넨다

다음은 구현을 요청할 때 쓸 수 있는 명세다. 실제 AI 응답을 인용한 것이 아니라, 무엇을 고정하고 무엇을 바꿀지 정리한 제작용 프롬프트다.

```text
Three.js 0.187.0으로 사각 프레임 12개를 정면에서 보는 예제를 만들어줘.
프레임마다 네 점을 LineLoop로 연결하고 같은 geometry를 공유해줘.
위치는 x=0.45*sin(i*pi/6), y=0.2*sin(i*pi/6), z=-i*spacing,
z축 회전은 i*0.09라디안으로 고정해줘. i는 0부터 11까지야.
원근 카메라는 수직 FOV 45도, 위치 (0,0,8), 원점을 바라보게 해줘.
직교 카메라는 z=0 기준 평면에서 원근 카메라와 화면 크기를 맞춰줘.
카메라 선택, 간격 0.30~1.20, 초기화, 960x540 PNG 저장을 제공해줘.
자동 애니메이션·조명·블룸·안개·마우스 회전은 넣지 말고,
간격을 바꿀 때 geometry를 새로 만들지 않게 해줘.
두 모드에서 같은 좌표를 쓰는지와 초기화 복원을 확인할 방법도 설명해줘.
```

이 명세에서 중요한 부분은 효과를 많이 넣는 것이 아니다. 카메라를 전환할 때 좌표가 바뀌지 않는지, 간격을 조정할 때 깊이만 바뀌는지가 먼저다. 블룸이나 안개를 함께 넣으면 투영 외의 단서가 비교를 가릴 수 있다. 얇은 선만으로 시작하면 차이가 어디에서 생기는지 읽기 쉬워진다.

아래 세 파일을 같은 폴더에 저장한다. 인터넷에 연결된 WebGL 지원 브라우저와 로컬 HTTP 서버를 사용한다. 라이브러리는 CDN의 0.187.0으로 고정했다. 최신 버전 전체의 동작을 보증하는 예제는 아니다.

`index.html`

```html
<!doctype html><html lang="ko"><meta charset="UTF-8"><title>프레임과 카메라</title>
<style>body{margin:24px;background:#080f20;color:#eee;font:16px sans-serif}canvas{display:block;max-width:100%;height:auto;margin-top:16px}label,button{margin-right:16px}</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<label>카메라 <select id="mode"><option value="perspective">원근</option><option value="orthographic">직교</option></select></label>
<label>간격 <input id="spacing" type="range" min="30" max="120" value="65"><output id="value">0.65</output></label>
<button id="reset">초기화</button><button id="save">PNG 저장</button>
<canvas id="art"></canvas><script type="module" src="./app.mjs"></script></html>
```

`layout.mjs`는 프레임의 중심과 기준 평면의 반높이를 계산한다. UI보다 넓은 함수 입력 범위도 검사하되, 이번 화면에서는 프레임 수를 12개로 고정한다.

```javascript
export function frameCenters(count=12, spacing=0.65) {
  if (!Number.isInteger(count) || count<2 || count>64) throw new RangeError('count 2..64');
  if (!Number.isFinite(spacing) || spacing<=0 || spacing>1.2) throw new RangeError('spacing (0,1.2]');
  return Array.from({length:count},(_,i)=>[
    0.45*Math.sin(i*Math.PI/6), 0.2*Math.sin(i*Math.PI/6), -i*spacing
  ]);
}
export function referenceHalfHeight(fovDegrees, distance) {
  if (!Number.isFinite(fovDegrees) || fovDegrees<=0 || fovDegrees>=180 || !Number.isFinite(distance) || distance<=0) throw new RangeError('valid FOV and positive distance required');
  return distance*Math.tan(fovDegrees*Math.PI/360);
}
```

`app.mjs`는 같은 프레임을 두 카메라로 렌더링한다. [LineLoop](https://threejs.org/docs/#LineLoop)는 마지막 점을 첫 점에 이어 닫힌 선을 만든다. 네 꼭짓점만 넣어도 사각형이 닫히므로 첫 점을 다시 덧붙이지 않았다.

```javascript
import * as THREE from 'three';
import {frameCenters,referenceHalfHeight} from './layout.mjs';
const canvas=document.querySelector('#art');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1); renderer.setSize(960,540);
const scene=new THREE.Scene(); scene.background=new THREE.Color('#080f20');
const perspective=new THREE.PerspectiveCamera(45,960/540,0.1,50);
const half=referenceHalfHeight(45,8), aspect=960/540;
const orthographic=new THREE.OrthographicCamera(-half*aspect,half*aspect,half,-half,0.1,50);
for(const c of [perspective,orthographic]) {c.position.set(0,0,8);c.lookAt(0,0,0);}
const geometry=new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(-1.6,-1,0),new THREE.Vector3(1.6,-1,0),
  new THREE.Vector3(1.6,1,0),new THREE.Vector3(-1.6,1,0)
]);
const frames=Array.from({length:12},(_,i)=>{
  const material=new THREE.LineBasicMaterial({color:new THREE.Color().setHSL(0.08+i*0.045,0.85,0.65)});
  const frame=new THREE.LineLoop(geometry,material);
  frame.rotation.z=i*0.09;scene.add(frame);return frame;
});
const mode=document.querySelector('#mode'), spacing=document.querySelector('#spacing');
function render(){renderer.render(scene,mode.value==='orthographic'?orthographic:perspective);}
function update(){
  frameCenters(12,Number(spacing.value)/100).forEach((p,i)=>frames[i].position.set(...p));
  document.querySelector('#value').value=(Number(spacing.value)/100).toFixed(2);render();
}
mode.addEventListener('change',render);spacing.addEventListener('input',update);
document.querySelector('#reset').addEventListener('click',()=>{mode.value='perspective';spacing.value='65';update();});
document.querySelector('#save').addEventListener('click',()=>{render();const a=document.createElement('a');a.download='depth-frames.png';a.href=canvas.toDataURL('image/png');a.click();});
update();
// Reproducible inspection data; not an animation loop.
window.demo={THREE,renderer,scene,perspective,orthographic,frames,render};
```

터미널에서 세 파일이 있는 폴더로 이동한 뒤 실행한다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8000/`을 연다. 모듈 파일을 `file://`로 직접 열지 않는다. 빈 화면이면 먼저 브라우저 콘솔에서 CDN 모듈 로드 실패나 WebGL 오류를 확인한다. 회사·전시장 네트워크에서는 외부 CDN 접근이 제한될 수 있으므로 실제 전시 환경에서도 별도로 확인해야 한다.

## 깊이를 바꿨는데 화면이 그대로인 이유

![기본 원근 카메라에서 안쪽으로 작아지는 사각 프레임 배열의 실제 출력](images/depth-frames-frame.png)

*실제 예제의 원근 모드, 간격 0.65에서 저장한 960×540 PNG다.*

원근 모드에서 간격을 늘리면 뒤쪽 프레임이 더 멀어진다. 앞의 프레임은 z=0에 남고 안쪽 프레임은 더 작아진다. 사각형의 회전과 중심 이동이 겹치면서 중심을 향해 접혀 들어가는 듯한 리듬이 생긴다. 간격을 좁히면 선들의 크기 차이가 줄고 서로 얽힌 윤곽이 눈에 들어온다.

![직교 카메라에서 크기를 유지한 채 겹쳐지는 사각 프레임 배열의 실제 출력](images/depth-frames-ortho.png)

*같은 좌표·회전·색을 직교 모드로 본 실제 출력이다.*

직교 모드에서는 간격을 0.65에서 1.20으로 바꿔도 이 예제의 PNG가 같았다. z 좌표는 실제로 달라졌지만, 정면 카메라의 화면 좌표는 그 깊이에 의존하지 않기 때문이다. 앞뒤 순서도 유지되고, 거리 기반 안개나 조명, 원근에 따른 선 크기 변화도 넣지 않았다. 따라서 이 조건에서는 간격이 화면에 드러나지 않는다. UI가 고장 난 것으로 판단하기 전에, 선택한 투영이 무엇을 지워 버리는지 살펴봐야 한다.

다만 직교 카메라가 3D 정보를 모두 없앤다는 뜻은 아니다. 물체를 가리는 순서, 회전으로 바뀌는 윤곽, 카메라 방향, 클리핑 범위는 여전히 영향을 줄 수 있다. 비스듬한 카메라로 바꾸거나 안개를 넣는 경우까지 동일한 결과라고 일반화하지 않는다. 이번 비교는 정면 시점과 동일한 앞뒤 순서를 유지한 프레임 배열에 한정된다.

`render()`는 입력이 바뀔 때만 호출한다. 간격 조절은 기존 객체의 position만 바꾸며 geometry를 다시 만들지 않는다. 두 카메라의 설정값을 나중에 직접 바꾸면 공식 문서가 안내하는 `updateProjectionMatrix()` 호출도 필요하다. 현재 UI는 카메라 속성을 고치지 않고 사용할 카메라만 선택한다.

## 공간의 깊이를 남길지, 겹침의 밀도를 남길지

원근 모드는 앞에서 뒤로 들어가는 흐름을 강조하기에 알맞다. 반대로 직교 모드는 앞뒤 크기 차이를 지워 선의 겹침과 회전 간격을 비교하기 좋다. 어느 쪽이 더 사실적이거나 더 예술적인지 고르는 문제가 아니다. 관객이 먼저 읽었으면 하는 것이 통로의 깊이인지, 반복되는 윤곽의 밀도인지 정하는 선택이다.

변형할 때는 한 번에 하나씩 바꾸는 편이 좋다. `i*0.09`를 0으로 바꾸면 회전의 리듬이 사라지고, x·y의 진폭을 0으로 바꾸면 중심이 정렬된다. 색 변화를 없애면 깊이를 암시하던 색의 순서도 약해진다. 이런 변형은 독자가 확장해 볼 제안이며, 아래 검증 결과에 포함한 별도 출력은 아니다.

실제로 확인한 범위는 Three.js r187의 브라우저 실행, 두 모드의 좌표 동일성, 간격 0.65→1.20, 초기화, PNG 저장 버튼이다. 기본 원근 출력과 초기화 후 저장한 PNG의 해시가 같았고, 직교 모드의 두 간격 출력도 같았다. 그와 별도로 위치·입력 범위·기준 평면 계산을 검사하는 수치 테스트 6개를 통과했다. 이 장면에서는 geometry 1개, 렌더 호출 12회, 선분 48개가 관찰됐다. 이것을 다른 GPU의 픽셀 일치나 대규모 장면의 성능 보장으로 해석하지 않는다.

AI가 제안한 코드가 실행된다는 사실과 작품에서 원하는 공간이 만들어졌다는 판단은 다르다. 동일한 배열을 두 방식으로 저장해 나란히 읽어 보면, 더 복잡한 형상을 추가하기 전에 카메라 하나로 결정할 수 있는 부분이 보인다.
