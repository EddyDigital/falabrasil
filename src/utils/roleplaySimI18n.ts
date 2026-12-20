import type { UiLanguage } from '../types';

export interface RoleplaySimStrings {
  tabLabel: string;
  sectionKicker: string;
  sectionTitle: string;
  sectionSubtitle: string;
  missionsCompletedBadge: (done: number, total: number) => string;
  difficultyLabel: string;
  difficultyBeginner: string;
  difficultyNatural: string;
  goalsTitle: string;
  goalsProgress: (done: number, total: number) => string;
  showTranslation: string;
  hideTranslation: string;
  feedbackToggleLabel: string;
  naturalVersionLabel: string;
  quickTipLabel: string;
  looksNaturalBadge: string;
  loggedWeakSpotBadge: string;
  holdOrTapSpeak: string;
  listeningNow: string;
  stopListening: string;
  micUnsupportedHint: string;
  typePlaceholder: string;
  sendBtn: string;
  thinkingLabel: string;
  beginnerHintBtn: string;
  resetMissionBtn: string;
  missionCompleteTitle: string;
  missionCompleteSubtitle: (xp: number) => string;
  nextMissionBtn: string;
  replayMissionBtn: string;
  dashboardCardKicker: string;
  dashboardCardTitle: string;
  dashboardCardDesc: string;
  dashboardCardCta: string;
  completedTag: string;
  autoSpeakLabel: string;
}

const STRINGS: Record<UiLanguage, RoleplaySimStrings> = {
  en: {
    tabLabel: 'Brazil Simulator',
    sectionKicker: 'Voice & Text Conversation Missions',
    sectionTitle: 'Real-Life Brazil Roleplay Simulator',
    sectionSubtitle: 'Practice 5 everyday Brazilian situations aloud or by text. Complete all 3 mini-goals to finish each mission.',
    missionsCompletedBadge: (done, total) => `${done}/${total} missions done`,
    difficultyLabel: 'Pace:',
    difficultyBeginner: 'Beginner (0.75x)',
    difficultyNatural: 'Natural Speed (1.0x)',
    goalsTitle: 'Mission Mini-Goals',
    goalsProgress: (done, total) => `${done}/${total} achieved`,
    showTranslation: 'Show translation',
    hideTranslation: 'Hide translation',
    feedbackToggleLabel: 'How a Brazilian would say it',
    naturalVersionLabel: 'Natural Brazilian Version',
    quickTipLabel: 'Quick Tip',
    looksNaturalBadge: 'Sounds natural!',
    loggedWeakSpotBadge: 'Added to My Weak Spots',
    holdOrTapSpeak: 'Tap to Speak (pt-BR)',
    listeningNow: 'Listening in Portuguese... tap to stop',
    stopListening: 'Stop',
    micUnsupportedHint: 'Voice mic unavailable in this browser — type your Portuguese reply below.',
    typePlaceholder: 'Speak or type your reply in Brazilian Portuguese...',
    sendBtn: 'Send',
    thinkingLabel: 'Replying...',
    beginnerHintBtn: 'Need a starter phrase?',
    resetMissionBtn: 'Restart',
    missionCompleteTitle: 'Mission Complete!',
    missionCompleteSubtitle: (xp) => `All 3 conversation goals accomplished · +${xp} XP saved to your progress.`,
    nextMissionBtn: 'Next Mission',
    replayMissionBtn: 'Replay Mission',
    dashboardCardKicker: 'Interactive Voice & Text Practice',
    dashboardCardTitle: 'Real-Life Brazil Roleplay Simulator',
    dashboardCardDesc: 'Rehearse Polícia Federal, pharmacy, padaria, apartment rental, and Uber conversations with instant Brazilian coaching.',
    dashboardCardCta: 'Start Roleplay',
    completedTag: 'Completed',
    autoSpeakLabel: 'Auto-play voice',
  },
  fr: {
    tabLabel: 'Simulateur Brésil',
    sectionKicker: 'Missions de conversation voix & texte',
    sectionTitle: 'Simulateur de Situations Réelles au Brésil',
    sectionSubtitle: 'Entraînez-vous à l’oral ou par écrit sur 5 situations clés au Brésil. Validez les 3 mini-objectifs de chaque mission.',
    missionsCompletedBadge: (done, total) => `${done}/${total} missions réussies`,
    difficultyLabel: 'Rythme :',
    difficultyBeginner: 'Débutant (0.75x)',
    difficultyNatural: 'Vitesse naturelle (1.0x)',
    goalsTitle: 'Mini-objectifs de la mission',
    goalsProgress: (done, total) => `${done}/${total} validés`,
    showTranslation: 'Voir la traduction',
    hideTranslation: 'Masquer la traduction',
    feedbackToggleLabel: 'Comment un Brésilien le dirait',
    naturalVersionLabel: 'Version brésilienne naturelle',
    quickTipLabel: 'Conseil rapide',
    looksNaturalBadge: 'Très naturel !',
    loggedWeakSpotBadge: 'Ajouté à Mes Points Faibles',
    holdOrTapSpeak: 'Appuyer pour parler (pt-BR)',
    listeningNow: 'Écoute en portugais... appuyez pour arrêter',
    stopListening: 'Arrêter',
    micUnsupportedHint: 'Micro indisponible sur ce navigateur — écrivez votre réponse en portugais ci-dessous.',
    typePlaceholder: 'Parlez ou écrivez en portugais brésilien...',
    sendBtn: 'Envoyer',
    thinkingLabel: 'Réponse en cours...',
    beginnerHintBtn: 'Besoin d’une phrase d’aide ?',
    resetMissionBtn: 'Recommencer',
    missionCompleteTitle: 'Mission accomplie !',
    missionCompleteSubtitle: (xp) => `Les 3 objectifs sont validés · +${xp} XP enregistrés dans votre progression.`,
    nextMissionBtn: 'Mission suivante',
    replayMissionBtn: 'Rejouer',
    dashboardCardKicker: 'Pratique interactive voix & texte',
    dashboardCardTitle: 'Simulateur de Situations Réelles au Brésil',
    dashboardCardDesc: 'Répétez Polícia Federal, pharmacie, padaria, location d’appartement et Uber avec coaching brésilien instantané.',
    dashboardCardCta: 'Lancer le simulateur',
    completedTag: 'Terminé',
    autoSpeakLabel: 'Lecture auto',
  },
  darija: {
    tabLabel: 'Simulateur Brasil',
    sectionKicker: 'Tamrin sawt w ktiba f mawqif haqiqiya',
    sectionTitle: 'Simulateur dial Hdra f Brasil',
    sectionSubtitle: 'Tderreb 3la 5 mawqif yawmiya f Brasil b sawt aw ktiba. Kemmel 3 ahdaf sghar bash t-valider kol mission.',
    missionsCompletedBadge: (done, total) => `${done}/${total} missions mkmmlin`,
    difficultyLabel: 'Sor3a:',
    difficultyBeginner: 'Mubtadi (0.75x)',
    difficultyNatural: 'Sor3a 3adiya (1.0x)',
    goalsTitle: 'Ahdaf l-mission',
    goalsProgress: (done, total) => `${done}/${total} mhaqqqin`,
    showTranslation: 'Werri tarjama',
    hideTranslation: 'Khfi tarjama',
    feedbackToggleLabel: 'Kifash kaygoulha l-Brazili',
    naturalVersionLabel: 'Tariqa Brazilia tabi3iya',
    quickTipLabel: 'Nasiha sari3a',
    looksNaturalBadge: 'Tabi3i bzaf!',
    loggedWeakSpotBadge: 'Tzad l-Noqat Da3f diali',
    holdOrTapSpeak: 'Brek w hder (pt-BR)',
    listeningNow: 'Kansme3 b l-portugais... brek bash twqef',
    stopListening: 'Wqqef',
    micUnsupportedHint: 'L-micro ma khdamsh f had l-browser — kteb jawabek b l-portugais l-teht.',
    typePlaceholder: 'Hder wla kteb b l-portugais dial Brasil...',
    sendBtn: 'Sift',
    thinkingLabel: 'Kayjaweb...',
    beginnerHintBtn: 'Khassek jomla l-bidaya?',
    resetMissionBtn: '3awed',
    missionCompleteTitle: 'Mission kmlat b najah!',
    missionCompleteSubtitle: (xp) => `Haqqeqti 3 ahdaf kamlin · +${xp} XP tsejlat lik.`,
    nextMissionBtn: 'Mission li jaya',
    replayMissionBtn: '3awed l-mission',
    dashboardCardKicker: 'Tamrin mubashir b sawt w ktiba',
    dashboardCardTitle: 'Simulateur dial Hdra f Brasil',
    dashboardCardDesc: 'Tderreb 3la Polícia Federal, farmácia, padaria, kera d-dar w Uber m3a tashih fouri.',
    dashboardCardCta: 'Bda Simulateur',
    completedTag: 'Mkemmel',
    autoSpeakLabel: 'Qraya tilqa2iya',
  },
  pt: {
    tabLabel: 'Simulador Brasil',
    sectionKicker: 'Missões de conversa por voz e texto',
    sectionTitle: 'Simulador de Vida Real no Brasil',
    sectionSubtitle: 'Pratique 5 situações reais do dia a dia brasileiro falando ou digitando. Conclua os 3 mini-objetivos de cada missão.',
    missionsCompletedBadge: (done, total) => `${done}/${total} missões concluídas`,
    difficultyLabel: 'Ritmo:',
    difficultyBeginner: 'Iniciante (0.75x)',
    difficultyNatural: 'Velocidade Natural (1.0x)',
    goalsTitle: 'Mini-objetivos da missão',
    goalsProgress: (done, total) => `${done}/${total} concluídos`,
    showTranslation: 'Ver tradução',
    hideTranslation: 'Ocultar tradução',
    feedbackToggleLabel: 'Como um brasileiro falaria',
    naturalVersionLabel: 'Versão Brasileira Natural',
    quickTipLabel: 'Dica rápida',
    looksNaturalBadge: 'Soa super natural!',
    loggedWeakSpotBadge: 'Salvo em Meus Pontos Fracos',
    holdOrTapSpeak: 'Toque para Falar (pt-BR)',
    listeningNow: 'Ouvindo em português... toque para parar',
    stopListening: 'Parar',
    micUnsupportedHint: 'Microfone indisponível neste navegador — digite sua resposta em português abaixo.',
    typePlaceholder: 'Fale ou digite sua resposta em português do Brasil...',
    sendBtn: 'Enviar',
    thinkingLabel: 'Respondendo...',
    beginnerHintBtn: 'Precisa de uma frase inicial?',
    resetMissionBtn: 'Reiniciar',
    missionCompleteTitle: 'Missão Concluída!',
    missionCompleteSubtitle: (xp) => `Todos os 3 objetivos foram alcançados · +${xp} XP salvos no seu progresso.`,
    nextMissionBtn: 'Próxima Missão',
    replayMissionBtn: 'Repetir Missão',
    dashboardCardKicker: 'Prática interativa por voz e texto',
    dashboardCardTitle: 'Simulador de Vida Real no Brasil',
    dashboardCardDesc: 'Treine Polícia Federal, farmácia, padaria, aluguel de apartamento e Uber com dicas instantâneas.',
    dashboardCardCta: 'Abrir Simulador',
    completedTag: 'Concluída',
    autoSpeakLabel: 'Áudio automático',
  },
};

export function getRoleplaySimStrings(lang: UiLanguage): RoleplaySimStrings {
  return STRINGS[lang] ?? STRINGS.en;
}
