import type { UiLanguage } from '../types';

export interface ExtraUiStrings {
  voice: {
    sectionTitle: string;
    speakerLabel: string;
    female: string;
    male: string;
    activeFemaleVoice: string;
    activeMaleVoice: string;
    testFemale: string;
    testMale: string;
    pitchFallbackBadge: string;
    nativeVoiceBadge: string;
    iosMacTipTitle: string;
    iosMacTipBody: string;
    noVoicesDetected: string;
  };
  audioChips: {
    playAll: string;
    playing: string;
    stop: string;
    tapWordTip: string;
  };
  shadowing: {
    title: string;
    start: string;
    pause: string;
    resume: string;
    restart: string;
    stop: string;
    listeningNow: string;
    repeatNow: string;
    pausedLabel: string;
    lineProgress: (current: number, total: number) => string;
    finished: string;
    subtitle: string;
  };
  converse: {
    title: string;
    subtitle: string;
    liveChatTab: string;
    levelCheckTab: string;
    chooseScenario: string;
    typeOrSpeakPlaceholder: string;
    send: string;
    speakBtn: string;
    listeningMic: string;
    stopMic: string;
    editBeforeSendHint: string;
    showTranslation: string;
    hideTranslation: string;
    naturalBadge: string;
    moreNaturalLabel: string;
    saveToCards: string;
    savedToCards: string;
    resetChat: string;
    evaluateCta: string;
    turnsProgress: (current: number, needed: number) => string;
    orTakeGuidedTest: string;
    evaluatingNow: string;
    aiModeBadge: string;
    offlineCoachBadge: string;
    guidedTitle: string;
    guidedSubtitle: string;
    questionOf: (current: number, total: number) => string;
    guidedPlaceholder: string;
    nextQuestion: string;
    finishAndEvaluate: string;
    startGuidedTest: string;
    retakeTest: string;
    reportTitle: string;
    estimatedLevel: string;
    mecReadiness: string;
    syncedToDashboard: string;
    skillGrammar: string;
    skillVocab: string;
    skillNaturalness: string;
    skillClarity: string;
    strengthsTitle: string;
    weaknessesTitle: string;
    openModule: string;
    correctionsTitle: string;
    addAllCorrections: string;
    correctionsAdded: (count: number) => string;
    historyTitle: string;
    noHistoryYet: string;
    modeConversation: string;
    modeGuided: string;
    openInPracticeCta: string;
    openInPracticeDesc: string;
  };
  quickHelper: {
    fabLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    translateBtn: string;
    translating: string;
    naturalSpokenLabel: string;
    formalPoliteLabel: string;
    pronunciationLabel: string;
    saveToDeck: string;
    savedToDeck: string;
    tryExamples: string;
    examples: string[];
    offlineBadge: string;
    aiBadge: string;
  };
  verbs: {
    tabLabel: string;
    title: string;
    subtitle: string;
    referenceMode: string;
    drillMode: string;
    searchPlaceholder: string;
    present: string;
    past: string;
    nearFuture: string;
    pronounHeader: string;
    noTuVosNote: string;
    exampleLabel: string;
    drillTitle: string;
    drillSubtitle: string;
    startDrill: string;
    timeLeft: string;
    scoreLabel: string;
    checkAnswer: string;
    nextBlank: string;
    correctFeedback: string;
    wrongFeedback: (expected: string) => string;
    drillFinishedTitle: string;
    drillFinishedSummary: (correct: number, total: number) => string;
    playAgain: string;
  };
  weakSpots: {
    cardTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    countLabel: (count: number) => string;
    reviewCta: string;
    modalTitle: string;
    modalSubtitle: string;
    progressStreak: (streak: number) => string;
    graduatedBadge: string;
    showAnswer: string;
    iGotIt: string;
    stillHard: string;
    sourceLabels: {
      quiz: string;
      dictation: string;
      verb: string;
      tutor: string;
    };
    sessionDoneTitle: string;
    sessionDoneDesc: string;
    closeBtn: string;
    latestLevelBadge: (level: string) => string;
  };
}

const EN_EXTRA: ExtraUiStrings = {
  voice: {
    sectionTitle: 'Brazilian Portuguese Voice (pt-BR)',
    speakerLabel: 'Speaker Voice',
    female: 'Female',
    male: 'Male',
    activeFemaleVoice: 'Active Female voice',
    activeMaleVoice: 'Active Male voice',
    testFemale: 'Test Female Voice',
    testMale: 'Test Male Voice',
    pitchFallbackBadge: 'Smart pitch adjustment',
    nativeVoiceBadge: 'Native pt-BR voice',
    iosMacTipTitle: 'Want distinct native Brazilian voices?',
    iosMacTipBody:
      'Your browser currently exposes only 1 Brazilian voice, so we apply a natural pitch shift for Male/Female. On iPhone/iPad or Mac, open Settings → Accessibility → Spoken Content → Voices → Portuguese (Brazil) and download Luciana (Female) and Felipe (Male).',
    noVoicesDetected: 'Default browser pt-BR speech synthesizer',
  },
  audioChips: {
    playAll: 'Play All',
    playing: 'Playing...',
    stop: 'Stop',
    tapWordTip: 'Tap any Brazilian word chip to hear it cleanly, or tap Play All.',
  },
  shadowing: {
    title: 'Shadowing Mode',
    start: 'Shadowing (Listen → 3s Repeat)',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    stop: 'Stop',
    listeningNow: 'Listen carefully...',
    repeatNow: 'Repeat aloud now...',
    pausedLabel: 'Shadowing paused',
    lineProgress: (c, t) => `Line ${c} of ${t}`,
    finished: 'Shadowing round complete!',
    subtitle: 'Plays each Brazilian phrase, then gives you 3 seconds to repeat aloud.',
  },
  converse: {
    title: 'Converse & Level Check',
    subtitle: 'Practice real Brazilian conversations by voice or text, get gentle inline coaching, and measure your CEFR & MEC readiness.',
    liveChatTab: 'Live Brazilian Tutor',
    levelCheckTab: 'Level Test & Report',
    chooseScenario: 'Choose a real-life scenario',
    typeOrSpeakPlaceholder: 'Reply in Portuguese (or tap the mic to speak)...',
    send: 'Send',
    speakBtn: 'Speak pt-BR',
    listeningMic: 'Listening...',
    stopMic: 'Done',
    editBeforeSendHint: 'Voice transcript appears in the box — edit before sending if needed.',
    showTranslation: 'Show translation',
    hideTranslation: 'Hide translation',
    naturalBadge: 'Natural in Brazil!',
    moreNaturalLabel: 'More natural way:',
    saveToCards: '+ Save to Cards',
    savedToCards: 'Saved',
    resetChat: 'New Chat',
    evaluateCta: 'Evaluate My Portuguese Level',
    turnsProgress: (c, n) => `${c}/${n} turns for chat evaluation`,
    orTakeGuidedTest: 'Or take the 5-Question Guided Level Test',
    evaluatingNow: 'Analyzing your Portuguese...',
    aiModeBadge: 'Live AI Tutor',
    offlineCoachBadge: 'Offline Coach',
    guidedTitle: '5-Question Guided Level Test',
    guidedSubtitle: 'Answer 5 progressive real-life Brazilian prompts (from A1 to B1) by typing or speaking to get your CEFR level and MEC readiness report.',
    questionOf: (c, t) => `Question ${c} of ${t}`,
    guidedPlaceholder: 'Write or speak your answer in Portuguese...',
    nextQuestion: 'Next Question',
    finishAndEvaluate: 'Get My Level Report',
    startGuidedTest: 'Start 5-Question Level Test',
    retakeTest: 'Take Level Test Again',
    reportTitle: 'Portuguese Level Report Card',
    estimatedLevel: 'Estimated Level',
    mecReadiness: 'MEC Exam Readiness',
    syncedToDashboard: 'Synced to Dashboard readiness',
    skillGrammar: 'Grammar Accuracy',
    skillVocab: 'Everyday Vocabulary',
    skillNaturalness: 'Brazilian Naturalness',
    skillClarity: 'Communication Clarity',
    strengthsTitle: 'Your Strengths',
    weaknessesTitle: 'Top Focus Areas & Direct Lessons',
    openModule: 'Study Lesson',
    correctionsTitle: 'Phrases to Master',
    addAllCorrections: 'Add My Corrections to Flashcards',
    correctionsAdded: (n) => `${n} correction(s) added to your Flashcards!`,
    historyTitle: 'Level History Log',
    noHistoryYet: 'Complete a 4+ turn conversation or the 5-question guided test to see your level progress over time.',
    modeConversation: 'Live Conversation',
    modeGuided: '5-Question Test',
    openInPracticeCta: 'Open AI Tutor & Level Check',
    openInPracticeDesc: 'Chat in real Brazilian Portuguese with inline coaching & CEFR assessment.',
  },
  quickHelper: {
    fabLabel: 'How do I say...?',
    title: 'How Do I Say This in Brazil?',
    subtitle: 'Type or speak in English, French, or Darija — get natural spoken & polite Brazilian Portuguese instantly.',
    placeholder: 'e.g., "Do you accept Pix?" or "Bghit n9ta3 ticket"',
    translateBtn: 'Translate to pt-BR',
    translating: 'Finding natural Brazilian phrasing...',
    naturalSpokenLabel: 'Natural Spoken Brazilian Portuguese',
    formalPoliteLabel: 'Polite / Formal (Polícia Federal, Work, Offices)',
    pronunciationLabel: 'Pronunciation Guide',
    saveToDeck: 'Save to My SRS Deck',
    savedToDeck: 'Saved to Flashcards',
    tryExamples: 'Quick examples:',
    examples: [
      'Do you accept Pix?',
      'Where can I renew my CRNM?',
      'Can I pay in installments?',
      'I have a headache and need medicine',
    ],
    offlineBadge: 'Offline Phrase Matcher',
    aiBadge: 'Live Brazilian Helper',
  },
  verbs: {
    tabLabel: 'Top 25 Verbs',
    title: 'Top 25 Brazilian Verbs Hub',
    subtitle: 'Practical spoken Brazilian conjugation only (eu, você, a gente, eles/elas — no outdated tu/vós).',
    referenceMode: 'Verb Reference (25)',
    drillMode: '2-Min Fill-in-the-Blank Drill',
    searchPlaceholder: 'Search verb (e.g., fazer, ir, want, msha)...',
    present: 'Present',
    past: 'Simple Past',
    nearFuture: 'Near Future (vou + verb)',
    pronounHeader: 'Who',
    noTuVosNote: 'Spoken Brazil tip: Brazilians almost always use "você" and "a gente" in daily life.',
    exampleLabel: 'Real Brazilian sentence:',
    drillTitle: '2-Minute Brazilian Verb Drill',
    drillSubtitle: 'Type the missing verb form in Present, Simple Past, or Near Future before the timer runs out.',
    startDrill: 'Start 2-Min Drill',
    timeLeft: 'Time',
    scoreLabel: 'Score',
    checkAnswer: 'Check',
    nextBlank: 'Next Verb',
    correctFeedback: 'Spot on! Natural Brazilian form.',
    wrongFeedback: (exp) => `Natural form: "${exp}" (added to Weak Spots)`,
    drillFinishedTitle: '2-Minute Drill Complete!',
    drillFinishedSummary: (c, t) => `You nailed ${c} out of ${t} Brazilian verb forms.`,
    playAgain: 'Run Another 2-Min Drill',
  },
  weakSpots: {
    cardTitle: 'My Weak Spots',
    emptyTitle: 'No weak spots queued',
    emptyDesc: 'Missed quizzes, dictations, verb blanks, and tutor corrections will appear here automatically for quick 5-minute review.',
    countLabel: (n) => `${n} item${n === 1 ? '' : 's'} to strengthen`,
    reviewCta: 'Review Weak Spots (5 min)',
    modalTitle: 'Weak Spots Targeted Review',
    modalSubtitle: 'Answer an item correctly twice in a row to graduate it out of your Weak Spots queue.',
    progressStreak: (s) => `${s}/2 mastery checks`,
    graduatedBadge: 'Graduated!',
    showAnswer: 'Reveal Natural Portuguese',
    iGotIt: 'I got it right',
    stillHard: 'Still tricky — keep reviewing',
    sourceLabels: {
      quiz: 'Module Quiz',
      dictation: 'Dictation',
      verb: 'Verb Drill',
      tutor: 'Tutor Coaching',
    },
    sessionDoneTitle: 'Weak Spots Review Complete!',
    sessionDoneDesc: 'Great consistency — every review locks natural Brazilian Portuguese deeper into memory.',
    closeBtn: 'Done',
    latestLevelBadge: (lvl) => `Level: ${lvl}`,
  },
};

const FR_EXTRA: ExtraUiStrings = {
  voice: {
    sectionTitle: 'Voix Portugais Brésilien (pt-BR)',
    speakerLabel: 'Voix du locuteur',
    female: 'Femme',
    male: 'Homme',
    activeFemaleVoice: 'Voix féminine active',
    activeMaleVoice: 'Voix masculine active',
    testFemale: 'Tester voix Femme',
    testMale: 'Tester voix Homme',
    pitchFallbackBadge: 'Ajustement tonal naturel',
    nativeVoiceBadge: 'Voix pt-BR native',
    iosMacTipTitle: 'Envie de deux vraies voix brésiliennes ?',
    iosMacTipBody:
      'Votre navigateur ne propose actuellement qu’une seule voix pt-BR ; nous appliquons donc un ajustement tonal naturel. Sur iPhone/iPad ou Mac : Réglages → Accessibilité → Contenu énoncé → Voix → Portugais (Brésil) et téléchargez Luciana (Femme) et Felipe (Homme).',
    noVoicesDetected: 'Synthèse vocale pt-BR par défaut du navigateur',
  },
  audioChips: {
    playAll: 'Tout écouter',
    playing: 'Lecture...',
    stop: 'Arrêter',
    tapWordTip: 'Touchez chaque mot brésilien pour l’écouter clairement, ou touchez Tout écouter.',
  },
  shadowing: {
    title: 'Mode Shadowing',
    start: 'Shadowing (Écouter → 3s Répéter)',
    pause: 'Pause',
    resume: 'Reprendre',
    restart: 'Recommencer',
    stop: 'Arrêter',
    listeningNow: 'Écoutez bien...',
    repeatNow: 'Répétez à voix haute...',
    pausedLabel: 'Shadowing en pause',
    lineProgress: (c, t) => `Phrase ${c} sur ${t}`,
    finished: 'Session de shadowing terminée !',
    subtitle: 'Lit chaque phrase brésilienne puis vous laisse 3 secondes pour répéter à voix haute.',
  },
  converse: {
    title: 'Converser & Évaluer mon niveau',
    subtitle: 'Pratiquez de vraies conversations brésiliennes à la voix ou au texte, recevez un coaching doux et mesurez votre niveau CECR & MEC.',
    liveChatTab: 'Tuteur Brésilien',
    levelCheckTab: 'Test de niveau & Bilan',
    chooseScenario: 'Choisissez une situation réelle',
    typeOrSpeakPlaceholder: 'Répondez en portugais (ou touchez le micro)...',
    send: 'Envoyer',
    speakBtn: 'Parler pt-BR',
    listeningMic: 'Écoute...',
    stopMic: 'Terminer',
    editBeforeSendHint: 'La transcription vocale apparaît dans le champ — modifiez-la si besoin avant d’envoyer.',
    showTranslation: 'Voir la traduction',
    hideTranslation: 'Masquer la traduction',
    naturalBadge: 'Naturel au Brésil !',
    moreNaturalLabel: 'Façon plus naturelle :',
    saveToCards: '+ Ajouter aux cartes',
    savedToCards: 'Enregistré',
    resetChat: 'Nouveau chat',
    evaluateCta: 'Évaluer mon niveau de portugais',
    turnsProgress: (c, n) => `${c}/${n} échanges pour l’évaluation`,
    orTakeGuidedTest: 'Ou passez le Test Guidé en 5 Questions',
    evaluatingNow: 'Analyse de votre portugais...',
    aiModeBadge: 'Tuteur IA en direct',
    offlineCoachBadge: 'Coach hors ligne',
    guidedTitle: 'Test Guidé de Niveau (5 Questions)',
    guidedSubtitle: 'Répondez à 5 situations progressives au Brésil (A1 à B1) par écrit ou à l’oral pour obtenir votre niveau CECR et votre préparation MEC.',
    questionOf: (c, t) => `Question ${c} sur ${t}`,
    guidedPlaceholder: 'Écrivez ou dites votre réponse en portugais...',
    nextQuestion: 'Question suivante',
    finishAndEvaluate: 'Obtenir mon bilan de niveau',
    startGuidedTest: 'Lancer le Test en 5 Questions',
    retakeTest: 'Refaire le test de niveau',
    reportTitle: 'Bilan de niveau en portugais',
    estimatedLevel: 'Niveau estimé',
    mecReadiness: 'Préparation Examen MEC',
    syncedToDashboard: 'Synchronisé au tableau de bord',
    skillGrammar: 'Précision grammaticale',
    skillVocab: 'Vocabulaire quotidien',
    skillNaturalness: 'Naturel brésilien',
    skillClarity: 'Clarté de communication',
    strengthsTitle: 'Vos points forts',
    weaknessesTitle: 'Priorités & leçons recommandées',
    openModule: 'Ouvrir la leçon',
    correctionsTitle: 'Phrases à maîtriser',
    addAllCorrections: 'Ajouter mes corrections aux cartes',
    correctionsAdded: (n) => `${n} correction(s) ajoutée(s) à vos cartes !`,
    historyTitle: 'Historique de niveau',
    noHistoryYet: 'Faites 4 échanges ou le test guidé en 5 questions pour suivre l’évolution de votre niveau.',
    modeConversation: 'Conversation',
    modeGuided: 'Test 5 questions',
    openInPracticeCta: 'Ouvrir Tuteur IA & Test de niveau',
    openInPracticeDesc: 'Discutez en vrai portugais brésilien avec coaching et bilan CECR.',
  },
  quickHelper: {
    fabLabel: 'Comment dire...?',
    title: 'Comment dire ça au Brésil ?',
    subtitle: 'Tapez ou parlez en français, anglais ou darija — obtenez le portugais brésilien naturel et poli.',
    placeholder: 'ex. « Vous acceptez Pix ? » ou « Je veux prendre rendez-vous »',
    translateBtn: 'Traduire en pt-BR',
    translating: 'Recherche de la tournure brésilienne...',
    naturalSpokenLabel: 'Portugais brésilien parlé naturel',
    formalPoliteLabel: 'Poli / Formel (Polícia Federal, Travail, Bureau)',
    pronunciationLabel: 'Guide de prononciation',
    saveToDeck: 'Ajouter à mon deck SRS',
    savedToDeck: 'Ajouté aux cartes',
    tryExamples: 'Exemples rapides :',
    examples: [
      'Vous acceptez Pix ?',
      'Où renouveler mon CRNM ?',
      'Je peux payer en plusieurs fois ?',
      'J’ai mal à la tête et besoin d’un médicament',
    ],
    offlineBadge: 'Guide hors ligne',
    aiBadge: 'Assistant brésilien en direct',
  },
  verbs: {
    tabLabel: '25 Verbes clés',
    title: 'Les 25 verbes brésiliens essentiels',
    subtitle: 'Conjugaison pratique parlée au Brésil uniquement (eu, você, a gente, eles/elas — sans tu/vós).',
    referenceMode: 'Référence (25 verbes)',
    drillMode: 'Exercice chrono 2 min',
    searchPlaceholder: 'Chercher un verbe (ex. fazer, ir, vouloir)...',
    present: 'Présent',
    past: 'Passé simple',
    nearFuture: 'Futur proche (vou + verbe)',
    pronounHeader: 'Sujet',
    noTuVosNote: 'Astuce Brésil : au quotidien, on utilise presque toujours « você » et « a gente ».',
    exampleLabel: 'Phrase réelle au Brésil :',
    drillTitle: 'Exercice verbes brésiliens — 2 minutes',
    drillSubtitle: 'Complétez le verbe au présent, passé ou futur proche avant la fin du chrono.',
    startDrill: 'Lancer les 2 min',
    timeLeft: 'Temps',
    scoreLabel: 'Score',
    checkAnswer: 'Vérifier',
    nextBlank: 'Verbe suivant',
    correctFeedback: 'Parfait ! Forme brésilienne naturelle.',
    wrongFeedback: (exp) => `Forme naturelle : « ${exp} » (ajouté aux Points faibles)`,
    drillFinishedTitle: 'Chrono 2 min terminé !',
    drillFinishedSummary: (c, t) => `Vous avez réussi ${c} formes sur ${t}.`,
    playAgain: 'Relancer 2 minutes',
  },
  weakSpots: {
    cardTitle: 'Mes points faibles',
    emptyTitle: 'Aucun point faible en attente',
    emptyDesc: 'Les erreurs de quiz, dictées, verbes et du tuteur s’ajoutent ici automatiquement pour une révision ciblée de 5 minutes.',
    countLabel: (n) => `${n} élément${n === 1 ? '' : 's'} à consolider`,
    reviewCta: 'Réviser mes points faibles (5 min)',
    modalTitle: 'Révision ciblée des points faibles',
    modalSubtitle: 'Réussissez 2 fois de suite pour valider définitivement un point faible.',
    progressStreak: (s) => `${s}/2 validations`,
    graduatedBadge: 'Maîtrisé !',
    showAnswer: 'Afficher la réponse brésilienne',
    iGotIt: 'J’ai réussi',
    stillHard: 'Encore difficile — garder',
    sourceLabels: {
      quiz: 'Quiz module',
      dictation: 'Dictée',
      verb: 'Exercice verbes',
      tutor: 'Coaching tuteur',
    },
    sessionDoneTitle: 'Révision des points faibles terminée !',
    sessionDoneDesc: 'Bravo ! Chaque révision renforce votre portugais brésilien naturel.',
    closeBtn: 'Terminer',
    latestLevelBadge: (lvl) => `Niveau : ${lvl}`,
  },
};

const DARIJA_EXTRA: ExtraUiStrings = {
  voice: {
    sectionTitle: 'Sawt l-Portugaliya d-Brazil (pt-BR)',
    speakerLabel: 'Sawt l-motakallim',
    female: 'Mra (Female)',
    male: 'Rajel (Male)',
    activeFemaleVoice: 'Sawt l-mra li khddam',
    activeMaleVoice: 'Sawt r-rajel li khddam',
    testFemale: 'Jerreb Sawt l-Mra',
    testMale: 'Jerreb Sawt r-Rajel',
    pitchFallbackBadge: 'Ta3dil sawt tabi3i',
    nativeVoiceBadge: 'Sawt pt-BR asli',
    iosMacTipTitle: 'Bghiti juj aswat brazilia asliya?',
    iosMacTipBody:
      'L-browser dyalek fih ghir sawt wahed d-Brazil daba, dakshi 3lash kanbeddlo n-nabra b-tariqa tabi3iya. F iPhone/iPad wla Mac: Settings → Accessibility → Spoken Content → Voices → Portuguese (Brazil) w telechargi Luciana (Mra) w Felipe (Rajel).',
    noVoicesDetected: 'Sawt pt-BR iftiradi d-browser',
  },
  audioChips: {
    playAll: 'Sme3 Kolshi',
    playing: 'Kayqra...',
    stop: 'Wqqef',
    tapWordTip: 'Brek 3la ay kelma bo7dha bash tsm3ha mzyan, wla brek 3la Sme3 Kolshi.',
  },
  shadowing: {
    title: 'Tariqat Shadowing',
    start: 'Shadowing (Sme3 → 3s 3awed)',
    pause: 'Wqqef shwiya',
    resume: 'Kemmel',
    restart: '3awed mn l-lowel',
    stop: 'Hbes',
    listeningNow: 'Sme3 mzyan...',
    repeatNow: '3awedha b-sawt 3ali daba...',
    pausedLabel: 'Shadowing mwaqqef',
    lineProgress: (c, t) => `Jomla ${c} mn ${t}`,
    finished: 'Kmmelti j-jawla d-Shadowing!',
    subtitle: 'Kayqra kol jomla b-l-braziliya w kay3tik 3 tawani bash t3awedha b-sawt 3ali.',
  },
  converse: {
    title: 'Hder w Qiyyem Mostawak',
    subtitle: 'Tderreb 3la mohadatat haqiqiya f Brazil b-sawt wla b-ktaba, khod nasa2i7 khfifa, w 3ref mostawak (CEFR & MEC).',
    liveChatTab: 'Ostad Brazili',
    levelCheckTab: 'Test d-Mostawa & Taqrîr',
    chooseScenario: 'Khtar mawqif mn l-hayat l-yawmiya',
    typeOrSpeakPlaceholder: 'Jaweb b-l-portugaliya (wla brek 3la l-micro)...',
    send: 'Sifet',
    speakBtn: 'Hder pt-BR',
    listeningMic: 'Kansme3...',
    stopMic: 'Safi',
    editBeforeSendHint: 'L-hdra dyalek katkteb hna — tqder t3ddelha qbel ma tsifetha.',
    showTranslation: 'Werri tarjama',
    hideTranslation: 'Khbbi tarjama',
    naturalBadge: 'Tabi3iya f Brazil!',
    moreNaturalLabel: 'Tariqa tabi3iya kter:',
    saveToCards: '+ Zidha f l-Kartat',
    savedToCards: 'Tzadt',
    resetChat: 'Mohadata jdida',
    evaluateCta: 'Qiyyem Mostawaya f l-Portugaliya',
    turnsProgress: (c, n) => `${c}/${n} rodod bash tqiyyem`,
    orTakeGuidedTest: 'Wla dwwez Test Mowajjah f 5 As2ila',
    evaluatingNow: 'Kan7ellel l-portugaliya dyalek...',
    aiModeBadge: 'Ostad AI Mobashir',
    offlineCoachBadge: 'Coach Offline',
    guidedTitle: 'Test d-Mostawa (5 As2ila)',
    guidedSubtitle: 'Jaweb 3la 5 as2ila mn A1 l B1 b-l-ktaba wla b-sawt bash takhod mostawak w nisbat l-isti3dad l-imti7an MEC.',
    questionOf: (c, t) => `So2al ${c} mn ${t}`,
    guidedPlaceholder: 'Kteb wla qul jawabek b-l-portugaliya...',
    nextQuestion: 'So2al li jay',
    finishAndEvaluate: '3tini Taqrîr d-Mostawa',
    startGuidedTest: 'Bda Test d-5 As2ila',
    retakeTest: '3awed Test d-Mostawa',
    reportTitle: 'Taqrîr Mostawak f l-Portugaliya',
    estimatedLevel: 'L-Mostawa l-Moqaddar',
    mecReadiness: 'Isti3dad l-Imti7an MEC',
    syncedToDashboard: 'T7ddet f saf7at Lyoum',
    skillGrammar: 'L-Qawa3id (Grammar)',
    skillVocab: 'L-Mofradat l-Yawmiya',
    skillNaturalness: 'Tabi3iya f Brazil',
    skillClarity: 'L-Wodo7 f t-Tawasol',
    strengthsTitle: 'Noqat l-Qowa dyalek',
    weaknessesTitle: 'Ash khasak t7essen + Doros mobashira',
    openModule: 'Qra D-Ders',
    correctionsTitle: 'Jomal khasak t7fedhom',
    addAllCorrections: 'Zid Tas7i7ati l-Kartat',
    correctionsAdded: (n) => `Tzadt ${n} tas7i7at f l-Kartat dyalek!`,
    historyTitle: 'Tarikh t-Tatawor dyalek',
    noHistoryYet: 'Kemmel 4 rodod f l-mohadata wla test d-5 as2ila bash tshuf tatawor mostawak.',
    modeConversation: 'Mohadata',
    modeGuided: 'Test 5 As2ila',
    openInPracticeCta: 'Fte7 Ostad AI & Test d-Mostawa',
    openInPracticeDesc: 'Hder b-l-portugaliya d-Brazil m3a tas7i7 khfif w taqyim CEFR.',
  },
  quickHelper: {
    fabLabel: 'Kifash ngul...?',
    title: 'Kifash Kangul Hadi f Brazil?',
    subtitle: 'Kteb wla hder b-Darija, Français, wla English — khod l-portugaliya tabi3iya w l-mohtarama f blasa.',
    placeholder: 'Matal: "Wash katqeblo Pix?" wla "Bghit njedded CRNM"',
    translateBtn: 'Terjem l-pt-BR',
    translating: 'Kanqelleb 3la l-jomla t-tabi3iya...',
    naturalSpokenLabel: 'Portugaliya tabi3iya d-sharî3 (Brazil)',
    formalPoliteLabel: 'Mohtarama / Rasmiya (Polícia Federal, Khedma)',
    pronunciationLabel: 'Kifash tnteqha',
    saveToDeck: 'Zidha f Kartat SRS',
    savedToDeck: 'Tzadt f l-Kartat',
    tryExamples: 'Amtila sri3a:',
    examples: [
      'Wash katqeblo Pix?',
      'Fin nqder njedded CRNM?',
      'Wash nqder nkhlles b-taqsit?',
      'Rasi kaydrrni w bghit dwa',
    ],
    offlineBadge: 'Mosa3id Offline',
    aiBadge: 'Mosa3id Brazili Mobashir',
  },
  verbs: {
    tabLabel: '25 Af3al Asasiya',
    title: 'Aham 25 Fi3l f Brazil',
    subtitle: 'Tasrif l-3amali f Brazil ghir (eu, você, a gente, eles/elas — bla tu/vós).',
    referenceMode: 'Jadwal l-Af3al (25)',
    drillMode: 'Tamrin 2 Dqayeq',
    searchPlaceholder: 'Qelleb 3la fi3l (matal: fazer, ir, msha, bgha)...',
    present: 'Daba (Present)',
    past: 'L-Madi (Past)',
    nearFuture: 'L-Mostaqbal (vou + fi3l)',
    pronounHeader: 'Damir',
    noTuVosNote: 'Nasi7a f Brazil: n-nas kaysta3mlo dima "você" w "a gente" f l-hdra l-yawmiya.',
    exampleLabel: 'Mital haqiqi f Brazil:',
    drillTitle: 'Tamrin l-Af3al — 2 Dqayeq',
    drillSubtitle: 'Kteb l-fi3l s-s7i7 f l-hadir, l-madi, wla l-mostaqbal qbel ma yssali l-weqt.',
    startDrill: 'Bda Tamrin 2 Dqayeq',
    timeLeft: 'L-Weqt',
    scoreLabel: 'Noqta',
    checkAnswer: 'T7eqqeq',
    nextBlank: 'L-Fi3l li jay',
    correctFeedback: 'Mzyan bzaf! Hadi hiya t-tariqa d-Brazil.',
    wrongFeedback: (exp) => `S-s7i7a hiya: "${exp}" (tzadt f Noqat D-Da3f)`,
    drillFinishedTitle: 'Salliti Tamrin 2 Dqayeq!',
    drillFinishedSummary: (c, t) => `Jebti ${c} s7a7 mn ${t} af3al.`,
    playAgain: '3awed 2 Dqayeq Okhra',
  },
  weakSpots: {
    cardTitle: 'Noqat D-Da3f Dyali',
    emptyTitle: 'Ma kayn 7tta noqtat da3f daba',
    emptyDesc: 'Ay ghlet f l-quiz, dikte, af3al, wla m3a l-ostad kaytzad hna otomatik bash traj3o f 5 dqayeq.',
    countLabel: (n) => `${n} jomla khasak traj3ha`,
    reviewCta: 'Raje3 Noqat D-Da3f (5 min)',
    modalTitle: 'Moraja3at Noqat D-Da3f',
    modalSubtitle: 'Jaweb 3la kol wahda s7i7a juj merrat mttab3in bash tkhrej mn la lista.',
    progressStreak: (s) => `${s}/2 s7a7`,
    graduatedBadge: 'Tmqnet!',
    showAnswer: 'Werri l-Jawab s-S7i7',
    iGotIt: 'Jebtha s7i7a',
    stillHard: 'Baqa s3iba — khlliha',
    sourceLabels: {
      quiz: 'Quiz d-Ders',
      dictation: 'Dikte',
      verb: 'Tamrin Af3al',
      tutor: 'Tas7i7 l-Ostad',
    },
    sessionDoneTitle: 'Salliti Moraja3at Noqat D-Da3f!',
    sessionDoneDesc: 'Brafu! Kol moraja3a katkhlli l-portugaliya ttrsekh f rasek.',
    closeBtn: 'Safi',
    latestLevelBadge: (lvl) => `Mostawa: ${lvl}`,
  },
};

const PT_EXTRA: ExtraUiStrings = {
  voice: {
    sectionTitle: 'Voz em Português do Brasil (pt-BR)',
    speakerLabel: 'Voz do locutor',
    female: 'Feminina',
    male: 'Masculina',
    activeFemaleVoice: 'Voz feminina ativa',
    activeMaleVoice: 'Voz masculina ativa',
    testFemale: 'Testar Voz Feminina',
    testMale: 'Testar Voz Masculina',
    pitchFallbackBadge: 'Ajuste natural de tom',
    nativeVoiceBadge: 'Voz pt-BR nativa',
    iosMacTipTitle: 'Quer duas vozes brasileiras nativas?',
    iosMacTipBody:
      'Seu navegador possui apenas 1 voz brasileira instalada no momento, então aplicamos um ajuste natural de tom. No iPhone/iPad ou Mac, abra Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Português (Brasil) e baixe Luciana (Feminina) e Felipe (Masculina).',
    noVoicesDetected: 'Sintetizador pt-BR padrão do navegador',
  },
  audioChips: {
    playAll: 'Ouvir Tudo',
    playing: 'Falando...',
    stop: 'Parar',
    tapWordTip: 'Toque em cada palavra brasileira para ouvir separadamente, ou toque em Ouvir Tudo.',
  },
  shadowing: {
    title: 'Modo Shadowing',
    start: 'Shadowing (Ouvir → 3s Repetir)',
    pause: 'Pausar',
    resume: 'Continuar',
    restart: 'Reiniciar',
    stop: 'Parar',
    listeningNow: 'Ouça com atenção...',
    repeatNow: 'Repita em voz alta agora...',
    pausedLabel: 'Shadowing pausado',
    lineProgress: (c, t) => `Frase ${c} de ${t}`,
    finished: 'Sessão de shadowing concluída!',
    subtitle: 'Reproduz cada frase brasileira e dá 3 segundos para você repetir em voz alta.',
  },
  converse: {
    title: 'Conversar & Avaliar Nível',
    subtitle: 'Pratique conversas reais do Brasil por voz ou texto, receba dicas gentis e avalie seu nível CEFR e prontidão para o MEC.',
    liveChatTab: 'Tutor Brasileiro',
    levelCheckTab: 'Teste de Nível & Relatório',
    chooseScenario: 'Escolha uma situação do dia a dia',
    typeOrSpeakPlaceholder: 'Responda em português (ou toque no microfone)...',
    send: 'Enviar',
    speakBtn: 'Falar pt-BR',
    listeningMic: 'Ouvindo...',
    stopMic: 'Pronto',
    editBeforeSendHint: 'A transcrição aparece na caixa — você pode editar antes de enviar.',
    showTranslation: 'Mostrar tradução',
    hideTranslation: 'Ocultar tradução',
    naturalBadge: 'Natural no Brasil!',
    moreNaturalLabel: 'Jeito mais natural:',
    saveToCards: '+ Salvar nos Cards',
    savedToCards: 'Salvo',
    resetChat: 'Nova Conversa',
    evaluateCta: 'Avaliar Meu Nível de Português',
    turnsProgress: (c, n) => `${c}/${n} mensagens para avaliação`,
    orTakeGuidedTest: 'Ou faça o Teste Guiado de 5 Perguntas',
    evaluatingNow: 'Analisando seu português...',
    aiModeBadge: 'Tutor IA ao Vivo',
    offlineCoachBadge: 'Coach Offline',
    guidedTitle: 'Teste Guiado de Nível (5 Perguntas)',
    guidedSubtitle: 'Responda 5 situações progressivas no Brasil (A1 até B1) por texto ou voz para receber seu nível CEFR e nota de prontidão MEC.',
    questionOf: (c, t) => `Pergunta ${c} de ${t}`,
    guidedPlaceholder: 'Escreva ou fale sua resposta em português...',
    nextQuestion: 'Próxima Pergunta',
    finishAndEvaluate: 'Gerar Meu Relatório',
    startGuidedTest: 'Iniciar Teste de 5 Perguntas',
    retakeTest: 'Fazer Teste Novamente',
    reportTitle: 'Boletim de Nível em Português',
    estimatedLevel: 'Nível Estimado',
    mecReadiness: 'Prontidão Exame MEC',
    syncedToDashboard: 'Sincronizado com o painel Hoje',
    skillGrammar: 'Precisão Gramatical',
    skillVocab: 'Vocabulário do Dia a Dia',
    skillNaturalness: 'Naturalidade Brasileira',
    skillClarity: 'Clareza na Comunicação',
    strengthsTitle: 'Seus Pontos Fortes',
    weaknessesTitle: 'Prioridades & Lições Diretas',
    openModule: 'Estudar Lição',
    correctionsTitle: 'Frases para Dominar',
    addAllCorrections: 'Adicionar Correções aos Flashcards',
    correctionsAdded: (n) => `${n} correção(ões) adicionada(s) aos seus Flashcards!`,
    historyTitle: 'Histórico de Avaliações',
    noHistoryYet: 'Faça 4+ trocas na conversa ou o teste de 5 perguntas para acompanhar sua evolução.',
    modeConversation: 'Conversa ao Vivo',
    modeGuided: 'Teste 5 Perguntas',
    openInPracticeCta: 'Abrir Tutor IA & Teste de Nível',
    openInPracticeDesc: 'Converse em português do Brasil com coaching suave e avaliação CEFR.',
  },
  quickHelper: {
    fabLabel: 'Como digo...?',
    title: 'Como Falo Isso no Brasil?',
    subtitle: 'Digite ou fale em Darija, Inglês ou Francês — veja o português natural e o formal na hora.',
    placeholder: 'Ex.: "Vocês aceitam Pix?" ou "Preciso renovar meu CRNM"',
    translateBtn: 'Traduzir para pt-BR',
    translating: 'Buscando a forma natural no Brasil...',
    naturalSpokenLabel: 'Português Falado Natural (Brasil)',
    formalPoliteLabel: 'Educado / Formal (Polícia Federal, Trabalho)',
    pronunciationLabel: 'Guia de Pronúncia',
    saveToDeck: 'Salvar no Meu Deck SRS',
    savedToDeck: 'Salvo nos Flashcards',
    tryExamples: 'Exemplos rápidos:',
    examples: [
      'Vocês aceitam Pix?',
      'Onde posso renovar o CRNM?',
      'Dá para parcelar no cartão?',
      'Estou com dor de cabeça e preciso de remédio',
    ],
    offlineBadge: 'Guia Offline',
    aiBadge: 'Assistente Brasileiro ao Vivo',
  },
  verbs: {
    tabLabel: '25 Verbos Top',
    title: 'Os 25 Verbos Mais Usados no Brasil',
    subtitle: 'Apenas conjugação prática falada no Brasil (eu, você, a gente, eles/elas — sem tu/vós).',
    referenceMode: 'Guia de Verbos (25)',
    drillMode: 'Desafio 2 Minutos',
    searchPlaceholder: 'Buscar verbo (ex.: fazer, ir, querer, morar)...',
    present: 'Presente',
    past: 'Passado Simples',
    nearFuture: 'Futuro Próximo (vou + verbo)',
    pronounHeader: 'Pessoa',
    noTuVosNote: 'Dica do Brasil: no dia a dia falamos quase sempre "você" e "a gente".',
    exampleLabel: 'Frase real no Brasil:',
    drillTitle: 'Desafio de Verbos — 2 Minutos',
    drillSubtitle: 'Complete o verbo no presente, passado ou futuro próximo antes do tempo acabar.',
    startDrill: 'Começar 2 Minutos',
    timeLeft: 'Tempo',
    scoreLabel: 'Acertos',
    checkAnswer: 'Conferir',
    nextBlank: 'Próximo Verbo',
    correctFeedback: 'Acertou! Forma natural no Brasil.',
    wrongFeedback: (exp) => `Forma natural: "${exp}" (salvo em Pontos Fracos)`,
    drillFinishedTitle: 'Desafio de 2 Minutos Concluído!',
    drillFinishedSummary: (c, t) => `Você acertou ${c} de ${t} conjugações brasileiras.`,
    playAgain: 'Fazer Novo Desafio',
  },
  weakSpots: {
    cardTitle: 'Meus Pontos Fracos',
    emptyTitle: 'Nenhum ponto fraco pendente',
    emptyDesc: 'Erros de quiz, ditados, verbos e correções do tutor entram aqui automaticamente para revisão rápida de 5 minutos.',
    countLabel: (n) => `${n} item${n === 1 ? '' : 's'} para reforçar`,
    reviewCta: 'Revisar Pontos Fracos (5 min)',
    modalTitle: 'Revisão Focada de Pontos Fracos',
    modalSubtitle: 'Acerte cada item duas vezes seguidas para concluir e removê-lo da fila.',
    progressStreak: (s) => `${s}/2 acertos`,
    graduatedBadge: 'Dominado!',
    showAnswer: 'Mostrar Português Natural',
    iGotIt: 'Acertei',
    stillHard: 'Ainda difícil — manter',
    sourceLabels: {
      quiz: 'Quiz do Módulo',
      dictation: 'Ditado',
      verb: 'Desafio Verbos',
      tutor: 'Dica do Tutor',
    },
    sessionDoneTitle: 'Revisão de Pontos Fracos Concluída!',
    sessionDoneDesc: 'Ótimo ritmo! Cada revisão fixa o português brasileiro natural na memória.',
    closeBtn: 'Concluir',
    latestLevelBadge: (lvl) => `Nível: ${lvl}`,
  },
};

export function getExtraStrings(lang: UiLanguage): ExtraUiStrings {
  switch (lang) {
    case 'fr':
      return FR_EXTRA;
    case 'darija':
      return DARIJA_EXTRA;
    case 'pt':
      return PT_EXTRA;
    case 'en':
    default:
      return EN_EXTRA;
  }
}
