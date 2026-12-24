---
title: "구슬 일곱 개의 간격으로 속도를 읽는 Three.js 연속사진"
description: "반원 레일을 달리는 한 알의 구슬을 100ms 간격으로 일곱 번 기록한다. Three.js에서 등속·가속·감속을 번갈아 그리고, AI가 제안한 시간식을 가운데 구슬의 위치로 검산한다."
type: article
track: media-art
mediaArtCategory: 기술·제작
aliases:
  - "Reading Speed in Seven Exposures of One Bead"
author: 육대근
date created: 2026-12-25
date modified: 2026-12-25
tags:
  - article
  - media-art
  - generative-art
  - creative-coding
  - threejs
  - AI
thumbnail: images/bead-exposure-cover.png
status: completed
akmLayer: output
akmType: output
akmRole: deliverable
trustLevel: reviewed
sourceType: synthesis
---

# 구슬 일곱 개의 간격으로 속도를 읽는 Three.js 연속사진

![왼쪽에 황동 구슬의 잔상이 촘촘하고 오른쪽으로 갈수록 성기는 반원 레일의 개념 이미지](images/bead-exposure-cover.png)

황동 구슬이 반원 레일을 왼쪽에서 오른쪽으로 달린다. 셔터를 일정한 간격으로 일곱 번 열고 그 순간들을 한 장에 포개면, 사진만 보고 구슬이 어디서 빨랐는지 알아낼 수 있을까?

세 장면에서 레일과 카메라는 고정한다. 출발과 도착도 각각 0ms와 600ms로 같다. 바꿀 것은 **같은 시간이 흘렀을 때 레일을 얼마나 지나왔는가** 하나뿐이다. 표지는 GPT Image 2로 만든 개념 이미지다. 아래 세 장은 Three.js 예제에서 저장한 결과로, 황동색과 청록색 구슬을 합쳐 매번 정확히 일곱 개다. 청록색은 셔터가 네 번째로 열린 300ms의 위치다.

## 가운데 순간은 꼭대기에 있어야 할까

![등속 장면. 일정한 간격으로 반원을 따라 늘어선 일곱 구슬 가운데 청록색 구슬이 꼭대기에 있다](images/bead-exposure-steady.png)

우선 구슬을 일정한 속력으로 보낸다. 반 바퀴가 180도이고 일곱 번 찍으면 사진 사이의 간격은 여섯 개다. 구슬은 100ms마다 30도씩 전진한다. **네 번째 사진은 세 구간을 지난 순간**이므로 청록색 구슬은 출발점에서 90도, 레일 꼭대기에 놓인다.

이제 셔터는 그대로 두고 구슬을 서서히 출발시켜 보자. 경과 시간을 전체 시간으로 나눈 값이 `t`이고, 반원을 얼마나 지났는지 나타내는 비율이 `s`다. 등속일 때는 `s = t`, 가속할 때는 `s = t × t`로 정한다. 시간이 절반 흘렀을 때 두 번째 식의 결과는 0.25다. 구슬은 같은 300ms에 레일의 4분의 1, 출발점에서 45도밖에 오지 않았다.

![가속 장면. 왼쪽 출발점에 구슬이 모여 있고 300ms의 청록색 구슬은 레일 왼쪽 어깨에 걸려 있다](images/bead-exposure-faster.png)

가속 장면의 여섯 구간을 왼쪽부터 읽으면 **5도, 15도, 25도, 35도, 45도, 55도**다. 맨 끝의 넓은 여백은 사진을 빠뜨린 자리가 아니다. 셔터가 다시 열리기까지 구슬이 그만큼 멀리 간 것이다.

## 밀집한 쪽이 출발인지 도착인지

![감속 장면. 왼쪽에는 긴 빈 호가 남고 오른쪽 도착점 근처에 구슬이 촘촘하다. 청록색 구슬은 오른쪽 어깨에 있다](images/bead-exposure-slower.png)

감속은 반대 순서로 간격을 쓰면 된다. 남은 시간 `1 − t`를 제곱한 뒤 전체에서 빼는 식, `s = 1 − (1 − t)²`다. 네 번째 구슬은 출발점에서 135도에 온다. 마지막 100ms에는 5도밖에 움직이지 않아 도착점 근처에 작은 매듭처럼 구슬이 모인다.

여기서 관객에게 **이동 방향을 알려 줄지**가 작품의 선택이 된다. 오른쪽에 구슬이 모인 사진 하나만 보고는 왼쪽에서 달려와 멈췄는지, 오른쪽에서 천천히 출발했는지 가를 수 없다. 이 예제는 왼쪽을 출발점으로 정하고, 손잡이를 한 칸씩 넘길 때 청록색이 다음 시점으로 옮겨가게 했다. 전시에서 방향을 열어 두고 싶다면 강조색 없이 한 장만 걸어도 된다.

### AI에는 일곱 위치보다 여섯 간격을 물어본다

AI에 “속도감 있는 궤적을 그려 줘”라고 쓰면 구슬의 크기나 잔상의 투명도까지 바뀌기 쉽다. 여기서는 코드 작성을 맡기기 전에 시간과 거리 사이의 관계를 먼저 확인한다. 다음 요청을 그대로 실험할 수 있다.

> 반원을 0ms에서 600ms까지 움직인다. 처음과 끝을 포함해 100ms마다 찍는다. 가속 규칙은 진행률 = 시간 비율의 제곱이다. 일곱 시점의 각도를 출발점 기준으로 구하고, 이웃한 각도의 차이 여섯 개를 써 줘. 모두 더하면 180도가 되는지, 300ms에서 45도가 나오는지도 확인해 줘.

기대하는 각도는 0, 5, 20, 45, 80, 125, 180도다. 첫 값과 마지막 값만 보면 등속식을 잘못 넣어도 통과한다. 중간값 하나와 간격의 증가 순서를 함께 검사하면 두 답을 구별할 수 있다. 아래 코드는 운동 방정식을 풀지 않고 이 시간 규칙에 따라 좌표를 계산한다. 구슬마다 크기와 조명을 같게 둔 이유도 간격의 효과를 따로 보기 위해서다.

## 직접 실행하고 세 장을 비교하기

빈 폴더에 아래 세 파일을 저장한다. 그 폴더에서 `python3 -m http.server 8000`을 실행하고 WebGL 2를 지원하는 브라우저로 `http://localhost:8000`을 연다. 예제는 Three.js 0.187.0을 사용하며, CDN에서 모듈을 가져올 인터넷 연결이 필요하다.

**index.html** — 움직임을 선택하고, 일곱 노출 중 한 시점을 청록색으로 강조한다.

```html
<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>구슬 한 알의 일곱 순간</title>
<style>
  * { box-sizing: border-box }
  body { max-width: 900px; margin: auto; color: #f2e6d1; background: #302331; font: 16px/1.5 system-ui }
  canvas { display: block; width: 100%; height: auto }
  fieldset { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin: 10px }
  select, button { font: inherit }
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js"}}</script>
<canvas aria-label="왼쪽에서 오른쪽으로 반원 레일을 지나는 구슬의 일곱 위치"></canvas>
<fieldset>
  <legend>노출 시점 비교</legend>
  <label>움직임 <select id="mode">
    <option value="steady">등속</option><option value="faster">가속</option>
    <option value="slower">감속</option>
  </select></label>
  <label>강조할 순간 <input id="moment" type="range" min="0" max="6" value="3"></label>
  <output id="state" aria-live="polite"></output>
  <button id="save">PNG 저장</button>
</fieldset>
<script type="module" src="./app.mjs"></script>
</html>
```

**model.mjs** — 반지름은 2다. 왼쪽 끝에서 출발하도록 x좌표에 음의 코사인을 쓰고 y좌표에는 사인을 쓴다. 시간과 각도를 별도로 돌려주면 어떤 시점을 보고 있는지 화면에도 표시할 수 있다.

```javascript
export function exposures(mode) {
  if (!['steady', 'faster', 'slower'].includes(mode)) {
    throw new RangeError('움직임 규칙을 확인하세요.');
  }
  return Array.from({length: 7}, (_, i) => {
    const t = i / 6;
    let s = t;
    if (mode === 'faster') s = t * t;
    if (mode === 'slower') s = 1 - (1 - t) ** 2;
    const angle = Math.PI * s;
    return {
      ms: i * 100, angle,
      x: -2 * Math.cos(angle), y: 2 * Math.sin(angle)
    };
  });
}
```

**app.mjs** — 반원 레일은 토러스의 호를 절반만 그린 것이다. 레일 바로 앞에 일곱 구를 놓고 정사영 카메라로 정면에서 본다. 깊이에 따라 구슬의 크기가 달라지지 않아, 넓어진 간격을 원근 효과로 오인할 여지가 줄어든다.

```javascript
import * as THREE from 'three';
import {exposures} from './model.mjs';

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(900, 500, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x302331);
const camera = new THREE.OrthographicCamera(-2.52, 2.52, 1.4, -1.4, 0.1, 20);
camera.position.set(0, 0.95, 6);
camera.lookAt(0, 0.95, 0);
scene.add(new THREE.HemisphereLight(0xffedcf, 0x695276, 2.2));
const lamp = new THREE.DirectionalLight(0xfff2d6, 3.0);
lamp.position.set(-3, 5, 4);
scene.add(lamp);

const rail = new THREE.Mesh(
  new THREE.TorusGeometry(2, 0.018, 10, 120, Math.PI),
  new THREE.MeshStandardMaterial({color: 0x85908f, metalness: 0.25})
);
rail.position.z = -0.07;
scene.add(rail);
const gold = new THREE.MeshStandardMaterial({color: 0xe3a45d, roughness: 0.35});
const teal = new THREE.MeshStandardMaterial({color: 0x44d8c8, roughness: 0.35});
const sphere = new THREE.SphereGeometry(0.075, 32, 20);
const beads = Array.from({length: 7}, () => {
  const bead = new THREE.Mesh(sphere, gold);
  scene.add(bead);
  return bead;
});
const mode = document.querySelector('#mode');
const moment = document.querySelector('#moment');

function draw() {
  const points = exposures(mode.value);
  const selected = Number(moment.value);
  points.forEach((p, i) => {
    beads[i].position.set(p.x, p.y, 0);
    beads[i].material = i === selected ? teal : gold;
  });
  const p = points[selected];
  const degrees = Math.round(p.angle * 180 / Math.PI);
  document.querySelector('#state').value = p.ms + ' ms · 시작점에서 ' + degrees + '°';
  renderer.render(scene, camera);
}
mode.addEventListener('change', draw);
moment.addEventListener('input', draw);
document.querySelector('#save').addEventListener('click', () => {
  draw();
  const filename = 'bead-' + mode.value + '-' + moment.value + '.png';
  canvas.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
});
draw();
```

강조할 순간을 300ms에 두고 움직임 메뉴만 바꿔 보자. 꼭대기, 왼쪽 어깨, 오른쪽 어깨로 청록색 구슬이 자리를 바꾼다. 세 상태를 각각 900×500 PNG로 저장했다. 감속 상태에서는 손잡이도 처음부터 끝까지 움직여, 표시 각도가 0도에서 출발해 180도에 닿는 것을 확인했다.

어느 장면을 벽에 걸지 고를 때는 구슬보다 빈 호를 먼저 보자. 가속 장면의 긴 여백은 구슬이 향하는 쪽에 있고, 감속 장면의 긴 여백은 이미 지나온 쪽에 있다. 같은 길이의 레일에도 앞날처럼 보이는 공간과 흔적처럼 보이는 공간을 만들 수 있다.

예제에서 사용한 도형과 투영 방식은 Three.js 공식 문서에서 확인할 수 있다. [SphereGeometry](https://threejs.org/docs/pages/SphereGeometry.html) · [TorusGeometry](https://threejs.org/docs/pages/TorusGeometry.html) · [OrthographicCamera](https://threejs.org/docs/pages/OrthographicCamera.html) · [MeshStandardMaterial](https://threejs.org/docs/pages/MeshStandardMaterial.html)
