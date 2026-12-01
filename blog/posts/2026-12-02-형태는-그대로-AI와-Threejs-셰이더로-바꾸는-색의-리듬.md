---
title: "형태는 그대로, AI와 Three.js 셰이더로 바꾸는 색의 리듬"
description: "Three.js ShaderMaterial로 구 표면에 색 띠를 그린다. AI 제작 명세와 실행 코드, 반복 수·위상 비교, 색 공간 처리와 PNG 저장으로 형태를 바꾸지 않고 표면의 리듬을 설계한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Painting Sphere Bands with AI and Threejs Shaders"
author: 육대근
date created: 2026-12-02
date modified: 2026-12-02
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/shader-bands-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 형태는 그대로, AI와 Three.js 셰이더로 바꾸는 색의 리듬

![청록과 주황의 색 띠가 감긴 구를 표현한 개념 표지](images/shader-bands-cover.png)

*GPT Image 2로 생성한 개념 표지다. 표지의 질감과 조명은 실행 결과와 다르다. 아래 두 예제 이미지는 실제 코드에서 저장했다.*

입체의 인상을 바꾸려면 반드시 정점을 움직여야 할까. 같은 구라도 넓고 부드러운 색 띠를 두르면 느긋한 덩어리처럼 보이고, 띠를 촘촘하게 나누면 표면을 따라 시선이 빠르게 이동한다. 형태가 고정되어 있을 때 오히려 색의 반복과 배치가 하는 일이 더 잘 드러난다.

이번에는 Three.js의 구 하나에 청록과 주황이 번갈아 나타나는 표면을 만든다. 반복 수와 위상을 조절하되 구의 기하와 카메라는 그대로 둔다. 제작 질문은 단순하다. 같은 입체 위에서 색의 리듬을 얼마나 바꿀 수 있을까.

AI는 셰이더의 수식을 코드로 옮기고, 입력 UI와 검증 함수를 연결하는 일을 도울 수 있다. 화면의 색을 매번 생성형 AI가 그리는 것은 아니다. 실제 이미지는 GPU에서 실행되는 짧은 수식으로 만들어진다. 생성형 AI를 구현 보조로 쓰는 일과 알고리즘으로 이미지를 생성하는 일을 구별하면, 무엇을 수정해야 결과가 달라지는지 찾기 쉽다.

## 색을 놓을 좌표와 규칙을 정하기

[SphereGeometry](https://threejs.org/docs/#SphereGeometry)는 구의 정점과 함께 표면 좌표인 UV를 제공한다. 이 예제는 그중 세로 방향인 v만 사용한다. v가 0에서 1로 바뀌는 동안 다음 혼합값이 두 색 사이를 오간다.

w = 0.5 + 0.5 × sin(2π × (f × v + p))

f는 반복 수, p는 한 주기를 기준으로 한 위상이다. w가 0이면 청록, 1이면 주황이며 그 사이는 연속적으로 섞인다. f가 6이면 전체 v 구간에 여섯 번의 색 주기가 놓인다. 이는 화면에서 항상 주황 띠 여섯 개를 셀 수 있다는 뜻은 아니다. 카메라에 보이는 면과 구의 곡률, 위상에 따라 보이는 부분이 달라진다.

위상을 0.25 올리면 파형이 4분의 1주기 진행한다. 반복 수는 유지되지만 어느 위치에 주황이 놓이는지가 바뀐다. 위상 0과 1은 수학적으로 같은 패턴이다. 반대로 반복 수를 늘리면 UV 좌표 안의 간격이 좁아진다. 화면의 픽셀 간격이나 표면적당 띠의 면적이 일정해지는 것은 아니다. 구의 극점과 투영으로 인한 압축을 함께 보아야 한다.

[ShaderMaterial 공식 문서](https://threejs.org/docs/#ShaderMaterial)는 사용자 정의 GLSL 셰이더와 uniform 전달 방식을 설명한다. vertex shader에서는 표면 좌표와 법선을 넘기고, fragment shader에서는 혼합값과 최종 색을 계산한다. 슬라이더의 값은 `uniform.value`로 전달한다. 이 값만 바꿀 때 구의 geometry를 새로 만들 필요는 없다.

## AI에 요청할 범위와 실행 파일

다음은 제작을 시작할 때 사용할 수 있는 요청문이다. 특정 AI의 실제 답변을 인용한 것이 아니라, 작은 결과물을 재현하기 위한 명세다.

```text
Three.js 0.187.0과 WebGLRenderer로 구 표면의 색 띠를 만들어 줘.
SphereGeometry(1.5, 64, 48)와 ShaderMaterial을 사용해.
혼합값은 0.5 + 0.5 * sin(2*pi*(frequency*v+phase))로 정해.
반복 수는 정수 2~16, 위상은 0~100% 슬라이더로 조절하게 해.
색은 청록과 주황이고, uniform 값만 바꾸며 geometry는 재사용해.
법선과 고정 방향의 내적으로 간단한 명암을 주되 물리 조명이라고 설명하지 마.
색 공간 변환을 포함하고, 초기화와 960×540 PNG 저장을 지원해.
CPU에서 같은 혼합식을 검사하는 함수를 UI의 표본값 표시에도 사용해.
```

실행에는 ES 모듈과 WebGL2를 지원하는 브라우저, Python 3의 로컬 HTTP 서버가 필요하다. Three.js를 버전이 고정된 CDN에서 가져오므로 인터넷 연결도 필요하다. 빈 폴더에 아래 세 파일을 저장한다. 먼저 `index.html`에 입력과 캔버스 자리를 둔다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><title>구 표면의 색 띠</title>
<style>body{background:#101522;color:#edf2ff;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}label{margin-right:20px}button{margin:12px;padding:8px}output{display:block;margin:12px 0}</style>
<label>반복 수 <input id="frequency" type="range" min="2" max="16" value="6"></label>
<label>위상 (%) <input id="phase" type="range" min="0" max="100" value="0"></label>
<button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`bands.mjs`는 혼합값을 계산하고 허용된 입력 범위를 검사한다. 이 함수는 화면 위에 표시하는 v=0.25의 표본값에도 쓰인다. CPU 계산을 통과했다고 GPU의 모든 픽셀이 검증되는 것은 아니다. 실제 화면은 뒤의 GLSL 코드가 별도로 그린다.

```javascript
export function bandWeight(v, frequency, phase) {
  if (!Number.isFinite(v) || v < 0 || v > 1 ||
      !Number.isInteger(frequency) || frequency < 2 || frequency > 16 ||
      !Number.isFinite(phase) || phase < 0 || phase > 1) {
    throw new RangeError('v: 0..1, frequency: integer 2..16, phase: 0..1');
  }
  return 0.5 + 0.5 * Math.sin(2 * Math.PI * (frequency * v + phase));
}
```

`app.mjs`는 구와 재질을 한 번 만들고, 입력 이벤트가 발생할 때만 렌더링한다. `vNormal`은 카메라 공간의 법선이다. 고정 방향과의 내적으로 만든 명암은 입체감을 읽기 쉽게 하는 단순한 표현이며, 장면의 조명이나 그림자·반사를 계산하는 물리 기반 재질은 아니다.

색도 수식의 일부다. `THREE.Color`에 넣은 CSS 색은 기본 색 관리에 따라 Linear-sRGB 작업 공간으로 변환된다. 그 공간에서 색을 섞고 명암을 곱한 뒤, `colorspace_fragment`로 화면 출력 색 공간에 맞춘다. [공식 색 관리 문서](https://threejs.org/manual/en/color-management.html)가 구분하는 입력·작업·출력 공간을 지키기 위한 처리다. 화면이 어둡다고 명암 계수부터 바꾸면 색 공간 오류를 가릴 수 있다.

```javascript
import * as THREE from 'three';
import { bandWeight } from './bands.mjs';
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101522');
const camera = new THREE.PerspectiveCamera(42, 960 / 540, 0.1, 50);
camera.position.set(0, 0, 5.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector('#view').appendChild(renderer.domElement);
const frequency = document.querySelector('#frequency');
const phase = document.querySelector('#phase');
const material = new THREE.ShaderMaterial({
  uniforms: {
    uFrequency: { value: 6 }, uPhase: { value: 0 },
    uA: { value: new THREE.Color('#18b5ce') },
    uB: { value: new THREE.Color('#ff8b54') }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    void main() {
      vUv = uv;
      vNormal = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform float uFrequency;
    uniform float uPhase;
    uniform vec3 uA;
    uniform vec3 uB;
    varying vec2 vUv;
    varying vec3 vNormal;
    void main() {
      float w = 0.5 + 0.5 * sin(6.28318530718 * (uFrequency * vUv.y + uPhase));
      float shade = 0.35 + 0.65 * max(dot(normalize(vNormal), normalize(vec3(0.4, 0.7, 1.0))), 0.0);
      gl_FragColor = vec4(mix(uA, uB, w) * shade, 1.0);
      #include <colorspace_fragment>
    }`
});
const mesh = new THREE.Mesh(new THREE.SphereGeometry(1.5, 64, 48), material);
mesh.rotation.z = -0.35;
scene.add(mesh);
function render() {
  const f = Number(frequency.value), p = Number(phase.value) / 100;
  const sample = bandWeight(0.25, f, p);
  material.uniforms.uFrequency.value = f;
  material.uniforms.uPhase.value = p;
  document.querySelector('#readout').textContent =
    `반복 ${f} / 위상 ${phase.value}% / v=0.25의 혼합값 ${sample.toFixed(3)}`;
  renderer.render(scene, camera);
}
frequency.addEventListener('input', render);
phase.addEventListener('input', render);
document.querySelector('#reset').addEventListener('click', () => {
  frequency.value = '6'; phase.value = '0'; render();
});
document.querySelector('#save').addEventListener('click', () => {
  render();
  const link = document.createElement('a');
  link.download = 'shader-bands.png';
  link.href = renderer.domElement.toDataURL('image/png');
  link.click();
});
render();
window.demo = { renderer, scene, camera, mesh, material, revision: THREE.REVISION };
```

세 파일이 있는 폴더에서 아래 명령을 실행하고 `http://localhost:8000/`을 연다.

```bash
python3 -m http.server 8000
```

## 반복 수와 위상을 따로 움직여 보기

![반복 수 6과 위상 0퍼센트로 실행한 색 띠 구](images/shader-bands-frame.png)

*실제 960×540 PNG 출력. 반복 수 6, 위상 0%. 구를 약간 기울여 띠의 흐름이 화면을 비스듬히 가로지르게 했다.*

먼저 위상을 그대로 둔 채 반복 수만 올려 본다. 넓은 색면이 잘게 나뉘면서 구 전체의 덩어리보다 표면의 촘촘한 리듬이 강조된다. 화면이 복잡해졌다는 이유로 곧바로 분할 수를 늘릴 필요는 없다. 이 변화는 정점 수가 아니라 fragment shader의 혼합식에서 생긴다.

다음에는 반복 수를 고정하고 위상을 움직인다. 새로운 띠가 추가되는 대신 기존 색의 위치가 이동한다. 위상은 구를 회전시키는 값도 아니다. 실루엣과 법선 기반 명암은 유지되고, 그 위에 놓인 색의 위치가 달라진다. 둘을 번갈아 조작해야 밀도를 바꾼 효과와 위치를 바꾼 효과가 구별된다.

![반복 수 12와 위상 25퍼센트로 바꾼 색 띠 구](images/shader-bands-dense.png)

*실제 비교 출력. 반복 수 12, 위상 25%. 같은 구와 카메라에 두 uniform 값만 바꾸었다.*

지나치게 촘촘한 띠는 작은 화면에서 거칠게 보이거나 움직일 때 깜박일 수 있다. 현재 범위가 모든 해상도에서 안전하다는 뜻은 아니다. 최종 설치 화면의 크기와 관람 거리를 기준으로 밀도를 고르는 편이 좋다. 이 예제는 정지 이미지 비교이며, 시간에 따른 위상 애니메이션과 그에 필요한 안티앨리어싱은 따로 구현하지 않았다.

## 확인한 범위에서 작품의 변수를 넓히기

혼합값의 기준점·위상·주기·범위·잘못된 입력을 검사하는 테스트 6개를 통과했다. 실제 브라우저에서도 Three.js r187 실행, 두 슬라이더 변경, 초기화와 PNG 저장을 확인했다. 구의 정점은 3,185개, 인덱스는 18,048개였고 입력을 바꾸어도 geometry의 식별자와 추적 개수 1개가 유지됐다. 초기화한 PNG와 저장 버튼으로 받은 PNG는 최초 기본 출력과 바이트가 같았다.

이 검증은 사용한 브라우저의 한 실행에 대한 것이다. CPU와 GPU는 수의 정밀도와 계산 경로가 다르므로 모든 장치에서 같은 픽셀을 얻는다고 말할 수 없다. 특히 극점 주변의 밀도와 작은 화면의 색 구분은 최종 출력에서 다시 살펴야 한다.

확장할 때는 한 번에 한 관계만 바꾸는 편이 좋다. 색 두 개를 바꾸면 띠의 대비를, 구의 기울기를 바꾸면 화면을 가로지르는 방향을 살필 수 있다. 이후 소리의 크기를 반복 수에 연결할지, 시간의 흐름을 위상에 연결할지는 다른 제작 질문이다. 각각의 입력이 관객에게 어떤 변화로 읽혀야 하는지 먼저 정하면 AI에도 더 구체적인 구현을 요청할 수 있다.

셰이더를 쓴다는 사실만으로 작품이 복잡해질 필요는 없다. 형태를 고정하고 색의 규칙만 움직이는 작은 실험에서도 제작자의 선택은 분명하게 드러난다. 넓은 색면을 남길지, 촘촘한 흐름을 만들지 결정하는 순간 수식은 표면의 리듬이 된다.
