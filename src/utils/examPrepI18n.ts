import type { CelpeBrasBand, UiLanguage } from '../types';

export interface ExamPrepStrings {
  topSwitcher: {
    prepTab: string;
    mecTab: string;
    kicker: string;
    title: string;
    subtitle: string;
    bestBandLabel: string;
    notEvaluatedYet: string;
    tasksCompletedLabel: (done: number, total: number) => string;
  };
  subModes: {
    oralTitle: string;
    oralDesc: string;
    tasksTitle: string;
    tasksDesc: string;
  };
  oral: {
    startTitle: string;
    startSubtitle: string;
    startBtn: string;
    retakeBtn: string;
    questionProgress: (current: number, total: number) => string;
    timerLabel: string;
    pauseTimer: string;
    resumeTimer: string;
    resetTimer: string;
    listenExaminer: string;
    showTips: string;
    hideTips: string;
    speakBtn: string;
    listeningBtn: string;
    voiceUnsupported: string;
    voiceTip: string;
    answerLabel: string;
    answerPlaceholder: string;
    prevBtn: string;
    nextBtn: string;
    finishBtn: string;
    evaluating: string;
    emptyWarning: string;
    reportTitle: string;
    estimatedBand: string;
    averageLabel: string;
    criteria: {
      comprehension: string;
      fluency: string;
      grammar: string;
      vocabulary: string;
    };
    strengthsFixesTitle: string;
    weakSpotsAdded: (count: number) => string;
    noWeakSpotsAdded: string;
    aiSourceBadge: string;
    offlineSourceBadge: string;
    sampleAnswersToggle: string;
    hideSampleAnswers: string;
    yourAnswerLabel: string;
    sampleAnswerLabel: string;
    bandDescriptions: Record<CelpeBrasBand, string>;
  };
  tasks: {
    filterAll: string;
    filterListening: string;
    filterReading: string;
    completedBadge: string;
    openTaskBtn: string;
    backToList: string;
    audioSectionTitle: string;
    readingSectionTitle: string;
    playMessage: string;
    showTranscript: string;
    hideTranscript: string;
    taskPromptTitle: string;
    checklistTitle: string;
    yourReplyLabel: string;
    replyPlaceholder: string;
    sentenceCount: (count: number) => string;
    wordCount: (count: number) => string;
    gradeBtn: string;
    grading: string;
    minLengthError: string;
    resultTitle: string;
    taskCompletionLabel: string;
    toneScoreLabel: string;
    correctedTitle: string;
    improvementsTitle: string;
    explanationTitle: string;
    showModelBtn: string;
    hideModelBtn: string;
    modelTitle: string;
    weakSpotsLogged: (count: number) => string;
    tryAgainBtn: string;
    nextTaskBtn: string;
  };
}

const EN: ExamPrepStrings = {
  topSwitcher: {
    prepTab: 'Celpe-Bras & Naturalization Prep',
    mecTab: 'Full MEC Mock Exams (2)',
    kicker: 'PF Naturalization · University · Celpe-Bras',
    title: 'Exam Prep Hub',
    subtitle:
      'Train for real Brazilian oral interviews and integrated listening/reading writing tasks with 0–5 Celpe-Bras scoring.',
    bestBandLabel: 'Best Oral Band',
    notEvaluatedYet: 'Not tested yet',
    tasksCompletedLabel: (done, total) => `${done}/${total} Mini-Tasks Done`,
  },
  subModes: {
    oralTitle: 'Mock Oral Interview',
    oralDesc: '5 timed PF / Celpe-Bras questions with voice or text + 0–5 AI band report',
    tasksTitle: 'Mini Listening & Writing Tasks',
    tasksDesc: '6 Celpe-Bras integrated tasks (3 audio + 3 reading) with instant AI grading',
  },
  oral: {
    startTitle: '5-Question Timed Oral Interview',
    startSubtitle:
      'Practice speaking or typing realistic Brazilian Portuguese answers across the 5 core topics evaluated in naturalization and Celpe-Bras interviews.',
    startBtn: 'Start Oral Interview',
    retakeBtn: 'Retake Interview',
    questionProgress: (c, t) => `Question ${c} of ${t}`,
    timerLabel: 'Timer',
    pauseTimer: 'Pause',
    resumeTimer: 'Resume',
    resetTimer: 'Reset',
    listenExaminer: 'Listen to Examiner',
    showTips: 'Show talking points',
    hideTips: 'Hide talking points',
    speakBtn: 'Tap to Speak (pt-BR)',
    listeningBtn: 'Listening… Tap to stop',
    voiceUnsupported: 'Voice input is unavailable in this browser — type your Portuguese response below.',
    voiceTip: 'Speak naturally in Portuguese or type/edit your answer below before moving on.',
    answerLabel: 'Your Portuguese Answer',
    answerPlaceholder: 'Speak using the microphone above or type your answer in Portuguese…',
    prevBtn: 'Previous',
    nextBtn: 'Next Question',
    finishBtn: 'Finish & Get 0–5 Evaluation',
    evaluating: 'Evaluating your interview…',
    emptyWarning: 'Please answer at least one question in Portuguese before submitting.',
    reportTitle: 'Celpe-Bras Oral Evaluation Report',
    estimatedBand: 'Estimated Proficiency Band',
    averageLabel: 'Overall Average',
    criteria: {
      comprehension: 'Comprehension',
      fluency: 'Fluency',
      grammar: 'Grammar',
      vocabulary: 'Vocabulary',
    },
    strengthsFixesTitle: '3 Concrete Strengths & Fixes',
    weakSpotsAdded: (n) => `${n} missed structure(s) added to My Weak Spots for review.`,
    noWeakSpotsAdded: 'Strong accuracy! No recurring errors needed for My Weak Spots.',
    aiSourceBadge: 'AI Examiner Report',
    offlineSourceBadge: 'Offline Rubric Report',
    sampleAnswersToggle: 'Compare with model answers',
    hideSampleAnswers: 'Hide model answers',
    yourAnswerLabel: 'Your answer',
    sampleAnswerLabel: 'Natural Brazilian model',
    bandDescriptions: {
      'Básico': 'Communicates basic personal facts; build longer sentences and everyday connectors.',
      'Intermediário': 'Handles everyday Brazilian topics clearly; solid baseline for naturalization interviews.',
      'Intermediário Superior': 'Speaks comfortably with good detail and natural Brazilian phrasing.',
      'Avançado': 'Fluent, nuanced Brazilian Portuguese across social, civic, and professional topics.',
    },
  },
  tasks: {
    filterAll: 'All (6)',
    filterListening: 'Listening → Writing (3)',
    filterReading: 'Reading → Writing (3)',
    completedBadge: 'Completed',
    openTaskBtn: 'Practice Task',
    backToList: 'All 6 Tasks',
    audioSectionTitle: 'Brazilian Audio Message',
    readingSectionTitle: 'Brazilian Notice / Email',
    playMessage: 'Play Audio',
    showTranscript: 'Show transcript (optional)',
    hideTranscript: 'Hide transcript',
    taskPromptTitle: 'Your Writing Task (4–6 sentences)',
    checklistTitle: 'Key points to include',
    yourReplyLabel: 'Your Portuguese Reply',
    replyPlaceholder: 'Write 4 to 6 sentences in Brazilian Portuguese…',
    sentenceCount: (n) => `${n} sentences (target 4–6)`,
    wordCount: (n) => `${n} words`,
    gradeBtn: 'Grade My Writing',
    grading: 'Grading your response…',
    minLengthError: 'Write at least 20 characters in Portuguese before requesting grading.',
    resultTitle: 'Celpe-Bras Writing Feedback',
    taskCompletionLabel: 'Task Completion',
    toneScoreLabel: 'Tone & Register',
    correctedTitle: 'Corrected Brazilian Portuguese Version',
    improvementsTitle: 'Key Improvements',
    explanationTitle: 'Coach Explanation',
    showModelBtn: 'Show model reply',
    hideModelBtn: 'Hide model reply',
    modelTitle: 'Authentic pt-BR Model Reply',
    weakSpotsLogged: (n) => `${n} writing point(s) added to My Weak Spots.`,
    tryAgainBtn: 'Revise & Re-grade',
    nextTaskBtn: 'Next Task',
  },
};

const FR: ExamPrepStrings = {
  topSwitcher: {
    prepTab: 'Prépa Celpe-Bras & Naturalisation',
    mecTab: 'Examens Blancs MEC (2)',
    kicker: 'Naturalisation PF · Université · Celpe-Bras',
    title: 'Préparation aux Examens',
    subtitle:
      'Entraînez-vous aux entretiens oraux brésiliens et aux tâches intégrées écoute/lecture-écriture notées sur 5.',
    bestBandLabel: 'Meilleur niveau oral',
    notEvaluatedYet: 'Pas encore évalué',
    tasksCompletedLabel: (done, total) => `${done}/${total} mini-tâches terminées`,
  },
  subModes: {
    oralTitle: 'Entretien Oral Blanc',
    oralDesc: '5 questions chronométrées (voix ou texte) + rapport IA 0–5',
    tasksTitle: 'Mini-tâches Écoute & Écriture',
    tasksDesc: '6 tâches intégrées Celpe-Bras (3 audio + 3 lecture) corrigées par IA',
  },
  oral: {
    startTitle: 'Entretien Oral Chronométré (5 questions)',
    startSubtitle:
      'Répondez à l’oral ou à l’écrit en portugais brésilien sur les 5 grands thèmes des examens de naturalisation et du Celpe-Bras.',
    startBtn: 'Démarrer l’entretien',
    retakeBtn: 'Refaire l’entretien',
    questionProgress: (c, t) => `Question ${c} sur ${t}`,
    timerLabel: 'Chrono',
    pauseTimer: 'Pause',
    resumeTimer: 'Reprendre',
    resetTimer: 'Réinitialiser',
    listenExaminer: 'Écouter l’examinateur',
    showTips: 'Afficher les idées clés',
    hideTips: 'Masquer les idées clés',
    speakBtn: 'Appuyer pour parler (pt-BR)',
    listeningBtn: 'Écoute… Appuyer pour arrêter',
    voiceUnsupported: 'La dictée vocale n’est pas disponible sur ce navigateur — saisissez votre réponse ci-dessous.',
    voiceTip: 'Parlez en portugais ou écrivez/modifiez votre réponse ci-dessous avant de continuer.',
    answerLabel: 'Votre réponse en portugais',
    answerPlaceholder: 'Parlez avec le micro ou écrivez votre réponse en portugais…',
    prevBtn: 'Précédente',
    nextBtn: 'Question suivante',
    finishBtn: 'Terminer et obtenir le rapport 0–5',
    evaluating: 'Évaluation de votre entretien…',
    emptyWarning: 'Répondez à au moins une question en portugais avant de valider.',
    reportTitle: 'Rapport d’Évaluation Orale Celpe-Bras',
    estimatedBand: 'Niveau estimé',
    averageLabel: 'Moyenne globale',
    criteria: {
      comprehension: 'Compréhension',
      fluency: 'Fluidité',
      grammar: 'Grammaire',
      vocabulary: 'Vocabulaire',
    },
    strengthsFixesTitle: '3 points forts et axes d’amélioration',
    weakSpotsAdded: (n) => `${n} structure(s) ajoutée(s) à Mes Points Faibles.`,
    noWeakSpotsAdded: 'Très bonne précision ! Aucune erreur récurrente ajoutée aux Points Faibles.',
    aiSourceBadge: 'Rapport Examinateur IA',
    offlineSourceBadge: 'Grille Hors-ligne',
    sampleAnswersToggle: 'Comparer avec les réponses modèles',
    hideSampleAnswers: 'Masquer les modèles',
    yourAnswerLabel: 'Votre réponse',
    sampleAnswerLabel: 'Modèle brésilien naturel',
    bandDescriptions: {
      'Básico': 'Communique les informations de base ; développez des phrases plus longues et des connecteurs.',
      'Intermediário': 'Traite clairement les sujets du quotidien au Brésil ; bonne base pour la naturalisation.',
      'Intermediário Superior': 'S’exprime avec aisance, détails et tournures brésiliennes naturelles.',
      'Avançado': 'Portugais brésilien fluide et nuancé sur tous les thèmes sociaux et professionnels.',
    },
  },
  tasks: {
    filterAll: 'Toutes (6)',
    filterListening: 'Écoute → Écriture (3)',
    filterReading: 'Lecture → Écriture (3)',
    completedBadge: 'Terminée',
    openTaskBtn: 'Faire la tâche',
    backToList: 'Toutes les 6 tâches',
    audioSectionTitle: 'Message audio brésilien',
    readingSectionTitle: 'Avis / E-mail brésilien',
    playMessage: 'Écouter l’audio',
    showTranscript: 'Afficher la transcription',
    hideTranscript: 'Masquer la transcription',
    taskPromptTitle: 'Votre consigne (4 à 6 phrases)',
    checklistTitle: 'Points essentiels à inclure',
    yourReplyLabel: 'Votre réponse en portugais',
    replyPlaceholder: 'Rédigez 4 à 6 phrases en portugais brésilien…',
    sentenceCount: (n) => `${n} phrases (objectif 4–6)`,
    wordCount: (n) => `${n} mots`,
    gradeBtn: 'Corriger mon texte',
    grading: 'Correction en cours…',
    minLengthError: 'Écrivez au moins 20 caractères en portugais avant de corriger.',
    resultTitle: 'Correction Celpe-Bras',
    taskCompletionLabel: 'Réalisation de la tâche',
    toneScoreLabel: 'Ton et registre',
    correctedTitle: 'Version corrigée en portugais brésilien',
    improvementsTitle: 'Améliorations clés',
    explanationTitle: 'Explication du coach',
    showModelBtn: 'Voir le modèle',
    hideModelBtn: 'Masquer le modèle',
    modelTitle: 'Réponse modèle en pt-BR',
    weakSpotsLogged: (n) => `${n} point(s) ajouté(s) à Mes Points Faibles.`,
    tryAgainBtn: 'Corriger et réévaluer',
    nextTaskBtn: 'Tâche suivante',
  },
};

const DARIJA: ExamPrepStrings = {
  topSwitcher: {
    prepTab: 'Tahdir Celpe-Bras & Jinsiya',
    mecTab: 'Imti7anat MEC Kamlin (2)',
    kicker: 'Jinsiya PF · L-Jami3a · Celpe-Bras',
    title: 'Tahdir l-Imti7an',
    subtitle:
      'Tderreb 3la l-moqabala ch-chafawiya w tamarin s-sam3 w l-ktaba dyal Celpe-Bras m3a noqta mn 0 tal 5.',
    bestBandLabel: 'A7san moustawa chafawi',
    notEvaluatedYet: 'Baqi ma t-qeyyemch',
    tasksCompletedLabel: (done, total) => `${done}/${total} tamarin mkmmlin`,
  },
  subModes: {
    oralTitle: 'Moqabala Chafawiya (Oral)',
    oralDesc: '5 as2ila b l-waqt (sawt wla ktaba) + taqrir IA mn 0 tal 5',
    tasksTitle: 'Tamarin Sma3/Qra w Kteb',
    tasksDesc: '6 tamarin Celpe-Bras (3 audio + 3 qraya) m3a tas7i7 fawri',
  },
  oral: {
    startTitle: 'Moqabala Chafawiya b l-Waqt (5 As2ila)',
    startSubtitle:
      'Jaweb b s-sawt wla b l-ktaba b l-portugais dyal Brasil 3la 5 mawadi3 asasiya li kayt-tar7o f l-jinsiya w Celpe-Bras.',
    startBtn: 'Bda l-Moqabala',
    retakeBtn: '3awed l-Moqabala',
    questionProgress: (c, t) => `Sou2al ${c} mn ${t}`,
    timerLabel: 'L-waqt',
    pauseTimer: 'Wqqef',
    resumeTimer: 'Kemmel',
    resetTimer: '3awed',
    listenExaminer: 'Sma3 l-moumta7in',
    showTips: 'Werrini afkar bach njaweb',
    hideTips: 'Khebbi l-afkar',
    speakBtn: 'Wrek bach thder (pt-BR)',
    listeningBtn: 'Kansma3… Wrek bach t-wqqef',
    voiceUnsupported: 'L-micro ma khddamch f had l-browser — kteb jawabek l-te7t.',
    voiceTip: 'Hder b l-portugais wla kteb/selle7 jawabek l-te7t qbel ma t-douz.',
    answerLabel: 'Jawabek b l-Portugais',
    answerPlaceholder: 'Hder b l-micro wla kteb jawabek b l-portugais hna…',
    prevBtn: 'Li qbel',
    nextBtn: 'Sou2al j-jay',
    finishBtn: 'Sali w chouf taqrir 0–5',
    evaluating: 'Kan-qeyymou l-moqabala dyalk…',
    emptyWarning: 'Jaweb 3la sou2al wa7ed 3la l-aqal b l-portugais qbel ma t-sift.',
    reportTitle: 'Taqrir l-Moqabala (Celpe-Bras)',
    estimatedBand: 'L-moustawa l-mouqaddar',
    averageLabel: 'L-mo3addal l-3am',
    criteria: {
      comprehension: 'L-fahm',
      fluency: 'T-talaqa',
      grammar: 'L-qawa3id',
      vocabulary: 'L-mofradat',
    },
    strengthsFixesTitle: '3 noqat qowa w tas7i7at',
    weakSpotsAdded: (n) => `${n} qawa3id tzado l Noqat D-Da3f bach t-raje3houm.`,
    noWeakSpotsAdded: 'Mzyan bzaf! Ma kaynch akhta2 m-3awda l Noqat D-Da3f.',
    aiSourceBadge: 'Taqrir IA',
    offlineSourceBadge: 'Taqrir Offline',
    sampleAnswersToggle: 'Qaren m3a ajwiba namoudajiya',
    hideSampleAnswers: 'Khebbi l-ajwiba',
    yourAnswerLabel: 'Jawabek',
    sampleAnswerLabel: 'Mital brazili tabi3i',
    bandDescriptions: {
      'Básico': 'Kat-wsel l-ma3loumat l-asasiya; zid t-tawel j-jomal w sta3mel r-rawabit.',
      'Intermediário': 'Kat-hder b woudo7 3la l-7ayat f Brasil; moustawa mzyan l l-jinsiya.',
      'Intermediário Superior': 'Kat-hder b ra7tek m3a tafasil w 3ibarat braziliya tabi3iya.',
      'Avançado': 'Portugais brazili talq w daqiq f ga3 l-mawadi3.',
    },
  },
  tasks: {
    filterAll: 'Koulchi (6)',
    filterListening: 'Sma3 → Kteb (3)',
    filterReading: 'Qra → Kteb (3)',
    completedBadge: 'Mkemmel',
    openTaskBtn: 'Bda t-tamrin',
    backToList: 'Rje3 l 6 Tamarin',
    audioSectionTitle: 'Risala sawtiya braziliya',
    readingSectionTitle: 'I3lan / Email brazili',
    playMessage: 'Sma3 l-audio',
    showTranscript: 'Werri n-nass (ikhtiyari)',
    hideTranscript: 'Khebbi n-nass',
    taskPromptTitle: 'L-matloub mnk (4 tal 6 jomal)',
    checklistTitle: 'Noqat mohimma t-dkrhoum',
    yourReplyLabel: 'Jawabek b l-Portugais',
    replyPlaceholder: 'Kteb 4 tal 6 jomal b l-portugais dyal Brasil…',
    sentenceCount: (n) => `${n} jomal (l-hadaf 4–6)`,
    wordCount: (n) => `${n} kalima`,
    gradeBtn: 'Selle7 ktabti',
    grading: 'Kan-selle7o jawabek…',
    minLengthError: 'Kteb 3la l-aqal 20 7arf b l-portugais qbel tas7i7.',
    resultTitle: 'Tas7i7 Celpe-Bras',
    taskCompletionLabel: 'Itmam l-mohimma',
    toneScoreLabel: 'L-ousloub w l-i7tiram',
    correctedTitle: 'N-noskha l-mousa7a7a b l-Portugais',
    improvementsTitle: 'Aham t-ta7sinat',
    explanationTitle: 'Char7 l-coach',
    showModelBtn: 'Chouf jawab namoudaji',
    hideModelBtn: 'Khebbi n-namoudaj',
    modelTitle: 'Jawab namoudaji b pt-BR',
    weakSpotsLogged: (n) => `${n} noqat tzado l Noqat D-Da3f dyalk.`,
    tryAgainBtn: '3eddel w 3awed tas7i7',
    nextTaskBtn: 'Tamrin j-jay',
  },
};

const PT: ExamPrepStrings = {
  topSwitcher: {
    prepTab: 'Preparatório Celpe-Bras & Naturalização',
    mecTab: 'Simulados Completos MEC (2)',
    kicker: 'Naturalização PF · Universidade · Celpe-Bras',
    title: 'Central de Preparação para Exames',
    subtitle:
      'Pratique entrevistas orais cronometradas e tarefas integradas de áudio/leitura e escrita com nota de 0 a 5 no padrão Celpe-Bras.',
    bestBandLabel: 'Melhor faixa oral',
    notEvaluatedYet: 'Ainda não avaliado',
    tasksCompletedLabel: (done, total) => `${done}/${total} mini-tarefas concluídas`,
  },
  subModes: {
    oralTitle: 'Entrevista Oral Simulada',
    oralDesc: '5 perguntas cronometradas (voz ou texto) + relatório IA de 0 a 5',
    tasksTitle: 'Mini-Tarefas de Áudio e Escrita',
    tasksDesc: '6 tarefas integradas Celpe-Bras (3 áudio + 3 leitura) com correção IA',
  },
  oral: {
    startTitle: 'Entrevista Oral Cronometrada (5 Perguntas)',
    startSubtitle:
      'Treine respostas por voz ou texto nos 5 temas mais cobrados em entrevistas da Polícia Federal, universidades e Celpe-Bras.',
    startBtn: 'Iniciar Entrevista Oral',
    retakeBtn: 'Refazer Entrevista',
    questionProgress: (c, t) => `Pergunta ${c} de ${t}`,
    timerLabel: 'Tempo',
    pauseTimer: 'Pausar',
    resumeTimer: 'Retomar',
    resetTimer: 'Zerar',
    listenExaminer: 'Ouvir Examinador',
    showTips: 'Ver ideias de resposta',
    hideTips: 'Ocultar ideias',
    speakBtn: 'Toque para Falar (pt-BR)',
    listeningBtn: 'Ouvindo… Toque para parar',
    voiceUnsupported: 'Reconhecimento de voz indisponível neste navegador — digite sua resposta abaixo.',
    voiceTip: 'Fale em português ou digite/edite sua resposta abaixo antes de avançar.',
    answerLabel: 'Sua Resposta em Português',
    answerPlaceholder: 'Fale usando o microfone acima ou digite sua resposta em português…',
    prevBtn: 'Anterior',
    nextBtn: 'Próxima Pergunta',
    finishBtn: 'Finalizar e Gerar Relatório 0–5',
    evaluating: 'Avaliando sua entrevista…',
    emptyWarning: 'Responda pelo menos uma pergunta em português antes de finalizar.',
    reportTitle: 'Relatório de Avaliação Oral Celpe-Bras',
    estimatedBand: 'Faixa Estimada',
    averageLabel: 'Média Geral',
    criteria: {
      comprehension: 'Compreensão',
      fluency: 'Fluência',
      grammar: 'Gramática',
      vocabulary: 'Vocabulário',
    },
    strengthsFixesTitle: '3 Pontos Fortes e Ajustes',
    weakSpotsAdded: (n) => `${n} estrutura(s) adicionada(s) aos Meus Pontos Fracos.`,
    noWeakSpotsAdded: 'Excelente precisão! Nenhum erro recorrente precisou ir para Pontos Fracos.',
    aiSourceBadge: 'Relatório Examinador IA',
    offlineSourceBadge: 'Avaliação Offline',
    sampleAnswersToggle: 'Comparar com respostas-modelo',
    hideSampleAnswers: 'Ocultar modelos',
    yourAnswerLabel: 'Sua resposta',
    sampleAnswerLabel: 'Modelo natural em pt-BR',
    bandDescriptions: {
      'Básico': 'Comunica informações pessoais básicas; pratique frases mais longas e conectores.',
      'Intermediário': 'Desenvolve temas do cotidiano no Brasil com clareza; ótima base para naturalização.',
      'Intermediário Superior': 'Fala com segurança, detalhes e expressões brasileiras naturais.',
      'Avançado': 'Português brasileiro fluente e preciso em contextos sociais e profissionais.',
    },
  },
  tasks: {
    filterAll: 'Todas (6)',
    filterListening: 'Áudio → Escrita (3)',
    filterReading: 'Leitura → Escrita (3)',
    completedBadge: 'Concluída',
    openTaskBtn: 'Praticar Tarefa',
    backToList: 'Todas as 6 Tarefas',
    audioSectionTitle: 'Mensagem de Áudio em pt-BR',
    readingSectionTitle: 'Comunicado / E-mail em pt-BR',
    playMessage: 'Ouvir Áudio',
    showTranscript: 'Ver transcrição (opcional)',
    hideTranscript: 'Ocultar transcrição',
    taskPromptTitle: 'Sua Tarefa de Escrita (4 a 6 frases)',
    checklistTitle: 'Pontos importantes para incluir',
    yourReplyLabel: 'Sua Resposta em Português',
    replyPlaceholder: 'Escreva de 4 a 6 frases em português do Brasil…',
    sentenceCount: (n) => `${n} frases (meta 4–6)`,
    wordCount: (n) => `${n} palavras`,
    gradeBtn: 'Corrigir Minha Escrita',
    grading: 'Corrigindo sua resposta…',
    minLengthError: 'Escreva pelo menos 20 caracteres em português antes de corrigir.',
    resultTitle: 'Correção Padrão Celpe-Bras',
    taskCompletionLabel: 'Cumprimento da Tarefa',
    toneScoreLabel: 'Tom e Adequação',
    correctedTitle: 'Versão Corrigida em Português do Brasil',
    improvementsTitle: 'Principais Melhorias',
    explanationTitle: 'Explicação do Avaliador',
    showModelBtn: 'Ver resposta-modelo',
    hideModelBtn: 'Ocultar modelo',
    modelTitle: 'Resposta-modelo autêntica em pt-BR',
    weakSpotsLogged: (n) => `${n} ponto(s) de escrita salvo(s) em Meus Pontos Fracos.`,
    tryAgainBtn: 'Editar e Reavaliar',
    nextTaskBtn: 'Próxima Tarefa',
  },
};

export function getExamPrepStrings(lang: UiLanguage): ExamPrepStrings {
  if (lang === 'fr') return FR;
  if (lang === 'darija') return DARIJA;
  if (lang === 'pt') return PT;
  return EN;
}
