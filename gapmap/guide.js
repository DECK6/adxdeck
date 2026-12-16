// 전환기 길잡이 — parent/teacher-facing renderer.
// Reads dist/guide/guide-data.json (built by scripts/build-guide.mjs) and paints
// a grade picker + per-grade story. No external dependencies. Facts and codes
// live only inside "자세한 근거 보기" folds or 교사 모드; the default screen is prose.

import {entries, studyPath, homeActivity} from "./haru.js?v=20261217";

const DATA_URL = "./guide-data.json?v=20261217";

// gapType → short parent-facing badge.
const BADGE = {
  NewSubjectStart: "새로 시작",
  StructuralSplit: "과목 분화",
  ContentGap: "새 내용 많음",
  DensityJump: "학습량 증가",
};

const els = {
  main: document.querySelector("#main"),
  loadState: document.querySelector("#loadState"),
  boundaryNotice: document.querySelector("#boundaryNotice"),
  teacherMode: document.querySelector("#teacherMode"),
};

let guide = null;

// ---- tiny DOM helpers ---------------------------------------------------
function el(tag, opts = {}, children = []) {
  const node = document.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.text != null) node.textContent = opts.text;
  if (opts.html != null) node.innerHTML = opts.html;
  if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) node.setAttribute(k, v);
  for (const c of [].concat(children)) if (c) node.append(c);
  return node;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

// ---- hash routing -------------------------------------------------------
function parseHash() {
  const raw = location.hash.replace(/^#/, "");
  const params = new URLSearchParams(raw);
  return { grade: params.get("grade"), entry: entries.find(item=>String(item.grade)===params.get("entry")), teacher: params.get("teacher") === "1" };
}

function writeHash(grade, teacher, entry) {
  const params = new URLSearchParams();
  if (entry) params.set("entry", entry.grade);
  else if (grade) params.set("grade", grade);
  if (teacher) params.set("teacher", "1");
  const next = params.toString();
  if (next !== location.hash.replace(/^#/, "")) location.hash = next ? `#${next}` : "";
}

// ---- home: grade picker -------------------------------------------------
const SCHOOL_LABEL = { elementary: "초등학교", middle: "중학교", high: "고등학교" };

function entryPicker() {
  const intro = el("section", {class:"entrance",attrs:{"aria-labelledby":"prepare"}});
  intro.append(el("h1", {attrs:{id:"prepare"}, text:"새 학교에 가면 뭐가 달라질까요?"}));
  intro.append(el("p", {text:"입학할 학교를 골라 보세요. 오늘 집에서 해 볼 한 가지와 28일 준비 활동이 열려요."}));
  const cards = el("nav", {class:"entrance-cards",attrs:{"aria-label":"입학 준비"}});
  for (const item of entries) {
    const card = el("a", {attrs:{href:entryHash(item)}});
    card.append(el("img", {attrs:{src:"./"+item.art, alt:"", width:"660",height:"440"}}));
    card.append(el("strong", {text:item.label + " →"}), el("span", {text:item.title}));
    cards.append(card);
  }
  intro.append(cards);
  return intro;
}

function entryHash(item) {
  return "#entry="+item.grade+(parseHash().teacher?"&teacher=1":"");
}

function familyExercise(grade) {
  const path = studyPath(grade.code);
  const activity = homeActivity[grade.code];
  const panel = el("section", {class:"home-task"});
  panel.append(el("h2", {text:"오늘 아이에게 건넬 한마디"}),el("p",{text:"“"+activity.question+"”"}));
  const links = el("nav", {class:"haru-links",attrs:{"aria-label":grade.label+" 하루배움"}});
  links.append(el("a", {text:"366일 수업 보기", attrs:{href:path.year}}),el("a", {text:"혼자 문제 풀기",attrs:{href:path.practice}}));
  if (path.entry) links.append(el("a", {text:path.entry.label+" 입학 준비",attrs:{href:entryHash(path.entry)}}));
  panel.append(links);
  return panel;
}

function renderEntry(item) {
  const page = el("article", {class:"entrance-story"});
  page.append(backBar(item.label));
  page.append(el("p",{class:"grade-kicker",text:item.label+" · 오늘 해 볼 일"}));
  page.append(el("h1", {class:"grade-headline",text:item.title}),el("p", {text:item.change}));
  page.append(el("img", {attrs:{src:"./"+item.art,alt:item.alt,width:"660",height:"440"}}));
  page.append(el("h2", {text:"먼저 아이와 해 보세요"}),el("p", {text:item.task}));
  const prompt = el("section",{class:"story-prompt"});
  prompt.append(el("h2",{text:"AI와 한 번 더 연습해 볼까요?"}));
  prompt.append(el("p",{text:"문장을 복사해 평소 쓰는 AI 대화창에 붙여 넣으세요. AI가 익숙하지 않다면 부모님이 직접 읽고 물어보셔도 돼요."}));
  const box = el("textarea",{attrs:{readonly:"", rows:"5","aria-label":"부모님이 사용할 질문"},text:item.prompt});
  const copy = el("button",{attrs:{type:"button"},text:"문장 복사"});
  const status = el("span",{attrs:{role:"status"}});
  copy.addEventListener("click",async()=>{
    try {
      await window.navigator.clipboard.writeText(item.prompt);
      status.textContent = "복사했어요.";
    } catch {
      box.focus();box.select();
      status.textContent = "선택된 문장을 길게 눌러 복사하세요.";
    }
  });
  prompt.append(box,copy,status,el("small",{text:"이름, 학교, 연락처는 적지 마세요. 실제 일정과 수업은 학교 안내에서 확인하세요."}));
  page.append(prompt,el("h2",{text:"답을 들은 다음에는"}),el("p",{text:item.check}));
  const links = el("nav",{class:"haru-links",attrs:{"aria-label":"하루배움으로 이어가기"}});
  links.append(el("a",{attrs:{href:item.url},text:item.label+" 입학 준비 28일 →"}));
  links.append(el("a",{attrs:{href:"https://dexa.art/haru/#year/"+item.grade},text:"입학 후 366일 수업"}));
  links.append(el("a",{attrs:{href:"https://dexa.art/haru/reading/first-week.pdf#page="+item.page, target:"_blank",rel:"noopener"},text:"무료 일주일 PDF"}));
  page.append(links);
  return page;
}

function renderHome() {
  const wrap = el("section", { class: "home", attrs: { "aria-labelledby": "homeQuestion" } });
  wrap.append(entryPicker());
  wrap.append(el("h2", { class: "home-question", attrs: { id: "homeQuestion" }, text: "지금 몇 학년인가요?" }));
  wrap.append(el("p", { class: "home-help", text: "다니고 있는 학년을 고르면 아이와 나눌 질문과 한 해 공부를 볼 수 있어요. 과목별 근거가 필요하면 교사 모드를 켜세요." }));

  const groups = { elementary: [], middle: [], high: [] };
  for (const code of guide.gradeOrder) groups[guide.grades[code].school].push(guide.grades[code]);

  for (const school of ["elementary", "middle", "high"]) {
    const g = el("div", { class: "grade-group" });
    g.append(el("h2", { class: "grade-group-title", text: SCHOOL_LABEL[school] }));
    const list = el("div", { class: "grade-buttons" });
    for (const grade of groups[school]) {
      const btn = el("button", {
        class: `grade-btn${grade.isTransition || grade.code==="e1" ? " is-transition" : ""}`,
        attrs: { type: "button", "data-grade": grade.code },
      });
      btn.append(el("span", { class: "grade-btn-label", text: grade.label }));
      btn.append(el("span", {
        class: "grade-btn-tag",
        text: grade.code==="e1"?"첫 학교 적응":grade.isTransition?"과목별 변화":"학년별 활동",
      }));
      btn.addEventListener("click", () => selectGrade(grade.code));
      list.append(btn);
    }
    g.append(list);
    wrap.append(g);
  }
  return wrap;
}

// ---- grade screen -------------------------------------------------------
function backBar(currentLabel) {
  const bar = el("div", { class: "back-bar" });
  const back = el("button", { class: "back-btn", attrs: { type: "button" }, text: "← 학년 다시 고르기" });
  back.addEventListener("click", () => selectGrade(null));
  bar.append(back);
  bar.append(el("span", { class: "crumb", text: currentLabel }));
  return bar;
}

function renderNonTransition(grade) {
  const sec = el("section", { class: "grade-screen" });
  sec.append(backBar(grade.label));
  sec.append(el("p", { class: "grade-kicker", text: grade.label }));
  sec.append(el("h1", { class: "grade-headline", text: homeActivity[grade.code].title }));
  sec.append(familyExercise(grade));
  if(grade.code.startsWith("h"))sec.append(el("p", {class:"grade-summary",text:"선택 과목과 이수 계획은 학교에서 받은 안내와 함께 확인해 보세요."}));

  const up = grade.upcoming;
  if (grade.code!=="e1" && up && up.previewGrades && up.previewGrades.length) {
    const card = el("div", { class: "upcoming-card" });
    card.append(el("h2", { text: "다가올 전환 미리 보기" }));
    card.append(el("p", { text: `${up.label} 전환 시기의 안내를 참고할 수 있습니다.` }));
    const links = el("div", { class: "preview-links" });
    for (const code of up.previewGrades) {
      const target = guide.grades[code];
      const b = el("button", { class: "preview-link", attrs: { type: "button" }, text: `${target.label} 안내 보기` });
      b.addEventListener("click", () => selectGrade(code));
      links.append(b);
    }
    card.append(links);
    sec.append(card);
  }
  return sec;
}

function subjectLead(subject) {
  if (subject.smooth) return subject.smoothNote;
  if (subject.subjectIntro && subject.gapTypes.includes("NewSubjectStart")) return subject.subjectIntro;
  return subject.whatChanges[0] ?? subject.subjectIntro ?? "";
}

function renderConceptGroup(group) {
  const box = el("div", { class: "concept-domain" });
  box.append(el("h4", { class: "concept-domain-title", text: group.domain }));
  const ul = el("ul", { class: "concept-list" });
  for (const item of group.items) {
    const li = el("li", { class: "concept-item" });
    const head = el("p", { class: "concept-label" });
    head.append(el("span", { text: item.easyLabel }));
    head.append(el("span", { class: "code-chip", text: item.code }));
    li.append(head);
    li.append(el("p", { class: "concept-explain", text: item.easyExplain }));
    ul.append(li);
  }
  box.append(ul);
  return box;
}

function renderEvidence(subject) {
  const det = el("details", { class: "evidence" });
  det.append(el("summary", { text: "자세한 근거 보기 (쪽번호·코드)" }));
  const body = el("div", { class: "evidence-body" });

  const facts = el("dl", { class: "evidence-facts" });
  const addFact = (k, v) => {
    facts.append(el("dt", { text: k }));
    facts.append(el("dd", { text: v }));
  };
  addFact("갭 스코어", String(subject.expert.gapScore));
  addFact("문서 연계율", `${subject.expert.coveragePct}%`);
  addFact("연간 밀도 배수", `${subject.expert.densityJumpRatio}배`);
  addFact("성취기준", `총 ${subject.expert.standardsTotal} · 연계 ${subject.expert.standardsLinked} · 미연계 ${subject.expert.standardsUnlinked}`);
  if (subject.expert.elementaryCounterpart) addFact("이전 학교급 대응", subject.expert.elementaryCounterpart);
  body.append(facts);

  if (subject.expert.rationales.length) {
    body.append(el("h5", { class: "evidence-sub", text: "온톨로지 근거 문장" }));
    const rl = el("ul", { class: "evidence-rationale" });
    for (const r of subject.expert.rationales) rl.append(el("li", { text: r.rationale }));
    body.append(rl);
  }

  if (subject.expert.basisPages.length) {
    body.append(el("h5", { class: "evidence-sub", text: "이어짐 근거 (공식 문서·쪽번호)" }));
    const bl = el("ul", { class: "evidence-basis" });
    for (const b of subject.expert.basisPages) bl.append(el("li", { text: b }));
    body.append(bl);
  }

  det.append(body);
  return det;
}

function renderSubject(subject) {
  const det = el("details", { class: `subject${subject.smooth ? " is-smooth" : ""}` });
  const summary = el("summary", { class: "subject-summary" });
  const titleRow = el("div", { class: "subject-title-row" });
  titleRow.append(el("span", { class: "subject-name", text: subject.subject }));
  const badges = el("span", { class: "badges" });
  if (subject.smooth) {
    badges.append(el("span", { class: "badge badge-smooth", text: "자연스럽게 이어짐" }));
  } else {
    for (const t of subject.gapTypes) badges.append(el("span", { class: "badge", text: BADGE[t] ?? t }));
  }
  titleRow.append(badges);
  summary.append(titleRow);
  summary.append(el("p", { class: "subject-lead", text: subjectLead(subject) }));
  det.append(summary);

  const body = el("div", { class: "subject-body" });

  if (subject.subjectIntro && !(subject.gapTypes.includes("NewSubjectStart"))) {
    body.append(el("p", { class: "subject-intro", text: subject.subjectIntro }));
  }

  if (subject.smooth) {
    body.append(block("이 과목은", [subject.smoothNote]));
  } else {
    if (subject.whatChanges.length) body.append(block("무엇이 달라지나", subject.whatChanges));
    if (subject.whyNow.length) body.append(block("왜 지금 봐야 하나", subject.whyNow));
  }

  if (subject.continuity && subject.continuity.points.length) {
    body.append(block("이어지는 학습 확인 포인트", subject.continuity.points));
  }

  if (subject.fieldSignal) {
    const fs = el("div", { class: "field-signal" });
    fs.append(el("h3", { class: "section-h", text: "국어·수학·영어 참고" }));
    fs.append(el("p", { text: subject.fieldSignal.note }));
    fs.append(el("p", { class: "field-caveat", text: subject.fieldSignal.caveat }));
    body.append(fs);
  }

  if (subject.newConcepts.length) {
    const nc = el("div", { class: "new-concepts" });
    const h = el("h3", { class: "section-h" });
    h.append(el("span", { text: "처음 만나는 개념" }));
    h.append(el("span", { class: "ai-tag", text: "AI 초안" }));
    nc.append(h);
    nc.append(el("p", { class: "new-concepts-help", text: "미리 이름과 뜻만 구경해 두어도 낯섦이 줄어듭니다. 쉬운 말 설명은 AI가 쓴 초안입니다." }));
    for (const group of subject.newConcepts) nc.append(renderConceptGroup(group));
    body.append(nc);
  }

  body.append(renderEvidence(subject));
  det.append(body);
  return det;
}

function block(title, paragraphs) {
  const div = el("div", { class: "sub-block" });
  div.append(el("h3", { class: "section-h", text: title }));
  for (const p of paragraphs) div.append(el("p", { text: p }));
  return div;
}

function renderTransition(grade) {
  const sec = el("section", { class: "grade-screen" });
  sec.append(backBar(grade.label));
  sec.append(el("p", { class: "grade-kicker", text: `${grade.label} · ${grade.transitionLabel}` }));
  sec.append(el("h1", { class: "grade-headline", text: grade.headline }));
  sec.append(el("p", { class: "grade-summary", text: grade.summary }));
  sec.append(familyExercise(grade));
  sec.append(el("p", { class: "subject-count-note", text: `과목 ${grade.subjects.length}개의 안내가 준비되어 있습니다. 궁금한 과목을 펼쳐 보세요.` }));

  const list = el("div", { class: "subject-list" });
  for (const subject of grade.subjects) list.append(renderSubject(subject));
  sec.append(list);
  return sec;
}

// ---- render dispatch ----------------------------------------------------
function render() {
  const { grade, teacher, entry } = parseHash();
  setTeacher(teacher, false);

  clear(els.main);
  if (els.loadState) els.loadState.remove();

  if (entry) {
    els.main.append(renderEntry(entry));
    document.title = entry.label+" · 전환기 길잡이";
  } else if (!grade || !Object.hasOwn(guide.grades,grade)) {
    els.main.append(renderHome());
    document.title = "전환기 길잡이 · 학년별 안내";
  } else {
    const g = guide.grades[grade];
    els.main.append(g.isTransition ? renderTransition(g) : renderNonTransition(g));
    document.title = `${g.label} · 전환기 길잡이`;
  }
  els.main.setAttribute("aria-busy", "false");
  els.main.focus?.();
  window.scrollTo(0, 0);
}

function selectGrade(code) {
  const { teacher } = parseHash();
  writeHash(code, teacher);
}

function setTeacher(on, propagate = true) {
  document.body.classList.toggle("teacher-mode", on);
  if (els.teacherMode) els.teacherMode.checked = on;
  if (propagate) {
    const { grade, entry } = parseHash();
    writeHash(grade, on, entry);
  }
}

// ---- boot ---------------------------------------------------------------
async function boot() {
  try {
    const res = await fetch(DATA_URL, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    guide = await res.json();
  } catch (err) {
    els.main.setAttribute("aria-busy", "false");
    clear(els.main);
    els.main.append(el("p", {
      class: "load-error",
      text: "학년별 안내를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.",
    }));
    const retry = el("button", {class:"back-btn",attrs:{type:"button"},text:"다시 시도"});
    retry.addEventListener("click",()=>location.reload());
    els.main.append(retry,el("p",{},el("a",{attrs:{href:"https://dexa.art/haru/#parents"},text:"하루배움에서 학년별 자료 보기"})));
    return;
  }

  if (guide.boundaryNotice && els.boundaryNotice) els.boundaryNotice.textContent = guide.boundaryNotice;

  els.teacherMode?.addEventListener("change", (e) => setTeacher(e.target.checked, true));
  window.addEventListener("hashchange", render);

  // Print: open every fold so a grade prints complete, then restore.
  let reopened = [];
  window.addEventListener("beforeprint", () => {
    reopened = [...document.querySelectorAll("details:not([open])")];
    for (const d of reopened) d.open = true;
  });
  window.addEventListener("afterprint", () => {
    for (const d of reopened) d.open = false;
    reopened = [];
  });

  render();
}

boot();
