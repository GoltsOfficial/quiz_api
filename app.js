const state = {
  mode: "topic",
  topicId: "endpoints",
  group: "Основы FastAPI",
  index: 0,
  answers: {},
  revealed: {},
  questions: [],
};

const $ = (id) => document.getElementById(id);

const groupOrder = [
  "Основы FastAPI",
  "Продвинутые темы",
  "Интеграции",
  "Тестирование",
  "Развертывание",
  "Лучшие практики",
];

const leftIds = [
  "endpoints", "params", "routers",
  "background", "lifespan", "websocket", "middleware", "dependencies",
  "database", "sqlalchemy", "migrations", "motor",
  "cache",
  "httpx", "pytest",
  "structure", "patterns", "rest", "env",
];

const rightIds = [
  "pydantic", "files", "errors",
  "cors", "templates",
  "auth", "authx", "fastapiusers", "customauth",
  "admin", "sqladmin", "starletteadmin",
  "monitoring", "prometheus",
  "uvicorn", "docker",
];

function topicById(id) {
  return FASTAPI_DATA.topics.find((t) => t.id === id);
}

function questionsForTopic(topicId) {
  return FASTAPI_DATA.questions.filter((q) => q.topicId === topicId);
}

function questionsForGroup(group) {
  return FASTAPI_DATA.questions.filter((q) => q.group === group);
}

function loadPool() {
  if (state.mode === "all") {
    state.questions = [...FASTAPI_DATA.questions];
  } else if (state.mode === "group") {
    state.questions = questionsForGroup(state.group);
  } else {
    state.questions = questionsForTopic(state.topicId);
  }
  if (state.index >= state.questions.length) state.index = 0;
}

function topicStats(topicId) {
  const qs = questionsForTopic(topicId);
  const answered = qs.filter((q) => state.answers[q.id] !== undefined);
  const correct = answered.filter((q) => state.answers[q.id] === q.answer);
  return {
    total: qs.length,
    answered: answered.length,
    correct: correct.length,
    done: answered.length === qs.length && qs.length > 0,
  };
}

function groupStats(group) {
  const qs = questionsForGroup(group);
  const answered = qs.filter((q) => state.answers[q.id] !== undefined);
  const correct = answered.filter((q) => state.answers[q.id] === q.answer);
  return {
    total: qs.length,
    answered: answered.length,
    correct: correct.length,
    pct: qs.length ? Math.round((answered.length / qs.length) * 100) : 0,
  };
}

function overallStats() {
  const ids = Object.keys(state.answers).map(Number);
  const answered = ids.length;
  const correct = ids.filter((id) => {
    const q = FASTAPI_DATA.questions.find((x) => x.id === id);
    return q && state.answers[id] === q.answer;
  }).length;
  const total = FASTAPI_DATA.questions.length;
  return {
    answered,
    correct,
    total,
    accuracy: answered ? Math.round((correct / answered) * 100) : 0,
    progress: Math.round((answered / total) * 100),
  };
}

function persist() {
  localStorage.setItem(
    "fastapi-roadmap-v2",
    JSON.stringify({
      answers: state.answers,
      topicId: state.topicId,
      group: state.group,
      mode: state.mode,
      index: state.index,
    })
  );
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem("fastapi-roadmap-v2") || "null");
    if (!saved) return;
    state.answers = saved.answers || {};
    state.topicId = saved.topicId || "endpoints";
    state.group = saved.group || "Основы FastAPI";
    state.mode = saved.mode || "topic";
    state.index = saved.index || 0;
  } catch (e) {}
}

function renderRoadmap() {
  const left = $("leftTopics");
  const right = $("rightTopics");
  left.innerHTML = "";
  right.innerHTML = "";

  const createNode = (t) => {
    const st = topicStats(t.id);
    const b = document.createElement("button");
    const isActive = state.mode === "topic" && state.topicId === t.id;
    b.className =
      "topic-node" +
      (isActive ? " active" : "") +
      (st.done ? " done" : "") +
      (st.answered > 0 && !st.done ? " partial" : "");
    b.innerHTML = `
      <span class="topic-name">${t.name}</span>
      <span class="topic-meta">
        <span class="topic-count">${st.answered}/${st.total}</span>
        <span class="topic-status">${st.done ? "✓" : "›"}</span>
      </span>`;
    b.title = `${t.group} · ${st.total} вопросов`;
    b.addEventListener("click", () => selectTopic(t.id));
    return b;
  };

  leftIds.forEach((id) => {
    const t = topicById(id);
    if (t) left.appendChild(createNode(t));
  });
  rightIds.forEach((id) => {
    const t = topicById(id);
    if (t) right.appendChild(createNode(t));
  });

  document.querySelectorAll(".main-node").forEach((n) => {
    const g = n.dataset.group;
    const gs = groupStats(g);
    const isActive = state.mode === "group" && state.group === g;
    n.classList.toggle("active-node", isActive);
    n.classList.toggle("partial-node", gs.answered > 0 && gs.pct < 100);
    n.classList.toggle("done-node", gs.pct === 100 && gs.total > 0);

    let badge = n.querySelector(".node-progress");
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "node-progress";
      n.appendChild(badge);
    }
    badge.textContent = gs.total ? `${gs.pct}%` : "";

    n.onclick = () => selectGroup(g);
  });
}

function selectTopic(topicId) {
  const t = topicById(topicId);
  if (!t) return;
  state.mode = "topic";
  state.topicId = topicId;
  state.group = t.group;
  state.index = 0;
  loadPool();
  renderRoadmap();
  renderQuestion();
  scrollToPractice();
  persist();
}

function selectGroup(group) {
  state.mode = "group";
  state.group = group;
  state.index = 0;
  loadPool();
  renderRoadmap();
  renderQuestion();
  scrollToPractice();
  persist();
}

function selectAll() {
  state.mode = "all";
  state.index = 0;
  loadPool();
  renderRoadmap();
  renderQuestion();
  scrollToPractice();
  persist();
}

function scrollToPractice() {
  const el = document.querySelector("#practice");
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function current() {
  return state.questions[state.index];
}

function headingLabel() {
  if (state.mode === "all") return "Все темы";
  if (state.mode === "group") return state.group;
  const t = topicById(state.topicId);
  return t ? t.name : state.topicId;
}

function renderQuestion() {
  loadPool();
  const q = current();
  if (!q) {
    $("questionText").textContent = "В этой теме пока нет вопросов.";
    $("options").innerHTML = "";
    $("questionCode").hidden = true;
    $("feedback").hidden = true;
    $("nextBtn").disabled = true;
    $("prevBtn").disabled = true;
    return;
  }

  const answered = state.answers[q.id] !== undefined;

  $("testHeading").textContent = headingLabel();
  $("questionCounter").textContent = `${state.questions.length} вопросов`;
  $("questionType").textContent = q.kind === "code" ? "ПРАКТИКА · КОД" : "ТЕОРИЯ";
  $("questionType").style.color = q.kind === "code" ? "#9cebd0" : "#8eb8ff";
  $("questionNumber").textContent = `Вопрос ${String(state.index + 1).padStart(2, "0")} / ${state.questions.length}`;
  $("questionText").textContent = q.question;

  const code = $("questionCode");
  if (q.code) {
    code.hidden = false;
    code.querySelector("code").textContent = q.code;
  } else {
    code.hidden = true;
  }

  $("quizBar").style.width = `${((state.index + 1) / state.questions.length) * 100}%`;

  $("options").innerHTML = "";
  const letters = ["A", "B", "C", "D"];
  q.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "option";
    b.innerHTML = `<span class="option-letter">${letters[i]}</span><span class="option-text"></span>`;
    b.querySelector(".option-text").textContent = opt;
    b.disabled = answered;
    if (answered) {
      if (i === q.answer) b.classList.add("correct");
      if (i === state.answers[q.id] && i !== q.answer) b.classList.add("wrong");
      if (i === state.answers[q.id]) b.classList.add("selected");
    } else {
      b.addEventListener("click", () => answer(i));
    }
    $("options").appendChild(b);
  });

  const feedback = $("feedback");
  feedback.hidden = !answered;
  if (answered) {
    const good = state.answers[q.id] === q.answer;
    feedback.className = "answer-feedback" + (good ? "" : " bad");
    feedback.innerHTML = `<strong>${good ? "Верно" : "Не совсем"}.</strong> ${q.explanation}`;
  }

  $("nextBtn").disabled = !answered;
  $("nextBtn").textContent =
    state.index === state.questions.length - 1 ? "Завершить" : "Следующий →";
  $("prevBtn").disabled = state.index === 0;
  $("answeredLabel").textContent = answered
    ? "Ответ сохранён · можно идти дальше"
    : "Выбери вариант или нажми A–D";

  updateStats();
}

function answer(i) {
  const q = current();
  if (!q || state.answers[q.id] !== undefined) return;
  state.answers[q.id] = i;
  state.revealed[q.id] = true;
  persist();
  renderQuestion();
  renderRoadmap();
}

function updateStats() {
  const o = overallStats();
  $("sideScore").textContent = o.correct || "—";
  $("statAnswered").textContent = o.answered;
  $("statCorrect").textContent = o.correct;
  $("statAccuracy").textContent = o.accuracy + "%";
  $("roadmapProgress").textContent = o.progress + "%";
  $("roadmapBar").style.width = o.progress + "%";
  $("headerProgress").textContent = o.progress + "% выполнено";

  const poolAnswered = state.questions.filter((q) => state.answers[q.id] !== undefined).length;
  const poolCorrect = state.questions.filter(
    (q) => state.answers[q.id] === q.answer
  ).length;
  const poolLabel = $("poolProgress");
  if (poolLabel) {
    poolLabel.textContent = `${poolAnswered}/${state.questions.length} · ${poolCorrect} верно`;
  }
}

function finishPool() {
  const qs = state.questions;
  const answered = qs.filter((q) => state.answers[q.id] !== undefined);
  const correct = answered.filter((q) => state.answers[q.id] === q.answer);
  const pct = qs.length ? Math.round((correct.length / qs.length) * 100) : 0;
  const title = headingLabel();
  const msg =
    `«${title}» завершён!\n\n` +
    `Правильных: ${correct.length} из ${qs.length}\n` +
    `Точность: ${pct}%\n\n` +
    (pct >= 80
      ? "Отличный результат — можно двигаться дальше по роадмапу."
      : pct >= 50
        ? "Неплохо. Пройди тему ещё раз, чтобы закрепить."
        : "Стоит повторить теорию по этой теме и пройти тест снова.");
  alert(msg);
}

$("nextBtn").addEventListener("click", () => {
  if (state.index < state.questions.length - 1) {
    state.index++;
    persist();
    renderQuestion();
  } else {
    finishPool();
  }
});

$("prevBtn").addEventListener("click", () => {
  if (state.index > 0) {
    state.index--;
    renderQuestion();
  }
});

$("restartBtn").addEventListener("click", () => {
  if (!confirm("Сбросить ответы только в текущем наборе вопросов?")) return;
  state.questions.forEach((q) => {
    delete state.answers[q.id];
    delete state.revealed[q.id];
  });
  state.index = 0;
  persist();
  renderQuestion();
  renderRoadmap();
});

const resetAllBtn = $("resetAllBtn");
if (resetAllBtn) {
  resetAllBtn.addEventListener("click", () => {
    if (!confirm("Сбросить весь прогресс по всем темам?")) return;
    state.answers = {};
    state.revealed = {};
    state.index = 0;
    persist();
    renderQuestion();
    renderRoadmap();
  });
}

const allBtn = $("allTopicsBtn");
if (allBtn) {
  allBtn.addEventListener("click", selectAll);
}

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;
  const q = current();
  if (!q) return;
  const key = e.key.toLowerCase();
  if (["a", "b", "c", "d", "1", "2", "3", "4"].includes(key) && state.answers[q.id] === undefined) {
    const map = { a: 0, b: 1, c: 2, d: 3, "1": 0, "2": 1, "3": 2, "4": 3 };
    const idx = map[key];
    if (idx < q.options.length) {
      e.preventDefault();
      answer(idx);
    }
  }
  if (e.key === "ArrowRight" || e.key === "Enter") {
    if (state.answers[q.id] !== undefined && state.index < state.questions.length - 1) {
      e.preventDefault();
      state.index++;
      persist();
      renderQuestion();
    }
  }
  if (e.key === "ArrowLeft") {
    if (state.index > 0) {
      e.preventDefault();
      state.index--;
      renderQuestion();
    }
  }
});

restore();
loadPool();
renderRoadmap();
renderQuestion();
