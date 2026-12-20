import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateNextReview, isCardDue, formatIntervalPreview } from './srs';
import {
  evaluateDictation,
  evaluatePronunciation,
  calculateExamResult,
  checkModuleQuizPass,
  computeUpdatedStreak,
  calculateExamReadiness,
} from './scoring';
import {
  createInitialAppState,
  validateAndSanitizeState,
  LocalStorageAdapter,
} from './storage';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { INITIAL_FLASHCARDS, FLASHCARD_CATEGORIES } from '../data/flashcards';
import { ROLEPLAY_SCENARIOS } from '../data/roleplays';
import { MEC_MOCK_EXAMS } from '../data/exams';
import { CARD_MEANINGS, getCardMeaning } from '../data/translations';
import { getUiStrings, UI_LANGUAGE_OPTIONS } from './i18n';
import {
  buildDailyFlashcardSession,
  buildListenQuizQuestion,
  buildMatchPairsRound,
  scrambleSentenceWords,
} from './practiceHelpers';
import { normalizePtText } from './scoring';
import { selectPtBrVoiceFromList, splitAudioExamples } from './speech';
import { TOP_25_BRAZILIAN_VERBS, VERB_DRILL_PROMPTS } from '../data/verbs';
import { upsertWeakSpot, recordWeakSpotReview } from './weakSpots';
import {
  coachPortugueseTextOffline,
  evaluateOfflineLevel,
  resolveOfflineQuickHelper,
  CONVERSE_SCENARIOS,
  GUIDED_LEVEL_QUESTIONS,
} from '../data/converseData';
import { getExtraStrings } from './i18nExtra';
import {
  applySyncedPayloadToState,
  buildMagicLink,
  computeChecksum,
  decodeProgressSyncCode,
  encodeBase64UrlUtf8,
  encodeProgressSyncCode,
  extractSyncCode,
  extractSyncFromHash,
  getProgressSyncFingerprint,
  hasMeaningfulLocalProgress,
} from './progressSync';
import {
  ORAL_INTERVIEW_QUESTIONS,
  CELPE_BRAS_MINI_TASKS,
} from '../data/examPrepData';
import {
  countSentences,
  evaluateMiniTaskOffline,
  evaluateOralInterviewOffline,
  isHigherCelpeBrasBand,
  scoreToCelpeBrasBand,
} from './examPrepEngine';
import { getExamPrepStrings } from './examPrepI18n';
import {
  FALSE_FRIEND_TRAPS,
  STREET_PORTUGUESE_ITEMS,
} from '../data/streetTrapsData';
import { getStreetTrapsStrings } from './streetTrapsI18n';
import {
  buildRapidFireQuestion,
  computeComboMultiplier,
  computeQuestionPoints,
} from './streetTrapsQuiz';
import { getSyncStrings } from './syncI18n';
import { ROLEPLAY_MISSIONS, getRoleplayMissionById } from '../data/roleplayMissions';
import {
  coachRoleplayMessage,
  detectAccomplishedGoals,
  simulateRoleplayTurnOffline,
} from './roleplaySimEngine';
import { getRoleplaySimStrings } from './roleplaySimI18n';
import {
  buildMultiTurnContents,
  DEFAULT_GEMINI_MODEL,
  parseGeminiJson,
} from './geminiClient';
import geminiProxyHandler from '../../api/gemini';

test('SRS scheduling increases intervals on good/easy and resets on again', () => {
  const t0 = 1_700_000_000_000;
  const s1 = calculateNextReview(undefined, 'fc-001', 'good', t0);
  assert.equal(s1.repetitions, 1);
  assert.equal(s1.intervalDays, 1);
  assert.equal(isCardDue(s1, t0 + 1000), false);
  assert.equal(isCardDue(s1, s1.nextReviewAt), true);

  const s2 = calculateNextReview(s1, 'fc-001', 'good', s1.nextReviewAt);
  assert.equal(s2.repetitions, 2);
  assert.equal(s2.intervalDays, 4);

  const sLapse = calculateNextReview(s2, 'fc-001', 'again', s2.nextReviewAt);
  assert.equal(sLapse.repetitions, 0);
  assert.equal(sLapse.lapses, 1);
  assert.equal(formatIntervalPreview(undefined, 'fc-001', 'again', t0), '10 min');
  assert.equal(formatIntervalPreview(undefined, 'fc-001', 'good', t0, 'en'), '1 day');
  assert.equal(formatIntervalPreview(undefined, 'fc-001', 'good', t0, 'fr'), '1 jour');
});

test('Dictation evaluation handles Portuguese accents and detects wrong/missing words', () => {
  const exact = evaluateDictation('Bom dia, eu queria café com leite.', 'bom dia eu queria cafe com leite');
  assert.equal(exact.isExact, true);
  assert.equal(exact.accuracyPercent, 100);

  const partial = evaluateDictation('Quanto custa o quilo da banana?', 'Quanto custa o litro da');
  assert.equal(partial.isExact, false);
  assert.equal(partial.tokens[3].status, 'wrong');
  assert.equal(partial.tokens[5].status, 'missing');
});

test('Pronunciation similarity highlights missed words accurately', () => {
  const res = evaluatePronunciation('Eu preciso de uma informação', 'eu preciso de informação');
  assert.equal(res.similarityPercent, 80);
  assert.deepEqual(res.missedWords, ['uma']);
});

test('MEC Mock Exam pass/fail threshold enforces 24/40 (60%)', () => {
  const pass = calculateExamResult(6, 6, 6, 6);
  assert.equal(pass.totalScore, 24);
  assert.equal(pass.percentage, 60);
  assert.equal(pass.passed, true);

  const fail = calculateExamResult(5.5, 6, 6, 6);
  assert.equal(fail.totalScore, 23.5);
  assert.equal(fail.passed, false);
});

test('Module quiz passing rule requires >= 70%', () => {
  assert.equal(checkModuleQuizPass(4, 5).passed, true);
  assert.equal(checkModuleQuizPass(3, 5).passed, false);
});

test('Daily streak increments on consecutive days and resets after gap', () => {
  const sameDay = computeUpdatedStreak(3, '2026-12-04', '2026-12-04');
  assert.equal(sameDay.streakDays, 3);

  const nextDay = computeUpdatedStreak(3, '2026-12-04', '2026-12-05');
  assert.equal(nextDay.streakDays, 4);

  const gap = computeUpdatedStreak(5, '2026-12-01', '2026-12-05');
  assert.equal(gap.streakDays, 1);
});

test('Storage JSON export/import round-trips cleanly and migrates v1 defaults', () => {
  const adapter = new LocalStorageAdapter('test_key');
  const initial = createInitialAppState();
  assert.equal(initial.uiLanguage, 'en');
  assert.equal(initial.profiles.profile_1.flashcardSessionSize, 15);
  assert.equal(initial.profiles.profile_1.displayOptions.showDarijaAr, true);
  assert.equal(initial.profiles.profile_1.displayOptions.showMeaningEnFr, true);

  initial.uiLanguage = 'fr';
  initial.profiles.profile_1.name = 'Amine';
  initial.profiles.profile_1.xp = 250;
  initial.profiles.profile_1.favoriteCardIds = ['fc-001'];
  initial.profiles.profile_1.studyQueueCardIds = ['fc-015'];
  const exported = adapter.exportJson(initial);
  const imported = adapter.parseImportJson(exported);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.data.uiLanguage, 'fr');
    assert.equal(imported.data.profiles.profile_1.name, 'Amine');
    assert.equal(imported.data.profiles.profile_1.xp, 250);
    assert.deepEqual(imported.data.profiles.profile_1.favoriteCardIds, ['fc-001']);
    assert.deepEqual(imported.data.profiles.profile_1.studyQueueCardIds, ['fc-015']);
  }

  const bad = adapter.parseImportJson('{ invalid');
  assert.equal(bad.ok, false);

  const missingProfiles = validateAndSanitizeState({ version: 1 });
  assert.equal(missingProfiles.ok, false);
});

test('MEC Readiness breakdown grows with completed modules and exams', () => {
  const state = createInitialAppState();
  const emptyReadiness = calculateExamReadiness(state.profiles.profile_1);
  assert.equal(emptyReadiness.overall, 0);

  state.profiles.profile_1.completedModules = ['mod-01', 'mod-02', 'mod-03', 'mod-04'];
  state.profiles.profile_1.practiceStats.dictationsCompleted = 3;
  const progressed = calculateExamReadiness(state.profiles.profile_1);
  assert.ok(progressed.overall > 0);
});

test('Content integrity: 12 modules, >=100 flashcards, 5 roleplays, 2 complete 4-part MEC exams', () => {
  assert.equal(CURRICULUM_MODULES.length, 12);
  for (const mod of CURRICULUM_MODULES) {
    assert.ok(mod.sections.length >= 2, `Module ${mod.id} should have >=2 explanation sections`);
    assert.ok(mod.dialogue.length >= 6, `Module ${mod.id} should have >=6 dialogue lines`);
    assert.ok(mod.vocabulary.length >= 6, `Module ${mod.id} should have >=6 vocab items`);
    assert.ok(mod.quiz.length >= 5, `Module ${mod.id} should have >=5 quiz questions`);
    assert.ok(mod.titleDarijaAr.length > 0 && mod.titleDarijaLat.length > 0);
  }

  assert.ok(INITIAL_FLASHCARDS.length >= 100, `Expected >=100 flashcards, got ${INITIAL_FLASHCARDS.length}`);
  for (const cat of FLASHCARD_CATEGORIES) {
    const count = INITIAL_FLASHCARDS.filter((c) => c.category === cat).length;
    assert.ok(count >= 10, `Category ${cat} should have >=10 cards, got ${count}`);
  }

  assert.equal(ROLEPLAY_SCENARIOS.length, 5);
  assert.equal(MEC_MOCK_EXAMS.length, 2);
  for (const exam of MEC_MOCK_EXAMS) {
    assert.equal(exam.listeningPassages.length, 2);
    assert.equal(exam.listeningQuestions.length, 10);
    assert.equal(exam.readingPassages.length, 3);
    assert.equal(exam.readingQuestions.length, 10);
    assert.equal(exam.oralQuestions.length, 5);
    assert.ok(exam.writingTask.modelAnswerPt.length > 100);
  }
});

test('All 4 UI languages and all 106 flashcard EN/FR translations are complete', () => {
  assert.equal(UI_LANGUAGE_OPTIONS.length, 4);
  for (const opt of UI_LANGUAGE_OPTIONS) {
    const t = getUiStrings(opt.id);
    assert.ok(t.nav.hoje.length > 0);
    assert.ok(t.nav.phrasebook.length > 0);
    assert.ok(t.cards.showAnswer.length > 0);
    assert.ok(t.practice.modes.listen.length > 0);
    assert.ok(t.practice.modes.match.length > 0);
    assert.ok(t.practice.modes.builder.length > 0);
    assert.ok(t.exam.startMock.length > 0);
    for (const cat of FLASHCARD_CATEGORIES) {
      assert.ok(t.categories[cat].length > 0, `Missing category label for ${cat} in ${opt.id}`);
    }
  }

  for (const card of INITIAL_FLASHCARDS) {
    const entry = CARD_MEANINGS[card.id];
    assert.ok(entry && entry.en.length > 0 && entry.fr.length > 0, `Missing EN/FR meaning for ${card.id}`);
    assert.ok(getCardMeaning(card, 'en').length > 0);
    assert.ok(getCardMeaning(card, 'fr').length > 0);
  }
});

test('Practice helpers cap sessions, prioritize study queue, and generate valid drills', () => {
  const queuedIds = ['fc-099', 'fc-050'];
  const { sessionCards, totalDue } = buildDailyFlashcardSession(
    INITIAL_FLASHCARDS,
    {},
    queuedIds,
    10
  );
  assert.equal(sessionCards.length, 10);
  assert.equal(totalDue, INITIAL_FLASHCARDS.length);
  assert.equal(sessionCards[0].id, 'fc-050');
  assert.equal(sessionCards[1].id, 'fc-099');

  const listenQ = buildListenQuizQuestion(INITIAL_FLASHCARDS, 3);
  assert.equal(listenQ.choices.length, 4);
  assert.ok(listenQ.choices.some((c) => c.id === listenQ.target.id));
  assert.equal(new Set(listenQ.choices.map((c) => c.id)).size, 4);

  const matchRound = buildMatchPairsRound(INITIAL_FLASHCARDS, 2, 5);
  assert.equal(matchRound.leftCards.length, 5);
  assert.equal(matchRound.rightCards.length, 5);
  const leftIds = new Set(matchRound.leftCards.map((c) => c.id));
  for (const rc of matchRound.rightCards) {
    assert.ok(leftIds.has(rc.id));
  }

  const sentence = 'Bom dia, eu queria café com leite.';
  const scrambled = scrambleSentenceWords(sentence, 1);
  assert.equal(scrambled.length, 7);
  assert.notEqual(scrambled.join(' '), normalizePtText(sentence));
});

test('Male/Female pt-BR voice selection prefers native voices and falls back cleanly with pitch shift', () => {
  const twoVoices = [
    { name: 'Luciana', lang: 'pt-BR' },
    { name: 'Felipe', lang: 'pt-BR' },
  ] as unknown as SpeechSynthesisVoice[];

  const femaleTwo = selectPtBrVoiceFromList(twoVoices, 'female');
  const maleTwo = selectPtBrVoiceFromList(twoVoices, 'male');
  assert.equal(femaleTwo.voice?.name, 'Luciana');
  assert.equal(maleTwo.voice?.name, 'Felipe');
  assert.equal(femaleTwo.hasDistinctNativeVoice, true);
  assert.equal(maleTwo.hasDistinctNativeVoice, true);

  const singleVoice = [
    { name: 'Google português do Brasil', lang: 'pt-BR' },
  ] as unknown as SpeechSynthesisVoice[];

  const femaleOne = selectPtBrVoiceFromList(singleVoice, 'female');
  const maleOne = selectPtBrVoiceFromList(singleVoice, 'male');
  assert.equal(femaleOne.voice?.name, 'Google português do Brasil');
  assert.equal(maleOne.voice?.name, 'Google português do Brasil');
  assert.equal(maleOne.hasDistinctNativeVoice, false);
  assert.equal(maleOne.pitch, 0.8);
  assert.equal(femaleOne.pitch, 1.02);

  // Strictly exclude European Portuguese (pt-PT) voices even when no pt-BR voice is installed
  const onlyPtPt = [
    { name: 'Joana', lang: 'pt-PT' },
    { name: 'Cristiano', lang: 'pt-PT' },
    { name: 'Catarina (Portugal)', lang: 'pt' },
  ] as unknown as SpeechSynthesisVoice[];
  const ptPtRejected = selectPtBrVoiceFromList(onlyPtPt, 'female');
  assert.equal(ptPtRejected.voice, null);
  assert.equal(ptPtRejected.voiceName, 'Default pt-BR');

  // Mixed list with pt-PT first must still pick Brazilian pt-BR
  const mixedPt = [
    { name: 'Joana', lang: 'pt-PT' },
    { name: 'Luciana', lang: 'pt-BR' },
    { name: 'Felipe', lang: 'pt-BR' },
  ] as unknown as SpeechSynthesisVoice[];
  assert.equal(selectPtBrVoiceFromList(mixedPt, 'female').voice?.name, 'Luciana');
  assert.equal(selectPtBrVoiceFromList(mixedPt, 'male').voice?.name, 'Felipe');
});

test('splitAudioExamples separates multi-word pronunciation cells cleanly', () => {
  assert.deepEqual(splitAudioExamples('Rua / Carro'), ['Rua', 'Carro']);
  assert.deepEqual(splitAudioExamples('Não / Pão / Coração'), ['Não', 'Pão', 'Coração']);
  assert.deepEqual(splitAudioExamples('Bom dia, tudo bem?'), ['Bom dia, tudo bem?']);
});

test('Top 25 Brazilian Verbs Hub has exact 25 verbs with spoken Brazilian forms and no tu/vós', () => {
  assert.equal(TOP_25_BRAZILIAN_VERBS.length, 25);
  assert.ok(VERB_DRILL_PROMPTS.length >= 25);
  for (const v of TOP_25_BRAZILIAN_VERBS) {
    assert.ok(v.present.eu && v.present.voce && v.present.aGente && v.present.elesElas);
    assert.ok(v.past.eu && v.past.voce && v.past.aGente && v.past.elesElas);
    assert.ok(v.nearFuture.eu.startsWith('vou '));
    assert.ok(v.nearFuture.aGente.startsWith('vai '));
    assert.equal('tu' in v.present, false);
    assert.equal('vos' in v.present, false);
  }
});

test('Weak Spots deduplicates items and graduates them out after 2 consecutive right answers', () => {
  let list = upsertWeakSpot([], {
    source: 'verb',
    promptPt: 'Ontem eu ___ na PF.',
    expectedPt: 'Ontem eu fui na PF.',
  });
  assert.equal(list.length, 1);
  assert.equal(list[0].correctStreak, 0);

  // Duplicate normalized expectedPt updates rather than duplicating
  list = upsertWeakSpot(list, {
    source: 'tutor',
    promptPt: 'Eu foi na PF',
    expectedPt: 'ontem eu fui na pf',
  });
  assert.equal(list.length, 1);

  const id = list[0].id;
  // 1st correct -> streak 1 (still in queue)
  const r1 = recordWeakSpotReview(list, id, true);
  list = r1.nextItems;
  assert.equal(r1.graduated, false);
  assert.equal(list.length, 1);
  assert.equal(list[0].correctStreak, 1);

  // Wrong -> resets streak to 0
  const r2 = recordWeakSpotReview(list, id, false);
  list = r2.nextItems;
  assert.equal(list.length, 1);
  assert.equal(list[0].correctStreak, 0);

  // 2 consecutive correct -> graduates out
  list = recordWeakSpotReview(list, id, true).nextItems;
  const r4 = recordWeakSpotReview(list, id, true);
  list = r4.nextItems;
  assert.equal(r4.graduated, true);
  assert.equal(list.length, 0);
});

test('Offline tutor coaching, CEFR level evaluation, Quick Helper, and readiness sync work accurately', () => {
  assert.equal(CONVERSE_SCENARIOS.length, 6);
  assert.equal(GUIDED_LEVEL_QUESTIONS.length, 5);

  const coached = coachPortugueseTextOffline('Ontem eu foi na farmácia', 'en');
  assert.equal(coached.isNatural, false);
  assert.ok(coached.naturalPt.toLowerCase().includes('fui'));

  const natural = coachPortugueseTextOffline('Ontem eu fui na padaria comprar pão de queijo.', 'en');
  assert.equal(natural.isNatural, true);

  const report = evaluateOfflineLevel(
    [
      { prompt: 'Apresente-se', response: 'Meu nome é Youssef, eu sou do Marrocos e moro em São Paulo há dois anos.' },
      { prompt: 'Rotina', response: 'De manhã eu trabalho, à tarde estudo português porque quero passar no exame do MEC.' },
      { prompt: 'Fim de semana', response: 'No domingo eu fui ao parque e a gente comeu pão de queijo com café.' },
      { prompt: 'Farmácia', response: 'Bom dia, por favor, eu estou com dor de cabeça e preciso de um remédio.' },
      { prompt: 'Planos', response: 'Eu quero me naturalizar porque o Brasil é minha casa e vou continuar crescendo aqui.' },
    ],
    'guided-test',
    'en'
  );
  assert.ok(['A2', 'A2+', 'B1'].includes(report.level));
  assert.ok(report.mecReadinessPercent >= 60);
  assert.ok(report.weaknesses.length >= 1);

  // Verify Dashboard readiness syncs with levelHistory
  const state = createInitialAppState();
  state.profiles.profile_1.levelHistory = [report];
  const syncedReadiness = calculateExamReadiness(state.profiles.profile_1);
  assert.ok(syncedReadiness.overall >= 50);

  // Verify Quick Helper offline matching
  const pixHelp = resolveOfflineQuickHelper('Do you accept Pix?', 'en');
  assert.ok(pixHelp.naturalPt.toLowerCase().includes('pix'));
  assert.ok(pixHelp.formalPt.length > 0);
  assert.ok(pixHelp.darijaAr.length > 0);

  // Verify all 4 UI languages exist in i18nExtra
  for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
    const ext = getExtraStrings(lang);
    assert.ok(ext.voice.testMale.length > 0);
    assert.ok(ext.converse.evaluateCta.length > 0);
    assert.ok(ext.quickHelper.saveToDeck.length > 0);
    assert.ok(ext.verbs.title.length > 0);
    assert.ok(ext.weakSpots.reviewCta.length > 0);
  }
});

test('v3 storage preserves voiceGender, levelHistory, and weakSpots across JSON export/import', () => {
  const adapter = new LocalStorageAdapter('test_v3');
  const state = createInitialAppState();
  state.profiles.profile_1.voiceGender = 'male';
  state.profiles.profile_1.weakSpots = upsertWeakSpot([], {
    source: 'quiz',
    promptPt: 'Test prompt',
    expectedPt: 'Eu fui ao mercado.',
  });
  const exported = adapter.exportJson(state);
  const imported = adapter.parseImportJson(exported);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.data.profiles.profile_1.voiceGender, 'male');
    assert.equal(imported.data.profiles.profile_1.weakSpots.length, 1);
  }
});

test('Portable Sync Code round-trips UTF-8 Darija/Portuguese state and validates checksums', () => {
  const initial = createInitialAppState();
  initial.uiLanguage = 'fr';
  initial.speechSpeed = 0.75;
  initial.onboardingCompleted = true;
  const prof = initial.profiles.profile_1;
  prof.name = 'Youssef & Salma';
  prof.dailyGoalMinutes = 30;
  prof.xp = 485;
  prof.streakDays = 7;
  prof.lastActiveDate = '2026-12-18';
  prof.voiceGender = 'male';
  prof.targetExamDate = '2027-03-15';
  prof.completedModules = ['mod-01', 'mod-02'];
  prof.moduleScores = { 'mod-01': 92, 'mod-02': 85 };
  prof.practiceStats.verbsCompleted = 4;
  prof.practiceStats.dictationsCompleted = 2;
  prof.practiceStats.listenQuizCompleted = 3;
  prof.favoriteCardIds = ['fc-001', 'fc-010'];
  prof.savedVocabIds = ['voc-01'];
  prof.customCards = [
    {
      id: 'custom-1',
      category: 'Survival',
      pt: 'Você aceita Pix, por favor?',
      phonetic: 'vo-SÊ a-SÊI-ta Piks',
      darijaAr: 'واش كتقبل پيكس؟',
      darijaLat: 'Wash katqbel Pix?',
      meaningEn: 'Do you accept Pix?',
      examplePt: 'Posso pagar com Pix?',
      exampleDarijaAr: 'واش نقدر نخلص بپيكس؟',
      exampleDarijaLat: 'Wash neqder nkhalles b-Pix?',
    },
  ];
  prof.weakSpots = upsertWeakSpot([], {
    source: 'verb',
    promptPt: 'Ontem eu ___ na padaria.',
    expectedPt: 'Ontem eu fui na padaria.',
    darijaAr: 'البارح مشيت للمخبزة',
    darijaLat: 'Lbareh mshit l-lmakhbaza',
  });
  prof.weakSpots[0].correctStreak = 1;

  const code = encodeProgressSyncCode(initial);
  assert.ok(code.startsWith('FB1-'), 'Sync code must start with FB1-');
  assert.equal(/^[A-Za-z0-9_-]+$/.test(code), true, 'Sync code must be URL-safe');

  const decoded = decodeProgressSyncCode(code);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.payload.n, 'Youssef & Salma');
    assert.equal(decoded.payload.l, 'fr');
    assert.equal(decoded.payload.g, 30);
    assert.equal(decoded.payload.x, 485);
    assert.deepEqual(decoded.payload.s, [7, '2026-12-18']);
    assert.equal(decoded.payload.sp, 0.75);
    assert.equal(decoded.payload.vg, 'm');
    assert.equal(decoded.payload.ed, '2027-03-15');
    assert.equal(decoded.payload.m[0].length, 2);
    assert.equal(decoded.payload.w.length, 1);
    assert.equal(decoded.payload.w[0][3], 1);
    assert.equal(decoded.payload.v[0], 4);
    assert.equal(decoded.payload.p[0].length, 2);
    assert.equal(decoded.payload.p[2].length, 1);
    assert.equal(decoded.payload.p[2][0][2], 'واش كتقبل پيكس؟');

    const freshTarget = createInitialAppState();
    const restored = applySyncedPayloadToState(freshTarget, decoded.payload);
    const rp = restored.profiles[restored.activeProfileId];
    assert.equal(restored.onboardingCompleted, true);
    assert.equal(restored.uiLanguage, 'fr');
    assert.equal(restored.speechSpeed, 0.75);
    assert.equal(rp.name, 'Youssef & Salma');
    assert.equal(rp.dailyGoalMinutes, 30);
    assert.equal(rp.xp, 485);
    assert.equal(rp.streakDays, 7);
    assert.deepEqual(rp.completedModules, ['mod-01', 'mod-02']);
    assert.equal(rp.moduleScores['mod-01'], 92);
    assert.equal(rp.weakSpots.length, 1);
    assert.equal(rp.weakSpots[0].expectedPt, 'Ontem eu fui na padaria.');
    assert.equal(rp.weakSpots[0].correctStreak, 1);
    assert.equal(rp.customCards.length, 1);
    assert.equal(rp.customCards[0].darijaAr, 'واش كتقبل پيكس؟');
    assert.equal(restored.lastSyncedFingerprint, getProgressSyncFingerprint(restored));
  }

  // Corrupted / truncated / invalid codes fail gracefully with typed error codes
  const tampered = `${code.slice(0, -3)}XYZ`;
  const tamperedRes = decodeProgressSyncCode(tampered);
  assert.equal(tamperedRes.ok, false);
  if (!tamperedRes.ok) {
    assert.equal(tamperedRes.errorCode, 'checksum_mismatch');
  }

  const truncatedRes = decodeProgressSyncCode(code.slice(0, 14));
  assert.equal(truncatedRes.ok, false);

  const emptyRes = decodeProgressSyncCode('   ');
  assert.equal(emptyRes.ok, false);
  if (!emptyRes.ok) {
    assert.equal(emptyRes.errorCode, 'empty');
  }

  const wrongPrefix = decodeProgressSyncCode('NOTACODE-12345');
  assert.equal(wrongPrefix.ok, false);
  if (!wrongPrefix.ok) {
    assert.equal(wrongPrefix.errorCode, 'invalid_format');
  }
});

test('Magic Link extraction, unsynced fingerprint tracking, and 4-language sync UI strings work reliably', () => {
  const fresh = createInitialAppState();
  assert.equal(hasMeaningfulLocalProgress(fresh), false);

  const fp1 = getProgressSyncFingerprint(fresh);
  fresh.profiles.profile_1.name = 'Nadia';
  fresh.profiles.profile_1.xp = 40;
  assert.equal(hasMeaningfulLocalProgress(fresh), true);
  const fp2 = getProgressSyncFingerprint(fresh);
  assert.notEqual(fp1, fp2);

  const code = encodeProgressSyncCode(fresh);
  const magic = buildMagicLink(code, 'https://falabrasil.app/study');
  assert.equal(magic, `https://falabrasil.app/study/#sync=${code}`);

  assert.equal(extractSyncCode(magic), code);
  assert.equal(extractSyncCode(`Continue my FalaBrasil progress: ${magic}`), code);
  assert.equal(extractSyncFromHash(`#sync=${code}`), code);
  assert.equal(extractSyncFromHash('#other=123'), null);

  for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
    const ss = getSyncStrings(lang);
    assert.ok(ss.onboarding.startBtn.length > 0);
    assert.ok(ss.modal.copyMagicLink.length > 0);
    assert.ok(ss.conflict.loadIncoming.length > 0);
    assert.ok(ss.toasts.welcomeBack('Nadia').includes('Nadia'));
    assert.ok(ss.pwa.installBtn.length > 0);
  }
});

test('Real-Life Brazil Roleplay Simulator: 5 missions, 3 mini-goals, coaching, completion & FB1 sync', () => {
  assert.equal(ROLEPLAY_MISSIONS.length, 5);
  for (const mission of ROLEPLAY_MISSIONS) {
    assert.equal(mission.goals.length, 3, `Mission ${mission.id} must have 3 mini-goals`);
    for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
      assert.ok(mission.subtitle[lang].length > 0);
      assert.ok(mission.openingTranslation[lang].length > 0);
      for (const g of mission.goals) {
        assert.ok(g.label[lang].length > 0);
        assert.ok(g.keywords.length >= 4);
      }
    }
  }

  // Verify 4-language simulator strings
  for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
    const ss = getRoleplaySimStrings(lang);
    assert.ok(ss.sectionTitle.length > 0);
    assert.ok(ss.holdOrTapSpeak.length > 0);
    assert.ok(ss.missionCompleteTitle.length > 0);
  }

  // Test Padaria mission end-to-end across 3 turns + coaching mistake detection
  const padaria = getRoleplayMissionById('sim-padaria');
  const t1 = simulateRoleplayTurnOffline(
    padaria,
    'Bom dia, eu quer dois pães de queijo por favor',
    'beginner',
    'en',
    []
  );
  assert.deepEqual(t1.allCompletedGoalIds, ['pad-1']);
  assert.equal(t1.missionCompleted, false);
  assert.equal(t1.coaching.hasMistake, true);
  assert.ok(t1.coaching.naturalPt.toLowerCase().includes('eu quero'));

  const t2 = simulateRoleplayTurnOffline(
    padaria,
    'Quanto deu tudo?',
    'beginner',
    'en',
    t1.allCompletedGoalIds
  );
  assert.deepEqual(t2.allCompletedGoalIds, ['pad-1', 'pad-2']);
  assert.equal(t2.missionCompleted, false);

  const t3 = simulateRoleplayTurnOffline(
    padaria,
    'Vou pagar no Pix, obrigado!',
    'natural',
    'en',
    t2.allCompletedGoalIds
  );
  assert.deepEqual(t3.allCompletedGoalIds, ['pad-1', 'pad-2', 'pad-3']);
  assert.equal(t3.missionCompleted, true);
  assert.equal(t3.coaching.hasMistake, false);

  // Test Farmácia & Uber coaching rules
  const farmacia = getRoleplayMissionById('sim-farmacia');
  const farmCoach = coachRoleplayMessage('Eu tenho dor de cabeça', farmacia, 'fr');
  assert.equal(farmCoach.hasMistake, true);
  assert.ok(farmCoach.naturalPt.toLowerCase().includes('estou com dor'));

  const uber = getRoleplayMissionById('sim-uber');
  const uberGoals = detectAccomplishedGoals(uber, 'Oi, eu sou do Marrocos e trabalho aqui!', []);
  assert.deepEqual(uberGoals.allCompletedGoalIds, ['uber-1', 'uber-2']);

  // Verify completed simulator missions round-trip cleanly inside FB1-... Sync Code
  const st = createInitialAppState();
  st.onboardingCompleted = true;
  st.profiles.profile_1.name = 'Youssef';
  st.profiles.profile_1.xp = 90;
  st.profiles.profile_1.practiceStats.roleplaySimCompleted = ['sim-padaria', 'sim-pf'];
  const code = encodeProgressSyncCode(st);
  const decoded = decodeProgressSyncCode(code);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.deepEqual(decoded.payload.rm, ['sim-padaria', 'sim-pf']);
    const restored = applySyncedPayloadToState(createInitialAppState(), decoded.payload);
    assert.deepEqual(restored.profiles.profile_1.practiceStats.roleplaySimCompleted, [
      'sim-padaria',
      'sim-pf',
    ]);
  }
});

test('Exam Prep (Celpe-Bras & Naturalization) has 5 oral questions, 6 mini-tasks, 0-5 evaluators, 4-lang i18n, and backward-compatible FB1 sync', () => {
  // 1. Curriculum integrity: 5 oral questions + 6 integrated mini-tasks (3 listening + 3 reading)
  assert.equal(ORAL_INTERVIEW_QUESTIONS.length, 5);
  assert.equal(CELPE_BRAS_MINI_TASKS.length, 6);
  const listeningTasks = CELPE_BRAS_MINI_TASKS.filter((t) => t.kind === 'listening');
  const readingTasks = CELPE_BRAS_MINI_TASKS.filter((t) => t.kind === 'reading');
  assert.equal(listeningTasks.length, 3);
  assert.equal(readingTasks.length, 3);

  for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
    const str = getExamPrepStrings(lang);
    assert.ok(str.topSwitcher.prepTab.length > 0);
    assert.ok(str.oral.reportTitle.length > 0);
    assert.ok(str.tasks.resultTitle.length > 0);
    for (const q of ORAL_INTERVIEW_QUESTIONS) {
      assert.ok(q.topic[lang].length > 0);
      assert.ok(q.tips[lang].length >= 3);
    }
    for (const task of CELPE_BRAS_MINI_TASKS) {
      assert.ok(task.title[lang].length > 0);
      assert.ok(task.instructions[lang].length > 0);
      assert.ok(task.checklist[lang].length >= 3);
    }
  }

  // 2. Band mapping & ranking
  assert.equal(scoreToCelpeBrasBand(1.5), 'Básico');
  assert.equal(scoreToCelpeBrasBand(2.8), 'Intermediário');
  assert.equal(scoreToCelpeBrasBand(3.6), 'Intermediário Superior');
  assert.equal(scoreToCelpeBrasBand(4.5), 'Avançado');
  assert.equal(isHigherCelpeBrasBand('Intermediário', null), true);
  assert.equal(isHigherCelpeBrasBand('Intermediário Superior', 'Intermediário'), true);
  assert.equal(isHigherCelpeBrasBand('Básico', 'Intermediário'), false);

  // 3. Offline Oral Interview evaluator (0-5 rubric + weak spots detection)
  const oralReport = evaluateOralInterviewOffline(
    {
      'oral-1': 'Olá! Eu é do Marrocos e moro no Brasil há dois anos com minha família.',
      'oral-2': 'Durante a semana eu acordo cedo, trabalho e estudo português porque gosto muito do meu bairro.',
      'oral-3': 'Atualmente eu trabalho com vendas e também faço um curso para melhorar meu português.',
      'oral-4': 'O que mais gosto na cultura brasileira é a hospitalidade das pessoas e a comida com feijão.',
      'oral-5': 'Quando tem um imprevisto na Polícia Federal eu mantenho a calma e pretendo conquistar minha naturalização.',
    },
    'en'
  );
  assert.ok(oralReport.scores.comprehension >= 0 && oralReport.scores.comprehension <= 5);
  assert.ok(oralReport.scores.fluency >= 0 && oralReport.scores.fluency <= 5);
  assert.ok(oralReport.scores.grammar >= 0 && oralReport.scores.grammar <= 5);
  assert.ok(oralReport.scores.vocabulary >= 0 && oralReport.scores.vocabulary <= 5);
  assert.equal(oralReport.strengthsFixes.length, 3);
  assert.ok(oralReport.weakSpots.some((w) => w.expectedPt.includes('eu sou')));

  // 4. Offline Mini-Task evaluator (Listening->Writing + Reading->Writing)
  const listenEval = evaluateMiniTaskOffline(
    listeningTasks[0],
    'Oi Sr. Roberto! Obrigado para o aviso sobre a água na quarta-feira. Vou guardar água antes das 9h. A água volta às 14h? Vou fazer o Pix do aluguel até o dia 10 e mando o comprovante.',
    'fr'
  );
  assert.ok(listenEval.taskCompletionScore >= 2.5 && listenEval.taskCompletionScore <= 5);
  assert.ok(listenEval.toneScore >= 2 && listenEval.toneScore <= 5);
  assert.ok(listenEval.correctedPt.includes('obrigado pelo / pela'));
  assert.ok(listenEval.weakSpots.length >= 1);
  assert.equal(countSentences('Frase um. Frase dois! Frase três? Frase quatro.'), 4);

  // 5. Portable Sync round-trip with examPrep (ep field)
  const stateWithPrep = createInitialAppState();
  stateWithPrep.onboardingCompleted = true;
  stateWithPrep.profiles.profile_1.name = 'Amina';
  stateWithPrep.profiles.profile_1.examPrep.bestOralBand = 'Intermediário Superior';
  stateWithPrep.profiles.profile_1.examPrep.completedTaskIds = ['task-listen-1', 'task-read-1'];

  assert.equal(hasMeaningfulLocalProgress(stateWithPrep), true);
  const newCode = encodeProgressSyncCode(stateWithPrep);
  const decodedNew = decodeProgressSyncCode(newCode);
  assert.equal(decodedNew.ok, true);
  if (decodedNew.ok) {
    assert.deepEqual(decodedNew.payload.ep, ['is', ['task-listen-1', 'task-read-1']]);
    const restored = applySyncedPayloadToState(createInitialAppState(), decodedNew.payload);
    assert.equal(restored.profiles.profile_1.examPrep.bestOralBand, 'Intermediário Superior');
    assert.deepEqual(restored.profiles.profile_1.examPrep.completedTaskIds, [
      'task-listen-1',
      'task-read-1',
    ]);
  }

  // 6. Backward compatibility: legacy FB1-... code WITHOUT optional `ep` or `rm` decodes cleanly
  const legacyPayload = {
    n: 'Karim',
    l: 'en',
    g: 15,
    x: 120,
    s: [3, '2026-12-10'],
    m: [['mod-01'], { 'mod-01': 90 }],
    w: [],
    v: [1, 1, 0, 0, 0, 0, []],
    sp: 1,
    p: [[], [], []],
  };
  const legacyEncoded = encodeBase64UrlUtf8(JSON.stringify(legacyPayload));
  const legacyCode = `FB1-${computeChecksum(legacyEncoded)}-${legacyEncoded}`;
  const decodedLegacy = decodeProgressSyncCode(legacyCode);
  assert.equal(decodedLegacy.ok, true);
  if (decodedLegacy.ok) {
    const restoredLegacy = applySyncedPayloadToState(createInitialAppState(), decodedLegacy.payload);
    assert.equal(restoredLegacy.profiles.profile_1.name, 'Karim');
    assert.equal(restoredLegacy.profiles.profile_1.examPrep.bestOralBand, null);
    assert.deepEqual(restoredLegacy.profiles.profile_1.examPrep.completedTaskIds, []);
    assert.equal(restoredLegacy.profiles.profile_1.streetTraps.bestRapidFireScore, 0);
    assert.deepEqual(restoredLegacy.profiles.profile_1.streetTraps.masteredIds, []);
  }
});

test('Street & Traps module has >=25 false friends, >=25 street items across 4 categories, rapid-fire quiz, 4-lang i18n, and FB1 sync', () => {
  assert.ok(FALSE_FRIEND_TRAPS.length >= 25);
  assert.ok(STREET_PORTUGUESE_ITEMS.length >= 25);

  // Verify key requested traps & street expressions exist
  const trapNames = new Set(FALSE_FRIEND_TRAPS.map((t) => t.pt.toLowerCase()));
  for (const required of ['puxar', 'esquisito', 'propina', 'embaraçada', 'balcão', 'pasta', 'presunto', 'apelido', 'oficina', 'borracha', 'copo', 'escritório', 'acordar', 'brincar', 'atender', 'batata', 'largo', 'cena', 'rato', 'tapa', 'salada', 'polvo', 'criança', 'carroça', 'vaga']) {
    assert.equal(trapNames.has(required), true, `Missing required false friend: ${required}`);
  }

  const streetCats = new Set(STREET_PORTUGUESE_ITEMS.map((s) => s.category));
  assert.deepEqual(
    Array.from(streetCats).sort(),
    ['contractions', 'practical', 'reactions', 'social']
  );

  // Verify 4 UI languages have complete copy with zero inline Arabic+Latin mixing in UI labels
  const hasArabic = (str: string) => /[\u0600-\u06FF]/.test(str);
  for (const lang of ['en', 'fr', 'darija', 'pt'] as const) {
    const str = getStreetTrapsStrings(lang);
    assert.ok(str.title.length > 0 && !hasArabic(str.title));
    assert.ok(str.tabs.traps.length > 0 && !hasArabic(str.tabs.traps));
    assert.ok(str.tabs.street.length > 0 && !hasArabic(str.tabs.street));
    assert.ok(str.tabs.quiz.length > 0 && !hasArabic(str.tabs.quiz));
    for (const trap of FALSE_FRIEND_TRAPS) {
      assert.ok(trap.realMeaning[lang].length > 0 && !hasArabic(trap.realMeaning[lang]));
      assert.ok(trap.trapGuess[lang].length > 0 && !hasArabic(trap.trapGuess[lang]));
      assert.ok(trap.darijaAr.length > 0);
    }
    for (const st of STREET_PORTUGUESE_ITEMS) {
      assert.ok(st.meaning[lang].length > 0 && !hasArabic(st.meaning[lang]));
      assert.ok(st.usageNote[lang].length > 0 && !hasArabic(st.usageNote[lang]));
      assert.ok(st.darijaAr.length > 0);
    }
  }

  // Verify rapid-fire quiz generation & combo scoring
  assert.equal(computeComboMultiplier(1), 1);
  assert.equal(computeComboMultiplier(3), 2);
  assert.equal(computeComboMultiplier(6), 3);
  assert.equal(computeQuestionPoints(6), 30);

  for (const mode of ['traps', 'street', 'mixed'] as const) {
    const q = buildRapidFireQuestion(mode, 'en', [], () => 0.25);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctOption));
    assert.ok(q.weakSpotPromptPt.length > 0);
    assert.ok(q.weakSpotExpectedPt.length > 0);
  }

  // Verify portable FB1-... sync round-trip for streetTraps
  const state = createInitialAppState();
  state.onboardingCompleted = true;
  state.profiles.profile_1.name = 'Nadia';
  state.profiles.profile_1.streetTraps.bestRapidFireScore = 180;
  state.profiles.profile_1.streetTraps.masteredIds = ['ff-01', 'sl-01', 'sl-08'];
  state.profiles.profile_1.streetTraps.bookmarkedIds = ['ff-03', 'ff-07'];

  assert.equal(hasMeaningfulLocalProgress(state), true);
  const code = encodeProgressSyncCode(state);
  const decoded = decodeProgressSyncCode(code);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.deepEqual(decoded.payload.st, [180, ['ff-01', 'sl-01', 'sl-08'], ['ff-03', 'ff-07']]);
    const restored = applySyncedPayloadToState(createInitialAppState(), decoded.payload);
    assert.equal(restored.profiles.profile_1.streetTraps.bestRapidFireScore, 180);
    assert.deepEqual(restored.profiles.profile_1.streetTraps.masteredIds, ['ff-01', 'sl-01', 'sl-08']);
    assert.deepEqual(restored.profiles.profile_1.streetTraps.bookmarkedIds, ['ff-03', 'ff-07']);
  }
});

test('Gemini client helpers build valid multi-turn contents and parse fenced JSON safely', () => {
  assert.equal(DEFAULT_GEMINI_MODEL, 'gemini-3.5-flash-lite');

  const turns = buildMultiTurnContents(
    [
      { role: 'npc', text: 'Oi, tudo bem? O que vai levar hoje?' },
      { role: 'user', text: 'Oi! Eu quero dois pães de queijo.' },
      { role: 'assistant', text: 'Mais alguma coisa?' },
    ],
    'Quanto deu tudo?'
  );
  // Opening model turn gets a leading user turn so Gemini receives valid alternating roles
  assert.equal(turns[0].role, 'user');
  assert.equal(turns[1].role, 'model');
  assert.equal(turns[turns.length - 1].role, 'user');
  assert.equal(turns[turns.length - 1].parts[0].text, 'Quanto deu tudo?');

  const parsedRaw = parseGeminiJson<{ ok: boolean; score: number }>('{"ok":true,"score":4.5}');
  assert.deepEqual(parsedRaw, { ok: true, score: 4.5 });

  const parsedFenced = parseGeminiJson<{ replyPt: string }>(
    '```json\n{"replyPt":"Beleza, combinado!"}\n```'
  );
  assert.deepEqual(parsedFenced, { replyPt: 'Beleza, combinado!' });
  assert.equal(parseGeminiJson('not-json'), null);
});

test('Vercel api/gemini.ts handler enforces POST method, server API key, and payload validation', async () => {
  const createMockRes = () => {
    const headers: Record<string, string> = {};
    let statusCode = 200;
    let body: unknown = null;
    return {
      headers,
      get statusCode() {
        return statusCode;
      },
      get body() {
        return body;
      },
      setHeader(k: string, v: string) {
        headers[k] = v;
      },
      status(code: number) {
        statusCode = code;
        return {
          json(payload: unknown) {
            body = payload;
          },
        };
      },
    };
  };

  // 1. Non-POST returns 405 with Allow: POST
  const res405 = createMockRes();
  await geminiProxyHandler({ method: 'GET' }, res405);
  assert.equal(res405.statusCode, 405);
  assert.equal(res405.headers.Allow, 'POST');
  assert.ok(typeof (res405.body as { error?: string })?.error === 'string');

  // 2. Missing GEMINI_API_KEY returns 500
  const savedKey = process.env.GEMINI_API_KEY;
  try {
    delete process.env.GEMINI_API_KEY;
    const res500 = createMockRes();
    await geminiProxyHandler({ method: 'POST', body: { contents: 'Oi!' } }, res500);
    assert.equal(res500.statusCode, 500);
    assert.ok(typeof (res500.body as { error?: string })?.error === 'string');

    // 3. Missing contents returns 400 when key is present
    process.env.GEMINI_API_KEY = 'test-server-key-only';
    const res400Empty = createMockRes();
    await geminiProxyHandler({ method: 'POST', body: { model: 'gemini-2.5-flash' } }, res400Empty);
    assert.equal(res400Empty.statusCode, 400);

    // 4. Invalid model name returns 400
    const res400Model = createMockRes();
    await geminiProxyHandler(
      { method: 'POST', body: { model: '../bad model!', contents: 'Oi!' } },
      res400Model
    );
    assert.equal(res400Model.statusCode, 400);
  } finally {
    if (savedKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = savedKey;
    }
  }
});





