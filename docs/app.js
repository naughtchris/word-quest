(() => {
  "use strict";

  const E = window.WordQuestEngine;
  const books = Array.isArray(window.WORDQUEST_BOOKS) ? window.WORDQUEST_BOOKS : [];
  const orderedBooks = [...books].sort((a, b) => E.parseBookOrder(a.id) - E.parseBookOrder(b.id));
  const allWords = orderedBooks.flatMap((book) => book.words);
  const wordsById = new Map(allWords.map((word) => [word.id, word]));
  const conceptCounts = allWords.reduce((counts, word) => {
    if (word.conceptId) counts.set(word.conceptId, (counts.get(word.conceptId) || 0) + 1);
    return counts;
  }, new Map());

  const STORAGE_KEY = "wordquest-progress-v1";
  const speechSupported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
  const naturalSort = (a, b) => String(a).localeCompare(String(b), "zh-Hant", { numeric: true });
  const semesterLabel = (value) => value === "First Semester" ? "第一學期" : value === "Second Semester" ? "第二學期" : value;
  const classLabel = (value) => String(value || "").replace("Class ", "第 ") + " 課";
  const contentKindLabels = {
    word: "單字", phrase: "片語", contraction: "縮寫", verb_forms: "動詞三態",
    grammar_pattern: "文法句型", word_relation: "詞語關係", spelling_change: "拼字變化",
  };
  const shuffle = (items) => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const BADGE_SVGS = {
    sprout: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 38V20" stroke="#047857" stroke-width="4" stroke-linecap="round"/><path d="M24 24C14 24 10 16 12 10C18 10 24 15 24 24Z" fill="#10b981"/><path d="M24 20C34 20 38 12 36 6C30 6 24 11 24 20Z" fill="#34d399"/><ellipse cx="24" cy="39" rx="10" ry="3" fill="#a7f3d0"/></svg>`,
    quill: `<svg viewBox="0 0 48 48" fill="none"><path d="M36 8C24 10 15 20 13 35L10 40L15 37C29 35 38 25 36 8Z" fill="#0d9488"/><path d="M13 35L32 14" stroke="#ccfbf1" stroke-width="3" stroke-linecap="round"/></svg>`,
    compass: `<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="17" fill="#dbeafe" stroke="#2563eb" stroke-width="3.5"/><polygon points="24,11 29,24 24,37 19,24" fill="#ef4444"/><polygon points="24,24 29,24 24,37 19,24" fill="#1d4ed8"/><circle cx="24" cy="24" r="3" fill="#fff"/></svg>`,
    lantern: `<svg viewBox="0 0 48 48" fill="none"><rect x="15" y="14" width="18" height="22" rx="7" fill="#fde68a" stroke="#7c3aed" stroke-width="3"/><path d="M19 14V10H29V14" stroke="#7c3aed" stroke-width="3"/><circle cx="24" cy="25" r="5" fill="#f59e0b"/></svg>`,
    wings: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 28C15 28 7 22 6 12C14 13 20 18 24 28Z" fill="#ec4899"/><path d="M24 28C33 28 41 22 42 12C34 13 28 18 24 28Z" fill="#f472b6"/><circle cx="24" cy="28" r="5" fill="#fde047"/></svg>`,
    shield: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 6L39 12V24C39 33 32 39 24 42C16 39 9 33 9 24V12L24 6Z" fill="#f97316" stroke="#9a3412" stroke-width="3"/><path d="M24 14L27 21L34 22L29 27L30 34L24 30L18 34L19 27L14 22L21 21L24 14Z" fill="#fef08a"/></svg>`,
    star: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 6L29.5 17.5L42 19.3L33 28L35.2 40.5L24 34.5L12.8 40.5L15 28L6 19.3L18.5 17.5L24 6Z" fill="#eab308" stroke="#a16207" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
    crown: `<svg viewBox="0 0 48 48" fill="none"><path d="M7 34L10 15L19 23L24 11L29 23L38 15L41 34H7Z" fill="#f59e0b" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="34" width="32" height="6" rx="3" fill="#d97706"/></svg>`,
  };

  let audioCtx = null;
  let preferredVoice = null;

  function pickPreferredVoice() {
    if (!speechSupported) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const enUS = voices.filter((v) => /^en[-_]US/i.test(v.lang));
    return enUS.find((v) => /Natural|Google US English|Aria|Jenny|Samantha/i.test(v.name))
      || enUS[0]
      || voices.find((v) => /^en/i.test(v.lang))
      || null;
  }
  if (speechSupported) {
    preferredVoice = pickPreferredVoice();
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickPreferredVoice(); };
  }

  function playSfx(kind) {
    if (!state.progress.settings.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const playTone = (freq, start, dur, type = "sine", gainVal = 0.12) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };
      if (kind === "correct") {
        playTone(523.25, 0, 0.13, "triangle", 0.14);
        playTone(659.25, 0.09, 0.18, "triangle", 0.14);
      } else if (kind === "combo") {
        playTone(523.25, 0, 0.1, "triangle", 0.13);
        playTone(659.25, 0.08, 0.1, "triangle", 0.13);
        playTone(783.99, 0.16, 0.22, "triangle", 0.15);
      } else if (kind === "wrong") {
        playTone(260, 0, 0.16, "sine", 0.1);
        playTone(220, 0.12, 0.22, "sine", 0.1);
      } else if (kind === "levelup") {
        playTone(523.25, 0, 0.12, "triangle", 0.14);
        playTone(659.25, 0.1, 0.12, "triangle", 0.14);
        playTone(783.99, 0.2, 0.14, "triangle", 0.15);
        playTone(1046.5, 0.32, 0.35, "triangle", 0.16);
      }
    } catch (_) { /* AudioContext blocked or unsupported */ }
  }

  function launchConfetti() {
    const canvas = $("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#f59e0b", "#0d9488", "#3b82f6", "#f97316", "#ec4899", "#10b981"];
    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vx: (Math.random() - 0.5) * 4,
      vy: 3 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    function frame(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = now - start;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 2600);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (elapsed < 2600) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }

  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && typeof raw === "object") return E.normalizeProgress(raw);
    } catch (_) { /* ignore damaged storage */ }
    return E.normalizeProgress(null);
  }

  function defaultFrontier() {
    if (!orderedBooks.length) return null;
    const latestBook = orderedBooks[orderedBooks.length - 1];
    const semesters = bookSemesters(latestBook);
    const latestSem = semesters[semesters.length - 1];
    const classes = bookClassesForSemester(latestBook, latestSem);
    return {
      bookId: latestBook.id,
      semester: latestSem,
      className: classes[classes.length - 1],
      includeEarlierBooks: true,
    };
  }

  function bookSemesters(book) {
    return [...new Set(book.words.map((w) => w.semester))]
      .sort((a, b) => E.parseSemesterOrder(a) - E.parseSemesterOrder(b));
  }

  function bookClassesForSemester(book, semester) {
    return [...new Set(book.words.filter((w) => w.semester === semester).map((w) => w.className))]
      .sort((a, b) => E.parseClassOrder(a) - E.parseClassOrder(b));
  }

  const state = {
    screen: "library",
    mode: "review",
    selectedBooks: new Set(),
    scopes: {},
    search: "",
    masteryFilter: "all",
    visibleWords: 60,
    flashDeck: [],
    flashIndex: 0,
    flashFlipped: false,
    flashFront: "english",
    flashOrder: "ordered",
    flashcardRestored: false,
    lastFlashSpeechKey: null,
    quizFocus: "smart",
    quizSize: "15",
    quizSpeechEnabled: speechSupported,
    quiz: null,
    focusSession: "inactive",
    focusReturnElement: null,
    progress: loadProgress(),
    pendingCelebrations: [],
  };

  if (!state.progress.frontier) {
    state.progress.frontier = defaultFrontier();
  }
  state.progress.profile = E.syncDailyProfile(state.progress.profile);

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress)); }
    catch (_) { showToast("瀏覽器無法儲存紀錄，但仍可繼續使用。", 3200); }
  }

  function wordProgress(wordOrId) {
    const word = typeof wordOrId === "string" ? wordsById.get(wordOrId) : wordOrId;
    const wordId = word?.id || wordOrId;
    if (!state.progress.words[wordId] && word?.legacyId && state.progress.words[word.legacyId]) {
      state.progress.words[wordId] = E.normalizeWordRecord(state.progress.words[word.legacyId]);
      delete state.progress.words[word.legacyId];
      saveProgress();
    }
    return E.normalizeWordRecord(state.progress.words[wordId]);
  }

  function addActivity({ xpGain = 0, questionDone = 0, sessionDone = false }) {
    const result = E.updateProfileActivity(state.progress.profile, { xpGain, questionDone, sessionDone });
    state.progress.profile = result.profile;
    saveProgress();
    if (xpGain > 0 && state.focusSession !== "inactive") showXpFloat(`+${xpGain} XP`);
    if (result.leveledUp) {
      state.pendingCelebrations.push({
        badge: "🏅",
        eyebrow: "LEVEL UP!",
        title: `升級成 Lv.${result.newLevelInfo.level} ${result.newLevelInfo.title}！`,
        desc: `太強了！你已經累積 ${result.newLevelInfo.xp} XP，繼續保持每天複習的節奏！`,
      });
    }
    if (result.justHitDailyGoal) {
      state.pendingCelebrations.push({
        badge: "🎉",
        eyebrow: "DAILY GOAL COMPLETE!",
        title: `今日目標 ${result.profile.dailyGoal} 題達成！`,
        desc: `連續探險 ${result.profile.streakDays} 天，大腦記憶力正在穩定升級中！`,
      });
    }
    if (state.focusSession === "inactive") flushCelebration();
  }

  function flushCelebration() {
    if (!state.pendingCelebrations.length) return;
    const item = state.pendingCelebrations.shift();
    $("celebrationBadge").textContent = item.badge;
    $("celebrationEyebrow").textContent = item.eyebrow;
    $("celebrationTitle").textContent = item.title;
    $("celebrationDesc").textContent = item.desc;
    $("celebrationOverlay").hidden = false;
    playSfx("levelup");
    launchConfetti();
  }

  function showXpFloat(text) {
    const el = $("xpFloat");
    el.textContent = text;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
  }

  function setWordStatus(wordId, status, awardXp = false) {
    const current = wordProgress(wordId);
    state.progress.words[wordId] = E.applyManualStatus(current, status);
    saveProgress();
    if (awardXp) addActivity({ xpGain: E.XP_REWARDS.flashcard, questionDone: 1 });
    if (state.screen === "study") updateStudySummary();
  }

  function recordAttempt(wordId, { correct, usedHint, quizType }) {
    const current = wordProgress(wordId);
    state.progress.words[wordId] = E.applyAttempt(current, { correct, usedHint, quizType });
    saveProgress();
  }

  function showToast(message, duration = 2000) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), duration);
  }

  function speak(text) {
    if (!speechSupported || !String(text || "").trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = Number(state.progress.settings.speechRate) || 0.9;
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  }

  function syncSpeechRateUI() {
    const rate = String(state.progress.settings.speechRate || 0.9);
    document.querySelectorAll(".rate-switch button").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.rate === rate);
    });
    $("focusRateButton").textContent = `${rate}x`;
  }

  function syncSfxUI() {
    const on = state.progress.settings.sfxEnabled;
    $("headerSfxButton").textContent = on ? "🔊 音效" : "🔇 靜音";
    $("headerSfxButton").setAttribute("aria-pressed", String(on));
    $("focusSfxButton").textContent = on ? "🔊" : "🔇";
  }

  function frontierWords() {
    return allWords.filter((w) => E.isWordWithinFrontier(w, state.progress.frontier));
  }

  function renderFrontierControls() {
    if (!orderedBooks.length) return;
    const f = state.progress.frontier || defaultFrontier();
    const bookSelect = $("frontierBook");
    const semSelect = $("frontierSemester");
    const clsSelect = $("frontierClass");

    bookSelect.innerHTML = orderedBooks.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.title)}</option>`).join("");
    const currentBook = orderedBooks.find((b) => b.id === f.bookId) || orderedBooks[orderedBooks.length - 1];
    bookSelect.value = currentBook.id;

    const sems = bookSemesters(currentBook);
    semSelect.innerHTML = sems.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(semesterLabel(s))}</option>`).join("");
    const currentSem = sems.includes(f.semester) ? f.semester : sems[sems.length - 1];
    semSelect.value = currentSem;

    const classes = bookClassesForSemester(currentBook, currentSem);
    clsSelect.innerHTML = classes.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(classLabel(c))}</option>`).join("");
    const currentCls = classes.includes(f.className) ? f.className : classes[classes.length - 1];
    clsSelect.value = currentCls;

    state.progress.frontier = {
      bookId: currentBook.id,
      semester: currentSem,
      className: currentCls,
      includeEarlierBooks: f.includeEarlierBooks !== false,
    };
    $("frontierIncludeEarlier").checked = state.progress.frontier.includeEarlierBooks;

    const pool = frontierWords();
    $("frontierScopeBadge").textContent = `📍 目前進度：${currentBook.title} · ${semesterLabel(currentSem)} · ${classLabel(currentCls)} 以前（${pool.length} 字）`;
  }

  function renderLibrary() {
    state.progress.profile = E.syncDailyProfile(state.progress.profile);
    renderFrontierControls();
    syncSfxUI();
    syncSpeechRateUI();

    const profile = state.progress.profile;
    const lvl = E.getLevelInfo(profile.xp);
    $("adventurerBadge").innerHTML = BADGE_SVGS[lvl.badgeId] || BADGE_SVGS.sprout;
    $("levelPill").textContent = `Lv.${lvl.level}`;
    $("levelTitle").textContent = lvl.title;
    $("xpBarFill").style.width = `${lvl.progressPercent}%`;
    $("xpLabel").textContent = lvl.isMax
      ? `${lvl.xp} XP · 已達最高榮譽稱號！`
      : `${lvl.xp} XP · 距離 Lv.${lvl.level + 1} 還差 ${lvl.xpToNext} XP`;

    $("streakCount").textContent = `${profile.streakDays} 天`;
    $("dailyGoalText").textContent = `${profile.todayCount} / ${profile.dailyGoal}`;
    $("dailyGoalFill").style.width = `${Math.min(100, Math.round((profile.todayCount / profile.dailyGoal) * 100))}%`;
    $("totalWordCount").textContent = allWords.length.toLocaleString("zh-TW");

    const pool = frontierWords().filter((w) => !w.needsReview);
    const nowMs = Date.now();
    const dueList = pool.filter((w) => E.isDueForReview(wordProgress(w), nowMs));
    const reviewList = pool.filter((w) => wordProgress(w).status === "review");
    $("dueCountVal").textContent = dueList.length;
    $("reviewCountVal").textContent = reviewList.length;
    $("frontierCountVal").textContent = pool.length;

    const skills = E.summarizeSkillAccuracy(pool, (w) => wordProgress(w));
    const renderSkill = (key, valId, barId) => {
      const s = skills[key];
      $(valId).textContent = s.percent === null ? "尚無紀錄" : `${s.percent}%`;
      $(barId).style.width = `${s.percent || 0}%`;
    };
    renderSkill("listening", "skillListeningVal", "skillListeningBar");
    renderSkill("spelling", "skillSpellingVal", "skillSpellingBar");
    renderSkill("meaning", "skillMeaningVal", "skillMeaningBar");

    const remainingGoal = Math.max(5, profile.dailyGoal - profile.todayCount);
    const questCount = Math.min(pool.length, Math.max(10, Math.min(15, remainingGoal)));
    const launchBtn = $("startDailyQuestButton");
    launchBtn.disabled = pool.length === 0;
    if (dueList.length > 0) {
      $("libraryTitle").textContent = `有 ${dueList.length} 個舊單字等著你複習！`;
      $("dailyQuestSummary").textContent = `優先複習進度以前的到期字與錯題，從聽力、拼字、語意全面鞏固。`;
      launchBtn.textContent = `🚀 開始今日探險（${Math.min(15, pool.length)} 題）`;
    } else if (pool.length > 0) {
      $("libraryTitle").textContent = profile.todayCount >= profile.dailyGoal
        ? "今日任務達成！想再多闖一關嗎？"
        : "準備好開始今天的單字探險了嗎？";
      $("dailyQuestSummary").textContent = `將從你目前進度以前的 ${pool.length} 個單字中，智慧抽出最需要複習的內容。`;
      launchBtn.textContent = `🚀 開始今日探險（${questCount} 題）`;
    } else {
      $("libraryTitle").textContent = "先設定你的學習進度吧！";
      $("dailyQuestSummary").textContent = "目前範圍內尚無可測驗單字，請調整下方進度或選擇教材。";
    }

    document.querySelectorAll("[data-quick-focus]").forEach((btn) => { btn.disabled = pool.length === 0; });
    $("quickFrontierFlashButton").disabled = pool.length === 0 || !speechSupported;

    const fRank = state.progress.frontier
      ? E.parseBookOrder(state.progress.frontier.bookId)
      : 999;

    $("bookGrid").innerHTML = orderedBooks.map((book) => {
      const selected = state.selectedBooks.has(book.id);
      const semesters = bookSemesters(book);
      const mastered = book.words.filter((w) => wordProgress(w).status === "mastered").length;
      const pct = book.words.length ? Math.round((mastered / book.words.length) * 100) : 0;
      const number = book.title.match(/\d+/)?.[0] || "W";
      const bookOrder = E.parseBookOrder(book.id);
      const isAhead = bookOrder > fRank;
      return `
        <button class="book-card${selected ? " is-selected" : ""}${isAhead ? " is-ahead" : ""}" type="button" data-book-id="${escapeHtml(book.id)}" aria-pressed="${selected}">
          <div class="book-card-top">
            <span class="book-cover" aria-hidden="true">${escapeHtml(number)}</span>
            <span class="book-info">
              <h3>${escapeHtml(book.title)}</h3>
              <p>${book.words.length} 字 · ${escapeHtml(semesters.map(semesterLabel).join(" / "))}${pct > 0 ? ` · 熟練 ${pct}%` : ""}</p>
            </span>
            <span class="book-check" aria-hidden="true">✓</span>
          </div>
          ${pct > 0 ? `<div class="mini-track"><span style="width:${pct}%"></span></div>` : ""}
        </button>`;
    }).join("");

    const selectedCount = state.selectedBooks.size;
    $("selectionSummary").textContent = selectedCount ? `已選 ${selectedCount} 份教材` : "點選教材卡片可自訂範圍複習";
    $("startStudyButton").disabled = selectedCount === 0;
    $("startStudyButton").textContent = selectedCount ? `進入 ${selectedCount} 份教材` : "進入所選教材";
    $("selectAllButton").textContent = selectedCount === orderedBooks.length ? "取消全部" : "一次選擇全部";
  }

  function toggleBook(bookId) {
    if (state.selectedBooks.has(bookId)) state.selectedBooks.delete(bookId);
    else state.selectedBooks.add(bookId);
    renderLibrary();
  }

  function emptyScopesForSelectedBooks() {
    return Object.fromEntries(
      [...state.selectedBooks].map((bookId) => [bookId, { semesters: new Set(), units: new Set(), classes: new Set() }]),
    );
  }

  function scopeSnapshot() {
    return Object.fromEntries(
      Object.entries(state.scopes).map(([bookId, scope]) => [bookId, {
        semesters: [...scope.semesters].sort(naturalSort),
        units: [...scope.units].sort(naturalSort),
        classes: [...scope.classes].sort(naturalSort),
      }]),
    );
  }

  function flashcardContextSnapshot() {
    return {
      selectedBooks: [...state.selectedBooks].sort(naturalSort),
      scopes: scopeSnapshot(),
    };
  }

  function flashcardContextKey(snapshot = flashcardContextSnapshot()) {
    return JSON.stringify(snapshot);
  }

  function restoreSavedScopes() {
    const saved = state.progress.flashcardLastContext;
    const selectedBooks = [...state.selectedBooks].sort(naturalSort);
    if (!saved || JSON.stringify(saved.selectedBooks || []) !== JSON.stringify(selectedBooks)) return emptyScopesForSelectedBooks();
    const scopes = emptyScopesForSelectedBooks();
    for (const bookId of selectedBooks) {
      const savedScope = saved.scopes?.[bookId];
      if (!savedScope || !scopes[bookId]) continue;
      scopes[bookId] = {
        semesters: new Set(savedScope.semesters || []),
        units: new Set(savedScope.units || []),
        classes: new Set(savedScope.classes || []),
      };
    }
    return scopes;
  }

  function openStudy() {
    if (!state.selectedBooks.size) return;
    state.screen = "study";
    document.body.classList.add("is-studying");
    state.scopes = restoreSavedScopes();
    $("libraryScreen").hidden = true;
    $("studyScreen").hidden = false;
    const selected = orderedBooks.filter((book) => state.selectedBooks.has(book.id));
    $("studyTitle").textContent = selected.length === 1 ? selected[0].title : "混合教材探險";
    $("activeBooksLabel").textContent = selected.map((book) => book.title).join(" ＋ ");
    renderFilters();
    switchMode("review");
    resetFlashDeck();
    updateStudySummary();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openLibrary() {
    if (state.focusSession !== "inactive" && !exitFocusSession()) return;
    state.screen = "library";
    document.body.classList.remove("is-studying");
    saveFlashSession();
    window.speechSynthesis?.cancel();
    $("studyScreen").hidden = true;
    $("libraryScreen").hidden = false;
    renderLibrary();
    flushCelebration();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function focusScopeDescription() {
    if (state.quiz?.customScopeLabel) return state.quiz.customScopeLabel;
    const selected = orderedBooks.filter((book) => state.selectedBooks.has(book.id)).map((book) => book.title).join(" ＋ ");
    const count = filteredWords().length;
    return `${selected || "目前進度以前"} · 共 ${count} 筆`;
  }

  function enterFocusSession(type) {
    const wasInactive = state.focusSession === "inactive";
    state.focusSession = type;
    if (wasInactive) state.focusReturnElement = document.activeElement;
    document.body.classList.add("is-focus-session");
    const pageShell = document.querySelector(".page-shell");
    pageShell.inert = true;
    pageShell.setAttribute("aria-hidden", "true");
    $("focusSession").hidden = false;
    $("focusFlashcards").hidden = type !== "flashcard";
    $("quizPlay").hidden = type !== "quiz";
    $("focusSessionTitle").textContent = type === "flashcard" ? "🃏 閃卡練習" : (state.quiz?.sessionTitle || "⚔️ 闖關測驗");
    $("focusScopeTitle").textContent = type === "flashcard" ? "閃卡範圍" : "測驗範圍";
    $("focusScopeDetail").textContent = type === "quiz" && state.quiz
      ? `${state.quiz.customScopeLabel || focusScopeDescription()} · 本次 ${state.quiz.questions.length} 題`
      : focusScopeDescription();
    $("flashcardMasteryLabel").hidden = type !== "flashcard";
    $("reviewAgainButton").hidden = type !== "flashcard";
    $("comboBadge").hidden = true;
    $("xpFloat").classList.remove("show");
    $("focusMenu").open = false;
    syncSpeechRateUI();
    syncSfxUI();
    if (type === "flashcard") renderFlashcard();
    else renderQuizQuestion();
    setTimeout(() => (type === "flashcard" ? $("flashcard") : $("questionPrompt"))?.focus(), 0);
  }

  function exitFocusSession({ skipConfirm = false, preserveQuiz = false } = {}) {
    if (state.focusSession === "inactive") return true;
    if (state.focusSession === "quiz" && !skipConfirm && state.quiz?.questions.some((q) => q.answered)) {
      if (!confirm("要離開這次測驗嗎？已答題的 XP 與記憶紀錄會保留，但本回測驗不會計分。")) return false;
    }
    if (state.focusSession === "flashcard") {
      saveFlashSession();
      state.flashcardRestored = true;
    }
    window.speechSynthesis?.cancel();
    const previousType = state.focusSession;
    state.focusSession = "inactive";
    document.body.classList.remove("is-focus-session");
    $("focusSession").hidden = true;
    $("focusFlashcards").hidden = true;
    $("quizPlay").hidden = true;
    const pageShell = document.querySelector(".page-shell");
    pageShell.inert = false;
    pageShell.removeAttribute("aria-hidden");
    if (previousType === "quiz" && !preserveQuiz) resetQuiz();
    if (previousType === "flashcard" && state.screen === "study") renderFlashcardSetup();
    if (state.screen === "library") renderLibrary();
    const returnTarget = state.focusReturnElement;
    state.focusReturnElement = null;
    if (!preserveQuiz) {
      setTimeout(() => returnTarget?.focus(), 0);
      flushCelebration();
    }
    return true;
  }

  function selectedBookWords() {
    return allWords.filter((word) => state.selectedBooks.has(word.bookId));
  }

  function filteredWords() {
    return selectedBookWords().filter((word) => wordMatchesScope(word, state.scopes[word.bookId]));
  }

  function wordMatchesScope(word, scope) {
    if (!scope) return false;
    return (!scope.semesters.size || scope.semesters.has(word.semester))
      && (!scope.units.size || scope.units.has(word.unit))
      && (!scope.classes.size || scope.classes.has(word.className));
  }

  const filterDefinitions = [
    ["semesters", "semester", "學期", semesterLabel],
    ["units", "unit", "單元", (v) => v],
    ["classes", "className", "課次", classLabel],
  ];

  function renderFilters() {
    const selectedBooks = orderedBooks.filter((book) => state.selectedBooks.has(book.id));
    $("filterGroups").innerHTML = selectedBooks.map((book) => {
      const scope = state.scopes[book.id];
      const matchingCount = book.words.filter((word) => wordMatchesScope(word, scope)).length;
      const groups = filterDefinitions.map(([scopeKey, wordProperty, title, labeler]) => {
        const values = [...new Set(book.words.map((word) => word[wordProperty]))].sort(naturalSort);
        const selected = scope[scopeKey];
        return `<div class="filter-group">
          <strong>${title}</strong>
          <div class="filter-chips" data-book-id="${escapeHtml(book.id)}" data-filter-group="${scopeKey}">
            <button class="filter-chip${selected.size === 0 ? " is-active" : ""}" data-value="__all__" type="button">全部</button>
            ${values.map((value) => `<button class="filter-chip${selected.has(value) ? " is-active" : ""}" data-value="${escapeHtml(value)}" type="button">${escapeHtml(labeler(value))}</button>`).join("")}
          </div>
        </div>`;
      }).join("");
      return `<section class="book-filter-card" aria-labelledby="filter-${escapeHtml(book.id)}">
        <div class="book-filter-heading">
          <div><span class="book-filter-number">${escapeHtml(book.title.match(/\d+/)?.[0] || "W")}</span><strong id="filter-${escapeHtml(book.id)}">${escapeHtml(book.title)}</strong></div>
          <span>${matchingCount} / ${book.words.length} 筆</span>
        </div>
        ${groups}
      </section>`;
    }).join("");
  }

  function updateStudySummary() {
    const words = filteredWords();
    $("activeWordCount").textContent = words.length;
    const activeFilterCount = Object.values(state.scopes).reduce(
      (sum, scope) => sum + scope.semesters.size + scope.units.size + scope.classes.size,
      0,
    );
    $("filterSummary").textContent = activeFilterCount ? `${state.selectedBooks.size} 份教材 · ${activeFilterCount} 個條件` : "每份教材皆為全部內容";
    if (state.mode === "review") renderReview();
    if (state.mode === "flashcards") renderFlashcardSetup();
    if (state.mode === "quiz" && !state.quiz) updateQuizSetup();
  }

  function switchMode(mode) {
    const previousMode = state.mode;
    if (previousMode === "flashcards" && mode !== "flashcards") saveFlashSession();
    state.mode = mode;
    document.querySelectorAll(".mode-tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.mode === mode));
    $("reviewPanel").hidden = mode !== "review";
    $("flashcardsPanel").hidden = mode !== "flashcards";
    $("quizPanel").hidden = mode !== "quiz";
    if (mode === "review") renderReview();
    if (mode === "flashcards") {
      if (previousMode !== "flashcards") state.lastFlashSpeechKey = null;
      renderFlashcardSetup();
    }
    if (mode === "quiz") updateQuizSetup();
  }

  function renderReview() {
    const query = state.search.trim().toLocaleLowerCase();
    const nowMs = Date.now();
    const words = filteredWords().filter((word) => {
      const progress = wordProgress(word.id);
      const matchesSearch = !query || [word.english, word.chinese, word.exampleSentence, word.exampleChinese]
        .some((value) => String(value || "").toLocaleLowerCase().includes(query));
      const matchesStatus = state.masteryFilter === "all"
        || (state.masteryFilter === "mastered" && progress.status === "mastered")
        || (state.masteryFilter === "due" && (progress.status === "review" || E.isDueForReview(progress, nowMs)));
      return matchesSearch && matchesStatus;
    });
    $("reviewResultCount").textContent = `找到 ${words.length} 筆內容`;
    const visible = words.slice(0, state.visibleWords);
    $("wordList").innerHTML = visible.length ? visible.map(renderWordRow).join("") : `<div class="empty-state">目前沒有符合條件的單字，試著調整搜尋或篩選範圍。</div>`;
    $("loadMoreButton").hidden = visible.length >= words.length;
  }

  function trustedExample(word) {
    return word.exampleSentence && word.exampleChinese
      ? { english: word.exampleSentence, chinese: word.exampleChinese, draft: word.exampleStatus === "draft" }
      : null;
  }

  function structuredDetail(word) {
    if (word.contentKind === "verb_forms" && word.baseForm && word.pastTense && word.pastParticiple) {
      return `${word.baseForm} → ${word.pastTense} → ${word.pastParticiple}`;
    }
    if (word.contentKind === "contraction" && word.fullForm && word.shortForm) return `${word.fullForm} ↔ ${word.shortForm}`;
    if (word.contentKind === "word_relation" && word.relatedTerms?.length >= 2) {
      const symbol = word.relationType === "antonym" ? "↔" : "=";
      return `${word.relatedTerms[0]} ${symbol} ${word.relatedTerms[1]}`;
    }
    if (word.contentKind === "spelling_change" && word.singularForm && word.pluralForm) return `${word.singularForm} → ${word.pluralForm}`;
    return "";
  }

  function skillDotHtml(label, stats) {
    const total = stats.correct + stats.incorrect;
    if (!total) return `<span class="skill-dot">${label} —</span>`;
    const pct = Math.round((stats.correct / total) * 100);
    const cls = pct >= 75 ? "good" : "weak";
    return `<span class="skill-dot ${cls}">${label} ${pct}%</span>`;
  }

  function srsTagHtml(progress) {
    if (progress.status === "review") return `<span class="srs-tag">待加強</span>`;
    if (E.isDueForReview(progress)) return `<span class="srs-tag">今日到期</span>`;
    if (progress.status === "mastered") return `<span class="srs-tag mastered">已熟悉 · Lv.${progress.box}</span>`;
    if (progress.lastPracticed && progress.nextReviewAt) {
      const days = Math.max(1, Math.ceil((Date.parse(progress.nextReviewAt) - Date.now()) / 86400000));
      return `<span class="srs-tag">${days} 天後複習</span>`;
    }
    return "";
  }

  function renderWordRow(word) {
    const progress = wordProgress(word.id);
    const pos = word.partOfSpeech.replaceAll("_", " ");
    const detail = structuredDetail(word);
    const example = trustedExample(word);
    const relatedCount = word.conceptId ? conceptCounts.get(word.conceptId) || 0 : 0;
    return `<article class="word-row">
      <div class="word-english"><strong>${escapeHtml(word.english)}</strong><span>${escapeHtml(pos)} · ${escapeHtml(contentKindLabels[word.contentKind] || word.type.replaceAll("_", " "))}</span></div>
      <div class="word-chinese"><strong>${escapeHtml(word.chinese)}</strong>${detail ? `<span class="structure-detail">${escapeHtml(detail)}</span>` : ""}</div>
      <div class="word-meta">${escapeHtml(word.bookTitle)} · ${escapeHtml(semesterLabel(word.semester))} · ${escapeHtml(word.unit)} · ${escapeHtml(classLabel(word.className))} · ${escapeHtml(word.page)}${relatedCount > 1 ? ` · 同概念 ${relatedCount} 筆` : ""}
        <div class="word-skill-dots">
          ${skillDotHtml("聽", progress.skills.listening)}
          ${skillDotHtml("拼", progress.skills.spelling)}
          ${skillDotHtml("義", progress.skills.meaning)}
          ${srsTagHtml(progress)}
        </div>
        ${example ? `<span class="example-line${example.draft ? " draft" : ""}">${escapeHtml(example.english)}｜${escapeHtml(example.chinese)}</span>` : ""}
        ${word.needsReview ? `<span class="review-note">此筆等待教材內容確認，暫不納入測驗</span>` : ""}
      </div>
      <div class="word-actions">
        ${speechSupported && word.audioText ? `<button class="icon-button" data-word-action="speak" data-word-id="${escapeHtml(word.id)}" type="button" aria-label="播放 ${escapeHtml(word.audioText)} 的發音">▶</button>` : ""}
        <button class="icon-button${progress.status === "review" ? " is-review" : ""}" data-word-action="review" data-word-id="${escapeHtml(word.id)}" type="button" aria-label="標記待加強">↺</button>
        <button class="icon-button${progress.status === "mastered" ? " is-mastered" : ""}" data-word-action="mastered" data-word-id="${escapeHtml(word.id)}" type="button" aria-label="標記已熟悉">✓</button>
      </div>
    </article>`;
  }

  /* Flashcards */
  function saveFlashSession() {
    if (!state.selectedBooks.size || !state.flashDeck.length) return;
    const context = flashcardContextSnapshot();
    const key = flashcardContextKey(context);
    state.progress.flashcardSessions ||= {};
    state.progress.flashcardSessions[key] = {
      deckIds: state.flashDeck.map((word) => word.id),
      index: state.flashIndex,
      flipped: state.flashFlipped,
      front: state.flashFront,
      order: state.flashOrder,
      updatedAt: new Date().toISOString(),
    };
    state.progress.flashcardLastContext = context;
    saveProgress();
  }

  function resetFlashDeck(source = filteredWords(), { forceNew = false } = {}) {
    const contextKey = flashcardContextKey();
    const saved = state.progress.flashcardSessions?.[contextKey];
    const sourceIds = new Set(source.map((word) => word.id));
    const savedIds = saved ? saved.deckIds || [] : [];
    const canRestore = !forceNew && savedIds.length === source.length
      && savedIds.every((id) => sourceIds.has(id) && wordsById.has(id));
    if (canRestore) state.flashOrder = ["random", "weak"].includes(saved.order) ? saved.order : "ordered";

    let freshDeck;
    if (state.flashOrder === "random") freshDeck = shuffle(source);
    else if (state.flashOrder === "weak") freshDeck = E.selectSmartWords(source, (w) => wordProgress(w), "all");
    else freshDeck = [...source];

    state.flashDeck = canRestore ? savedIds.map((id) => wordsById.get(id)) : freshDeck;
    state.flashIndex = canRestore ? Math.min(Math.max(Number(saved.index) || 0, 0), Math.max(state.flashDeck.length - 1, 0)) : 0;
    state.flashFlipped = canRestore ? Boolean(saved.flipped) : false;
    state.flashFront = canRestore && ["english", "chinese", "audio"].includes(saved.front) ? saved.front : state.flashFront;
    state.lastFlashSpeechKey = null;
    state.flashcardRestored = canRestore;
    renderFlashcard();
    if (state.screen === "study") renderFlashcardSetup();
  }

  function currentFlashWord() { return state.flashDeck[state.flashIndex]; }

  function renderFlashcard() {
    const word = currentFlashWord();
    $("flashcardEmpty").hidden = Boolean(word);
    $("flashcardStage").hidden = !word;
    if (!word) return;

    const frontMode = state.flashFront;
    const showingFront = !state.flashFlipped;
    $("flashcard").classList.toggle("is-flipped", state.flashFlipped);

    if (frontMode === "audio") {
      $("flashcardWave").hidden = !showingFront;
      $("flashcardKicker").textContent = showingFront ? "🎧 LISTEN" : "答案揭曉";
      $("flashcardMain").textContent = showingFront ? "聽一聽，這是哪個單字？" : word.english;
      $("flashcardSub").textContent = showingFront ? "點卡片翻面看答案 · 按 R 重播發音" : `${word.chinese}（${word.partOfSpeech.replaceAll("_", " ")}）`;
    } else {
      $("flashcardWave").hidden = true;
      const frontEnglish = frontMode === "english";
      $("flashcardKicker").textContent = showingFront ? (frontEnglish ? "ENGLISH" : "中文") : (frontEnglish ? "中文" : "ENGLISH");
      $("flashcardMain").textContent = showingFront ? (frontEnglish ? word.english : word.chinese) : (frontEnglish ? word.chinese : word.english);
      $("flashcardSub").textContent = showingFront ? "點一下翻面" : word.partOfSpeech.replaceAll("_", " ");
    }

    const detail = structuredDetail(word);
    const example = trustedExample(word);
    $("flashcardDetail").textContent = showingFront ? "" : detail;
    $("flashcardExample").textContent = showingFront || !example ? "" : `${example.english}｜${example.chinese}`;
    $("flashcardSource").textContent = `${word.bookTitle} · ${semesterLabel(word.semester)} · ${word.unit} · ${classLabel(word.className)} · ${word.page}`;
    $("flashcardMore").hidden = showingFront;
    if (showingFront) $("flashcardMore").open = false;

    $("focusSessionProgress").textContent = `${state.flashIndex + 1} / ${state.flashDeck.length}`;
    const mastered = state.flashDeck.filter((item) => wordProgress(item.id).status === "mastered").length;
    $("flashcardMasteryLabel").textContent = `${mastered} 個已熟悉`;
    $("flashcardProgressBar").style.width = `${((state.flashIndex + 1) / state.flashDeck.length) * 100}%`;
    $("flashcardSpeakButton").hidden = !speechSupported || !word.audioText;
    $("previousCardButton").disabled = state.flashDeck.length < 2;
    $("nextCardButton").disabled = state.flashDeck.length < 2;
    maybeAutoSpeakFlashcard(word);
  }

  function renderFlashcardSetup() {
    const words = filteredWords();
    const hasWords = words.length > 0;
    $("flashcardEmpty").hidden = hasWords;
    $("flashcardSetup").hidden = !hasWords;
    $("flashcardSetupCount").textContent = `${words.length} 個單字`;
    $("flashcardSetupScope").textContent = focusScopeDescription();
    $("flashcardFront").value = state.flashFront;
    document.querySelectorAll("#flashcardOrderOptions [data-order]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.order === state.flashOrder);
    });
    $("flashcardResumeLabel").textContent = state.flashcardRestored
      ? `上次看到第 ${state.flashIndex + 1} 張，可直接繼續。`
      : "";
    $("startFlashcardsButton").textContent = state.flashcardRestored ? "繼續上次" : "開始閃卡";
    $("restartFlashcardsButton").hidden = !state.flashcardRestored;
  }

  function startFlashcardSession(resume = state.flashcardRestored) {
    const source = state.flashFront === "audio"
      ? filteredWords().filter((w) => Boolean(w.audioText))
      : filteredWords();
    if (!source.length) return showToast("目前範圍沒有可練習的單字");
    if (!resume || state.flashFront === "audio") {
      resetFlashDeck(source, { forceNew: true });
      saveFlashSession();
    }
    enterFocusSession("flashcard");
  }

  function startQuickFrontierAudioFlashcards() {
    const pool = frontierWords().filter((w) => !w.needsReview && Boolean(w.audioText));
    if (!pool.length) return showToast("目前進度範圍沒有可發音的單字");
    state.flashFront = "audio";
    state.flashOrder = "weak";
    state.flashDeck = E.selectSmartWords(pool, (w) => wordProgress(w), 20);
    state.flashIndex = 0;
    state.flashFlipped = false;
    state.lastFlashSpeechKey = null;
    enterFocusSession("flashcard");
  }

  function maybeAutoSpeakFlashcard(word) {
    if (!speechSupported || state.focusSession !== "flashcard" || !word.audioText) return;
    const shouldSpeak = ((state.flashFront === "english" || state.flashFront === "audio") && !state.flashFlipped)
      || (state.flashFront === "chinese" && state.flashFlipped);
    if (!shouldSpeak) return;
    const speechKey = `${word.id}:${state.flashFront}:${state.flashFlipped ? "back" : "front"}`;
    if (state.lastFlashSpeechKey === speechKey) return;
    state.lastFlashSpeechKey = speechKey;
    setTimeout(() => {
      const current = currentFlashWord();
      if (current?.id === word.id && state.focusSession === "flashcard") speak(word.audioText);
    }, 120);
  }

  function moveFlashcard(direction) {
    if (!state.flashDeck.length) return;
    state.flashIndex = (state.flashIndex + direction + state.flashDeck.length) % state.flashDeck.length;
    state.flashFlipped = false;
    state.flashcardRestored = false;
    saveFlashSession();
    renderFlashcard();
  }

  /* Quiz Engine */
  const hasMode = (word, mode) => word.quizModes?.includes(mode);
  const baseQuizEligible = (word) => !word.needsReview;
  const quizTypes = {
    enZh: {
      label: "英 → 中", skill: "meaning", description: "看英文選中文，自動播放發音", input: false, autoSpeak: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "en_zh_choice"),
      prompt: (word) => word.english, answer: (word) => word.chinese, accepted: (word) => [word.chinese], optionValue: (word) => word.chinese,
    },
    zhEn: {
      label: "中 → 英", skill: "meaning", description: "看中文選英文", input: false,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "zh_en_choice"),
      prompt: (word) => word.chinese, answer: (word) => word.english, accepted: (word) => word.acceptedAnswers, optionValue: (word) => word.english,
    },
    spelling: {
      label: "拼字", skill: "spelling", description: "看中文寫英文，首錯給提示、再錯進訂正挑戰", input: true, autoSpeak: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "spelling"),
      prompt: (word) => word.chinese, answer: (word) => word.english, accepted: (word) => word.acceptedAnswers,
    },
    listenChoice: {
      label: "聽音選英", skill: "listening", description: "聽發音選出正確的英文", input: false, speech: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "listening") && Boolean(word.audioText),
      prompt: () => "🎧 聽一聽，選出正確的英文", answer: (word) => word.audioText, accepted: (word) => [word.audioText], optionValue: (word) => word.audioText,
    },
    listenZh: {
      label: "聽英選中", skill: "listening", description: "聽英文發音，直接選出中文意思", input: false, speech: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "listening") && Boolean(word.audioText) && Boolean(word.chinese),
      prompt: () => "🎧 聽一聽，這個字是什麼意思？", answer: (word) => word.chinese, accepted: (word) => [word.chinese], optionValue: (word) => word.chinese,
    },
    dictation: {
      label: "英文聽寫", skill: "listening", description: "聽發音拼英文（可點看中文提示）", input: true, speech: true, dictation: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "listening") && hasMode(word, "spelling") && Boolean(word.audioText),
      prompt: () => "🎧 聽一聽，把英文拼寫出來", answer: (word) => word.audioText, accepted: (word) => word.acceptedAnswers,
    },
    contraction: {
      label: "縮寫", skill: "meaning", description: "完整形式與縮寫互換", input: false,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "contraction_choice") && word.fullForm && word.shortForm,
      prompt: (word) => `「${word.fullForm}」的縮寫是？`, answer: (word) => word.shortForm, accepted: (word) => [word.shortForm], optionValue: (word) => word.shortForm,
    },
    verbForms: {
      label: "動詞三態", skill: "spelling", description: "寫出過去式與過去分詞", input: true, structured: true,
      eligible: (word) => baseQuizEligible(word) && (hasMode(word, "verb_form_input") || hasMode(word, "verb_forms")) && word.baseForm && word.pastTense && word.pastParticiple,
      prompt: (word) => `${word.baseForm}（${word.chinese}）的過去式、過去分詞是？`,
      answer: (word) => `${word.pastTense} → ${word.pastParticiple}`,
      accepted: (word) => [`${word.pastTense} → ${word.pastParticiple}`, `${word.pastTense} ${word.pastParticiple}`],
    },
    relation: {
      label: "詞語關係", skill: "meaning", description: "辨認同義詞或反義詞", input: false,
      eligible: (word) => baseQuizEligible(word) && (hasMode(word, "equivalent_choice") || hasMode(word, "relation")) && word.relatedTerms?.length >= 2,
      prompt: (word) => `和「${word.relatedTerms[0]}」意思${word.relationType === "antonym" ? "相反" : "相近"}的是？`,
      answer: (word) => word.relatedTerms[1], accepted: (word) => [word.relatedTerms[1]], optionValue: (word) => word.relatedTerms[1],
    },
    spellingChange: {
      label: "拼字變化", skill: "spelling", description: "練習單數與複數變化", input: false,
      eligible: (word) => baseQuizEligible(word) && (hasMode(word, "form_change_choice") || hasMode(word, "spelling_change")) && word.singularForm && word.pluralForm,
      prompt: (word) => `「${word.singularForm}」的複數是？`, answer: (word) => word.pluralForm, accepted: (word) => [word.pluralForm], optionValue: (word) => word.pluralForm,
    },
    grammarMeaning: {
      label: "文法句型", skill: "meaning", description: "辨認句型的意思", input: false,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "grammar_choice") && Boolean(word.chinese),
      prompt: (word) => word.english, answer: (word) => word.chinese, accepted: (word) => [word.chinese], optionValue: (word) => word.chinese,
    },
    cloze: {
      label: "句型填空", skill: "meaning", description: "依提示完成句型", input: true,
      eligible: (word) => baseQuizEligible(word) && hasMode(word, "grammar_cloze") && word.clozePrompt && word.clozeAnswer,
      prompt: (word) => word.clozePrompt, answer: (word) => word.clozeAnswer, accepted: (word) => [word.clozeAnswer],
    },
  };

  function normalizeAnswer(value, structured = false) {
    let normalized = String(value || "").trim().toLocaleLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
    if (structured) normalized = normalized.replace(/\s*(?:→|,|\/|\|)\s*/g, "|");
    return normalized;
  }

  function spellingHint(answer) {
    return String(answer || "").split(/(\s+)/).map((token) => {
      if (/^\s+$/.test(token)) return token;
      const letters = [...token].filter((c) => /[A-Za-z]/.test(c));
      let revealed = 0;
      return [...token].map((c) => {
        if (!/[A-Za-z]/.test(c)) return c;
        const show = revealed === 0 || (letters.length >= 5 && revealed === 1);
        revealed += 1;
        return show ? c : "＿";
      }).join("");
    }).join("");
  }

  function focusFilterTypes(typeId, focusMode) {
    if (focusMode === "listening") return ["listenChoice", "listenZh", "dictation"].includes(typeId);
    if (focusMode === "spelling") return ["spelling", "dictation", "verbForms", "spellingChange"].includes(typeId);
    if (focusMode === "meaning") return ["enZh", "zhEn", "contraction", "relation", "grammarMeaning", "cloze"].includes(typeId);
    return true;
  }

  function enabledQuizTypeIds(words, includeSpeech = speechSupported && state.quizSpeechEnabled, focusMode = state.quizFocus) {
    return Object.entries(quizTypes)
      .filter(([typeId, def]) => focusFilterTypes(typeId, focusMode)
        && (!def.speech || includeSpeech)
        && words.some((word) => def.eligible(word)))
      .map(([typeId]) => typeId);
  }

  function updateQuizSetup() {
    const rawWords = filteredWords();
    const words = state.quizFocus === "due"
      ? rawWords.filter((w) => E.isDueForReview(wordProgress(w)) || wordProgress(w).status === "review")
      : rawWords;
    const speechAvailable = speechSupported && words.some((w) => w.audioText && hasMode(w, "listening") && !w.needsReview);
    const includeSpeech = speechAvailable && (state.quizSpeechEnabled || state.quizFocus === "listening");
    const enabledTypes = enabledQuizTypeIds(words, includeSpeech, state.quizFocus);
    const eligibleCount = words.filter((word) => enabledTypes.some((type) => quizTypes[type].eligible(word))).length;

    $("quizSetupCount").textContent = `${eligibleCount} 筆可測驗`;
    $("quizSetupScope").textContent = state.quizFocus === "due"
      ? `${focusScopeDescription()}（僅限到期與錯題）`
      : focusScopeDescription();
    $("startQuizButton").disabled = eligibleCount === 0;
    $("startQuizButton").textContent = eligibleCount ? `⚔️ 開始闖關（${eligibleCount} 筆可用）` : "目前範圍沒有可用題目";
    $("speechWarning").hidden = speechAvailable;
    $("speechWarning").textContent = speechSupported ? "目前範圍沒有可用發音內容，將使用文字題。" : "此瀏覽器不支援語音，將自動改用文字題。";
    $("quizSpeechToggle").checked = includeSpeech;
    $("quizSpeechToggle").disabled = !speechAvailable || state.quizFocus === "listening";
    $("quizSpeechSetting").classList.toggle("is-disabled", !speechAvailable);
    $("quizTypeList").innerHTML = enabledTypes.map((type) => {
      const def = quizTypes[type];
      const count = words.filter((word) => def.eligible(word)).length;
      return `<li><span>${escapeHtml(def.label)}</span>${escapeHtml(def.description)} · ${count} 筆</li>`;
    }).join("") || `<li><span>尚無題型</span>請調整焦點或教材範圍</li>`;
  }

  function createQuiz(sourceWords = filteredWords(), options = {}) {
    const focusMode = options.focusMode || state.quizFocus;
    const size = options.size || state.quizSize;
    const includeSpeech = speechSupported && (focusMode === "listening" || state.quizSpeechEnabled);
    let poolWords = sourceWords;
    if (focusMode === "due") {
      poolWords = sourceWords.filter((w) => E.isDueForReview(wordProgress(w)) || wordProgress(w).status === "review");
      if (!poolWords.length) return showToast("太棒了！目前範圍沒有到期或待加強的單字");
    }

    const types = enabledQuizTypeIds(poolWords, includeSpeech, focusMode);
    const eligibleWords = poolWords.filter((word) => types.some((type) => quizTypes[type].eligible(word)));
    const chosenWords = E.selectSmartWords(eligibleWords, (w) => wordProgress(w), size);
    const typeUsage = Object.fromEntries(types.map((type) => [type, 0]));

    const distractorSource = sourceWords.length >= 8 ? sourceWords : allWords;
    const questionPool = chosenWords.map((word) => {
      const available = types.filter((type) => quizTypes[type].eligible(word));
      const type = E.pickBestQuizType(available, wordProgress(word), typeUsage);
      typeUsage[type] += 1;
      const definition = quizTypes[type];
      const answer = definition.answer(word);
      const question = {
        word, type, answer, accepted: definition.accepted(word).filter(Boolean),
        answered: false, completed: false, correct: false, userAnswer: "", autoSpoken: false,
        attempts: 0, hintShown: false, usedHint: false, chineseHintVisible: false,
        needsCorrection: false, correctionDone: false,
      };
      if (!definition.input) {
        const distractors = shuffle(distractorSource
          .filter((item) => item.id !== word.id && definition.eligible(item))
          .map((item) => definition.optionValue(item))
          .filter((value, index, values) => value && normalizeAnswer(value) !== normalizeAnswer(answer) && values.indexOf(value) === index))
          .slice(0, 3);
        question.options = shuffle([answer, ...distractors]);
      }
      return question;
    });

    if (!questionPool.length) return showToast("目前範圍沒有符合條件的測驗題目", 2600);
    state.quiz = {
      questions: questionPool,
      index: 0,
      sourceWords: [...sourceWords],
      combo: 0,
      maxCombo: 0,
      earnedXp: 0,
      sessionTitle: options.sessionTitle || "⚔️ 闖關測驗",
      customScopeLabel: options.customScopeLabel || "",
      fromHome: Boolean(options.fromHome),
      focusMode,
      size,
    };
    if (state.screen === "study") {
      $("quizSetup").hidden = true;
      $("quizResult").hidden = true;
    }
    enterFocusSession("quiz");
  }

  function renderDiffHtml(userInput, expectedAnswer) {
    const diff = E.computeSpellingDiff(userInput, expectedAnswer);
    const renderTokens = (tokens) => tokens.map((t) => `<span class="diff-char ${t.kind}">${escapeHtml(t.char === " " ? "␣" : t.char)}</span>`).join("");
    return `<div class="diff-box">
      <div class="diff-row"><span class="diff-label">你的拼字</span><span class="diff-tokens">${renderTokens(diff.userTokens)}</span></div>
      <div class="diff-row"><span class="diff-label">正確拼字</span><span class="diff-tokens">${renderTokens(diff.expectedTokens)}</span></div>
    </div>`;
  }

  function renderFeedbackExtra(word) {
    const detail = structuredDetail(word);
    const example = trustedExample(word);
    if (!detail && !example) return "";
    return `<div class="feedback-extra">
      ${detail ? `<div><strong>形態變化：</strong>${escapeHtml(detail)}</div>` : ""}
      ${example ? `<div><strong>例句：</strong>${escapeHtml(example.english)}<br>${escapeHtml(example.chinese)}</div>` : ""}
      ${example && speechSupported ? `<button class="example-speak-btn" id="speakExampleButton" type="button">🔊 念例句</button>` : ""}
    </div>`;
  }

  function renderQuizQuestion() {
    const quiz = state.quiz;
    const question = quiz?.questions[quiz.index];
    if (!question) return finishQuiz();
    const definition = quizTypes[question.type];

    $("focusSessionProgress").textContent = `${quiz.index + 1} / ${quiz.questions.length}`;
    $("quizProgressBar").style.width = `${((quiz.index + (question.answered ? 1 : 0)) / quiz.questions.length) * 100}%`;
    $("questionType").textContent = definition.label;
    $("questionSource").textContent = `${question.word.bookTitle} · ${question.word.partOfSpeech.replaceAll("_", " ")} · ${question.word.unit} · ${classLabel(question.word.className)}`;
    $("questionSource").hidden = !question.answered;
    $("questionPrompt").textContent = definition.prompt(question.word);

    const comboBadge = $("comboBadge");
    if (quiz.combo >= 2) {
      comboBadge.hidden = false;
      comboBadge.textContent = quiz.combo >= 5 ? `⚡ ${quiz.combo} 連擊！` : `🔥 ${quiz.combo} 連擊`;
    } else {
      comboBadge.hidden = true;
    }

    const canSpeak = speechSupported && Boolean(question.word.audioText);
    $("questionSpeechButton").hidden = !canSpeak || (!definition.speech && !definition.autoSpeak && !question.answered);
    $("questionSpeechButton").textContent = question.answered ? "🔊 重播發音 (R)" : "🔊 播放題目發音";

    const showDictHintBtn = Boolean(definition.dictation) && !question.answered && Boolean(question.word.chinese);
    $("dictationHintButton").hidden = !showDictHintBtn;
    $("dictationHintButton").textContent = question.chineseHintVisible ? "🙈 隱藏中文提示" : "💡 看中文提示";
    $("dictationChineseHint").hidden = !(definition.dictation && question.chineseHintVisible && !question.answered);
    $("dictationChineseHint").textContent = `中文意思：${question.word.chinese}（${question.word.partOfSpeech.replaceAll("_", " ")}）`;

    $("answerFeedback").className = "answer-feedback";
    $("answerFeedback").innerHTML = "";
    $("correctionBox").hidden = true;
    $("correctionHint").textContent = "";

    const canAdvance = question.answered && (!question.needsCorrection || question.correctionDone);
    $("nextQuestionButton").hidden = !canAdvance;
    $("nextQuestionButton").textContent = quiz.index === quiz.questions.length - 1 ? "🏆 查看冒險結算" : "下一題 (Enter) →";

    if (!definition.input) {
      $("answerArea").innerHTML = `<div class="answer-options">${question.options.map((option, idx) => {
        const isCorrect = normalizeAnswer(option) === normalizeAnswer(question.answer);
        const isChosen = normalizeAnswer(option) === normalizeAnswer(question.userAnswer);
        const className = question.answered ? (isCorrect ? " correct" : isChosen ? " incorrect" : "") : "";
        return `<button class="answer-option${className}" type="button" data-answer="${escapeHtml(option)}" data-opt-index="${idx}" ${question.answered ? "disabled" : ""}><span class="option-key">${idx + 1}</span><span>${escapeHtml(option)}</span></button>`;
      }).join("")}</div>`;
    } else {
      $("answerArea").innerHTML = `<form class="text-answer" id="textAnswerForm">
        <label class="sr-only" for="textAnswerInput">輸入英文答案</label>
        <input id="textAnswerInput" type="text" autocomplete="off" spellcheck="false" placeholder="輸入英文答案…" value="${escapeHtml(question.userAnswer)}" ${question.answered ? "disabled" : ""} />
        <button class="primary-button" type="submit" ${question.answered ? "disabled" : ""}>送出答案</button>
      </form>`;
      if (!question.answered) setTimeout(() => $("textAnswerInput")?.focus(), 0);
    }

    if (question.hintShown && !question.answered) {
      $("answerFeedback").classList.add("incorrect");
      $("answerFeedback").innerHTML = `<strong>差一點點！再試一次</strong><span>部分提示：</span><code class="answer-hint">${escapeHtml(spellingHint(question.answer))}</code><span>再聽一次發音，想想完整拼字。</span>`;
    }

    if (question.answered) {
      const feedback = $("answerFeedback");
      feedback.classList.add(question.correct ? "correct" : "incorrect");
      const extraHtml = renderFeedbackExtra(question.word);
      if (question.correct) {
        feedback.innerHTML = `<strong>✨ 答對了！</strong>${question.usedHint ? "<span>使用提示後答對，已加深記憶！</span>" : ""}<div>${escapeHtml(question.word.english)}｜${escapeHtml(question.word.chinese)}</div>${extraHtml}`;
      } else {
        const diffHtml = (question.type === "spelling" || question.type === "dictation")
          ? renderDiffHtml(question.userAnswer, question.answer)
          : "";
        feedback.innerHTML = `<strong>💪 記起來就變強了！</strong><div>正確答案：<b>${escapeHtml(question.answer)}</b>（${escapeHtml(question.word.chinese)}）</div>${diffHtml}${extraHtml}`;
      }

      $("speakExampleButton")?.addEventListener("click", () => speak(question.word.exampleSentence));

      if (question.needsCorrection && !question.correctionDone) {
        $("correctionBox").hidden = false;
        $("correctionInput").value = "";
        setTimeout(() => $("correctionInput")?.focus(), 0);
      } else {
        setTimeout(() => $("nextQuestionButton")?.focus(), 0);
      }
    }

    if ((definition.speech || definition.autoSpeak) && !question.autoSpoken && !question.answered && canSpeak) {
      question.autoSpoken = true;
      setTimeout(() => {
        const current = state.quiz?.questions[state.quiz.index];
        if (current === question) speak(question.word.audioText);
      }, 150);
    }
  }

  function submitQuizAnswer(answer) {
    const quiz = state.quiz;
    const question = quiz?.questions[quiz.index];
    if (!question || question.answered) return;
    const definition = quizTypes[question.type];
    question.userAnswer = answer;
    question.attempts += 1;
    question.correct = question.accepted.some(
      (expected) => normalizeAnswer(answer, definition.structured) === normalizeAnswer(expected, definition.structured),
    );

    if ((question.type === "spelling" || question.type === "dictation") && !question.correct && question.attempts === 1) {
      question.hintShown = true;
      question.usedHint = true;
      question.userAnswer = "";
      question.answered = false;
      playSfx("wrong");
      renderQuizQuestion();
      if (speechSupported && question.word.audioText) setTimeout(() => speak(question.word.audioText), 180);
      return;
    }

    question.answered = true;
    question.completed = true;
    recordAttempt(question.word.id, { correct: question.correct, usedHint: question.usedHint, quizType: question.type });

    if (question.correct) {
      quiz.combo += 1;
      quiz.maxCombo = Math.max(quiz.maxCombo, quiz.combo);
      const baseXp = question.usedHint ? E.XP_REWARDS.quizHinted : E.XP_REWARDS.quizCorrect;
      const comboBonus = quiz.combo >= 3 ? E.XP_REWARDS.comboStep : 0;
      const xp = baseXp + comboBonus;
      quiz.earnedXp += xp;
      playSfx(quiz.combo >= 3 ? "combo" : "correct");
      addActivity({ xpGain: xp, questionDone: 1 });
    } else {
      quiz.combo = 0;
      playSfx("wrong");
      addActivity({ xpGain: 0, questionDone: 1 });
      if (question.type === "spelling" || question.type === "dictation") {
        question.needsCorrection = true;
        question.correctionDone = false;
      }
    }
    renderQuizQuestion();
  }

  function submitCorrection(value) {
    const quiz = state.quiz;
    const question = quiz?.questions[quiz.index];
    if (!question || !question.needsCorrection || question.correctionDone) return;
    const ok = question.accepted.some((expected) => normalizeAnswer(value) === normalizeAnswer(expected));
    if (!ok) {
      $("correctionHint").textContent = `還差一點！請對照上方正確拼字「${question.answer}」再打一次。`;
      playSfx("wrong");
      $("correctionInput").select();
      return;
    }
    question.correctionDone = true;
    quiz.earnedXp += E.XP_REWARDS.correction;
    playSfx("correct");
    addActivity({ xpGain: E.XP_REWARDS.correction, questionDone: 0 });
    showToast("訂正完成！+3 XP");
    renderQuizQuestion();
  }

  function nextQuizQuestion() {
    if (!state.quiz) return;
    const q = state.quiz.questions[state.quiz.index];
    if (q && q.needsCorrection && !q.correctionDone) return;
    if (state.quiz.index >= state.quiz.questions.length - 1) finishQuiz();
    else { state.quiz.index += 1; renderQuizQuestion(); }
  }

  function finishQuiz() {
    if (!state.quiz) return;
    const quiz = state.quiz;
    const questions = quiz.questions;
    const correct = questions.filter((q) => q.correct).length;
    const wrong = questions.filter((q) => !q.correct);
    const hinted = questions.filter((q) => q.usedHint).length;
    const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;

    quiz.earnedXp += E.XP_REWARDS.sessionBonus;
    addActivity({ xpGain: E.XP_REWARDS.sessionBonus, sessionDone: true });

    const breakdown = Object.keys(quizTypes).map((type) => {
      const items = questions.filter((q) => q.type === type);
      if (!items.length) return "";
      return `<div><strong>${items.filter((i) => i.correct).length}/${items.length}</strong><span>${quizTypes[type].label}</span></div>`;
    }).join("");

    state.progress.lastQuiz = { date: new Date().toISOString(), correct, total: questions.length, percent };
    saveProgress();

    exitFocusSession({ skipConfirm: true, preserveQuiz: true });
    if (quiz.fromHome) {
      $("libraryScreen").hidden = true;
      $("studyScreen").hidden = false;
      state.screen = "study";
      switchMode("quiz");
    }
    $("quizSetup").hidden = true;
    $("quizPlay").hidden = true;
    $("quizResult").hidden = false;
    $("quizResult").innerHTML = `<div class="quiz-result-card" tabindex="-1">
      <p class="eyebrow">QUEST COMPLETE</p>
      <div class="score-ring" style="--score:${percent}%"><span>${percent}%</span></div>
      <h2>${percent >= 90 ? "🏆 太神啦！記憶超扎實！" : percent >= 70 ? "⭐ 很棒的冒險！再練幾個就滿分了" : "💪 完成就是進步！錯題再挑戰一次"}</h2>
      <p>答對 ${correct} / ${questions.length} 題${hinted ? `（其中 ${hinted} 題使用提示）` : ""}</p>
      <div class="result-xp-strip">
        <span class="result-xp-pill">✨ 本回獲得 +${quiz.earnedXp} XP</span>
        ${quiz.maxCombo >= 2 ? `<span class="result-xp-pill">🔥 最高 ${quiz.maxCombo} 連擊</span>` : ""}
      </div>
      <div class="result-breakdown">${breakdown}</div>
      ${wrong.length ? `<h3>📌 這次的錯題（已自動排入待加強）</h3><div class="wrong-list">${wrong.map((q) => `<div class="wrong-item"><strong>${escapeHtml(q.word.english)}</strong><span>${escapeHtml(q.word.chinese)} · ${escapeHtml(q.word.bookTitle)}</span></div>`).join("")}</div>` : ""}
      <div class="result-actions">
        ${wrong.length ? `<button class="secondary-button" id="retryWrongButton" type="button">🔥 重練這 ${wrong.length} 題錯題</button>` : ""}
        <button class="primary-button" id="restartQuizButton" type="button">⚔️ 再闖一關</button>
        <button class="text-button" id="returnHomeButton" type="button">🏠 回探險首頁</button>
      </div>
    </div>`;

    $("retryWrongButton")?.addEventListener("click", () => {
      const wrongWords = [...new Map(wrong.map((item) => [item.word.id, item.word])).values()];
      createQuiz(wrongWords, {
        focusMode: quiz.focusMode === "due" ? "smart" : quiz.focusMode,
        size: "all",
        sessionTitle: "🔥 錯題復仇戰",
        customScopeLabel: "本次錯題重練",
        fromHome: quiz.fromHome,
      });
    });
    $("restartQuizButton").addEventListener("click", () => {
      if (quiz.fromHome) launchDailyQuest(quiz.focusMode);
      else resetQuiz();
    });
    $("returnHomeButton").addEventListener("click", () => {
      resetQuiz();
      openLibrary();
    });
    setTimeout(() => $("quizResult").querySelector(".quiz-result-card")?.focus(), 0);
    if (percent >= 80) launchConfetti();
    flushCelebration();
  }

  function resetQuiz() {
    state.quiz = null;
    $("quizPlay").hidden = true;
    $("quizResult").hidden = true;
    $("quizSetup").hidden = false;
    if (state.screen === "study") updateQuizSetup();
  }

  function launchDailyQuest(focusMode = "smart") {
    const pool = frontierWords().filter((w) => !w.needsReview);
    if (!pool.length) return showToast("目前進度範圍沒有可測驗的單字");
    const titles = {
      smart: "🚀 今日綜合探險",
      listening: "🎧 聽力特訓",
      spelling: "⌨️ 拼字特訓",
      meaning: "💡 語意特訓",
    };
    const f = state.progress.frontier;
    const b = orderedBooks.find((item) => item.id === f?.bookId);
    const label = b ? `${b.title} ${semesterLabel(f.semester)} ${classLabel(f.className)} 以前` : "目前進度以前";
    createQuiz(pool, {
      focusMode,
      size: focusMode === "smart" ? 15 : 10,
      sessionTitle: titles[focusMode] || "🚀 今日探險",
      customScopeLabel: label,
      fromHome: true,
    });
  }

  /* Backup Export / Import / Clear */
  function exportProgress() {
    const blob = new Blob([JSON.stringify(state.progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wordquest-backup-${E.localDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    $("backupMenu").open = false;
    showToast("已匯出學習紀錄備份檔");
  }

  function importProgressFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object" || !parsed.words) {
          return showToast("這不是有效的 WordQuest 備份檔", 2800);
        }
        state.progress = E.normalizeProgress(parsed);
        if (!state.progress.frontier) state.progress.frontier = defaultFrontier();
        saveProgress();
        $("backupMenu").open = false;
        renderLibrary();
        if (state.screen === "study") { resetFlashDeck(); updateStudySummary(); resetQuiz(); }
        showToast("學習紀錄已成功還原！", 2400);
      } catch (_) {
        showToast("檔案格式錯誤，無法匯入", 2800);
      }
    };
    reader.readAsText(file);
  }

  function clearProgress() {
    if (!confirm("要清除這台裝置上的等級、XP、熟悉度與測驗紀錄嗎？")) return;
    if (!confirm("再次確認：清除後無法復原（建議先匯出備份）。")) return;
    state.progress = E.normalizeProgress(null);
    state.progress.frontier = defaultFrontier();
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* no-op */ }
    $("backupMenu").open = false;
    renderLibrary();
    if (state.screen === "study") { resetFlashDeck(); updateStudySummary(); resetQuiz(); }
    showToast("學習紀錄已清除");
  }

  /* Event Bindings */
  const toggleStatsDrawer = () => {
    const drawer = $("statsDrawer");
    const open = drawer.hidden;
    drawer.hidden = !open;
    $("openStatsButton").setAttribute("aria-expanded", String(open));
    $("statsDetailToggle").textContent = open ? "收起 ▴" : "能力報告 ▾";
  };
  $("openStatsButton").addEventListener("click", toggleStatsDrawer);
  $("statsDetailToggle").addEventListener("click", toggleStatsDrawer);

  $("toggleFrontierButton").addEventListener("click", () => {
    const drawer = $("frontierDrawer");
    const open = drawer.hidden;
    drawer.hidden = !open;
    $("toggleFrontierButton").setAttribute("aria-expanded", String(open));
    $("toggleFrontierButton").textContent = open ? "完成 ▴" : "調整進度 ▾";
  });

  $("frontierBook").addEventListener("change", (e) => {
    const book = orderedBooks.find((b) => b.id === e.target.value);
    if (!book) return;
    const sems = bookSemesters(book);
    const sem = sems[sems.length - 1];
    const classes = bookClassesForSemester(book, sem);
    state.progress.frontier = {
      ...state.progress.frontier,
      bookId: book.id,
      semester: sem,
      className: classes[classes.length - 1],
    };
    saveProgress();
    renderLibrary();
  });
  $("frontierSemester").addEventListener("change", (e) => {
    const book = orderedBooks.find((b) => b.id === state.progress.frontier.bookId);
    if (!book) return;
    const sem = e.target.value;
    const classes = bookClassesForSemester(book, sem);
    state.progress.frontier = {
      ...state.progress.frontier,
      semester: sem,
      className: classes[classes.length - 1],
    };
    saveProgress();
    renderLibrary();
  });
  $("frontierClass").addEventListener("change", (e) => {
    state.progress.frontier = { ...state.progress.frontier, className: e.target.value };
    saveProgress();
    renderLibrary();
  });
  $("frontierIncludeEarlier").addEventListener("change", (e) => {
    state.progress.frontier = { ...state.progress.frontier, includeEarlierBooks: e.target.checked };
    saveProgress();
    renderLibrary();
  });

  $("startDailyQuestButton").addEventListener("click", () => launchDailyQuest("smart"));
  document.querySelectorAll("[data-quick-focus]").forEach((btn) => {
    btn.addEventListener("click", () => launchDailyQuest(btn.dataset.quickFocus));
  });
  $("quickFrontierFlashButton").addEventListener("click", startQuickFrontierAudioFlashcards);

  $("bookGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-book-id]");
    if (card) toggleBook(card.dataset.bookId);
  });
  $("startStudyButton").addEventListener("click", openStudy);
  $("selectAllButton").addEventListener("click", () => {
    state.selectedBooks = state.selectedBooks.size === orderedBooks.length
      ? new Set()
      : new Set(orderedBooks.map((book) => book.id));
    renderLibrary();
  });
  $("backButton").addEventListener("click", openLibrary);
  $("brandButton").addEventListener("click", openLibrary);

  $("headerSfxButton").addEventListener("click", () => {
    state.progress.settings.sfxEnabled = !state.progress.settings.sfxEnabled;
    saveProgress();
    syncSfxUI();
    if (state.progress.settings.sfxEnabled) playSfx("correct");
  });
  $("focusSfxButton").addEventListener("click", () => $("headerSfxButton").click());

  document.querySelectorAll(".rate-switch").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rate]");
      if (!btn) return;
      state.progress.settings.speechRate = Number(btn.dataset.rate);
      saveProgress();
      syncSpeechRateUI();
      showToast(`語速已切換為 ${btn.dataset.rate}x`);
    });
  });
  $("focusRateButton").addEventListener("click", () => {
    const rates = [0.7, 0.9, 1.05];
    const idx = rates.indexOf(Number(state.progress.settings.speechRate));
    const next = rates[(idx + 1) % rates.length];
    state.progress.settings.speechRate = next;
    saveProgress();
    syncSpeechRateUI();
    showToast(`語速：${next}x`);
  });

  $("exportProgressButton").addEventListener("click", exportProgress);
  $("importProgressButton").addEventListener("click", () => $("importFileInput").click());
  $("importFileInput").addEventListener("change", (e) => {
    importProgressFile(e.target.files?.[0]);
    e.target.value = "";
  });
  $("clearProgressButton").addEventListener("click", clearProgress);
  $("closeCelebrationButton").addEventListener("click", () => {
    $("celebrationOverlay").hidden = true;
    flushCelebration();
  });

  document.querySelector(".mode-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-mode]");
    if (tab) switchMode(tab.dataset.mode);
  });

  $("filterGroups").addEventListener("click", (e) => {
    const chip = e.target.closest(".filter-chip");
    if (!chip) return;
    const group = chip.closest("[data-filter-group]");
    const selection = state.scopes[group.dataset.bookId]?.[group.dataset.filterGroup];
    if (!selection) return;
    const value = chip.dataset.value;
    if (value === "__all__") selection.clear();
    else if (selection.has(value)) selection.delete(value);
    else selection.add(value);
    state.visibleWords = 60;
    renderFilters();
    resetFlashDeck();
    resetQuiz();
    updateStudySummary();
  });

  $("searchInput").addEventListener("input", (e) => { state.search = e.target.value; state.visibleWords = 60; renderReview(); });
  $("masteryFilters").addEventListener("click", (e) => {
    const button = e.target.closest("[data-status]");
    if (!button) return;
    state.masteryFilter = button.dataset.status;
    document.querySelectorAll("#masteryFilters button").forEach((item) => item.classList.toggle("is-active", item === button));
    state.visibleWords = 60;
    renderReview();
  });
  $("loadMoreButton").addEventListener("click", () => { state.visibleWords += 60; renderReview(); });
  $("wordList").addEventListener("click", (e) => {
    const button = e.target.closest("[data-word-action]");
    if (!button) return;
    const word = wordsById.get(button.dataset.wordId);
    if (!word) return;
    if (button.dataset.wordAction === "speak") speak(word.audioText);
    else {
      const status = button.dataset.wordAction;
      const nextStatus = wordProgress(word.id).status === status ? "new" : status;
      setWordStatus(word.id, nextStatus, false);
      renderReview();
      showToast(nextStatus === "new" ? "已移除標記" : nextStatus === "mastered" ? "已標記為熟悉" : "已加入待加強");
    }
  });

  $("flashcard").addEventListener("click", () => { state.flashFlipped = !state.flashFlipped; state.flashcardRestored = false; saveFlashSession(); renderFlashcard(); });
  $("flashcardFront").addEventListener("change", (e) => {
    state.flashFront = e.target.value;
    state.flashFlipped = false;
    state.flashcardRestored = false;
    state.lastFlashSpeechKey = null;
    renderFlashcardSetup();
  });
  $("flashcardOrderOptions").addEventListener("click", (e) => {
    const button = e.target.closest("[data-order]");
    if (!button) return;
    state.flashOrder = button.dataset.order;
    state.flashcardRestored = false;
    renderFlashcardSetup();
  });
  $("startFlashcardsButton").addEventListener("click", () => startFlashcardSession());
  $("restartFlashcardsButton").addEventListener("click", () => startFlashcardSession(false));
  $("previousCardButton").addEventListener("click", () => moveFlashcard(-1));
  $("nextCardButton").addEventListener("click", () => moveFlashcard(1));
  $("flashcardSpeakButton").addEventListener("click", () => { const w = currentFlashWord(); if (w) speak(w.audioText); });
  $("markReviewButton").addEventListener("click", () => { const w = currentFlashWord(); if (w) { setWordStatus(w.id, "review", true); moveFlashcard(1); } });
  $("markMasteredButton").addEventListener("click", () => { const w = currentFlashWord(); if (w) { setWordStatus(w.id, "mastered", true); playSfx("correct"); moveFlashcard(1); } });
  $("reviewAgainButton").addEventListener("click", () => {
    const base = state.screen === "study" ? filteredWords() : frontierWords();
    const reviewWords = base.filter((word) => wordProgress(word.id).status === "review" || E.isDueForReview(wordProgress(word.id)));
    if (!reviewWords.length) return showToast("目前沒有待加強單字");
    resetFlashDeck(reviewWords, { forceNew: true });
    saveFlashSession();
    $("focusMenu").open = false;
    showToast(`開始複習 ${reviewWords.length} 個待加強單字`);
  });

  $("quizFocusOptions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-focus]");
    if (!btn) return;
    state.quizFocus = btn.dataset.focus;
    document.querySelectorAll("#quizFocusOptions button").forEach((item) => item.classList.toggle("is-active", item === btn));
    updateQuizSetup();
  });
  $("quizSizeOptions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-size]");
    if (!btn) return;
    state.quizSize = btn.dataset.size;
    document.querySelectorAll("#quizSizeOptions button").forEach((item) => item.classList.toggle("is-active", item === btn));
  });
  $("quizSpeechToggle").addEventListener("change", (e) => {
    state.quizSpeechEnabled = speechSupported && e.target.checked;
    updateQuizSetup();
  });
  $("startQuizButton").addEventListener("click", () => createQuiz());
  $("answerArea").addEventListener("click", (e) => { const option = e.target.closest("[data-answer]"); if (option) submitQuizAnswer(option.dataset.answer); });
  $("answerArea").addEventListener("submit", (e) => { e.preventDefault(); const input = $("textAnswerInput"); if (input?.value.trim()) submitQuizAnswer(input.value); });
  $("correctionBox").addEventListener("submit", (e) => { e.preventDefault(); const input = $("correctionInput"); if (input?.value.trim()) submitCorrection(input.value); });
  $("questionSpeechButton").addEventListener("click", () => { const q = state.quiz?.questions[state.quiz.index]; if (q) speak(q.word.audioText); });
  $("dictationHintButton").addEventListener("click", () => {
    const q = state.quiz?.questions[state.quiz.index];
    if (!q) return;
    q.chineseHintVisible = !q.chineseHintVisible;
    renderQuizQuestion();
  });
  $("nextQuestionButton").addEventListener("click", nextQuizQuestion);

  $("exitFocusButton").addEventListener("click", () => exitFocusSession());
  $("restartFocusButton").addEventListener("click", () => {
    if (!confirm("要重新開始目前的學習工作階段嗎？")) return;
    $("focusMenu").open = false;
    if (state.focusSession === "flashcard") startFlashcardSession(false);
    else if (state.focusSession === "quiz") createQuiz(state.quiz?.sourceWords || filteredWords(), { focusMode: state.quiz.focusMode, size: state.quiz.size, sessionTitle: state.quiz.sessionTitle, customScopeLabel: state.quiz.customScopeLabel, fromHome: state.quiz.fromHome });
  });

  document.addEventListener("keydown", (event) => {
    if (state.focusSession === "inactive") return;
    const editable = ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName);
    if (event.key === "Escape") {
      event.preventDefault();
      exitFocusSession();
      return;
    }
    if (state.focusSession === "flashcard" && !editable) {
      if (event.key === "ArrowRight") { event.preventDefault(); moveFlashcard(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); moveFlashcard(-1); }
      if (event.key === " " && document.activeElement === $("flashcard")) { event.preventDefault(); $("flashcard").click(); }
      if (event.key === "1") { event.preventDefault(); $("markReviewButton").click(); }
      if (event.key === "2") { event.preventDefault(); $("markMasteredButton").click(); }
      if (event.key.toLocaleLowerCase() === "r") { event.preventDefault(); $("flashcardSpeakButton").click(); }
      return;
    }
    if (state.focusSession === "quiz") {
      const q = state.quiz?.questions[state.quiz.index];
      if (!q) return;
      if ((event.key.toLocaleLowerCase() === "r" && !editable) || (event.altKey && event.key.toLocaleLowerCase() === "r")) {
        event.preventDefault();
        if (q.word.audioText) speak(q.word.audioText);
        return;
      }
      if (!editable && !q.answered && ["1", "2", "3", "4"].includes(event.key)) {
        const btn = $("answerArea").querySelector(`[data-opt-index="${Number(event.key) - 1}"]`);
        if (btn && !btn.disabled) { event.preventDefault(); btn.click(); }
        return;
      }
      if (!editable && event.key === "Enter" && !$("nextQuestionButton").hidden) {
        event.preventDefault();
        nextQuizQuestion();
      }
    }
  });

  if (!orderedBooks.length) {
    $("bookGrid").innerHTML = `<div class="empty-state">找不到教材資料，請先產生 vocabulary-data.js。</div>`;
  }
  renderLibrary();
})();
