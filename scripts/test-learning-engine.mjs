import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const E = require("../docs/learning-engine.js");

// 1. Frontier filtering tests
const sampleWords = [
  { id: "w1", bookId: "way_to_go_1", semester: "First Semester", className: "Class 5" },
  { id: "w2", bookId: "way_to_go_12", semester: "First Semester", className: "Class 20" },
  { id: "w3", bookId: "way_to_go_12", semester: "Second Semester", className: "Class 8" },
  { id: "w4", bookId: "way_to_go_12", semester: "Second Semester", className: "Class 9" },
];

const frontierAll = { bookId: "way_to_go_12", semester: "Second Semester", className: "Class 8", includeEarlierBooks: true };
const includedAll = sampleWords.filter((w) => E.isWordWithinFrontier(w, frontierAll)).map((w) => w.id);
assert.deepEqual(includedAll, ["w1", "w2", "w3"], "Should include earlier books and up to Class 8, excluding Class 9");

const frontierSingleBook = { bookId: "way_to_go_12", semester: "Second Semester", className: "Class 8", includeEarlierBooks: false };
const includedSingle = sampleWords.filter((w) => E.isWordWithinFrontier(w, frontierSingleBook)).map((w) => w.id);
assert.deepEqual(includedSingle, ["w2", "w3"], "Should exclude earlier books when includeEarlierBooks is false");

// 2. v1 -> v2 migration tests
const v1Data = {
  version: 1,
  words: {
    "way_to_go_12-abc": { status: "mastered", correct: 4, incorrect: 1, lastPracticed: "2026-12-01T00:00:00.000Z" },
    "way_to_go_12-def": { status: "review", correct: 0, incorrect: 2, lastPracticed: "2026-12-10T00:00:00.000Z" },
  },
  flashcardSessions: { k: { index: 2 } },
};
const migrated = E.normalizeProgress(v1Data);
assert.equal(migrated.version, 2);
assert.equal(migrated.words["way_to_go_12-abc"].box, 3);
assert.equal(migrated.words["way_to_go_12-def"].box, 0);
assert.deepEqual(migrated.flashcardSessions, { k: { index: 2 } });

// 3. SRS attempt progression & 3-skill tracking
const nowMs = Date.parse("2026-12-13T12:00:00.000Z");
let rec = E.normalizeWordRecord(null);
rec = E.applyAttempt(rec, { correct: true, usedHint: false, quizType: "dictation", nowMs });
assert.equal(rec.box, 1);
assert.equal(rec.status, "learning");
assert.equal(rec.skills.listening.correct, 1);
assert.equal(rec.skills.spelling.correct, 1);
assert.equal(rec.skills.meaning.correct, 0);
assert.equal(E.isDueForReview(rec, nowMs), false);
assert.equal(E.isDueForReview(rec, nowMs + 2 * 86400000), true);

rec = E.applyAttempt(rec, { correct: true, usedHint: false, quizType: "enZh", nowMs });
rec = E.applyAttempt(rec, { correct: true, usedHint: false, quizType: "spelling", nowMs });
assert.equal(rec.box, 3);
assert.equal(rec.status, "mastered");

rec = E.applyAttempt(rec, { correct: false, usedHint: false, quizType: "spelling", nowMs });
assert.equal(rec.box, 0);
assert.equal(rec.status, "review");
assert.equal(E.isDueForReview(rec, nowMs), true);

// 4. Smart selection prioritizes review & due words
const records = {
  w1: E.normalizeWordRecord({ status: "mastered", box: 4, lastPracticed: "2026-12-13T00:00:00.000Z", nextReviewAt: "2026-12-27T00:00:00.000Z" }),
  w2: E.normalizeWordRecord({ status: "review", box: 0, incorrect: 2, lastPracticed: "2026-12-12T00:00:00.000Z" }),
  w3: E.normalizeWordRecord({ status: "learning", box: 1, lastPracticed: "2026-12-01T00:00:00.000Z", nextReviewAt: "2026-12-02T00:00:00.000Z" }),
  w4: E.normalizeWordRecord(null),
};
const picked = E.selectSmartWords(sampleWords, (w) => records[w.id], 3, nowMs, () => 0);
assert.deepEqual(picked.map((w) => w.id), ["w2", "w3", "w4"], "Should prioritize review -> due -> new over mastered");

// 5. Spelling diff highlight tests
const diff = E.computeSpellingDiff("recieve", "receive");
assert.ok(diff.userTokens.some((t) => t.kind === "extra"), "Should flag extra/misplaced char in user input");
assert.ok(diff.expectedTokens.some((t) => t.kind === "missing"), "Should flag missing char in expected word");

const exactDiff = E.computeSpellingDiff("  Receive ", "receive");
assert.ok(exactDiff.userTokens.every((t) => t.kind === "ok"), "Case-insensitive exact match should be all ok");

// 6. Gamification XP, Level Up, Streak & Daily Goal
let profile = E.normalizeProgress(null).profile;
const day1 = new Date("2026-12-12T10:00:00");
let r1 = E.updateProfileActivity(profile, { xpGain: 10, questionDone: 1, now: day1 });
assert.equal(r1.profile.streakDays, 1);
assert.equal(r1.profile.todayCount, 1);

const day2 = new Date("2026-12-13T10:00:00");
let r2 = E.updateProfileActivity(r1.profile, { xpGain: 120, questionDone: 15, now: day2 });
assert.equal(r2.profile.streakDays, 2, "Consecutive day should increment streak");
assert.equal(r2.leveledUp, true, "130 XP should level up to Lv.2");
assert.equal(r2.newLevelInfo.level, 2);
assert.equal(r2.justHitDailyGoal, true, "15 questions should trigger daily goal");

console.log("All learning engine unit tests passed!");
