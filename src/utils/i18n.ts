import type { FlashcardCategory, TabId, UiLanguage } from '../types';

export const UI_LANGUAGE_OPTIONS: { id: UiLanguage; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'fr', label: 'Français', short: 'FR' },
  { id: 'darija', label: 'Darija', short: 'DAR' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

export interface UiStrings {
  appSubtitle: string;
  nav: Record<TabId, string>;
  navShort: Record<TabId, string>;
  settings: string;
  settingsAndBackup: string;
  switchProfileAria: string;
  uiLanguageAria: string;
  // Audio
  listen: string;
  listenPhrase: string;
  stop: string;
  speedNormal: string;
  speedSlow: string;
  toggleSpeedAria: string;
  // Display options
  displayOptions: string;
  displayOptionsTitle: string;
  displayOptionsSubtitle: string;
  layerDarijaAr: string;
  layerDarijaLat: string;
  layerMeaningEnFr: string;
  layerPhonetics: string;
  layerFrenchBridge: string;
  // Categories
  allCategories: string;
  categories: Record<FlashcardCategory, string>;
  // Dashboard
  dashboard: {
    kicker: string;
    greeting: (name: string) => string;
    subtitle: string;
    streak: string;
    days: string;
    xp: string;
    xpFull: string;
    exam: string;
    today: string;
    passedDate: string;
    editExamDateAria: string;
    saveExamDateAria: string;
    routineTitle: string;
    routineSubtitle: string;
    modulesDone: (done: number, total: number) => string;
    step1Label: (level: string) => string;
    step1Cta: string;
    step2Label: string;
    step2Title: (sessionSize: number, totalDue: number) => string;
    step2DoneTitle: string;
    step2Cta: string;
    step3Label: string;
    step3Title: string;
    step3Cta: string;
    examPassGoal: string;
    takeMockExam: string;
    readinessTitle: string;
    readinessSubtitle: string;
    aboveGoal: string;
    inProgress: string;
    skills: {
      auditiva: string;
      leitora: string;
      escrita: string;
      oral: string;
    };
    mocksCompleted: string;
    lastScore: string;
    noMocksYet: string;
    passedLabel: string;
    reinforceLabel: string;
    falseFriendTitle: string;
    streetExpressionTitle: string;
    pronunciationLabel: string;
    examplePrefix: string;
  };
  // Curriculum / Path
  path: {
    kicker: string;
    title: string;
    subtitle: string;
    progressLabel: (done: number, total: number) => string;
    completedCount: (done: number, total: number) => string;
    moduleLabel: (num: string) => string;
    completed: string;
    stepsProgress: (done: number) => string;
    backToPath: string;
    tabs: {
      explicacao: string;
      dialogo: string;
      vocabulario: string;
      quiz: string;
    };
    brazilianShortcut: string;
    frenchBridgeTitle: string;
    falseFriendTitle: string;
    tablePt: string;
    tablePronunciation: string;
    tableMeaning: string;
    tableAudio: string;
    myNotesTitle: string;
    noteSaved: string;
    notesPlaceholder: string;
    saveNote: string;
    dialogueTitle: string;
    playFullDialogue: string;
    stopDialogue: string;
    showTranslations: string;
    hideTranslations: string;
    vocabTitle: string;
    vocabHint: string;
    addedToDeck: string;
    addToDeck: string;
    quizTitle: (num: number) => string;
    quizSubtitle: string;
    quizScoreResult: (correct: number, total: number, pct: number, passed: boolean) => string;
    questionOf: (idx: number, total: number) => string;
    qTypeMcq: string;
    qTypeFill: string;
    qTypeOrder: string;
    fillPlaceholder: string;
    check: string;
    checkSentence: string;
    clear: string;
    tapWordsHint: string;
    correctFeedback: string;
    expectedAnswer: (ans: string) => string;
    retryQuiz: string;
    submitQuiz: string;
  };
  // Flashcards
  cards: {
    kicker: (total: number) => string;
    title: string;
    dueInCategory: (due: number, reviewedToday: number) => string;
    modeStudy: string;
    modeBrowse: string;
    addPhrase: string;
    sessionCapLabel: string;
    cardsPerSession: (n: number) => string;
    studyDirectionLabel: string;
    directions: {
      'pt-to-meaning': string;
      'meaning-to-pt': string;
      'audio-only': string;
    };
    directionHints: {
      'pt-to-meaning': string;
      'meaning-to-pt': string;
      'audio-only': string;
    };
    cardProgress: (current: number, total: number) => string;
    priorityQueued: string;
    customBadge: string;
    falseFriendWarning: string;
    audioOnlyPrompt: string;
    meaningPrompt: string;
    showAnswer: string;
    spacebarHint: string;
    hidePhonetics: string;
    showPhonetics: string;
    realExample: string;
    frenchBridgePrefix: string;
    howWellRemembered: string;
    ratings: {
      again: string;
      hard: string;
      good: string;
      easy: string;
    };
    sessionCompleteTitle: string;
    sessionCompleteSubtitle: (reviewed: number, xp: number) => string;
    remainingDue: (remaining: number) => string;
    startAnotherSession: string;
    allCaughtUpTitle: string;
    allCaughtUpSubtitle: string;
    practiceAllAnyway: (count: number) => string;
    searchPlaceholder: string;
    modalTitle: string;
    fieldPt: string;
    fieldDarijaLat: string;
    fieldDarijaAr: string;
    fieldMeaningEn: string;
    fieldCategory: string;
    fieldPhonetic: string;
    fieldFrenchBridge: string;
    fieldExample: string;
    validationError: string;
    cancel: string;
    saveCard: string;
  };
  // Practice Lab
  practice: {
    kicker: string;
    title: string;
    statsLine: (listen: number, match: number, builder: number, dict: number, spk: number, rpDone: number, rpTotal: number) => string;
    modes: {
      listen: string;
      match: string;
      builder: string;
      ditado: string;
      fala: string;
      situacoes: string;
    };
    // Listen & Pick
    listenTitle: string;
    listenSubtitle: string;
    listenPrompt: string;
    listenPlayCta: string;
    listenScore: (correct: number, total: number, streak: number) => string;
    listenCorrect: string;
    listenWrong: string;
    nextQuestion: string;
    // Match Pairs
    matchTitle: string;
    matchSubtitle: string;
    matchTip: string;
    matchTime: string;
    matchStreak: string;
    matchMistakes: string;
    matchColPt: string;
    matchColMeaning: string;
    matchRoundComplete: string;
    matchRoundSummary: (secs: number, mistakes: number) => string;
    newRound: string;
    // Sentence Builder
    builderTitle: string;
    builderSubtitle: string;
    builderPrompt: string;
    builderDropPlaceholder: string;
    builderCheck: string;
    builderPerfect: string;
    builderTryAgain: string;
    builderCorrectOrder: string;
    builderNext: string;
    // Dictation
    dictationOf: (idx: number, total: number) => string;
    dictationTitle: string;
    dictationWordBank: string;
    dictationTyping: string;
    dictationAudioPrompt: string;
    dictationPlayCta: string;
    dictationShowHint: string;
    dictationHideHint: string;
    dictationChipsPlaceholder: string;
    dictationTypePlaceholder: string;
    dictationClear: string;
    dictationVerify: string;
    dictationNext: string;
    dictationExact: string;
    dictationAccuracy: (pct: number) => string;
    dictationWordByWord: string;
    dictationFullSentence: string;
    // Speaking
    speakingOf: (idx: number, total: number) => string;
    speakingFocus: string;
    speakingTitle: string;
    speakingPlayModel: string;
    speakingTipLabel: string;
    speakingStartMic: string;
    speakingStopMic: string;
    speakingNext: string;
    speakingUnsupported: string;
    speakingTranscriptLabel: string;
    speakingListeningPlaceholder: string;
    speakingInputPlaceholder: string;
    speakingEvaluate: string;
    speakingSimilarity: (pct: number) => string;
    speakingGreat: string;
    speakingGood: string;
    speakingRetry: string;
    speakingReinforce: string;
    // Roleplays
    roleplaySelectTitle: string;
    roleplayCompleted: string;
    roleplayInteractiveLabel: string;
    roleplayRestart: string;
    roleplayYourAnswer: string;
    roleplayNatural: string;
    roleplayAcceptable: string;
    roleplayTrap: string;
    roleplayFinishedTitle: string;
    roleplayFinishedBody: (title: string) => string;
    roleplayPracticeAgain: string;
    roleplayChoosePrompt: string;
  };
  // Survival Phrasebook
  phrasebook: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterFavorites: string;
    filterQueued: string;
    favoritesCount: (n: number) => string;
    queuedCount: (n: number) => string;
    saveFavorite: string;
    savedFavorite: string;
    addToQueue: string;
    inQueue: string;
    goToStudyQueue: (n: number) => string;
    noResults: string;
    phraseCount: (shown: number, total: number) => string;
  };
  // MEC Exam
  exam: {
    kicker: string;
    title: string;
    subtitle: string;
    partsSummary: [string, string, string, string];
    bestScore: (best: number, passed: boolean) => string;
    notTakenYet: string;
    startMock: string;
    historyTitle: (count: number) => string;
    noHistory: (name: string) => string;
    colExam: string;
    colListening: string;
    colReading: string;
    colWriting: string;
    colOral: string;
    colTotal: string;
    colStatus: string;
    statusPass: string;
    statusFail: string;
    exit: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    part1Title: string;
    part1Hint: string;
    playsUsed: (used: number) => string;
    playAudio: string;
    limitReached: string;
    nextPart2: string;
    part2Title: string;
    part2Hint: string;
    backPart1: string;
    nextPart3: string;
    part3Title: string;
    yourEssayLabel: string;
    wordCount: (count: number, min: number, max: number) => string;
    essayPlaceholder: string;
    checklistTitle: string;
    showModel: string;
    hideModel: string;
    aiCorrectBtn: string;
    aiCorrectLoading: string;
    aiMinCharsError: string;
    aiOfflineError: string;
    modelAnswerTitle: string;
    aiFeedbackTitle: string;
    aiCorrectedVersion: string;
    rubricTitle: string;
    backPart2: string;
    nextPart4: string;
    part4Title: string;
    part4Hint: string;
    oralSelfScore: string;
    questionNum: (i: number, total: number) => string;
    listenExaminer: string;
    suggestedPoints: string;
    recordAnswer: string;
    stopRecording: string;
    showSample: string;
    hideSample: string;
    sampleAnswerLabel: string;
    selfScorePrompt: string;
    backPart3: string;
    finishExam: string;
    resultsPassedBanner: string;
    resultsFailedBanner: string;
    minScoreNote: string;
    backToExams: string;
    retakeExam: string;
    wrongAnswersTitle: (count: number) => string;
    allCorrectCongrats: string;
    partLabel: string;
    yourChoice: string;
    correctChoice: string;
    unanswered: string;
    micUnsupported: string;
    micDenied: string;
  };
  // Settings Modal
  settingsModal: {
    title: string;
    closeAria: string;
    uiLangSection: string;
    displaySection: string;
    profilesSection: string;
    profile1Label: string;
    profile2Label: string;
    saveNames: string;
    namesSavedMsg: string;
    backupSection: string;
    backupDesc: string;
    exportJson: string;
    importJson: string;
    exportSuccess: string;
    importSuccess: string;
    fileReadError: string;
    offlineTitle: string;
    offlineDesc: string;
  };
}

const EN: UiStrings = {
  appSubtitle: 'Moroccan Darija → Brazilian Portuguese (pt-BR)',
  nav: {
    hoje: 'Today',
    trilha: 'Path',
    cards: 'Flashcards',
    pratica: 'Practice',
    converse: 'Tutor',
    phrasebook: 'Phrasebook',
    exame: 'Exam',
  },
  navShort: {
    hoje: 'Today',
    trilha: 'Path',
    cards: 'Cards',
    pratica: 'Practice',
    converse: 'Tutor',
    phrasebook: 'Phrases',
    exame: 'Exam',
  },
  settings: 'Settings',
  settingsAndBackup: 'Settings & Backup',
  switchProfileAria: 'Switch couple learner profile',
  uiLanguageAria: 'Select interface language',
  listen: 'Listen',
  listenPhrase: 'Listen to phrase',
  stop: 'Stop',
  speedNormal: '1.0x Normal',
  speedSlow: '0.75x Slow',
  toggleSpeedAria: 'Toggle speech speed',
  displayOptions: 'Display Options',
  displayOptionsTitle: 'Helper Layers',
  displayOptionsSubtitle: 'Toggle which translation & pronunciation helpers appear while you study.',
  layerDarijaAr: 'Darija — Arabic Script (العربية)',
  layerDarijaLat: 'Darija — Latin (3arbiya)',
  layerMeaningEnFr: 'English / French Meaning',
  layerPhonetics: 'Pronunciation Guide (Phonetics)',
  layerFrenchBridge: 'French Bridge & False Friends',
  allCategories: 'All Categories',
  categories: {
    Survival: 'Survival',
    'Supermarket & Food': 'Supermarket & Food',
    'Health & Pharmacy': 'Health & Pharmacy',
    'Polícia Federal & Docs': 'Police & Docs',
    'Banking & Business': 'Banking & Business',
    'Verbs & Connectors': 'Verbs & Connectors',
    'Street Slang': 'Street Slang',
    'False Friends (FR vs. PT)': 'False Friends (FR/PT)',
  },
  dashboard: {
    kicker: 'MEC Naturalization Prep · Portaria MJSP nº 623/2020',
    greeting: (name) => `Hello, ${name}! Ready to practice?`,
    subtitle: '15 calm minutes a day builds real Brazilian Portuguese fluency for daily life and the MEC exam.',
    streak: 'Streak',
    days: 'days',
    xp: 'XP',
    xpFull: 'Total XP',
    exam: 'Exam',
    today: 'Today',
    passedDate: 'Passed',
    editExamDateAria: 'Edit target MEC exam date',
    saveExamDateAria: 'Save target exam date',
    routineTitle: "Today's 15-Minute Routine",
    routineSubtitle: '3 quick daily steps · 5 minutes each',
    modulesDone: (d, t) => `${d}/${t} modules completed`,
    step1Label: (lvl) => `Step 1 · Next lesson (${lvl})`,
    step1Cta: 'Open lesson',
    step2Label: 'Step 2 · Daily SRS flashcard session',
    step2Title: (cap, due) => `Review ${Math.min(cap, due)} cards today (${due} total due)`,
    step2DoneTitle: 'All due flashcards reviewed today!',
    step2Cta: 'Start session',
    step3Label: 'Step 3 · Active mini-drill',
    step3Title: 'Listen & Pick, Match Pairs, or Roleplay',
    step3Cta: 'Practice now',
    examPassGoal: 'MEC passing threshold: 24/40 points (60%)',
    takeMockExam: 'Take MEC Mock Exam',
    readinessTitle: 'MEC Exam Readiness',
    readinessSubtitle: '4 official assessed skills',
    aboveGoal: 'Above 60% target',
    inProgress: 'Building up',
    skills: {
      auditiva: 'Listening Comprehension',
      leitora: 'Reading Comprehension',
      escrita: 'Written Expression',
      oral: 'Oral Interview',
    },
    mocksCompleted: 'Mock exams completed:',
    lastScore: 'Latest:',
    noMocksYet: 'No mock exams yet',
    passedLabel: 'Passed',
    reinforceLabel: 'Keep practicing',
    falseFriendTitle: 'False Friend of the Day (FR vs. PT)',
    streetExpressionTitle: 'Brazilian Street Expression of the Day',
    pronunciationLabel: 'Pronunciation:',
    examplePrefix: 'Example:',
  },
  path: {
    kicker: 'Structured MEC Curriculum · A1 → B1',
    title: 'Learning Path (12 Modules)',
    subtitle: '4 progressive phases from everyday spoken Brazilian Portuguese to the in-person naturalization exam.',
    progressLabel: (d, t) => `Progress: ${d} / ${t} modules`,
    completedCount: (d, t) => `${d}/${t} completed`,
    moduleLabel: (num) => `Module ${num}`,
    completed: 'Completed',
    stepsProgress: (done) => `${done}/4 steps`,
    backToPath: 'Back to Path',
    tabs: {
      explicacao: 'Guide',
      dialogo: 'Dialogue',
      vocabulario: 'Vocabulary',
      quiz: 'Quiz',
    },
    brazilianShortcut: 'Spoken Brazilian Shortcut',
    frenchBridgeTitle: 'French Bridge',
    falseFriendTitle: 'False Friend Warning (FR vs. PT)',
    tablePt: 'Portuguese (pt-BR)',
    tablePronunciation: 'Pronunciation',
    tableMeaning: 'Meaning',
    tableAudio: 'Audio',
    myNotesTitle: 'My Personal Notes for this Module',
    noteSaved: 'Note saved!',
    notesPlaceholder: 'Write questions, daily life examples, or phrases to remember...',
    saveNote: 'Save note',
    dialogueTitle: 'Real Brazilian Dialogue',
    playFullDialogue: 'Play Full Dialogue',
    stopDialogue: 'Stop Dialogue',
    showTranslations: 'Show Translations',
    hideTranslations: 'Hide Translations',
    vocabTitle: 'Key Module Vocabulary',
    vocabHint: 'Add words to your personal SRS deck in one tap',
    addedToDeck: 'Added to My SRS Deck',
    addToDeck: 'Add to My SRS Deck',
    quizTitle: (num) => `Module ${num} Quiz`,
    quizSubtitle: 'Score at least 70% to complete this module and earn +50 XP.',
    quizScoreResult: (c, t, p, pass) =>
      `Score: ${c}/${t} (${p}%) · ${pass ? 'Module Completed!' : 'Try again (70% needed)'}`,
    questionOf: (i, t) => `Question ${i} of ${t}`,
    qTypeMcq: 'Multiple choice',
    qTypeFill: 'Fill in the blank',
    qTypeOrder: 'Build the sentence',
    fillPlaceholder: 'Type the Portuguese word...',
    check: 'Check',
    checkSentence: 'Check sentence',
    clear: 'Clear',
    tapWordsHint: 'Tap the words below in the right order...',
    correctFeedback: 'Correct! Great job!',
    expectedAnswer: (ans) => `Expected answer: "${ans}"`,
    retryQuiz: 'Retry Quiz',
    submitQuiz: 'Finish & Save Score',
  },
  cards: {
    kicker: (t) => `Spaced Repetition (SRS) · ${t} cards in deck`,
    title: 'Smart Flashcards',
    dueInCategory: (due, rev) => `${due} due in this filter · ${rev} reviewed today`,
    modeStudy: 'Study Session',
    modeBrowse: 'Browse All',
    addPhrase: 'Add Phrase',
    sessionCapLabel: 'Session size:',
    cardsPerSession: (n) => `${n} cards`,
    studyDirectionLabel: 'Direction:',
    directions: {
      'pt-to-meaning': 'PT → Understand',
      'meaning-to-pt': 'Meaning → Speak PT',
      'audio-only': 'Audio Only',
    },
    directionHints: {
      'pt-to-meaning': 'See & hear Brazilian Portuguese, then recall its meaning.',
      'meaning-to-pt': 'Read the meaning, say the Brazilian Portuguese out loud, then check.',
      'audio-only': 'Pure listening drill: Portuguese text stays hidden until you reveal.',
    },
    cardProgress: (cur, tot) => `Card ${cur} of ${tot}`,
    priorityQueued: "In Today's Queue",
    customBadge: 'Custom',
    falseFriendWarning: 'Watch out: FR/PT False Friend',
    audioOnlyPrompt: 'Listen carefully and recall the phrase & meaning',
    meaningPrompt: 'How do you say this in Brazilian Portuguese?',
    showAnswer: 'Show Answer',
    spacebarHint: 'Press Spacebar to flip',
    hidePhonetics: 'Hide phonetics',
    showPhonetics: 'Show phonetics',
    realExample: 'Real Brazilian example',
    frenchBridgePrefix: 'French Bridge:',
    howWellRemembered: 'How well did you remember this? (Keys 1–4)',
    ratings: {
      again: 'Again',
      hard: 'Hard',
      good: 'Good',
      easy: 'Easy',
    },
    sessionCompleteTitle: 'Daily Session Complete!',
    sessionCompleteSubtitle: (rev, xp) => `You reviewed ${rev} cards and earned +${xp} XP. Calm consistency wins!`,
    remainingDue: (rem) => `${rem} more cards due in this category whenever you want extra practice.`,
    startAnotherSession: 'Start Another Session',
    allCaughtUpTitle: 'All caught up in this category!',
    allCaughtUpSubtitle: 'You have reviewed every due card here. Come back tomorrow or review freely.',
    practiceAllAnyway: (c) => `Review all ${c} cards anyway`,
    searchPlaceholder: 'Search in Portuguese, English, French, or Darija...',
    modalTitle: 'Add Custom Phrase to SRS',
    fieldPt: 'Brazilian Portuguese phrase *',
    fieldDarijaLat: 'Darija (Latin transliteration) *',
    fieldDarijaAr: 'Darija (Arabic script - optional)',
    fieldMeaningEn: 'English / French meaning (optional)',
    fieldCategory: 'Category',
    fieldPhonetic: 'Pronunciation hint (optional)',
    fieldFrenchBridge: 'French Bridge / False Friend note (optional)',
    fieldExample: 'Example sentence in Portuguese (optional)',
    validationError: 'Please fill in at least the Portuguese phrase and its Darija or English meaning.',
    cancel: 'Cancel',
    saveCard: 'Save to Deck',
  },
  practice: {
    kicker: 'Active Practice Lab',
    title: 'Daily Listening, Recall & Conversation Drills',
    statsLine: (l, m, b, d, s, rDone, rTot) =>
      `${l} audio quizzes · ${m} match rounds · ${b} sentence builds · ${d} dictations · ${s} speaking · ${rDone}/${rTot} roleplays`,
    modes: {
      listen: 'Listen & Pick',
      match: 'Match Pairs',
      builder: 'Sentence Builder',
      ditado: 'Dictation',
      fala: 'Speaking Coach',
      situacoes: 'Roleplays (5)',
    },
    listenTitle: 'Listen & Pick (Audio Quiz)',
    listenSubtitle: 'Hear authentic pt-BR audio without text and pick the right meaning — perfect for Day 1 beginners.',
    listenPrompt: 'Tap Listen, then choose the matching meaning:',
    listenPlayCta: 'Play Audio',
    listenScore: (c, t, st) => `Score: ${c}/${t} · Streak: ${st}`,
    listenCorrect: 'Spot on! You understood it by ear.',
    listenWrong: 'Not quite — listen again and check the phrase below:',
    nextQuestion: 'Next Phrase',
    matchTitle: 'Match Pairs (Speed Recall)',
    matchSubtitle: 'Tap a Brazilian Portuguese phrase (plays audio!) and match it with its meaning.',
    matchTip: 'Tap any Portuguese phrase on the left, then its meaning on the right.',
    matchTime: 'Time',
    matchStreak: 'Streak',
    matchMistakes: 'Mistakes',
    matchColPt: 'Brazilian Portuguese (tap for audio)',
    matchColMeaning: 'Meaning',
    matchRoundComplete: 'Round Cleared! Great speed recall!',
    matchRoundSummary: (secs, mis) => `Finished in ${secs}s with ${mis} mistake${mis === 1 ? '' : 's'} (+20 XP).`,
    newRound: 'Play New Round',
    builderTitle: 'Sentence Builder (Word Blocks)',
    builderSubtitle: 'Read the practical meaning and tap the scrambled Portuguese word tiles in natural Brazilian order.',
    builderPrompt: 'Build this sentence in Brazilian Portuguese:',
    builderDropPlaceholder: 'Tap word blocks below to build the sentence...',
    builderCheck: 'Check Sentence',
    builderPerfect: 'Natural Brazilian sentence! +15 XP',
    builderTryAgain: 'Almost there! Check the word order below:',
    builderCorrectOrder: 'Natural Brazilian order:',
    builderNext: 'Next Sentence',
    dictationOf: (i, t) => `Dictation ${i} of ${t}`,
    dictationTitle: 'Listen to pt-BR and rebuild what you hear',
    dictationWordBank: 'Word Bank (Easy)',
    dictationTyping: 'Typing (Hard)',
    dictationAudioPrompt: 'Listen at Normal (1.0x) or Slow (0.75x) speed',
    dictationPlayCta: 'Play Dictation',
    dictationShowHint: 'Need a hint? Show meaning',
    dictationHideHint: 'Hide meaning hint',
    dictationChipsPlaceholder: 'Tap the word blocks below in the order you heard...',
    dictationTypePlaceholder: 'Type exactly what you heard in Portuguese...',
    dictationClear: 'Clear',
    dictationVerify: 'Check Answer',
    dictationNext: 'Next',
    dictationExact: 'Perfect! 100% accurate!',
    dictationAccuracy: (pct) => `Accuracy: ${pct}%`,
    dictationWordByWord: 'Word-by-word diff',
    dictationFullSentence: 'Full phrase:',
    speakingOf: (i, t) => `Speaking Drill ${i} of ${t}`,
    speakingFocus: 'Focus:',
    speakingTitle: 'Listen to the model and speak out loud (pt-BR)',
    speakingPlayModel: 'Play Model',
    speakingTipLabel: 'Pronunciation Tip:',
    speakingStartMic: 'Speak Now (pt-BR)',
    speakingStopMic: 'Stop Recording',
    speakingNext: 'Next Phrase',
    speakingUnsupported:
      'Your browser does not support automatic SpeechRecognition. Listen to the model, practice out loud, and optionally type what you said below to test word matching.',
    speakingTranscriptLabel: 'Captured speech (or type manually to test matching):',
    speakingListeningPlaceholder: 'Listening to your Portuguese...',
    speakingInputPlaceholder: 'Your spoken words appear here...',
    speakingEvaluate: 'Check Pronunciation',
    speakingSimilarity: (pct) => `Match score: ${pct}%`,
    speakingGreat: 'Excellent Brazilian pronunciation!',
    speakingGood: 'Very clear and understandable!',
    speakingRetry: 'Try repeating the highlighted words a bit slower.',
    speakingReinforce: 'Words to practice:',
    roleplaySelectTitle: 'Choose a real-life Brazil scenario',
    roleplayCompleted: 'Completed',
    roleplayInteractiveLabel: 'Interactive Roleplay',
    roleplayRestart: 'Restart',
    roleplayYourAnswer: 'Your response:',
    roleplayNatural: 'Natural in Brazil!',
    roleplayAcceptable: 'Acceptable / Understood',
    roleplayTrap: 'Watch out / Common trap',
    roleplayFinishedTitle: 'Roleplay Completed! (+30 XP)',
    roleplayFinishedBody: (title) =>
      `You completed "${title}". Replay to explore other branches or try another scenario.`,
    roleplayPracticeAgain: 'Practice Again',
    roleplayChoosePrompt: 'Choose how to respond:',
  },
  phrasebook: {
    kicker: 'Real-Life Brazil Reference',
    title: 'Survival Phrasebook',
    subtitle: 'Instant search across 106+ everyday Brazilian phrases with 1-tap audio, favorites, and study queue.',
    searchPlaceholder: 'Search phrases (e.g., Pix, pharmacy, water, police, fever)...',
    filterAll: 'All Phrases',
    filterFavorites: 'Favorites',
    filterQueued: "Today's Queue",
    favoritesCount: (n) => `${n} saved`,
    queuedCount: (n) => `${n} in queue`,
    saveFavorite: 'Save',
    savedFavorite: 'Saved',
    addToQueue: "Add to Today's Queue",
    inQueue: "In Today's Queue",
    goToStudyQueue: (n) => `Study Queue (${n})`,
    noResults: 'No phrases match your search or filter. Try clearing the search box.',
    phraseCount: (s, t) => `Showing ${s} of ${t} phrases`,
  },
  exam: {
    kicker: 'Official Mock Exam · Portaria MJSP nº 623/2020',
    title: 'MEC In-Person Naturalization Exam',
    subtitle: '4 parts (10 points each · 40 points total · 15 min per part). Minimum passing score: 24/40 (60%).',
    partsSummary: [
      '1. Listening — 2 Brazilian audio passages (max 2 plays) · 10 questions (10 pts)',
      '2. Reading — 3 authentic Brazilian texts · 10 questions (10 pts)',
      '3. Writing — 80–150 word response + offline rubric / optional AI feedback (10 pts)',
      '4. Oral Interview — 5 examiner questions with audio recording & self-rating (10 pts)',
    ],
    bestScore: (b, pass) => `Best score: ${b}/40 (${pass ? 'Passed' : 'Keep practicing'})`,
    notTakenYet: 'Not taken yet',
    startMock: 'Start Mock Exam',
    historyTitle: (c) => `Mock Exam History (${c})`,
    noHistory: (n) => `No completed mock exams yet for ${n}. Start with Mock Exam 01 to measure your readiness!`,
    colExam: 'Mock Exam',
    colListening: 'Listening',
    colReading: 'Reading',
    colWriting: 'Writing',
    colOral: 'Oral',
    colTotal: 'Total',
    colStatus: 'Status',
    statusPass: 'PASSED',
    statusFail: 'REVIEW',
    exit: 'Exit',
    step1: '1. Listening',
    step2: '2. Reading',
    step3: '3. Writing',
    step4: '4. Oral',
    part1Title: 'Part 1 — Listening Comprehension (10 pts)',
    part1Hint: 'Just like the official MEC exam, each audio passage can be played at most 2 times.',
    playsUsed: (u) => `Plays: ${u}/2`,
    playAudio: 'Play Audio',
    limitReached: 'Limit (2/2)',
    nextPart2: 'Continue to Part 2: Reading',
    part2Title: 'Part 2 — Reading Comprehension (10 pts)',
    part2Hint: 'Read the 3 authentic Brazilian texts below carefully and answer all 10 questions.',
    backPart1: 'Back: Listening',
    nextPart3: 'Continue to Part 3: Writing',
    part3Title: 'Part 3 — Written Expression (10 pts)',
    yourEssayLabel: 'Your written response in Brazilian Portuguese:',
    wordCount: (c, min, max) => `${c} words (target: ${min}–${max})`,
    essayPlaceholder: 'Write your response in Portuguese here...',
    checklistTitle: 'Pre-submission checklist',
    showModel: 'Compare with Model Answer',
    hideModel: 'Hide Model Answer',
    aiCorrectBtn: 'Check with AI Tutor (Optional)',
    aiCorrectLoading: 'Checking with AI Tutor...',
    aiMinCharsError: 'Write at least 20 characters before requesting AI Tutor feedback.',
    aiOfflineError: 'AI Tutor server unavailable right now. Use the offline self-grading rubric below to finish your exam.',
    modelAnswerTitle: 'Model 10/10 MEC Answer',
    aiFeedbackTitle: 'AI Tutor Feedback',
    aiCorrectedVersion: 'Corrected Portuguese version:',
    rubricTitle: 'Offline Self-Grading Rubric (0–10 pts)',
    backPart2: 'Back: Reading',
    nextPart4: 'Continue to Part 4: Oral Interview',
    part4Title: 'Part 4 — Oral Interview (10 pts)',
    part4Hint: 'Listen to each examiner question, record your answer (or speak out loud), and score 0–2 points per question.',
    oralSelfScore: 'Oral Self-Score:',
    questionNum: (i, t) => `Question ${i} of ${t}`,
    listenExaminer: 'Listen to Examiner',
    suggestedPoints: 'Suggested talking points:',
    recordAnswer: 'Record Answer',
    stopRecording: 'Stop Recording',
    showSample: 'Show Sample Answer',
    hideSample: 'Hide Sample Answer',
    sampleAnswerLabel: 'Sample Brazilian Portuguese answer:',
    selfScorePrompt: 'Self-assessment (0–2 pts):',
    backPart3: 'Back: Writing',
    finishExam: 'Finish & Grade Mock Exam',
    resultsPassedBanner: 'PASSED MEC MOCK EXAM!',
    resultsFailedBanner: 'BELOW PASSING THRESHOLD (24/40) — KEEP PRACTICING',
    minScoreNote: 'minimum 60% / 24 pts',
    backToExams: 'Back to Mock Exams',
    retakeExam: 'Retake This Exam',
    wrongAnswersTitle: (c) => `Review Missed Questions (${c})`,
    allCorrectCongrats: 'Congratulations! You answered every Listening and Reading question correctly!',
    partLabel: 'Section:',
    yourChoice: 'Your answer:',
    correctChoice: 'Correct answer:',
    unanswered: 'Not answered',
    micUnsupported: 'Audio recording is not supported in this browser. Practice speaking aloud and score yourself below.',
    micDenied: 'Microphone access was denied. Check browser permissions or practice aloud directly.',
  },
  settingsModal: {
    title: 'Settings & Backup',
    closeAria: 'Close settings',
    uiLangSection: 'Interface Language',
    displaySection: 'Helper Layers (for current learner)',
    profilesSection: 'Couple Learner Profiles (Separate Progress)',
    profile1Label: 'Profile 1 Name',
    profile2Label: 'Profile 2 Name',
    saveNames: 'Save Profile Names',
    namesSavedMsg: 'Profile names updated!',
    backupSection: 'Local Backup (Export / Import JSON)',
    backupDesc: 'All XP, streaks, SRS cards, favorites, notes, and mock exams are saved offline on this device. Export JSON to move between phone and computer.',
    exportJson: 'Export JSON Backup',
    importJson: 'Import JSON Backup',
    exportSuccess: 'JSON backup downloaded!',
    importSuccess: 'Progress restored from JSON backup!',
    fileReadError: 'Could not read the selected file.',
    offlineTitle: '100% Offline Ready + Optional AI Tutor',
    offlineDesc: 'Every lesson, pt-BR audio, SRS deck, practice game, phrasebook, and MEC mock exam works completely offline without any API key.',
  },
};

const FR: UiStrings = {
  appSubtitle: 'Darija Marocaine → Portugais Brésilien (pt-BR)',
  nav: {
    hoje: "Aujourd'hui",
    trilha: 'Parcours',
    cards: 'Cartes SRS',
    pratica: 'Pratique',
    converse: 'Tuteur',
    phrasebook: 'Phrases',
    exame: 'Examen',
  },
  navShort: {
    hoje: 'Accueil',
    trilha: 'Parcours',
    cards: 'Cartes',
    pratica: 'Pratique',
    converse: 'Tuteur',
    phrasebook: 'Phrases',
    exame: 'Examen',
  },
  settings: 'Paramètres',
  settingsAndBackup: 'Paramètres & Sauvegarde',
  switchProfileAria: 'Changer de profil apprenant',
  uiLanguageAria: "Choisir la langue de l'interface",
  listen: 'Écouter',
  listenPhrase: 'Écouter la phrase',
  stop: 'Arrêter',
  speedNormal: '1.0x Normal',
  speedSlow: '0.75x Lent',
  toggleSpeedAria: 'Changer la vitesse audio',
  displayOptions: 'Affichage',
  displayOptionsTitle: "Couches d'aide",
  displayOptionsSubtitle: "Activez ou masquez les aides de traduction et de prononciation pendant l'étude.",
  layerDarijaAr: 'Darija — Écriture arabe (العربية)',
  layerDarijaLat: 'Darija — Latin (3arbiya)',
  layerMeaningEnFr: 'Traduction Français / Anglais',
  layerPhonetics: 'Guide de prononciation (Phonétique)',
  layerFrenchBridge: 'Pont Français & Faux Amis',
  allCategories: 'Toutes les catégories',
  categories: {
    Survival: 'Survie',
    'Supermarket & Food': 'Marché & Cuisine',
    'Health & Pharmacy': 'Santé & Pharmacie',
    'Polícia Federal & Docs': 'Police & Papiers',
    'Banking & Business': 'Banque & Travail',
    'Verbs & Connectors': 'Verbes & Connecteurs',
    'Street Slang': 'Expressions Brésiliennes',
    'False Friends (FR vs. PT)': 'Faux Amis (FR/PT)',
  },
  dashboard: {
    kicker: 'Préparation Examen MEC · Portaria MJSP nº 623/2020',
    greeting: (name) => `Bonjour, ${name} ! Prêt(e) à pratiquer ?`,
    subtitle: '15 minutes calmes par jour suffisent pour parler portugais au Brésil et réussir le MEC.',
    streak: 'Série',
    days: 'jours',
    xp: 'XP',
    xpFull: 'Points XP',
    exam: 'Examen',
    today: "Aujourd'hui",
    passedDate: 'Passé',
    editExamDateAria: "Modifier la date cible de l'examen MEC",
    saveExamDateAria: 'Enregistrer la date cible',
    routineTitle: 'Routine de 15 Minutes du Jour',
    routineSubtitle: '3 étapes simples · 5 minutes chacune',
    modulesDone: (d, t) => `${d}/${t} modules terminés`,
    step1Label: (lvl) => `Étape 1 · Prochaine leçon (${lvl})`,
    step1Cta: 'Ouvrir la leçon',
    step2Label: 'Étape 2 · Session SRS du jour',
    step2Title: (cap, due) => `Réviser ${Math.min(cap, due)} cartes aujourd'hui (${due} à revoir)`,
    step2DoneTitle: 'Toutes les cartes du jour sont révisées !',
    step2Cta: 'Lancer la session',
    step3Label: 'Étape 3 · Mini-exercice actif',
    step3Title: 'Écoute & Choix, Paires ou Mise en situation',
    step3Cta: 'Pratiquer',
    examPassGoal: "Seuil de réussite MEC : 24/40 points (60%)",
    takeMockExam: 'Faire un Examen Blanc MEC',
    readinessTitle: "Préparation à l'Examen MEC",
    readinessSubtitle: '4 compétences officielles évaluées',
    aboveGoal: 'Au-dessus de 60%',
    inProgress: 'En progression',
    skills: {
      auditiva: 'Compréhension Orale',
      leitora: 'Compréhension Écrite',
      escrita: 'Expression Écrite',
      oral: 'Entretien Oral',
    },
    mocksCompleted: 'Examens blancs réalisés :',
    lastScore: 'Dernier :',
    noMocksYet: 'Aucun examen blanc encore',
    passedLabel: 'Réussi',
    reinforceLabel: 'À renforcer',
    falseFriendTitle: 'Faux Ami du Jour (FR vs. PT)',
    streetExpressionTitle: 'Expression Brésilienne du Jour',
    pronunciationLabel: 'Prononciation :',
    examplePrefix: 'Exemple :',
  },
  path: {
    kicker: 'Programme Structuré MEC · A1 → B1',
    title: 'Parcours FalaBrasil (12 Modules)',
    subtitle: '4 phases progressives du portugais parlé au Brésil jusqu’à l’examen présentiel de naturalisation.',
    progressLabel: (d, t) => `Progrès : ${d} / ${t} modules`,
    completedCount: (d, t) => `${d}/${t} terminés`,
    moduleLabel: (num) => `Module ${num}`,
    completed: 'Terminé',
    stepsProgress: (done) => `${done}/4 étapes`,
    backToPath: 'Retour au Parcours',
    tabs: {
      explicacao: 'Cours',
      dialogo: 'Dialogue',
      vocabulario: 'Vocabulaire',
      quiz: 'Quiz',
    },
    brazilianShortcut: 'Raccourci du Portugais Parlé au Brésil',
    frenchBridgeTitle: 'Pont Français',
    falseFriendTitle: 'Attention Faux Ami (FR vs. PT)',
    tablePt: 'Portugais (pt-BR)',
    tablePronunciation: 'Prononciation',
    tableMeaning: 'Sens',
    tableAudio: 'Audio',
    myNotesTitle: 'Mes Notes Personnelles sur ce Module',
    noteSaved: 'Note enregistrée !',
    notesPlaceholder: 'Écrivez vos questions ou exemples du quotidien...',
    saveNote: 'Enregistrer',
    dialogueTitle: 'Dialogue Réel au Brésil',
    playFullDialogue: 'Écouter tout le dialogue',
    stopDialogue: 'Arrêter',
    showTranslations: 'Afficher les traductions',
    hideTranslations: 'Masquer les traductions',
    vocabTitle: 'Vocabulaire Clé du Module',
    vocabHint: 'Ajoutez les mots à vos cartes SRS en un clic',
    addedToDeck: 'Ajouté à mes cartes SRS',
    addToDeck: 'Ajouter à mes cartes SRS',
    quizTitle: (num) => `Quiz du Module ${num}`,
    quizSubtitle: 'Obtenez au moins 70 % pour valider ce module et gagner +50 XP.',
    quizScoreResult: (c, t, p, pass) =>
      `Score : ${c}/${t} (${p} %) · ${pass ? 'Module Validé !' : 'Réessayez (70 % requis)'}`,
    questionOf: (i, t) => `Question ${i} sur ${t}`,
    qTypeMcq: 'Choix multiple',
    qTypeFill: 'Texte à trous',
    qTypeOrder: 'Construire la phrase',
    fillPlaceholder: 'Tapez le mot en portugais...',
    check: 'Vérifier',
    checkSentence: 'Vérifier la phrase',
    clear: 'Effacer',
    tapWordsHint: 'Touchez les mots ci-dessous dans le bon ordre...',
    correctFeedback: 'Correct ! Bravo !',
    expectedAnswer: (ans) => `Réponse attendue : "${ans}"`,
    retryQuiz: 'Recommencer le Quiz',
    submitQuiz: 'Terminer et Enregistrer',
  },
  cards: {
    kicker: (t) => `Répétition Espacée (SRS) · ${t} cartes`,
    title: 'Cartes Intelligentes',
    dueInCategory: (due, rev) => `${due} à revoir ici · ${rev} révisées aujourd'hui`,
    modeStudy: 'Session',
    modeBrowse: 'Explorer',
    addPhrase: 'Ajouter',
    sessionCapLabel: 'Session :',
    cardsPerSession: (n) => `${n} cartes`,
    studyDirectionLabel: 'Sens :',
    directions: {
      'pt-to-meaning': 'PT → Comprendre',
      'meaning-to-pt': 'Sens → Parler PT',
      'audio-only': 'Audio seul',
    },
    directionHints: {
      'pt-to-meaning': 'Lisez et écoutez le portugais, puis rappelez-vous le sens.',
      'meaning-to-pt': 'Lisez le sens, dites la phrase en portugais à voix haute, puis vérifiez.',
      'audio-only': "Exercice d'écoute pure : le texte portugais reste masqué jusqu'à la réponse.",
    },
    cardProgress: (cur, tot) => `Carte ${cur} sur ${tot}`,
    priorityQueued: 'File du jour',
    customBadge: 'Perso',
    falseFriendWarning: 'Attention : Faux Ami FR/PT',
    audioOnlyPrompt: 'Écoutez attentivement et retrouvez le sens',
    meaningPrompt: 'Comment dit-on cela en portugais brésilien ?',
    showAnswer: 'Afficher la réponse',
    spacebarHint: 'Appuyez sur Espace pour retourner',
    hidePhonetics: 'Masquer phonétique',
    showPhonetics: 'Afficher phonétique',
    realExample: 'Exemple réel au Brésil',
    frenchBridgePrefix: 'Pont Français :',
    howWellRemembered: 'Avez-vous bien retenu ? (Touches 1–4)',
    ratings: {
      again: 'À revoir',
      hard: 'Difficile',
      good: 'Bien',
      easy: 'Facile',
    },
    sessionCompleteTitle: 'Session du jour terminée !',
    sessionCompleteSubtitle: (rev, xp) => `Vous avez révisé ${rev} cartes et gagné +${xp} XP.`,
    remainingDue: (rem) => `${rem} autres cartes restantes si vous voulez continuer.`,
    startAnotherSession: 'Lancer une autre session',
    allCaughtUpTitle: 'Tout est à jour dans cette catégorie !',
    allCaughtUpSubtitle: 'Vous avez révisé toutes les cartes prévues ici.',
    practiceAllAnyway: (c) => `Réviser les ${c} cartes librement`,
    searchPlaceholder: 'Rechercher en portugais, français, anglais ou Darija...',
    modalTitle: 'Ajouter une phrase au SRS',
    fieldPt: 'Phrase en portugais brésilien *',
    fieldDarijaLat: 'Darija (Latin) *',
    fieldDarijaAr: 'Darija (Arabe - optionnel)',
    fieldMeaningEn: 'Sens en français / anglais (optionnel)',
    fieldCategory: 'Catégorie',
    fieldPhonetic: 'Guide de prononciation (optionnel)',
    fieldFrenchBridge: 'Pont Français / Faux Ami (optionnel)',
    fieldExample: 'Phrase exemple en portugais (optionnel)',
    validationError: 'Veuillez saisir au moins la phrase en portugais et sa traduction.',
    cancel: 'Annuler',
    saveCard: 'Enregistrer',
  },
  practice: {
    kicker: 'Atelier de Pratique Active',
    title: 'Exercices Quotidiens d’Écoute, Mémoire & Dialogue',
    statsLine: (l, m, b, d, s, rDone, rTot) =>
      `${l} quiz audio · ${m} paires · ${b} phrases · ${d} dictées · ${s} prononciation · ${rDone}/${rTot} dialogues`,
    modes: {
      listen: 'Écoute & Choix',
      match: 'Paires',
      builder: 'Blocs de mots',
      ditado: 'Dictée',
      fala: 'Prononciation',
      situacoes: 'Situations (5)',
    },
    listenTitle: 'Écoute & Choix (Quiz Audio)',
    listenSubtitle: 'Écoutez la phrase brésilienne sans texte et choisissez le bon sens — idéal pour débuter.',
    listenPrompt: 'Cliquez sur Écouter, puis choisissez la bonne traduction :',
    listenPlayCta: "Lancer l'audio",
    listenScore: (c, t, st) => `Score : ${c}/${t} · Série : ${st}`,
    listenCorrect: 'Bravo ! Vous avez compris à l’oreille.',
    listenWrong: 'Pas tout à fait — réécoutez et regardez la phrase :',
    nextQuestion: 'Phrase suivante',
    matchTitle: 'Associer les Paires (Rapidité)',
    matchSubtitle: 'Touchez une phrase en portugais (audio auto) puis sa traduction correspondante.',
    matchTip: 'Sélectionnez à gauche en portugais, puis le sens correspondant à droite.',
    matchTime: 'Temps',
    matchStreak: 'Série',
    matchMistakes: 'Erreurs',
    matchColPt: 'Portugais brésilien (audio au clic)',
    matchColMeaning: 'Sens',
    matchRoundComplete: 'Manche réussie ! Excellent réflexe !',
    matchRoundSummary: (secs, mis) => `Terminé en ${secs}s avec ${mis} erreur${mis > 1 ? 's' : ''} (+20 XP).`,
    newRound: 'Nouvelle manche',
    builderTitle: 'Constructeur de Phrases',
    builderSubtitle: 'Lisez le sens puis touchez les mots portugais dans le bon ordre.',
    builderPrompt: 'Construisez cette phrase en portugais brésilien :',
    builderDropPlaceholder: 'Touchez les blocs de mots ci-dessous...',
    builderCheck: 'Vérifier la phrase',
    builderPerfect: 'Phrase brésilienne naturelle ! +15 XP',
    builderTryAgain: 'Presque ! Voici l’ordre correct :',
    builderCorrectOrder: 'Ordre naturel au Brésil :',
    builderNext: 'Phrase suivante',
    dictationOf: (i, t) => `Dictée ${i} sur ${t}`,
    dictationTitle: 'Écoutez le pt-BR et reconstruisez la phrase',
    dictationWordBank: 'Banque de mots (Facile)',
    dictationTyping: 'Clavier (Difficile)',
    dictationAudioPrompt: 'Écoutez à vitesse normale (1.0x) ou lente (0.75x)',
    dictationPlayCta: 'Lancer la dictée',
    dictationShowHint: "Besoin d'aide ? Voir le sens",
    dictationHideHint: 'Masquer le sens',
    dictationChipsPlaceholder: 'Touchez les mots entendus dans le bon ordre...',
    dictationTypePlaceholder: 'Tapez exactement ce que vous avez entendu...',
    dictationClear: 'Effacer',
    dictationVerify: 'Vérifier',
    dictationNext: 'Suivant',
    dictationExact: 'Parfait ! 100 % exact !',
    dictationAccuracy: (pct) => `Précision : ${pct} %`,
    dictationWordByWord: 'Comparaison mot par mot',
    dictationFullSentence: 'Phrase complète :',
    speakingOf: (i, t) => `Prononciation ${i} sur ${t}`,
    speakingFocus: 'Objectif :',
    speakingTitle: 'Écoutez le modèle et répétez à voix haute (pt-BR)',
    speakingPlayModel: 'Écouter le modèle',
    speakingTipLabel: 'Conseil de prononciation :',
    speakingStartMic: 'Parler maintenant (pt-BR)',
    speakingStopMic: 'Arrêter',
    speakingNext: 'Phrase suivante',
    speakingUnsupported:
      'Votre navigateur ne prend pas en charge la reconnaissance vocale automatique. Écoutez le modèle, répétez à voix haute ou testez manuellement ci-dessous.',
    speakingTranscriptLabel: 'Transcription vocale (ou saisie manuelle) :',
    speakingListeningPlaceholder: 'Écoute de votre portugais...',
    speakingInputPlaceholder: 'Votre phrase apparaîtra ici...',
    speakingEvaluate: 'Évaluer',
    speakingSimilarity: (pct) => `Similarité : ${pct} %`,
    speakingGreat: 'Excellente prononciation brésilienne !',
    speakingGood: 'Très clair et compréhensible !',
    speakingRetry: 'Répétez lentement les mots surlignés.',
    speakingReinforce: 'Mots à retravailler :',
    roleplaySelectTitle: 'Choisissez une situation réelle au Brésil',
    roleplayCompleted: 'Terminé',
    roleplayInteractiveLabel: 'Dialogue Interactif',
    roleplayRestart: 'Recommencer',
    roleplayYourAnswer: 'Votre réponse :',
    roleplayNatural: 'Naturel au Brésil !',
    roleplayAcceptable: 'Acceptable / Compréhensible',
    roleplayTrap: 'Attention / Piège courant',
    roleplayFinishedTitle: 'Simulation terminée ! (+30 XP)',
    roleplayFinishedBody: (title) => `Vous avez terminé « ${title} ». Rejouez pour tester d’autres réponses.`,
    roleplayPracticeAgain: 'Rejouer',
    roleplayChoosePrompt: 'Choisissez votre réponse :',
  },
  phrasebook: {
    kicker: 'Guide Pratique au Brésil',
    title: 'Guide de Phrases de Survie',
    subtitle: 'Recherche rapide parmi 106+ phrases brésiliennes avec audio 1-clic, favoris et file du jour.',
    searchPlaceholder: 'Rechercher (ex: Pix, pharmacie, eau, police, fièvre)...',
    filterAll: 'Toutes',
    filterFavorites: 'Favoris',
    filterQueued: 'File du jour',
    favoritesCount: (n) => `${n} favoris`,
    queuedCount: (n) => `${n} en file`,
    saveFavorite: 'Favori',
    savedFavorite: 'Enregistré',
    addToQueue: 'Ajouter à la file du jour',
    inQueue: 'Dans la file du jour',
    goToStudyQueue: (n) => `Réviser la file (${n})`,
    noResults: 'Aucune phrase trouvée. Essayez un autre mot-clé.',
    phraseCount: (s, t) => `${s} phrases affichées sur ${t}`,
  },
  exam: {
    kicker: 'Examen Blanc Officiel · Portaria MJSP nº 623/2020',
    title: 'Examen Présentiel MEC de Naturalisation',
    subtitle: '4 épreuves (10 pts chacune · 40 pts au total · 15 min par partie). Seuil de réussite : 24/40 (60 %).',
    partsSummary: [
      '1. Compréhension Orale — 2 audios (max 2 écoutes) · 10 questions (10 pts)',
      '2. Compréhension Écrite — 3 textes réels du Brésil · 10 questions (10 pts)',
      '3. Expression Écrite — Rédaction 80–150 mots + grille / IA optionnelle (10 pts)',
      '4. Entretien Oral — 5 questions avec enregistrement vocal et auto-évaluation (10 pts)',
    ],
    bestScore: (b, pass) => `Meilleur score : ${b}/40 (${pass ? 'Réussi' : 'À renforcer'})`,
    notTakenYet: 'Pas encore passé',
    startMock: "Démarrer l'Examen",
    historyTitle: (c) => `Historique des Examens Blancs (${c})`,
    noHistory: (n) => `Aucun examen blanc terminé pour ${n}. Commencez par l’Examen 01 !`,
    colExam: 'Examen',
    colListening: 'Orale',
    colReading: 'Écrite',
    colWriting: 'Rédaction',
    colOral: 'Entretien',
    colTotal: 'Total',
    colStatus: 'Résultat',
    statusPass: 'RÉUSSI',
    statusFail: 'À REVOIR',
    exit: 'Quitter',
    step1: '1. Orale',
    step2: '2. Lecture',
    step3: '3. Rédaction',
    step4: '4. Entretien',
    part1Title: 'Partie 1 — Compréhension Orale (10 pts)',
    part1Hint: "Comme lors de l'examen officiel du MEC, chaque audio peut être écouté 2 fois maximum.",
    playsUsed: (u) => `Écoutes : ${u}/2`,
    playAudio: "Écouter l'audio",
    limitReached: 'Limite (2/2)',
    nextPart2: 'Passer à la Partie 2 : Lecture',
    part2Title: 'Partie 2 — Compréhension Écrite (10 pts)',
    part2Hint: 'Lisez attentivement les 3 textes brésiliens ci-dessous et répondez aux 10 questions.',
    backPart1: 'Retour : Orale',
    nextPart3: 'Passer à la Partie 3 : Rédaction',
    part3Title: 'Partie 3 — Expression Écrite (10 pts)',
    yourEssayLabel: 'Votre rédaction en portugais brésilien :',
    wordCount: (c, min, max) => `${c} mots (objectif : ${min}–${max})`,
    essayPlaceholder: 'Écrivez votre texte en portugais ici...',
    checklistTitle: 'Vérification avant envoi',
    showModel: 'Comparer avec le modèle',
    hideModel: 'Masquer le modèle',
    aiCorrectBtn: 'Corriger avec Tuteur IA (Optionnel)',
    aiCorrectLoading: 'Correction en cours...',
    aiMinCharsError: 'Écrivez au moins 20 caractères avant de demander une correction IA.',
    aiOfflineError: 'Tuteur IA indisponible. Utilisez la grille d’auto-évaluation hors ligne ci-dessous.',
    modelAnswerTitle: 'Modèle de Réponse 10/10 (MEC)',
    aiFeedbackTitle: 'Correction du Tuteur IA',
    aiCorrectedVersion: 'Version corrigée :',
    rubricTitle: "Grille d'Auto-Évaluation Hors Ligne (0–10 pts)",
    backPart2: 'Retour : Lecture',
    nextPart4: "Passer à la Partie 4 : Entretien Oral",
    part4Title: 'Partie 4 — Entretien Oral (10 pts)',
    part4Hint: 'Écoutez chaque question, enregistrez votre réponse (ou parlez à voix haute) et notez-vous de 0 à 2 points.',
    oralSelfScore: 'Auto-évaluation Orale :',
    questionNum: (i, t) => `Question ${i} sur ${t}`,
    listenExaminer: "Écouter l'examinateur",
    suggestedPoints: 'Points suggérés :',
    recordAnswer: 'Enregistrer ma réponse',
    stopRecording: "Arrêter l'enregistrement",
    showSample: 'Voir un exemple de réponse',
    hideSample: 'Masquer l’exemple',
    sampleAnswerLabel: 'Exemple de réponse en portugais :',
    selfScorePrompt: 'Auto-évaluation (0–2 pts) :',
    backPart3: 'Retour : Rédaction',
    finishExam: "Terminer et Corriger l'Examen",
    resultsPassedBanner: 'EXAMEN BLANC MEC RÉUSSI !',
    resultsFailedBanner: 'SOUS LE SEUIL DE 24/40 — CONTINUEZ À PRATIQUER',
    minScoreNote: 'minimum 60 % / 24 pts',
    backToExams: 'Retour aux Examens',
    retakeExam: 'Refaire cet Examen',
    wrongAnswersTitle: (c) => `Révision des Erreurs (${c})`,
    allCorrectCongrats: 'Félicitations ! 100 % de bonnes réponses en compréhension orale et écrite !',
    partLabel: 'Partie :',
    yourChoice: 'Votre réponse :',
    correctChoice: 'Bonne réponse :',
    unanswered: 'Non répondu',
    micUnsupported: "Enregistrement non pris en charge par ce navigateur. Entraînez-vous à voix haute ci-dessous.",
    micDenied: 'Accès au micro refusé. Vérifiez vos permissions ou pratiquez à voix haute.',
  },
  settingsModal: {
    title: 'Paramètres & Sauvegarde',
    closeAria: 'Fermer les paramètres',
    uiLangSection: "Langue de l'interface",
    displaySection: "Couches d'aide (pour cet apprenant)",
    profilesSection: 'Profils du Couple (Progrès Indépendants)',
    profile1Label: 'Nom du Profil 1',
    profile2Label: 'Nom du Profil 2',
    saveNames: 'Enregistrer les noms',
    namesSavedMsg: 'Noms mis à jour !',
    backupSection: 'Sauvegarde Locale (Export / Import JSON)',
    backupDesc: 'Tous vos progrès, cartes SRS, favoris, notes et examens sont enregistrés hors ligne sur cet appareil.',
    exportJson: 'Exporter JSON',
    importJson: 'Importer JSON',
    exportSuccess: 'Sauvegarde JSON téléchargée !',
    importSuccess: 'Progrès restauré depuis le JSON !',
    fileReadError: 'Impossible de lire le fichier sélectionné.',
    offlineTitle: '100 % Hors Ligne + Tuteur IA Optionnel',
    offlineDesc: 'Toutes les leçons, audios pt-BR, cartes SRS, jeux de pratique et examens MEC fonctionnent sans internet.',
  },
};

const DARIJA: UiStrings = {
  appSubtitle: 'Darija l-Maghribiya → L-Portugaliya d-Brazil (pt-BR)',
  nav: {
    hoje: 'Lyoum',
    trilha: 'L-Masar',
    cards: 'L-Kartat',
    pratica: 'T-Tamrin',
    converse: 'L-Ostad',
    phrasebook: 'L-Jomal',
    exame: 'Imti7an',
  },
  navShort: {
    hoje: 'Lyoum',
    trilha: 'Masar',
    cards: 'Kartat',
    pratica: 'Tamrin',
    converse: 'Ostad',
    phrasebook: 'Jomal',
    exame: 'MEC',
  },
  settings: 'I3dadat',
  settingsAndBackup: 'I3dadat w Backup',
  switchProfileAria: 'Beddel l-profil',
  uiLanguageAria: 'Khtar loghat l-tatbiq',
  listen: 'Sma3',
  listenPhrase: 'Sma3 l-joumla',
  stop: 'Wqef',
  speedNormal: '1.0x 3adi',
  speedSlow: '0.75x B-chwiya',
  toggleSpeedAria: 'Beddel sor3at s-sawt',
  displayOptions: 'L-3ard',
  displayOptionsTitle: 'Tabaqat l-Mosa3ada',
  displayOptionsSubtitle: 'Khtar chnou bghiti yban lik melli katqra (Darija, Englais/Français, Notq).',
  layerDarijaAr: 'Darija — 7orouf 3arabiya (العربية)',
  layerDarijaLat: 'Darija — Latiniya (3arbiya)',
  layerMeaningEnFr: 'L-Ma3na b-Français / English',
  layerPhonetics: 'Tariqat n-Notq (Phonetics)',
  layerFrenchBridge: 'Qantarat Français w L-Faux Amis',
  allCategories: 'Koulchi',
  categories: {
    Survival: 'L-Asasiyat',
    'Supermarket & Food': 'S-Souq w L-Makla',
    'Health & Pharmacy': 'S-Se77a w Farmasyan',
    'Polícia Federal & Docs': 'L-Wraq w PF',
    'Banking & Business': 'L-Banka w L-Khedma',
    'Verbs & Connectors': 'L-Af3al w R-Rawabit',
    'Street Slang': 'Darijat Brazil',
    'False Friends (FR vs. PT)': 'Faux Amis (FR/PT)',
  },
  dashboard: {
    kicker: 'T7dir Imti7an MEC · Portaria MJSP nº 623/2020',
    greeting: (name) => `Mar7ba, ${name}! Yallah ntderbou lyoum?`,
    subtitle: '15 dqiqa koul nhar kafya bach thdar b-l-Portugaliya f-Brazil w tnje7 f-MEC.',
    streak: 'Silsila',
    days: 'yam',
    xp: 'XP',
    xpFull: 'Noqat XP',
    exam: 'Imti7an',
    today: 'Lyoum',
    passedDate: 'Daz',
    editExamDateAria: 'Beddel tarikh imti7an MEC',
    saveExamDateAria: 'Sajjel t-tarikh',
    routineTitle: 'L-Barnamaj dyal 15 Dqiqa Lyoum',
    routineSubtitle: '3 khotwat sahlin · 5 dqayeq l-koul we7da',
    modulesDone: (d, t) => `${d}/${t} dorous msalin`,
    step1Label: (lvl) => `L-Khotwa 1 · D-Dars j-jay (${lvl})`,
    step1Cta: '7ell d-dars',
    step2Label: 'L-Khotwa 2 · Mouraja3at l-Kartat',
    step2Title: (cap, due) => `Raje3 ${Math.min(cap, due)} karta lyoum (${due} f-l-majmou3)`,
    step2DoneTitle: 'Saliyti ga3 l-kartat dyal lyoum!',
    step2Cta: 'Bda l-jalsa',
    step3Label: 'L-Khotwa 3 · Tamrin sari3',
    step3Title: 'Sma3 w Khtar, Rbet l-Jomal, wla 7iwar',
    step3Cta: 'Tderreb daba',
    examPassGoal: 'Noqtat n-naja7 f-MEC: 24/40 (60%)',
    takeMockExam: 'Dir Imti7an Tajribi MEC',
    readinessTitle: 'L-Isti3dad l-Imti7an MEC',
    readinessSubtitle: '4 maharat rasmiya',
    aboveGoal: 'Fouq 60% — Mezyan!',
    inProgress: 'F-triq n-naja7',
    skills: {
      auditiva: 'L-Fahm s-Sama3i',
      leitora: 'Fahm l-Maqrou2',
      escrita: 'T-Ta3bir l-Kitabi',
      oral: 'L-Moqabala ch-Chafawiya',
    },
    mocksCompleted: 'Imti7anat tajribiya:',
    lastScore: 'Akher noqta:',
    noMocksYet: 'Mazal ma derti 7etta imti7an',
    passedLabel: 'Naje7',
    reinforceLabel: 'Zid tderreb',
    falseFriendTitle: 'Faux Ami dyal Lyoum (FR vs. PT)',
    streetExpressionTitle: 'Ta3bir Brazili dyal Lyoum',
    pronunciationLabel: 'Notq:',
    examplePrefix: 'Mital:',
  },
  path: {
    kicker: 'L-Masar r-Rasmi dyal MEC · A1 → B1',
    title: 'Masar FalaBrasil (12 Dars)',
    subtitle: '4 mara7il men l-asasiyat dyal Brazil 7etta l-imti7an l-7odouri dyal l-jinsiya.',
    progressLabel: (d, t) => `T-Taqaddom: ${d} / ${t} dorous`,
    completedCount: (d, t) => `${d}/${t} msalin`,
    moduleLabel: (num) => `Dars ${num}`,
    completed: 'Msali',
    stepsProgress: (done) => `${done}/4 mara7il`,
    backToPath: 'Rje3 l-Masar',
    tabs: {
      explicacao: 'Char7',
      dialogo: '7iwar',
      vocabulario: 'Kelmat',
      quiz: 'Ikhtibar',
    },
    brazilianShortcut: 'Khtisar dyal l-Portugaliya f-Brazil',
    frenchBridgeTitle: 'Qantarat Français',
    falseFriendTitle: 'Redd l-Bal — Faux Ami (FR vs. PT)',
    tablePt: 'Portugaliya (pt-BR)',
    tablePronunciation: 'Notq',
    tableMeaning: 'L-Ma3na',
    tableAudio: 'Sawt',
    myNotesTitle: 'Mola7adati f-had d-Dars',
    noteSaved: 'Tsajjlat!',
    notesPlaceholder: 'Kteb ay kelma wla mital bghiti t3qel 3lih...',
    saveNote: 'Sajjel',
    dialogueTitle: '7iwar 7aqiqi f-Brazil',
    playFullDialogue: 'Sma3 l-7iwar kamel',
    stopDialogue: 'Wqef',
    showTranslations: 'Werrini t-tarjama',
    hideTranslations: 'Khebbi t-tarjama',
    vocabTitle: 'Kelmat Mohimma f-had d-Dars',
    vocabHint: 'Zid ay kelma l-kartat SRS b-daghta we7da',
    addedToDeck: 'Tzadt f-SRS',
    addToDeck: 'Zidha l-SRS',
    quizTitle: (num) => `Ikhtibar Dars ${num}`,
    quizSubtitle: 'Jib 3la l-aqal 70% bach tsali had d-dars w terba7 +50 XP.',
    quizScoreResult: (c, t, p, pass) =>
      `N-Natija: ${c}/${t} (${p}%) · ${pass ? 'Tbarkallah, d-dars msali!' : '3awed jerreb (70%)'}`,
    questionOf: (i, t) => `Sou2al ${i} men ${t}`,
    qTypeMcq: 'Ikhtiyar',
    qTypeFill: 'Kemmel l-faragh',
    qTypeOrder: 'Retteb l-joumla',
    fillPlaceholder: 'Kteb l-kelma b-l-Portugaliya...',
    check: 'Ta7aqqaq',
    checkSentence: 'Chouf l-joumla',
    clear: 'Mse7',
    tapWordsHint: 'Brek 3la l-kelmat b-t-tartib s-s7i7...',
    correctFeedback: 'Mezyan! Jawab s7i7!',
    expectedAnswer: (ans) => `L-Jawab s-s7i7: "${ans}"`,
    retryQuiz: '3awed l-Ikhtibar',
    submitQuiz: 'Sali w Sajjel n-Noqta',
  },
  cards: {
    kicker: (t) => `Mouraja3a Dakiya (SRS) · ${t} karta`,
    title: 'L-Kartat d-Dakiya',
    dueInCategory: (due, rev) => `${due} khasshom mouraja3a · ${rev} raje3tihom lyoum`,
    modeStudy: 'Jalsa',
    modeBrowse: 'Chouf Koulchi',
    addPhrase: 'Zid Joumla',
    sessionCapLabel: '3adad l-kartat:',
    cardsPerSession: (n) => `${n} karta`,
    studyDirectionLabel: 'T-Tariqa:',
    directions: {
      'pt-to-meaning': 'PT → Fhem',
      'meaning-to-pt': 'Ma3na → Hdar PT',
      'audio-only': 'Sawt Bo7dou',
    },
    directionHints: {
      'pt-to-meaning': 'Chouf w sma3 l-Portugaliya w tfekker l-ma3na.',
      'meaning-to-pt': 'Qra l-ma3na w qoul l-Portugaliya b-sawt 3ali.',
      'audio-only': 'Tamrin s-sam3 bo7dou: l-ktaba mkhebbiya 7etta tqleb l-karta.',
    },
    cardProgress: (cur, tot) => `Karta ${cur} men ${tot}`,
    priorityQueued: 'F-La2i7at Lyoum',
    customBadge: 'Dyali',
    falseFriendWarning: 'Redd l-bal: Faux Ami FR/PT',
    audioOnlyPrompt: 'Sma3 mezyan w tfekker l-joumla w l-ma3na',
    meaningPrompt: 'Kifach katqoul had chi b-l-Portugaliya?',
    showAnswer: 'Werrini l-Jawab',
    spacebarHint: 'Brek Space bach tqleb',
    hidePhonetics: 'Khebbi n-notq',
    showPhonetics: 'Werrini n-notq',
    realExample: 'Mital 7aqiqi f-Brazil',
    frenchBridgePrefix: 'Qantarat Français:',
    howWellRemembered: 'Kifach jak t-tadakkor? (1–4)',
    ratings: {
      again: '3awed',
      hard: 'S3ib',
      good: 'Mezyan',
      easy: 'Sahel',
    },
    sessionCompleteTitle: 'Tbarkallah! Saliyti jalsat lyoum!',
    sessionCompleteSubtitle: (rev, xp) => `Raje3ti ${rev} karta w rba7ti +${xp} XP.`,
    remainingDue: (rem) => `Baqin ${rem} karta ila bghiti tzid jalsa okhra.`,
    startAnotherSession: 'Bda Jalsa Okhra',
    allCaughtUpTitle: 'Saliyti koulchi f-had l-qism!',
    allCaughtUpSubtitle: 'Raje3ti ga3 l-kartat dyal lyoum. Rje3 ghedda wla tderreb 3la khatrek.',
    practiceAllAnyway: (c) => `Raje3 ga3 ${c} karta`,
    searchPlaceholder: 'Qelleb b-Portugaliya, Darija, Français wla English...',
    modalTitle: 'Zid Joumla Jdida l-SRS',
    fieldPt: 'L-Joumla b-l-Portugaliya *',
    fieldDarijaLat: 'Darija (Latiniya) *',
    fieldDarijaAr: 'Darija (عربي - ikhtiyari)',
    fieldMeaningEn: 'L-Ma3na b-English/Français (ikhtiyari)',
    fieldCategory: 'L-Qism',
    fieldPhonetic: 'Tariqat n-notq (ikhtiyari)',
    fieldFrenchBridge: 'Qantarat Français (ikhtiyari)',
    fieldExample: 'Mital b-l-Portugaliya (ikhtiyari)',
    validationError: 'Kteb 3la l-aqal l-joumla b-l-Portugaliya w t-tarjama.',
    cancel: 'Ilgha2',
    saveCard: 'Sajjel f-SRS',
  },
  practice: {
    kicker: 'Mokhtabar T-Tamrin',
    title: 'Tamarin Yawmiya d-S-Sam3, L-7ifd w L-7iwar',
    statsLine: (l, m, b, d, s, rDone, rTot) =>
      `${l} sama3 · ${m} rbet · ${b} tarkib · ${d} imla2 · ${s} notq · ${rDone}/${rTot} 7iwarat`,
    modes: {
      listen: 'Sma3 w Khtar',
      match: 'Rbet l-Azwaj',
      builder: 'Rekkeb Joumla',
      ditado: 'Imla2',
      fala: 'Notq (Sawt)',
      situacoes: '7iwarat (5)',
    },
    listenTitle: 'Sma3 w Khtar (Quiz Sawt)',
    listenSubtitle: 'Sma3 l-Portugaliya bla ma tchouf l-ktaba w khtar l-ma3na s-s7i7 — sahl bzaf l-lmobta2in.',
    listenPrompt: 'Brek 3la Sma3, w khtar l-ma3na s-s7i7:',
    listenPlayCta: 'Sma3 s-Sawt',
    listenScore: (c, t, st) => `N-Noqta: ${c}/${t} · Silsila: ${st}`,
    listenCorrect: 'Tbarkallah! Fhemtiha ghir b-wednik!',
    listenWrong: 'Ma machich mochkil — 3awed sma3 w chouf l-joumla:',
    nextQuestion: 'L-Joumla j-jaya',
    matchTitle: 'Rbet l-Azwaj (Sor3a)',
    matchSubtitle: 'Brek 3la l-Portugaliya (katkhdem s-sawt) w rbet-ha m3a l-ma3na dyalha.',
    matchTip: 'Khtar kelma f-lisar w rbet-ha m3a ma3naha f-limin.',
    matchTime: 'L-Waqt',
    matchStreak: 'Silsila',
    matchMistakes: 'Akhta2',
    matchColPt: 'Portugaliya (brek bach tsma3)',
    matchColMeaning: 'L-Ma3na',
    matchRoundComplete: 'M3allem! Saliyti l-jawla!',
    matchRoundSummary: (secs, mis) => `Saliyti f-${secs} taniya b-${mis} khata2 (+20 XP).`,
    newRound: 'Jawla Jdida',
    builderTitle: 'Rekkeb L-Joumla',
    builderSubtitle: 'Qra l-ma3na w brek 3la l-kelmat b-t-tartib s-s7i7.',
    builderPrompt: 'Rekkeb had l-joumla b-l-Portugaliya:',
    builderDropPlaceholder: 'Brek 3la l-kelmat l-te7t bach trekkeb l-joumla...',
    builderCheck: 'Ta7aqqaq',
    builderPerfect: 'Joumla Braziliya tabi3iya! +15 XP',
    builderTryAgain: 'Qrib! Chouf t-tartib s-s7i7:',
    builderCorrectOrder: 'T-Tartib s-s7i7:',
    builderNext: 'L-Joumla j-jaya',
    dictationOf: (i, t) => `Imla2 ${i} men ${t}`,
    dictationTitle: 'Sma3 l-Portugaliya w rekkeb l-joumla',
    dictationWordBank: 'Kelmat (Sahel)',
    dictationTyping: 'Ktaba (S3ib)',
    dictationAudioPrompt: 'Sma3 b-sor3a 3adiya (1.0x) wla b-chwiya (0.75x)',
    dictationPlayCta: 'Sma3 l-Imla2',
    dictationShowHint: 'Bghiti mosa3ada? Chouf l-ma3na',
    dictationHideHint: 'Khebbi l-ma3na',
    dictationChipsPlaceholder: 'Brek 3la l-kelmat li sme3ti b-t-tartib...',
    dictationTypePlaceholder: 'Kteb dak chi li sme3ti b-l-Portugaliya...',
    dictationClear: 'Mse7',
    dictationVerify: 'Ta7aqqaq',
    dictationNext: 'Li ba3dou',
    dictationExact: 'M3allem! 100% s7i7!',
    dictationAccuracy: (pct) => `D-Diqqa: ${pct}%`,
    dictationWordByWord: 'Moqarana kelma b-kelma',
    dictationFullSentence: 'L-Joumla kamla:',
    speakingOf: (i, t) => `Tamrin n-Notq ${i} men ${t}`,
    speakingFocus: 'T-Tarkiz:',
    speakingTitle: 'Sma3 l-mital w 3awed b-sawt 3ali (pt-BR)',
    speakingPlayModel: 'Sma3 l-Mital',
    speakingTipLabel: 'Nasi7a dyal n-Notq:',
    speakingStartMic: 'Hdar daba (pt-BR)',
    speakingStopMic: 'Wqef t-tasjil',
    speakingNext: 'L-Joumla j-jaya',
    speakingUnsupported:
      'Had l-motasaffi7 ma kayda3emch SpeechRecognition. Sma3 l-mital, 3awed b-sawt 3ali, w tqder tkteb l-te7t bach tjerreb.',
    speakingTranscriptLabel: 'Dak chi li tsm3 (wla kteb b-ydek):',
    speakingListeningPlaceholder: 'Kansme3 l-Portugaliya dyalek...',
    speakingInputPlaceholder: 'Klamk ghadi yban hna...',
    speakingEvaluate: 'Qeyyem n-Notq',
    speakingSimilarity: (pct) => `T-Tachaboh: ${pct}%`,
    speakingGreat: 'Notq momtaz! Tbarkallah!',
    speakingGood: 'Mezyan bzaf w mafhoum!',
    speakingRetry: '3awed b-chwiya l-kelmat li b-l-7mer.',
    speakingReinforce: 'Kelmat khasshom tamrin:',
    roleplaySelectTitle: 'Khtar mawqif 7aqiqi f-Brazil',
    roleplayCompleted: 'Msali',
    roleplayInteractiveLabel: '7iwar Tafa3oli',
    roleplayRestart: '3awed men l-lawel',
    roleplayYourAnswer: 'Jawabek:',
    roleplayNatural: 'Tabi3i bzaf f-Brazil!',
    roleplayAcceptable: 'Maqboul w mafhoum',
    roleplayTrap: 'Redd l-bal / Fakh!',
    roleplayFinishedTitle: 'Saliyti l-7iwar! (+30 XP)',
    roleplayFinishedBody: (title) => `Saliyti "${title}". 3awed bach tjerreb ajwiba okhra.`,
    roleplayPracticeAgain: '3awed tderreb',
    roleplayChoosePrompt: 'Khtar kifach ghadi tjaweb:',
  },
  phrasebook: {
    kicker: 'Dalil l-7ayat f-Brazil',
    title: 'Dalil l-Jomal l-Yawmiya',
    subtitle: 'Qelleb b-sor3a f-106+ joumla Braziliya m3a s-sawt, l-mofaddala, w la2i7at l-mouraja3a.',
    searchPlaceholder: 'Qelleb (Pix, farmasyan, ma, bolis, skhana)...',
    filterAll: 'Koulchi',
    filterFavorites: 'L-Mofaddala',
    filterQueued: 'La2i7at Lyoum',
    favoritesCount: (n) => `${n} mofaddala`,
    queuedCount: (n) => `${n} f-l-la2i7a`,
    saveFavorite: '7fed',
    savedFavorite: 'M7fouda',
    addToQueue: 'Zid l-Jalsat Lyoum',
    inQueue: 'F-Jalsat Lyoum',
    goToStudyQueue: (n) => `Raje3 l-La2i7a (${n})`,
    noResults: 'Ma lqina 7etta joumla. Jerreb kelma okhra.',
    phraseCount: (s, t) => `Kayban ${s} men ${t} joumla`,
  },
  exam: {
    kicker: 'Imti7an Tajribi Rasmi · Portaria MJSP nº 623/2020',
    title: 'Imti7an MEC l-7odouri dyal l-Jinsiya',
    subtitle: '4 ajza2 (10 noqat l-koul we7da · 40 f-l-majmou3 · 15 dqiqa). N-Naja7: 24/40 (60%).',
    partsSummary: [
      '1. L-Fahm s-Sama3i — 2 sawtiyat (max 2 marrat) · 10 as2ila (10 pts)',
      '2. Fahm l-Maqrou2 — 3 nousous Braziliya · 10 as2ila (10 pts)',
      '3. T-Ta3bir l-Kitabi — 80–150 kelma + taqyim offline / IA (10 pts)',
      '4. L-Moqabala ch-Chafawiya — 5 as2ila m3a tasjil sawti (10 pts)',
    ],
    bestScore: (b, pass) => `A7san noqta: ${b}/40 (${pass ? 'Naje7' : 'Zid tderreb'})`,
    notTakenYet: 'Mazal ma dertihch',
    startMock: 'Bda l-Imti7an',
    historyTitle: (c) => `Sijil l-Imti7anat (${c})`,
    noHistory: (n) => `Mazal ma saliti 7etta imti7an tajribi l-${n}. Bda b-MEC 01!`,
    colExam: 'Imti7an',
    colListening: 'Sama3i',
    colReading: 'Qira2a',
    colWriting: 'Kitaba',
    colOral: 'Chafawi',
    colTotal: 'Majmou3',
    colStatus: 'N-Natija',
    statusPass: 'NAJE7',
    statusFail: '3AWED',
    exit: 'Khoroj',
    step1: '1. Sama3i',
    step2: '2. Qira2a',
    step3: '3. Kitaba',
    step4: '4. Chafawi',
    part1Title: 'L-Joz2 1 — L-Fahm s-Sama3i (10 pts)',
    part1Hint: 'B7al imti7an MEC r-rasmi, koul sawt tqder tsma3ou ghir 2 marrat.',
    playsUsed: (u) => `Sma3tih: ${u}/2`,
    playAudio: 'Sma3 s-Sawt',
    limitReached: 'Saliyti (2/2)',
    nextPart2: 'Douz l-Joz2 2: L-Qira2a',
    part2Title: 'L-Joz2 2 — Fahm l-Maqrou2 (10 pts)',
    part2Hint: 'Qra 3 nousous Braziliya mezyan w jaweb 3la 10 as2ila.',
    backPart1: 'Rje3: Sama3i',
    nextPart3: 'Douz l-Joz2 3: L-Kitaba',
    part3Title: 'L-Joz2 3 — T-Ta3bir l-Kitabi (10 pts)',
    yourEssayLabel: 'L-Incha2 dyalek b-l-Portugaliya:',
    wordCount: (c, min, max) => `${c} kelma (l-hadaf: ${min}–${max})`,
    essayPlaceholder: 'Kteb n-nass dyalek b-l-Portugaliya hna...',
    checklistTitle: 'Mouraja3a qbel ma tsali',
    showModel: 'Qaren m3a L-Mital',
    hideModel: 'Khebbi L-Mital',
    aiCorrectBtn: 'Sa77e7 b-Ostad IA (Ikhtiyari)',
    aiCorrectLoading: 'Kaysa77e7...',
    aiMinCharsError: 'Kteb 3la l-aqal 20 7arf qbel ma ttleb t-tas7i7.',
    aiOfflineError: 'Ostad IA ma kheddamch daba. Sta3mel taqyim offline l-te7t.',
    modelAnswerTitle: 'Mital Jawab 10/10 (MEC)',
    aiFeedbackTitle: 'Tas7i7 Ostad IA',
    aiCorrectedVersion: 'N-Noskha s-s7i7a:',
    rubricTitle: 'Taqyim Dati Offline (0–10 pts)',
    backPart2: 'Rje3: Qira2a',
    nextPart4: 'Douz l-Joz2 4: Chafawi',
    part4Title: 'L-Joz2 4 — L-Moqabala ch-Chafawiya (10 pts)',
    part4Hint: 'Sma3 koul sou2al, sejjel jawabek, w 3ti rassek men 0 l-2 noqat.',
    oralSelfScore: 'Taqyim Chafawi:',
    questionNum: (i, t) => `Sou2al ${i} men ${t}`,
    listenExaminer: 'Sma3 l-Momta7in',
    suggestedPoints: 'Noqat moqtara7a:',
    recordAnswer: 'Sejjel Jawabi',
    stopRecording: 'Wqef T-Tasjil',
    showSample: 'Chouf Mital Jawab',
    hideSample: 'Khebbi L-Mital',
    sampleAnswerLabel: 'Mital jawab b-l-Portugaliya:',
    selfScorePrompt: 'Taqyim dati (0–2 pts):',
    backPart3: 'Rje3: Kitaba',
    finishExam: 'Sali w 7seb N-Noqta',
    resultsPassedBanner: 'MABROUK! NJE7TI F-IMTI7AN MEC!',
    resultsFailedBanner: 'QELL MEN 24/40 — ZID TDERREB W GHADI TNJE7',
    minScoreNote: 'l-aqal 60% / 24 noqta',
    backToExams: 'Rje3 l-Imti7anat',
    retakeExam: '3awed had l-Imti7an',
    wrongAnswersTitle: (c) => `Mouraja3at l-Akhta2 (${c})`,
    allCorrectCongrats: 'Tbarkallah! Jawbti 3la koulchi s7i7!',
    partLabel: 'L-Joz2:',
    yourChoice: 'Jawabek:',
    correctChoice: 'L-Jawab s-s7i7:',
    unanswered: 'Ma jawbtich',
    micUnsupported: 'Tasjil s-sawt ma kheddamch f-had l-motasaffi7. Hdar b-sawt 3ali w qeyyem rassek.',
    micDenied: 'Ma qdernach n7ellou l-micro. Tderreb b-sawt 3ali mobachara.',
  },
  settingsModal: {
    title: 'I3dadat w Backup',
    closeAria: 'Sedd l-i3dadat',
    uiLangSection: 'Loghat t-Tatbiq',
    displaySection: 'Tabaqat l-Mosa3ada (l-had l-profil)',
    profilesSection: 'Profilat z-Zawjayn (Koul wa7ed bo7dou)',
    profile1Label: 'Smiyat Profil 1',
    profile2Label: 'Smiyat Profil 2',
    saveNames: 'Sajjel s-Smiyat',
    namesSavedMsg: 'Tsajjlou s-smiyat!',
    backupSection: 'Backup Ma7alli (Export / Import JSON)',
    backupDesc: 'Ga3 t-taqaddom, l-kartat, l-mofaddala w l-imti7anat kaytsajjlou offline f-had l-jihaz.',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    exportSuccess: 'T-télécharga l-Backup JSON!',
    importSuccess: 'Rje3 t-taqaddom men l-Backup!',
    fileReadError: 'Ma qdernach nqraw had l-fichiyé.',
    offlineTitle: '100% Offline + Ostad IA Ikhtiyari',
    offlineDesc: 'Ga3 d-dorous, s-sawt pt-BR, l-kartat w imti7anat MEC kheddamin bla internet.',
  },
};

const PT: UiStrings = {
  appSubtitle: 'Darija Marroquina → Português do Brasil (pt-BR)',
  nav: {
    hoje: 'Hoje',
    trilha: 'Trilha',
    cards: 'Flashcards',
    pratica: 'Prática',
    converse: 'Tutor',
    phrasebook: 'Frases',
    exame: 'Exame',
  },
  navShort: {
    hoje: 'Hoje',
    trilha: 'Trilha',
    cards: 'Cards',
    pratica: 'Prática',
    converse: 'Tutor',
    phrasebook: 'Frases',
    exame: 'Exame',
  },
  settings: 'Configurações',
  settingsAndBackup: 'Configurações e Backup',
  switchProfileAria: 'Alternar perfil do casal',
  uiLanguageAria: 'Selecionar idioma da interface',
  listen: 'Ouvir',
  listenPhrase: 'Ouvir frase',
  stop: 'Parar',
  speedNormal: '1.0x Normal',
  speedSlow: '0.75x Devagar',
  toggleSpeedAria: 'Alternar velocidade do áudio',
  displayOptions: 'Exibição',
  displayOptionsTitle: 'Camadas de Apoio',
  displayOptionsSubtitle: 'Ative ou oculte traduções e pronúncia enquanto você estuda.',
  layerDarijaAr: 'Darija — Escrita Árabe (العربية)',
  layerDarijaLat: 'Darija — Latim (3arbiya)',
  layerMeaningEnFr: 'Significado Inglês / Francês',
  layerPhonetics: 'Guia de Pronúncia (Fonética)',
  layerFrenchBridge: 'Ponte Francês e Falsos Amigos',
  allCategories: 'Todas as categorias',
  categories: {
    Survival: 'Sobrevivência',
    'Supermarket & Food': 'Mercado e Comida',
    'Health & Pharmacy': 'Saúde e Farmácia',
    'Polícia Federal & Docs': 'Polícia Federal e Docs',
    'Banking & Business': 'Banco e Negócios',
    'Verbs & Connectors': 'Verbos e Conectores',
    'Street Slang': 'Gírias Brasileiras',
    'False Friends (FR vs. PT)': 'Falsos Amigos (FR/PT)',
  },
  dashboard: {
    kicker: 'Preparação MEC · Portaria MJSP nº 623/2020',
    greeting: (name) => `Olá, ${name}! Bora praticar hoje?`,
    subtitle: '15 minutos tranquilos por dia bastam para ganhar fluência no Brasil e passar no MEC.',
    streak: 'Sequência',
    days: 'dias',
    xp: 'XP',
    xpFull: 'Pontos XP',
    exam: 'Exame',
    today: 'Hoje',
    passedDate: 'Passou',
    editExamDateAria: 'Editar data alvo do exame MEC',
    saveExamDateAria: 'Salvar data alvo',
    routineTitle: 'Rotina de 15 Minutos de Hoje',
    routineSubtitle: '3 passos rápidos · 5 min cada',
    modulesDone: (d, t) => `${d}/${t} módulos concluídos`,
    step1Label: (lvl) => `Passo 1 · Próxima aula (${lvl})`,
    step1Cta: 'Abrir aula',
    step2Label: 'Passo 2 · Sessão diária de flashcards SRS',
    step2Title: (cap, due) => `Revisar ${Math.min(cap, due)} cards hoje (${due} pendentes)`,
    step2DoneTitle: 'Todos os cards pendentes revisados hoje!',
    step2Cta: 'Iniciar sessão',
    step3Label: 'Passo 3 · Mini-treino ativo',
    step3Title: 'Ouça e Escolha, Pares ou Simulação Real',
    step3Cta: 'Praticar agora',
    examPassGoal: 'Meta de aprovação MEC: 24/40 pontos (60%)',
    takeMockExam: 'Fazer Simulado MEC',
    readinessTitle: 'Prontidão para o Exame MEC',
    readinessSubtitle: '4 competências oficiais avaliadas',
    aboveGoal: 'Acima da meta (60%)',
    inProgress: 'Em construção',
    skills: {
      auditiva: 'Compreensão Auditiva',
      leitora: 'Compreensão Leitora',
      escrita: 'Expressão Escrita',
      oral: 'Expressão Oral',
    },
    mocksCompleted: 'Simulados realizados:',
    lastScore: 'Último:',
    noMocksYet: 'Nenhum simulado ainda',
    passedLabel: 'Aprovado',
    reinforceLabel: 'Reforçar',
    falseFriendTitle: 'Falso Amigo do Dia (FR vs. PT)',
    streetExpressionTitle: 'Expressão Brasileira do Dia',
    pronunciationLabel: 'Pronúncia:',
    examplePrefix: 'Ex.:',
  },
  path: {
    kicker: 'Currículo Estruturado MEC · A1 → B1',
    title: 'Trilha FalaBrasil (12 Módulos)',
    subtitle: '4 fases progressivas do português falado no Brasil até o exame presencial de naturalização.',
    progressLabel: (d, t) => `Progresso: ${d} / ${t} módulos`,
    completedCount: (d, t) => `${d}/${t} concluídos`,
    moduleLabel: (num) => `Módulo ${num}`,
    completed: 'Concluído',
    stepsProgress: (done) => `${done}/4 etapas`,
    backToPath: 'Voltar à Trilha',
    tabs: {
      explicacao: 'Explicação',
      dialogo: 'Diálogo',
      vocabulario: 'Vocabulário',
      quiz: 'Quiz',
    },
    brazilianShortcut: 'Atalho do Português Brasileiro Falado',
    frenchBridgeTitle: 'Ponte com o Francês',
    falseFriendTitle: 'Atenção — Falso Amigo (FR vs. PT)',
    tablePt: 'Português (pt-BR)',
    tablePronunciation: 'Pronúncia',
    tableMeaning: 'Significado',
    tableAudio: 'Áudio',
    myNotesTitle: 'Minhas Anotações deste Módulo',
    noteSaved: 'Anotação salva!',
    notesPlaceholder: 'Escreva dúvidas ou exemplos do seu dia a dia...',
    saveNote: 'Salvar anotação',
    dialogueTitle: 'Diálogo Real no Brasil',
    playFullDialogue: 'Ouvir Diálogo Completo',
    stopDialogue: 'Parar Diálogo',
    showTranslations: 'Mostrar Traduções',
    hideTranslations: 'Ocultar Traduções',
    vocabTitle: 'Vocabulário-Chave do Módulo',
    vocabHint: 'Adicione palavras ao seu baralho SRS com 1 toque',
    addedToDeck: 'Adicionado ao Baralho SRS',
    addToDeck: 'Adicionar ao Baralho SRS',
    quizTitle: (num) => `Quiz do Módulo ${num}`,
    quizSubtitle: 'Acerte pelo menos 70% para concluir este módulo e ganhar +50 XP.',
    quizScoreResult: (c, t, p, pass) =>
      `Resultado: ${c}/${t} (${p}%) · ${pass ? 'Módulo Concluído!' : 'Tente novamente (meta 70%)'}`,
    questionOf: (i, t) => `Questão ${i} de ${t}`,
    qTypeMcq: 'Múltipla escolha',
    qTypeFill: 'Complete a frase',
    qTypeOrder: 'Monte a frase',
    fillPlaceholder: 'Digite a palavra em português...',
    check: 'Verificar',
    checkSentence: 'Verificar frase',
    clear: 'Limpar',
    tapWordsHint: 'Toque nas palavras abaixo na ordem certa...',
    correctFeedback: 'Correto! Muito bem!',
    expectedAnswer: (ans) => `Resposta esperada: "${ans}"`,
    retryQuiz: 'Refazer Quiz',
    submitQuiz: 'Finalizar e Salvar Nota',
  },
  cards: {
    kicker: (t) => `Repetição Espaçada (SRS) · ${t} cards no baralho`,
    title: 'Flashcards Inteligentes',
    dueInCategory: (due, rev) => `${due} pendentes aqui · ${rev} revisados hoje`,
    modeStudy: 'Sessão',
    modeBrowse: 'Explorar',
    addPhrase: 'Adicionar',
    sessionCapLabel: 'Sessão:',
    cardsPerSession: (n) => `${n} cards`,
    studyDirectionLabel: 'Modo:',
    directions: {
      'pt-to-meaning': 'PT → Entender',
      'meaning-to-pt': 'Sentido → Falar PT',
      'audio-only': 'Só Áudio',
    },
    directionHints: {
      'pt-to-meaning': 'Veja e ouça o português brasileiro, depois lembre o significado.',
      'meaning-to-pt': 'Veja o significado, fale em português em voz alta e confira.',
      'audio-only': 'Treino puro de escuta: o texto em português fica oculto até virar.',
    },
    cardProgress: (cur, tot) => `Card ${cur} de ${tot}`,
    priorityQueued: 'Na Fila de Hoje',
    customBadge: 'Personalizado',
    falseFriendWarning: 'Atenção: Falso Amigo FR/PT',
    audioOnlyPrompt: 'Ouça com atenção e lembre a frase e o sentido',
    meaningPrompt: 'Como você diz isso em português do Brasil?',
    showAnswer: 'Mostrar Resposta',
    spacebarHint: 'Pressione Espaço para virar',
    hidePhonetics: 'Ocultar fonética',
    showPhonetics: 'Mostrar fonética',
    realExample: 'Exemplo real no Brasil',
    frenchBridgePrefix: 'Ponte Francês:',
    howWellRemembered: 'Como foi lembrar? (Teclas 1–4)',
    ratings: {
      again: 'Outra vez',
      hard: 'Difícil',
      good: 'Bom',
      easy: 'Fácil',
    },
    sessionCompleteTitle: 'Sessão Diária Concluída!',
    sessionCompleteSubtitle: (rev, xp) => `Você revisou ${rev} cards e ganhou +${xp} XP.`,
    remainingDue: (rem) => `Restam ${rem} cards nesta categoria se quiser continuar.`,
    startAnotherSession: 'Iniciar Outra Sessão',
    allCaughtUpTitle: 'Tudo revisado nesta categoria!',
    allCaughtUpSubtitle: 'Você completou todos os cards agendados para agora.',
    practiceAllAnyway: (c) => `Revisar os ${c} cards livremente`,
    searchPlaceholder: 'Buscar em português, Darija, inglês ou francês...',
    modalTitle: 'Adicionar Expressão ao SRS',
    fieldPt: 'Frase em Português do Brasil *',
    fieldDarijaLat: 'Darija (Latim) *',
    fieldDarijaAr: 'Darija (عربي - opcional)',
    fieldMeaningEn: 'Significado em Inglês / Francês (opcional)',
    fieldCategory: 'Categoria',
    fieldPhonetic: 'Dica de pronúncia (opcional)',
    fieldFrenchBridge: 'Ponte Francês / Falso Amigo (opcional)',
    fieldExample: 'Frase de exemplo (opcional)',
    validationError: 'Preencha pelo menos a frase em português e a tradução.',
    cancel: 'Cancelar',
    saveCard: 'Salvar no Baralho',
  },
  practice: {
    kicker: 'Laboratório de Prática Ativa',
    title: 'Treinos Diários de Escuta, Memória e Conversação',
    statsLine: (l, m, b, d, s, rDone, rTot) =>
      `${l} quiz áudio · ${m} pares · ${b} frases · ${d} ditados · ${s} fala · ${rDone}/${rTot} simulações`,
    modes: {
      listen: 'Ouça e Escolha',
      match: 'Combinar Pares',
      builder: 'Montar Frases',
      ditado: 'Ditado',
      fala: 'Fala (Voz)',
      situacoes: 'Situações (5)',
    },
    listenTitle: 'Ouça e Escolha (Quiz Auditivo)',
    listenSubtitle: 'Ouça a frase em pt-BR sem texto e escolha o significado certo — ideal desde o Dia 1.',
    listenPrompt: 'Toque em Ouvir e escolha o significado correspondente:',
    listenPlayCta: 'Tocar Áudio',
    listenScore: (c, t, st) => `Acertos: ${c}/${t} · Sequência: ${st}`,
    listenCorrect: 'Acertou! Você entendeu de ouvido.',
    listenWrong: 'Quase lá — ouça de novo e veja a frase:',
    nextQuestion: 'Próxima Frase',
    matchTitle: 'Combinar Pares (Velocidade)',
    matchSubtitle: 'Toque na frase em português (toca o áudio!) e combine com o significado.',
    matchTip: 'Escolha uma frase à esquerda e o significado equivalente à direita.',
    matchTime: 'Tempo',
    matchStreak: 'Sequência',
    matchMistakes: 'Erros',
    matchColPt: 'Português do Brasil (toque para ouvir)',
    matchColMeaning: 'Significado',
    matchRoundComplete: 'Rodada concluída! Ótimo reflexo!',
    matchRoundSummary: (secs, mis) => `Concluído em ${secs}s com ${mis} erro${mis === 1 ? '' : 's'} (+20 XP).`,
    newRound: 'Nova Rodada',
    builderTitle: 'Montador de Frases (Blocos)',
    builderSubtitle: 'Leia o significado e toque nos blocos em português na ordem natural do Brasil.',
    builderPrompt: 'Monte esta frase em português do Brasil:',
    builderDropPlaceholder: 'Toque nas palavras abaixo para montar a frase...',
    builderCheck: 'Verificar Frase',
    builderPerfect: 'Frase natural no Brasil! +15 XP',
    builderTryAgain: 'Quase lá! Confira a ordem correta:',
    builderCorrectOrder: 'Ordem natural no Brasil:',
    builderNext: 'Próxima Frase',
    dictationOf: (i, t) => `Ditado ${i} de ${t}`,
    dictationTitle: 'Ouça em pt-BR e reconstrua a frase',
    dictationWordBank: 'Banco de Palavras (Fácil)',
    dictationTyping: 'Digitar (Difícil)',
    dictationAudioPrompt: 'Ouça em velocidade Normal (1.0x) ou Devagar (0.75x)',
    dictationPlayCta: 'Tocar Ditado',
    dictationShowHint: 'Precisa de ajuda? Ver significado',
    dictationHideHint: 'Ocultar significado',
    dictationChipsPlaceholder: 'Toque nas palavras abaixo na ordem que ouviu...',
    dictationTypePlaceholder: 'Digite exatamente o que você ouviu em português...',
    dictationClear: 'Limpar',
    dictationVerify: 'Verificar Resposta',
    dictationNext: 'Próximo',
    dictationExact: 'Perfeito! 100% correto!',
    dictationAccuracy: (pct) => `Precisão: ${pct}%`,
    dictationWordByWord: 'Comparação palavra por palavra',
    dictationFullSentence: 'Frase completa:',
    speakingOf: (i, t) => `Treino de Fala ${i} de ${t}`,
    speakingFocus: 'Foco:',
    speakingTitle: 'Ouça o modelo e fale em voz alta (pt-BR)',
    speakingPlayModel: 'Ouvir Modelo',
    speakingTipLabel: 'Dica de pronúncia:',
    speakingStartMic: 'Falar Agora (pt-BR)',
    speakingStopMic: 'Parar Gravação',
    speakingNext: 'Próxima Frase',
    speakingUnsupported:
      'Este navegador não suporta reconhecimento de voz automático. Ouça o modelo, repita em voz alta e teste manualmente abaixo.',
    speakingTranscriptLabel: 'Transcrição captada (ou digite manualmente):',
    speakingListeningPlaceholder: 'Ouvindo você falar em português...',
    speakingInputPlaceholder: 'Sua fala aparecerá aqui...',
    speakingEvaluate: 'Avaliar Pronúncia',
    speakingSimilarity: (pct) => `Similaridade: ${pct}%`,
    speakingGreat: 'Pronúncia excelente!',
    speakingGood: 'Muito bom! Bem compreensível.',
    speakingRetry: 'Tente repetir mais devagar as palavras destacadas.',
    speakingReinforce: 'Palavras para reforçar:',
    roleplaySelectTitle: 'Escolha uma situação real no Brasil',
    roleplayCompleted: 'Concluída',
    roleplayInteractiveLabel: 'Simulação Interativa',
    roleplayRestart: 'Reiniciar',
    roleplayYourAnswer: 'Sua resposta:',
    roleplayNatural: 'Natural no Brasil!',
    roleplayAcceptable: 'Aceitável / Compreensível',
    roleplayTrap: 'Armadilha / Atenção!',
    roleplayFinishedTitle: 'Simulação concluída! (+30 XP)',
    roleplayFinishedBody: (title) => `Você completou “${title}”. Refaça para testar outras respostas.`,
    roleplayPracticeAgain: 'Praticar Novamente',
    roleplayChoosePrompt: 'Escolha como responder:',
  },
  phrasebook: {
    kicker: 'Guia Rápido para o Dia a Dia no Brasil',
    title: 'Guia de Frases de Sobrevivência',
    subtitle: 'Busca rápida em 106+ frases brasileiras reais com áudio 1-toque, favoritos e fila de estudo.',
    searchPlaceholder: 'Buscar frases (ex.: Pix, farmácia, água, polícia, febre)...',
    filterAll: 'Todas',
    filterFavorites: 'Favoritas',
    filterQueued: 'Fila de Hoje',
    favoritesCount: (n) => `${n} salvas`,
    queuedCount: (n) => `${n} na fila`,
    saveFavorite: 'Favoritar',
    savedFavorite: 'Favorita',
    addToQueue: 'Adicionar à Fila de Hoje',
    inQueue: 'Na Fila de Hoje',
    goToStudyQueue: (n) => `Estudar Fila (${n})`,
    noResults: 'Nenhuma frase encontrada. Tente outro termo de busca.',
    phraseCount: (s, t) => `Mostrando ${s} de ${t} frases`,
  },
  exam: {
    kicker: 'Simulado Oficial · Portaria MJSP nº 623/2020',
    title: 'Exame Presencial MEC de Naturalização',
    subtitle: '4 partes (10 pontos cada · 40 pontos no total · 15 min por etapa). Nota mínima: 24/40 (60%).',
    partsSummary: [
      '1. Compreensão Auditiva — 2 áudios (máx. 2 plays) · 10 questões (10 pts)',
      '2. Compreensão Leitora — 3 textos reais do Brasil · 10 questões (10 pts)',
      '3. Expressão Escrita — Redação 80–150 palavras + rubrica / IA (10 pts)',
      '4. Expressão Oral — 5 perguntas de entrevista com gravação (10 pts)',
    ],
    bestScore: (b, pass) => `Melhor nota: ${b}/40 (${pass ? 'Aprovado' : 'Reforçar'})`,
    notTakenYet: 'Ainda não realizado',
    startMock: 'Iniciar Simulado',
    historyTitle: (c) => `Histórico de Simulados (${c})`,
    noHistory: (n) => `Nenhum simulado finalizado ainda para ${n}. Comece pelo Simulado MEC 01!`,
    colExam: 'Simulado',
    colListening: 'Auditiva',
    colReading: 'Leitora',
    colWriting: 'Escrita',
    colOral: 'Oral',
    colTotal: 'Total',
    colStatus: 'Status',
    statusPass: 'APROVADO',
    statusFail: 'REFORÇAR',
    exit: 'Sair',
    step1: '1. Auditiva',
    step2: '2. Leitora',
    step3: '3. Escrita',
    step4: '4. Oral',
    part1Title: 'Parte 1 — Compreensão Auditiva (10 pts)',
    part1Hint: 'Assim como na prova oficial do MEC, cada áudio pode ser reproduzido no máximo 2 vezes.',
    playsUsed: (u) => `Reproduções: ${u}/2`,
    playAudio: 'Tocar Áudio',
    limitReached: 'Limite (2/2)',
    nextPart2: 'Ir para Parte 2: Leitora',
    part2Title: 'Parte 2 — Compreensão Leitora (10 pts)',
    part2Hint: 'Leia com atenção os 3 textos brasileiros abaixo e responda às 10 questões.',
    backPart1: 'Voltar: Auditiva',
    nextPart3: 'Ir para Parte 3: Escrita',
    part3Title: 'Parte 3 — Expressão Escrita (10 pts)',
    yourEssayLabel: 'Sua redação em Português do Brasil:',
    wordCount: (c, min, max) => `${c} palavras (meta: ${min}–${max})`,
    essayPlaceholder: 'Escreva seu texto aqui em português...',
    checklistTitle: 'Checklist antes de entregar',
    showModel: 'Comparar com Resposta Modelo',
    hideModel: 'Ocultar Resposta Modelo',
    aiCorrectBtn: 'Corrigir com Tutor IA (Opcional)',
    aiCorrectLoading: 'Corrigindo com Tutor IA...',
    aiMinCharsError: 'Escreva pelo menos 20 caracteres antes de pedir correção ao Tutor IA.',
    aiOfflineError: 'Sem conexão com o servidor de IA. Conclua normalmente usando a rubrica offline abaixo.',
    modelAnswerTitle: 'Modelo de Resposta Nota 10 (MEC)',
    aiFeedbackTitle: 'Correção do Tutor IA',
    aiCorrectedVersion: 'Versão corrigida:',
    rubricTitle: 'Rubrica de Autoavaliação Offline (0–10 pts)',
    backPart2: 'Voltar: Leitora',
    nextPart4: 'Ir para Parte 4: Oral',
    part4Title: 'Parte 4 — Expressão Oral (10 pts)',
    part4Hint: 'Ouça cada pergunta do examinador, grave sua resposta (ou pratique em voz alta) e dê de 0 a 2 pontos.',
    oralSelfScore: 'Autoavaliação Oral:',
    questionNum: (i, t) => `Pergunta ${i} de ${t}`,
    listenExaminer: 'Ouvir Examinador',
    suggestedPoints: 'Pontos sugeridos:',
    recordAnswer: 'Gravar Resposta',
    stopRecording: 'Parar Gravação',
    showSample: 'Ver Exemplo de Resposta',
    hideSample: 'Ocultar Exemplo',
    sampleAnswerLabel: 'Exemplo de resposta:',
    selfScorePrompt: 'Autoavaliação (0–2 pts):',
    backPart3: 'Voltar: Escrita',
    finishExam: 'Finalizar e Corrigir Simulado',
    resultsPassedBanner: 'APROVADO NO SIMULADO MEC!',
    resultsFailedBanner: 'ABAIXO DA NOTA DE CORTE (24/40) — CONTINUE PRATICANDO',
    minScoreNote: 'mínimo 60% / 24 pts',
    backToExams: 'Voltar aos Simulados',
    retakeExam: 'Refazer este Simulado',
    wrongAnswersTitle: (c) => `Revisão das Questões com Erro (${c})`,
    allCorrectCongrats: 'Parabéns! Você gabaritou todas as questões de Auditiva e Leitora!',
    partLabel: 'Parte:',
    yourChoice: 'Sua resposta:',
    correctChoice: 'Resposta correta:',
    unanswered: 'Não respondida',
    micUnsupported: 'Gravação não suportada neste navegador. Pratique falando em voz alta e use a autoavaliação.',
    micDenied: 'Não foi possível acessar o microfone. Verifique as permissões ou avalie diretamente.',
  },
  settingsModal: {
    title: 'Configurações e Backup',
    closeAria: 'Fechar configurações',
    uiLangSection: 'Idioma da Interface',
    displaySection: 'Camadas de Apoio (perfil atual)',
    profilesSection: 'Perfis do Casal (Progresso Independente)',
    profile1Label: 'Nome do Perfil 1',
    profile2Label: 'Nome do Perfil 2',
    saveNames: 'Salvar Nomes',
    namesSavedMsg: 'Nomes dos perfis atualizados!',
    backupSection: 'Backup Local (Exportar / Importar JSON)',
    backupDesc: 'Todo o seu progresso, cards SRS, favoritos, anotações e simulados ficam salvos offline neste dispositivo.',
    exportJson: 'Exportar Backup JSON',
    importJson: 'Importar Backup JSON',
    exportSuccess: 'Backup JSON baixado!',
    importSuccess: 'Progresso restaurado do backup JSON!',
    fileReadError: 'Erro ao ler o arquivo selecionado.',
    offlineTitle: 'Modo Offline + Tutor IA Opcional',
    offlineDesc: '100% das aulas, áudios em pt-BR, flashcards SRS, jogos, frases e simulados MEC funcionam sem internet.',
  },
};

export const UI_STRINGS: Record<UiLanguage, UiStrings> = {
  en: EN,
  fr: FR,
  darija: DARIJA,
  pt: PT,
};

export function getUiStrings(lang: UiLanguage): UiStrings {
  return UI_STRINGS[lang] ?? EN;
}
