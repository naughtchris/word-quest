(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.WordQuestEngine = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30];
  const DAY_MS = 24 * 60 * 60 * 1000;

  const LEVELS = [
    { level: 1, minXp: 0, title: "單字見習生", badgeId: "sprout", color: "#10b981" },
    { level: 2, minXp: 120, title: "拼字學徒", badgeId: "quill", color: "#0ea5a0" },
    { level: 3, minXp: 300, title: "聽力斥候", badgeId: "compass", color: "#3b82f6" },
    { level: 4, minXp: 550, title: "語意探索家", badgeId: "lantern", color: "#8b5cf6" },
    { level: 5, minXp: 900, title: "雙語旅人", badgeId: "wings", color: "#ec4899" },
    { level: 6, minXp: 1350, title: "詞彙騎士", badgeId: "shield", color: "#f97316" },
    { level: 7, minXp: 1900, title: "記憶賢者", badgeId: "star", color: "#eab308" },
    { level: 8, minXp: 2600, title: "單字大師", badgeId: "crown", color: "#f59e0b" },
  ];

  const XP_REWARDS = {
    quizCorrect: 10,
    quizHinted: 5,
    correction: 3,
    flashcard: 2,
    sessionBonus: 20,
    comboStep: 2,
  };

  function parseBookOrder(bookId) {
    const match = String(bookId || "").match(/(\d+)/);
    return match ? Number(match[1]) : 999;
  }

  function parseSemesterOrder(semester) {
    if (semester === "First Semester") return 1;
    if (semester === "Second Semester") return 2;
    return 3;
  }

  function parseClassOrder(className) {
    const match = String(className || "").match(/(\d+)/);
    return match ? Number(match[1]) : 999;
  }

  function wordCurriculumRank(word) {
    return [
      parseBookOrder(word.bookId),
      parseSemesterOrder(word.semester),
      parseClassOrder(word.className),
    ];
  }

  function compareRanks(a, b) {
    for (let i = 0; i < 3; i += 1) {
      if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
    }
    return 0;
  }

  function isWordWithinFrontier(word, frontier) {
    if (!frontier || !frontier.bookId) return true;
    const includeEarlier = frontier.includeEarlierBooks !== false;
    const fRank = [
      parseBookOrder(frontier.bookId),
      parseSemesterOrder(frontier.semester),
      parseClassOrder(frontier.className),
    ];
    const wRank = wordCurriculumRank(word);
    if (!includeEarlier) {
      if (word.bookId !== frontier.bookId) return false;
      if (wRank[1] !== fRank[1]) return wRank[1] < fRank[1];
      return wRank[2] <= fRank[2];
    }
    return compareRanks(wRank, fRank) <= 0;
  }

  function defaultSkills() {
    return {
      listening: { correct: 0, incorrect: 0 },
      spelling: { correct: 0, incorrect: 0 },
      meaning: { correct: 0, incorrect: 0 },
    };
  }

  function normalizeWordRecord(raw) {
    const rec = raw && typeof raw === "object" ? raw : {};
    const skills = defaultSkills();
    for (const key of ["listening", "spelling", "meaning"]) {
      const src = rec.skills?.[key];
      if (src && typeof src === "object") {
        skills[key] = {
          correct: Math.max(0, Number(src.correct) || 0),
          incorrect: Math.max(0, Number(src.incorrect) || 0),
        };
      }
    }
    const status = ["new", "review", "learning", "mastered"].includes(rec.status) ? rec.status : "new";
    const inferredBox = Number.isFinite(Number(rec.box))
      ? Math.min(5, Math.max(0, Number(rec.box)))
      : status === "mastered" ? 3 : status === "review" ? 0 : (Number(rec.correct) || 0) > 0 ? 1 : 0;
    return {
      status,
      correct: Math.max(0, Number(rec.correct) || 0),
      incorrect: Math.max(0, Number(rec.incorrect) || 0),
      lastPracticed: rec.lastPracticed || null,
      box: inferredBox,
      nextReviewAt: rec.nextReviewAt || null,
      skills,
    };
  }

  function defaultProfile() {
    return {
      xp: 0,
      dailyGoal: 15,
      todayDate: null,
      todayCount: 0,
      todayGoalCelebrated: false,
      streakDays: 0,
      lastActiveDate: null,
      totalSessions: 0,
    };
  }

  function defaultSettings() {
    return {
      speechRate: 0.9,
      sfxEnabled: true,
    };
  }

  function normalizeProgress(saved) {
    const base = saved && typeof saved === "object" ? saved : {};
    const words = {};
    if (base.words && typeof base.words === "object") {
      for (const [id, rec] of Object.entries(base.words)) {
        words[id] = normalizeWordRecord(rec);
      }
    }
    const profile = { ...defaultProfile(), ...(base.profile || {}) };
    profile.xp = Math.max(0, Number(profile.xp) || 0);
    profile.dailyGoal = Math.max(5, Math.min(50, Number(profile.dailyGoal) || 15));
    profile.todayCount = Math.max(0, Number(profile.todayCount) || 0);
    profile.streakDays = Math.max(0, Number(profile.streakDays) || 0);
    profile.totalSessions = Math.max(0, Number(profile.totalSessions) || 0);

    const settings = { ...defaultSettings(), ...(base.settings || {}) };
    if (![0.7, 0.9, 1.05].includes(Number(settings.speechRate))) settings.speechRate = 0.9;
    settings.sfxEnabled = settings.sfxEnabled !== false;

    const frontier = base.frontier && base.frontier.bookId
      ? {
          bookId: String(base.frontier.bookId),
          semester: String(base.frontier.semester || "First Semester"),
          className: String(base.frontier.className || "Class 1"),
          includeEarlierBooks: base.frontier.includeEarlierBooks !== false,
        }
      : null;

    return {
      version: 2,
      words,
      lastQuiz: base.lastQuiz || null,
      flashcardSessions: base.flashcardSessions || {},
      flashcardLastContext: base.flashcardLastContext || null,
      profile,
      settings,
      frontier,
    };
  }

  function skillsForQuizType(quizType) {
    if (quizType === "dictation") return ["listening", "spelling"];
    if (quizType === "listenChoice" || quizType === "listenZh") return ["listening"];
    if (quizType === "spelling" || quizType === "verbForms" || quizType === "spellingChange") return ["spelling"];
    return ["meaning"];
  }

  function isDueForReview(record, nowMs = Date.now()) {
    const rec = normalizeWordRecord(record);
    if (!rec.lastPracticed) return false;
    if (rec.status === "review") return true;
    if (rec.nextReviewAt) {
      const dueMs = Date.parse(rec.nextReviewAt);
      if (Number.isFinite(dueMs) && dueMs <= nowMs) return true;
    }
    return false;
  }

  function applyAttempt(record, { correct, usedHint = false, quizType = "enZh", nowMs = Date.now() }) {
    const rec = normalizeWordRecord(record);
    const nextSkills = {
      listening: { ...rec.skills.listening },
      spelling: { ...rec.skills.spelling },
      meaning: { ...rec.skills.meaning },
    };
    for (const skill of skillsForQuizType(quizType)) {
      if (correct) nextSkills[skill].correct += 1;
      else nextSkills[skill].incorrect += 1;
    }

    let nextBox = rec.box;
    if (correct) {
      nextBox = usedHint ? Math.max(1, rec.box) : Math.min(5, rec.box + 1);
    } else {
      nextBox = 0;
    }

    const intervalDays = BOX_INTERVAL_DAYS[nextBox] ?? 1;
    const nextReviewAt = new Date(nowMs + intervalDays * DAY_MS).toISOString();
    const nextStatus = !correct
      ? "review"
      : nextBox >= 3
        ? "mastered"
        : "learning";

    return {
      ...rec,
      status: nextStatus,
      correct: rec.correct + (correct ? 1 : 0),
      incorrect: rec.incorrect + (correct ? 0 : 1),
      lastPracticed: new Date(nowMs).toISOString(),
      box: nextBox,
      nextReviewAt,
      skills: nextSkills,
    };
  }

  function applyManualStatus(record, status, nowMs = Date.now()) {
    const rec = normalizeWordRecord(record);
    const nextBox = status === "mastered" ? Math.max(3, rec.box) : status === "review" ? 0 : rec.box;
    const intervalDays = BOX_INTERVAL_DAYS[nextBox] ?? 0;
    return {
      ...rec,
      status,
      box: nextBox,
      lastPracticed: new Date(nowMs).toISOString(),
      nextReviewAt: status === "new" ? null : new Date(nowMs + intervalDays * DAY_MS).toISOString(),
    };
  }

  function wordUrgencyScore(word, record, nowMs = Date.now(), rng = Math.random) {
    const rec = normalizeWordRecord(record);
    const jitter = rng() * 35;
    if (rec.status === "review") return 1000 + rec.incorrect * 20 + jitter;
    if (isDueForReview(rec, nowMs)) {
      const overdueDays = rec.nextReviewAt ? Math.max(0, (nowMs - Date.parse(rec.nextReviewAt)) / DAY_MS) : 1;
      return 650 + Math.min(200, overdueDays * 15) + jitter;
    }
    if (!rec.lastPracticed) return 320 + jitter;
    if (rec.box <= 2) return 180 + (2 - rec.box) * 30 + jitter;
    const daysAgo = Math.max(0, (nowMs - Date.parse(rec.lastPracticed)) / DAY_MS);
    return 30 + Math.min(100, daysAgo * 3) + jitter;
  }

  function selectSmartWords(words, getRecord, limit, nowMs = Date.now(), rng = Math.random) {
    const scored = words.map((word) => ({
      word,
      score: wordUrgencyScore(word, getRecord(word), nowMs, rng),
    }));
    scored.sort((a, b) => b.score - a.score);
    const count = limit === "all" ? scored.length : Math.min(Number(limit) || 10, scored.length);
    return scored.slice(0, count).map((item) => item.word);
  }

  function skillWeaknessScore(skillStats) {
    const total = skillStats.correct + skillStats.incorrect;
    if (total === 0) return 0.65;
    const accuracy = skillStats.correct / total;
    return (1 - accuracy) + (skillStats.incorrect > 0 ? 0.25 : 0);
  }

  function pickBestQuizType(availableTypes, record, typeUsage) {
    if (!availableTypes.length) return null;
    const rec = normalizeWordRecord(record);
    const scored = availableTypes.map((type) => {
      const skills = skillsForQuizType(type);
      const weakness = Math.max(...skills.map((s) => skillWeaknessScore(rec.skills[s])));
      const usagePenalty = (typeUsage[type] || 0) * 0.35;
      return { type, score: weakness - usagePenalty };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].type;
  }

  function normalizeTextForDiff(value) {
    return String(value || "").trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  }

  function computeSpellingDiff(userInput, expectedAnswer) {
    const rawUser = normalizeTextForDiff(userInput);
    const rawExp = normalizeTextForDiff(expectedAnswer);
    const a = [...rawUser.toLocaleLowerCase()];
    const b = [...rawExp.toLocaleLowerCase()];
    const rawUserChars = [...rawUser];
    const rawExpChars = [...rawExp];

    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i -= 1) {
      for (let j = n - 1; j >= 0; j -= 1) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const userTokens = [];
    const expectedTokens = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        userTokens.push({ char: rawUserChars[i], kind: "ok" });
        expectedTokens.push({ char: rawExpChars[j], kind: "ok" });
        i += 1;
        j += 1;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        userTokens.push({ char: rawUserChars[i], kind: "extra" });
        i += 1;
      } else {
        expectedTokens.push({ char: rawExpChars[j], kind: "missing" });
        j += 1;
      }
    }
    while (i < m) {
      userTokens.push({ char: rawUserChars[i], kind: "extra" });
      i += 1;
    }
    while (j < n) {
      expectedTokens.push({ char: rawExpChars[j], kind: "missing" });
      j += 1;
    }
    return { userTokens, expectedTokens };
  }

  function getLevelInfo(xp) {
    const safeXp = Math.max(0, Number(xp) || 0);
    let current = LEVELS[0];
    let next = LEVELS[1] || null;
    for (let i = 0; i < LEVELS.length; i += 1) {
      if (safeXp >= LEVELS[i].minXp) {
        current = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const isMax = !next;
    const progressPercent = isMax
      ? 100
      : Math.min(100, Math.round(((safeXp - current.minXp) / (next.minXp - current.minXp)) * 100));
    return {
      ...current,
      xp: safeXp,
      nextLevelXp: next ? next.minXp : current.minXp,
      xpToNext: next ? Math.max(0, next.minXp - safeXp) : 0,
      progressPercent,
      isMax,
    };
  }

  function localDateKey(date = new Date()) {
    const d = date instanceof Date ? date : new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function previousDateKey(date = new Date()) {
    const d = new Date(date instanceof Date ? date.getTime() : Date.parse(date));
    d.setDate(d.getDate() - 1);
    return localDateKey(d);
  }

  function syncDailyProfile(profile, now = new Date()) {
    const today = localDateKey(now);
    const yesterday = previousDateKey(now);
    const next = { ...defaultProfile(), ...(profile || {}) };
    if (next.todayDate !== today) {
      next.todayDate = today;
      next.todayCount = 0;
      next.todayGoalCelebrated = false;
    }
    if (next.lastActiveDate && next.lastActiveDate !== today && next.lastActiveDate !== yesterday) {
      next.streakDays = 0;
    }
    return next;
  }

  function updateProfileActivity(profile, { xpGain = 0, questionDone = 0, sessionDone = false, now = new Date() }) {
    const beforeLevel = getLevelInfo(profile?.xp || 0).level;
    const synced = syncDailyProfile(profile, now);
    const today = localDateKey(now);
    const yesterday = previousDateKey(now);

    if (xpGain > 0 || questionDone > 0) {
      if (synced.lastActiveDate !== today) {
        synced.streakDays = synced.lastActiveDate === yesterday ? synced.streakDays + 1 : 1;
        synced.lastActiveDate = today;
      }
    }

    synced.xp += Math.max(0, Number(xpGain) || 0);
    synced.todayCount += Math.max(0, Number(questionDone) || 0);
    if (sessionDone) synced.totalSessions += 1;

    const afterLevelInfo = getLevelInfo(synced.xp);
    const leveledUp = afterLevelInfo.level > beforeLevel;
    const justHitDailyGoal = !synced.todayGoalCelebrated && synced.todayCount >= synced.dailyGoal;
    if (justHitDailyGoal) synced.todayGoalCelebrated = true;

    return {
      profile: synced,
      leveledUp,
      newLevelInfo: afterLevelInfo,
      justHitDailyGoal,
    };
  }

  function summarizeSkillAccuracy(words, getRecord) {
    const totals = defaultSkills();
    for (const word of words) {
      const rec = normalizeWordRecord(getRecord(word));
      for (const key of ["listening", "spelling", "meaning"]) {
        totals[key].correct += rec.skills[key].correct;
        totals[key].incorrect += rec.skills[key].incorrect;
      }
    }
    const result = {};
    for (const key of ["listening", "spelling", "meaning"]) {
      const attempts = totals[key].correct + totals[key].incorrect;
      result[key] = {
        ...totals[key],
        attempts,
        percent: attempts ? Math.round((totals[key].correct / attempts) * 100) : null,
      };
    }
    return result;
  }

  return {
    BOX_INTERVAL_DAYS,
    LEVELS,
    XP_REWARDS,
    parseBookOrder,
    parseSemesterOrder,
    parseClassOrder,
    wordCurriculumRank,
    compareRanks,
    isWordWithinFrontier,
    normalizeWordRecord,
    normalizeProgress,
    skillsForQuizType,
    isDueForReview,
    applyAttempt,
    applyManualStatus,
    wordUrgencyScore,
    selectSmartWords,
    pickBestQuizType,
    computeSpellingDiff,
    getLevelInfo,
    localDateKey,
    syncDailyProfile,
    updateProfileActivity,
    summarizeSkillAccuracy,
  };
});
