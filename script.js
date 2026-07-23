const beginnerModules = [
  { name: "Scratch 介面與積木", topics: ["舞台與角色", "事件積木", "座標", "造型", "聲音", "專案整理"] },
  { name: "動畫與故事", topics: ["移動", "外觀", "等待", "對話", "背景切換", "小劇場"] },
  { name: "互動控制", topics: ["鍵盤控制", "滑鼠偵測", "碰撞", "條件判斷", "重複迴圈", "除錯"] },
  { name: "變數與計分", topics: ["變數", "計分板", "計時器", "生命值", "隨機數", "遊戲規則"] },
  { name: "分身與廣播", topics: ["廣播訊息", "分身", "角色生成", "難度調整", "場景流程", "作品發布"] },
  { name: "入門整合專題", topics: ["迷宮遊戲", "問答遊戲", "接物遊戲", "故事設計", "測試回饋", "發表"] }
];

const advancedModules = [
  { name: "演算法思維", topics: ["流程圖", "模式辨識", "抽象化", "搜尋", "排序", "模組化"] },
  { name: "清單與資料", topics: ["清單", "排行榜", "資料記錄", "字串處理", "資料視覺化", "檔案規劃"] },
  { name: "遊戲系統設計", topics: ["狀態機", "關卡系統", "道具", "敵人 AI", "碰撞優化", "平衡性"] },
  { name: "模擬與科學專題", topics: ["物理模擬", "生態模擬", "機率", "感測器延伸", "模型測試", "科學展示"] },
  { name: "跨工具創作", topics: ["Scratch 擴充", "Makey Makey", "micro:bit 概念", "音樂互動", "影像素材", "版權標示"] },
  { name: "進階作品集", topics: ["需求訪談", "原型", "使用者測試", "重構", "簡報", "作品集發布"] }
];

const projectMilestones = [
  ["Day 1-30", "互動動畫卡片", "完成一個有角色、對話、背景切換與音效的互動故事。"],
  ["Day 31-60", "鍵盤控制小遊戲", "完成可用方向鍵操作、含碰撞判斷與勝利條件的作品。"],
  ["Day 61-90", "計分挑戰遊戲", "加入變數、計時器、生命值與難度變化。"],
  ["Day 91-120", "入門畢業專題", "完成一個可展示、可重玩的 Scratch 小遊戲。"],
  ["Day 121-150", "演算法互動展示", "用 Scratch 展示搜尋、排序或流程判斷。"],
  ["Day 151-180", "資料排行榜遊戲", "使用清單記錄分數、名稱與遊玩紀錄。"],
  ["Day 181-210", "進階關卡遊戲", "設計關卡、道具、敵人規則與難度曲線。"],
  ["Day 211-240", "Scratch 作品集", "完成一個整合專題，附操作說明、測試紀錄與發表簡報。"]
];

const savedProgress = new Set(JSON.parse(localStorage.getItem("scratchProgress") || "[]"));
let activeFilter = "all";
let searchText = "";

function makeLesson(day) {
  const isAdvanced = day > 120;
  const localDay = isAdvanced ? day - 120 : day;
  const modules = isAdvanced ? advancedModules : beginnerModules;
  const moduleIndex = Math.floor((localDay - 1) / 20);
  const module = modules[moduleIndex];
  const topic = module.topics[Math.floor(((localDay - 1) % 20) / 4)];
  const cycle = ((localDay - 1) % 4) + 1;
  const cycleMap = {
    1: "觀察範例並重建核心積木",
    2: "修改參數並比較執行結果",
    3: "加入自己的角色、規則或素材",
    4: "整理作品、測試錯誤並寫下心得"
  };
  const stage = isAdvanced ? "advanced" : "beginner";
  const title = `${module.name}：${topic}`;
  const objective = isAdvanced
    ? `用更有結構的方法設計「${topic}」，讓作品具備可維護、可測試、可展示的品質。`
    : `建立「${topic}」的基本概念，能在 Scratch 中獨立完成一個小功能。`;
  return {
    day,
    stage,
    phase: isAdvanced ? "120 天進階" : "120 天入門",
    module: module.name,
    topic,
    title,
    objective,
    task: cycleMap[cycle],
    challenge: isAdvanced
      ? `把今天的功能包成可重複使用的角色或自訂積木，並記錄一個可改善的地方。`
      : `做一個 30 秒內能看懂的小作品，請同學試玩後說出一個優點與一個問題。`,
    tags: [module.name, topic, cycle === 4 ? "整理發表" : "實作練習"]
  };
}

const lessons = Array.from({ length: 240 }, (_, i) => makeLesson(i + 1));

function renderCourses() {
  const grid = document.getElementById("courseGrid");
  const query = searchText.trim().toLowerCase();
  const filtered = lessons.filter((lesson) => {
    const matchFilter = activeFilter === "all" || lesson.stage === activeFilter;
    const haystack = `${lesson.title} ${lesson.objective} ${lesson.task} ${lesson.tags.join(" ")}`.toLowerCase();
    return matchFilter && (!query || haystack.includes(query));
  });

  grid.innerHTML = filtered.map((lesson) => {
    const done = savedProgress.has(lesson.day);
    return `
      <article class="lesson-card ${lesson.stage}">
        <div class="lesson-top">
          <span class="day-pill">Day ${lesson.day}</span>
          <button class="check-toggle ${done ? "done" : ""}" type="button" data-day="${lesson.day}" aria-label="標記 Day ${lesson.day} 完成">${done ? "✓" : ""}</button>
        </div>
        <h3>${lesson.title}</h3>
        <p>${lesson.objective}</p>
        <div class="tag-row">${lesson.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}</div>
        <button class="open-detail" type="button" data-detail="${lesson.day}">查看每日任務</button>
      </article>
    `;
  }).join("");

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">找不到符合條件的課程，請換一個關鍵字。</p>`;
  }

  grid.querySelectorAll(".check-toggle").forEach((button) => {
    button.addEventListener("click", () => toggleProgress(Number(button.dataset.day)));
  });
  grid.querySelectorAll("[data-detail]").forEach((button) => {
    button.addEventListener("click", () => openLesson(Number(button.dataset.detail)));
  });
}

function renderProjects() {
  document.getElementById("projectGrid").innerHTML = projectMilestones.map(([range, title, desc]) => `
    <article class="project-card">
      <strong>${range}</strong>
      <h3>${title}</h3>
      <p>${desc}</p>
    </article>
  `).join("");
}

function toggleProgress(day) {
  if (savedProgress.has(day)) {
    savedProgress.delete(day);
  } else {
    savedProgress.add(day);
  }
  localStorage.setItem("scratchProgress", JSON.stringify([...savedProgress].sort((a, b) => a - b)));
  updateStats();
  renderCourses();
}

function updateStats() {
  const done = savedProgress.size;
  const percent = Math.round(done / 240 * 100);
  document.getElementById("doneCount").textContent = done;
  document.getElementById("percentLabel").textContent = `${percent}%`;
  document.getElementById("phaseLabel").textContent = done >= 120 ? "進階" : "入門";
}

function openLesson(day) {
  const lesson = lessons[day - 1];
  const detail = document.getElementById("lessonDetail");
  detail.innerHTML = `
    <p class="eyebrow">${lesson.phase} / ${lesson.module}</p>
    <h2>Day ${lesson.day}｜${lesson.title}</h2>
    <div class="detail-meta">
      ${lesson.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}
    </div>
    <div class="detail-box">
      <h4>學習目標</h4>
      <p>${lesson.objective}</p>
    </div>
    <div class="detail-box">
      <h4>今日實作</h4>
      <p>${lesson.task}</p>
    </div>
    <div class="detail-box">
      <h4>延伸挑戰</h4>
      <p>${lesson.challenge}</p>
    </div>
    <div class="detail-box">
      <h4>完成檢核</h4>
      <p>作品能順利執行、積木命名清楚、至少修正一個錯誤，並用 3 句話寫下今天學到的概念。</p>
    </div>
  `;
  document.getElementById("lessonDialog").showModal();
}

function pickTodayLesson() {
  const unfinished = lessons.filter(lesson => !savedProgress.has(lesson.day));
  const source = unfinished.length ? unfinished : lessons;
  const lesson = source[Math.floor(Math.random() * source.length)];
  openLesson(lesson.day);
}

document.getElementById("searchInput").addEventListener("input", (event) => {
  searchText = event.target.value;
  renderCourses();
});

document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    renderCourses();
  });
});

document.getElementById("pickToday").addEventListener("click", pickTodayLesson);
document.getElementById("closeDialog").addEventListener("click", () => document.getElementById("lessonDialog").close());

renderProjects();
renderCourses();
updateStats();
