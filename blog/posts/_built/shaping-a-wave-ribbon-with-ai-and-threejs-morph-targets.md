---
title: "평면과 물결 사이를 고르는 일, AI와 Three.js 모프 타깃"
description: "평평한 띠를 물결로 바꾸는 Three.js 제작 실습이다. AI 요청문과 전체 코드, 실제 PNG를 통해 모프 타깃의 정점 대응·가중치·법선 표현을 설명하고 중간 형태를 작품의 선택지로 다룬다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Shaping a Wave Ribbon with AI and Threejs Morph Targets"
author: 육대근
date created: 2026-12-09
date modified: 2026-12-09
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/morph-ribbon-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 평면과 물결 사이를 고르는 일, AI와 Three.js 모프 타깃

![연보라와 하늘색의 얇은 띠가 완만한 물결을 이루는 개념 표지](images/morph-ribbon-cover.png)

*GPT Image 2로 만든 개념 표지다. 부드러운 재질감과 바닥 그림자는 아래 예제에 포함하지 않는다. 본문의 비교 이미지는 실제 Three.js 코드에서 저장한 결과다.*

물체를 바꾸는 가장 간단한 방법은 다른 물체로 교체하는 것이다. 하지만 평평한 띠가 서서히 굽어 물결이 된다면, 시선은 시작과 끝 사이에 머문다. 어디까지 휘어야 충분한지, 어느 지점에서 화면의 긴장이 달라지는지 직접 고를 수 있기 때문이다.

이번에는 정점 수가 같은 두 형태를 준비한다. 하나는 평면이고 다른 하나는 깊이 방향으로 굽은 물결이다. 슬라이더를 움직이면 각 정점이 두 위치 사이를 이동한다. 카메라와 재질은 고정하고 변형 정도만 조절해, 중간 형태 자체를 구성의 재료로 살펴보는 실습이다.

AI는 좌표 배열과 인터페이스를 작성하는 데 쓴다. 실행 중 새 이미지를 생성하거나 물리 시뮬레이션을 하는 구성은 아니다. 정해진 사인 곡선과 보간 규칙이 형태를 만드는 알고리즘 기반 제작이며, 생성형 AI는 구현과 검토를 돕는다. 결과를 어느 위치에서 멈출지는 제작자의 판단으로 남긴다.

## 두 형태를 잇는 것은 같은 순서의 정점이다

[BufferGeometry의 morphAttributes](https://threejs.org/docs/#BufferGeometry.morphAttributes)는 변형 목표의 속성 배열을 담는다. 여기서는 기본 위치인 `position`과 목표 위치인 `morphAttributes.position`을 같은 반복문에서 만든다. 두 배열의 길이가 같다는 것만으로는 충분하지 않다. 같은 번호의 정점이 두 형태에서 서로 대응해야 중간 과정이 의도대로 이어진다.

기본 띠의 가로는 `6`, 세로는 `2`이며 깊이는 `0`이다. 가로 좌표를 왼쪽부터 오른쪽까지 `u=0~1`로 나타내면, 목표 깊이는 `1.2 * sin(2 * PI * u)`가 된다. 가로·세로 위치는 그대로 두고 깊이만 바꾼다. 왼쪽과 오른쪽 끝은 깊이 `0`에 남고, 길이의 사분의 일 지점은 `1.2`, 사분의 삼 지점은 `-1.2`로 이동한다. 장면의 단위이므로 이 값을 센티미터로 읽지는 않는다.

이 예제는 `morphTargetsRelative = false`로 목표를 **절대 위치**로 지정한다. 목표가 하나일 때 가중치를 `w`라 하면 결과는 `기본 위치 × (1-w) + 목표 위치 × w`다. `w=0`은 평면, `w=1`은 물결이며 `w=0.5`는 두 위치의 중간이다. [Mesh의 morphTargetInfluences](https://threejs.org/docs/#Mesh.morphTargetInfluences)는 이 가중치를 담는다. 상대 변형을 켠 경우에는 배열을 이동량으로 해석하므로 같은 데이터를 무심코 넣으면 결과가 달라진다.

이때 보존되는 것은 정점의 대응과 연결 관계다. 가로·세로 좌표가 고정되어도 깊이 차이가 생기면 표면을 따라 잰 길이는 늘어날 수 있다. 종이를 힘으로 구부리는 물리 모델이나 길이를 보존하는 접기 시뮬레이션과는 다르다. 이 차이를 알고 쓰면 모프 타깃을 실제 재료의 거동으로 오해하지 않고, 형태 사이를 설계하는 도구로 다룰 수 있다.

## AI에게 끝 모양보다 대응 조건을 설명한다

“띠를 물결처럼 만들어 줘”라고만 요청하면 AI는 매번 새 메시를 만들거나 회전으로 비슷한 인상을 낼 수도 있다. 비교할 변수를 하나로 좁히고 어떤 데이터가 바뀌어야 하는지 함께 적으면 검토하기 쉽다. 다음은 독자가 사용할 구현 요청 예시다. 특정 모델의 답변을 인용한 것은 아니다.

```text
Three.js 0.187.0으로 평면에서 물결로 변하는 띠를 만들어 줘.
가로6·세로2인 격자를 가로60·세로8로 나누고 정점 순서를 고정해.
기본 위치의 z는0, 목표 위치의 z는1.2*sin(2*PI*u)로 해.
x와 y는 두 배열에서 동일하게 두고 절대 위치 모프 타깃 하나를 써.
가중치0~1 슬라이더와 평면·물결·초기화·PNG 저장 버튼을 넣어 줘.
MeshNormalMaterial에 flatShading과 DoubleSide를 적용해.
카메라는 고정하고 조명·그림자·자동 애니메이션은 넣지 마.
출력은960×540이며 모바일에서도16:9를 유지해.
격자와 보간 함수를 분리해서 정점 수·끝점·중간값을 검사할 수 있게 해.
```

검토할 첫 대상은 화면의 화려함보다 배열이다. 기본과 목표의 정점 수가 같은지, 삼각형 인덱스가 범위를 넘지 않는지, 가중치를 바꿨는데 물체 전체가 뜻밖에 이동하지 않는지 확인한다. 특히 상대 이동량과 절대 위치를 섞는 오류는 화면만 보고 놓치기 쉽다. 이 예제에서는 `x=-1.5`인 점의 깊이가 `0`, `0.6`, `1.2`로 변하는지 비교할 수 있다.

재질에도 이유가 있다. [MeshNormalMaterial](https://threejs.org/docs/#MeshNormalMaterial)은 법선 방향을 색으로 보여 주므로 조명을 추가하지 않아도 면의 방향 차이가 드러난다. 이것은 임의의 보라색 페인트를 칠한 표면이 아니다. 카메라 방향을 바꾸면 같은 형태의 색도 달라질 수 있으므로 여기서는 시점을 고정한다.

`flatShading: true`는 변형된 삼각형의 면 방향을 드러내기 위한 선택이다. 고정한 버전의 [법선 계산 소스](https://cdn.jsdelivr.net/npm/three@0.187.0/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js)에서 flat shading 경로는 뷰 공간 위치의 미분으로 법선을 계산한다. 따라서 이번 구성은 목표 법선 배열을 따로 보간하지 않는다. 매끈한 조명 재질로 바꾸려면 위치만 움직인 뒤 기본 법선을 그대로 쓰는 것으로 충분하다고 가정하지 말고, 변형에 맞는 법선 처리까지 검토해야 한다.

## 세 파일로 평면과 물결을 비교한다

WebGL2 지원 브라우저와 로컬 HTTP 서버가 필요하다. 라이브러리는 CDN의 `three@0.187.0`으로 고정했으므로 처음 실행할 때 인터넷 연결이 필요하다. 이미지 파일이나 외부 3D 모델은 사용하지 않는다.

빈 폴더에 아래 세 파일을 저장한다. 먼저 버튼과 슬라이더를 담는 `index.html`이다.

```html
<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>평면과 물결 사이</title>
<style>body{background:#f0ede6;color:#253044;font:16px sans-serif;margin:24px}canvas{display:block;max-width:100%;height:auto}button{margin:12px 8px 12px 0;padding:8px}label{display:block}input{width:200px;max-width:100%}output{display:block;margin:8px 0}</style>
<label>변형 정도 <input id="weight" type="range" min="0" max="1" step="0.01" value="0"></label>
<button id="flat">평면</button><button id="wave">물결</button><button id="reset">초기화</button><button id="save">PNG 저장</button>
<output id="readout"></output><div id="view"></div>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<script type="module" src="app.mjs"></script></html>
```

`ribbon.mjs`는 두 위치 배열과 삼각형 연결을 함께 만든다. 가로·세로 분할에 각각 한 줄을 더한 격자이므로 정점은 `61×9=549`개이며, 셀마다 삼각형 두 개를 만들면 `60×8×2=960`개다. `mixPoint`는 표시할 좌표를 계산하는 보조 함수다. 실제 메시의 변형은 Three.js의 모프 타깃이 수행한다.

```javascript
export function makeRibbon(nx = 60, ny = 8) {
  for (const n of [nx, ny]) {
    if (!Number.isInteger(n) || n < 1 || n > 200) {
      throw new RangeError('분할 수는 1~200 정수여야 합니다.');
    }
  }
  const base = [], target = [], indices = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const u = i / nx, x = 6 * (u - 0.5), y = 2 * (j / ny - 0.5);
      base.push(x, y, 0);
      target.push(x, y, 1.2 * Math.sin(2 * Math.PI * u));
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1;
      const d = a + nx + 1, c = d + 1;
      indices.push(a, b, d, b, c, d);
    }
  }
  return { base: new Float32Array(base), target: new Float32Array(target), indices };
}

export function mixPoint(a, b, weight) {
  if (!Number.isFinite(weight) || weight < 0 || weight > 1) {
    throw new RangeError('가중치는 0~1이어야 합니다.');
  }
  return a.map((v, i) => v * (1 - weight) + b[i] * weight);
}
```

`app.mjs`에서는 모프 데이터를 모두 넣은 뒤 메시를 만든다. [공식 문서](https://threejs.org/docs/#BufferGeometry.morphAttributes)는 렌더링 이후 모프 속성 데이터를 바꾸려면 기존 geometry를 해제하고 새 인스턴스를 만들도록 안내한다. 여기서는 목표 배열을 계속 덮어쓰지 않고 가중치만 바꾼다. `computeBoundingSphere()`도 목표를 등록한 다음 호출해 화면에서 보일 범위를 계산한다.

```javascript
import * as THREE from 'three';
import { makeRibbon, mixPoint } from './ribbon.mjs';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f0ede6');
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
camera.position.set(4, 3, 8);
camera.lookAt(0, 0, 0);
export const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(960, 540, false);
document.querySelector('#view').append(renderer.domElement);

const data = makeRibbon();
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(data.base, 3));
geometry.setIndex(data.indices);
geometry.computeVertexNormals();
geometry.morphTargetsRelative = false;
geometry.morphAttributes.position = [new THREE.BufferAttribute(data.target, 3)];
geometry.computeBoundingSphere();
const material = new THREE.MeshNormalMaterial({
  side: THREE.DoubleSide, flatShading: true
});
export const mesh = new THREE.Mesh(geometry, material);
scene.add(mesh);

const slider = document.querySelector('#weight');
function setWeight(value) {
  const w = Number(value);
  const sample = mixPoint([-1.5, 0, 0], [-1.5, 0, 1.2], w);
  mesh.morphTargetInfluences[0] = w;
  slider.value = String(w);
  document.querySelector('#readout').textContent =
    '가중치 ' + w.toFixed(2) + ' / x=-1.5에서 z=' + sample[2].toFixed(2);
  renderer.render(scene, camera);
}
slider.addEventListener('input', () => setWeight(slider.value));
document.querySelector('#flat').onclick = () => setWeight(0);
document.querySelector('#wave').onclick = () => setWeight(1);
document.querySelector('#reset').onclick = () => setWeight(0);
document.querySelector('#save').onclick = () => {
  renderer.render(scene, camera);
  renderer.domElement.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'morph-ribbon.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
};
setWeight(0);
```

같은 폴더에서 다음 명령을 실행하고 브라우저로 `http://localhost:8000`을 연다.

```bash
python3 -m http.server 8000
```

처음에는 평면이 나타난다. 슬라이더를 중간으로 옮기면 얕은 굴곡이 생기고, 물결 버튼을 누르면 목표 형태에 도달한다. 초기화는 평면으로 되돌린다. PNG 저장은 현재 변형을 다시 렌더링한 뒤 `960×540` 이미지로 저장한다. 모바일에서 화면만 작아져도 저장 이미지의 픽셀 수는 유지된다.

![가중치 0에서 고정된 카메라로 본 평평한 띠의 실제 렌더](images/morph-ribbon-frame.png)

*실제 코드의 가중치 0 결과. 평면의 법선이 일정하므로 색도 거의 일정하게 보인다.*

![가중치 1에서 깊이 방향으로 굽고 색의 띠가 나타나는 실제 렌더](images/morph-ribbon-wave.png)

*같은 카메라와 재질에서 가중치만 1로 바꾼 결과. 색 변화는 변형된 표면의 방향을 보여 준다.*

이 예제는 정점 수·삼각형 연결·끝점·진폭·보간값·잘못된 입력을 다루는 수치 검사와 실제 브라우저 실행을 확인했다. 가중치 `0`, `0.5`, `1`에서 메시의 좌표를 읽었고 초기화와 PNG 저장도 확인했다. PC와 `390px` 폭에서 넘침 없이 표시됐지만 모든 GPU·브라우저 조합이나 장시간 전시 운용까지 검증한 것은 아니다.

## 변형의 끝보다 멈출 자리를 고른다

완전히 굽은 상태가 언제나 더 좋은 결과는 아니다. 얕은 굴곡에서는 띠의 전체 윤곽이 남고, 변형이 커질수록 시점에 따라 일부가 겹치거나 좁아 보인다. 슬라이더를 천천히 움직이며 윤곽이 분명한 위치와 색의 대비가 강한 위치를 따로 저장해 보면, 하나의 값이 형태와 색에 동시에 영향을 준다는 것을 알 수 있다.

새 변형을 만들 때는 한 번에 하나의 조건을 바꾸는 편이 좋다. 목표 진폭을 줄이면 차분한 굴곡이 되고, 파동 횟수를 늘리면 반복 리듬이 촘촘해진다. 진폭을 바꿀 때는 `app.mjs`의 표시용 `mixPoint` 목표 깊이도 같은 값으로 바꿔, 화면의 숫자와 메시가 어긋나지 않게 한다. 후자의 경우 가로 분할이 충분한지 함께 확인한다. 이번에는 flat shading을 사용하므로 가까이 보면 분할된 면의 색 경계가 보일 수 있다. 이를 없애는 것이 목표인지, 조각난 리듬으로 남길 것인지 먼저 판단한다.

자동 움직임은 다음 단계다. 가중치를 시간에 따라 왕복시키면 호흡하는 듯한 띠를 만들 수 있지만, 화면을 보며 형태를 고르는 이번 실습에는 넣지 않았다. 애니메이션을 더할 때는 형태의 이동 속도와 멈춤을 별도로 설계하고, 화면 갱신률에 따라 동작이 달라지지 않는지도 확인해야 한다. 슬라이더가 열어 주는 핵심은 “얼마나 많이 변했는가”보다 “어느 중간 상태를 작품으로 남길 것인가”에 있다.
